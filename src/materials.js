/**
 * QuickTake product catalogue, material takeoff and stock position.
 * Rates and stock are manually entered; this module does not connect to suppliers.
 */
const number = (value, label, { zero = true } = {}) => {
  const n = Number(value);
  if (!Number.isFinite(n) || (zero ? n < 0 : n <= 0)) {
    throw new Error(label + " must be a valid " + (zero ? "non-negative" : "positive") + " number.");
  }
  return n;
};

export function createProduct(input) {
  if (!input || typeof input !== "object") throw new Error("Enter product details.");
  const name = String(input.name ?? "").trim();
  const unit = String(input.unit ?? "").trim();
  if (!name) throw new Error("Enter a product name.");
  if (!unit) throw new Error("Choose the product's purchase unit.");
  return {
    id: String(input.id ?? "product-" + Date.now()),
    name,
    category: String(input.category ?? "General").trim(),
    brand: String(input.brand ?? "").trim(),
    model: String(input.model ?? "").trim(),
    sku: String(input.sku ?? "").trim(),
    supplier: String(input.supplier ?? "").trim(),
    unit,
    unitCost: number(input.unitCost ?? 0, "Unit cost"),
    onHand: number(input.onHand ?? 0, "On-hand stock"),
    allocated: number(input.allocated ?? 0, "Allocated stock"),
    reorderPoint: number(input.reorderPoint ?? 0, "Reorder point"),
    notes: String(input.notes ?? "").trim()
  };
}

export function createMaterialRequirement(input) {
  if (!input || typeof input !== "object") throw new Error("Enter a material requirement.");
  const productId = String(input.productId ?? "").trim();
  const basis = String(input.basis ?? "").trim();
  const unit = String(input.unit ?? "").trim();
  if (!productId) throw new Error("Choose a catalogue product.");
  if (!basis) throw new Error("Choose what this material quantity is based on.");
  if (!unit) throw new Error("Enter the takeoff unit.");
  return {
    id: String(input.id ?? "requirement-" + Date.now()),
    productId,
    componentId: String(input.componentId ?? "").trim(),
    basis,
    factor: number(input.factor, "Quantity per basis unit", { zero: false }),
    unit,
    wastePercent: number(input.wastePercent ?? 0, "Waste percentage"),
    notes: String(input.notes ?? "").trim()
  };
}

function resolveBasis(requirement, project) {
  if (requirement.basis === "per-component") {
    const component = (project.components ?? []).find(x => x.id === requirement.componentId);
    if (!component) throw new Error("A material requirement refers to a component that is not in this project.");
    return number(component.count, "Component count", { zero: false });
  }
  const metrics = project.room?.metrics;
  if (!metrics) throw new Error("Enter complete room dimensions before using a room-area material basis.");
  const fields = {
    "floor-area-m2": "floorAreaM2",
    "ceiling-area-m2": "ceilingAreaM2",
    "net-wall-area-m2": "netWallAreaM2",
    "gross-wall-area-m2": "grossWallAreaM2",
    "perimeter-m": "perimeterMetres"
  };
  const field = fields[requirement.basis];
  if (!field) throw new Error("Unsupported material takeoff basis: " + requirement.basis);
  return number(metrics[field], "Measured room quantity");
}

export function calculateMaterialTakeoff({ products = [], requirements = [], project = {} } = {}) {
  if (!Array.isArray(products) || !Array.isArray(requirements)) throw new Error("Products and material requirements must be lists.");
  const productMap = new Map(products.map(product => [product.id, product]));
  const totals = new Map();
  for (const requirement of requirements) {
    const product = productMap.get(requirement.productId);
    if (!product) throw new Error("A material requirement refers to a product that is not in the catalogue.");
    if (product.unit !== requirement.unit) throw new Error(product.name + ": takeoff unit must match the product purchase unit (" + product.unit + ").");
    const baseQuantity = resolveBasis(requirement, project) * number(requirement.factor, "Quantity per basis unit", { zero: false });
    const wastePercent = number(requirement.wastePercent ?? 0, "Waste percentage");
    const quantity = baseQuantity * (1 + wastePercent / 100);
    const existing = totals.get(product.id) ?? { productId: product.id, productName: product.name, unit: product.unit, quantity: 0, directCost: 0, requirementCount: 0, notes: [] };
    existing.quantity += quantity;
    existing.directCost += quantity * number(product.unitCost ?? 0, product.name + " unit cost");
    existing.requirementCount += 1;
    if (requirement.notes) existing.notes.push(requirement.notes);
    totals.set(product.id, existing);
  }
  return [...totals.values()].map(line => {
    const product = productMap.get(line.productId);
    const onHand = number(product.onHand ?? 0, product.name + " on-hand stock");
    const allocated = number(product.allocated ?? 0, product.name + " allocated stock");
    const available = Math.max(0, onHand - allocated);
    const shortage = Math.max(0, line.quantity - available);
    return {
      ...line,
      quantity: Math.round((line.quantity + Number.EPSILON) * 10000) / 10000,
      directCost: Math.round((line.directCost + Number.EPSILON) * 100) / 100,
      onHand, allocated, available,
      shortage: Math.round((shortage + Number.EPSILON) * 10000) / 10000,
      reorderPoint: number(product.reorderPoint ?? 0, product.name + " reorder point"),
      stockStatus: shortage > 0 ? "Purchase required" : available <= number(product.reorderPoint ?? 0, product.name + " reorder point") ? "At or below reorder point" : "Stock appears sufficient"
    };
  });
}
