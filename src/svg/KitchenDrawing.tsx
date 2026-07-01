// KitchenDrawing — renders the kitchen in ELEVATION from the model, at the real
// HWDS dimensions (src/model/dimensions.ts). Every unit is drawn by the scalable
// archetype registry (src/svg/units). Units are tappable; runs are labelled by
// their zone.

import { floorSlots, shelfSlots, wallSlots } from '../model/presets';
import { styles } from '../model/catalogue';
import { DIM } from '../model/dimensions';
import { inferZone, needsStoveUpstand } from '../model/rules';
import type { Finish, Kitchen, Run, Slot, Style } from '../model/types';
import { Defs } from './Defs';
import { darken } from './helpers';
import { renderUnit, type Box } from './units';
import { Hob } from './units/appliances';

const H = DIM.ceilingMm; // 2400
const Y_SURFACE = H - DIM.counterSurfaceMm; // top of stone (1510)
const STONE_BOTTOM = Y_SURFACE + DIM.stoneTopMm; // 1530
const KICK_TOP = H - DIM.kickplateMm; // 2300
const BASE_TOP = STONE_BOTTOM; // 1530
const WALL_BOTTOM = H - DIM.wallUnitBottomMm; // 950
const WALL_TOP = WALL_BOTTOM - DIM.wallUnitHeightMm; // 210
const TALL_TOP = H - DIM.tallUnitHeightMm; // 100
const UPSTAND_STD_TOP = Y_SURFACE - DIM.upstandStandardMm;
const UPSTAND_STOVE_TOP = Y_SURFACE - DIM.upstandStoveMm;
const SHELF_TOP = Y_SURFACE - DIM.shelfAboveCounterMm; // top of shelf, 500 above counter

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

