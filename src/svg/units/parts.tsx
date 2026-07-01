// Shared building blocks for the parametric unit archetypes. Every unit is drawn
// from these so a style looks identical everywhere and scales to ANY width/height
// without distorting stiles, rails, panels or knobs. Geometry comes from the
// CAD-measured STYLE_GEOM. Coordinates are millimetres.

import type { HandleType, MetalFinish, Style } from '../../model/types';
import { STYLE_GEOM } from '../../model/styleGeometry';
import { darken, lighten } from '../helpers';
import { OAK_FILL } from '../Defs';

export interface Box { x: number; y: number; w: number; h: number }

const OAK_BORDER = '#7a5326';
const KNOB_METAL = '#7c7f86';
const KNOB_METAL_DARK = '#4f5258';

/** Metal palette for appliances / tapware. */
export const METAL: Record<MetalFinish, { body: string; edge: string; detail: string; glass: string }> = {
  black: { body: '#2a2a2c', edge: '#111214', detail: '#54565a', glass: '#3a3b40' },
  silver: { body: '#c6ccd1', edge: '#8b9197', detail: '#71787e', glass: '#dfe3e6' },
  grey: { body: '#9aa0a6', edge: '#6f757b', detail: '#565b60', glass: '#b7bcc0' },
};

export interface LeafStyle {
  style: Style;
  colourHex: string;
  frontIsOak: boolean;
  handle: HandleType;
  railMm: number;
}

export function doorFillOf(s: LeafStyle): string {
  return s.frontIsOak ? OAK_FILL : s.colourHex;
}
export function borderOf(s: LeafStyle): string {
  return s.frontIsOak ? OAK_BORDER : darken(s.colourHex, 0.22);
}

/** The opening (area inside the face frame) for a framed style; full box otherwise. */
export function openingOf(box: Box, style: Style): Box {
  const g = STYLE_GEOM[style];
  const fm = g.framed ? g.frameMm : 0;
  return { x: box.x + fm, y: box.y + fm, w: box.w - fm * 2, h: box.h - fm * 2 };
}

/** Face frame (framed styles) or a plain carcass border (overlay). Renders the
 *  frame + the shadowed opening behind the fronts. */
export function Frame({ box, s }: { box: Box; s: LeafStyle }) {
  const g = STYLE_GEOM[s.style];
  const fill = doorFillOf(s);
  const border = borderOf(s);
  const shadow = darken(s.colourHex, 0.5);
  if (g.framed) {
    const o = openingOf(box, s.style);
    return (
      <g>
        <rect x={box.x} y={box.y} width={box.w} height={box.h} fill={fill} stroke={border} strokeWidth={4} />
        <rect x={o.x} y={o.y} width={o.w} height={o.h} fill={shadow} />
      </g>
    );
  }
  return <rect x={box.x} y={box.y} width={box.w} height={box.h} fill={shadow} stroke={border} strokeWidth={3} />;
}

/** Furniture legs: the two side stiles continue below the carcass (Classic
 *  Shaker). legDropMm 0 = no legs. */
export function Legs({ box, s, legDropMm }: { box: Box; s: LeafStyle; legDropMm: number }) {
  const g = STYLE_GEOM[s.style];
  if (legDropMm <= 0 || !g.framed) return null;
  const legW = Math.max(g.frameMm, 34);
  const fill = doorFillOf(s);
  const border = borderOf(s);
  return (
    <g>
      <rect x={box.x} y={box.y + box.h} width={legW} height={legDropMm} fill={fill} stroke={border} strokeWidth={3} />
      <rect x={box.x + box.w - legW} y={box.y + box.h} width={legW} height={legDropMm} fill={fill} stroke={border} strokeWidth={3} />
    </g>
  );
}

/** One door/drawer/glass leaf: inset-or-overlay front + shaker panel + handle. */
export function Leaf({ box, s, handleSide, drawer = false, glass }: { box: Box; s: LeafStyle; handleSide: 'left' | 'right' | 'center'; drawer?: boolean; glass?: 'plain' | 'reeded' }) {
  const g = STYLE_GEOM[s.style];
  const r = g.framed ? g.revealMm : 0;
  const dx = box.x + r, dy = box.y + r, dw = box.w - r * 2, dh = box.h - r * 2;
  const fill = doorFillOf(s);
  const border = borderOf(s);
  const railMm = glass ? Math.max(s.railMm, 40) : s.railMm; // glass ⇒ chunkier rail
  const rail = Math.min(railMm, dw * 0.32, dh * 0.4);
  const showPanel = dh > 90 && rail >= 6;
  const panelFill = s.frontIsOak ? fill : darken(s.colourHex, 0.05);
  const panelStroke = s.frontIsOak ? OAK_BORDER : darken(s.colourHex, 0.28);

  return (
    <g>
      <rect x={dx} y={dy} width={dw} height={dh} fill={fill} stroke={border} strokeWidth={3} />
      {!g.framed && !s.frontIsOak && <line x1={dx + 5} y1={dy + 6} x2={dx + dw - 5} y2={dy + 6} stroke={lighten(s.colourHex, 0.25)} strokeWidth={2} opacity={0.5} />}
      {showPanel && glass && <GlassPanel x={dx + rail} y={dy + rail} w={dw - rail * 2} h={dh - rail * 2} kind={glass} />}
      {showPanel && !glass && <rect x={dx + rail} y={dy + rail} width={dw - rail * 2} height={dh - rail * 2} fill={panelFill} stroke={panelStroke} strokeWidth={2} />}
      {s.handle !== 'LIP'
        ? drawHandle(s.handle, handlePoint(s.style, dx, dy, dw, dh, handleSide, drawer), drawer)
        : <rect x={dx + 6} y={dy + 4} width={dw - 12} height={12} rx={4} fill={darken('#888888', 0.2)} opacity={0.5} />}
    </g>
  );
}

