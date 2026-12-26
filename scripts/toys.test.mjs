import assert from 'node:assert/strict';
import { performanceContests, missingPoints, pointKey } from '../public/codeforces-lab/queries.js';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { icpcVietnamScoreboards as vietnam } from '../src/data/icpcVietnamContests.js';
import { fromSpotboard, prepareBoard, elapsed, parseDuration } from '../public/scoreboard/standings.js';
import {
  estimateContestPerformance,
  adjustedOldRating,
  newAccountDisplayBonus,
} from '../supabase/functions/_shared/performance.js';

const read = (name) => readFileSync(new URL('../public/' + name, import.meta.url), 'utf8');
const window = {};
const script = (file) => vm.runInNewContext(read('ucpc-scoreboard/data/' + file), { window });
script('manifest.js');
script('unofficial-overlays.js');
const entries = window.UCPC_SCOREBOARD_ARCHIVE_MANIFEST.scoreboards;
for (const entry of entries) script(entry.dataFile);

function ucpc(id, overlay = true) {
  const entry = entries.find((e) => e.id === id);
  const extra = overlay ? window.UCPC_SCOREBOARD_UNOFFICIAL_OVERLAYS[id] : null;
  return prepareBoard(fromSpotboard(entry, window.UCPC_SCOREBOARD_ARCHIVE_PAYLOADS[id], extra || {}));
}
function vn(id) {
  return prepareBoard(JSON.parse(read('projects/icpc-vietnam/data/' + id + '.json')));
}
function safeStart(board) {
  for (const row of board.compute(0)) {
    assert.equal(row.solved, 0);
    assert.equal(row.penalty, 0);
    assert.equal(row.rank, row.team.ranked ? 1 : '-');
    assert.ok(row.states.every((s) => !s.failed && !s.pending && !s.first && s.time === null));
  }
  assert.throws(() => board.compute(board.duration + 1));
  assert.throws(() => board.compute(0, board.duration + 1));
}
test('clock rollover and incomplete input', () => {
  assert.equal(elapsed('23:30', '00:15'), 2700);
  assert.equal(elapsed('09:00', '08:59'), 86340);
  assert.equal(parseDuration('2:3'), null);
  assert.equal(parseDuration('2:60'), null);
  assert.equal(parseDuration('2:03:10', true), 7390);
  assert.equal(parseDuration('137'), 8220);
});
test('every UCPC snapshot starts blank and finishes with the recorded solves', () => {
  for (const e of entries) {
    const board = ucpc(e.id, false);
    safeStart(board);
    const rows = board.compute(board.duration);
    assert.equal(rows.length, e.teams);
    const expected = new Set(
      window.UCPC_SCOREBOARD_ARCHIVE_PAYLOADS[e.id].runs.runs
        .filter((r) => r.result === 'Yes')
        .map((r) => r.team + '/' + r.problem),
    );
    assert.equal(
      rows.reduce((n, r) => n + r.solved, 0),
      expected.size,
    );
  }
});
test('original and user-defined freezes differ within the same minute', () => {
  const b = ucpc('ucpc-2026-qualifier');
  const pending = (rows) => rows.reduce((n, r) => n + r.states.reduce((a, c) => a + c.pending, 0), 0);
  assert.equal(pending(b.compute(7200, 'original')), 8);
  assert.equal(pending(b.compute(7200, 7200)), 9);
  assert.equal(pending(b.compute(7200)), 0);
});
test('the unofficial row never affects ranks or first solves', () => {
  const a = ucpc('ucpc-2026-final'),
    b = ucpc('ucpc-2026-final', false);
  for (const freeze of [null, 14400]) {
    const rows = a.compute(18000, freeze);
    const extra = rows.find((r) => !r.team.ranked);
    assert.deepEqual([extra.rank, extra.solved, extra.penalty], freeze ? ['-', 8, 1161] : ['-', 9, 1572]);
    if (freeze) assert.equal(extra.states[7].pending, 7);
    const visible = (rows) =>
      rows.filter((r) => r.team.ranked).map((r) => [r.team.id, r.rank, r.states.map((s) => s.first)]);
    assert.deepEqual(visible(rows), visible(b.compute(18000, freeze)));
  }
});
test('every Vietnam board reaches the full score, empty cells stay hidden under freeze', () => {
  for (const entry of vietnam) {
    const b = vn(entry.slug);
    safeStart(b);
    assert.equal(b.hasRuns, entry.hasReplay);
    assert.equal(b.duration, entry.contestMinutes * 60);
    const end = b.compute(b.duration);
    const cutoff = b.compute(b.duration, 14400);
    for (const row of end) {
      const ac = row.team.results.filter((r) => r.status === 'solved');
      assert.equal(row.solved, ac.length, entry.slug);
      assert.equal(
        row.penalty,
        ac.reduce((n, r) => n + r.acceptedMinute + 20 * (r.attempts - 1), 0),
      );
      assert.equal(row.rank, row.team.finalRank ?? '-');
    }
    for (const r of cutoff)
      for (const s of r.states) {
        if (!b.hasRuns) assert.equal(s.pending, 0);
        if (s.time != null) assert.ok(s.time < 14400);
      }
  }
});
test('extended contests and inherited DOMjudge ties', () => {
  for (const [slug, rank, solved, penalty] of [
    ['2021-central', 1, 12, 1643],
    ['2022-southern', 1, 11, 2054],
    ['2025-central', 10, 10, 1190],
    ['2025-northern', 3, 7, 1562],
  ]) {
    const b = vn(slug),
      row = b.compute(b.duration).find((r) => r.rank === rank);
    assert.deepEqual([row.solved, row.penalty], [solved, penalty]);
    assert.ok(b.compute(18000).find((r) => r.team.id === row.team.id).solved < solved);
  }
  assert.equal(
    vn('2023-southern')
      .compute(18000)
      .find((r) => r.team.name === 'TDTU-10').rank,
    451,
  );
});
test('Vietnam replay includes attempts on unsolved problems', () => {
  const b = vn('2025-regional');
  const get = (t) => b.compute(t).find((r) => r.team.id === 'team99');
  assert.equal(get(1167).solved, 1);
  assert.equal(get(1168).solved, 2);
  const pending = b.compute(18000, 14400).flatMap((t) => t.states.filter((s) => s.pending));
  assert.equal(pending.length, 265);
  assert.equal(
    pending.reduce((n, s) => n + s.pending, 0),
    894,
  );
});
test('changing the selected cohort does not change a performance point', () => {
  const t = 1781022900;
  const meta = { contestId: 42, ratingUpdateTimeSeconds: t, contestName: 'Round' };
  const input = [2000, 1600, 0, 800, 1950, 1567].map((oldRating, i) => ({
    ...meta,
    handle: 'demo' + i,
    oldRating,
    newRating: oldRating + 10,
    rank: i + 1,
  }));
  const estimate = (handles) =>
    estimateContestPerformance(
      input,
      meta,
      new Set(handles),
      new Map(handles.map((h) => ['42:' + h, { historyIndex: 2 }])),
    );
  const one = estimate(['demo1'])[0],
    all = estimate(input.map((r) => r.handle));
  assert.deepEqual(one, all[1]);
  assert.equal(all[0].capped, true);
  assert.equal(adjustedOldRating(0, t), 1400);
  assert.equal(adjustedOldRating(800, t, 2), 1350);
  assert.equal(newAccountDisplayBonus(t, 2), 250);
  assert.equal(newAccountDisplayBonus(1500000000, 2), 0);
});

test('the cache does not request missing points for non-participants', () => {
  const table = { A: [1, 3], B: [2, 3] };
  const contests = performanceContests(
    ['A', 'B'],
    (h) => table[h].map((id) => ({ contestId: id, ratingUpdateTimeSeconds: id })),
    () => true,
  );
  const cache = new Set([pointKey('a', 1), pointKey('b', 2), pointKey('b', 3)]);
  assert.deepEqual(
    missingPoints(contests, cache).map((c) => c.contestId),
    [3],
  );
  cache.add(pointKey('A', 3));
  assert.deepEqual(missingPoints(contests, cache), []);
});
