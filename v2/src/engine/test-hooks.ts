import type { EngineClient } from './client';

declare global {
  interface Window {
    __runEngineSmoke?: () => Promise<unknown>;
  }
}

export function installEngineSmokeHook(client: EngineClient): void {
  const env = import.meta.env as ImportMetaEnv & { readonly VITE_ENABLE_E2E?: string };
  if (env.VITE_ENABLE_E2E !== 'true') return;
  window.__runEngineSmoke = async () => {
    const { Game } = await import('../domain/game');
    const game = new Game();
    const task = client.submit(
      { type: 'ai', save: game.serialize(), level: 0 },
      { timeoutMs: 5000 },
    );
    return task.promise;
  };
}
