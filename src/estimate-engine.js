/**
 * QuickTake estimating engine
 * Pure calculation module. No network calls, no external dependencies.
 *
 * All money values are in the project's chosen currency.
 * Quantities and units must be consistent within each line item.
 */

const EPSILON = 1e-9;

function finiteNumber(value, label, { min = 0 } = {}) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < min) {
    throw new Error(`${label} must be a valid number greater than or equal to ${min}.`);
  }
  return n;
}

function percentage(value, label) {
  return finiteNumber(value ?? 0, label, { min: 0 });
}

function money(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function resolvePercent(lineValue, defaultValue, label) {
  return percentage(lineValue ?? defaultValue ?? 0, label);
}

/**
 * Estimate a job from editable, traceable line items.
 *
 * Line types:
 * - material: quantity x (1 + waste%) x unitCost
 * - labour: quantity x hoursPerUnit x hourlyRate
 * - equipment, subcontractor, disposal, allowance, other:
 *   quantity x unitCost
 *
 * Each line may override overheadPercent, markupPercent and taxPercent.
 * Tax is calculated on that line's selling amount when taxable=true.
 */
export function calculateEstimate(input) {
  if (!input || typeof input !== "object") {
    throw new Error("Enter an estimate before calculating.");
  }
  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new Error("Add at least one estimate line.");
  }

  const settings = input.settings ?? {};
  const defaultOverhead = percentage(settings.overheadPercent ?? 0, "Overhead percentage");
  const defaultMarkup = percentage(settings.markupPercent ?? 0, "Markup percentage");
  const defaultTax = percentage(settings.taxPercent ?? 0, "Tax percentage");

  const seenIds = new Set();
  const lines = input.items.map((item, index) => {
    const label = item?.description?.trim();
    if (!label) throw new Error(`Line ${index + 1}: add a description.`);
    const id = String(item.id ?? `line-${index + 1}`);
    if (seenIds.has(id)) throw new Error(`Duplicate line ID: ${id}.`);
    seenIds.add(id);

    const type = item.type ?? "material";
    const allowed = ["material", "labour", "equipment", "subcontractor", "disposal", "allowance", "other"];
    if (!allowed.includes(type)) throw new Error(`${label}: unsupported line type "${type}".`);

    const quantity = finiteNumber(item.quantity, `${label}: quantity`);
    const unit = String(item.unit ?? "").trim();
    if (!unit) throw new Error(`${label}: choose a unit (each, m, ft², hour, etc.).`);

    let baseCost;
    let billableQuantity = quantity;
    let wastePercent = 0;
    let labourHours = 0;

    if (type === "labour") {
      const hoursPerUnit = finiteNumber(item.hoursPerUnit ?? 1, `${label}: hours per unit`);
      const hourlyRate = finiteNumber(item.hourlyRate, `${label}: hourly rate`);
      labourHours = quantity * hoursPerUnit;
      baseCost = labourHours * hourlyRate;
    } else {
      const unitCost = finiteNumber(item.unitCost, `${label}: unit cost`);
      if (type === "material") {
        wastePercent = percentage(item.wastePercent ?? 0, `${label}: waste percentage`);
        billableQuantity = quantity * (1 + wastePercent / 100);
      }
      baseCost = billableQuantity * unitCost;
    }

    const overheadPercent = resolvePercent(item.overheadPercent, defaultOverhead, `${label}: overhead percentage`);
    const markupPercent = resolvePercent(item.markupPercent, defaultMarkup, `${label}: markup percentage`);
    const taxPercent = resolvePercent(item.taxPercent, defaultTax, `${label}: tax percentage`);
    const overhead = baseCost * overheadPercent / 100;
    const costWithOverhead = baseCost + overhead;
    const markup = costWithOverhead * markupPercent / 100;
    const sellingBeforeTax = costWithOverhead + markup;
    const tax = item.taxable === false ? 0 : sellingBeforeTax * taxPercent / 100;

    return {
      id, description: label, type, quantity, unit, billableQuantity: money(billableQuantity),
      wastePercent, labourHours,
      baseCost: money(baseCost),
      overheadPercent, overhead: money(overhead),
      costWithOverhead: money(costWithOverhead),
      markupPercent, markup: money(markup),
      sellingBeforeTax: money(sellingBeforeTax),
      taxable: item.taxable !== false, taxPercent, tax: money(tax),
      total: money(sellingBeforeTax + tax),
      source: item.source ?? null,
      notes: item.notes ?? ""
    };
  });

  const sum = key => lines.reduce((total, line) => total + line[key], 0);
  const directCost = sum("baseCost");
  const overhead = sum("overhead");
  const markup = sum("markup");
  const taxableSubtotal = lines.reduce((total, line) => total + (line.taxable ? line.sellingBeforeTax : 0), 0);
  const tax = sum("tax");
  const sellingBeforeTax = sum("sellingBeforeTax");
  const total = sellingBeforeTax + tax;
  const grossProfit = sellingBeforeTax - directCost - overhead;
  const grossMarginPercent = sellingBeforeTax > EPSILON ? grossProfit / sellingBeforeTax * 100 : 0;
  const labourHours = sum("labourHours");

  return {
    currency: input.currency ?? "CAD",
    lines,
    summary: {
      directCost: money(directCost),
      overhead: money(overhead),
      markup: money(markup),
      costBeforeMarkup: money(directCost + overhead),
      sellingBeforeTax: money(sellingBeforeTax),
      taxableSubtotal: money(taxableSubtotal),
      tax: money(tax),
      total: money(total),
      grossProfit: money(grossProfit),
      grossMarginPercent: money(grossMarginPercent),
      labourHours: money(labourHours)
    },
    warnings: [
      "This is a calculation from user-entered quantities and rates, not a verified site measurement.",
      "Confirm tax treatment, labour rates, waste, exclusions and all line items before issuing a customer quote."
    ]
  };
}
