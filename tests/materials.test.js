import test from "node:test";
import assert from "node:assert/strict";
import { createProduct, createMaterialRequirement, calculateMaterialTakeoff } from "../src/materials.js";

const product = (overrides = {}) => createProduct({ id: "tile-01", name: "Porcelain floor tile", unit: "m2", unitCost: 42, onHand: 8, allocated: 2, reorderPoint: 3, ...overrides });

test("creates a product with manually entered supplier, SKU, price and stock details", () => {
  const item = product({ brand: "Example", model: "P-600", sku: "TILE-600", supplier: "Local supplier" });
  assert.equal(item.sku, "TILE-600");
  assert.equal(item.available, undefined);
  assert.equal(item.unitCost, 42);
  assert.equal(item.onHand, 8);
});

test("takes off floor material from measured area and adds waste", () => {
  const p = product();
  const requirement = createMaterialRequirement({ productId: p.id, basis: "floor-area-m2", factor: 1, unit: "m2", wastePercent: 10 });
  const result = calculateMaterialTakeoff({ products: [p], requirements: [requirement], project: { room: { metrics: { floorAreaM2: 20 } } } });
  assert.equal(result[0].quantity, 22);
  assert.equal(result[0].directCost, 924);
  assert.equal(result[0].available, 6);
  assert.equal(result[0].shortage, 16);
  assert.equal(result[0].stockStatus, "Purchase required");
});

test("calculates material from component count", () => {
  const p = product({ id: "screw", name: "Hinge screw", unit: "each", unitCost: 0.1 });
  const requirement = createMaterialRequirement({ productId: p.id, componentId: "door", basis: "per-component", factor: 6, unit: "each" });
  const result = calculateMaterialTakeoff({ products: [p], requirements: [requirement], project: { components: [{ id: "door", count: 3 }] } });
  assert.equal(result[0].quantity, 18);
  assert.equal(result[0].directCost, 1.8);
});

test("aggregates multiple requirements for the same product", () => {
  const p = product({ onHand: 100, allocated: 0 });
  const requirements = [
    createMaterialRequirement({ productId: p.id, basis: "floor-area-m2", factor: 1, unit: "m2" }),
    createMaterialRequirement({ productId: p.id, basis: "ceiling-area-m2", factor: 0.5, unit: "m2" })
  ];
  const result = calculateMaterialTakeoff({ products: [p], requirements, project: { room: { metrics: { floorAreaM2: 10, ceilingAreaM2: 10 } } } });
  assert.equal(result.length, 1);
  assert.equal(result[0].quantity, 15);
  assert.equal(result[0].requirementCount, 2);
});

test("rejects mismatched units and missing room measurements", () => {
  const p = product();
  const badUnit = createMaterialRequirement({ productId: p.id, basis: "floor-area-m2", factor: 1, unit: "box" });
  assert.throws(() => calculateMaterialTakeoff({ products: [p], requirements: [badUnit], project: { room: { metrics: { floorAreaM2: 10 } } } }), /unit must match/i);
  const roomReq = createMaterialRequirement({ productId: p.id, basis: "net-wall-area-m2", factor: 1, unit: "m2" });
  assert.throws(() => calculateMaterialTakeoff({ products: [p], requirements: [roomReq], project: {} }), /room dimensions/i);
});

test("rejects missing catalogue products and invalid quantities", () => {
  const req = createMaterialRequirement({ productId: "missing", basis: "floor-area-m2", factor: 1, unit: "m2" });
  assert.throws(() => calculateMaterialTakeoff({ requirements: [req] }), /not in the catalogue/i);
  assert.throws(() => createProduct({ name: "Bad product", unit: "each", onHand: -1 }), /on-hand stock/i);
});
