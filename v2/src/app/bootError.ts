export function showBootError(error: unknown): void {
  const root = globalThis.document.querySelector('#app');
  if (!root) return;
  const panel = globalThis.document.createElement('section');
  panel.className = 'app-error';
  panel.setAttribute('role', 'alert');
  const title = globalThis.document.createElement('h2');
  title.textContent = '九子棋暂时无法启动';
  const reason = globalThis.document.createElement('p');
  reason.textContent = error instanceof Error ? error.message : String(error);
  const back = globalThis.document.createElement('a');
  back.href = import.meta.env.BASE_URL;
  back.textContent = '返回首页';
  // A hash-only navigation would not retry the failed load.
  back.addEventListener('click', (event) => {
    event.preventDefault();
    globalThis.history.replaceState(null, '', import.meta.env.BASE_URL);
    globalThis.location.reload();
  });
  panel.append(title, reason, back);
  root.replaceChildren(panel);
}
