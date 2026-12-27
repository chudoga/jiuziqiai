/// <reference types="vite/client" />

declare global {
  interface Window {
    __runEngineSmoke?: () => Promise<unknown>;
  }
}

export {};
