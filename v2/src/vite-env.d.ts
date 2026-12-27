/// <reference types="vite/client" />

declare global {
  interface ImportMetaEnv {
    readonly VITE_ENABLE_E2E?: string;
  }

  interface Window {
    __runEngineSmoke?: () => Promise<unknown>;
  }
}

export {};
