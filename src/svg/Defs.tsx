// Shared SVG <defs> — the oak wood-grain fills referenced by DoorFront when the
// chosen oak treatment paints a front in timber. Included once per SVG.

export function Defs() {
  return (
    <defs>
      <linearGradient id="hwds-oak" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#caa06a" />
        <stop offset="45%" stopColor="#b07f43" />
        <stop offset="55%" stopColor="#a9763a" />
        <stop offset="100%" stopColor="#c69a62" />
      </linearGradient>
      <linearGradient id="hwds-oak-accent" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#c69a62" />
        <stop offset="100%" stopColor="#a9763a" />
      </linearGradient>
    </defs>
  );
}

export const OAK_FILL = 'url(#hwds-oak)';
export const OAK_ACCENT_FILL = 'url(#hwds-oak-accent)';
