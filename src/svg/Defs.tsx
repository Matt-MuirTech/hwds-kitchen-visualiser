// Shared SVG <defs> — the oak wood-grain fill referenced by any front rendered
// in oak (whole-unit Oak colour, or a per-unit oak accent). Uses a real oak
// veneer texture (reference/... extracted), tiled with the grain VERTICAL.

import oakTexture from '../assets/oak.png?inline';

export function Defs() {
  return (
    <defs>
      {/* Oak veneer, grain vertical. Tile is ~600×1000mm in drawing units; the
          source image's grain already runs vertically, so no rotation. */}
      <pattern id="hwds-oak" patternUnits="userSpaceOnUse" width={620} height={1040} patternContentUnits="userSpaceOnUse">
        <image href={oakTexture} x={0} y={0} width={620} height={1040} preserveAspectRatio="xMidYMid slice" />
        {/* subtle warm overlay so the oak reads richer at cabinet scale */}
        <rect x={0} y={0} width={620} height={1040} fill="#b98f52" opacity={0.16} />
      </pattern>
    </defs>
  );
}

export const OAK_FILL = 'url(#hwds-oak)';
