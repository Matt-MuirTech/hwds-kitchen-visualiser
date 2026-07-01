// DoorFront — renders ONE cabinet face (door / double door / drawers) in
// elevation, reproducing each style's REAL construction (measured from the HWDS
// CAD units in reference/unit-references/):
//   • Classic Shaker (inframe): 32mm face frame, inset doors, knobs top-inner.
//   • Modern Inset: 16mm face frame, inset doors.
//   • Modern (modern-shaker): overlay doors, thin gap, no face frame.
// Shared by the kitchen drawing and the style examples. Coordinates in mm.

import type { HandleType, Style } from '../model/types';
import { STYLE_GEOM, DOUBLE_DOOR_ABOVE_MM, drawerCount } from '../model/styleGeometry';
import { darken, lighten } from './helpers';
import { OAK_FILL } from './Defs';

interface DoorFrontProps {
  x: number;
  y: number;
  width: number;
  height: number;
  style: Style;
  colourHex: string;
  handle: HandleType;
  /** Shaker rail (panel) width in mm — the user's whole-kitchen rail choice. */
  railMm: number;
  frontIsOak?: boolean;
  /** Catalogue key — decides door vs drawers and drawer count. */
  unitKey?: string;
  /** Force a specific number of drawer fronts (e.g. sink base = 1). */
  forceDrawers?: number;
  /** Framed-legs styles (Classic Shaker): side stiles extend this far below the
   *  carcass as furniture legs, open between them. 0 = no legs (kickplate). */
  legDropMm?: number;
}

const METAL = '#7c7f86';
const METAL_DARK = '#4f5258';
const OAK_BORDER = '#7a5326';

export function DoorFront({ x, y, width: w, height: h, style, colourHex, handle, railMm, frontIsOak = false, unitKey, forceDrawers, legDropMm = 0 }: DoorFrontProps) {
  const g = STYLE_GEOM[style];
  const doorFill = frontIsOak ? OAK_FILL : colourHex;
  const border = frontIsOak ? OAK_BORDER : darken(colourHex, 0.22);
  const carcassShadow = darken(colourHex, 0.5);
  // Furniture legs (Classic Shaker): the two side stiles continue below the
  // carcass as legs, open between them.
  const legW = Math.max(g.frameMm, 34);

  // Opening = the area the doors/drawers sit in (inside the face frame).
  const fm = g.framed ? g.frameMm : 0;
  const ox = x + fm;
  const oy = y + fm;
  const ow = w - fm * 2;
  const oh = h - fm * 2;

  const drawers = forceDrawers ?? drawerCount(unitKey);
  const ctx = { style, g, doorFill, colourHex, border, carcassShadow, handle, railMm, frontIsOak };

  return (
    <g>
      {/* Face frame (framed styles) or a plain outer border (overlay). */}
      {g.framed ? (
        <>
          <rect x={x} y={y} width={w} height={h} fill={doorFill} stroke={border} strokeWidth={4} />
          <rect x={ox} y={oy} width={ow} height={oh} fill={carcassShadow} />
        </>
      ) : (
        <rect x={x} y={y} width={w} height={h} fill={carcassShadow} stroke={border} strokeWidth={3} />
      )}

      {drawers > 0
        ? renderDrawers(ctx, ox, oy, ow, oh, drawers)
        : renderDoors(ctx, ox, oy, ow, oh)}

      {/* Furniture legs — the side stiles continue below the carcass. */}
      {legDropMm > 0 && g.framed && (
        <>
          <rect x={x} y={y + h} width={legW} height={legDropMm} fill={doorFill} stroke={border} strokeWidth={3} />
          <rect x={x + w - legW} y={y + h} width={legW} height={legDropMm} fill={doorFill} stroke={border} strokeWidth={3} />
        </>
      )}
    </g>
  );
}

interface Ctx {
  style: Style;
  g: (typeof STYLE_GEOM)[Style];
  doorFill: string;
  colourHex: string;
  border: string;
  carcassShadow: string;
  handle: HandleType;
  railMm: number;
  frontIsOak: boolean;
}

function renderDoors(ctx: Ctx, ox: number, oy: number, ow: number, oh: number) {
  const nDoors = ow > DOUBLE_DOOR_ABOVE_MM ? 2 : 1;
  const { g } = ctx;
  const stile = g.framed ? g.frameMm : g.gapMm; // gap/mullion between two doors
  const cellW = (ow - (nDoors - 1) * stile) / nDoors;

  const leaves = [];
  for (let i = 0; i < nDoors; i++) {
    const cx = ox + i * (cellW + stile);
    const handleSide = nDoors === 1 ? 'right' : i === 0 ? 'right' : 'left';
    leaves.push(<Leaf key={i} ctx={ctx} x={cx} y={oy} w={cellW} h={oh} handleSide={handleSide} />);
  }
  return <g>{leaves}</g>;
}

