// KitchenDrawing — renders the whole kitchen in ELEVATION from the Kitchen model.
//
// It is a VIEW over the model: every shape comes from runs → slots. Multiple
// runs (e.g. the two walls of an L-shape) are drawn side by side with a divider
// and a wall label. Door fronts are delegated to DoorFront so style/colour/
// handle/oak stay consistent with the style examples.

import { floorSlots, wallSlots } from '../model/presets';
import type { Finish, Kitchen, Run, Slot, Style } from '../model/types';
import { Defs } from './Defs';
import { DoorFront } from './DoorFront';
import { ELEVATION, darken, readableOn } from './helpers';

const { totalHeightMm: H, plinthMm, worktopMm, wallBottomMm, wallHeightMm } = ELEVATION;

const RUN_GAP = 260; // mm gap drawn between runs
const MARGIN = 120; // mm margin around the drawing

// Y bands (mm from the top of the drawing).
const WORKTOP_TOP = H - (plinthMm + ELEVATION.baseCarcassMm + worktopMm);
const CARCASS_TOP = WORKTOP_TOP + worktopMm;
const CARCASS_BOT = H - plinthMm;
const WALL_BOTTOM = H - wallBottomMm;
const WALL_TOP = WALL_BOTTOM - wallHeightMm;

interface Props {
  kitchen: Kitchen;
}

