// DoorFront — renders ONE cabinet front (door/drawer/tall) in elevation.
//
// This is the single piece of drawing logic shared by the full kitchen drawing
// and the style examples, so a Shaker door looks identical everywhere. All
// coordinates are in millimetres (the parent SVG sets a mm viewBox).

import type { HandleType, OakTreatment, Style } from '../model/types';
import { darken, lighten } from './helpers';
import { OAK_ACCENT_FILL, OAK_FILL } from './Defs';

interface DoorFrontProps {
  x: number;
  y: number;
  width: number;
  height: number;
  style: Style;
  colourHex: string;
  handle: HandleType;
  oak: OakTreatment;
  /** Which edge the handle sits on — top for base units, bottom for wall units. */
  handleEdge?: 'top' | 'bottom';
  /** Drawer fronts get a centred handle; doors get an edge handle. */
  drawer?: boolean;
}

const HANDLE_METAL = '#7c7f86';
const HANDLE_METAL_DARK = '#4f5258';

export function DoorFront({
  x,
  y,
  width,
  height,
  style,
  colourHex,
  handle,
  oak,
  handleEdge = 'top',
  drawer = false,
}: DoorFrontProps) {
  const fill = oak === 'full' ? OAK_FILL : colourHex;
  const border = oak === 'full' ? '#7a5326' : darken(colourHex, 0.22);

  return (
    <g>
      {styleBody(style, x, y, width, height, fill, colourHex, border)}
      {oak === 'accents' && (
        // Oak accent rail along the top of the front.
        <rect x={x} y={y} width={width} height={36} fill={OAK_ACCENT_FILL} stroke="#7a5326" strokeWidth={2} />
      )}
      {renderHandle(handle, x, y, width, height, handleEdge, drawer)}
    </g>
  );
}

function styleBody(
  style: Style,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  colourHex: string,
  border: string,
) {
  if (style === 'modern') {
    // Flat slab — single front, a soft top highlight to read as a smooth face.
    return (
      <g>
        <rect x={x} y={y} width={w} height={h} fill={fill} stroke={border} strokeWidth={4} />
        <line x1={x + 6} y1={y + 8} x2={x + w - 6} y2={y + 8} stroke={lighten(colourHex, 0.25)} strokeWidth={3} opacity={0.6} />
      </g>
    );
  }

  if (style === 'inframe') {
    // Door set flush inside the carcass frame, with an even reveal gap all round.
    const reveal = Math.min(18, Math.min(w, h) * 0.06);
    return (
      <g>
        {/* carcass frame / shadow gap */}
        <rect x={x} y={y} width={w} height={h} fill={darken(colourHex, 0.45)} stroke={darken(colourHex, 0.5)} strokeWidth={3} />
        {/* the inset door */}
        <rect
          x={x + reveal}
          y={y + reveal}
          width={w - reveal * 2}
          height={h - reveal * 2}
          fill={fill}
          stroke={border}
          strokeWidth={3}
        />
      </g>
    );
  }

  // Shaker — framed door with a recessed flat centre panel.
  const inset = Math.min(80, Math.min(w, h) * 0.16);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={fill} stroke={border} strokeWidth={4} />
      <rect
        x={x + inset}
        y={y + inset}
        width={w - inset * 2}
        height={h - inset * 2}
        fill={darken(colourHex, 0.05)}
        stroke={darken(colourHex, 0.28)}
        strokeWidth={3}
      />
      {/* inner shadow line, top + left, to read as a sunken panel */}
      <path
        d={`M ${x + inset} ${y + h - inset} L ${x + inset} ${y + inset} L ${x + w - inset} ${y + inset}`}
        fill="none"
        stroke={darken(colourHex, 0.35)}
        strokeWidth={2}
        opacity={0.7}
      />
    </g>
  );
}

function renderHandle(
  handle: HandleType,
  x: number,
  y: number,
  w: number,
  h: number,
  edge: 'top' | 'bottom',
  drawer: boolean,
) {
  const hy = edge === 'top' ? y + 70 : y + h - 70;
  const hx = drawer ? x + w / 2 : x + w - 70;

  switch (handle) {
    case 'LIP':
      // Handleless — a slim integrated lip along the relevant edge.
      return (
        <rect
          x={x + 8}
          y={edge === 'top' ? y + 6 : y + h - 20}
          width={w - 16}
          height={14}
          rx={4}
          fill={darken('#888888', 0.2)}
          opacity={0.55}
        />
      );
    case 'KNOB':
      return <circle cx={hx} cy={hy} r={20} fill={HANDLE_METAL} stroke={HANDLE_METAL_DARK} strokeWidth={3} />;
    case 'CUP':
      return (
        <path
          d={`M ${hx - 48} ${hy} a 48 30 0 0 0 96 0`}
          fill={HANDLE_METAL}
          stroke={HANDLE_METAL_DARK}
          strokeWidth={3}
        />
      );
    case 'PULL': {
      // Bar — vertical on doors, horizontal on drawers.
      if (drawer) {
        return <rect x={hx - 90} y={hy - 9} width={180} height={18} rx={9} fill={HANDLE_METAL} stroke={HANDLE_METAL_DARK} strokeWidth={2} />;
      }
      return <rect x={hx - 9} y={hy - 90 + (edge === 'top' ? 90 : -90)} width={18} height={180} rx={9} fill={HANDLE_METAL} stroke={HANDLE_METAL_DARK} strokeWidth={2} />;
    }
    case 'SPACESHIP':
      return (
        <g>
          <rect x={hx - 70} y={hy - 14} width={140} height={28} rx={14} fill={HANDLE_METAL} stroke={HANDLE_METAL_DARK} strokeWidth={2} />
          <circle cx={hx} cy={hy} r={8} fill={HANDLE_METAL_DARK} />
        </g>
      );
  }
}
