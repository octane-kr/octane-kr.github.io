// All input adapters use elapsed seconds. Only scoring rounds down to minutes.
export function parseDuration(input, seconds = false) {
  const value = input.trim();
  if (/^\d+$/.test(value)) return Number(value) * 60;
  const parts = value.match(/^(\d{1,2}):([0-5]\d)(?::([0-5]\d))?$/);
  if (!parts || (!seconds && parts[3] != null)) return null;
  return Number(parts[1]) * 3600 + Number(parts[2]) * 60 + Number(parts[3] || 0);
}

export function formatTime(value) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    Math.floor(value / 3600) +
    ':' +
    pad(Math.floor(value / 60) % 60) +
    (value % 60 ? ':' + pad(value % 60) : '')
  );
}

export function elapsed(start, now) {
  const a = parseDuration(start),
    b = parseDuration(now);
  if (a == null || b == null || a >= 86400 || b >= 86400) return null;
  return (b - a + 86400) % 86400;
}

export const normalize = (text) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\s\p{M}]/gu, '')
    .replaceAll('đ', 'd');

export function prepareBoard(data) {
  const { teams, problems, contest, runs } = data;
  const duration = contest.contestMinutes * 60;
  if (!teams?.length || !problems?.length || !duration) throw new Error('순위표 자료가 비어 있습니다.');
  const entries = teams.map((team, i) => ({
    ...team,
    index: i,
    id: String(team.id),
    ranked: team.ranked !== false,
    search: normalize([team.name, team.organization, team.category].filter(Boolean).join(' ')),
  }));
  const byLabel = new Intl.Collator(contest.ucpc ? 'ko' : 'vi');
  const byScore = (a, b) => b.solved - a.solved || a.penalty - b.penalty || a.last - b.last;
  const cells = () => problems.map(() => ({ failed: 0, pending: 0, time: null, first: false }));
  function compute(at, freeze = null) {
    if (
      !Number.isInteger(at) ||
      at < 0 ||
      at > duration ||
      (freeze === 'original'
        ? !contest.original
        : freeze !== null && (!Number.isInteger(freeze) || freeze < 0 || freeze > duration))
    ) {
      throw new RangeError('대회 시간 범위를 확인해 주세요.');
    }
    const final = at === duration && (freeze == null || freeze === duration);
    const rows = entries.map((team) => ({
      team,
      states: cells(),
      solved: 0,
      penalty: 0,
      last: 0,
      rank: '-',
    }));
    const first = new Map();
    function solve(row, j, time, minute) {
      const cell = row.states[j];
      cell.time = time;
      cell.penalty = minute + 20 * cell.failed;
      row.solved++;
      row.penalty += cell.penalty;
      row.last = Math.max(minute, row.last);
      if (!row.team.ranked) return;
      const previous = first.get(j);
      const source = problems[j].firstTeamId;
      if (source != null ? String(source) === row.team.id : !previous || previous.time > time) {
        if (previous) previous.first = false;
        first.set(j, cell);
        cell.first = true;
      }
    }
    if (at > 0 && runs) {
      for (const [i, j, accepted, time, frozen] of runs) {
        if (time > at) break;
        const row = rows[i],
          cell = row.states[j];
        if (cell.time != null) continue;
        const hidden = freeze === 'original' ? frozen : freeze != null && freeze < duration && time >= freeze;
        if (hidden) cell.pending++;
        else if (accepted) solve(row, j, time, Math.floor(time / 60));
        else cell.failed++;
      }
    } else if (at > 0) {
      for (const row of rows) {
        for (const [j, result] of row.team.results.entries()) {
          if (
            result.status === 'solved' &&
            result.acceptedAtSeconds <= at &&
            (freeze == null || freeze === duration || result.acceptedAtSeconds < freeze)
          ) {
            row.states[j].failed = result.attempts - 1;
            solve(row, j, result.acceptedAtSeconds, result.acceptedMinute);
          } else if (final && result.status === 'failed') {
            row.states[j].failed = result.attempts;
          }
        }
      }
    }
    if (final && !contest.ucpc) {
      // Source order can encode additional tiebreakers unavailable at intermediate times.
      for (const row of rows) row.rank = row.team.finalRank ?? '-';
      return rows;
    }
    rows.sort(
      (a, b) =>
        byScore(a, b) || byLabel.compare(a.team.name, b.team.name) || a.team.id.localeCompare(b.team.id),
    );
    let previous = null,
      count = 0;
    for (const row of rows) {
      if (!row.team.ranked) continue;
      count++;
      row.rank = previous && !byScore(previous, row) ? previous.rank : count;
      previous = row;
    }
    return rows;
  }
  return { contest, problems, entries, duration, compute, hasRuns: Boolean(runs) };
}

export function fromSpotboard(entry, payload, extra = {}) {
  const problems = [...payload.contest.problems]
    .sort((a, b) => a.id - b.id)
    .map((p) => ({ ...p, label: p.name }));
  const teams = [...payload.contest.teams, ...(extra.teams || [])].map((t) => {
    const parts = t.name.match(/^(.*?) \(([\s\S]*)\)$/);
    return parts ? { ...t, name: parts[1], organization: parts[2] } : t;
  });
  const teamIndex = new Map(teams.map((t, i) => [String(t.id), i]));
  const problemIndex = new Map(problems.map((p, i) => [String(p.id), i]));
  const official = payload.runs.runs;
  const firstFrozen = Math.min(...official.filter((r) => r.frozen).map((r) => r.submissionTime));
  const lastOpen = Math.max(...official.filter((r) => !r.frozen).map((r) => r.submissionTime));
  const original = Number.isFinite(firstFrozen) && firstFrozen >= lastOpen;
  const runs = [...official, ...(extra.runs || [])]
    .sort((a, b) => a.submissionTime - b.submissionTime || Number(a.id) - Number(b.id))
    .map((r) => {
      const i = teamIndex.get(String(r.team)),
        j = problemIndex.get(String(r.problem));
      if (i == null || j == null || !['Yes', 'No'].includes(r.result))
        throw new Error('제출 기록을 확인해 주세요.');
      return [
        i,
        j,
        r.result === 'Yes',
        r.submissionTime * 60,
        teams[i].ranked === false ? r.submissionTime >= firstFrozen : Boolean(r.frozen),
      ];
    });
  return { contest: { ...entry, ucpc: true, original }, problems, teams, runs };
}
