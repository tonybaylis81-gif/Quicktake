import test from "node:test";
import assert from "node:assert/strict";
import { DRAFT_STORAGE_KEY, readDrafts, getDraft, saveDraft, deleteDraft } from "../src/draft-store.js";

function memoryStorage() {
  const values = new Map();
  return {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value))
  };
}

test("drafts can be saved, retrieved, updated and deleted independently", () => {
  const storage = memoryStorage();
  saveDraft({ id: "a", job: "Bathroom" }, storage);
  saveDraft({ id: "b", job: "Deck" }, storage);
  assert.equal(getDraft("a", storage).job, "Bathroom");
  saveDraft({ id: "a", job: "Bathroom revised" }, storage);
  assert.equal(readDrafts(storage).length, 2);
  assert.equal(getDraft("a", storage).job, "Bathroom revised");
  deleteDraft("a", storage);
  assert.equal(getDraft("a", storage), null);
  assert.equal(readDrafts(storage).length, 1);
});

test("malformed stored draft data is handled safely", () => {
  const storage = memoryStorage();
  storage.setItem(DRAFT_STORAGE_KEY, "{not-json");
  assert.deepEqual(readDrafts(storage), []);
});

test("saving a draft without an ID is rejected", () => {
  assert.throws(() => saveDraft({ job: "Missing ID" }, memoryStorage()), /stable ID/);
});
