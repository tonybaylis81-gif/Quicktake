import test from "node:test";
import assert from "node:assert/strict";
import { calculateEstimate } from "../src/estimate-engine.js";

test("calculates material waste, overhead, markup and tax transparently", () => {
  const result = calculateEstimate({
    currency: "CAD",
    settings: { overheadPercent: 10, markupPercent: 20, taxPercent: 5 },
    items: [{
      id: "lumber", description: "Framing lumber", type: "material",
      quantity: 100, unit: "ft", unitCost: 2, wastePercent: 10
    }]
  });
  assert.equal(result.lines[0].billableQuantity, 110);
  assert.equal(result.summary.directCost, 220);
  assert.equal(result.summary.overhead, 22);
  assert.equal(result.summary.markup, 48.4);
  assert.equal(result.summary.sellingBeforeTax, 290.4);
  assert.equal(result.summary.tax, 14.52);
  assert.equal(result.summary.total, 304.92);
});

test("calculates labour hours and labour cost", () => {
  const result = calculateEstimate({
    items: [{
      id: "install", description: "Install cabinets", type: "labour",
      quantity: 4, unit: "cabinet", hoursPerUnit: 1.5, hourlyRate: 80
    }]
  });
  assert.equal(result.summary.labourHours, 6);
  assert.equal(result.summary.directCost, 480);
  assert.equal(result.summary.total, 480);
});

test("does not apply tax to non-taxable lines", () => {
  const result = calculateEstimate({
    settings: { taxPercent: 12 },
    items: [
      { id: "taxed", description: "Materials", quantity: 1, unit: "lot", unitCost: 100 },
      { id: "exempt", description: "Exempt allowance", type: "allowance", quantity: 1, unit: "lot", unitCost: 50, taxable: false }
    ]
  });
  assert.equal(result.summary.tax, 12);
  assert.equal(result.summary.total, 162);
});

test("shows markup and gross margin as different figures", () => {
  const result = calculateEstimate({
    settings: { markupPercent: 20 },
    items: [{ id: "a", description: "Work", quantity: 1, unit: "job", unitCost: 10000 }]
  });
  assert.equal(result.summary.sellingBeforeTax, 12000);
  assert.equal(result.summary.grossProfit, 2000);
  assert.equal(Number(result.summary.grossMarginPercent.toFixed(2)), 16.67);
});

test("rejects missing descriptions, invalid quantities and duplicate IDs", () => {
  assert.throws(() => calculateEstimate({ items: [{ quantity: 1, unit: "each", unitCost: 1 }] }), /description/i);
  assert.throws(() => calculateEstimate({ items: [{ description: "Bad", quantity: -1, unit: "each", unitCost: 1 }] }), /quantity/i);
  assert.throws(() => calculateEstimate({ items: [
    { id: "x", description: "One", quantity: 1, unit: "each", unitCost: 1 },
    { id: "x", description: "Two", quantity: 1, unit: "each", unitCost: 1 }
  ] }), /duplicate/i);
});

test("requires at least one line item", () => {
  assert.throws(() => calculateEstimate({ items: [] }), /at least one/i);
});
