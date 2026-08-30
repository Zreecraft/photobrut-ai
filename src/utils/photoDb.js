/**
 * IndexedDB storage utility for PhotoBrut AI
 * Provides permanent, high-capacity local storage for high-res photo records, base64 images, and PNG frames.
 */

const DB_NAME = 'PhotoBrutDB';
const DB_VERSION = 2;
const HISTORY_STORE = 'history_store';
const FRAMES_STORE = 'frames_store';

function openDB() {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      resolve(null);
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(HISTORY_STORE)) {
        db.createObjectStore(HISTORY_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(FRAMES_STORE)) {
        db.createObjectStore(FRAMES_STORE, { keyPath: 'id' });
      }
    };

    request.onsuccess = (event) => {
      resolve(event.target.result);
    };

    request.onerror = (event) => {
      console.warn('IndexedDB open error:', event.target.error);
      resolve(null);
    };
  });
}

/**
 * HISTORY STORE OPERATIONS
 */
export async function saveHistoryToIndexedDB(record) {
  try {
    const db = await openDB();
    if (!db) return false;

    return new Promise((resolve) => {
      const tx = db.transaction(HISTORY_STORE, 'readwrite');
      const store = tx.objectStore(HISTORY_STORE);
      const req = store.put(record);

      req.onsuccess = () => resolve(true);
      req.onerror = (e) => {
        console.warn('IndexedDB put history error:', e.target.error);
        resolve(false);
      };
    });
  } catch (err) {
    return false;
  }
}

export async function getAllHistoryFromIndexedDB() {
  try {
    const db = await openDB();
    if (!db) return [];

    return new Promise((resolve) => {
      const tx = db.transaction(HISTORY_STORE, 'readonly');
      const store = tx.objectStore(HISTORY_STORE);
      const req = store.getAll();

      req.onsuccess = () => {
        const results = req.result || [];
        results.sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
        resolve(results);
      };
      req.onerror = () => resolve([]);
    });
  } catch (err) {
    return [];
  }
}

export async function deleteHistoryFromIndexedDB(id) {
  try {
    const db = await openDB();
    if (!db) return false;

    return new Promise((resolve) => {
      const tx = db.transaction(HISTORY_STORE, 'readwrite');
      const store = tx.objectStore(HISTORY_STORE);
      const req = store.delete(id);

      req.onsuccess = () => resolve(true);
      req.onerror = () => resolve(false);
    });
  } catch (err) {
    return false;
  }
}

export async function clearIndexedDBHistory() {
  try {
    const db = await openDB();
    if (!db) return false;

    return new Promise((resolve) => {
      const tx = db.transaction(HISTORY_STORE, 'readwrite');
      const store = tx.objectStore(HISTORY_STORE);
      const req = store.clear();

      req.onsuccess = () => resolve(true);
      req.onerror = () => resolve(false);
    });
  } catch (err) {
    return false;
  }
}

/**
 * FRAMES STORE OPERATIONS
 */
export async function saveFrameToIndexedDB(frame) {
  try {
    const db = await openDB();
    if (!db) return false;

    return new Promise((resolve) => {
      const tx = db.transaction(FRAMES_STORE, 'readwrite');
      const store = tx.objectStore(FRAMES_STORE);
      const req = store.put(frame);

      req.onsuccess = () => resolve(true);
      req.onerror = (e) => {
        console.warn('IndexedDB put frame error:', e.target.error);
        resolve(false);
      };
    });
  } catch (err) {
    return false;
  }
}

export async function getAllFramesFromIndexedDB() {
  try {
    const db = await openDB();
    if (!db) return [];

    return new Promise((resolve) => {
      const tx = db.transaction(FRAMES_STORE, 'readonly');
      const store = tx.objectStore(FRAMES_STORE);
      const req = store.getAll();

      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
  } catch (err) {
    return [];
  }
}

export async function deleteFrameFromIndexedDB(id) {
  try {
    const db = await openDB();
    if (!db) return false;

    return new Promise((resolve) => {
      const tx = db.transaction(FRAMES_STORE, 'readwrite');
      const store = tx.objectStore(FRAMES_STORE);
      const req = store.delete(id);

      req.onsuccess = () => resolve(true);
      req.onerror = () => resolve(false);
    });
  } catch (err) {
    return false;
  }
}
