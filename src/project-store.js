/**
 * QuickTake local workspace persistence.
 * Stores resumable form state on this device only. No cloud sync or account storage.
 */
export const WORKSPACE_KEY = "quicktake-progress-v1";
export const WORKSPACE_VERSION = 1;

export function saveWorkspace(storage, workspace) {
  if (!storage || typeof storage.setItem !== "function") {
    throw new Error("Local workspace storage is unavailable.");
  }
  if (!workspace || typeof workspace !== "object") {
    throw new Error("A workspace record is required.");
  }
  const record = {
    version: WORKSPACE_VERSION,
    savedAt: new Date().toISOString(),
    ...workspace,
    version: WORKSPACE_VERSION
  };
  storage.setItem(WORKSPACE_KEY, JSON.stringify(record));
  return record;
}

export function loadWorkspace(storage) {
  if (!storage || typeof storage.getItem !== "function") return null;
  const raw = storage.getItem(WORKSPACE_KEY);
  if (!raw) return null;
  let record;
  try {
    record = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!record || record.version !== WORKSPACE_VERSION || typeof record !== "object") {
    return null;
  }
  if (!record.state || typeof record.state !== "object" || !Number.isInteger(record.step)) {
    return null;
  }
  return record;
}

export function clearWorkspace(storage) {
  if (!storage || typeof storage.removeItem !== "function") {
    throw new Error("Local workspace storage is unavailable.");
  }
  storage.removeItem(WORKSPACE_KEY);
}