/** Plain or reeded glass panel (light translucent). */
function GlassPanel({ x, y, w, h, kind }: { x: number; y: number; w: number; h: number; kind: 'plain' | 'reeded' }) {
  const flutes = Math.max(4, Math.round(w / 45));
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#dfe7ea" stroke="#b9c3c6" strokeWidth={2} opacity={0.9} />
      {kind === 'reeded'
        ? Array.from({ length: flutes - 1 }, (_, i) => {
            const lx = x + (w * (i + 1)) / flutes;
            return <line key={i} x1={lx} y1={y + 3} x2={lx} y2={y + h - 3} stroke="#ffffff" strokeWidth={2} opacity={0.7} />;
          })
        : <line x1={x + w * 0.18} y1={y + h * 0.1} x2={x + w * 0.5} y2={y + h * 0.6} stroke="#ffffff" strokeWidth={4} opacity={0.5} />}
    </g>
  );
}

function handlePoint(style: Style, dx: number, dy: number, dw: number, dh: number, side: 'left' | 'right' | 'center', drawer: boolean): { cx: number; cy: number } {
  const g = STYLE_GEOM[style];
  // Drawers: knob centred. Doors: near the top edge, on the inner (opening) side.
  if (drawer || side === 'center') return { cx: dx + dw / 2, cy: dy + Math.min(g.knobFromTopMm, dh / 2) };
  const cx = side === 'right' ? dx + dw - g.knobInsetMm : dx + g.knobInsetMm;
  return { cx, cy: dy + Math.min(g.knobFromTopMm, 80) };
}

function drawHandle(handle: HandleType, p: { cx: number; cy: number }, drawer: boolean) {
  const { cx, cy } = p;
  switch (handle) {
    case 'KNOB':
      return <circle cx={cx} cy={cy} r={15} fill={KNOB_METAL} stroke={KNOB_METAL_DARK} strokeWidth={2} />;
    case 'CUP':
      return <path d={`M ${cx - 42} ${cy} a 42 26 0 0 0 84 0`} fill={KNOB_METAL} stroke={KNOB_METAL_DARK} strokeWidth={2} />;
    case 'PULL':
      return drawer
        ? <rect x={cx - 80} y={cy - 8} width={160} height={16} rx={8} fill={KNOB_METAL} stroke={KNOB_METAL_DARK} strokeWidth={2} />
        : <rect x={cx - 8} y={cy} width={16} height={150} rx={8} fill={KNOB_METAL} stroke={KNOB_METAL_DARK} strokeWidth={2} />;
    case 'SPACESHIP':
      return (
        <g>
          <rect x={cx - 60} y={cy - 12} width={120} height={24} rx={12} fill={KNOB_METAL} stroke={KNOB_METAL_DARK} strokeWidth={2} />
          <circle cx={cx} cy={cy} r={7} fill={KNOB_METAL_DARK} />
        </g>
      );
    default:
      return null;
  }
}

/** Row of doors (1 or 2) filling an opening. */
export function Doors({ opening, s, nDoors }: { opening: Box; s: LeafStyle; nDoors: 1 | 2 }) {
  const g = STYLE_GEOM[s.style];
  const stile = g.framed ? g.frameMm : g.gapMm;
  const cellW = (opening.w - (nDoors - 1) * stile) / nDoors;
  return (
    <g>
      {Array.from({ length: nDoors }, (_, i) => {
        const cx = opening.x + i * (cellW + stile);
        const side = nDoors === 1 ? 'right' : i === 0 ? 'right' : 'left';
        return <Leaf key={i} box={{ x: cx, y: opening.y, w: cellW, h: opening.h }} s={s} handleSide={side} />;
      })}
    </g>
  );
}

/** Graduated drawer stack (top drawer smallest for 3+). */
export function Drawers({ opening, s, n, glassNever = true }: { opening: Box; s: LeafStyle; n: number; glassNever?: boolean }) {
  void glassNever;
  const g = STYLE_GEOM[s.style];
  const gap = g.framed ? g.revealMm : g.gapMm;
  // weights: top drawer smaller when 3+
  const weights = n >= 3 ? [0.7, ...Array(n - 1).fill(1)] : Array(n).fill(1);
  const wsum = weights.reduce((a, b) => a + b, 0);
  const usable = opening.h - gap * (n - 1);
  let y = opening.y;
  const bands: Box[] = weights.map((w) => {
    const bh = (usable * w) / wsum;
    const b = { x: opening.x, y, w: opening.w, h: bh };
    y += bh + gap;
    return b;
  });
  return <g>{bands.map((b, i) => <Leaf key={i} box={b} s={s} handleSide="center" drawer />)}</g>;
}
