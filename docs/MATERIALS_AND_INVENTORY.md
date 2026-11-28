# Product catalogue and material takeoff

## Purpose
QuickTake can hold a contractor-entered product catalogue and calculate a transparent material takeoff from measured room quantities or component counts. It does not yet query supplier websites, connect to Fishbowl, or verify current prices and stock.

## Product record
Each product can record name, category, brand, model, SKU, supplier, purchase unit, unit cost, on-hand stock, allocated stock, reorder point and notes. Rates and stock are manually entered and must be confirmed.

## Material requirement
A requirement links a catalogue product to one takeoff basis:
- Per component: component count × quantity required per component
- Floor area (m²)
- Ceiling area (m²)
- Net wall area (m²)
- Gross wall area (m²)
- Room perimeter (m)

The requirement's unit must match the product's purchase unit. The factor states how many purchase units are required per basis unit. Waste is added explicitly. The same product used in multiple requirements is aggregated into one takeoff line.

## Stock position
Available stock = on-hand stock − allocated stock (never below zero).
Purchase shortage = max(0, required quantity − available stock).
The result flags a purchase requirement or stock at/below the manually entered reorder point. It does not change stock records or create a purchase order.

## Pricing and controls
Material extended cost = takeoff quantity × manually entered unit cost. The result can be reviewed before a contractor chooses to add it to an estimate. QuickTake does not assume a supplier, product specification, tax rate, package size, conversion or current market price. Purchase units must be consistent. Package rounding and supplier-specific pack sizes remain future work.

## Future integrations
Fishbowl and supplier/accounting connections are research targets only. Any integration must preserve SKU identity, unit-of-measure mapping, stock ownership, permissions and audit history.
