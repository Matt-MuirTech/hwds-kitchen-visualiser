# Kitchen Visualiser — Technical Setup & Shopify Integration

> Build/architecture brief for Claude Code. Read with `claude.md` (overall brief) and `Phase-1-Spec.md` (what to build).
> Owner: Matt Muir, Holly Wood Design Studio. Date: 2026-06-24.

---

## The one fact that shapes everything

Shopify is a hosted platform — you cannot run a Node/Express backend on it. You don't need to. The Phase 1 visualiser is **entirely client-side**: SVG drawing + preset JSON + a price lookup. No server maths. This stays true into Phase 2, because the cabinet-packing engine is a pure function that also runs in the browser.

The only things that ever need a server:
- The **lead submission** endpoint (stores the lead, pushes it into HollyWoodApp).
- Later, **live price data** if prices are fetched rather than baked in.

So the app is a static front-end bundle that embeds into Shopify, plus one small backend endpoint for leads.

---

## Repo

Make a **new private GitHub repo**: `hwds-kitchen-visualiser` (account: **Matt-MuirTech**).

Why separate from HollyWoodApp:
- It's a standalone app with its own deploy and lifecycle.
- Clean version history; Claude Code works in its own codebase.
- One-click Render deploy from the repo.
- Pricing rates and logic stay private.

Standard `.gitignore` for Node (node_modules, dist, .env). Never commit `.env` or real price files if they're sensitive — keep rates in a git-ignored data file or environment-driven config if needed.

---

## Local stack

**Vite + React + TypeScript.** Matches the existing stack, instant hot reload, builds to a static bundle that drops into either Shopify embed option.

```
npm create vite@latest hwds-kitchen-visualiser -- --template react-ts
cd hwds-kitchen-visualiser
npm install
npm run dev      # local dev server with hot reload
npm run build    # static bundle into /dist
npm run preview  # serve the built bundle to test it
```

The whole Phase 1 experience — layout, size, style, finish, drawing, price — runs locally with **no backend**. Test and revise everything offline.

---

## Project structure (suggested)

```
src/
  main.tsx               # mount entry — finds the host div, renders into Shadow DOM
  App.tsx                # top-level wizard (layout → size → style → finish → estimate)
  model/
    types.ts             # Kitchen, Run, Slot, Obstacle, Style, Finish types
    presets.ts           # layout × size preset definitions (the pre-filled models)
    pricing.ts           # pure price functions (lookup now, packer later)
    packer.ts            # STUB for Phase 1; pure fill() function in Phase 2
  data/
    layouts.json         # layouts + sizes + cabinet content
    styles.json          # shaker / modern / inframe + multipliers
    colours.json         # paint range: name + hex
    handles.json         # handle types + price adjustments
    rates.json           # base prices, oak/handle multipliers   (git-ignore if sensitive)
  svg/
    KitchenDrawing.tsx   # renders the kitchen from the model
    StyleExample.tsx     # the three example-unit illustrations
  ui/                    # pickers, swatches, summary, lead form
  lead/
    submitLead.ts        # ONE interface: stub locally, real endpoint in prod
  config.ts              # reads config from the host (data- attributes / window object)
```

Keep **data as JSON** and **pricing as pure functions** so the price logic is unit-testable with no UI. This is also what lets Phase 2 swap the lookup for the packer without touching the screens.

---

## The four things that make Shopify a drop-in (do these from day one)

### 1. Build it as a mountable widget
One entry point that renders into a host element:

```html
<div id="hwds-kitchen-visualiser"></div>
```

`main.tsx` finds that div and mounts. The **same bundle** then works in an iframe page or inline in a Shopify theme section — no second build.

### 2. Isolate the styles with Shadow DOM
This is the thing that bites people embedding into Shopify: the theme's CSS leaks into your widget and yours leaks out. Render the whole app inside a **Shadow root** attached to the host div, and inject the app's CSS into that shadow root. Theme CSS can't reach in; your CSS can't escape. One-time setup in the mount code.

```ts
const host = document.getElementById('hwds-kitchen-visualiser')!;
const shadow = host.attachShadow({ mode: 'open' });
// inject built CSS into `shadow`, then createRoot(shadow).render(<App/>)
```

(Configure Vite so the built CSS is available as a string to inject into the shadow root rather than a global <link>.)

### 3. Externalise config — never hard-code environment
Host page sets config via `data-` attributes on the mount div; `config.ts` reads them:

```html
<div id="hwds-kitchen-visualiser"
     data-api="https://hwds-api.onrender.com/leads"
     data-currency="ZAR"
     data-assets="https://.../assets/"></div>
```

Then Shopify passes settings through Liquid without a rebuild. Keep the price/layout JSON separate from code so rates can change without redeploying the bundle.

### 4. Keep the lead submit behind one interface
`submitLead(spec)` is the only thing that changes between environments:
- Local: `console.log` / write to local state.
- Production: `POST` to the Render endpoint, which stores it and forwards to HollyWoodApp.

Nothing else in the app knows or cares where leads go.

---

## Deploy path (when ready)

1. Push the repo to GitHub (private).
2. On Render, create a **Static Site** from the repo: build `npm run build`, publish `dist`. You get a URL.
3. Stand up the small **lead endpoint** (a tiny Express service on Render, or an endpoint added to the existing HollyWoodApp API) that receives the lead POST and stores/forwards it.
4. Embed in Shopify — pick one:
   - **iframe (simplest):** add a Shopify custom section with an `<iframe src="<render-url>">`. Fully isolated; redeploy without touching the store. Handle iframe height (post a height message or set a sensible min-height).
   - **inline (seamless):** upload the built JS/CSS to the theme assets, add a custom section that drops the `<div id="hwds-kitchen-visualiser">` + `<script src="{{ 'kitchen-visualiser.js' | asset_url }}">`. Shadow DOM keeps it isolated.

Recommended: ship the **iframe** version first (least friction), move to inline later if you want it to feel more native. Same codebase either way.

---

## Phasing note for the backend

- **Phase 1:** no backend except the lead endpoint. Everything client-side.
- **Phase 2:** cabinet-packer + real unit prices — still client-side (packer is a pure function); prices can be fetched as JSON from HollyWoodApp or baked in.
- The lead endpoint is the only server piece you need to build now.

---

## What Claude Code should do first

1. Scaffold the Vite + React + TS repo with the structure above.
2. Implement the mount-into-Shadow-DOM entry point and the config reader.
3. Build the model types + presets + pure pricing (lookup) with unit tests.
4. Build the wizard UI and the SVG drawing + style examples.
5. Stub `submitLead`.
6. Confirm `npm run build` produces a single embeddable bundle that mounts into a bare `<div id="hwds-kitchen-visualiser">` in a plain HTML test page (proves the Shopify-embed path before Shopify is involved).
