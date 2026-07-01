// UnitEditor — the popup shown when a user taps a unit. Lets them swap the unit
// type, change its width, and toggle an oak-fronts accent. Reports changes up as
// a slot patch; the model owns the truth, the drawing re-renders from it.

import { compatibleUnits, unitByKey } from '../model/units';
import type { Slot } from '../model/types';

export interface SlotPatch {
  unitKey?: string;
  label?: string;
  type?: Slot['type'];
  applianceType?: Slot['applianceType'];
  widthMm?: number;
  oakFronts?: boolean;
  glass?: 'plain' | 'reeded';
  shelfKind?: 'floating' | 'bracket';
}

interface Props {
  slot: Slot;
  onPatch: (patch: SlotPatch) => void;
  onClose: () => void;
}

export function UnitEditor({ slot, onPatch, onClose }: Props) {
  const options = compatibleUnits(slot.type);
  const current = unitByKey(slot.unitKey);
  const widths = current?.widthsMm ?? [300, 400, 500, 600, 800, 900, 1000];

  function swap(key: string) {
    const u = unitByKey(key);
    if (!u) return;
    onPatch({
      unitKey: u.key,
      label: u.label,
      type: u.slotType,
      applianceType: u.applianceType,
      // snap width to the new type's nearest allowed width
      widthMm: nearest(u.widthsMm, slot.widthMm),
    });
  }

  return (
    <div className="editor">
      <div className="editor-head">
        <strong>{slot.label ?? 'Unit'}</strong>
        <button className="editor-close" onClick={onClose} aria-label="Close">×</button>
      </div>

      {slot.type !== 'shelf' && (
        <>
          <div className="field-block">
            <h3>Swap unit</h3>
            <div className="editor-grid">
              {options.map((u) => (
                <button key={u.key} className={`pill ${slot.unitKey === u.key ? 'selected' : ''}`} onClick={() => swap(u.key)}>
                  {u.label}
                </button>
              ))}
            </div>
          </div>

          <div className="field-block">
            <h3>Width</h3>
            <div className="pills">
              {widths.map((w) => (
                <button key={w} className={`pill ${slot.widthMm === w ? 'selected' : ''}`} onClick={() => onPatch({ widthMm: w })}>
                  {w}mm
                </button>
              ))}
            </div>
          </div>

          <div className="field-block">
            <h3>Oak accent</h3>
            <button className={`pill ${slot.oakFronts ? 'selected' : ''}`} onClick={() => onPatch({ oakFronts: !slot.oakFronts })}>
              {slot.oakFronts ? '✓ Oak fronts on this unit' : 'Make this unit’s fronts oak'}
            </button>
            <small>Oak doors/drawer fronts on this one unit, even on a painted kitchen.</small>
          </div>
        </>
      )}

      {slot.type === 'wall' && (
        <div className="field-block">
          <h3>Glass &amp; shelves</h3>
          <div className="pills">
            <button className={`pill ${!slot.glass ? 'selected' : ''}`} onClick={() => onPatch({ glass: undefined })}>Solid</button>
            <button className={`pill ${slot.glass === 'plain' ? 'selected' : ''}`} onClick={() => onPatch({ glass: 'plain' })}>Plain glass</button>
            <button className={`pill ${slot.glass === 'reeded' ? 'selected' : ''}`} onClick={() => onPatch({ glass: 'reeded' })}>Reeded glass</button>
            <button className="pill" onClick={() => onPatch({ type: 'shelf', shelfKind: 'floating', glass: undefined, unitKey: undefined, label: 'Oak floating shelf' })}>Open shelf</button>
          </div>
          <small>Glass cupboards use a chunkier rail (min 40mm) automatically.</small>
        </div>
      )}

      {slot.type === 'shelf' && (
        <div className="field-block">
          <h3>Shelf</h3>
          <div className="pills">
            <button className={`pill ${slot.shelfKind === 'floating' ? 'selected' : ''}`} onClick={() => onPatch({ shelfKind: 'floating' })}>Floating</button>
            <button className={`pill ${slot.shelfKind === 'bracket' ? 'selected' : ''}`} onClick={() => onPatch({ shelfKind: 'bracket' })}>With brackets</button>
            <button className="pill" onClick={() => onPatch({ type: 'wall', unitKey: 'SINGLE DOOR TOP', label: 'Wall cupboard', shelfKind: undefined })}>Make cupboard</button>
          </div>
        </div>
      )}
    </div>
  );
}

function nearest(allowed: number[], target: number): number {
  return allowed.reduce((best, w) => (Math.abs(w - target) < Math.abs(best - target) ? w : best), allowed[0]);
}
