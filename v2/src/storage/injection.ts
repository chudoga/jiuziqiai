import { inject, type InjectionKey } from 'vue';
import type { JiuziqiDatabase } from './database';

export const STORAGE_DATABASE_KEY: InjectionKey<JiuziqiDatabase> = Symbol('JiuziqiStorageDatabase');

export function useStorageDatabase(): JiuziqiDatabase {
  const database = inject(STORAGE_DATABASE_KEY);
  if (!database) throw new Error('2.0 storage database has not been provided');
  return database;
}
