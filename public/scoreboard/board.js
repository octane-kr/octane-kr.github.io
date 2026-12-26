const { prepareBoard, fromSpotboard, elapsed, parseDuration, formatTime, normalize } = await import(
  './standings.js' + new URL(import.meta.url).search
);
export { fromSpotboard };

const node = (tag, value = '', cls = '') => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  n.textContent = value;
  return n;
};
function nowText() {
  const d = new Date();
  return [d.getHours(), d.getMinutes()].map((v) => String(v).padStart(2, '0')).join(':');
}
function problemText(cell) {
  if (cell.time != null) return cell.failed ? '+' + (cell.failed + 1) : '+';
  if (cell.pending) return '?' + cell.pending;
  return cell.failed ? '−' + cell.failed : '';
}
function describe(cell) {
  if (cell.time != null)
    return formatTime(cell.time) + ' 정답 · 오답 ' + cell.failed + '회 · 패널티 ' + cell.penalty + '분';
  return [cell.failed && '오답 ' + cell.failed + '회', cell.pending && '프리즈 후 ' + cell.pending + '회']
    .filter(Boolean)
    .join(' · ');
}

export async function mount(root, entries, load) {
  const $ = (key) => root.querySelector('[data-' + key + ']');
  const select = $('contest'),
    scroll = $('scroll'),
    body = root.querySelector('tbody');
  const url = new URL(location.href);
  const compact = matchMedia('(max-width: 760px)');
  const columns = () => (compact.matches && !root.classList.contains('wide') ? 4 : board.problems.length + 4);
  compact.addEventListener('change', () => render(true));
  const pins = new Set(),
    expanded = new Set();
  let generation = 0,
    board = null,
    rows = [],
    applied = 0,
    frozen = null,
    clock = false,
    near = false;
  let current = null;
  let manualFreeze = '';
  function message(text = '') {
    $('error').hidden = !text;
    $('error').textContent = text;
  }
  function caption() {
    const t = parseDuration($('freeze').value, !select);
    const start = parseDuration($('start').value);
    let note = '';
    if ($('original').checked) note = '원본에 표시된 제출의 판정을 가립니다.';
    else if (t != null && board && t === board.duration) note = '종료 시점은 프리즈 없이 표시됩니다.';
    else if (t != null && board && t < board.duration) {
      note = '시작 후 ' + formatTime(t);
      if (clock && start != null) note += ' (' + formatTime((start + t) % 86400) + ')';
      note += '부터 프리즈';
    } else if (clock) note = '프리즈는 시작 후 경과 시간으로 입력하세요.';
    $('freeze-caption').textContent = note;
  }
  function switchMode(value) {
    clock = value === 'clock';
    for (const b of root.querySelectorAll('[data-mode]'))
      b.setAttribute('aria-pressed', String(b.dataset.mode === value));
    $('elapsed-fields').hidden = clock;
    $('clock-fields').hidden = !clock;
    $('now').hidden = !clock;
    if (clock && !$('clock').value) $('clock').value = nowText();
    clearErrors();
    caption();
  }
  function clearErrors() {
    message();
    for (const input of root.querySelectorAll('input[aria-invalid]')) input.removeAttribute('aria-invalid');
  }
  function invalid(key, text) {
    $(key).setAttribute('aria-invalid', 'true');
    $(key).focus();
    message(text);
  }
  function apply(useNow = false) {
    if (!board) return;
    clearErrors();
    if (useNow) $('clock').value = nowText();
    const duration = board.duration;
    if (clock && !$('start').value) return invalid('start', '시작 시각을 입력하세요.');
    const time = clock
      ? elapsed($('start').value, $('clock').value)
      : parseDuration($('elapsed').value, !select);
    const freeze = $('original').checked
      ? 'original'
      : $('freeze').value.trim()
        ? parseDuration($('freeze').value, !select)
        : null;
    if (time == null || time > duration)
      return invalid(
        clock ? 'clock' : 'elapsed',
        '경과 시간은 0:00부터 ' +
          formatTime(duration) +
          '까지입니다. 입력한 ' +
          (clock ? '시각' : '시간') +
          '을 확인하세요.',
      );
    if (freeze !== 'original' && ((freeze == null && $('freeze').value.trim()) || freeze > duration)) {
      return invalid(
        'freeze',
        '프리즈는 대회 시작 후 ' + formatTime(duration) + ' 이내의 시점으로 입력하세요.',
      );
    }
    applied = time;
    frozen = freeze;
    $('elapsed').value = formatTime(time);
    if (freeze !== 'original') $('freeze').value = freeze == null ? '' : formatTime(freeze);
    rows = board.compute(applied, frozen);
    caption();
    render(true);
  }

  function renderHeader() {
    const tr = node('tr');
    const count = board.problems.map(() => 0);
    for (const r of rows)
      if (r.team.ranked)
        r.states.forEach((s, i) => {
          if (s.time != null) count[i]++;
        });
    for (const [label, cls] of [
      ['#', 'rank'],
      ['Team', 'team'],
      ['Solved', 'solves'],
      ['Penalty', 'penalty'],
    ]) {
      const th = node('th', label, cls);
      th.scope = 'col';
      tr.append(th);
    }
    board.problems.forEach((problem, i) => {
      const th = node('th', problem.label, 'pb');
      th.scope = 'col';
      th.title = [problem.title, '해결 ' + count[i] + '팀'].filter(Boolean).join(' · ');
      if (applied > 0) th.append(node('small', count[i] || '·'));
      tr.append(th);
    });
    root.querySelector('thead').replaceChildren(tr);
  }

  function teamRow(row, fragment) {
    const { team, rank, solved, penalty, states } = row;
    const tr = node('tr');
    tr.dataset.id = team.id;
    if (!team.ranked) tr.classList.add('unranked');
    if (pins.has(team.id)) tr.classList.add('pinned');
    const teamCell = node('td', '', 'team');
    const pin = node('button', pins.has(team.id) ? '★' : '☆', 'pin');
    pin.dataset.pin = team.id;
    pin.setAttribute('aria-label', team.name + ' 고정');
    pin.setAttribute('aria-pressed', String(pins.has(team.id)));
    pin.title = pins.has(team.id) ? '고정 해제' : '팀 고정';
    const name = node('button', '', 'team-label');
    name.setAttribute('aria-expanded', String(expanded.has(team.id)));
    name.dataset.expand = team.id;
    name.append(node('span', team.name));
    const meta = [team.organization, team.category, team.disqualified && 'DQ'].filter(Boolean).join(' · ');
    if (meta) name.append(node('small', meta));
    teamCell.append(pin, name);
    tr.append(
      node('td', rank, 'rank'),
      teamCell,
      node('td', solved, 'solves'),
      node('td', penalty, 'penalty'),
    );
    const details = expanded.has(team.id) ? node('div', '', 'breakdown') : null;
    for (const [i, s] of states.entries()) {
      const state =
        s.time != null ? (s.first ? 'first' : 'solved') : s.pending ? 'frozen' : s.failed ? 'failed' : '';
      const td = node('td', problemText(s), 'pb ' + state);
      const label = board.problems[i].label;
      if (state) td.title = label + ' · ' + describe(s);
      tr.append(td);
      if (details && state) {
        const item = node('div');
        item.append(node('b', label + ' ' + problemText(s), state), node('span', describe(s)));
        details.append(item);
      }
    }
    fragment.append(tr);
    if (details) {
      const detail = node('tr', '', 'detail');
      const td = node('td');
      td.colSpan = columns();
      td.append(node('strong', team.name + (meta ? ' · ' + meta : '')));
      if (!details.childElementCount) details.textContent = '이 시점에 표시할 제출이 없습니다.';
      td.append(details);
      detail.append(td);
      fragment.append(detail);
    }
  }
  function render(keepPosition = false) {
    if (!board) return;
    const query = normalize($('search').value);
    if (!pins.size) near = false;
    $('near').hidden = !pins.size;
    $('near').setAttribute('aria-pressed', String(near));
    $('near').textContent = near ? '전체 순위' : '주변 순위';
    let list = rows;
    if (query) list = rows.filter((r) => r.team.search.includes(query));
    else if (near) {
      const indexes = new Set();
      rows.forEach((r, i) => {
        if (pins.has(r.team.id)) for (let j = i - 3; j <= i + 3; j++) indexes.add(j);
      });
      list = rows.filter((_, i) => indexes.has(i));
    } else if (pins.size) {
      list = rows.filter((r) => pins.has(r.team.id)).concat(rows.filter((r) => !pins.has(r.team.id)));
    }
    const frag = document.createDocumentFragment();
    for (const r of list) teamRow(r, frag);
    if (!list.length) {
      const tr = node('tr'),
        td = node('td', '검색 결과가 없습니다.');
      td.colSpan = columns();
      tr.append(td);
      frag.append(tr);
    }
    const previous = scroll.scrollTop;
    renderHeader();
    body.replaceChildren(frag);
    scroll.scrollTop = keepPosition ? previous : 0;
    const status = [formatTime(applied) + ' / ' + formatTime(board.duration)];
    if (frozen != null) status.push(frozen === 'original' ? '원본 프리즈' : '프리즈 ' + formatTime(frozen));
    if (query || near) status.push(list.length + '팀');
    $('applied').textContent = status.join(' · ');
  }
  function setLink() {
    if (select) url.searchParams.set('contest', current.id);
    url.searchParams.delete('freeze');
    if (frozen != null) url.searchParams.set('freeze', frozen === 'original' ? frozen : formatTime(frozen));
    url.hash = '';
    return url.href;
  }
  async function choose(entry, initial = false) {
    const id = ++generation;
    board = null;
    current = entry;
    $('controls').disabled = true;
    $('share').disabled = true;
    $('meta').textContent = '불러오는 중…';
    $('note').textContent = $('applied').textContent = '';
    body.replaceChildren();
    root.querySelector('thead').replaceChildren();
    clearErrors();
    pins.clear();
    expanded.clear();
    $('elapsed').value = '0:00';
    $('search').value = $('freeze').value = $('start').value = $('clock').value = '';
    manualFreeze = '';
    $('original').checked = $('freeze').disabled = false;
    $('freeze').placeholder = '없음';
    $('original-wrap').hidden = true;
    $('near').hidden = true;
    applied = 0;
    frozen = null;
    if (select) {
      select.value = entry.id;
      $('source').href = entry.sourceUrl;
      if (!initial) history.replaceState(null, '', setLink());
    }
    try {
      const data = await load(entry);
      if (id !== generation) return;
      board = prepareBoard(data);
      $('original-wrap').hidden = !board.contest.original;
      if (initial && url.searchParams.has('freeze')) {
        const f = url.searchParams.get('freeze');
        if (f === 'original' && board.contest.original) {
          $('original').checked = $('freeze').disabled = true;
          $('freeze').placeholder = '원본';
          frozen = f;
        } else {
          const t = parseDuration(f, !select);
          if (t != null && t <= board.duration) {
            frozen = t;
            $('freeze').value = formatTime(t);
          }
        }
      }
      $('meta').textContent = board.entries.length + '팀 · ' + board.problems.length + '문제';
      $('note').textContent = board.hasRuns
        ? '문제 아래 숫자는 이 시점까지 해결한 팀 수입니다. 밑줄은 첫 풀이입니다.'
        : '정답 시각 기준입니다. 미해결 오답은 종료 후에만 표시하며 프리즈 중에는 이후 제출을 숨깁니다.';
      $('controls').disabled = false;
      $('share').disabled = false;
      switchMode(clock ? 'clock' : 'elapsed');
      rows = board.compute(0, frozen);
      render();
      scroll.scrollLeft = 0;
    } catch (error) {
      if (id !== generation) return;
      $('meta').textContent = '불러오기 실패';
      message(error.message + ' 페이지를 새로고침해 주세요.');
    }
  }
  for (const b of root.querySelectorAll('[data-mode]')) b.onclick = () => switchMode(b.dataset.mode);
  $('apply').onclick = () => apply();
  $('now').onclick = () => apply(true);
  $('refresh').onclick = () => {
    $('clock').value = nowText();
    clearErrors();
  };
  $('original').onchange = () => {
    const useOriginal = $('original').checked;
    if (useOriginal) manualFreeze = $('freeze').value;
    $('freeze').disabled = useOriginal;
    $('freeze').value = useOriginal ? '' : manualFreeze;
    $('freeze').placeholder = useOriginal ? '원본' : '없음';
    clearErrors();
    caption();
  };
  for (const k of ['elapsed', 'start', 'clock', 'freeze']) {
    $(k).oninput = () => {
      clearErrors();
      caption();
    };
    $(k).onkeydown = (event) => {
      if (event.key === 'Enter' && !event.isComposing) {
        event.preventDefault();
        apply();
      }
    };
  }
  let frame;
  $('search').oninput = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => render());
  };
  $('near').onclick = () => {
    near = !near;
    $('search').value = '';
    render();
  };
  $('wide').onclick = () => {
    const wide = root.classList.toggle('wide');
    $('wide').setAttribute('aria-pressed', String(wide));
    $('wide').textContent = wide ? '요약 표' : '전체 표';
    render(true);
    scroll.scrollLeft = 0;
  };
  body.onclick = (event) => {
    const tr = event.target.closest('tr[data-id]');
    if (!tr) return;
    const id = tr.dataset.id;
    const pin = event.target.closest('[data-pin]');
    const selected = pin ? pins : expanded;
    if (selected.has(id)) selected.delete(id);
    else selected.add(id);
    if (pin && !near && !selected.has(id)) render(true);
    else render(!pin);
    const next = Array.from(body.querySelectorAll(pin ? '[data-pin]' : '[data-expand]')).find(
      (b) => (b.dataset.pin ?? b.dataset.expand) === id,
    );
    if (next && event.detail === 0) next.focus();
  };
  $('help').onclick = () => {
    const help = root.querySelector('#board-guide');
    help.hidden = !help.hidden;
    $('help').setAttribute('aria-expanded', String(!help.hidden));
  };
  $('share').onclick = async () => {
    const link = setLink();
    try {
      await navigator.clipboard.writeText(link);
      $('share').textContent = '복사됨';
      setTimeout(() => {
        $('share').textContent = '링크 복사';
      }, 1500);
    } catch {
      window.prompt('0:00부터 시작하는 연습 링크', link);
    }
  };
  if (select) {
    select.replaceChildren(...entries.map((e) => new Option(e.label, e.id)));
    select.onchange = () => choose(entries.find((e) => e.id === select.value));
  }
  await choose(entries.find((e) => e.id === url.searchParams.get('contest')) ?? entries[0], true);
}
