// Render smoke tests — render the SVG/UI components to static markup to catch
// runtime errors the pure-model tests can't (bad JSX, JSON import shape, etc.).
// renderToStaticMarkup needs no DOM, so these run in the node environment.

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { buildKitchen, defaultFinish } from '../model/presets';
import { styles } from '../model/catalogue';
import { KitchenDrawing } from '../svg/KitchenDrawing';
import { StyleExample } from '../svg/StyleExample';
import { EstimateStep } from './EstimateStep';

describe('render smoke', () => {
  it('KitchenDrawing renders an SVG with run labels for an L-shape', () => {
    const k = buildKitchen('lshape', 'large', 'shaker', defaultFinish());
    const html = renderToStaticMarkup(<KitchenDrawing kitchen={k} />);
    expect(html).toContain('<svg');
    expect(html).toContain('Wall A');
    expect(html).toContain('Wall B');
  });

  it('StyleExample renders the callout feature for each style', () => {
    for (const id of ['shaker', 'modern', 'inframe'] as const) {
      const html = renderToStaticMarkup(<StyleExample style={id} feature={styles[id].feature} />);
      expect(html).toContain('<svg');
      // first word of the feature should appear in the callout
      expect(html).toContain(styles[id].feature.split(' ')[0]);
    }
  });

  it('EstimateStep renders the price, VAT and lead form', () => {
    const k = buildKitchen('single', 'medium', 'modern', defaultFinish());
    const html = renderToStaticMarkup(<EstimateStep kitchen={k} apiUrl="" />);
    expect(html).toContain('indicative');
    expect(html).toContain('VAT');
    expect(html).toMatch(/R\s/); // a rand-formatted figure
    expect(html).toContain('Send me this estimate');
  });
});
