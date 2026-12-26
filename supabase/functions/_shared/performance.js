export const FORMULA_VERSION = 2;
const MIN_RATING = -500;
const MAX_RATING = 6000;
const RATING_RANGE = MAX_RATING - MIN_RATING;
const NEW_DEFAULT_RATING = 1400;
const NEW_ACCOUNT_POLICY_START_SECONDS = Date.UTC(2020, 4, 24, 17, 14) / 1000;
const NEW_ACCOUNT_DISPLAY_BONUSES = [500, 350, 250, 150, 100, 50];
const NEW_ACCOUNT_HIDDEN_OFFSETS = [1400, 900, 550, 300, 150, 50];
const lossProbabilityCache = new Float64Array(2 * RATING_RANGE + 1);
for (let diff = -RATING_RANGE; diff <= RATING_RANGE; diff += 1) {
  lossProbabilityCache[diff + RATING_RANGE] = 1 / (1 + Math.pow(10, diff / 400));
}

const clampInteger = (n, a, b) => Math.max(a, Math.min(b, Math.trunc(n)));
const normalizeHandle = (name) => name.trim().toLowerCase();

export function estimateContestPerformance(ratingChanges, contestMeta, selectedHandles, selectedHistoryContext = new Map()) {
  if (!Array.isArray(ratingChanges) || ratingChanges.length === 0) return [];

  const contestants = ratingChanges
    .filter((change) => change && change.handle && Number.isFinite(Number(change.rank)))
    .map((change) => {
      const normalizedHandle = normalizeHandle(change.handle);
      const selectedContext = selectedHistoryContext.get(`${change.contestId}:${normalizedHandle}`) || null;
      const ratingUpdateTimeSeconds = Number(change.ratingUpdateTimeSeconds || contestMeta.ratingUpdateTimeSeconds || 0);
      const historyIndex = selectedContext?.historyIndex ?? null;
      const oldRating = Number(change.oldRating) || 0;
      const newRating = Number(change.newRating) || 0;
      const displayBonus = newAccountDisplayBonus(ratingUpdateTimeSeconds, historyIndex);
      return {
        handle: change.handle,
        normalizedHandle,
        rank: Number(change.rank),
        oldRating,
        newRating,
        historyIndex,
        displayBonus,
        // The field must be independent of the viewers' handle list. Only the
        // focal player's full history is guaranteed to be available.
        effectiveRating: adjustedOldRating(oldRating, ratingUpdateTimeSeconds),
        personalRating: adjustedOldRating(oldRating, ratingUpdateTimeSeconds, historyIndex),
        rawDelta: 0,
        predictedDelta: 0,
      };
    });

  if (contestants.length === 0) return [];

  const ratingCounts = new Map();
  for (const contestant of contestants) {
    const rating = clampInteger(contestant.effectiveRating, MIN_RATING, MAX_RATING);
    contestant.effectiveRating = rating;
    ratingCounts.set(rating, (ratingCounts.get(rating) || 0) + 1);
  }

  const seedBase = buildSeedBase(ratingCounts);
  const seedForRating = (rating, ownRating) => {
    const bounded = clampInteger(rating, MIN_RATING, MAX_RATING);
    return seedBase(bounded) - lossProbability(bounded, ownRating);
  };
  const rankToRating = (rank, ownRating) => {
    if (seedForRating(MIN_RATING, ownRating) < rank) return MIN_RATING;
    if (seedForRating(MAX_RATING, ownRating) >= rank) return MAX_RATING;

    let low = MIN_RATING;
    let high = MAX_RATING;
    while (low < high) {
      const mid = Math.floor((low + high + 1) / 2);
      if (seedForRating(mid, ownRating) >= rank) {
        low = mid;
      } else {
        high = mid - 1;
      }
    }
    return low;
  };
  const calculateDelta = (contestant, assumedRating) => {
    const seed = seedForRating(assumedRating, contestant.effectiveRating);
    const targetRank = Math.sqrt(contestant.rank * seed);
    const neededRating = rankToRating(targetRank, contestant.effectiveRating);
    return Math.trunc((neededRating - assumedRating) / 2);
  };

  for (const contestant of contestants) {
    contestant.rawDelta = calculateDelta(contestant, contestant.effectiveRating);
  }

  const adjustment = calculateDeltaAdjustment(contestants);

  return contestants
    .filter((contestant) => selectedHandles.has(contestant.normalizedHandle))
    .map((contestant) => {
      const estimatedPerformance = calculatePerformance(contestant, calculateDelta, adjustment);
      const performanceValue = Number.isFinite(estimatedPerformance) ? estimatedPerformance : MAX_RATING;
      return {
        handle: contestant.handle,
        contestId: contestMeta.contestId,
        contestName: contestMeta.contestName,
        ratingUpdateTimeSeconds: contestMeta.ratingUpdateTimeSeconds,
        rank: contestant.rank,
        oldRating: contestant.oldRating,
        newRating: contestant.newRating,
        officialDelta: contestant.newRating - contestant.oldRating,
        estimatedTrueDelta: contestant.newRating - contestant.oldRating - contestant.displayBonus,
        predictedDelta: calculateDelta(contestant, contestant.personalRating) + adjustment,
        effectiveOldRating: contestant.personalRating,
        displayBonus: contestant.displayBonus,
        ratedContestNumber: contestant.historyIndex == null ? null : contestant.historyIndex + 1,
        performance: performanceValue,
        capped: !Number.isFinite(estimatedPerformance),
        participantCount: contestants.length,
      };
    });
}

