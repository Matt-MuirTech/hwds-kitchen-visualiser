// StyleExample — a single example unit drawn for one door style, with a callout
// arrow pointing at the defining feature. Uses the same unit parts as the kitchen
// drawing, so the example is honest about what the client will get.

import type { HandleType, Style } from '../model/types';
import { styles } from '../model/catalogue';
import { Defs } from './Defs';
import { Doors, Frame, openingOf, type LeafStyle } from './units/parts';

interface Props {
  style: Style;
  /** Callout text (the defining feature) from styles.json. */
  feature: string;
  colourHex?: string;
  handle?: HandleType;
}

// Door box within the viewBox.
const DX = 60;
const DY = 60;
const DW = 620;
const DH = 760;

const DEFAULT_HANDLE: Record<Style, HandleType> = {
  'classic-shaker': 'KNOB',
  'modern-inset': 'LIP',
  modern: 'PULL',
};

export function StyleExample({ style, feature, colourHex = '#E9E5DC', handle }: Props) {
  // Point the callout at the part that defines the style — the inset frame for
  // the inset styles, the flat face for Modern.
  const target =
    style === 'modern'
      ? { x: DX + DW * 0.5, y: DY + DH * 0.42 } // the flat face
      : { x: DX + DW * 0.16, y: DY + DH * 0.5 }; // the inset frame edge

  const labelX = DX + DW + 180;
  const box = { x: DX, y: DY, w: DW, h: DH };
  const s: LeafStyle = {
    style,
    colourHex,
    frontIsOak: false,
    handle: handle ?? DEFAULT_HANDLE[style],
    railMm: styles[style].defaultRail,
  };

  return (
    <svg viewBox={`0 0 1320 880`} width="100%" role="img" aria-label={`${style} door example`}>
      <Defs />
      <defs>
        <marker id={`arrow-${style}`} markerWidth="12" markerHeight="12" refX="8" refY="6" orient="auto">
          <path d="M0,0 L10,6 L0,12 Z" fill="#b08545" />
        </marker>
      </defs>

      <Frame box={box} s={s} />
      <Doors opening={openingOf(box, style)} s={s} nDoors={1} />

      {/* callout */}
      <line x1={labelX - 20} y1={target.y} x2={target.x + 30} y2={target.y} stroke="#b08545" strokeWidth={5} markerEnd={`url(#arrow-${style})`} />
      <FeatureLabel x={labelX} y={target.y - 70} feature={feature} />
    </svg>
  );
}

/** Wrap the feature label into tspans (pure SVG text — works inside Shadow DOM). */
function FeatureLabel({ x, y, feature }: { x: number; y: number; feature: string }) {
  const words = feature.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > 22) {
      lines.push(line.trim());
      line = w;
    } else {
      line = (line + ' ' + w).trim();
    }
  }
  if (line) lines.push(line);

  return (
    <text x={x} y={y} fontSize={54} fill="#5b4a30">
      {lines.map((l, i) => (
        <tspan key={i} x={x} dy={i === 0 ? 0 : 64}>
          {l}
        </tspan>
      ))}
    </text>
  );
}
