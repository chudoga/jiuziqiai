/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ENABLE_E2E?: string;
}

declare global {
  interface Window {
    __runEngineSmoke?: () => Promise<unknown>;
    __runStorageSmoke?: () => Promise<unknown>;
  }
}

export {};
