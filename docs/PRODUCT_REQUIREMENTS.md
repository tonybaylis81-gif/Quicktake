# QuickTake Product Requirements

## 1. Product definition
A unified, contractor-first tool for documenting, estimating, quoting, procuring, tracking and reviewing construction work. It must support new construction, renovation, renewal, repair, restoration, maintenance and contractor takeovers.

## 2. Project entry is stage-independent
A user may start at any stage. Project stage is a description of current site condition, not a mandatory linear workflow. Each scope item has a status:
- Existing / retained
- Completed
- In progress
- Proposed / new
- Remove / demolish
- Remaining
- Excluded

A project may contain multiple stages and statuses simultaneously. The system must not assume earlier work was performed by the current contractor or include it in the remaining-work price unless requested.

## 3. Project types
- New construction
- Renovation / alteration
- Renewal / replacement
- Repair / maintenance
- Restoration / insurance repair
- Takeover / completion of another contractor's work
- Inspection / deficiency correction

## 4. Guided project setup
Ask only for information needed for the current task. Use progressive disclosure and plain-language help. Save drafts automatically. Users can skip unknown details and return later, but the system must flag missing information that affects estimate reliability.

## 5. Site and photo capture
- Accept multiple photographs per room, elevation, area or site.
- Attach each image to a named location and viewpoint.
- Allow manual dimensions and notes.
- Support calibration references such as a 24-inch framing square, measuring tape or metre stick.
- For a framing square, verify that both known legs and the right-angle corner are visible before treating it as a scale reference.
- Reference must be coplanar with the measured surface or handled by a validated perspective model.
- A floor reference does not automatically calibrate a wall.
- Track measurement source, confidence, date and who confirmed it.
- Request more photos or manual measurements when uncertain.
- Never silently fabricate dimensions.

## 6. Drawing and component model
Provide an editable, simple working diagram for estimating, not a stamped architectural or engineering drawing. Components include walls, partitions, doors, windows, stairs, cabinets, counters, sinks, toilets, showers, tubs, appliances, outlets, switches, lights and other trade-specific items. Each component can be placed, edited, removed and linked to scope/material quantities.

## 7. Estimate engine
- Material quantities and units
- Cut/waste allowances configurable by material/category
- Labour units, production rates and contractor-specific labour rates
- Equipment, subcontractor and disposal costs
- Supplier pricing and price-date/source
- Overhead and markup, configurable globally and per category/job
- Taxes configurable by jurisdiction and taxable item
- Allowances, exclusions, assumptions and contingencies
- Direct cost, selling price, gross profit and gross margin shown separately
- Editable line items and quantity traceability back to drawing/scope
- Versioned estimates and change orders

Markup and margin must not be confused. Example: 20% markup on $10,000 cost yields $12,000 selling price and $2,000 gross profit before other omitted expenses; gross margin is 16.67%.

## 8. Quote and approval
Create a professional customer-facing quote with scope, quantities where appropriate, inclusions, exclusions, allowances, schedule assumptions, validity and acceptance. Preview before sending. No quote is sent without explicit approval.

## 9. Inventory and purchasing
- Item catalogue, units, SKU/part number and preferred suppliers
- On-hand, allocated, available and incoming quantities
- Multi-location stock where applicable
- Reorder thresholds and stock adjustments with audit trail
- Material requisition linked to a job
- Supplier quote comparison
- Purchase order draft and approval
- Receiving and job allocation
- Actual usage, returns and wastage
- No purchase order or payment submitted without explicit approval

## 10. Job management and actual costing
Track tasks, milestones, labour time, deliveries, receipts, change orders, site notes and progress photos. Compare estimated quantities/costs with actual quantities/costs. Preserve job history for future productivity and pricing analysis.

## 11. Security and data
Production design must include authenticated accounts, tenant separation, role-based permissions, secure file storage, backups, audit history, privacy controls and a documented data export/deletion process. Do not store secrets in the repository.

## 12. Safety and professional boundaries
QuickTake is an estimating and project workflow assistant, not a substitute for a qualified professional, engineered design, permit, inspection or code approval. Flag work requiring professional review, including structural sizing/load paths, foundations/soil assumptions, electrical design, plumbing design, fire separations and regulated building systems.

## 13. Non-functional requirements
- Mobile-first, accessible and usable on desktop.
- Clear status, progress and error messages.
- Save/resume.
- Fast operation on ordinary devices and variable site connectivity.
- Units configurable (imperial/metric).
- Explainable calculations and auditability.
- No false claims of measurement certainty or integration availability.
