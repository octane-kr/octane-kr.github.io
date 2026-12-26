(async function () {
  'use strict';

  const root = document.querySelector('[data-cf-lab]');
  if (!root) return;

  const { pointKey, missingPoints, performanceContests } = await import(
    './queries.js' + new URL(import.meta.url).search
  );
  const API_BASE = 'https://codeforces.com/api/';
  const REQUEST_GAP_MS = 2100;
  const CACHE_PREFIX = 'cf-lab-cache-v2:';
  const PAGE_SIZE = 1000;
  const {
    FORMULA_VERSION,
    estimateContestPerformance,
    adjustedOldRating,
    newAccountDisplayBonus,
    usesModernNewAccountPolicy,
  } = await import(root.dataset.engine);
  const $ = (key) => root.querySelector('[data-' + key + ']');
  const COLORS = [
    '#2457c5',
    '#b91c1c',
    '#15803d',
    '#7c3aed',
    '#c2410c',
    '#0f766e',
    '#be185d',
    '#4b5563',
    '#717314',
    '#844665',
    '#006592',
    '#6d5132',
  ];

  const form = root.querySelector('[data-handle-form]');
  const handlesInput = root.querySelector('[data-handles]');
  const statusNode = root.querySelector('[data-status]');
  const usersSectionNode = root.querySelector('[data-users-section]');
  const userListNode = root.querySelector('[data-user-list]');
  const ratingChartNode = root.querySelector('[data-rating-chart]');
  const loadPerformanceButton = root.querySelector('[data-load-performance]');
  const performanceChartNode = root.querySelector('[data-performance-chart]');
  const performanceSummaryNode = root.querySelector('[data-performance-summary]');
  const findFreshButton = root.querySelector('[data-find-fresh]');
  const officialDivisionInputs = Array.from(root.querySelectorAll('[data-official-division]'));
  const includeGymInput = root.querySelector('[data-include-gym]');
  const gymDurationFieldset = root.querySelector('[data-gym-duration]');
  const gymMinInput = root.querySelector('[data-gym-min]');
  const gymMaxInput = root.querySelector('[data-gym-max]');
  const scanDepthSelect = root.querySelector('[data-scan-depth]');
  const freshLimitInput = root.querySelector('[data-fresh-limit]');
  const freshResultsNode = root.querySelector('[data-fresh-results]');
  const headToHeadNode = root.querySelector('[data-head-to-head]');
  const tabButtons = Array.from(root.querySelectorAll('[data-cf-tab]'));
  const tabPanels = Array.from(root.querySelectorAll('[data-cf-panel]'));
  const ratingStartInput = root.querySelector('[data-rating-start]');
  const ratingEndInput = root.querySelector('[data-rating-end]');
  const performanceStartInput = root.querySelector('[data-performance-start]');
  const performanceEndInput = root.querySelector('[data-performance-end]');

  const SCAN_DEPTHS = {
    quick: { value: 'quick', label: '최근 1,000개', maxPages: 1, complete: false },
    standard: { value: 'standard', label: '최근 20,000개', maxPages: 20, complete: false },
    careful: { value: 'careful', label: '최근 100,000개', maxPages: 100, complete: false },
    complete: { value: 'complete', label: '전체', maxPages: Infinity, complete: true },
  };

  const state = {
    requestedHandles: [],
    handles: [],
    users: [],
    histories: new Map(),
    touchedByHandle: new Map(),
    performanceRows: [],
    performanceRequested: false,
  };

  let requestChain = Promise.resolve();
  let lastNetworkAt = 0;
  const remoteCache = readRemoteCacheConfig();

  let running = null;
  let freshData = null;
  let pair = null;
  const selectedSeries = new WeakMap();
  let resizeFrame;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      if (!sameHandles() || running) return;
      if (ratingChartNode.clientWidth) renderRatingGraphAndTable();
      if (performanceChartNode.clientWidth) renderPerformanceGraphAndTable();
    });
  });
  const check = () => {
    if (running?.signal.aborted) throw new DOMException('중지', 'AbortError');
  };
  $('stop').onclick = () => running?.abort();
  for (const input of [
    ...officialDivisionInputs,
    includeGymInput,
    gymMinInput,
    gymMaxInput,
    scanDepthSelect,
  ]) {
    input.addEventListener('input', clearFresh);
  }
  for (const input of [$('fresh-name'), $('fresh-year'), $('fresh-order'), freshLimitInput]) {
    input.addEventListener('input', () => renderCandidates());
  }
  for (const input of [$('head-start'), $('head-end')]) input.addEventListener('input', renderHeadToHead);
  const hashTab = () => {
    const value = location.hash.slice(1);
    if (tabButtons.some((b) => b.dataset.cfTab === value)) activateTab(value);
  };
  window.addEventListener('hashchange', hashTab);
  hashTab();
  handlesInput.addEventListener('input', () => {
    if (!state.handles.length) return;
    const dirty = !sameHandles();
    $('users-section').hidden = dirty;
    if (dirty) {
      clearFresh();
      $('matrix').replaceChildren();
      $('head-filters').hidden = true;
      performanceSummaryNode.replaceChildren();
      for (const area of [ratingChartNode, performanceChartNode, headToHeadNode]) {
        renderEmptyState('변경한 핸들을 불러오세요.', area);
      }
      setStatus('');
    } else {
      renderRatingGraphAndTable();
      renderPerformanceGraphAndTable();
      renderHeadToHead();
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    runExclusive(async () => {
      await loadCoreData();
    });
  });

  const resizeHandlesInput = () => {
    handlesInput.style.height = 'auto';
    const nextHeight = Math.min(handlesInput.scrollHeight, 144);
    handlesInput.style.height = `${nextHeight}px`;
    handlesInput.style.overflowY = handlesInput.scrollHeight > 144 ? 'auto' : 'hidden';
  };

  handlesInput.addEventListener('input', resizeHandlesInput);
  window.addEventListener('resize', resizeHandlesInput);
  resizeHandlesInput();

  loadPerformanceButton.addEventListener('click', () => {
    runExclusive(async () => {
      await loadPerformanceEstimates();
    });
  });

  findFreshButton.addEventListener('click', () => {
    runExclusive(async () => {
      await findFreshContests();
    });
  });

  includeGymInput.addEventListener('change', syncGymDurationControls);
  syncGymDurationControls();

  tabButtons.forEach((button) => {
    button.addEventListener('click', () => activateTab(button.dataset.cfTab));
  });

  [ratingStartInput, ratingEndInput].forEach((input) => {
    input.addEventListener('input', () => renderRatingGraphAndTable());
  });

  [performanceStartInput, performanceEndInput].forEach((input) => {
    input.addEventListener('input', () => renderPerformanceGraphAndTable());
  });

  function activateTab(tabId) {
    if (location.hash !== '#' + tabId) history.replaceState(null, '', '#' + tabId);
    tabButtons.forEach((button) => {
      const isActive = button.dataset.cfTab === tabId;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-selected', String(isActive));
    });
    tabPanels.forEach((panel) => {
      const isActive = panel.dataset.cfPanel === tabId;
      panel.classList.toggle('is-active', isActive);
      panel.hidden = !isActive;
    });
    if (tabId === 'rating') renderRatingGraphAndTable();
    if (tabId === 'performance') renderPerformanceGraphAndTable();
  }

  function setStatus(message) {
    statusNode.textContent = message;
    $('run').hidden = !message && !running;
  }

  function syncGymDurationControls() {
    if (!gymDurationFieldset) return;
    gymDurationFieldset.disabled = !includeGymInput.checked;
  }

  async function runExclusive(work) {
    if (running) return;
    running = new AbortController();

    setBusy(true);
    try {
      await work();
    } catch (error) {
      const stopped = running.signal.aborted;
      if (state.performanceRequested && sameHandles()) renderPerformanceGraphAndTable();
      setStatus(
        stopped
          ? '중지했습니다. 다시 누르면 확인한 기록을 이어서 사용합니다.'
          : error instanceof Error
            ? error.message
            : String(error),
      );
    } finally {
      running = null;
      setBusy(false);
    }
  }

  function setBusy(isBusy) {
    form.querySelector("button[type='submit']").disabled = isBusy;
    $('stop').hidden = !isBusy;
    $('run').hidden = !isBusy && !statusNode.textContent;
    handlesInput.readOnly = isBusy;
    for (const input of root.querySelectorAll('.cf-tab-panel input, .cf-tab-panel select'))
      input.disabled = isBusy;
    syncGymDurationControls();
    loadPerformanceButton.disabled = isBusy;
    findFreshButton.disabled = isBusy;
  }

  function parseHandles(value) {
    const seen = new Set();
    const handles = [];
    String(value)
      .split(/[,，\n\r]+/u)
      .map((handle) => handle.trim())
      .filter(Boolean)
      .forEach((handle) => {
        const normalized = normalizeHandle(handle);
        if (seen.has(normalized)) return;
        seen.add(normalized);
        handles.push(handle);
      });
    return handles;
  }

  function normalizeHandle(handle) {
    return String(handle || '')
      .trim()
      .toLowerCase();
  }

  async function loadCoreData() {
    const requestedHandles = parseHandles(handlesInput.value);
    if (requestedHandles.length === 0) {
      throw new Error('Codeforces 핸들을 입력하세요.');
    }
    if (requestedHandles.length > 12) {
      throw new Error('한 번에 최대 12개 핸들까지 입력할 수 있습니다.');
    }

    if (requestedHandles.some((h) => !/^[a-z0-9_.-]{1,80}$/i.test(h))) {
      throw new Error('핸들은 쉼표 또는 줄바꿈으로 구분해 주세요.');
    }
    clearFresh();
    selectedSeries.delete(ratingChartNode);
    selectedSeries.delete(performanceChartNode);
    pair = null;
    $('matrix').replaceChildren();
    $('head-filters').hidden = true;
    state.requestedHandles = requestedHandles;
    state.handles = [];
    state.users = [];
    state.histories = new Map();
    state.touchedByHandle = new Map();
    state.performanceRows = [];
    state.performanceRequested = false;
    loadPerformanceButton.textContent = '추정치 불러오기';

    if (usersSectionNode) usersSectionNode.hidden = true;
    userListNode.replaceChildren();
    ratingChartNode.replaceChildren();
    performanceChartNode.replaceChildren();
    performanceSummaryNode.replaceChildren();
    renderEmptyState('핸들을 두 개 이상 불러오면 함께 참가한 레이팅 대회를 비교합니다.', headToHeadNode);

    setStatus(`공개 프로필 ${requestedHandles.length}개를 불러오는 중입니다...`);
    const users = await fetchCodeforces(
      'user.info',
      {
        handles: requestedHandles.join(';'),
      },
      {
        ttlMs: hours(1),
        label: 'user.info',
      },
    );

    const userByRequestedHandle = new Map(users.map((user) => [normalizeHandle(user.handle), user]));
    const canonicalHandles = requestedHandles.map((handle) => {
      const user = userByRequestedHandle.get(normalizeHandle(handle));
      return user ? user.handle : handle;
    });

    const histories = new Map();

    for (const handle of canonicalHandles) {
      setStatus(`${handle} 레이팅 기록을 불러오는 중입니다...`);
      const history = await fetchCodeforces(
        'user.rating',
        { handle },
        {
          ttlMs: hours(1),
          label: `user.rating ${handle}`,
        },
      );
      histories.set(normalizeHandle(handle), history);
    }

    check();
    state.users = users;
    state.handles = canonicalHandles;
    state.histories = histories;
    renderUsers();
    renderRatingGraphAndTable();
    renderPerformanceGraphAndTable();
    renderHeadToHead();
    setStatus('');
  }

  function sameHandles() {
    const requested = parseHandles(handlesInput.value).map(normalizeHandle);
    return (
      requested.length > 0 &&
      requested.length === state.handles.length &&
      requested.every(
        (name, index) =>
          name === normalizeHandle(state.requestedHandles[index]) &&
          state.histories.has(normalizeHandle(state.handles[index])),
      )
    );
  }

  async function ensureCoreData() {
    if (!sameHandles()) await loadCoreData();
  }

  function clearFresh() {
    freshData = null;
    $('browse').hidden = true;
    freshResultsNode.replaceChildren();
  }

  function renderUsers() {
    if (state.users.length === 0) {
      if (usersSectionNode) usersSectionNode.hidden = true;
      userListNode.replaceChildren();
      return;
    }

    if (usersSectionNode) usersSectionNode.hidden = false;

    const fragment = document.createDocumentFragment();
    for (const user of state.users) {
      const item = el('div', { className: 'cf-user' });
      item.appendChild(el('strong', { textContent: user.handle }));
      item.appendChild(
        el('span', {
          textContent: `${user.rank || 'unrated'} / 현재 ${formatRating(user.rating)} / 최고 ${formatRating(user.maxRating)}`,
        }),
      );
      fragment.appendChild(item);
    }
    $('user-summary').textContent = state.users
      .map((user) => user.handle + ' ' + formatRating(user.rating))
      .join(' · ');
    userListNode.replaceChildren(fragment);
  }

  function renderRatingGraphAndTable() {
    if (!sameHandles()) {
      renderEmptyState('핸들을 불러오면 레이팅 변화를 표시합니다.', ratingChartNode);
      return;
    }

    const range = readDateRange(ratingStartInput, ratingEndInput);
    if (range.invalid) return renderEmptyState('종료일이 시작일보다 빠릅니다.', ratingChartNode);
    const series = state.handles.map((handle, index) => ({
      name: handle,
      color: COLORS[index % COLORS.length],
      points: getHistory(handle)
        .filter((change) => isInDateRange(change.ratingUpdateTimeSeconds, range))
        .map((change) => ({
          contestId: change.contestId,
          x: change.ratingUpdateTimeSeconds,
          y: change.newRating,
          label: `${formatDate(change.ratingUpdateTimeSeconds)} - ${change.contestName}: ${change.oldRating} -> ${change.newRating}`,
          tooltipTitle: handle,
          tooltipLines: [
            `${formatDate(change.ratingUpdateTimeSeconds)} · ${change.contestName}`,
            `순위 ${formatNumber(change.rank)}`,
            `레이팅 ${formatNumber(change.oldRating)} → ${formatNumber(change.newRating)}`,
            `변동 ${formatSigned(change.newRating - change.oldRating)}`,
          ],
        })),
    }));
    renderLineChart(ratingChartNode, series, {
      emptyText: '선택한 기간에 공개 레이팅 기록이 없습니다.',
      yLabel: '레이팅',
    });
  }

  function renderHeadToHead() {
    const handles = state.handles;
    const matrix = $('matrix');
    matrix.replaceChildren();
    $('head-filters').hidden = handles.length < 2 || !sameHandles();
    if ($('head-filters').hidden) {
      renderEmptyState('핸들을 두 개 이상 불러오면 함께 참가한 레이팅 대회를 비교합니다.', headToHeadNode);
      return;
    }
    const range = readDateRange($('head-start'), $('head-end'));
    if (range.invalid) return renderEmptyState('종료일이 시작일보다 빠릅니다.', headToHeadNode);
    const maps = handles.map(
      (h) =>
        new Map(
          getHistory(h)
            .filter((c) => isInDateRange(c.ratingUpdateTimeSeconds, range))
            .map((c) => [c.contestId, c]),
        ),
    );
    pair ??= [0, 1];
    if (handles.length > 2) {
      matrix.className = 'cf-matrix';
      matrix.append(
        el('p', {
          className: 'cf-note',
          textContent: '행 기준 승 / 무 / 패 · 칸을 누르면 두 사람의 기록이 보입니다.',
        }),
      );
      const table = el('table', { className: 'cf-table' });
      const top = table.insertRow();
      for (const h of ['', ...handles]) top.append(el('th', { textContent: h }));
      handles.forEach((h, i) => {
        const tr = table.insertRow();
        tr.append(el('th', { textContent: h }));
        handles.forEach((other, j) => {
          const td = tr.insertCell();
          if (i === j) {
            td.textContent = '—';
            return;
          }
          const counts = [0, 0, 0];
          maps[i].forEach((a, id) => {
            const b = maps[j].get(id);
            if (b) counts[1 + Math.sign(a.rank - b.rank)]++;
          });
          const button = el('button', { textContent: counts.join(' / ') });
          button.setAttribute('aria-pressed', String(i === pair[0] && j === pair[1]));
          button.setAttribute('aria-label', h + ' 대 ' + other + ' ' + counts.join(' / '));
          button.onclick = () => {
            pair = [i, j];
            renderHeadToHead();
            headToHeadNode.scrollIntoView({ block: 'nearest' });
          };
          td.append(button);
        });
      });
      matrix.append(table);
    }
    const handleA = handles[pair[0]],
      handleB = handles[pair[1]];
    const historyA = Array.from(maps[pair[0]].values());
    const historyBByContest = maps[pair[1]];
    const contests = [];

    for (const changeA of historyA) {
      const changeB = historyBByContest.get(changeA.contestId);
      if (!changeB) continue;
      const deltaA = changeA.newRating - changeA.oldRating;
      const deltaB = changeB.newRating - changeB.oldRating;
      const winner = changeA.rank < changeB.rank ? handleA : changeB.rank < changeA.rank ? handleB : '무승부';
      contests.push({
        contestId: changeA.contestId,
        contestName: changeA.contestName,
        ratingUpdateTimeSeconds: Math.max(changeA.ratingUpdateTimeSeconds, changeB.ratingUpdateTimeSeconds),
        rankA: changeA.rank,
        rankB: changeB.rank,
        deltaA,
        deltaB,
        winner,
        rankGap: Math.abs(changeA.rank - changeB.rank),
        deltaGap: Math.abs(deltaA - deltaB),
      });
    }

    contests.sort((left, right) => right.ratingUpdateTimeSeconds - left.ratingUpdateTimeSeconds);
    if (contests.length === 0) {
      renderEmptyState('두 핸들이 함께 참가한 레이팅 대회가 없습니다.', headToHeadNode);
      return;
    }
    const aWins = contests.filter((contest) => contest.winner === handleA).length;
    const bWins = contests.filter((contest) => contest.winner === handleB).length;
    const ties = contests.filter((contest) => contest.winner === '무승부').length;

    const fragment = document.createDocumentFragment();
    fragment.appendChild(
      el('p', {
        className: 'cf-summary-line',
        children: [
          summaryPart('공통 대회', contests.length),
          summaryPart(`${handleA} 승`, aWins),
          summaryPart(`${handleB} 승`, bWins),
          summaryPart('무승부', ties),
        ],
      }),
    );

    const tableWrap = el('div', { className: 'cf-table-wrap' });
    const draw = (items) =>
      renderTable(
        tableWrap,
        [
          '날짜',
          '대회',
          `${handleA} 순위`,
          `${handleB} 순위`,
          '승자',
          `${handleA} 변동`,
          `${handleB} 변동`,
          '변동 차이',
        ],
        items,
        (row) => [
          formatDate(row.ratingUpdateTimeSeconds),
          { text: row.contestName, href: 'https://codeforces.com/contest/' + row.contestId },
          formatNumber(row.rankA),
          formatNumber(row.rankB),
          row.winner,
          formatSigned(row.deltaA),
          formatSigned(row.deltaB),
          formatNumber(row.deltaGap),
        ],
      );
    const filters = el('div', { className: 'cf-inline-controls' });
    const winner = el('select'),
      order = el('select');
    winner.setAttribute('aria-label', '승자');
    order.setAttribute('aria-label', '정렬');
    for (const h of ['전체', handleA, handleB, '무승부']) winner.add(new Option(h, h));
    for (const h of ['최신순', '순위 차순', '변동 차순']) order.add(new Option(h, h));
    winner.onchange = order.onchange = () => {
      const filtered = contests.filter((c) => !winner.selectedIndex || c.winner === winner.value);
      if (order.selectedIndex) {
        const field = order.selectedIndex === 1 ? 'rankGap' : 'deltaGap';
        filtered.sort((a, b) => b[field] - a[field]);
      }
      draw(filtered);
    };
    filters.append(winner, order);
    fragment.append(filters);
    draw(contests);
    fragment.appendChild(tableWrap);
    headToHeadNode.replaceChildren(fragment);
  }

  function summaryPart(label, value) {
    const span = el('span');
    span.appendChild(document.createTextNode(`${label} `));
    span.appendChild(el('strong', { textContent: String(value) }));
    return span;
  }

  async function findFreshContests() {
    await ensureCoreData();

    clearFresh();
    const selectedDivisions = new Set(
      officialDivisionInputs.filter((input) => input.checked).map((input) => input.value),
    );
    const includeGym = includeGymInput.checked;
    if (selectedDivisions.size === 0 && !includeGym) {
      throw new Error('공식 라운드나 Gym 중 하나는 선택해 주세요.');
    }

    const scanDepth = readScanDepth();
    const resultLimit = clampInteger(Number(freshLimitInput.value), 5, 200);
    const hasGymMin = String(gymMinInput.value || '').trim() !== '';
    const hasGymMax = String(gymMaxInput.value || '').trim() !== '';
    const gymMinSeconds = parseDurationToSeconds(gymMinInput.value);
    const gymMaxSeconds = parseDurationToSeconds(gymMaxInput.value);
    if (
      includeGym &&
      ((hasGymMin && gymMinSeconds == null) ||
        (hasGymMax && gymMaxSeconds == null) ||
        (gymMinSeconds != null && gymMaxSeconds != null && gymMinSeconds > gymMaxSeconds))
    ) {
      throw new Error(
        'Gym 시간 범위는 HH:MM 형식으로 입력하고, 최소 시간이 최대 시간보다 크지 않게 해 주세요.',
      );
    }

    setStatus('대회 목록을 불러오는 중입니다...');
    const officialPromise =
      selectedDivisions.size > 0
        ? fetchCodeforces(
            'contest.list',
            { gym: 'false' },
            { ttlMs: hours(24), label: 'contest.list official' },
          )
        : Promise.resolve([]);
    const gymPromise = includeGym
      ? fetchCodeforces('contest.list', { gym: 'true' }, { ttlMs: hours(24), label: 'contest.list gym' })
      : Promise.resolve([]);
    const results = await Promise.allSettled([officialPromise, gymPromise]);
    check();
    const failure = results.find((r) => r.status === 'rejected');
    if (failure) throw failure.reason;
    const [officialContests, gymContests] = results.map((r) => r.value);

    const touched = new Set();
    for (const handle of state.handles) {
      setStatus(`${handle}이 이미 친 대회를 확인하는 중입니다...`);
      const ids = await loadTouchedContestIds(handle, scanDepth);
      ids.forEach((id) => touched.add(id));
    }

    const candidates = [];
    for (const contest of officialContests) {
      if (!isFinished(contest)) continue;
      if (touched.has(Number(contest.id))) continue;
      const division = classifyOfficialContest(contest.name);
      if (!division || !selectedDivisions.has(division)) continue;
      candidates.push(toFreshContestRow(contest, division, '공식'));
    }

    if (includeGym) {
      for (const contest of gymContests) {
        if (!isFinished(contest)) continue;
        if (touched.has(Number(contest.id))) continue;
        const duration = Number(contest.durationSeconds);
        if (!Number.isFinite(duration)) continue;
        if (gymMinSeconds != null && duration < gymMinSeconds) continue;
        if (gymMaxSeconds != null && duration > gymMaxSeconds) continue;
        candidates.push(toFreshContestRow(contest, 'gym', 'Gym'));
      }
    }

    candidates.sort((left, right) => {
      const leftTime = Number(left.startTimeSeconds) || 0;
      const rightTime = Number(right.startTimeSeconds) || 0;
      return rightTime - leftTime || Number(right.id) - Number(left.id);
    });

    const records = state.handles.map((h) => state.touchedByHandle.get(normalizeHandle(h)));
    const complete = records.filter((t) => t.complete).length;
    const label =
      complete === records.length
        ? '전원 공개 제출 전체 확인'
        : '전체 확인 ' + complete + '/' + records.length + '명 · 나머지 ' + scanDepth.label;
    freshData = { candidates, label };
    $('browse').hidden = false;
    $('fresh-name').value = '';
    const years = Array.from(
      new Set(
        candidates
          .filter((t) => t.startTimeSeconds)
          .map((t) => new Date(t.startTimeSeconds * 1000).getFullYear()),
      ),
    );
    $('fresh-year').replaceChildren(
      new Option('전체', ''),
      ...years.map((y) => new Option(String(y), String(y))),
    );
    renderCandidates(resultLimit);
    setStatus('');
  }

  function readScanDepth() {
    return SCAN_DEPTHS[scanDepthSelect.value] || SCAN_DEPTHS.standard;
  }

  async function loadTouchedContestIds(handle, scanDepth) {
    const key = normalizeHandle(handle);
    const fullKey = 'complete:' + key;
    const previous = getCache(fullKey, days(45));
    const cached = state.touchedByHandle.get(key);
    if (cached?.depth === scanDepth.value && Date.now() - cached.at < 60000) return cached.ids;
    const ids = new Set(getHistory(handle).map((t) => Number(t.contestId)));
    const submitted = new Set();
    let complete = false,
      newest = 0;
    for (let page = 0; page < scanDepth.maxPages; page++) {
      check();
      setStatus(handle + ' · 공개 제출 ' + formatNumber(page * PAGE_SIZE) + '건 확인 중…');
      const from = page * PAGE_SIZE + 1;
      const cursor = 'status:' + key + ':' + from + ':' + newest;
      let compact = getCache(cursor, page ? hours(6) : 60000);
      if (!compact) {
        const items = await requestCodeforces(
          'user.status',
          { handle, from: String(from), count: String(PAGE_SIZE) },
          'user.status',
          { ttlMs: page ? hours(6) : 60000, direct: page > 0 },
        );
        check();
        compact = {
          count: items.length,
          ids: items.map((t) => t.id),
          contests: [...new Set(items.map((t) => Number(t.contestId)).filter(Number.isFinite))],
        };
        setCache(cursor, compact);
      }
      if (!page) newest = compact.ids[0] || 0;
      compact.contests.forEach((id) => submitted.add(id));
      if (scanDepth.complete && previous?.newest && compact.ids.includes(previous.newest)) {
        previous.contests.forEach((id) => submitted.add(id));
        complete = true;
        break;
      }
      if (compact.count < PAGE_SIZE) {
        complete = true;
        break;
      }
      await nextFrame();
    }
    if (complete) setCache(fullKey, { newest, contests: [...submitted] });
    submitted.forEach((id) => ids.add(id));
    state.touchedByHandle.set(key, { complete, ids, depth: scanDepth.value, at: Date.now() });
    return ids;
  }

  function renderCandidates(limit) {
    if (!freshData) return;
    const query = $('fresh-name').value.trim().toLowerCase();
    const year = Number($('fresh-year').value);
    const sort = $('fresh-order').value;
    const rows = freshData.candidates.filter(
      (t) =>
        (!query || t.name.toLowerCase().includes(query)) &&
        (!year || (t.startTimeSeconds && new Date(t.startTimeSeconds * 1000).getFullYear() === year)),
    );
    if (sort === 'old')
      rows.sort((a, b) => (a.startTimeSeconds || Infinity) - (b.startTimeSeconds || Infinity));
    if (sort === 'short' || sort === 'long')
      rows.sort((a, b) => (sort === 'short' ? 1 : -1) * (a.durationSeconds - b.durationSeconds));
    const step = clampInteger(Number(freshLimitInput.value), 5, 200);
    const n = limit || step;
    renderFreshContestTable(rows.slice(0, n), rows.length, freshData.label);
    if (rows.length > n) {
      const more = el('button', {
        className: 'cf-more',
        textContent: '다음 ' + Math.min(step, rows.length - n) + '개 더 보기',
      });
      more.onclick = () => renderCandidates(n + step);
      freshResultsNode.append(more);
    }
  }

  function renderFreshContestTable(rows, totalCount, scanText) {
    if (totalCount === 0) {
      renderEmptyState('조건에 맞는 대회가 없습니다. · ' + scanText, freshResultsNode);
      return;
    }

    const fragment = document.createDocumentFragment();
    fragment.appendChild(
      el('p', {
        className: 'cf-note',
        textContent: `${totalCount}개 중 ${rows.length}개 표시 · ${scanText}`,
      }),
    );
    const wrap = el('div', { className: 'cf-table-wrap' });
    renderTable(
      wrap,
      ['구분', '대회', '길이', '시작'],
      rows,
      (row) => [
        row.divisionLabel,
        { text: row.name, href: row.url },
        formatDuration(row.durationSeconds),
        row.startTimeSeconds ? formatDate(row.startTimeSeconds) : '-',
      ],
      'cf-table-compact',
    );
    fragment.appendChild(wrap);
    freshResultsNode.replaceChildren(fragment);
  }

  function cachedPerformanceKey(h, id) {
    return 'point:' + FORMULA_VERSION + ':' + pointKey(h, id);
  }

  async function loadPerformanceEstimates() {
    await ensureCoreData();
    const range = readDateRange(performanceStartInput, performanceEndInput);
    if (range.invalid) throw new Error('종료일이 시작일보다 빠릅니다.');
    const contests = getPerformanceContests(range);
    if (!contests.length) throw new Error('선택한 기간에 레이팅 기록이 없습니다.');
    const context = buildSelectedHistoryContext();
    const byKey = new Map(state.performanceRows.map((r) => [pointKey(r.handle, r.contestId), r]));
    const add = (r, save = false) => {
      const k = pointKey(r.handle, r.contestId);
      if (!context.has(r.contestId + ':' + normalizeHandle(r.handle))) return;
      const point = normalizePerformanceRow(r);
      byKey.set(k, point);
      if (save) setCache(cachedPerformanceKey(r.handle, r.contestId), point);
    };
    for (const c of contests)
      for (const h of c.handles) {
        const row = getCache(cachedPerformanceKey(h, c.contestId), hours(12));
        const change = context.get(c.contestId + ':' + normalizeHandle(h));
        if (row && row.oldRating === change.oldRating && row.newRating === change.newRating) add(row);
      }
    state.performanceRequested = true;
    performanceSummaryNode.replaceChildren();
    setStatus('저장된 추정치를 확인하는 중입니다…');
    try {
      const derived = await requestDerivedPerformanceRows(missingPoints(contests, byKey));
      check();
      for (const r of derived) {
        const change = context.get(r.contestId + ':' + normalizeHandle(r.handle));
        if (change && r.oldRating === change.oldRating && r.newRating === change.newRating) add(r, true);
      }
      const missing = missingPoints(contests, byKey);
      for (const [index, contest] of missing.entries()) {
        check();
        const remaining = missing.length - index;
        setStatus(
          '추정치 ' +
            (contests.length - remaining) +
            ' / ' +
            contests.length +
            '개 대회 · 예상 ' +
            formatDurationText(Math.ceil((remaining * REQUEST_GAP_MS) / 1000)),
        );
        const changes = await fetchCodeforces(
          'contest.ratingChanges',
          { contestId: String(contest.contestId) },
          {
            ttlMs: days(30),
            label: 'contest.ratingChanges',
          },
        );
        check();
        const next = estimateContestPerformance(
          changes,
          contest,
          new Set(contest.handles.map(normalizeHandle)),
          context,
        );
        next.forEach((r) => add(r, true));
        await nextFrame();
      }
    } finally {
      state.performanceRows = Array.from(byKey.values());
      renderPerformanceGraphAndTable();
    }
    setStatus(
      missingPoints(contests, byKey).length
        ? '일부 대회의 추정치가 없습니다. 다시 눌러 이어받을 수 있습니다.'
        : '',
    );
  }

  async function requestDerivedPerformanceRows(contests) {
    if (!remoteCache?.derivedEndpoint || contests.length === 0 || state.handles.length === 0) {
      return [];
    }

    const rows = [];
    const contestIds = contests.map((contest) => Number(contest.contestId)).filter(Number.isFinite);
    for (let index = 0; index < contestIds.length; index += 450) {
      check();
      const chunk = contestIds.slice(index, index + 450);
      try {
        const response = await fetch(remoteCache.derivedEndpoint, {
          signal: networkSignal(),
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: remoteCache.anonKey,
            Authorization: `Bearer ${remoteCache.anonKey}`,
          },
          body: JSON.stringify({
            kind: 'performance-estimates',
            formulaVersion: FORMULA_VERSION,
            handles: state.handles,
            contestIds: chunk,
          }),
        });
        if (!response.ok) continue;
        const payload = await response.json();
        if (payload.status === 'OK' && Array.isArray(payload.result)) {
          rows.push(...payload.result);
        }
      } catch {
        check();
        return rows;
      }
    }
    return rows;
  }

  function normalizePerformanceRow(row) {
    const performance = Number(row.performance);
    return {
      ...row,
      contestId: Number(row.contestId),
      rank: Number(row.rank),
      participantCount: Number(row.participantCount),
      ratingUpdateTimeSeconds: Number(row.ratingUpdateTimeSeconds),
      performance,
      capped: row.capped || performance >= 6000,
      performanceLabel: row.capped || performance >= 6000 ? '>6,000' : formatNumber(performance),
    };
  }

  function getPerformanceContests(range) {
    return performanceContests(state.handles, getHistory, (t) => isInDateRange(t, range));
  }

  function buildSelectedHistoryContext() {
    const context = new Map();
    for (const handle of state.handles) {
      getHistory(handle).forEach((change, historyIndex) => {
        context.set(`${change.contestId}:${normalizeHandle(handle)}`, {
          historyIndex,
          oldRating: change.oldRating,
          newRating: change.newRating,
          ratingUpdateTimeSeconds: change.ratingUpdateTimeSeconds,
        });
      });
    }
    return context;
  }

  function renderPerformanceGraphAndTable() {
    if (!sameHandles()) {
      renderEmptyState('핸들을 불러오면 추정 퍼포먼스를 계산할 수 있습니다.', performanceChartNode);
      performanceSummaryNode.replaceChildren();
      return;
    }

    if (!state.performanceRequested) {
      renderEmptyState('기간을 정한 뒤 추정치 불러오기를 누르세요.', performanceChartNode);
      performanceSummaryNode.replaceChildren();
      return;
    }

    const range = readDateRange(performanceStartInput, performanceEndInput);
    if (range.invalid) {
      performanceSummaryNode.replaceChildren();
      return renderEmptyState('종료일이 시작일보다 빠릅니다.', performanceChartNode);
    }
    const rows = state.performanceRows
      .filter((row) => isInDateRange(row.ratingUpdateTimeSeconds, range))
      .slice()
      .sort((left, right) => left.ratingUpdateTimeSeconds - right.ratingUpdateTimeSeconds);
    const contests = getPerformanceContests(range);
    const rowsByHandle = new Map();
    for (const row of rows) {
      if (!rowsByHandle.has(normalizeHandle(row.handle))) rowsByHandle.set(normalizeHandle(row.handle), []);
      rowsByHandle.get(normalizeHandle(row.handle)).push(row);
    }

    const series = state.handles.map((handle, index) => ({
      name: handle,
      color: COLORS[index % COLORS.length],
      points: (rowsByHandle.get(normalizeHandle(handle)) || []).map((row) => ({
        contestId: row.contestId,
        capped: row.capped,
        x: row.ratingUpdateTimeSeconds,
        y: row.performance,
        label: `${formatDate(row.ratingUpdateTimeSeconds)} - ${row.contestName}: ${row.performanceLabel}`,
        tooltipTitle: row.handle,
        tooltipLines: [
          `${formatDate(row.ratingUpdateTimeSeconds)} · ${row.contestName}`,
          `퍼포먼스 ${row.performanceLabel}`,
          `순위 ${formatNumber(row.rank)} / ${formatNumber(row.participantCount)}`,
        ],
      })),
    }));

    renderLineChart(performanceChartNode, series, {
      emptyText: '선택한 기간에 표시할 퍼포먼스 추정치가 없습니다.',
      yLabel: '추정 퍼포먼스',
    });

    const missing = missingPoints(
      contests,
      new Map(rows.map((r) => [pointKey(r.handle, r.contestId), r])),
    ).length;
    performanceSummaryNode.textContent =
      '선택한 대회 ' +
      contests.length +
      '개 · 추정치 ' +
      rows.length +
      '개' +
      (missing ? ' · ' + missing + '개 대회 추가 조회 필요' : '');
    loadPerformanceButton.textContent = missing ? '나머지 불러오기' : '추정치 불러오기';
  }

  function getHistory(handle) {
    return state.histories.get(normalizeHandle(handle)) || [];
  }

  function readDateRange(startInput, endInput) {
    const start = parseDateInput(startInput?.value, false);
    const end = parseDateInput(endInput?.value, true);
    return { start, end, invalid: start != null && end != null && start > end };
  }

  function parseDateInput(value, endOfDay) {
    const raw = String(value || '').trim();
    if (!raw) return null;
    const date = new Date(`${raw}T00:00:00`);
    if (Number.isNaN(date.getTime())) return null;
    if (endOfDay) date.setHours(23, 59, 59, 999);
    return Math.floor(date.getTime() / 1000);
  }

  function isInDateRange(seconds, range) {
    const value = Number(seconds);
    if (!Number.isFinite(value)) return false;
    if (range.start != null && value < range.start) return false;
    if (range.end != null && value > range.end) return false;
    return true;
  }

  function classifyOfficialContest(name) {
    const lower = String(name || '').toLowerCase();
    if (
      lower.includes('unrated') ||
      lower.includes('april fools') ||
      lower.includes('kotlin') ||
      lower.includes('marathon') ||
      lower.includes('teams') ||
      lower.includes('q#')
    ) {
      return null;
    }
    if (/div\.?\s*1\s*\+\s*div\.?\s*2/u.test(lower) || /div\.?\s*1\s*\+\s*2/u.test(lower)) return 'div1+2';
    if (/div\.?\s*4/u.test(lower)) return 'div4';
    if (/div\.?\s*3/u.test(lower)) return 'div3';
    if (/div\.?\s*2/u.test(lower)) return 'div2';
    if (/div\.?\s*1/u.test(lower)) return 'div1';
    return null;
  }

  function toFreshContestRow(contest, division, kind) {
    return {
      id: Number(contest.id),
      kind,
      division,
      divisionLabel: formatDivision(division),
      name: contest.name || `대회 ${contest.id}`,
      durationSeconds: Number(contest.durationSeconds) || 0,
      startTimeSeconds: Number(contest.startTimeSeconds) || 0,
      url:
        kind === 'Gym'
          ? `https://codeforces.com/gym/${contest.id}`
          : `https://codeforces.com/contest/${contest.id}`,
    };
  }

  function formatDivision(division) {
    return (
      {
        div4: 'Div. 4',
        div3: 'Div. 3',
        div2: 'Div. 2',
        div1: 'Div. 1',
        'div1+2': 'Div. 1 + Div. 2',
        gym: 'Gym',
      }[division] || division
    );
  }

  function isFinished(contest) {
    return contest && contest.phase === 'FINISHED';
  }

  async function fetchCodeforces(method, params, options) {
    const cacheKey = buildCacheKey(method, params);
    const cached = getCache(cacheKey, options.ttlMs);
    if (cached) return cached;

    check();
    const result = await requestCodeforces(method, params, options.label || method, options);
    check();
    if (method !== 'contest.ratingChanges') setCache(cacheKey, result, options.expiresAt);
    return result;
  }

  function networkSignal() {
    if (!AbortSignal.timeout || !AbortSignal.any) return running?.signal;
    const timeout = AbortSignal.timeout(25000);
    return running ? AbortSignal.any([running.signal, timeout]) : timeout;
  }

  async function requestCodeforces(method, params, label, options = {}) {
    check();
    if (remoteCache && !options.direct) {
      try {
        const cachedResult = await requestRemoteCodeforces(method, params, options, true);
        if (cachedResult !== null) return cachedResult;
      } catch {
        // Remote cache is an optimization. Fall back to the direct path silently.
      }
    }

    return scheduleNetwork(label, async () => {
      check();
      if (remoteCache && !options.direct) {
        try {
          return await requestRemoteCodeforces(method, params, options, false);
        } catch {
          setStatus('캐시 서버에 연결하지 못해 Codeforces에서 직접 불러옵니다.');
        }
      }

      const url = buildApiUrl(method, params);
      let lastError = null;
      for (let attempt = 1; attempt <= 2; attempt += 1) {
        try {
          check();
          const response = await fetch(url, { cache: 'no-store', signal: networkSignal() });
          if (!response.ok) {
            throw new Error(`HTTP ${response.status} ${response.statusText}`);
          }

          const payload = await response.json();
          if (payload.status === 'FAILED') {
            throw new Error(payload.comment || 'Codeforces API 요청에 실패했습니다.');
          }

          return payload.result;
        } catch (error) {
          check();
          lastError = error;
          if (attempt < 2) {
            setStatus('요청에 실패해 한 번 더 시도합니다.');
            await sleep(REQUEST_GAP_MS);
          }
        }
      }

      const reason = lastError instanceof Error ? lastError.message : String(lastError);
      throw new Error(`Codeforces 응답을 받지 못했습니다: ${reason}`);
    });
  }

  async function requestRemoteCodeforces(method, params, options, cacheOnly) {
    const response = await fetch(remoteCache.endpoint, {
      signal: networkSignal(),
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: remoteCache.anonKey,
        Authorization: `Bearer ${remoteCache.anonKey}`,
      },
      body: JSON.stringify({
        method,
        params,
        ttlSeconds: Math.ceil((options.ttlMs || hours(1)) / 1000),
        cacheOnly,
      }),
    });

    if (cacheOnly && response.status === 404) {
      return null;
    }
    if (!response.ok) {
      throw new Error(`Cache HTTP ${response.status}`);
    }

    const payload = await response.json();
    if (payload.status === 'MISS') return null;
    if (payload.status === 'FAILED') {
      throw new Error(payload.comment || 'Codeforces API 요청에 실패했습니다.');
    }
    if (payload.status !== 'OK') {
      throw new Error('캐시 서버 응답을 읽지 못했습니다.');
    }
    options.expiresAt = Date.parse(payload.expiresAt) || undefined;
    return payload.result;
  }

  function scheduleNetwork(label, work) {
    const run = requestChain.then(async () => {
      const waitMs = Math.max(0, lastNetworkAt + REQUEST_GAP_MS - Date.now());
      if (waitMs > 0) {
        await sleep(waitMs);
      }
      check();
      lastNetworkAt = Date.now();
      return work();
    });
    requestChain = run.catch(() => {});
    return run;
  }

  function buildApiUrl(method, params) {
    const url = new URL(method, API_BASE);
    Object.entries(params || {})
      .sort(([left], [right]) => left.localeCompare(right))
      .forEach(([key, value]) => {
        url.searchParams.set(key, value);
      });
    return url.toString();
  }

  function buildCacheKey(method, params) {
    return `${method}?${new URLSearchParams(Object.entries(params || {}).sort(([left], [right]) => left.localeCompare(right))).toString()}`;
  }

  function getCache(key, ttlMs) {
    try {
      const raw = localStorage.getItem(CACHE_PREFIX + key);
      if (!raw) return null;
      const cached = JSON.parse(raw);
      if (!cached || cached.expiresAt <= Date.now() || Date.now() - cached.savedAt > ttlMs) {
        localStorage.removeItem(CACHE_PREFIX + key);
        return null;
      }
      return cached.value;
    } catch {
      return null;
    }
  }

  function setCache(key, value, expiresAt) {
    const raw = JSON.stringify({ savedAt: Date.now(), value, expiresAt });
    try {
      localStorage.setItem(CACHE_PREFIX + key, raw);
    } catch {
      try {
        const oldest = Object.keys(localStorage)
          .filter((k) => k.startsWith(CACHE_PREFIX))
          .map((k) => [k, JSON.parse(localStorage.getItem(k))?.savedAt || 0])
          .sort((a, b) => a[1] - b[1]);
        for (const [k] of oldest.slice(0, Math.max(1, Math.ceil(oldest.length / 10))))
          localStorage.removeItem(k);
        localStorage.setItem(CACHE_PREFIX + key, raw);
      } catch {
        /* Storage may be disabled. */
      }
    }
  }

  function readRemoteCacheConfig() {
    const config = window.CodeforcesLabCache;
    if (!config || !config.endpoint || !config.anonKey) return null;
    try {
      return {
        endpoint: new URL(String(config.endpoint)).toString(),
        derivedEndpoint: config.derivedEndpoint ? new URL(String(config.derivedEndpoint)).toString() : null,
        anonKey: String(config.anonKey),
      };
    } catch {
      return null;
    }
  }

  function renderLineChart(container, series, options) {
    const points = series.flatMap((item) => item.points.map((point) => ({ ...point, series: item })));
    const finitePoints = points.filter((point) => Number.isFinite(point.x) && Number.isFinite(point.y));
    if (finitePoints.length === 0) {
      renderEmptyState(options.emptyText, container);
      return;
    }

    let minX = Math.min(...finitePoints.map((point) => point.x));
    let maxX = Math.max(...finitePoints.map((point) => point.x));
    const scalePoints = finitePoints.filter((p) => !p.capped).map((p) => p.y);
    let minY = scalePoints.length ? Math.min(...scalePoints) : 0;
    let maxY = scalePoints.length ? Math.max(...scalePoints) : 4000;
    if (minX === maxX) {
      minX -= 24 * 60 * 60;
      maxX += 24 * 60 * 60;
    }
    if (minY === maxY) {
      minY -= 100;
      maxY += 100;
    }
    const yPad = Math.max(80, (maxY - minY) * 0.12);
    minY = Math.floor((minY - yPad) / 100) * 100;
    maxY = Math.ceil((maxY + yPad) / 100) * 100;

    const width = Math.max(300, container.clientWidth || 960);
    const height = 320;
    const margin = { top: 18, right: 36, bottom: 42, left: 49 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    const xScale = (value) => margin.left + ((value - minX) / (maxX - minX)) * plotWidth;
    const yScale = (value) => margin.top + (1 - (value - minY) / (maxY - minY)) * plotHeight;

    const svg = svgEl('svg', {
      viewBox: `0 0 ${width} ${height}`,
      role: 'img',
      'aria-label': `${options.yLabel} 그래프`,
    });

    for (let index = 0; index <= 4; index += 1) {
      const yValue = minY + ((maxY - minY) * index) / 4;
      const y = yScale(yValue);
      svg.appendChild(
        svgEl('line', {
          x1: margin.left,
          x2: width - margin.right,
          y1: y,
          y2: y,
          class: 'cf-chart-grid',
        }),
      );
      svg.appendChild(
        svgEl('text', {
          x: margin.left - 8,
          y: y + 4,
          'text-anchor': 'end',
          class: 'cf-chart-label',
          textContent: formatNumber(Math.round(yValue)),
        }),
      );
    }

    const xTicks = buildTimeTicks(minX, maxX);
    let lastTick = -Infinity;
    for (const tick of xTicks) {
      const x = xScale(tick);
      if (x - lastTick < 78) continue;
      lastTick = x;
      svg.appendChild(
        svgEl('line', {
          x1: x,
          x2: x,
          y1: margin.top,
          y2: height - margin.bottom,
          class: 'cf-chart-grid',
        }),
      );
      svg.appendChild(
        svgEl('text', {
          x,
          y: height - 14,
          'text-anchor': 'middle',
          class: 'cf-chart-label',
          textContent: formatAxisDate(tick, maxX - minX),
        }),
      );
    }

    svg.appendChild(
      svgEl('line', {
        x1: margin.left,
        x2: width - margin.right,
        y1: height - margin.bottom,
        y2: height - margin.bottom,
        class: 'cf-chart-axis',
      }),
    );
    svg.appendChild(
      svgEl('line', {
        x1: margin.left,
        x2: margin.left,
        y1: margin.top,
        y2: height - margin.bottom,
        class: 'cf-chart-axis',
      }),
    );

    const legend = el('div', { className: 'cf-legend' });
    const tooltip = el('div', { className: 'cf-chart-tooltip' });
    const details = el('div', { className: 'cf-point-details' });
    let pinned = false;
    const positions = [];
    const highlight = selectedSeries.get(container);
    for (const item of series) {
      const usable = item.points.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
      if (!usable.length) continue;
      const active = !highlight || highlight === item.name;
      const group = svgEl('g', { opacity: active ? 1 : 0.17 });
      const path = usable.map((p) => xScale(p.x) + ',' + yScale(p.capped ? maxY : p.y)).join(' ');
      group.append(
        svgEl('polyline', {
          points: path,
          fill: 'none',
          stroke: item.color,
          'stroke-dasharray': series.indexOf(item) >= 8 ? '5 3' : 'none',
          'stroke-width': highlight === item.name ? 2.7 : finitePoints.length > 250 ? 1.4 : 2,
          'stroke-linejoin': 'round',
          'stroke-linecap': 'round',
        }),
      );
      for (const point of usable) {
        const x = xScale(point.x),
          y = yScale(point.capped ? maxY : point.y);
        const mark = svgEl('circle', {
          cx: x,
          cy: y,
          r: point.capped ? 4 : finitePoints.length > 250 ? 1.8 : 3,
          fill: point.capped ? 'white' : item.color,
          stroke: item.color,
          'stroke-width': point.capped ? 2 : 0,
          tabindex: active && point === usable[0] ? 0 : -1,
          'aria-label': item.name + ' ' + point.label,
        });
        const target = { point, x, y, mark };
        if (active) positions.push(target);
        mark.onfocus = () => {
          if (!pinned) show(target);
        };
        mark.onblur = () => {
          if (!pinned) hideChartTooltip(tooltip);
        };
        mark.onkeydown = (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            pin(target);
            return;
          }
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault();
            const sibling = event.key === 'ArrowLeft' ? mark.previousElementSibling : mark.nextElementSibling;
            if (sibling?.tagName === 'circle') {
              clear();
              sibling.focus();
            }
          }
        };
        group.append(mark);
      }
      svg.append(group);
      const toggle = el('button', {
        children: [el('i', { style: { background: item.color } }), document.createTextNode(item.name)],
      });
      toggle.setAttribute('aria-pressed', String(highlight === item.name));
      toggle.onclick = () => {
        selectedSeries.set(container, highlight === item.name ? null : item.name);
        renderLineChart(container, series, options);
      };
      legend.append(toggle);
    }
    if (!positions.length) {
      selectedSeries.delete(container);
      return renderLineChart(container, series, options);
    }
    const marker = svgEl('circle', {
      r: 5,
      fill: 'none',
      stroke: '#111',
      'pointer-events': 'none',
      visibility: 'hidden',
    });
    svg.append(marker);
    function show({ point, x, y }, event) {
      marker.setAttribute('cx', x);
      marker.setAttribute('cy', y);
      marker.setAttribute('visibility', 'visible');
      showChartTooltip(container, tooltip, point, event, x, y, width);
    }
    function clear() {
      pinned = false;
      details.replaceChildren();
      hideChartTooltip(tooltip);
      marker.setAttribute('visibility', 'hidden');
    }
    function pin(target) {
      if (pinned === target) {
        clear();
        return;
      }
      pinned = target;
      show(target);
      hideChartTooltip(tooltip);
      const close = el('button', { textContent: '닫기' });
      close.onclick = clear;
      const title = el('a', { textContent: target.point.tooltipLines[0] });
      title.href = 'https://codeforces.com/contest/' + target.point.contestId;
      title.target = '_blank';
      title.rel = 'noreferrer';
      details.replaceChildren(title, close);
      for (const item of series) {
        const p = item.points.find((t) => t.contestId === target.point.contestId);
        if (p)
          details.append(
            el('p', {
              children: [
                el('strong', { textContent: item.name, style: { color: item.color } }),
                document.createTextNode(' · ' + p.tooltipLines.slice(1).join(' · ')),
              ],
            }),
          );
      }
    }
    function nearest(event) {
      const box = svg.getBoundingClientRect();
      const x = ((event.clientX - box.left) * width) / box.width,
        y = ((event.clientY - box.top) * height) / box.height;
      let best = Infinity,
        pick;
      for (const p of positions) {
        const d = (p.x - x) ** 2 + (p.y - y) ** 2;
        if (d < best) {
          best = d;
          pick = p;
        }
      }
      return pick;
    }
    svg.onpointermove = (event) => {
      if (!pinned && event.pointerType !== 'touch') show(nearest(event), event);
    };
    svg.onpointerleave = () => {
      if (!pinned) clear();
    };
    svg.onclick = (event) => pin(nearest(event));
    container.onkeydown = (event) => {
      if (event.key === 'Escape') clear();
    };
    container.replaceChildren(svg, legend, tooltip, details);
  }

  function showChartTooltip(container, tooltip, point, event, svgX, svgY, svgWidth) {
    const title = point.tooltipTitle || point.series?.name || '';
    const lines = point.tooltipLines || [point.label];
    const children = [];
    if (title) children.push(el('strong', { textContent: title }));
    lines.forEach((line) => children.push(el('span', { textContent: line })));
    tooltip.replaceChildren(...children);
    tooltip.classList.add('is-visible');

    const containerRect = container.getBoundingClientRect();
    const svgRect = container.querySelector('svg').getBoundingClientRect();
    const hasPointer = event && Number.isFinite(event.clientX) && Number.isFinite(event.clientY);
    let left = hasPointer
      ? event.clientX - containerRect.left + container.scrollLeft + 12
      : svgRect.left - containerRect.left + container.scrollLeft + (svgX / svgWidth) * svgRect.width + 12;
    let top = hasPointer
      ? event.clientY - containerRect.top + 12
      : svgRect.top - containerRect.top + (svgY / 320) * svgRect.height + 12;

    const visibleLeft = left - container.scrollLeft;
    if (visibleLeft + tooltip.offsetWidth + 12 > container.clientWidth) {
      left = container.scrollLeft + container.clientWidth - tooltip.offsetWidth - 12;
    }
    if (left < container.scrollLeft + 8) left = container.scrollLeft + 8;
    if (top + tooltip.offsetHeight + 8 > container.clientHeight) {
      top = Math.max(8, top - tooltip.offsetHeight - 24);
    }
    tooltip.style.left = `${Math.round(left)}px`;
    tooltip.style.top = `${Math.round(top)}px`;
  }

  function hideChartTooltip(tooltip) {
    tooltip.classList.remove('is-visible');
  }

  function buildTimeTicks(minSeconds, maxSeconds) {
    const spanSeconds = maxSeconds - minSeconds;
    const spanDays = spanSeconds / (24 * 60 * 60);
    const tickRule =
      spanDays > 365 * 3
        ? { unit: 'year', step: Math.max(1, Math.ceil(spanDays / 365 / 6)) }
        : spanDays > 365
          ? { unit: 'month', step: 6 }
          : spanDays > 120
            ? { unit: 'month', step: 3 }
            : spanDays > 45
              ? { unit: 'month', step: 1 }
              : spanDays > 14
                ? { unit: 'day', step: 7 }
                : { unit: 'day', step: Math.max(1, Math.ceil(spanDays / 5)) };
    const ticks = [];
    const cursor = alignTickDate(new Date(minSeconds * 1000), tickRule.unit);
    while (Math.floor(cursor.getTime() / 1000) < minSeconds) {
      addTickStep(cursor, tickRule.unit, tickRule.step);
    }
    while (Math.floor(cursor.getTime() / 1000) <= maxSeconds && ticks.length < 10) {
      ticks.push(Math.floor(cursor.getTime() / 1000));
      addTickStep(cursor, tickRule.unit, tickRule.step);
    }
    if (ticks.length < 2) return [minSeconds, maxSeconds];
    return ticks;
  }

  function alignTickDate(date, unit) {
    const aligned = new Date(date.getTime());
    aligned.setHours(0, 0, 0, 0);
    if (unit === 'year') {
      aligned.setMonth(0, 1);
    } else if (unit === 'month') {
      aligned.setDate(1);
    }
    return aligned;
  }

  function addTickStep(date, unit, step) {
    if (unit === 'year') {
      date.setFullYear(date.getFullYear() + step);
    } else if (unit === 'month') {
      date.setMonth(date.getMonth() + step);
    } else {
      date.setDate(date.getDate() + step);
    }
  }

  function formatAxisDate(seconds, spanSeconds) {
    const date = new Date(Number(seconds) * 1000);
    if (spanSeconds > 365 * 24 * 60 * 60 * 2) {
      return new Intl.DateTimeFormat('ko-KR', { year: 'numeric' }).format(date);
    }
    if (spanSeconds > 90 * 24 * 60 * 60) {
      return new Intl.DateTimeFormat('ko-KR', { year: '2-digit', month: 'short' }).format(date);
    }
    return new Intl.DateTimeFormat('ko-KR', { month: 'short', day: 'numeric' }).format(date);
  }

  function renderTable(container, headings, rows, mapRow, tableClassName = '') {
    if (!rows || rows.length === 0) {
      renderEmptyState('표시할 결과가 없습니다.', container);
      return;
    }

    const table = el('table', {
      className: ['cf-table', tableClassName].filter(Boolean).join(' '),
    });
    const thead = el('thead');
    const headRow = el('tr');
    headings.forEach((heading) => headRow.appendChild(el('th', { textContent: heading })));
    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = el('tbody');
    for (const row of rows) {
      const tr = el('tr');
      for (const cellValue of mapRow(row)) {
        const td = el('td');
        if (typeof cellValue === 'object' && cellValue && cellValue.href) {
          const link = el('a', { textContent: cellValue.text || cellValue.href });
          link.href = cellValue.href;
          link.target = '_blank';
          link.rel = 'noreferrer';
          td.appendChild(link);
        } else {
          td.textContent = String(cellValue);
        }
        if (/^-?\+?\d[\d,]*(\.\d+)?$/u.test(td.textContent.trim())) {
          td.classList.add('cf-num');
        }
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    container.replaceChildren(table);
  }

  function renderEmptyState(message, container) {
    container.replaceChildren(el('p', { className: 'cf-empty', textContent: message }));
  }

  function renderSummaryList(container, items) {
    const list = el('p', { className: 'cf-summary-list' });
    for (const [label, value] of items) {
      const item = el('span');
      item.appendChild(document.createTextNode(`${label} `));
      item.appendChild(el('strong', { textContent: String(value) }));
      list.appendChild(item);
    }
    container.replaceChildren(list);
  }

  function el(tagName, options = {}) {
    const node = document.createElement(tagName);
    if (options.className) node.className = options.className;
    if (options.textContent != null) node.textContent = options.textContent;
    if (options.style) Object.assign(node.style, options.style);
    if (options.children) {
      for (const child of options.children) node.appendChild(child);
    }
    return node;
  }

  function svgEl(tagName, attributes = {}) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tagName);
    Object.entries(attributes).forEach(([key, value]) => {
      if (key === 'textContent') {
        node.textContent = value;
      } else {
        node.setAttribute(key, String(value));
      }
    });
    return node;
  }

  function parseDurationToSeconds(value) {
    const raw = String(value || '').trim();
    if (!raw) return null;
    if (/^\d+$/u.test(raw)) return Number(raw) * 60;
    const match = raw.match(/^(\d{1,2}):(\d{1,2})$/u);
    if (!match) return null;
    const hours = Number(match[1]);
    const minutes = Number(match[2]);
    if (!Number.isFinite(hours) || !Number.isFinite(minutes) || minutes >= 60) return null;
    return (hours * 60 + minutes) * 60;
  }

  function formatDuration(seconds) {
    const totalMinutes = Math.round(Number(seconds || 0) / 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = String(totalMinutes % 60).padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  function formatDurationText(seconds) {
    const safeSeconds = Math.max(0, Math.ceil(Number(seconds) || 0));
    if (safeSeconds < 60) return `${safeSeconds}초`;
    const minutes = Math.ceil(safeSeconds / 60);
    if (minutes < 60) return `${minutes}분`;
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return rest ? `${hours}시간 ${rest}분` : `${hours}시간`;
  }

  function formatDate(seconds) {
    if (!Number.isFinite(Number(seconds)) || Number(seconds) <= 0) return '-';
    return new Intl.DateTimeFormat('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(Number(seconds) * 1000));
  }

  function formatRating(value) {
    return Number.isFinite(Number(value)) ? formatNumber(Number(value)) : '-';
  }

  function formatNumber(value) {
    if (!Number.isFinite(Number(value))) return '-';
    return new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 0 }).format(Number(value));
  }

  function formatSigned(value) {
    if (!Number.isFinite(Number(value))) return '-';
    return new Intl.NumberFormat('ko-KR', {
      maximumFractionDigits: 0,
      signDisplay: 'exceptZero',
    }).format(Number(value));
  }

  function clampInteger(value, min, max) {
    if (!Number.isFinite(Number(value))) return min;
    return Math.max(min, Math.min(max, Math.trunc(Number(value))));
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function nextFrame() {
    return new Promise((resolve) => requestAnimationFrame(() => resolve()));
  }

  function hours(value) {
    return value * 60 * 60 * 1000;
  }

  function days(value) {
    return value * 24 * 60 * 60 * 1000;
  }

  window.CodeforcesLab = {
    parseHandles,
    classifyOfficialContest,
    parseDurationToSeconds,
    estimateContestPerformance,
    adjustedOldRating,
    newAccountDisplayBonus,
    usesModernNewAccountPolicy,
    state,
  };
})();
