# QuickTake

**One tool. Any trade. Any stage. The entire job.**

QuickTake is a contractor-first construction estimating and job workflow platform concept. It is designed to help contractors document an existing site or building, define the work required, produce editable material takeoffs and estimates, and connect those estimates to purchasing, inventory and actual job costs.

## Product promise

The software handles the complicated workflow. The contractor makes the decisions.

QuickTake must be simple enough for a first-time user to complete a guided estimate without technical training.

## Start anywhere

A project can begin at any point in its lifecycle:
- Empty site and site preparation
- Excavation and footings
- Foundations and pony walls
- Floor systems and framing
- Roofing and exterior enclosure
- Plumbing, electrical and HVAC rough-ins
- Insulation, vapour control and drywall
- Interior finishing
- Completion, deficiencies and handover
- Renovation, renewal, repair and restoration
- Mid-project takeover or remaining-work estimate

The system must distinguish existing/completed work, work in progress, proposed work and remaining work. It must prevent double-counting.

## Core workflow

1. Create a project and choose its type and current stage.
2. Capture photographs and record known dimensions.
3. Establish and verify measurement scale.
4. Review the proposed room/site geometry and correct it.
5. Add building components, openings, fixtures and scope items.
6. Apply Information to generate an editable material takeoff.
7. Calculate labour, costs, waste, overhead, markup and applicable tax.
8. Review and approve a professional customer quote.
9. Check inventory, compare supplier pricing and prepare purchase requests.
10. Track actual material usage, labour and job costs against the estimate.

## Measurement integrity

A 24-inch framing square is the preferred field reference where appropriate. Both 24-inch legs and the 90-degree corner must be visible, and the reference must be positioned in the same plane as the surface being measured. A reference on the floor does not automatically calibrate a distant wall.

A photograph alone cannot guarantee accurate dimensions in every scene. Perspective, lens distortion, occlusion and surfaces on different planes must be considered. QuickTake must request another view or a manually confirmed dimension when scale or geometry cannot be verified. It must never invent measurements or present an unverified photo estimate as a confirmed measurement.

The current starter interface accepts photographs and manual dimensions. It does **not** yet contain a computer-vision measurement engine.

## Guided-use standard

- One screen, one task, one clear instruction at a time.
- Plain language, visual examples and contextual instructions.
- Explain what is needed and why.
- Save progress and allow users to resume.
- Make corrections easy; never force a restart for a small mistake.
- Show uncertainty and request confirmation instead of guessing.

## Reference products

Study capabilities and workflows, not copy protected code or branding:
- Joist by EverPro: contractor estimates, invoices and customer workflow.
- Quotara: quote automation and supplier quote comparison; confirm the exact product/vendor before designing a direct integration.
- Fishbowl Inventory: inventory, purchasing, receiving, traceability and job-costing concepts.

QuickTake's differentiator is the connected, stage-independent construction workflow, beginning with the physical site and continuing through estimating and job costing.

## Development principles

- Build in small, testable increments.
- Keep QuickTake independent from PEGASUS and Vast Cash.
- Do not claim photo-based measurement, supplier integrations, accounting integrations or code compliance until implemented and tested.
- Estimates are editable and require contractor review.
- Structural, engineering, electrical, plumbing and code decisions remain subject to qualified professional review.
- No purchase, payment or customer quote is sent without explicit user approval.

## Current status

This repository is the independent QuickTake project. The first commit establishes the product definition and a browser-based guided prototype. The prototype is a workflow demonstration, not a production estimating system and not an AI photo-measurement engine.

## Roadmap

See [PRODUCT_ROADMAP.md](docs/PRODUCT_ROADMAP.md), [PRODUCT_REQUIREMENTS.md](docs/PRODUCT_REQUIREMENTS.md) and [GUIDED_UX_STANDARD.md](docs/GUIDED_UX_STANDARD.md).
