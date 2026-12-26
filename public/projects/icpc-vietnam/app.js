const root = document.querySelector('[data-board]');
const version = new URL(import.meta.url).search;
try {
  const { mount } = await import('/scoreboard/board.js' + version);
  await mount(root, [{ id: root.dataset.slug }], async ({ id }) => {
    const response = await fetch(new URL('./data/' + id + '.json' + version, import.meta.url));
    if (!response.ok) throw new Error('대회 자료를 받지 못했습니다.');
    return response.json();
  });
} catch {
  root.querySelector('[data-meta]').textContent = '순위표를 불러오지 못했습니다. 새로고침해 주세요.';
}
