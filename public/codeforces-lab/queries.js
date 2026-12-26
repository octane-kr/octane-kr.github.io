// A missing point is relevant only to a handle that actually played the round.
export const pointKey = (handle, id) => handle.trim().toLowerCase() + ':' + id;
export function missingPoints(contests, rows) {
  return contests.filter((c) => c.handles.some((h) => !rows.has(pointKey(h, c.contestId))));
}
export function performanceContests(handles, getHistory, include) {
  const contestsById = new Map();
  for (const handle of handles) {
    const history = getHistory(handle).filter((change) => include(change.ratingUpdateTimeSeconds));
    for (const change of history) {
      const existing = contestsById.get(change.contestId);
      contestsById.set(change.contestId, {
        contestId: change.contestId,
        handles: [...(existing?.handles || []), handle],
        contestName: change.contestName,
        ratingUpdateTimeSeconds: Math.max(
          existing?.ratingUpdateTimeSeconds || 0,
          change.ratingUpdateTimeSeconds,
        ),
      });
    }
  }
  return Array.from(contestsById.values()).sort(
    (left, right) => left.ratingUpdateTimeSeconds - right.ratingUpdateTimeSeconds,
  );
}