export function adjustedOldRating(oldRating, ratingUpdateTimeSeconds, historyIndex = null) {
  if (!usesModernNewAccountPolicy(ratingUpdateTimeSeconds)) {
    return oldRating;
  }
  if (historyIndex != null && historyIndex >= 0 && historyIndex < NEW_ACCOUNT_HIDDEN_OFFSETS.length) {
    return oldRating + NEW_ACCOUNT_HIDDEN_OFFSETS[historyIndex];
  }
  if (oldRating === 0) {
    return NEW_DEFAULT_RATING;
  }
  return oldRating;
}

export function newAccountDisplayBonus(ratingUpdateTimeSeconds, historyIndex) {
  if (!usesModernNewAccountPolicy(ratingUpdateTimeSeconds)) {
    return 0;
  }
  if (historyIndex == null || historyIndex < 0 || historyIndex >= NEW_ACCOUNT_DISPLAY_BONUSES.length) {
    return 0;
  }
  return NEW_ACCOUNT_DISPLAY_BONUSES[historyIndex];
}

export function usesModernNewAccountPolicy(ratingUpdateTimeSeconds) {
  return Number(ratingUpdateTimeSeconds) >= NEW_ACCOUNT_POLICY_START_SECONDS;
}

function buildSeedBase(ratingCounts) {
  const entries = Array.from(ratingCounts.entries()).sort((a,b) => a[0]-b[0]);
  const cache = new Float64Array(RATING_RANGE + 1);
  return (rating) => {
    const index = rating - MIN_RATING;
    if (cache[index]) return cache[index];
    let seed = 1;
    for (const [other, n] of entries) seed += n * lossProbability(rating, other);
    cache[index] = seed;
    return seed;
  };
}

function lossProbability(rating, opponentRating) {
  const diff = rating - opponentRating;
  if (diff >= -RATING_RANGE && diff <= RATING_RANGE) {
    return lossProbabilityCache[diff + RATING_RANGE];
  }
  return 1 / (1 + Math.pow(10, diff / 400));
}

function calculateDeltaAdjustment(contestants) {
  const byRating = contestants.slice().sort((left, right) => right.effectiveRating - left.effectiveRating);
  const totalDelta = byRating.reduce((sum, contestant) => sum + contestant.rawDelta, 0);
  const primaryAdjustment = Math.trunc(-totalDelta / byRating.length) - 1;

  const leaderCount = Math.min(4 * Math.round(Math.sqrt(byRating.length)), byRating.length);
  const leaderDelta = byRating
    .slice(0, leaderCount)
    .reduce((sum, contestant) => sum + contestant.rawDelta + primaryAdjustment, 0);
  const leaderAdjustment = Math.min(Math.max(Math.trunc(-leaderDelta / leaderCount), -10), 0);
  return primaryAdjustment + leaderAdjustment;
}

function calculatePerformance(contestant, calculateDelta, adjustment) {
  if (contestant.rank === 1) {
    return Infinity;
  }

  const condition = (rating) => calculateDelta(contestant, rating) + adjustment <= 0;
  if (condition(MIN_RATING)) return MIN_RATING;
  if (!condition(MAX_RATING)) return Infinity;

  let low = MIN_RATING;
  let high = MAX_RATING;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (condition(mid)) {
      high = mid;
    } else {
      low = mid + 1;
    }
  }
  return low;
}
