/// <reference types="vite/client" />

declare global {
  interface Window {
    __runEngineSmoke?: () => Promise<unknown>;
    __runStorageSmoke?: () => Promise<unknown>;
  }
}

export {};