function renderDrawers(ctx: Ctx, ox: number, oy: number, ow: number, oh: number, n: number) {
  const { g } = ctx;
  const gap = g.framed ? g.revealMm : g.gapMm;
  const bandH = (oh - (n - 1) * gap) / n;
  const bands = [];
  for (let i = 0; i < n; i++) {
    const by = oy + i * (bandH + gap);
    bands.push(<Leaf key={i} ctx={ctx} x={ox} y={by} w={ow} h={bandH} handleSide="center" drawer />);
  }
  return <g>{bands}</g>;
}

/** A single door/drawer leaf: inset-or-overlay front + shaker panel + handle. */
function Leaf({ ctx, x, y, w, h, handleSide, drawer = false }: { ctx: Ctx; x: number; y: number; w: number; h: number; handleSide: 'left' | 'right' | 'center'; drawer?: boolean }) {
  const { g, doorFill, colourHex, border, handle, railMm, frontIsOak } = ctx;
  // Inset styles set the door in with a reveal; overlay fills the cell.
  const r = g.framed ? g.revealMm : 0;
  const dx = x + r, dy = y + r, dw = w - r * 2, dh = h - r * 2;

  // Shaker panel inside the leaf (skip for very short drawer fronts).
  const rail = Math.min(railMm, dw * 0.32, dh * 0.4);
  const showPanel = dh > 90 && rail >= 6;
  const panelFill = frontIsOak ? doorFill : darken(colourHex, 0.05);
  const panelStroke = frontIsOak ? OAK_BORDER : darken(colourHex, 0.28);

  return (
    <g>
      <rect x={dx} y={dy} width={dw} height={dh} fill={doorFill} stroke={border} strokeWidth={3} />
      {!g.framed && !frontIsOak && <line x1={dx + 5} y1={dy + 6} x2={dx + dw - 5} y2={dy + 6} stroke={lighten(colourHex, 0.25)} strokeWidth={2} opacity={0.5} />}
      {showPanel && (
        <rect x={dx + rail} y={dy + rail} width={dw - rail * 2} height={dh - rail * 2} fill={panelFill} stroke={panelStroke} strokeWidth={2} />
      )}
      {handle !== 'LIP'
        ? drawKnob(handle, handlePoint(g, dx, dy, dw, dh, handleSide, drawer), drawer)
        : <rect x={dx + 6} y={dy + 4} width={dw - 12} height={12} rx={4} fill={darken('#888888', 0.2)} opacity={0.5} />}
    </g>
  );
}

function handlePoint(g: (typeof STYLE_GEOM)[Style], dx: number, dy: number, dw: number, dh: number, side: 'left' | 'right' | 'center', drawer: boolean): { cx: number; cy: number } {
  if (drawer || side === 'center') return { cx: dx + dw / 2, cy: dy + Math.min(g.knobFromTopMm, dh / 2) };
  const cx = side === 'right' ? dx + dw - g.knobInsetMm : dx + g.knobInsetMm;
  return { cx, cy: dy + g.knobFromTopMm };
}

function drawKnob(handle: HandleType, p: { cx: number; cy: number }, drawer: boolean) {
  const { cx, cy } = p;
  switch (handle) {
    case 'KNOB':
      return <circle cx={cx} cy={cy} r={15} fill={METAL} stroke={METAL_DARK} strokeWidth={2} />;
    case 'CUP':
      return <path d={`M ${cx - 42} ${cy} a 42 26 0 0 0 84 0`} fill={METAL} stroke={METAL_DARK} strokeWidth={2} />;
    case 'PULL':
      return drawer
        ? <rect x={cx - 80} y={cy - 8} width={160} height={16} rx={8} fill={METAL} stroke={METAL_DARK} strokeWidth={2} />
        : <rect x={cx - 8} y={cy} width={16} height={150} rx={8} fill={METAL} stroke={METAL_DARK} strokeWidth={2} />;
    case 'SPACESHIP':
      return (
        <g>
          <rect x={cx - 60} y={cy - 12} width={120} height={24} rx={12} fill={METAL} stroke={METAL_DARK} strokeWidth={2} />
          <circle cx={cx} cy={cy} r={7} fill={METAL_DARK} />
        </g>
      );
    default:
      return null;
  }
}
