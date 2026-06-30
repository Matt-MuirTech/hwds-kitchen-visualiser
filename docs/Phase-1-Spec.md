# Kitchen Visualiser — Phase 1 Specification

> Scope document for the first build. Owner: Matt Muir, Holly Wood Design Studio.
> Read alongside `claude.md` (the overall build brief). Where they differ, this doc defines Phase 1.
> Stack: React + TypeScript, SVG, hosted on Render. Date: 2026-06-24.

---

## Phase 1 goal

A client picks a kitchen layout, picks a size (small / medium / large), picks a door style, picks finish options, and gets an SVG drawing of the kitchen plus an indicative "from" price — all in the browser, no showroom visit, no measure.

Phase 1 deliberately uses **fixed size presets, not sliders.** Each layout comes in three set sizes with a known cabinet content, so pricing is a lookup, not a calculation. This proves the whole loop (pick → see drawing → see price → leave details) with the least code. Sliders, cabinet-packing and per-unit editing come in later phases — but the data model is built so they drop in without a rewrite (see `claude.md`).

---

## What the client chooses (the five steps)

1. **Layout** — the shape of their kitchen.
2. **Size** — small / medium / large preset for that layout.
3. **Style** — door style: Classic Shaker, Modern, or Modern Inframe.
4. **Finish options** — colour, handles, oak treatment.
5. **Estimate + details** — see the price, leave contact details.

Style must be chosen **before** finish, because the door style sets the shape the colour/handles/oak are then applied to.

---

## 1. Layouts

Each layout is a preset shape. Phase 1 set (confirm in open decisions):

- Single run (one straight wall)
- Galley (two facing runs)
- L-shape
- U-shape
- Island (shown as its own view, with its own S/M/L)

Each layout has **three size presets**, each a fixed configuration: set wall lengths, a set number of base units, wall units, and a corner/appliance allowance. The client picks the preset closest to their room.

Indicative preset sizing (Matt to set real numbers):

| Size | Rough run length | Typical content |
|---|---|---|
| Small | ~2.4–3.0 m | compact, fewer units |
| Medium | ~3.6–4.2 m | standard family kitchen |
| Large | ~4.8 m+ | larger run, more storage |

The **island** is a separate selectable view, also in S/M/L.

---

## 2. Style (new — choose before finish)

Three door styles. The screen shows an **example unit for each** so the client can see the difference, with a short description and callout arrows pointing at the defining feature.

- **Classic Shaker** — a framed door with a recessed flat centre panel. The signature is the raised frame (stiles and rails) around a sunken panel. Traditional, the most common request.
- **Modern** — a flat slab door. No frame, no panel, smooth front. The cleanest, most contemporary look, usually with a bar handle or handleless.
- **Modern Inframe** — doors set flush *inside* the cabinet face frame rather than overlaying it, with an even reveal gap all around. The most precise and the most expensive to make.

Style is also a **price tier** (range multiplier): Modern is the reference, Shaker and Inframe carry higher multipliers. This reuses the range concept from the Trimble Connect pricing work (Modern 1.0 reference, Inframe higher).

The example units are drawn in SVG (same engine as the kitchen drawing) — see the HTML version of this spec for the rendered examples.

---

## 3. Finish options (apply to the whole kitchen)

- **Colour** — from the Holly Wood paint range. Each colour is a name + hex; the SVG door fills update to match. (Confirm: full range or starter set.)
- **Handles** — the standard types: LIP, KNOB, CUP, PULL, SPACESHIP. Changes the handle drawn on each door and may carry a price difference.
- **Oak treatment** — None (painted only) / Oak accents (selected units, shelving or trim in oak) / Full oak (all visible fronts in oak). The biggest finish price mover — must feed the estimate.

---

## 4. The SVG drawing

Diagrammatic, not photoreal. Confirms the shape matches the client's room and makes the price feel real.

- Renders from the layout + size preset + chosen style.
- Door shapes follow the style (shaker panel / flat slab / inframe with reveal).
- Door fills update live with the chosen colour.
- Handles drawn per the chosen handle type.
- Oak treatment shown by fill/texture on the relevant fronts.
- Matches the Holly Wood elevation style (reference: HWD Sheet Maker).

Generated from the data model, never hand-drawn per size or style.

---

## 5. Pricing (Phase 1 = preset lookup)

```
price = basePrice[layout][size]
        × styleMultiplier   (shaker / modern / inframe)
        × oakMultiplier     (none / accents / full)
        × handleAdjustment
        × colourAdjustment  (likely 1.0)
        + islandPrice[size] (if island selected)
```

Each layout × size has a base price Matt sets. Style and options apply as multipliers/additions. No cabinet packing yet. All prices shown as **"from"** / **"confirmed on measure"** with VAT at 15%. Swaps cleanly for the real cabinet-packing engine + unit prices in Phase 2 — same UI, richer number.

---

## 6. Output + lead capture

After choosing, the client sees the SVG drawing, an indicative price (framed as an estimate confirmed on measure), a summary of their picks (layout, size, style, colour, handles, oak), and a contact form — name, email, phone, area — that captures the design + price as a **lead into HollyWoodApp**.

The goal is a qualified lead with a budget, not a quote to shop around with. Every price line frames the showroom visit as the next step.

---

## Data model note (do not skip)

Even with fixed presets, build on the source-of-truth model from `claude.md`: a kitchen = runs → slots, rendered to SVG + price. A preset is a pre-filled model; style is a property on each unit that changes how it draws and prices. This is what lets Phase 2 add sliders/packer and Phase 3 add unit editing and windows without rebuilding the drawing or pricing UI.

---

## Explicitly NOT in Phase 1 (deferred)

- Sliders / continuous wall lengths → Phase 2
- Cabinet-packing engine + real per-unit prices → Phase 2
- Editing/swapping an individual unit → Phase 3
- Adding windows/doors that reflow the layout → Phase 3
- Rules-based auto-design → Phase 3
- Photoreal rendering → not planned

---

## Assets Matt needs to supply

- The layouts to offer and the real dimensions for each S/M/L preset.
- Base price for each layout × size.
- Style multipliers (shaker / modern / inframe) + oak multipliers + handle price differences.
- Paint colours as name + hex (full range or starter set).
- Handle silhouettes/shapes for the five types (for the SVG).
- Island sizes + prices.

---

## Open decisions (Matt to confirm)

- [ ] Is "3 runs per layout" = the 3 size presets (S/M/L), or 3 different arrangements per layout? (Assumed: the 3 sizes.)
- [ ] Final list of layouts for Phase 1 (single / galley / L / U / island — keep all five?).
- [ ] Plan view, elevation, or both in the SVG.
- [ ] Full paint range in Phase 1 or a starter set.
- [ ] Standalone app or a module inside HollyWoodApp.
- [ ] Exact preset dimensions + base prices, and the style multipliers.
- [ ] Lead form fields + where leads land in HollyWoodApp.
