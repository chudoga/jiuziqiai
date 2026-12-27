import { inject, type InjectionKey } from 'vue';
import type { EngineClient } from './client';

export const ENGINE_CLIENT_KEY: InjectionKey<EngineClient> = Symbol('JiuziqiEngineClient');

export function useEngineClient(): EngineClient {
  const client = inject(ENGINE_CLIENT_KEY);
  if (!client) throw new Error('EngineClient 尚未注册到应用');
  return client;
}
