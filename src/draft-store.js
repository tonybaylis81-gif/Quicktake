/**
 * QuickTake local browser draft storage.
 * Device/browser-local only. This is not cloud sync or a production backup.
 */
export const DRAFT_STORAGE_KEY = "quicktake-progress-drafts";

export function readDrafts(storage = globalThis.localStorage) {
  try {
    const value = JSON.parse(storage.getItem(DRAFT_STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value.filter(item => item && typeof item.id === "string") : [];
  } catch { return []; }
}
export function getDraft(id, storage = globalThis.localStorage) {
  return readDrafts(storage).find(item => item.id === id) ?? null;
}
export function saveDraft(draft, storage = globalThis.localStorage) {
  if (!draft || typeof draft !== "object" || typeof draft.id !== "string" || !draft.id) {
    throw new Error("A draft requires a stable ID.");
  }
  const drafts = readDrafts(storage).filter(item => item.id !== draft.id);
  drafts.push({ ...draft, savedAt: new Date().toISOString() });
  drafts.sort((a, b) => String(b.savedAt).localeCompare(String(a.savedAt)));
  storage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(drafts));
  return drafts.find(item => item.id === draft.id);
}
export function deleteDraft(id, storage = globalThis.localStorage) {
  const drafts = readDrafts(storage).filter(item => item.id !== id);
  storage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(drafts));
  return drafts;
}
