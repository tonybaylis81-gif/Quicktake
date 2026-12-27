import test from "node:test";
import assert from "node:assert/strict";
import { WORKSPACE_KEY, saveWorkspace, loadWorkspace, clearWorkspace } from "../src/project-store.js";

function memoryStorage() {
  const values = new Map();
  return {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key)
  };
}

test("saves and restores a versioned workspace", () => {
  const storage = memoryStorage();
  const state = { job: "Bathroom", components: [{ name: "Door", count: 1 }] };
  const saved = saveWorkspace(storage, { step: 2, state, formValues: { job: "Bathroom" } });
  const loaded = loadWorkspace(storage);
  assert.equal(saved.version, 1);
  assert.equal(loaded.step, 2);
  assert.deepEqual(loaded.state, state);
  assert.equal(loaded.formValues.job, "Bathroom");
  assert.ok(loaded.savedAt);
});

test("returns null when no workspace or malformed data exists", () => {
  const storage = memoryStorage();
  assert.equal(loadWorkspace(storage), null);
  storage.setItem(WORKSPACE_KEY, "{not json");
  assert.equal(loadWorkspace(storage), null);
  storage.setItem(WORKSPACE_KEY, JSON.stringify({ version: 99, step: 1, state: {} }));
  assert.equal(loadWorkspace(storage), null);
});

test("clears the saved workspace", () => {
  const storage = memoryStorage();
  saveWorkspace(storage, { step: 0, state: {} });
  clearWorkspace(storage);
  assert.equal(loadWorkspace(storage), null);
});

test("rejects incomplete workspace records", () => {
  const storage = memoryStorage();
  assert.throws(() => saveWorkspace(storage, null), /workspace record/i);
  storage.setItem(WORKSPACE_KEY, JSON.stringify({ version: 1, step: "one", state: {} }));
  assert.equal(loadWorkspace(storage), null);
});