export function KitchenDrawing({ kitchen }: Props) {
  // Width budget = sum of run lengths + gaps between them.
  const runsWidth = kitchen.runs.reduce((a, r) => a + r.lengthMm, 0);
  const totalWidth = runsWidth + RUN_GAP * (kitchen.runs.length - 1) + MARGIN * 2;
  const totalHeight = H + MARGIN * 2;

  let cursor = MARGIN;

  return (
    <svg
      viewBox={`0 0 ${totalWidth} ${totalHeight}`}
      width="100%"
      role="img"
      aria-label={`${kitchen.layoutId} kitchen, ${kitchen.size}, ${kitchen.style} style`}
      style={{ display: 'block', maxHeight: 420 }}
    >
      <Defs />
      {/* floor line */}
      <line x1={0} y1={MARGIN + H} x2={totalWidth} y2={MARGIN + H} stroke="#c9c4ba" strokeWidth={4} />
      {kitchen.runs.map((run, i) => {
        const originX = cursor;
        cursor += run.lengthMm + RUN_GAP;
        return (
          <g key={run.id} transform={`translate(${originX}, ${MARGIN})`}>
            <RunElevation run={run} style={kitchen.style} finish={kitchen.finish} />
            {i < kitchen.runs.length - 1 && (
              <line x1={run.lengthMm + RUN_GAP / 2} y1={WALL_TOP} x2={run.lengthMm + RUN_GAP / 2} y2={H} stroke="#ddd8cd" strokeWidth={3} strokeDasharray="14 12" />
            )}
            <text x={run.lengthMm / 2} y={H + 80} textAnchor="middle" fontSize={70} fill="#8a857b">
              Wall {run.wall} · {(run.lengthMm / 1000).toFixed(1)} m
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function RunElevation({ run, style, finish }: { run: Run; style: Style; finish: Finish }) {
  const colourHex = finish.colour.hex;

  // Worktop + plinth span the whole run.
  return (
    <g>
      {/* plinth */}
      <rect x={0} y={CARCASS_BOT} width={run.lengthMm} height={plinthMm} fill={darken(colourHex, 0.5)} opacity={0.5} />
      {/* worktop slab */}
      <rect x={0} y={WORKTOP_TOP} width={run.lengthMm} height={worktopMm} fill="#3b3b3b" />

      {/* wall units row */}
      {layout(wallSlots(run)).map(({ slot, x }) => (
        <DoorFront
          key={slot.id}
          x={x}
          y={WALL_TOP}
          width={slot.widthMm}
          height={wallHeightMm}
          style={style}
          colourHex={colourHex}
          handle={finish.handle}
          oak={finish.oak}
          handleEdge="bottom"
        />
      ))}

      {/* floor units row */}
      {layout(floorSlots(run)).map(({ slot, x }) => (
        <FloorSlot key={slot.id} slot={slot} x={x} style={style} finish={finish} />
      ))}
    </g>
  );
}

/** Assign running x positions to a row of slots. */
function layout(slots: Slot[]): { slot: Slot; x: number }[] {
  let x = 0;
  return slots.map((slot) => {
    const out = { slot, x };
    x += slot.widthMm;
    return out;
  });
}

function FloorSlot({ slot, x, style, finish }: { slot: Slot; x: number; style: Style; finish: Finish }) {
  const colourHex = finish.colour.hex;
  const w = slot.widthMm;

  if (slot.type === 'tall') {
    return (
      <DoorFront x={x} y={WALL_TOP} width={w} height={CARCASS_BOT - WALL_TOP} style={style} colourHex={colourHex} handle={finish.handle} oak={finish.oak} handleEdge="top" />
    );
  }

  if (slot.type === 'corner') {
    return (
      <g>
        <DoorFront x={x} y={CARCASS_TOP} width={w} height={CARCASS_BOT - CARCASS_TOP} style={style} colourHex={colourHex} handle={finish.handle} oak={finish.oak} handleEdge="top" />
        <line x1={x} y1={CARCASS_TOP} x2={x + 140} y2={CARCASS_TOP + 140} stroke={darken(colourHex, 0.3)} strokeWidth={3} opacity={0.5} />
      </g>
    );
  }

  if (slot.type === 'filler') {
    return (
      <g>
        <rect x={x} y={CARCASS_TOP} width={w} height={CARCASS_BOT - CARCASS_TOP} fill={darken(colourHex, 0.08)} stroke={darken(colourHex, 0.3)} strokeWidth={3} />
        <text x={x + w / 2} y={(CARCASS_TOP + CARCASS_BOT) / 2} textAnchor="middle" fontSize={52} fill={readableOn(colourHex)}>filler</text>
      </g>
    );
  }

  if (slot.type === 'appliance') {
    return <Appliance slot={slot} x={x} style={style} finish={finish} />;
  }

  // base
  return (
    <DoorFront x={x} y={CARCASS_TOP} width={w} height={CARCASS_BOT - CARCASS_TOP} style={style} colourHex={colourHex} handle={finish.handle} oak={finish.oak} handleEdge="top" />
  );
}

function Appliance({ slot, x, style, finish }: { slot: Slot; x: number; style: Style; finish: Finish }) {
  const colourHex = finish.colour.hex;
  const w = slot.widthMm;
  const cabH = CARCASS_BOT - CARCASS_TOP;

  if (slot.applianceType === 'sink') {
    // Sink sits in the worktop above a normal base cabinet.
    return (
      <g>
        <DoorFront x={x} y={CARCASS_TOP} width={w} height={cabH} style={style} colourHex={colourHex} handle={finish.handle} oak={finish.oak} handleEdge="top" drawer />
        {/* basin cut into the worktop */}
        <rect x={x + w * 0.18} y={WORKTOP_TOP - 6} width={w * 0.64} height={70} rx={16} fill="#cfd2d4" stroke="#9aa0a4" strokeWidth={3} />
        {/* tap */}
        <path d={`M ${x + w * 0.5} ${WORKTOP_TOP - 6} q 0 -90 70 -90`} fill="none" stroke="#8a9094" strokeWidth={10} strokeLinecap="round" />
      </g>
    );
  }

  // dishwasher / generic integrated appliance — front with a control strip + label.
  return (
    <g>
      <DoorFront x={x} y={CARCASS_TOP} width={w} height={cabH} style={style} colourHex={colourHex} handle={finish.handle} oak={finish.oak} handleEdge="top" />
      <rect x={x + 8} y={CARCASS_TOP + 8} width={w - 16} height={70} rx={8} fill={darken(colourHex, 0.35)} opacity={0.7} />
      <text x={x + w / 2} y={CARCASS_BOT - 60} textAnchor="middle" fontSize={70} fill={readableOn(colourHex)}>
        {applianceLabel(slot.applianceType)}
      </text>
    </g>
  );
}

function applianceLabel(t?: Slot['applianceType']): string {
  switch (t) {
    case 'dishwasher':
      return 'DW';
    case 'oven':
      return 'oven';
    case 'hob':
      return 'hob';
    case 'fridge':
      return 'fridge';
    default:
      return '';
  }
}
