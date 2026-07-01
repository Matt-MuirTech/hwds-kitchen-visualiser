// Dev-only: render sample kitchen elevations to standalone SVG files so we can
// eyeball the drawing without a browser. Run: npx vite-node scripts/preview.ts
import { writeFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { buildKitchen } from '../src/model/presets';
import { KitchenDrawing } from '../src/svg/KitchenDrawing';
import type { Finish } from '../src/model/types';

const M = { applianceColour: 'silver', tapColour: 'silver' } as const;
const sage: Finish = { colour: { name: 'Sage', hex: '#c5ccb9' }, handle: 'PULL', railSize: 60, ...M };
const oak: Finish = { colour: { name: 'Oak', hex: '#b79b6e', isOak: true }, handle: 'CUP', railSize: 60, ...M };
const navy: Finish = { colour: { name: 'Inkwell', hex: '#2c2e39' }, handle: 'PULL', railSize: 12, ...M };
const white: Finish = { colour: { name: 'White', hex: '#eeeeee' }, handle: 'KNOB', railSize: 20, ...M };

// A classic-shaker kitchen with an oven housing swapped in, to preview specials.
const ovenDemo = buildKitchen('lshape', 'large', 'classic-shaker', sage);
const tall = ovenDemo.runs[0].slots.find((s) => s.type === 'tall');
if (tall) { tall.applianceType = 'oven'; tall.unitKey = 'BUILT IN OVEN'; tall.label = 'Oven housing'; }

// Feature demo: glass wall cupboards (plain + reeded), bracket shelf, black appliances.
const featureDemo = buildKitchen('lshape', 'large', 'classic-shaker', { ...sage, applianceColour: 'black', tapColour: 'black' });
const wallUnits = featureDemo.runs[0].slots.filter((s) => s.type === 'wall');
if (wallUnits[0]) wallUnits[0].glass = 'reeded';
if (wallUnits[1]) wallUnits[1].glass = 'plain';
const shelf = featureDemo.runs[1].slots.find((s) => s.type === 'shelf' && s.shelfKind);
if (shelf) shelf.shelfKind = 'bracket';

const samples = [
  ['classic-shaker-lshape', buildKitchen('lshape', 'medium', 'classic-shaker', sage)],
  ['oak-lshape', buildKitchen('lshape', 'medium', 'classic-shaker', oak)],
  ['modern-single', buildKitchen('single', 'large', 'modern', navy)],
  ['modern-inset-lshape', buildKitchen('lshape', 'large', 'modern-inset', white)],
  ['oven-demo', ovenDemo],
  ['feature-demo', featureDemo],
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
