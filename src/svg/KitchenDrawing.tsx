// KitchenDrawing — renders the kitchen in ELEVATION from the model, using the
// real HWDS dimensions (src/model/dimensions.ts) so it reads like an actual
// drawing sheet: counter line at 890mm, stone top, kickplate/legs/bun feet per
// style, wall units at ~950mm, tall units full height, and 100mm upstands (760mm
// behind a stove/oven). Units are tappable (onSelectSlot). Runs are labelled by
// their inferred zone (Sink & DW, Stove / Oven, …).

import { floorSlots, wallSlots } from '../model/presets';
import { styles } from '../model/catalogue';
import { DIM, usesBunFeet } from '../model/dimensions';
import { STYLE_GEOM } from '../model/styleGeometry';
import { inferZone, needsStoveUpstand } from '../model/rules';
import type { Finish, Kitchen, Run, Slot, Style } from '../model/types';
import { Defs } from './Defs';
import { DoorFront } from './DoorFront';
import { darken, readableOn } from './helpers';

// Coordinate system: y grows downward, floor at y = H. Convert a height-from-
// floor `f` to a y with (H - f).
const H = DIM.ceilingMm; // 2400
const Y_SURFACE = H - DIM.counterSurfaceMm; // top of stone (1510)
const STONE_BOTTOM = Y_SURFACE + DIM.stoneTopMm; // 1530
const KICK_TOP = H - DIM.kickplateMm; // 2300 (top of kickplate / bottom of door)
const BASE_TOP = STONE_BOTTOM; // base door top
const WALL_BOTTOM = H - DIM.wallUnitBottomMm; // 950
const WALL_TOP = WALL_BOTTOM - DIM.wallUnitHeightMm; // 210
const TALL_TOP = H - DIM.tallUnitHeightMm; // 100
const UPSTAND_STD_TOP = Y_SURFACE - DIM.upstandStandardMm; // 1410
const UPSTAND_STOVE_TOP = Y_SURFACE - DIM.upstandStoveMm; // 750

const STONE_FILL = '#e9e6df';
const STONE_EDGE = '#cfcabd';
const RUN_GAP = 260;
const MARGIN = 140;

export interface SelectionHandlers {
  selectedSlotId?: string;
  onSelectSlot?: (runId: string, slotId: string) => void;
}

interface Props extends SelectionHandlers {
  kitchen: Kitchen;
}

