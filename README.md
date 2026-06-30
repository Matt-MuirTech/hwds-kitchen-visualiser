# HWDS Kitchen Visualiser

Client-facing kitchen **estimator + visualiser** for Holly Wood Design Studio. A
client picks a layout, size, door style and finish, sees an SVG elevation drawing
and an indicative "from" price, and leaves their details as a lead — all in the
browser, no showroom visit or measure.

This is **Phase 1**: fixed S/M/L presets (price = lookup), built on a source-of-
truth data model so Phase 2 (sliders + cabinet-packing engine) and Phase 3 (unit
editing, windows) drop in additively. See [`docs/`](docs/) and
[`CLAUDE.md`](CLAUDE.md) for the full brief.

## Stack

Vite + React + TypeScript. Static front-end, no backend (the lead submit is the
only server piece, stubbed in Phase 1). Mounts as a Shadow-DOM widget so it drops
into a Shopify theme without CSS bleed.

## Develop

```bash
npm install
npm run dev      # local dev server (mounts into <div id="hwds-kitchen-visualiser">)
npm test         # unit + render tests (Vitest)
npm run build    # static bundle → dist/
npm run preview  # serve the built bundle
```

After `npm run build`, open `/embed-test.html` from the preview server: it mounts
the built bundle into a **bare host div** inside a hostile-CSS page, proving the
Shopify-embed path and Shadow-DOM isolation.

## Architecture

The **kitchen data model is the source of truth**; the SVG drawing and the price
are both views over it.

```
src/
  model/      types · catalogue (typed JSON) · presets (build Kitchen) · pricing (pure) · packer (Phase-2 stub)
  data/       layouts · rates · styles · colours · handles  (PLACEHOLDER — Matt to replace)
  svg/        DoorFront (shared door engine) · KitchenDrawing (elevation) · StyleExample
  ui/         wizard steps · selection · estimate + lead form
  lead/       submitLead (one interface: stub local, POST in prod)
  config.ts   reads data- attributes from the host div
  main.tsx    Shadow-DOM mount entry
```

## Placeholder data

Everything in [`src/data/`](src/data/) is **placeholder** (prices, dimensions,
colours, multipliers) and marked with a `_comment`. Replace with real figures —
no code changes needed.

## Phase 2 / 3 (model already supports)

- Sliders + `packer.fill()` engine + real unit prices (swap `pricing.ts`, same UI).
- More layouts (galley / U-shape / island) — add to `layouts.json`.
- Per-unit editing, windows/doors reflow — `Obstacle` already in the model.
- Production lead endpoint on Render → swap `submitLead`, no UI change.
