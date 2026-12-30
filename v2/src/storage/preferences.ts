export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  key(index: number): string | null;
  readonly length: number;
}

export class LocalPreferencesRepository {
  private readonly storage: StorageLike | undefined;
  private readonly prefix: string;

  constructor(storage?: StorageLike, prefix = 'jiuziqi.v2.') {
    if (storage) {
      this.storage = storage;
    } else {
      try {
        this.storage = globalThis.localStorage;
      } catch {
        this.storage = undefined;
      }
    }
    this.prefix = prefix;
  }

  get<T>(key: string, fallback: T): T {
    const storage = this.requireStorage();
    const storageKey = this.keyFor(key);
    let raw: string | null;
    try {
      raw = storage.getItem(storageKey);
    } catch {
      return fallback;
    }
    if (raw === null) return fallback;

    try {
      return JSON.parse(raw) as T;
    } catch {
      try {
        storage.removeItem(storageKey);
      } catch {
        // A read-only or unavailable storage area should not mask the fallback.
      }
      return fallback;
    }
  }

  /** Read-only access to the legacy 1.17 namespace; never mutates or removes its keys. */
  getLegacy<T>(key: string, fallback: T): T {
    if (!key.trim()) throw new Error('Preference key is required');
    if (!this.storage) return fallback;
    try {
      const raw = this.storage.getItem('jiuziqi.' + key);
      if (raw === null) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  hasLegacy(key: string): boolean {
    if (!key.trim() || !this.storage) return false;
    try {
      return this.storage.getItem('jiuziqi.' + key) !== null;
    } catch {
      return false;
    }
  }

  set<T>(key: string, value: T): void {
    const raw = JSON.stringify(value);
    if (raw === undefined) throw new Error('Preference value is not JSON serializable');
    this.requireStorage().setItem(this.keyFor(key), raw);
  }

  remove(key: string): void {
    this.requireStorage().removeItem(this.keyFor(key));
  }

  keys(): string[] {
    const storage = this.requireStorage();
    const keys: string[] = [];
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (key?.startsWith(this.prefix)) keys.push(key.slice(this.prefix.length));
    }
    return keys;
  }

  private keyFor(key: string): string {
    if (!key.trim()) throw new Error('Preference key is required');
    return this.prefix + key;
  }

  private requireStorage(): StorageLike {
    if (!this.storage) throw new Error('localStorage is unavailable in this environment');
    return this.storage;
  }
}

