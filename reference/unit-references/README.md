# Unit Reference SVGs — from real HWDS DXF drawings

Real cabinet elevations extracted from Holly Wood Design Studio CAD drawings
(`UNIT DRAWINGS/*.dxf`). **These are the authoritative geometry** for the Kitchen
Visualiser — use them, not approximations. Every line comes straight from the DXF, so
proportions, rail widths, drawer splits, handle positions, legs and frame reveals are exact.

## What's here

Three door styles, one folder of unit SVGs each, plus a contact sheet per style:

- `units/modern-shaker/` — 32 units (Modern Shaker)
- `units/modern-inset/` — 22 units (Modern Inset)
- `units/inframe/` — 45 units (Inframe / Inset — furniture-leg bases, framed doors)
- `contact-<style>.svg` / `.png` — every unit in that style on one sheet, labelled with real W×H.
- `units-manifest.json` — machine-readable index (see below).

## Coordinate system (important)

- **SVG user units = millimetres.** A unit's `viewBox` is its real size in mm (plus 40mm padding).
- Origin top-left, Y increases downward (already flipped from DXF, which is Y-up).
- Geometry is one `<path>`; `stroke` only, no fill. Recolour/​restyle freely.
- The label on each contact-sheet cell (e.g. `600x870`) is the unit's **actual** width × height in mm.

## Manifest

`units-manifest.json` is an array of:

```json
{
  "style": "modern-shaker",
  "id": "modern-shaker-14",
  "file": "units/modern-shaker/modern-shaker-14-700x2100.svg",
  "width_mm": 700,
  "height_mm": 2100,
  "category_guess": "tall unit",
  "line_count": 64
}
```

`category_guess` is a rough bucket from height only (base ~770/870, wall ~700, tall ~2000/2100,
filler/pull-out <300 wide). Treat it as a hint — confirm the real type from the drawing / the
contact sheet, and set the proper type + face (door / drawers / pan-drawers / glass / open) in
the data model.

## How to use in the visualiser

The core rule still holds: **the data model is the source of truth; the drawing is a view.**
So don't drop these files in as fixed assets. Use them two ways:

1. **As the visual spec** for the parametric renderer — read off the real rail widths, kickplate/​leg
   height, drawer proportions, reveal gaps and handle placement for each style, and reproduce them
   in code so a unit renders correctly at *any* width/height.
2. **As a fallback / validation set** — the manifest gives you real (width, height, style, category)
   tuples to test the packer and the renderer against real HWDS units.

A few clusters are drawing leftovers (a plain worktop box, a hatched detail) — ignore any whose
geometry doesn't look like a cabinet; the manifest `line_count` and the contact sheet make them obvious.

## Regenerating

Scripts used: `gen_units.py` (DXF → per-unit SVG + manifest) and `gen_unit_sheets.py`
(manifest → contact sheets). Both live in the session scratch; re-run against the DXFs in
`UNIT DRAWINGS/` if the source drawings change.
