/**
 * QuickTake building measurement and component model.
 * All dimensions are user-entered and must be field-verified.
 */
export const UNIT_TO_METRES = Object.freeze({
  mm: 0.001,
  cm: 0.01,
  m: 1,
  in: 0.0254,
  ft: 0.3048
});

export const COMPONENT_CATALOG = Object.freeze([
  { category: "Openings", items: ["Door", "Window", "Garage door", "Skylight"] },
  { category: "Plumbing", items: ["Toilet", "Sink", "Vanity", "Shower", "Bathtub", "Faucet", "Floor drain", "Water heater"] },
  { category: "Cabinetry and counters", items: ["Base cabinet", "Wall cabinet", "Tall cabinet", "Countertop", "Island"] },
  { category: "Appliances", items: ["Refrigerator", "Range", "Cooktop", "Oven", "Dishwasher", "Microwave", "Washer", "Dryer", "Range hood"] },
  { category: "Electrical and lighting", items: ["Light fixture", "Switch", "Receptacle", "Panel", "Smoke alarm", "Exhaust fan"] },
  { category: "Surfaces", items: ["Wall", "Floor", "Ceiling", "Tile area", "Backsplash"] },
  { category: "Structural and framing", items: ["Wall assembly", "Partition", "Beam", "Post", "Joist", "Header", "Stair"] }
]);

function positive(value, label, allowZero = false) {
  const n = Number(value);
  if (!Number.isFinite(n) || (allowZero ? n < 0 : n <= 0)) {
    throw new Error(label + " must be a valid " + (allowZero ? "non-negative" : "positive") + " number.");
  }
  return n;
}

export function toMetres(value, unit) {
  const factor = UNIT_TO_METRES[unit];
  if (!factor) throw new Error("Choose a supported measurement unit.");
  return positive(value, "Dimension") * factor;
}

export function calculateRoomMetrics(room) {
  if (!room || typeof room !== "object") throw new Error("Enter room dimensions.");
  const length = toMetres(room.length, room.unit);
  const width = toMetres(room.width, room.unit);
  const height = toMetres(room.height, room.unit);
  const floorArea = length * width;
  const grossWallArea = 2 * (length + width) * height;
  const openings = (room.openings ?? []).reduce((sum, opening, index) => {
    const count = positive(opening.count ?? 1, "Opening " + (index + 1) + " count");
    const w = toMetres(opening.width, opening.unit ?? room.unit);
    const h = toMetres(opening.height, opening.unit ?? room.unit);
    return sum + count * w * h;
  }, 0);
  if (openings > grossWallArea + 1e-9) {
    throw new Error("Opening area cannot exceed the room's total wall area. Check the dimensions and counts.");
  }
  return {
    lengthMetres: length,
    widthMetres: width,
    heightMetres: height,
    floorAreaM2: floorArea,
    ceilingAreaM2: floorArea,
    perimeterMetres: 2 * (length + width),
    grossWallAreaM2: grossWallArea,
    openingAreaM2: openings,
    netWallAreaM2: grossWallArea - openings
  };
}

export function createComponent(input) {
  if (!input || typeof input !== "object") throw new Error("Enter a component.");
  const category = String(input.category ?? "").trim();
  const type = String(input.type ?? "").trim();
  const name = String(input.name ?? type).trim();
  if (!category || !type || !name) throw new Error("Choose a component category and type, then give it a name.");
  const count = positive(input.count ?? 1, "Component count");
  const unit = input.unit ?? "each";
  const component = { id: input.id ?? "component-" + Date.now(), category, type, name, count, unit, location: String(input.location ?? "").trim(), notes: String(input.notes ?? "").trim() };
  if (input.width !== "" && input.width != null) component.width = positive(input.width, "Width");
  if (input.height !== "" && input.height != null) component.height = positive(input.height, "Height");
  if (input.depth !== "" && input.depth != null) component.depth = positive(input.depth, "Depth");
  if (input.dimensionUnit) component.dimensionUnit = input.dimensionUnit;
  if (component.width && component.height && component.dimensionUnit) {
    component.faceAreaM2 = toMetres(component.width, component.dimensionUnit) * toMetres(component.height, component.dimensionUnit) * count;
  }
  return component;
}
