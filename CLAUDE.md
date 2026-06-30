# claude.md — Kitchen Visualiser / Estimator

> Build brief for Claude Code. Hand this to Claude Code when starting the build.
> Owner: Matt Muir, Holly Wood Design Studio. Stack: React + TypeScript, Express, Neon Postgres, Render.

---

## What this is

A client-facing web tool that produces a **close-enough kitchen price estimate without a showroom visit or a site measure**. The client picks a layout, drags sliders to match their own wall lengths, picks a few options (finish, appliances, worktop), and gets an itemised "from" price plus a simple SVG drawing of the kitchen.

It is a **pricing calculator with a drawing attached** — not a photoreal visualiser. The drawing exists to make the number feel real and let the client confirm the shape matches their room. Accuracy of the *price* matters more than beauty of the *picture*.

### Primary goal
Turn website visitors into qualified leads with a believable budget, so the showroom visit becomes "confirm and refine" instead of "start from scratch".

### Explicit non-goal
It does NOT replace the designer. It produces a competent, rules-correct starting layout and an indicative price. The designer perfects it at the showroom. The price is always framed **"from / indicative, confirmed on measure."**

---

## Why SVG (decided)

The tool is parametric: a slider changes a number, the drawing redraws, the price recalculates. SVG redraws from numbers for free, runs in-browser, and fits the existing React/TS stack. There is no asset explosion because each layout is built **once** as a template, not once per size. Pre-rendered raster/photoreal images were rejected — they would require an option for every layout × every size, which is the problem we are avoiding.

---

## Core architecture principle (do not deviate)

**The kitchen data model is the source of truth. The SVG drawing and the price are both just views rendered from that model.**

Do NOT make the SVG the source of truth. Everything — current features and all future ones — is an operation on the data model. Get this right and future features are additive, not rewrites.

### The model (conceptual)
- A **kitchen** = a set of **runs** (wall segments).
- A **run** = an ordered list of **slots** + a length budget + constraints + obstacles.
- A **slot** = one unit (base/wall/tall/corner/filler/appliance), with a width and type.
- An **obstacle** = a window or door placed at a position along a wall, with a width.

### The packer (the one engine that powers everything)
A single **pure function**:

```
fill(runLength, constraints, obstacles, lockedSlots) -> Slot[]
```

This same function powers:
- the slider today (re-fill a run when its length changes),
- auto-design later (run it across every run with no locked slots),
- per-unit editing later (user pins/overrides a slot; packer fills around locked slots),
- windows/doors later (obstacles are just constraints fed into the same function).

Keep it standalone and unit-tested. It must not know about React or SVG.

---

## Pricing

Estimate by cabinet run — the way the trade actually estimates.

```
price = Σ(cabinet prices) + worktop (per m or m²) + handles
        + splashback allowance + appliance allowances + assembly/install
```

Reuse the **HollyWoodApp unit pricing engine** (see Trimble Connect project) as the cabinet price source. Cabinet sizing reuses the **109 canonical cabinet types / 13 categories** already deduplicated in the Trimble Connect work.

### Phasing the price calc (same UI both phases)
1. **MVP:** rate-per-linear-metre. Fast to ship, proves the slider→price loop.
2. **V2:** swap in the cabinet-packing engine + real unit prices once pricing data is ready. UI unchanged — only the calculation behind it upgrades.

Show the client the cabinet/line breakdown so the number feels honest.

---

## Build phasing

**Phase 1 — MVP**
- 1–2 layout templates (start: L-shape, then single run).
- Sliders for wall lengths → SVG redraws live.
- Rate-per-metre price, live.
- A few key options: worktop choice, wall-units yes/no, appliance toggles (oven, hob, fridge, dishwasher, sink).
- "From / confirmed on measure" disclaimer + lead capture (name/contact → into HollyWoodApp).

**Phase 2**
- All 5 layouts: single run, galley, L-shape, U-shape, L-shape + island.
- Cabinet-packing engine + real unit prices.
- Cabinet line-item breakdown shown to client.

**Phase 3 (future — model already supports it)**
- Edit/override an individual unit in a run.
- Add a window or door; layout adapts around it.
- Rules-based auto-design across the whole kitchen.

---

## Rules to encode (trade rules, deterministic — not AI)

- Standard cabinet widths (e.g. 300/400/450/500/600/800/1000mm).
- Corner unit consumes ~900mm per leg.
- Minimum cabinet width 300mm; leftover below threshold becomes a filler panel.
- Appliances are fixed widths (oven/dishwasher 600, fridge per type).
- No wall units above a window; base run + worktop flow underneath.
- No cabinets across a doorway.
- Sink near plumbing; hob clearances (nicety, lower priority).
- Work triangle (nicety, lowest priority).

These belong in `constraints` fed to the packer, not hard-coded in the drawing.

---

## Honest flags / risks

- Auto-packing can't see a chimney breast, mid-wall window, or odd return — keep the price an **estimate**, never a quote.
- Corners and appliances are where auto-estimates drift most — get those right first.
- The tool should generate leads, not hand clients a number to shop around with. Frame everything as the start of a conversation.
- Screen colours/finishes may vary disclaimer if finish swatches are shown.

---

## What already exists (reuse, don't rebuild)

- React + TS + Express + Neon + Render stack (HollyWoodApp).
- Unit pricing engine (in progress — Trimble Connect project): `Outputs/Trimble Connect/pricing-config.json`, `claude-code-pricing-prompt.md`.
- 109 canonical cabinet types / 13 categories (Trimble Connect).
- Cabinet standard sizes, handle types (LIP/KNOB/CUP/PULL/SPACESHIP), paint range, oak + Teramo Quartz materials.
- SketchUp elevation aesthetic (HWD Sheet Maker) — reference for the SVG drawing style.

## To be created

- The configurator module (React/TS) — standalone or inside HollyWoodApp.
- The data model + packer (pure TS function, unit-tested).
- Layout templates (SVG, parametric).
- Catalogue/pricing data (JSON): layouts, options, rates, then real unit prices.
- Lead-capture hook into HollyWoodApp.

---

## Tech notes for the build

- Packer = pure, framework-free, fully unit-tested. SVG + price render from its output.
- Layout template = data (wall segments + constraints), not hand-drawn SVG.
- SVG generated from the model; show plan view and/or elevation.
- Keep MVP calc swappable so the pricing engine drops in without UI changes.
- VAT: South Africa 15%. Display prices accordingly.

---

## Open decisions (Matt to fill in)

- [ ] Which layout to build first (default assumed: L-shape).
- [ ] MVP price: confirm rate-per-metre figure(s) to use as placeholder.
- [ ] Standalone app vs module inside HollyWoodApp.
- [ ] Plan view, elevation, or both in the SVG.
- [ ] What lead data to capture and where it lands.
- [ ] Which options appear in MVP (finishes? or price-only first?).
