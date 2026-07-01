// Unit archetype registry — the single entry point the drawing calls to render
// any slot. Each archetype is width/height-scalable and reproduces its CAD
// construction. renderUnit(slot, box, ctx) picks the archetype from the slot.

import type { Finish, Slot, Style } from '../../model/types';
import { STYLE_GEOM, drawerCount, DOUBLE_DOOR_ABOVE_MM } from '../../model/styleGeometry';
import { darken, readableOn } from '../helpers';
import { Doors, Drawers, Frame, Leaf, Legs, openingOf, type Box, type LeafStyle } from './parts';
import { DWControls, Fridge, FrontLoader, Oven, Tap } from './appliances';

export type { Box } from './parts';

export interface UnitCtx {
  style: Style;
  finish: Finish;
  /** How far the frame legs drop below the carcass (0 for wall units). */
  legDropMm: number;
  /** Counter surface y (for apron sinks / taps that rise above the box). */
  counterY?: number;
}

function leafStyle(slot: Slot, ctx: UnitCtx): LeafStyle {
  return {
    style: ctx.style,
    colourHex: ctx.finish.colour.hex,
    frontIsOak: !!(ctx.finish.colour.isOak || slot.oakFronts),
    handle: ctx.finish.handle,
    railMm: ctx.finish.railSize,
  };
}

const nDoorsFor = (w: number): 1 | 2 => (w > DOUBLE_DOOR_ABOVE_MM ? 2 : 1);

/** Main entry: render a slot within its carcass box. */
export function renderUnit(slot: Slot, box: Box, ctx: UnitCtx): React.ReactNode {
  const s = leafStyle(slot, ctx);
  const key = (slot.unitKey ?? '').toUpperCase();
  const content = pick(slot, box, ctx, s, key);
  const showLegs = ctx.legDropMm > 0 && slot.type !== 'wall' && slot.type !== 'shelf' && slot.type !== 'endpanel';
  return (
    <g>
      {content}
      {showLegs && <Legs box={box} s={s} legDropMm={ctx.legDropMm} />}
    </g>
  );
}

function pick(slot: Slot, box: Box, ctx: UnitCtx, s: LeafStyle, key: string): React.ReactNode {
  if (slot.type === 'spacer') return null; // invisible wall-row alignment spacer
  // Appliances
  if (slot.applianceType === 'sink') return <ButlerSink box={box} s={s} ctx={ctx} />;
  if (slot.applianceType === 'oven' || key.includes('OVEN')) return <OvenHousing box={box} s={s} finish={ctx.finish} />;
  if (slot.applianceType === 'fridge' || key.includes('FRIDGE')) return <FridgeUnit box={box} s={s} finish={ctx.finish} />;
  if (slot.applianceType === 'dishwasher') return <Dishwasher box={box} s={s} finish={ctx.finish} />;
  if (slot.applianceType === 'wm') return <Laundry box={box} s={s} finish={ctx.finish} label="WM" />;
  if (slot.applianceType === 'td') return <Laundry box={box} s={s} finish={ctx.finish} label="TD" />;

  // Structural
  if (slot.type === 'endpanel') return <EndPanel box={box} s={s} />;
  if (slot.type === 'filler') return <Filler box={box} s={s} />;
  if (slot.type === 'corner') return <Corner box={box} s={s} />;
  if (slot.type === 'wall') return <WallDoor box={box} s={s} glass={slot.glass} />;

  // Named base/tall archetypes
  if (key.includes('CHOPPING')) return <ChoppingTray box={box} s={s} />;
  if (key.includes('BIN') || key.includes('PULL OUT') || key.includes('SPICE')) return <NarrowPullOut box={box} s={s} bin={key.includes('BIN')} />;
  if (key === 'OPEN SHELF') return <OpenShelfUnit box={box} s={s} />;
  if (slot.type === 'tall') return <TallUnit box={box} s={s} />;

  const n = drawerCount(slot.unitKey);
  if (n > 0) return <DrawerUnit box={box} s={s} n={n} />;
  if (key === 'ONE DRAW ONE DOOR') return <DoorOverDrawer box={box} s={s} />;
  return <DoorUnit box={box} s={s} />;
}

// --- archetypes -------------------------------------------------------------

function DoorUnit({ box, s }: { box: Box; s: LeafStyle }) {
  const o = openingOf(box, s.style);
  return <g><Frame box={box} s={s} /><Doors opening={o} s={s} nDoors={nDoorsFor(o.w)} /></g>;
}

