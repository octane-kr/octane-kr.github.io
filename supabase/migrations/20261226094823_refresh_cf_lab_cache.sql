-- Private configuration remains in the database. Client requests cannot add warm jobs.
revoke execute on function public.enqueue_cf_cache_warm_task(text,text,jsonb,integer,timestamptz)
  from public, anon, authenticated;
revoke execute on function public.delete_expired_cf_api_cache() from public, anon, authenticated;
grant execute on function public.delete_expired_cf_api_cache() to service_role;

create table if not exists public.cf_warm_dispatch (
  token uuid primary key default gen_random_uuid(),
  expires_at timestamptz not null default now() + interval '2 minutes'
);
alter table public.cf_warm_dispatch enable row level security;
revoke all on public.cf_warm_dispatch from public, anon, authenticated;
grant select, delete on public.cf_warm_dispatch to service_role;

-- Replace one complete, successfully fetched history. Renew only changed or missing points.
create or replace function public.sync_cf_lab_history(p_key text, p_rows jsonb, p_version int)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if jsonb_typeof(p_rows) is distinct from 'array' or p_key is null or p_key = '' or
    exists (select 1 from jsonb_array_elements(p_rows) r where r->>'handle_key' is distinct from p_key) then
    raise exception 'invalid history';
  end if;
  perform pg_advisory_xact_lock(hashtext(p_key));

  delete from public.cf_performance_estimates p
  where p.handle_key = p_key and not exists (
    select 1 from jsonb_array_elements(p_rows) r
    where (r->>'contest_id')::int = p.contest_id
  );
  delete from public.cf_handle_rating_history h
  where h.handle_key = p_key and not exists (
    select 1 from jsonb_array_elements(p_rows) r
    where (r->>'contest_id')::int = h.contest_id
  );

  with incoming as (
    select * from jsonb_populate_recordset(null::public.cf_handle_rating_history, p_rows)
  ), changed as (
    select i.* from incoming i
    left join public.cf_handle_rating_history h using (handle_key,contest_id)
    left join public.cf_performance_estimates p on p.handle_key=i.handle_key
      and p.contest_id=i.contest_id and p.formula_version=p_version
    where p.handle_key is null or h.handle_key is null
      or (h.old_rating,h.new_rating,h.rank,h.history_index,h.rating_update_time_seconds)
      is distinct from (i.old_rating,i.new_rating,i.rank,i.history_index,i.rating_update_time_seconds)
      or (p.computed_at < now() - interval '1 day' and
          to_timestamp(i.rating_update_time_seconds) > now() - interval '10 days')
  )
  insert into public.cf_cache_warm_queue(task_key,task_type,payload,priority)
    select 'contest-performance:' || p_version || ':' || contest_id,'contest-performance',
      jsonb_build_object('contestId',contest_id,'formulaVersion',p_version),
      case when to_timestamp(rating_update_time_seconds)>now()-interval '30 days' then 15 else 50 end
    from changed
  on conflict(task_key) do update set done_at=null, run_after=now(), attempts=0, updated_at=now(),
    last_error=null, priority=excluded.priority
    where cf_cache_warm_queue.done_at is not null;

  insert into public.cf_handle_rating_history
    (handle_key,handle,contest_id,contest_name,rank,old_rating,new_rating,rating_update_time_seconds,history_index)
    select handle_key,handle,contest_id,contest_name,rank,old_rating,new_rating,rating_update_time_seconds,history_index
    from jsonb_populate_recordset(null::public.cf_handle_rating_history, p_rows)
  on conflict (handle_key, contest_id) do update set
    handle=excluded.handle, contest_name=excluded.contest_name, rank=excluded.rank,
    old_rating=excluded.old_rating,new_rating=excluded.new_rating,history_index=excluded.history_index,
    rating_update_time_seconds=excluded.rating_update_time_seconds,refreshed_at=now(),updated_at=now();

  delete from public.cf_touched_contests c where c.handle_key=p_key and c.source='rating'
    and not exists (select 1 from public.cf_handle_rating_history h
      where h.handle_key=c.handle_key and h.contest_id=c.contest_id);
  insert into public.cf_touched_contests(handle_key,handle,contest_id,source)
    select handle_key,handle,contest_id,'rating' from public.cf_handle_rating_history where handle_key=p_key
  on conflict(handle_key,contest_id,source) do update set last_seen_at=now(),handle=excluded.handle;
end;
$$;
revoke all on function public.sync_cf_lab_history(text,jsonb,int) from public,anon,authenticated;
grant execute on function public.sync_cf_lab_history(text,jsonb,int) to service_role;

-- A single-use dispatch ticket authorizes a scheduled batch. No credentials in cron commands.
create or replace function public.dispatch_cf_lab(p_count int default 20)
returns bigint language plpgsql security invoker set search_path = '' as $$
declare
  ticket uuid;
  request_id bigint;
begin
  delete from public.cf_warm_dispatch where expires_at < now();
  perform public.delete_expired_cf_api_cache();
  with watch as (
    select owner_handle_key k, owner_handle h, 5 priority from public.cf_friend_handles where active
    union all
    select friend_handle_key, friend_handle, 30 from public.cf_friend_handles where active
  ), selected as (
    select distinct on (k) k,h,priority from watch order by k,priority
  )
  insert into public.cf_cache_warm_queue(task_key,task_type,payload,priority)
    select kind || ':' || k, kind, jsonb_build_object('handle',h),
      priority + case when kind='handle-info' then 10 else 0 end
    from selected cross join (values ('handle-rating'),('handle-info')) t(kind)
  on conflict(task_key) do update set done_at=null, attempts=0, run_after=now(),
    locked_at=null,last_error=null,updated_at=now(),priority=excluded.priority,payload=excluded.payload
    where cf_cache_warm_queue.done_at < now() -
      case when excluded.task_type='handle-info' then interval '1 day' else interval '12 hours' end;
  update public.cf_cache_warm_queue set done_at=null,attempts=0,run_after=now(),updated_at=now()
    where task_type='contest-list' and done_at < now()-interval '12 hours';
  if not exists(select 1 from public.cf_cache_warm_queue where done_at is null and run_after <= now()) then
    return null;
  end if;
  insert into public.cf_warm_dispatch default values returning token into ticket;
  select net.http_post(
    url := 'https://vmevutajjkkxwlfphahz.supabase.co/functions/v1/codeforces-cache-warmer',
    headers := jsonb_build_object('Content-Type','application/json','x-cf-dispatch',ticket),
    body := jsonb_build_object('batchSize',least(20,greatest(1,p_count))),
    timeout_milliseconds := 135000
  ) into request_id;
  return request_id;
end;
$$;
revoke all on function public.dispatch_cf_lab(int) from public,anon,authenticated;
select cron.schedule('cf-cache-warmer-every-10-minutes','*/10 * * * *',
  'select public.dispatch_cf_lab();');