export function KitchenDrawing({ kitchen, selectedSlotId, onSelectSlot }: Props) {
  const runsWidth = kitchen.runs.reduce((a, r) => a + r.lengthMm, 0);
  const totalWidth = runsWidth + RUN_GAP * (kitchen.runs.length - 1) + MARGIN * 2;
  const totalHeight = H + MARGIN * 2;

  let cursor = MARGIN;

  return (
    <svg
      viewBox={`0 0 ${totalWidth} ${totalHeight}`}
      width="100%"
      role="img"
      aria-label={`${kitchen.layoutId} kitchen, ${kitchen.size}, ${styles[kitchen.style].name}`}
      style={{ display: 'block', maxHeight: 480 }}
    >
      <Defs />
      <line x1={0} y1={MARGIN + H} x2={totalWidth} y2={MARGIN + H} stroke="#c9c4ba" strokeWidth={4} />
      {kitchen.runs.map((run, i) => {
        const originX = cursor;
        cursor += run.lengthMm + RUN_GAP;
        return (
          <g key={run.id} transform={`translate(${originX}, ${MARGIN})`}>
            <RunElevation run={run} style={kitchen.style} finish={kitchen.finish} selectedSlotId={selectedSlotId} onSelectSlot={onSelectSlot} />
            {i < kitchen.runs.length - 1 && (
              <line x1={run.lengthMm + RUN_GAP / 2} y1={TALL_TOP} x2={run.lengthMm + RUN_GAP / 2} y2={H} stroke="#ddd8cd" strokeWidth={3} strokeDasharray="14 12" />
            )}
            <text x={run.lengthMm / 2} y={H + 90} textAnchor="middle" fontSize={70} fill="#8a857b">
              {inferZone(floorSlots(run))} · Wall {run.wall} · {(run.lengthMm / 1000).toFixed(2)} m
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function RunElevation({ run, style, finish, selectedSlotId, onSelectSlot }: { run: Run; style: Style; finish: Finish } & SelectionHandlers) {
  const colourHex = finish.colour.hex;

  return (
    <g>
      <Base run={run} style={style} colourHex={colourHex} />

      {/* Upstands (stone splashback): 100mm standard, 760mm behind a stove. */}
      {upstandSegments(run).map((seg, i) => {
        const topY = seg.stove ? UPSTAND_STOVE_TOP : UPSTAND_STD_TOP;
        return <rect key={`up-${i}`} x={seg.x} y={topY} width={seg.w} height={Y_SURFACE - topY} fill={STONE_FILL} stroke={STONE_EDGE} strokeWidth={2} />;
      })}

      {/* Stone worktop slab. */}
      <rect x={0} y={Y_SURFACE} width={run.lengthMm} height={DIM.stoneTopMm} fill={STONE_FILL} stroke={STONE_EDGE} strokeWidth={2} />

      {/* Wall units. */}
      {layout(wallSlots(run)).map(({ slot, x }) => (
        <SlotGroup key={slot.id} runId={run.id} slot={slot} selectedSlotId={selectedSlotId} onSelectSlot={onSelectSlot} bx={x} by={WALL_TOP} bw={slot.widthMm} bh={DIM.wallUnitHeightMm}>
          <DoorFront x={x} y={WALL_TOP} width={slot.widthMm} height={DIM.wallUnitHeightMm} style={style} colourHex={colourHex} handle={finish.handle} railMm={finish.railSize} frontIsOak={isOak(finish, slot)} unitKey={slot.unitKey} />
        </SlotGroup>
      ))}

      {/* Floor units. */}
      {layout(floorSlots(run)).map(({ slot, x }) => (
        <FloorSlot key={slot.id} runId={run.id} slot={slot} x={x} style={style} finish={finish} selectedSlotId={selectedSlotId} onSelectSlot={onSelectSlot} />
      ))}
    </g>
  );
}

/** Upstand segments across a run: taller behind any stove/oven slot. */
function upstandSegments(run: Run): { x: number; w: number; stove: boolean }[] {
  const segs: { x: number; w: number; stove: boolean }[] = [];
  let x = 0;
  for (const s of floorSlots(run)) {
    if (s.type !== 'wall') segs.push({ x, w: s.widthMm, stove: needsStoveUpstand(s) });
    x += s.widthMm;
  }
  return segs;
}

function isOak(finish: Finish, slot: Slot): boolean {
  return finish.colour.isOak === true || slot.oakFronts === true;
}

function Base({ run, style, colourHex }: { run: Run; style: Style; colourHex: string }) {
  const baseType = styles[style].baseType;
  if (usesBunFeet(style)) {
    const xs = [80, run.lengthMm / 2, run.lengthMm - 80];
    return (
      <g>
        {xs.map((cx, i) => (
          <ellipse key={i} cx={cx} cy={KICK_TOP + DIM.kickplateMm / 2} rx={40} ry={DIM.kickplateMm / 2} fill={darken(colourHex, 0.35)} />
        ))}
      </g>
    );
  }
  // Classic Shaker units carry their OWN legs (drawn per unit in DoorFront), so
  // the run needs no base band. Modern styles sit on a solid kickplate.
  if (baseType === 'legs') return null;
  return <rect x={20} y={KICK_TOP} width={run.lengthMm - 40} height={DIM.kickplateMm} fill={darken(colourHex, 0.45)} opacity={0.65} />;
}

function SlotGroup({ runId, slot, selectedSlotId, onSelectSlot, bx, by, bw, bh, children }: { runId: string; slot: Slot; bx: number; by: number; bw: number; bh: number; children: React.ReactNode } & SelectionHandlers) {
  const selected = selectedSlotId === slot.id;
  const interactive = !!onSelectSlot;
  return (
    <g onClick={interactive ? () => onSelectSlot?.(runId, slot.id) : undefined} style={interactive ? { cursor: 'pointer' } : undefined}>
      {children}
      {interactive && <rect x={bx} y={by} width={bw} height={bh} fill="transparent" />}
      {selected && <rect x={bx - 6} y={by - 6} width={bw + 12} height={bh + 12} fill="none" stroke="#b08545" strokeWidth={10} rx={8} />}
    </g>
  );
}

function layout(slots: Slot[]): { slot: Slot; x: number }[] {
  let x = 0;
  return slots.map((slot) => {
    const out = { slot, x };
    x += slot.widthMm;
    return out;
  });
}

function legDropFor(style: Style): number {
  return styles[style].baseType === 'legs' ? DIM.kickplateMm : 0;
}

function FloorSlot({ runId, slot, x, style, finish, selectedSlotId, onSelectSlot }: { runId: string; slot: Slot; x: number; style: Style; finish: Finish } & SelectionHandlers) {
  const colourHex = finish.colour.hex;
  const w = slot.widthMm;
  const oak = isOak(finish, slot);
  const legDrop = legDropFor(style);

  const top = slot.type === 'tall' || slot.type === 'corner' ? TALL_TOP : BASE_TOP;
  const height = KICK_TOP - top;

  let inner: React.ReactNode;
  if (slot.type === 'filler') {
    inner = (
      <g>
        <rect x={x} y={BASE_TOP} width={w} height={KICK_TOP - BASE_TOP} fill={darken(colourHex, 0.08)} stroke={darken(colourHex, 0.3)} strokeWidth={3} />
        <text x={x + w / 2} y={(BASE_TOP + KICK_TOP) / 2} textAnchor="middle" fontSize={48} fill={readableOn(colourHex)}>filler</text>
      </g>
    );
  } else if (slot.applianceType === 'oven') {
    inner = <OvenUnit x={x} top={top} w={w} height={height} style={style} finish={finish} legDrop={legDrop} />;
  } else if (slot.type === 'appliance') {
    inner = <Appliance slot={slot} x={x} style={style} finish={finish} oak={oak} legDrop={legDrop} />;
  } else {
    inner = <DoorFront x={x} y={top} width={w} height={height} style={style} colourHex={colourHex} handle={finish.handle} railMm={finish.railSize} frontIsOak={oak} unitKey={slot.unitKey} legDropMm={legDrop} />;
  }

  return (
    <SlotGroup runId={runId} slot={slot} selectedSlotId={selectedSlotId} onSelectSlot={onSelectSlot} bx={x} by={top} bw={w} bh={height}>
      {inner}
      {slot.type === 'corner' && <line x1={x} y1={BASE_TOP} x2={x + 140} y2={BASE_TOP + 140} stroke={darken(colourHex, 0.3)} strokeWidth={3} opacity={0.5} />}
      {/BIN/i.test(slot.unitKey ?? '') && <text x={x + w / 2} y={KICK_TOP - 60} textAnchor="middle" fontSize={56} fill={readableOn(colourHex)}>BIN</text>}
    </SlotGroup>
  );
}

function Appliance({ slot, x, style, finish, oak, legDrop }: { slot: Slot; x: number; style: Style; finish: Finish; oak: boolean; legDrop: number }) {
  const colourHex = finish.colour.hex;
  const w = slot.widthMm;
  const cabH = KICK_TOP - BASE_TOP;

  if (slot.applianceType === 'sink') {
    // Butler sink: apron-front ceramic sink on top, doors below, legs (framed).
    const inset = legDrop > 0 ? 46 : 22;
    const apronTop = Y_SURFACE - 40; // rises just above the counter line
    const apronBot = BASE_TOP + cabH * 0.48;
    const ax = x + inset, aw = w - inset * 2, rx = 34;
    return (
      <g>
        <DoorFront x={x} y={BASE_TOP} width={w} height={cabH} style={style} colourHex={colourHex} handle={finish.handle} railMm={finish.railSize} frontIsOak={oak} legDropMm={legDrop} />
        {/* tap behind the apron */}
        <path d={`M ${x + w / 2} ${apronTop} q 0 -120 90 -120`} fill="none" stroke="#8a9094" strokeWidth={12} strokeLinecap="round" />
        {/* apron sink: rounded top corners */}
        <path d={`M ${ax} ${apronBot} L ${ax} ${apronTop + rx} Q ${ax} ${apronTop} ${ax + rx} ${apronTop} L ${ax + aw - rx} ${apronTop} Q ${ax + aw} ${apronTop} ${ax + aw} ${apronTop + rx} L ${ax + aw} ${apronBot} Z`} fill="#f4f2ee" stroke="#c3bdb1" strokeWidth={3} />
        <line x1={ax + 12} y1={apronTop + 34} x2={ax + aw - 12} y2={apronTop + 34} stroke="#d8d3c8" strokeWidth={3} />
      </g>
    );
  }

  return (
    <g>
      <DoorFront x={x} y={BASE_TOP} width={w} height={cabH} style={style} colourHex={colourHex} handle={finish.handle} railMm={finish.railSize} frontIsOak={oak} unitKey={slot.unitKey} legDropMm={legDrop} />
      <rect x={x + 8} y={BASE_TOP + 8} width={w - 16} height={70} rx={8} fill={darken(colourHex, 0.35)} opacity={0.7} />
      <text x={x + w / 2} y={KICK_TOP - 60} textAnchor="middle" fontSize={64} fill={readableOn(colourHex)}>{applianceLabel(slot.applianceType)}</text>
    </g>
  );
}

/** Built-in oven housing: upper doors, oven cavity, lower drawers, on legs
 *  (matches reference/unit-references inframe-00). */
function OvenUnit({ x, top, w, height, style, finish, legDrop }: { x: number; top: number; w: number; height: number; style: Style; finish: Finish; legDrop: number }) {
  const colourHex = finish.colour.hex;
  const g = STYLE_GEOM[style];
  const fm = g.framed ? g.frameMm : 0;
  const border = darken(colourHex, 0.22);
  const ox = x + fm, oy = top + fm, ow = w - fm * 2, oh = height - fm * 2;
  const legW = Math.max(g.frameMm, 34);

  const upperH = oh * 0.26;
  const ovenH = oh * 0.32;
  const lowerY = oy + upperH + ovenH;
  const lowerH = oh - upperH - ovenH;
  const knob = (cx: number, cy: number) => <circle cx={cx} cy={cy} r={14} fill="#7c7f86" stroke="#4f5258" strokeWidth={2} />;
  const panel = (px: number, py: number, pw: number, ph: number) => (
    <g>
      <rect x={px} y={py} width={pw} height={ph} fill={colourHex} stroke={border} strokeWidth={3} />
      {ph > 80 && <rect x={px + 14} y={py + 14} width={pw - 28} height={ph - 28} fill={darken(colourHex, 0.05)} stroke={darken(colourHex, 0.28)} strokeWidth={2} />}
    </g>
  );

  return (
    <g>
      {/* carcass */}
      {g.framed ? (
        <>
          <rect x={x} y={top} width={w} height={height} fill={colourHex} stroke={border} strokeWidth={4} />
          <rect x={ox} y={oy} width={ow} height={oh} fill={darken(colourHex, 0.5)} />
        </>
      ) : (
        <rect x={x} y={top} width={w} height={height} fill={darken(colourHex, 0.5)} stroke={border} strokeWidth={3} />
      )}
      {/* upper double doors */}
      {panel(ox + 4, oy + 4, ow / 2 - 8, upperH - 8)}
      {panel(ox + ow / 2 + 4, oy + 4, ow / 2 - 8, upperH - 8)}
      {knob(ox + ow / 2 - 24, oy + upperH - 30)}
      {knob(ox + ow / 2 + 24, oy + upperH - 30)}
      {/* oven cavity (built-in oven + controls) */}
      <rect x={ox + 8} y={oy + upperH + 6} width={ow - 16} height={ovenH - 12} fill="#26262a" stroke="#111" strokeWidth={3} />
      <rect x={ox + 22} y={oy + upperH + 40} width={ow - 44} height={ovenH - 90} fill="#3a3b42" stroke="#111" strokeWidth={2} />
      <rect x={ox + 40} y={oy + upperH + 18} width={ow - 80} height={14} rx={7} fill="#9aa0a6" />
      {/* lower drawers */}
      {panel(ox + 4, lowerY + 4, ow - 8, lowerH / 2 - 8)}
      {panel(ox + 4, lowerY + lowerH / 2 + 4, ow - 8, lowerH / 2 - 8)}
      {knob(ox + ow / 2, lowerY + lowerH / 4)}
      {knob(ox + ow / 2, lowerY + (3 * lowerH) / 4)}
      {/* legs */}
      {legDrop > 0 && g.framed && (
        <>
          <rect x={x} y={top + height} width={legW} height={legDrop} fill={colourHex} stroke={border} strokeWidth={3} />
          <rect x={x + w - legW} y={top + height} width={legW} height={legDrop} fill={colourHex} stroke={border} strokeWidth={3} />
        </>
      )}
      <text x={x + w / 2} y={oy + upperH + ovenH / 2 + 4} textAnchor="middle" fontSize={54} fill="#cfd0d4">OVEN</text>
    </g>
  );
}

function applianceLabel(t?: Slot['applianceType']): string {
  switch (t) {
    case 'dishwasher': return 'DW';
    case 'oven': return 'oven';
    case 'hob': return 'hob';
    case 'fridge': return 'fridge';
    default: return '';
  }
}
