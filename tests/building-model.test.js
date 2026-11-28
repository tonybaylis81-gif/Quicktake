import test from "node:test";
import assert from "node:assert/strict";
import { calculateRoomMetrics, createComponent, toMetres, COMPONENT_CATALOG } from "../src/building-model.js";

test("converts feet, inches, metres and millimetres to metres", () => {
  assert.ok(Math.abs(toMetres(1, "ft") - 0.3048) < 1e-12);
  assert.ok(Math.abs(toMetres(12, "in") - 0.3048) < 1e-12);
  assert.equal(toMetres(1, "m"), 1);
  assert.equal(toMetres(1000, "mm"), 1);
});

test("calculates room floor, ceiling, perimeter and wall areas", () => {
  const room = calculateRoomMetrics({ length: 12, width: 10, height: 8, unit: "ft" });
  assert.ok(Math.abs(room.floorAreaM2 - 11.1483648) < 1e-8);
  assert.ok(Math.abs(room.perimeterMetres - 13.4112) < 1e-8);
  assert.ok(Math.abs(room.grossWallAreaM2 - 32.70267008) < 0.001);
  assert.equal(room.ceilingAreaM2, room.floorAreaM2);
});

test("deducts measured doors and windows from net wall area", () => {
  const room = calculateRoomMetrics({
    length: 12, width: 10, height: 8, unit: "ft",
    openings: [
      { width: 3, height: 7, count: 1, unit: "ft" },
      { width: 3, height: 4, count: 2, unit: "ft" }
    ]
  });
  assert.ok(Math.abs(room.openingAreaM2 - 4.1806368) < 1e-8);
  assert.ok(room.netWallAreaM2 < room.grossWallAreaM2);
});

test("rejects invalid dimensions and excessive opening deductions", () => {
  assert.throws(() => calculateRoomMetrics({ length: 0, width: 10, height: 8, unit: "ft" }), /positive/i);
  assert.throws(() => calculateRoomMetrics({
    length: 2, width: 2, height: 2, unit: "m",
    openings: [{ width: 10, height: 10, unit: "m" }]
  }), /cannot exceed/i);
});

test("creates counted components and computes face area only when dimensions are supplied", () => {
  const door = createComponent({ category: "Openings", type: "Door", count: 2, width: 3, height: 7, dimensionUnit: "ft", location: "Bedroom" });
  assert.equal(door.count, 2);
  assert.ok(Math.abs(door.faceAreaM2 - 3.90192768) < 1e-8);
  const toilet = createComponent({ category: "Plumbing", type: "Toilet", count: 1 });
  assert.equal(toilet.faceAreaM2, undefined);
  assert.equal(toilet.unit, "each");
});

test("catalog includes common fixtures, appliances and surfaces", () => {
  const all = COMPONENT_CATALOG.flatMap(group => group.items);
  for (const item of ["Door", "Window", "Toilet", "Sink", "Shower", "Bathtub", "Dishwasher", "Floor", "Ceiling"]) assert.ok(all.includes(item));
});
