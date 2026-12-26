# Vietnam ICPC Archive / Dynamic Scoreboards

## Scope

- The Projects hub links to `/projects/icpc-vietnam/`.
- The archive lists only contests with both a working VNOJ upsolving contest and a replayable final scoreboard.
- 33 contests through 2026 and four additional Regional HSGS tables.
- Keep 2024 Southern out until a working VNOJ upsolve is available.
- Mark Southern 2022, 2023 and 2025 as preliminary, matching the source labels.
- 2021 Central's replay window extends to 330 minutes to include solves through minute 329.
  This is a replay window, not an assertion about its official schedule.
- 2022 Southern runs for 330 minutes, 2025 Central and Southern for 315, Northern 2025 for 310.

## Data

- `src/data/icpcVietnamContests.js` is the source catalog.
- `npm.cmd run generate:icpc-vietnam` fetches the public final scoreboards and writes normalized payloads under `public/projects/icpc-vietnam/data/`.
- The generator supports VNOJ, DOMjudge, DNOJ, Kattis and FIT-HCMUS snapshots.
- Generated payloads are committed. The normal Astro build does not fetch remote scoreboards.
- Each generated team is checked against the source final Solved and Penalty values before a payload is written.

## Replay and verification

- Regional (including HSGS), National, Northern and Central for 2025 and 2026
  have replay files. Verify all cell attempts, solve times at minute precision,
  scores and penalties against their source snapshots. Preserve submission
  order, store the elapsed second and use the exact contest duration.
- Other boards use AC times and aggregate attempts. Never invent WA times
  or reveal post-freeze solves via pending markers. Failed-only counts are
  visible only at the end with no active freeze.
- A blank DOMjudge rank on a fully tied row inherits the previous rank.
  Keep explicit disqualifications separate. Prefer the recorded first solver.
  Show published ranks and order at the end. Mid-contest ties use solved,
  penalty, last solved minute and then stable name order.
- npm.cmd run generate:icpc-vietnam refreshes the public files. Use node
  scripts/buildIcpcVietnamScoreboards.mjs without --write to verify sources.
  The generator checks the browser scoring engine at actual contest end.
- Run node --test scripts/toys.test.mjs and npm.cmd run build. Verify direct
  and clock modes, freeze, search, pinned teams and mobile detail expansion.