function DrawerUnit({ box, s, n }: { box: Box; s: LeafStyle; n: number }) {
  const o = openingOf(box, s.style);
  return <g><Frame box={box} s={s} /><Drawers opening={o} s={s} n={n} /></g>;
}

function DoorOverDrawer({ box, s }: { box: Box; s: LeafStyle }) {
  const o = openingOf(box, s.style);
  const drawerH = o.h * 0.22;
  const gap = STYLE_GEOM[s.style].framed ? STYLE_GEOM[s.style].revealMm : STYLE_GEOM[s.style].gapMm;
  return (
    <g>
      <Frame box={box} s={s} />
      <Leaf box={{ x: o.x, y: o.y, w: o.w, h: drawerH }} s={s} handleSide="center" drawer />
      <Doors opening={{ x: o.x, y: o.y + drawerH + gap, w: o.w, h: o.h - drawerH - gap }} s={s} nDoors={nDoorsFor(o.w)} />
    </g>
  );
}

function TallUnit({ box, s }: { box: Box; s: LeafStyle }) {
  // Tall larder / grocery: continuous full-height doors (single or double).
  const o = openingOf(box, s.style);
  return (
    <g>
      <Frame box={box} s={s} />
      <Doors opening={o} s={s} nDoors={nDoorsFor(o.w)} />
    </g>
  );
}

function Corner({ box, s }: { box: Box; s: LeafStyle }) {
  const o = openingOf(box, s.style);
  return (
    <g>
      <Frame box={box} s={s} />
      <Doors opening={o} s={s} nDoors={1} />
      <line x1={o.x} y1={o.y} x2={o.x + 140} y2={o.y + 140} stroke={darken(s.colourHex, 0.3)} strokeWidth={3} opacity={0.5} />
    </g>
  );
}

function EndPanel({ box, s }: { box: Box; s: LeafStyle }) {
  return <rect x={box.x} y={box.y} width={box.w} height={box.h} fill={s.frontIsOak ? 'url(#hwds-oak)' : s.colourHex} stroke={darken(s.colourHex, 0.25)} strokeWidth={3} />;
}

function Filler({ box, s }: { box: Box; s: LeafStyle }) {
  return (
    <g>
      <rect x={box.x} y={box.y} width={box.w} height={box.h} fill={darken(s.colourHex, 0.08)} stroke={darken(s.colourHex, 0.3)} strokeWidth={3} />
      {box.w > 120 && <text x={box.x + box.w / 2} y={box.y + box.h / 2} textAnchor="middle" fontSize={44} fill={readableOn(s.colourHex)}>filler</text>}
    </g>
  );
}

function NarrowPullOut({ box, s, bin }: { box: Box; s: LeafStyle; bin: boolean }) {
  const o = openingOf(box, s.style);
  return (
    <g>
      <Frame box={box} s={s} />
      <Leaf box={o} s={s} handleSide="center" />
      {bin && <text x={box.x + box.w / 2} y={box.y + box.h - 40} textAnchor="middle" fontSize={44} fill={readableOn(s.colourHex)}>BIN</text>}
    </g>
  );
}

function ChoppingTray({ box, s }: { box: Box; s: LeafStyle }) {
  // Narrow pull-out with stacked chopping boards / trays (horizontal slats).
  const o = openingOf(box, s.style);
  const n = Math.max(4, Math.round(o.h / 90));
  return (
    <g>
      <Frame box={box} s={s} />
      <rect x={o.x} y={o.y} width={o.w} height={o.h} fill={s.frontIsOak ? 'url(#hwds-oak)' : s.colourHex} stroke={darken(s.colourHex, 0.22)} strokeWidth={3} />
      {Array.from({ length: n }, (_, i) => {
        const y = o.y + (o.h * (i + 1)) / (n + 1);
        return <line key={i} x1={o.x + 6} y1={y} x2={o.x + o.w - 6} y2={y} stroke={darken(s.colourHex, 0.28)} strokeWidth={3} />;
      })}
    </g>
  );
}

function OpenShelfUnit({ box, s }: { box: Box; s: LeafStyle }) {
  const o = openingOf(box, s.style);
  const shelves = 2;
  return (
    <g>
      <Frame box={box} s={s} />
      {Array.from({ length: shelves }, (_, i) => {
        const y = o.y + (o.h * (i + 1)) / (shelves + 1);
        return <rect key={i} x={o.x} y={y} width={o.w} height={26} fill={s.frontIsOak ? 'url(#hwds-oak)' : darken(s.colourHex, 0.08)} stroke={darken(s.colourHex, 0.3)} strokeWidth={2} />;
      })}
    </g>
  );
}

