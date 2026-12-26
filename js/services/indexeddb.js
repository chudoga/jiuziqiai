'use strict';

window.JiuziqiPersistence = (() => {
  const DB_NAME = 'jiuziqi-data-v1';
  const STORE_NAME = 'records';
  const OPEN_TIMEOUT_MS = 950;
  let opening = null;
  let lastError = null;
  let database = null;
  let writeQueue = Promise.resolve();
  let pendingWrites = 0;

  function open() {
    if (!('indexedDB' in window)) return Promise.resolve(null);
    if (opening) return opening;

    opening = new Promise((resolve, reject) => {
      let settled = false;
      let timer = null;
      const finish = (error, db) => {
        if (settled) {
          if (db) db.close();
          return;
        }
        settled = true;
        if (timer) clearTimeout(timer);
        if (error) reject(error);
        else resolve(db);
      };

      let request;
      try {
        request = indexedDB.open(DB_NAME, 1);
      } catch (error) {
        finish(error);
        return;
      }

      timer = setTimeout(() => finish(new Error('IndexedDB 打开超时')), OPEN_TIMEOUT_MS);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'key' });
        }
      };
      request.onsuccess = () => {
        const db = request.result;
        if (settled) {
          db.close();
          return;
        }
        db.onversionchange = () => {
          db.close();
          if (database === db) database = null;
          opening = null;
        };
        database = db;
        finish(null, db);
      };
      request.onerror = () => finish(request.error || new Error('IndexedDB 打开失败'));
      request.onblocked = () => finish(new Error('IndexedDB 被其他页面阻塞'));
    }).catch(error => {
      lastError = error;
      opening = null;
      throw error;
    });

    return opening;
  }

function put(key, value) {
    pendingWrites++;
    const write = writeQueue.then(async () => {
      const db = await open();
      if (!db) return false;
      await new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readwrite');
        transaction.objectStore(STORE_NAME).put({ key, value, updatedAt: Date.now() });
        transaction.oncomplete = resolve;
        transaction.onerror = () => reject(transaction.error || new Error('IndexedDB 写入失败'));
        transaction.onabort = () => reject(transaction.error || new Error('IndexedDB 写入已中止'));
      });
      lastError = null;
      return true;
    }).catch(error => { lastError = error; return false; })
      .finally(() => { pendingWrites = Math.max(0, pendingWrites - 1); });
    writeQueue = write.catch(() => false);
    return write;
  }
  function flush() { return writeQueue.then(() => pendingWrites === 0); }

  async function restore(targetStore) {
    try {
      const db = await open();
      if (!db) return false;
      const rows = await new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, 'readonly');
        const request = transaction.objectStore(STORE_NAME).getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error || new Error('IndexedDB 恢复失败'));
        transaction.onabort = () => reject(transaction.error || new Error('IndexedDB 恢复事务已中止'));
      });

      for (const row of rows) {
        if (row && typeof row.key === 'string' && !targetStore.has(row.key)) {
          targetStore.set(row.key, row.value);
        }
      }
      lastError = null;
      return true;
    } catch (error) {
      lastError = error;
      return false;
    }
  }

  function diagnostics() {
    return {
      available: 'indexedDB' in window,
      opened: !!database,
      pendingWrites,
      lastError: lastError ? String(lastError.message || lastError) : null
    };
  }

  return { put, restore, flush, diagnostics };
})();
