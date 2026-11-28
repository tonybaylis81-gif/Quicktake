# Building components and measurements

QuickTake records building components as explicit, user-entered items. The starter catalogue covers openings, plumbing, cabinetry, appliances, electrical and lighting, surfaces, and structural/framing elements.

## Measurement rules

- Supported units: millimetres, centimetres, metres, inches and feet.
- Room calculations convert dimensions to metres internally.
- Floor and ceiling area are calculated from length × width.
- Gross wall area is room perimeter × height.
- Net wall area deducts only openings that the user explicitly records.
- Component face area is calculated only when both width and height, a unit, and a count are supplied.
- Counts and dimensions must be positive. Missing dimensions remain missing. QuickTake does not invent sizes.
- Every dimension must be checked on site. Photos and a framing square are not yet used for automatic measurement.
- A framing square can support scale calibration only when its known dimensions are visible and it lies in the same plane as the surface being measured. A square on the floor cannot calibrate a distant wall.

## Estimating hand-off

The building model reports geometry and component records. It does not assign prices. A contractor must confirm the quantity, unit, material specification and rate before adding a priced line to the estimating engine. Avoid deducting openings twice when takeoff rules already account for them.
