export function shouldIgnoreWorkspaceShortcut(event: globalThis.KeyboardEvent): boolean {
  if (
    event.defaultPrevented ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.isComposing ||
    globalThis.document.querySelector('dialog[open]') !== null
  ) {
    return true;
  }

  const target = event.target;
  if (!(target instanceof globalThis.HTMLElement)) return false;
  return target.isContentEditable ||
    Boolean(target.closest('[contenteditable="true"]')) ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}
