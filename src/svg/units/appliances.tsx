// Appliance graphics, drawn in the chosen metal finish (black / silver / grey).
// Each takes a millimetre box and renders a recognisable elevation.

import type { MetalFinish } from '../../model/types';
import { METAL, type Box } from './parts';

/** Sink tapware (gooseneck) rising above the counter. */
export function Tap({ x, y, metal }: { x: number; y: number; metal: MetalFinish }) {
  const m = METAL[metal];
  return (
    <g>
      <path d={`M ${x} ${y} q 0 -150 100 -150`} fill="none" stroke={m.body} strokeWidth={16} strokeLinecap="round" />
      <rect x={x - 14} y={y - 6} width={28} height={20} rx={4} fill={m.edge} />
      <circle cx={x + 100} cy={y - 150} r={9} fill={m.detail} />
    </g>
  );
}

/** Built-in oven appliance (glass door + control fascia + bar handle). */
export function Oven({ box, metal }: { box: Box; metal: MetalFinish }) {
  const m = METAL[metal];
  const fascia = Math.min(70, box.h * 0.18);
  return (
    <g>
      <rect x={box.x} y={box.y} width={box.w} height={box.h} fill={m.body} stroke={m.edge} strokeWidth={3} />
      {/* control fascia */}
      <rect x={box.x} y={box.y} width={box.w} height={fascia} fill={m.edge} />
      <circle cx={box.x + box.w - 40} cy={box.y + fascia / 2} r={10} fill={m.detail} />
      <circle cx={box.x + box.w - 80} cy={box.y + fascia / 2} r={10} fill={m.detail} />
      {/* bar handle */}
      <rect x={box.x + 24} y={box.y + fascia + 12} width={box.w - 48} height={16} rx={8} fill={m.detail} />
      {/* glass door */}
      <rect x={box.x + 24} y={box.y + fascia + 44} width={box.w - 48} height={box.h - fascia - 68} fill={m.glass} stroke={m.edge} strokeWidth={2} />
    </g>
  );
}

/** Cooktop / hob on the worktop — burners seen from the front as a slim band. */
export function Hob({ x, y, w, metal }: { x: number; y: number; w: number; metal: MetalFinish }) {
  const m = METAL[metal];
  return (
    <g>
      <rect x={x + 10} y={y - 18} width={w - 20} height={20} rx={4} fill={m.body} stroke={m.edge} strokeWidth={2} />
    </g>
  );
}

/** Fridge front — fridge over freezer, with vertical bar handles. */
export function Fridge({ box, metal }: { box: Box; metal: MetalFinish }) {
  const m = METAL[metal];
  const split = box.y + box.h * 0.62;
  return (
    <g>
      <rect x={box.x} y={box.y} width={box.w} height={box.h} fill={m.body} stroke={m.edge} strokeWidth={3} />
      <line x1={box.x} y1={split} x2={box.x + box.w} y2={split} stroke={m.edge} strokeWidth={3} />
      {/* handles on the left edge */}
      <rect x={box.x + 20} y={box.y + 40} width={14} height={box.h * 0.42} rx={7} fill={m.detail} />
      <rect x={box.x + 20} y={split + 40} width={14} height={box.h * 0.22} rx={7} fill={m.detail} />
    </g>
  );
}

/** Control strip along the top of an integrated dishwasher door. */
export function DWControls({ box, metal }: { box: Box; metal: MetalFinish }) {
  const m = METAL[metal];
  return <rect x={box.x + 8} y={box.y + 8} width={box.w - 16} height={26} rx={6} fill={m.body} opacity={0.85} />;
}

/** Washing machine / tumble dryer front — porthole door + fascia. */
export function FrontLoader({ box, metal, label }: { box: Box; metal: MetalFinish; label: string }) {
  const m = METAL[metal];
  const cx = box.x + box.w / 2;
  const r = Math.min(box.w, box.h) * 0.3;
  return (
    <g>
      <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="#ececea" stroke={m.edge} strokeWidth={3} />
      <rect x={box.x} y={box.y} width={box.w} height={40} fill={m.body} />
      <circle cx={cx} cy={box.y + box.h * 0.58} r={r} fill={m.glass} stroke={m.edge} strokeWidth={4} />
      <circle cx={cx} cy={box.y + box.h * 0.58} r={r * 0.62} fill="#cfd6d9" />
      <text x={cx} y={box.y + 28} textAnchor="middle" fontSize={26} fill="#fff">{label}</text>
    </g>
  );
}