function legDropFor(style: Style): number {
  return styles[style].baseType === 'legs' ? DIM.kickplateMm : 0;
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
      style={{ display: 'block', maxHeight: 520 }}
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
              {run.zone ?? inferZone(floorSlots(run))} · Wall {run.wall} · {(run.lengthMm / 1000).toFixed(2)} m
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function RunElevation({ run, style, finish, selectedSlotId, onSelectSlot }: { run: Run; style: Style; finish: Finish } & SelectionHandlers) {
  const colourHex = finish.colour.hex;
  const legDrop = legDropFor(style);
  const ctx = { style, finish, legDropMm: legDrop, counterY: Y_SURFACE };
  const ctxWall = { style, finish, legDropMm: 0, counterY: Y_SURFACE };

  return (
    <g>
      <Base run={run} style={style} colourHex={colourHex} />

      {/* Upstands: 100mm standard, 760mm behind a stove. */}
      {upstandSegments(run).map((seg, i) => {
        const topY = seg.stove ? UPSTAND_STOVE_TOP : UPSTAND_STD_TOP;
        return <rect key={`up-${i}`} x={seg.x} y={topY} width={seg.w} height={Y_SURFACE - topY} fill={STONE_FILL} stroke={STONE_EDGE} strokeWidth={2} />;
      })}

      {/* Stone worktop slab. */}
      <rect x={0} y={Y_SURFACE} width={run.lengthMm} height={DIM.stoneTopMm} fill={STONE_FILL} stroke={STONE_EDGE} strokeWidth={2} />

      {/* Wall units (spacers render nothing and aren't tappable). */}
      {layout(wallSlots(run)).map(({ slot, x }) =>
        slot.type === 'spacer' ? null : (
          <SlotGroup key={slot.id} runId={run.id} slot={slot} selectedSlotId={selectedSlotId} onSelectSlot={onSelectSlot} box={{ x, y: WALL_TOP, w: slot.widthMm, h: DIM.wallUnitHeightMm }}>
            {renderUnit(slot, { x, y: WALL_TOP, w: slot.widthMm, h: DIM.wallUnitHeightMm }, ctxWall)}
          </SlotGroup>
        ),
      )}

      {/* Open shelves (500mm above counter). Slots without a shelfKind are just
          leading offsets and render nothing. */}
      {layout(shelfSlots(run)).map(({ slot, x }) =>
        slot.shelfKind ? (
          <SlotGroup key={slot.id} runId={run.id} slot={slot} selectedSlotId={selectedSlotId} onSelectSlot={onSelectSlot} box={{ x, y: SHELF_TOP, w: slot.widthMm, h: DIM.shelfThicknessMm + 120 }}>
            <Shelf x={x} w={slot.widthMm} kind={slot.shelfKind} oak={finish.colour.isOak || slot.oakFronts} colourHex={colourHex} />
          </SlotGroup>
        ) : null,
      )}

      {/* Floor units. */}
      {layout(floorSlots(run)).map(({ slot, x }) => {
        const top = slot.type === 'tall' || slot.type === 'corner' ? TALL_TOP : BASE_TOP;
        const box: Box = { x, y: top, w: slot.widthMm, h: KICK_TOP - top };
        return (
          <SlotGroup key={slot.id} runId={run.id} slot={slot} selectedSlotId={selectedSlotId} onSelectSlot={onSelectSlot} box={box}>
            {renderUnit(slot, box, ctx)}
            {slot.applianceType === 'hob' && <Hob x={x} y={Y_SURFACE} w={slot.widthMm} metal={finish.applianceColour} />}
          </SlotGroup>
        );
      })}
    </g>
  );
}

function upstandSegments(run: Run): { x: number; w: number; stove: boolean }[] {
  const segs: { x: number; w: number; stove: boolean }[] = [];
  let x = 0;
  for (const s of floorSlots(run)) {
    segs.push({ x, w: s.widthMm, stove: needsStoveUpstand(s) });
    x += s.widthMm;
  }
  return segs;
}

function Base({ run, style, colourHex }: { run: Run; style: Style; colourHex: string }) {
  // Classic Shaker units carry their own legs (drawn per unit); modern styles
  // sit on a solid kickplate.
  if (styles[style].baseType === 'legs') return null;
  return <rect x={20} y={KICK_TOP} width={run.lengthMm - 40} height={DIM.kickplateMm} fill={darken(colourHex, 0.45)} opacity={0.65} />;
}

function Shelf({ x, w, kind, oak, colourHex }: { x: number; w: number; kind: 'floating' | 'bracket'; oak?: boolean; colourHex: string }) {
  const fill = oak ? 'url(#hwds-oak)' : darken(colourHex, 0.05);
  const edge = darken(colourHex, 0.3);
  const t = DIM.shelfThicknessMm;
  return (
    <g>
      {kind === 'bracket' && (
        <>
          <path d={`M ${x + 40} ${SHELF_TOP + t} L ${x + 40} ${SHELF_TOP + t + 90} L ${x + 110} ${SHELF_TOP + t}`} fill="none" stroke={edge} strokeWidth={5} />
          <path d={`M ${x + w - 40} ${SHELF_TOP + t} L ${x + w - 40} ${SHELF_TOP + t + 90} L ${x + w - 110} ${SHELF_TOP + t}`} fill="none" stroke={edge} strokeWidth={5} />
        </>
      )}
      <rect x={x} y={SHELF_TOP} width={w} height={t} fill={fill} stroke={edge} strokeWidth={3} />
    </g>
  );
}

/** Wraps a unit to make it tappable + show a selection highlight. */
function SlotGroup({ runId, slot, selectedSlotId, onSelectSlot, box, children }: { runId: string; slot: Slot; box: Box; children: React.ReactNode } & SelectionHandlers) {
  const selected = selectedSlotId === slot.id;
  const interactive = !!onSelectSlot;
  return (
    <g onClick={interactive ? () => onSelectSlot?.(runId, slot.id) : undefined} style={interactive ? { cursor: 'pointer' } : undefined}>
      {children}
      {interactive && <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="transparent" />}
      {selected && <rect x={box.x - 6} y={box.y - 6} width={box.w + 12} height={box.h + 12} fill="none" stroke="#b08545" strokeWidth={10} rx={8} />}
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
