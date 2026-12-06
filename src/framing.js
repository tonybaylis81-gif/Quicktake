/**
 * Preliminary stick-framing takeoff for a single straight, non-load-rated wall.
 * Field verify openings, corners, intersections, headers, blocking, bracing,
 * local code, engineered details, stock lengths and cutting losses.
 */
const finitePositive = (value, label) => {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) throw new Error(label + " must be greater than zero.");
  return n;
};

export function calculateWallFraming({
  lengthFt,
  heightFt,
  spacingIn = 16,
  lumber = "2x4",
  stockLengthFt = 8,
  wastePercent = 10
} = {}) {
  const length = finitePositive(lengthFt, "Wall length");
  const height = finitePositive(heightFt, "Wall height");
  const spacing = finitePositive(spacingIn, "Stud spacing");
  const stock = finitePositive(stockLengthFt, "Stock length");
  const waste = Number(wastePercent);
  if (![16, 24].includes(spacing)) throw new Error("Choose 16-inch or 24-inch on-centre spacing.");
  if (!["2x4", "2x6"].includes(lumber)) throw new Error("Choose 2x4 or 2x6 lumber.");
  if (!Number.isFinite(waste) || waste < 0 || waste > 50) throw new Error("Waste must be between 0 and 50 percent.");
  const plateThicknessIn = 1.5;
  const studLengthFt = height - (3 * plateThicknessIn / 12);
  if (studLengthFt <= 0) throw new Error("Wall height is too short for a standard double-top / single-bottom plate assembly.");
  if (studLengthFt > stock) throw new Error("Selected stock length is shorter than the calculated stud cut length.");
  const baseStuds = Math.ceil((length * 12) / spacing) + 1;
  const plateRuns = 3; // double top plate plus single bottom plate
  const plateLinearFt = length * plateRuns;
  const applyWaste = qty => Math.ceil(qty * (1 + waste / 100));
  return {
    wallLengthFt: length,
    wallHeightFt: height,
    spacingIn: spacing,
    lumber,
    stockLengthFt: stock,
    studCutLengthFt: Math.round(studLengthFt * 1000) / 1000,
    studPieces: baseStuds,
    studStockPieces: applyWaste(baseStuds),
    plateRuns,
    plateLinearFt: Math.round(plateLinearFt * 1000) / 1000,
    plateStockPieces: applyWaste(Math.ceil(plateLinearFt / stock)),
    wastePercent: waste,
    notes: [
      "Straight wall only. Stud layout is a preliminary count at the selected on-centre spacing.",
      "Plate allowance is three continuous runs: double top plate and single bottom plate.",
      "Openings, king/jack studs, headers, corners, intersections, blocking, bracing and engineered requirements are excluded.",
      "Stock-piece counts include the selected waste allowance; plate cutting optimization is not performed."
    ]
  };
}
