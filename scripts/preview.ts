// Dev-only: render sample kitchen elevations to standalone SVG files so we can
// eyeball the drawing without a browser. Run: npx vite-node scripts/preview.ts
import { writeFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { buildKitchen } from '../src/model/presets';
import { KitchenDrawing } from '../src/svg/KitchenDrawing';
import type { Finish } from '../src/model/types';

const sage: Finish = { colour: { name: 'Sage Green', hex: '#9CA784' }, handle: 'PULL', railSize: 60 };
const oak: Finish = { colour: { name: 'Oak', hex: '#B07F43', isOak: true }, handle: 'CUP', railSize: 60 };
const navy: Finish = { colour: { name: 'Navy Blue', hex: '#2E3B4E' }, handle: 'PULL', railSize: 12 };
const white: Finish = { colour: { name: 'Chalk White', hex: '#F2EFE9' }, handle: 'KNOB', railSize: 20 };

// A classic-shaker kitchen with an oven housing swapped in, to preview specials.
const ovenDemo = buildKitchen('lshape', 'large', 'classic-shaker', sage);
const tall = ovenDemo.runs[0].slots.find((s) => s.type === 'tall');
if (tall) { tall.applianceType = 'oven'; tall.unitKey = 'BUILT IN OVEN'; tall.label = 'Oven housing'; }

const samples = [
  ['classic-shaker-lshape', buildKitchen('lshape', 'medium', 'classic-shaker', sage)],
  ['oak-lshape', buildKitchen('lshape', 'medium', 'classic-shaker', oak)],
  ['modern-single', buildKitchen('single', 'large', 'modern', navy)],
  ['modern-inset-lshape', buildKitchen('lshape', 'large', 'modern-inset', white)],
  ['oven-demo', ovenDemo],
] as const;

for (const [name, kitchen] of samples) {
  let svg = renderToStaticMarkup(createElement(KitchenDrawing, { kitchen }));
  // renderToStaticMarkup omits xmlns, so add it or browsers render the source
  // tree instead of the image. Also give explicit pixel dimensions + a bg.
  const vb = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  const w = 1600;
  const h = vb ? Math.round((w * Number(vb[2])) / Number(vb[1])) : 800;
  svg = svg
    .replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" `)
    .replace('width="100%"', `width="${w}" height="${h}"`)
    .replace(/(<svg[^>]*>)/, `$1<rect width="100%" height="100%" fill="#faf8f4"/>`);
  const out = `scripts/out-${name}.svg`;
  writeFileSync(out, '<?xml version="1.0" encoding="UTF-8"?>\n' + svg);
  console.log('wrote', out);
}
