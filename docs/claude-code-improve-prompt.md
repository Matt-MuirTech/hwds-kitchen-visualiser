# Kitchen Visualiser — Improvement Brief for Claude Code

You already built a working Phase 1 MVP of the Holly Wood Design Studio kitchen visualiser (repo `hwds-kitchen-visualiser`, Vite + React + TypeScript). This brief upgrades it toward how HWDS actually draws and prices kitchens, using a reference doc compiled from 15+ real HWDS drawings.

Read `claude.md` in this project for the architecture. **The one rule that does not change: the kitchen data model is the source of truth; the SVG drawing and the price are views of it. Every change below is an operation on the model, never a hard-coded drawing.** The packer stays a pure, framework-free, unit-tested function: `fill(runLength, constraints, obstacles, lockedSlots) -> Slot[]`.

Do not strip working features to "clean up". Build additively.

---

## What exists now (from screenshots)

Wizard: **Layout → Size → Style → Finish → Design → Estimate**.

- **Layout:** Single run, L-shape.
- **Size:** Small / Medium / Large presets, live preview.
- **Style:** Classic Shaker, Modern Inset, Modern.
- **Finish:** colour swatches, handle type (Lip/handleless, Knob, Cup pull, Bar pull, Spaceship), shaker rail size.
- **Design:** auto-designed SVG elevation, "tap any unit to change it", wall length label, reset-to-auto.
- **Estimate:** SVG + itemised breakdown (cabinetry, style range, handles, worktop, assembly & install, VAT), total incl VAT, lead-capture form.

The bones are good. The gaps are fidelity to real HWDS practice — that's what this brief fixes.

---

## Priority order

1. Encode real HWDS dimensions, widths and upstands into the model + drawing.
2. Snap the packer to real HWDS cabinet widths and trade placement rules.
3. Add **Island** and **Scullery** (real projects: island ~90%, scullery ~70%).
4. Expand Style / Colour / Worktop to the real named option sets.
5. Named elevation zones instead of one generic run.
6. Make "tap a unit to edit" real (per-unit override → packer fills around locked slots).
7. Oak accessories checklist → OAK LISTCHECK block; sinks; hardware.

Ship 1–2 first; they raise every drawing's accuracy immediately.

---

## 1. Real dimensions (encode as model constants, drive the SVG)

| Element | Value |
|---|---|
| Counter height (to surface) | 870 mm base + 20 mm stone top = 890 mm |
| Counter top thickness | 20 mm stone (default) |
| Base unit depth | 560 mm (island base sometimes 450) |
| Kickplate | 100 mm — replace with **bun feet** when style = Shaker + French Cornice |
| Wall unit | 700–760 mm tall, bottom at ~950 mm from floor |
| Wall unit depth | 300–350 mm |
| Tall unit | 2000–2300 mm tall, depth 560–600 mm |
| Standard upstand | 100 mm along all base walls |
| Stove/oven upstand | **760 mm** behind stove/oven — always render this taller upstand |

The current drawing must use these exact numbers so elevations read like a real HWDS sheet (counter line at 890, wall units starting at 950, correct kickplate).

## 2. Cabinet widths (packer must snap to these)

`500, 550, 570, 600, 650, 700, 750, 800, 850, 900, 950, 1000, 1100, 1200` mm. 600 mm is most common — bias toward it. Minimum unit 300 mm; leftover below threshold becomes a filler panel. Corner unit consumes ~900 mm per leg.

## Trade placement rules (feed as `constraints`, deterministic — not AI)

- Sink on an **external wall** (plumbing). DW **immediately left or right of the sink**, never more than one unit away.
- Stove/oven on an interior/central wall, never on the fridge wall; always 760 mm upstand behind it.
- Fridge **at the end of a run** or in a tall panel at a corner — never mid-run.
- No wall units above the fridge or a tall unit (tall unit fills full height).
- Bin integrated: pivot or pull-out in a **600 mm** unit, door labelled **BIN**. Never freestanding.
- Island seating side has a **250–350 mm overhang**; counter stays 870 mm (not bar height).
- Scullery gets its own bin, independent of the kitchen.

---

## 3. Island + Scullery

**Island** — add as a layout option and as an add-on to L/U/single. Islands get **separate front, back and side elevations**:
- Front (seating/kitchen side): drawers, bin, or open shelving.
- Back: plain doors or peg rail.
- Side: shows depth + overhang.
- Island counter top defaults to the main kitchen top but offer a **"different top"** option (solid oak 20 mm is common on islands). This is a signature HWDS feature — make it easy.

Real island sizes for presets (W×D): ~1400×800 (small), ~1500–2000×850–900 (medium), 2500–3150×900–1640 (large).

**Scullery** — a toggle that spawns a **separate elevation set**, copying door style + colour from the main kitchen by default. Typical scullery walls: sink & DW wall (1800–2500), WM + tumble dryer wall (1200–1800), broom cupboard (500–700 tall). No DW in the main kitchen when a scullery exists.

Full layout set to work toward (by real frequency): **L-shape + island (~50%), U-shape + island (~25%), galley/single + island (~10%)**, plus scullery on ~70%.

---

## 4. Real option sets

