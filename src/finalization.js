import { calculateEstimate } from "./estimate-engine.js";

export function validateFinalization(input = {}) {
  const problems = [];
  const photos = Number(input.photoCount ?? 0);
  if (!Number.isInteger(photos) || photos < 1) problems.push("at least one saved site photograph");
  if (!String(input.photoScale ?? "").trim()) problems.push("a written scale-reference description");
  if (input.scaleReferenceVisible !== true) problems.push("confirmation that the scale reference is visible in a photograph");
  if (!String(input.ownerApprovalName ?? "").trim()) problems.push("the owner / estimator name");
  if (input.ownerApprovalConfirmed !== true) problems.push("fresh owner authorization");
  if (!String(input.customerName ?? "").trim()) problems.push("customer / client name");
  if (!String(input.siteAddress ?? "").trim()) problems.push("project address");

  const validityDays = Number(input.quoteValidDays ?? 30);
  if (!Number.isInteger(validityDays) || validityDays < 1 || validityDays > 180) {
    problems.push("quote validity between 1 and 180 days");
  }

  let estimate = null;
  if (!Array.isArray(input.estimateItems) || input.estimateItems.length === 0) {
    problems.push("at least one priced estimate line");
  } else {
    try {
      if (input.estimateItems.some(item => !(Number(item.quantity) > 0))) {
        throw new Error("Every estimate line must have a quantity greater than zero.");
      }
      estimate = calculateEstimate({
        items: input.estimateItems,
        settings: input.estimateSettings ?? {},
        currency: "CAD"
      });
    } catch (error) {
      problems.push("a valid estimate (" + error.message + ")");
      estimate = null;
    }
  }

  return { valid: problems.length === 0, problems, estimate, validityDays };
}
