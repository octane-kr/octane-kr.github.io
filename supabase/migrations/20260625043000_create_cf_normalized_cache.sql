create table if not exists public.cf_handles (
  handle_key text primary key,
  handle text not null,
  rank text,
  rating integer,
  max_rank text,
  max_rating integer,
  contribution integer,
  friend_of_count integer,
  title_photo text,
  last_info_refresh_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cf_contests (
  contest_id integer primary key,
  name text not null,
  kind text not null default 'official',
  division text,
  phase text,
  duration_seconds integer,
  start_time_seconds integer,
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cf_handle_rating_history (
  handle_key text not null,
  handle text not null,
  contest_id integer not null references public.cf_contests(contest_id) on delete cascade,
  contest_name text not null,
  rank integer,
  old_rating integer,
  new_rating integer,
  rating_update_time_seconds integer,
  history_index integer,
  refreshed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (handle_key, contest_id)
);

create index if not exists cf_handle_rating_history_contest_idx
  on public.cf_handle_rating_history (contest_id);

create table if not exists public.cf_performance_estimates (
  handle_key text not null,
  handle text not null,
  contest_id integer not null references public.cf_contests(contest_id) on delete cascade,
  formula_version integer not null,
  performance integer,
  rank integer,
  participant_count integer,
  old_rating integer,
  new_rating integer,
  rating_delta integer,
  contest_name text not null,
  rating_update_time_seconds integer,
  computed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (handle_key, contest_id, formula_version)
);

create index if not exists cf_performance_estimates_contest_idx
  on public.cf_performance_estimates (contest_id, formula_version);

create table if not exists public.cf_touched_contests (
  handle_key text not null,
  handle text not null,
  contest_id integer not null,
  source text not null,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  primary key (handle_key, contest_id, source)
);

create table if not exists public.cf_friend_handles (
  owner_handle text not null,
  owner_handle_key text not null,
  friend_handle text not null,
  friend_handle_key text not null,
  source text not null,
  last_seen_at timestamptz not null default now(),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (owner_handle_key, friend_handle_key)
);

create table if not exists public.cf_cache_warm_queue (
  id bigserial primary key,
  task_key text not null unique,
  task_type text not null,
  payload jsonb not null default '{}'::jsonb,
  priority integer not null default 100,
  run_after timestamptz not null default now(),
  attempts integer not null default 0,
  locked_at timestamptz,
  done_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists cf_cache_warm_queue_ready_idx
  on public.cf_cache_warm_queue (done_at, run_after, priority, id);

alter table public.cf_handles enable row level security;
alter table public.cf_contests enable row level security;
alter table public.cf_handle_rating_history enable row level security;
alter table public.cf_performance_estimates enable row level security;
alter table public.cf_touched_contests enable row level security;
alter table public.cf_friend_handles enable row level security;
alter table public.cf_cache_warm_queue enable row level security;

grant select, insert, update, delete on table public.cf_handles to service_role;
grant select, insert, update, delete on table public.cf_contests to service_role;
grant select, insert, update, delete on table public.cf_handle_rating_history to service_role;
grant select, insert, update, delete on table public.cf_performance_estimates to service_role;
grant select, insert, update, delete on table public.cf_touched_contests to service_role;
grant select, insert, update, delete on table public.cf_friend_handles to service_role;
grant select, insert, update, delete on table public.cf_cache_warm_queue to service_role;
grant usage, select on sequence public.cf_cache_warm_queue_id_seq to service_role;

create or replace function public.enqueue_cf_cache_warm_task(
  p_task_key text,
  p_task_type text,
  p_payload jsonb default '{}'::jsonb,
  p_priority integer default 100,
  p_run_after timestamptz default now()
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.cf_cache_warm_queue (
    task_key,
    task_type,
    payload,
    priority,
    run_after,
    done_at,
    locked_at,
    attempts,
    last_error,
    updated_at
  )
  values (
    p_task_key,
    p_task_type,
    coalesce(p_payload, '{}'::jsonb),
    p_priority,
    p_run_after,
    null,
    null,
    0,
    null,
    now()
  )
  on conflict (task_key) do update set
    task_type = excluded.task_type,
    payload = excluded.payload,
    priority = least(public.cf_cache_warm_queue.priority, excluded.priority),
    run_after = least(public.cf_cache_warm_queue.run_after, excluded.run_after),
    done_at = null,
    locked_at = null,
    last_error = null,
    updated_at = now();
end;
$$;

grant execute on function public.enqueue_cf_cache_warm_task(text, text, jsonb, integer, timestamptz) to service_role;

insert into public.cf_cache_warm_queue (task_key, task_type, payload, priority, run_after)
values
    ('contest-list:official', 'contest-list', jsonb_build_object('gym', false), 10, now()),
    ('contest-list:gym', 'contest-list', jsonb_build_object('gym', true), 15, now())
on conflict (task_key) do update set
  task_type = excluded.task_type,
  payload = excluded.payload,
  priority = least(public.cf_cache_warm_queue.priority, excluded.priority),
  run_after = least(public.cf_cache_warm_queue.run_after, excluded.run_after),
  done_at = null,
  locked_at = null,
  last_error = null,
  updated_at = now();

comment on table public.cf_performance_estimates is
  'Compact Codeforces Lab performance points derived from contest.ratingChanges.';

comment on table public.cf_cache_warm_queue is
  'Bounded background queue for prewarming Codeforces Lab normalized cache.';