function WallDoor({ box, s, glass }: { box: Box; s: LeafStyle; glass?: 'plain' | 'reeded' }) {
  const o = openingOf(box, s.style);
  const nDoors = nDoorsFor(o.w);
  const g = STYLE_GEOM[s.style];
  const stile = g.framed ? g.frameMm : g.gapMm;
  const cellW = (o.w - (nDoors - 1) * stile) / nDoors;
  return (
    <g>
      <Frame box={box} s={s} />
      {Array.from({ length: nDoors }, (_, i) => {
        const cx = o.x + i * (cellW + stile);
        const side = nDoors === 1 ? 'right' : i === 0 ? 'right' : 'left';
        return <Leaf key={i} box={{ x: cx, y: o.y, w: cellW, h: o.h }} s={s} handleSide={side} glass={glass} />;
      })}
    </g>
  );
}

function ButlerSink({ box, s, ctx }: { box: Box; s: LeafStyle; ctx: UnitCtx }) {
  const o = openingOf(box, s.style);
  // Apron front is a shallow ceramic band just below the counter (~230mm), with
  // the cupboard doors filling the rest of the unit below it.
  const apronTop = (ctx.counterY ?? box.y - 20) - 12;
  const apronBot = box.y + 230;
  const fm = STYLE_GEOM[s.style].framed ? STYLE_GEOM[s.style].frameMm : 0;
  const inset = STYLE_GEOM[s.style].framed ? 46 : 22;
  const ax = box.x + inset, aw = box.w - inset * 2, rx = 26;
  return (
    <g>
      <Frame box={box} s={s} />
      <Doors opening={{ x: o.x, y: apronBot + 8, w: o.w, h: box.y + box.h - (apronBot + 8) - fm }} s={s} nDoors={nDoorsFor(o.w)} />
      <Tap x={box.x + box.w / 2} y={apronTop} metal={ctx.finish.tapColour} />
      <path d={`M ${ax} ${apronBot} L ${ax} ${apronTop + rx} Q ${ax} ${apronTop} ${ax + rx} ${apronTop} L ${ax + aw - rx} ${apronTop} Q ${ax + aw} ${apronTop} ${ax + aw} ${apronTop + rx} L ${ax + aw} ${apronBot} Z`} fill="#f4f2ee" stroke="#c3bdb1" strokeWidth={3} />
      <line x1={ax + 12} y1={apronTop + 30} x2={ax + aw - 12} y2={apronTop + 30} stroke="#d8d3c8" strokeWidth={3} />
    </g>
  );
}

function Dishwasher({ box, s, finish }: { box: Box; s: LeafStyle; finish: Finish }) {
  const o = openingOf(box, s.style);
  return (
    <g>
      <Frame box={box} s={s} />
      <Leaf box={o} s={s} handleSide="center" />
      <DWControls box={o} metal={finish.applianceColour} />
    </g>
  );
}

function OvenHousing({ box, s, finish }: { box: Box; s: LeafStyle; finish: Finish }) {
  const o = openingOf(box, s.style);
  const upperH = o.h * 0.26;
  const ovenH = o.h * 0.32;
  const gap = STYLE_GEOM[s.style].framed ? STYLE_GEOM[s.style].revealMm : STYLE_GEOM[s.style].gapMm;
  const lowerY = o.y + upperH + ovenH + gap;
  return (
    <g>
      <Frame box={box} s={s} />
      <Doors opening={{ x: o.x, y: o.y, w: o.w, h: upperH }} s={s} nDoors={nDoorsFor(o.w)} />
      <Oven box={{ x: o.x + 8, y: o.y + upperH + gap, w: o.w - 16, h: ovenH - gap }} metal={finish.applianceColour} />
      <Drawers opening={{ x: o.x, y: lowerY, w: o.w, h: o.y + o.h - lowerY }} s={s} n={2} />
    </g>
  );
}

function FridgeUnit({ box, s, finish }: { box: Box; s: LeafStyle; finish: Finish }) {
  const o = openingOf(box, s.style);
  return (
    <g>
      <Frame box={box} s={s} />
      <Fridge box={o} metal={finish.applianceColour} />
    </g>
  );
}

function Laundry({ box, s, finish, label }: { box: Box; s: LeafStyle; finish: Finish; label: string }) {
  const o = openingOf(box, s.style);
  return (
    <g>
      <Frame box={box} s={s} />
      <FrontLoader box={o} metal={finish.applianceColour} label={label} />
    </g>
  );
}