**Door styles** (expand from 3): Shaker, Shaker + French Cornice (cornice on wall units, bun feet on base), Scandi (flat/minimal reveal), Modern Shaker (wider rail), Shiplap / T&G (grooved face), Inset Shaker (flush), NY Square (mitred flat panel). Each should visibly change the SVG door rendering where feasible (rail width, cornice, inset, grooves).

**Reference geometry — `unit-references/` (REAL units from HWDS CAD, authoritative).** 99 cabinet elevations extracted straight from the studio's DXF drawings, in three door styles: `modern-shaker` (32), `modern-inset` (22), `inframe` (45). Every line is exact — real rail widths, drawer splits, handle positions, kickplate/​leg heights and frame reveals. SVG user units = millimetres; each unit's viewBox is its true size in mm. `units-manifest.json` indexes every unit with `{style, id, file, width_mm, height_mm, category_guess}`; `contact-<style>.png` shows them all on one sheet. **Use these as the visual spec for the parametric renderer** — read the real proportions per style and reproduce them in code so a unit renders correctly at any width/height. They're also a real (width, height, style, category) test set for the packer. See `unit-references/README.md`. A few clusters are drawing leftovers (a plain worktop box, a hatched detail) — ignore any that don't look like a cabinet.

**Colours** (real named palette): Linen, White, Springbok Chest, Blackbeard, Zircon, Sage Grey, Ocean Grotto, Pinotage, Serengthi Sand, Battleship, Custom Green (Tranquil Orchard). Show the name, not just a swatch.

**Worktops** (ordered by real frequency): Teramo Quartz — Arctic White (default), Bianco Riva, Satin Pearl; Caesarstone — Cloudburst Concrete, Rugged Concrete, Coastal Grey, Clearskies; Neolith — Abu Dhabi White; Eezi Quartz — Blanco Pewter; Solid Oak 20 mm. Worktop choice feeds the price (per m²).

**Handles** (keep current): Lip/handleless, Knob, Cup pull, Bar pull, Spaceship. Allow "no handles / cut-out" on scullery.

---

## 5. Named elevation zones

Real HWDS drawings are **named elevation views, one wall face-on** — not a floor plan. Label each run/zone: Sink & DW, Stove / Oven, Fridge / Freezer, Tea & Coffee Station, Island Front / Back / Side, Scullery, Pantry / Grocery. The auto-design should assign zones by the placement rules above and label them on the drawing, so the elevation reads like a real sheet.

## 6. Per-unit editing (make "tap a unit" real)

The Design step already says "tap any unit to change it". Wire it up: tapping a slot lets the user swap its type (e.g. drawers ↔ doors ↔ bin ↔ oak) or pin its width. A pinned slot becomes a `lockedSlot`; the packer re-fills the rest of the run around it. This is exactly what the pure `fill()` signature was designed for — no rewrite, just expose it.

## 7. Oak accessories, sinks, hardware

- **Oak accessories checklist** populating a separate **OAK LISTCHECK** block (mirrors the real drawing): floating shelves, drawer inserts (cutlery/utensil), peg rail, chopping boards, trays, shelf + brackets, island legs (45×45), reeded oak island panels, fruit/veg crates. Each adds to the price and appears in the estimate.
- **Sinks:** Single Butler (default), Double Butler, Franke Maris undermount, Franke Nouveau double inset, Teka undermount, Blanco Supra 500U, Franke CUB.
- **Hardware baseline** (every project, feed the price): Blum soft-close hinges on all doors, Blum soft-close runners on all drawers, pivot or SIGE pull-out bin, spice pull-out next to stove.

---

## Estimate & title-block fidelity

Keep the current itemised breakdown; make lines map to the real cost drivers: cabinetry (from unit prices), door-style range uplift, worktop (per m² × chosen material), handles, oak accessories, appliance allowances, splashback/upstand allowance, assembly & install, VAT (**South Africa 15%**). Frame the total **"from / indicative — confirmed on measure"** (already present — keep it prominent).

Capture the HWDS title-block fields on the estimate/lead so it feeds the drawing format: CLIENT, ADDRESS, CONTACT NO., DESIGNER, REV, STYLE, COLOUR, COUNTER TOPS, UPSTANDS, HANDLES, HINGES, RUNNERS, SINKS, OAK LISTCHECK, HARDWARE & ACCESSORIES, OTHER. Increment REV on save.

---

## Reference material

- **`Kitchen-Elevation-Layouts.md`** (in this pack) — the full real-world spec this brief is distilled from. All dimensions and patterns come from 15+ actual HWDS project PDFs, not industry standards. Copy it into the repo as reference if useful.
- **`unit-references/`** (in this pack) — the real DXF-derived cabinet SVGs + manifest described above.
- **`current-build-screenshots/`** (in this pack) — the current build (6-step wizard through to Estimate), the baseline you're improving.
- Reuse the HollyWoodApp unit pricing engine + the 109 canonical cabinet types / 13 categories (Trimble Connect project) as the real cabinet price source when you swap MVP rate-per-metre for real prices.

## Constraints for this pass

- Data model stays the source of truth; packer stays pure + unit-tested. Add tests for the new width-snapping and placement rules.
- Additive only — don't remove working wizard steps or the current drawing.
- Keep the MVP price calc swappable so real unit prices drop in without UI changes.
- Ship the priority-1 and priority-2 items first (dimensions, widths, rules) — they lift every drawing's accuracy before any new layout is added.
