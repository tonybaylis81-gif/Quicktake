import test from "node:test";
import assert from "node:assert/strict";
import { calculateWallFraming } from "../src/framing.js";

test("16-inch on-centre wall framing calculates studs and three plate runs", () => {
  const result = calculateWallFraming({ lengthFt: 10, heightFt: 8, spacingIn: 16, lumber: "2x4", stockLengthFt: 8, wastePercent: 0 });
  assert.equal(result.studPieces, 9);
  assert.equal(result.studCutLengthFt, 7.625);
  assert.equal(result.plateRuns, 3);
  assert.equal(result.plateLinearFt, 30);
  assert.equal(result.plateStockPieces, 4);
});

test("24-inch on-centre spacing reduces the preliminary stud count", () => {
  const result = calculateWallFraming({ lengthFt: 10, heightFt: 8, spacingIn: 24, lumber: "2x6", stockLengthFt: 8, wastePercent: 10 });
  assert.equal(result.studPieces, 6);
  assert.equal(result.studStockPieces, 7);
  assert.equal(result.lumber, "2x6");
});

test("wall framing rejects unsupported spacing and stock that is too short", () => {
  assert.throws(() => calculateWallFraming({ lengthFt: 10, heightFt: 8, spacingIn: 12 }), /16-inch or 24-inch/);
  assert.throws(() => calculateWallFraming({ lengthFt: 10, heightFt: 10, stockLengthFt: 8 }), /shorter than/);
});
