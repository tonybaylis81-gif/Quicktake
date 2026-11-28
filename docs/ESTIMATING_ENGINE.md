# QuickTake Estimating Engine (MVP)

## Purpose
A deterministic, dependency-free calculation module for the first manual-estimating release. It calculates from contractor-entered quantities and rates. It does not measure photographs or invent dimensions.

## Files
- `src/estimate-engine.js`: calculation module.
- `tests/estimate-engine.test.js`: Node.js built-in test suite.

## Line item types
| Type | Calculation |
|---|---|
| Material | Quantity × (1 + waste %) × unit cost |
| Labour | Quantity × hours per unit × hourly rate |
| Equipment, subcontractor, disposal, allowance, other | Quantity × unit cost |

Every line requires a description, non-negative quantity, unit and applicable cost/rate. Material waste defaults to 0%. Labour hours are calculated and reported separately.

## Pricing order
1. Direct line cost.
2. Add overhead percentage.
3. Add markup percentage to cost plus overhead.
4. Add tax to taxable selling amounts only.

Line items can override the job's default overhead, markup and tax percentages. A line can be marked non-taxable. Tax rates and taxability must be confirmed for the applicable jurisdiction and item.

**Markup is not margin.** A $10,000 cost with 20% markup produces $12,000 selling price and $2,000 gross profit before any other omitted expenses. Gross margin is 16.67%.

## Traceability
Each result line retains its ID, description, type, entered quantity, billable quantity, unit, waste, labour hours, source note, cost, overhead, markup, tax and total. The source field can later link a quantity to a room, drawing component, photo, measurement or scope item.

## Run tests
Requires Node.js 18 or newer. From the repository root:

```bash
node --test
```

No packages need to be installed.

## Current limitations
- No graphical estimating screen is connected yet.
- No automatic photo measurement.
- No material catalogue or supplier price feed.
- No jurisdiction-specific tax rules are bundled.
- No PDF quote or customer sending workflow.
- Calculations do not validate construction methods, code compliance or engineering.

## Release gate
Do not call this production-ready until the module is connected to the guided interface, sample jobs are tested against contractor-verified calculations, invalid/missing inputs are handled in the UI, and a contractor can complete and review an estimate without developer help.
