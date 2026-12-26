const root = document.querySelector('[data-board]');
const version = new URL(import.meta.url).search;
const manifest = window.UCPC_SCOREBOARD_ARCHIVE_MANIFEST;
const payloads = (window.UCPC_SCOREBOARD_ARCHIVE_PAYLOADS ||= {});
const loads = new Map();

function payload(entry) {
  if (payloads[entry.id]) return Promise.resolve(payloads[entry.id]);
  if (loads.has(entry.id)) return loads.get(entry.id);
  const task = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = new URL('./data/' + entry.dataFile + version, import.meta.url);
    script.onload = () =>
      payloads[entry.id] ? resolve(payloads[entry.id]) : reject(new Error('대회 자료가 없습니다.'));
    script.onerror = () => reject(new Error('대회 자료를 받지 못했습니다.'));
    document.head.append(script);
  }).finally(() => loads.delete(entry.id));
  loads.set(entry.id, task);
  return task;
}

try {
  const { mount, fromSpotboard } = await import('/scoreboard/board.js' + version);
  await mount(root, manifest.scoreboards, async (entry) =>
    fromSpotboard(entry, await payload(entry), window.UCPC_SCOREBOARD_UNOFFICIAL_OVERLAYS?.[entry.id]),
  );
} catch {
  root.querySelector('[data-meta]').textContent = '목록을 불러오지 못했습니다. 새로고침해 주세요.';
}
