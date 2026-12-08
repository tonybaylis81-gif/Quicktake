import test from "node:test";
import assert from "node:assert/strict";
import { validateFinalization } from "../src/finalization.js";

const validInput = () => ({
  photoCount: 2,
  photoScale: "24-inch framing square",
  scaleReferenceVisible: true,
  ownerApprovalName: "Estimator",
  ownerApprovalConfirmed: true,
  customerName: "Customer",
  siteAddress: "123 Main Street",
  quoteValidDays: 30,
  estimateSettings: { markupPercent: 20 },
  estimateItems: [{ id: "line-1", description: "Supply and install", type: "material", quantity: 2, unit: "each", unitCost: 100 }]
});

test("accepts a complete, owner-authorized estimate and calculates its final total", () => {
  const result = validateFinalization(validInput());
  assert.equal(result.valid, true);
  assert.deepEqual(result.problems, []);
  assert.equal(result.estimate.summary.total, 240);
  assert.equal(result.validityDays, 30);
});

test("blocks finalization when no priced estimate lines exist", () => {
  const result = validateFinalization({ ...validInput(), estimateItems: [] });
  assert.equal(result.valid, false);
  assert.ok(result.problems.some(problem => /priced estimate line/i.test(problem)));
  assert.equal(result.estimate, null);
});

test("blocks zero-quantity and invalid estimate lines", () => {
  const result = validateFinalization({
    ...validInput(),
    estimateItems: [{ id: "zero", description: "Work", quantity: 0, unit: "each", unitCost: 10 }]
  });
  assert.equal(result.valid, false);
  assert.ok(result.problems.some(problem => /quantity greater than zero/i.test(problem)));
});

test("requires fresh owner approval and valid customer and site information", () => {
  const result = validateFinalization({
    ...validInput(),
    ownerApprovalConfirmed: false,
    customerName: "",
    siteAddress: "",
    quoteValidDays: 0
  });
  assert.equal(result.valid, false);
  assert.ok(result.problems.some(problem => /fresh owner authorization/i.test(problem)));
  assert.ok(result.problems.some(problem => /customer/i.test(problem)));
  assert.ok(result.problems.some(problem => /project address/i.test(problem)));
  assert.ok(result.problems.some(problem => /validity/i.test(problem)));
});

test("requires a saved photograph and confirmed visible scale reference", () => {
  const result = validateFinalization({
    ...validInput(),
    photoCount: 0,
    photoScale: "",
    scaleReferenceVisible: false
  });
  assert.equal(result.valid, false);
  assert.ok(result.problems.some(problem => /photograph/i.test(problem)));
  assert.ok(result.problems.some(problem => /scale-reference description/i.test(problem)));
  assert.ok(result.problems.some(problem => /visible/i.test(problem)));
});
