// The five wizard steps. Each is a presentational component that reads the
// current Selection and reports changes up to App. The live KitchenDrawing is
// rendered by App in the preview pane, so these steps stay focused on choices.

import {
  availableLayoutIds,
  colours,
  handleIds,
  handles,
  layouts,
  railSizes,
  sizes,
  styleIds,
  styles,
} from '../model/catalogue';
import { buildKitchen, defaultFinish } from '../model/presets';
import type { HandleType, LayoutId, MetalFinish, RailSize, Size, Style } from '../model/types';
import { KitchenDrawing } from '../svg/KitchenDrawing';
import { StyleExample } from '../svg/StyleExample';
import type { Selection } from './selection';

const SIZE_BLURB: Record<Size, string> = {
  small: 'Compact — fewer units, ~2.4–3.0 m runs.',
  medium: 'Standard family kitchen, ~3.6–4.2 m runs.',
  large: 'More storage, larger runs, ~4.8 m+.',
};

export function LayoutStep({ sel, set }: StepProps) {
  return (
    <div>
      <h2>Choose your layout</h2>
      <p className="lede">Pick the shape closest to your room. You can refine it with a designer later.</p>
      <div className="grid cols-2">
        {availableLayoutIds.map((id) => (
          <button key={id} className={`card ${sel.layoutId === id ? 'selected' : ''}`} onClick={() => set({ layoutId: id })}>
            <div className="card-title">{layouts[id].name}</div>
            <small>{layouts[id].description}</small>
          </button>
        ))}
      </div>
    </div>
  );
}

export function SizeStep({ sel, set }: StepProps) {
  const layoutId = sel.layoutId as LayoutId;
  return (
    <div>
      <h2>Pick a size</h2>
      <p className="lede">Three set sizes for the {layouts[layoutId].name.toLowerCase()}. Choose the nearest to your space.</p>
      <div className="grid cols-3">
        {sizes.map((size) => {
          const k = buildKitchen(layoutId, size, sel.style ?? 'modern', defaultFinish());
          return (
            <button key={size} className={`card ${sel.size === size ? 'selected' : ''}`} onClick={() => set({ size })}>
              <div className="card-svg">
                <KitchenDrawing kitchen={k} />
              </div>
              <div className="card-title" style={{ textTransform: 'capitalize' }}>{size}</div>
              <small>{SIZE_BLURB[size]}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function StyleStep({ sel, set }: StepProps) {
  return (
    <div>
      <h2>Choose a door style</h2>
      <p className="lede">The door style sets the shape your colour, handles and oak are applied to.</p>
      <div className="grid cols-3">
        {styleIds.map((id) => {
          const info = styles[id];
          return (
            <button key={id} className={`card ${sel.style === id ? 'selected' : ''}`} onClick={() => set({ style: id })}>
              <div className="card-svg">
                <StyleExample style={id as Style} feature={info.feature} />
              </div>
              <div className="card-title">{info.name}</div>
              <small>{info.description}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function FinishStep({ sel, set }: StepProps) {
  const finish = sel.finish ?? defaultFinish();
  const update = (patch: Partial<typeof finish>) => set({ finish: { ...finish, ...patch } });

  return (
    <div>
      <h2>Finish options</h2>
      <p className="lede">These apply to the whole kitchen and update the drawing live.</p>

      <div className="field-block">
        <h3>Colour</h3>
        <div className="swatches">
          {colours.map((c) => (
            <div key={c.name} style={{ textAlign: 'center' }}>
              <button
                className={`swatch ${finish.colour.name === c.name ? 'selected' : ''}`}
                style={{ background: c.hex }}
                title={c.name}
                aria-label={c.name}
                onClick={() => update({ colour: { name: c.name, hex: c.hex, ...(c.isOak ? { isOak: true } : {}) } })}
              />
              <div className="swatch-name">{c.name}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="field-block">
        <h3>Handles</h3>
        <div className="pills">
          {handleIds.map((h) => (
            <button key={h} className={`pill ${finish.handle === h ? 'selected' : ''}`} onClick={() => update({ handle: h as HandleType })} title={handles[h].description}>
              {handles[h].name}
            </button>
          ))}
        </div>
      </div>

      <div className="field-block">
        <h3>Shaker rail size</h3>
        <div className="pills">
          {railSizes.map((r) => (
            <button key={r} className={`pill ${finish.railSize === r ? 'selected' : ''}`} onClick={() => update({ railSize: r as RailSize })}>
              {r}mm
            </button>
          ))}
        </div>
        <small>The width of the door's frame rail, applied across the kitchen. Glass cupboards always use at least 40mm.</small>
      </div>

      <div className="field-block">
        <h3>Appliances</h3>
        <div className="pills">
          {METALS.map((m) => (
            <button key={m.value} className={`pill ${finish.applianceColour === m.value ? 'selected' : ''}`} onClick={() => update({ applianceColour: m.value })}>
              <span className="metal-dot" style={{ background: m.hex }} /> {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="field-block">
        <h3>Taps &amp; accessories</h3>
        <div className="pills">
          {METALS.map((m) => (
            <button key={m.value} className={`pill ${finish.tapColour === m.value ? 'selected' : ''}`} onClick={() => update({ tapColour: m.value })}>
              <span className="metal-dot" style={{ background: m.hex }} /> {m.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const METALS: { value: MetalFinish; label: string; hex: string }[] = [
  { value: 'black', label: 'Black', hex: '#2a2a2c' },
  { value: 'silver', label: 'Silver', hex: '#c6ccd1' },
  { value: 'grey', label: 'Light grey', hex: '#9aa0a6' },
];

export interface StepProps {
  sel: Selection;
  set: (patch: Partial<Selection>) => void;
}
