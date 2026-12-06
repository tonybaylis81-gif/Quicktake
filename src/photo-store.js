/**
 * Browser-local IndexedDB storage for QuickTake site photographs.
 * Photos remain on this browser/device and are not cloud-synchronised.
 */
const DB_NAME = "quicktake-photo-store";
const DB_VERSION = 1;
const STORE = "photos";

function openDatabase() {
  if (!globalThis.indexedDB) return Promise.reject(new Error("This browser does not support local photo storage."));
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: "id" });
        store.createIndex("draftId", "draftId", { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Could not open local photo storage."));
  });
}

export async function saveDraftPhotos(draftId, files) {
  if (!draftId) throw new Error("A draft ID is required to save photographs.");
  const selected = Array.from(files || []).slice(0, 8);
  for (const file of selected) {
    if (!file.type?.startsWith("image/")) throw new Error("Only image files can be saved.");
    if (file.size > 15 * 1024 * 1024) throw new Error("Each photograph must be 15 MB or smaller.");
  }
  const db = await openDatabase();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      const store = tx.objectStore(STORE);
      const request = store.index("draftId").openCursor(IDBKeyRange.only(draftId));
      request.onsuccess = () => {
        const cursor = request.result;
        if (cursor) { cursor.delete(); cursor.continue(); }
        else selected.forEach((file, i) => store.put({ id: draftId + ":" + i, draftId, name: file.name, type: file.type, size: file.size, blob: file }));
      };
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error("Could not save photographs."));
      tx.onabort = () => reject(tx.error || new Error("Photograph save was cancelled."));
    });
    return selected.length;
  } finally { db.close(); }
}

export async function readDraftPhotos(draftId) {
  if (!draftId) return [];
  const db = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const request = tx.objectStore(STORE).index("draftId").getAll(IDBKeyRange.only(draftId));
      request.onsuccess = () => resolve((request.result || []).sort((a, b) => a.id.localeCompare(b.id)));
      request.onerror = () => reject(request.error || new Error("Could not read saved photographs."));
    });
  } finally { db.close(); }
}

export async function deleteDraftPhotos(draftId) {
  if (!draftId) return;
  const db = await openDatabase();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      const request = tx.objectStore(STORE).index("draftId").openCursor(IDBKeyRange.only(draftId));
      request.onsuccess = () => {
        const cursor = request.result;
        if (cursor) { cursor.delete(); cursor.continue(); }
      };
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error("Could not delete saved photographs."));
    });
  } finally { db.close(); }
}
