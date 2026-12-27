import { validateBackupPayload } from './validation';
import type {
  ArchiveRecord,
  BackupPayload,
  GameSaveRecord,
  MatchRecord,
  MetadataRecord,
  PuzzleRecord,
  ResearchBranchRecord,
  SettingRecord,
  StoreName,
  StoreRecordMap,
} from './types';

export const DATABASE_NAME = 'jiuziqi-v2';
export const DATABASE_VERSION = 1;

export const STORE_NAMES: readonly StoreName[] = [
  'games',
  'records',
  'puzzles',
  'archives',
  'branches',
  'settings',
  'metadata',
];

const BACKUP_STORE_NAMES = [
  'games',
  'records',
  'puzzles',
  'branches',
  'settings',
  'metadata',
] as const;

const STORE_DEFINITIONS: readonly { name: StoreName; keyPath: 'id' | 'key' }[] = [
  { name: 'games', keyPath: 'id' },
  { name: 'records', keyPath: 'id' },
  { name: 'puzzles', keyPath: 'id' },
  { name: 'archives', keyPath: 'id' },
  { name: 'branches', keyPath: 'id' },
  { name: 'settings', keyPath: 'key' },
  { name: 'metadata', keyPath: 'key' },
];

export interface DatabaseOptions {
  name?: string;
  version?: number;
  factory?: IDBFactory;
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'));
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () =>
      reject(transaction.error ?? new Error('IndexedDB transaction aborted'));
    transaction.onerror = () =>
      reject(transaction.error ?? new Error('IndexedDB transaction failed'));
  });
}

export class JiuziqiDatabase {
  readonly name: string;
  readonly version: number;
  private readonly factory: IDBFactory | undefined;
  private connection: Promise<IDBDatabase> | null = null;

  constructor(options: DatabaseOptions = {}) {
    this.name = options.name ?? DATABASE_NAME;
    this.version = options.version ?? DATABASE_VERSION;
    this.factory = options.factory ?? globalThis.indexedDB;
  }

  async open(): Promise<IDBDatabase> {
    if (this.connection) return this.connection;
    if (!this.factory) throw new Error('IndexedDB is unavailable in this environment');

    const pending = new Promise<IDBDatabase>((resolve, reject) => {
      const request = this.factory!.open(this.name, this.version);
      request.onupgradeneeded = () => {
        const database = request.result;
        for (const definition of STORE_DEFINITIONS) {
          if (!database.objectStoreNames.contains(definition.name)) {
            database.createObjectStore(definition.name, { keyPath: definition.keyPath });
          }
        }
      };
      request.onerror = () =>
        reject(request.error ?? new Error('Could not open the 2.0 database'));
      request.onblocked = () => reject(new Error('Database upgrade is blocked by another tab'));
      request.onsuccess = () => {
        const database = request.result;
        database.onversionchange = () => {
          database.close();
          this.connection = null;
        };
        resolve(database);
      };
    });

    this.connection = pending;
    void pending.catch(() => {
      if (this.connection === pending) this.connection = null;
    });
    return pending;
  }

  async get<S extends StoreName>(storeName: S, key: IDBValidKey): Promise<StoreRecordMap[S] | null> {
    const database = await this.open();
    const transaction = database.transaction(storeName, 'readonly');
    const done = transactionDone(transaction);
    const value = await requestResult(
      transaction.objectStore(storeName).get(key) as IDBRequest<StoreRecordMap[S] | undefined>,
    );
    await done;
    return value ?? null;
  }

  async getAll<S extends StoreName>(storeName: S): Promise<StoreRecordMap[S][]> {
    const database = await this.open();
    const transaction = database.transaction(storeName, 'readonly');
    const done = transactionDone(transaction);
    const values = await requestResult(
      transaction.objectStore(storeName).getAll() as IDBRequest<StoreRecordMap[S][]>,
    );
    await done;
    return values;
  }

  async put<S extends StoreName>(storeName: S, value: StoreRecordMap[S]): Promise<void> {
    const database = await this.open();
    const transaction = database.transaction(storeName, 'readwrite');
    const done = transactionDone(transaction);
    await requestResult(transaction.objectStore(storeName).put(value));
    await done;
  }

  async delete(storeName: StoreName, key: IDBValidKey): Promise<void> {
    const database = await this.open();
    const transaction = database.transaction(storeName, 'readwrite');
    const done = transactionDone(transaction);
    await requestResult(transaction.objectStore(storeName).delete(key));
    await done;
  }

  async clear(storeName: StoreName): Promise<void> {
    const database = await this.open();
    const transaction = database.transaction(storeName, 'readwrite');
    const done = transactionDone(transaction);
    await requestResult(transaction.objectStore(storeName).clear());
    await done;
  }

  async clearAll(): Promise<void> {
    const database = await this.open();
    const transaction = database.transaction([...STORE_NAMES], 'readwrite');
    const done = transactionDone(transaction);
    const requests = STORE_NAMES.map((name) => transaction.objectStore(name).clear());
    await Promise.all(requests.map((request) => requestResult(request)));
    await done;
  }

  async exportBackup(): Promise<BackupPayload> {
    const database = await this.open();
    const transaction = database.transaction([...BACKUP_STORE_NAMES], 'readonly');
    const done = transactionDone(transaction);
    const [games, records, puzzles, branches, settings, metadata] = await Promise.all([
      requestResult(transaction.objectStore('games').getAll() as IDBRequest<GameSaveRecord[]>),
      requestResult(transaction.objectStore('records').getAll() as IDBRequest<MatchRecord[]>),
      requestResult(transaction.objectStore('puzzles').getAll() as IDBRequest<PuzzleRecord[]>),
      requestResult(
        transaction.objectStore('branches').getAll() as IDBRequest<ResearchBranchRecord[]>,
      ),
      requestResult(transaction.objectStore('settings').getAll() as IDBRequest<SettingRecord[]>),
      requestResult(
        transaction.objectStore('metadata').getAll() as IDBRequest<MetadataRecord[]>,
      ),
    ]);
    await done;

    return {
      format: 'jiuziqi-v2-backup',
      schemaVersion: 1,
      createdAt: Date.now(),
      stores: { games, records, puzzles, branches, settings, metadata },
    };
  }

  async restoreBackup(value: unknown): Promise<void> {
    validateBackupPayload(value);
    const database = await this.open();
    const transaction = database.transaction([...BACKUP_STORE_NAMES], 'readwrite');
    const done = transactionDone(transaction);
    const requests: IDBRequest[] = [];

    for (const name of BACKUP_STORE_NAMES) {
      const store = transaction.objectStore(name);
      requests.push(store.clear());
      for (const item of value.stores[name]) requests.push(store.put(item));
    }

    await Promise.all(requests.map((request) => requestResult(request)));
    await done;
  }

  async close(): Promise<void> {
    if (!this.connection) return;
    try {
      const database = await this.connection;
      database.close();
    } finally {
      this.connection = null;
    }
  }
}
