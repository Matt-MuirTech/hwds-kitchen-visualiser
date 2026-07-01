// DesignStep — the interactive "auto-design, then tap to tweak" screen. The
// kitchen starts auto-filled; tapping a unit opens the editor to swap it, resize
// it, or make its fronts oak. Shows how much of each wall is used vs its budget.

import type { Kitchen, Slot } from '../model/types';
import { KitchenDrawing } from '../svg/KitchenDrawing';
import { floorSlots } from '../model/presets';
import { UnitEditor, type SlotPatch } from './UnitEditor';

interface Props {
  kitchen: Kitchen;
  selectedSlotId?: string;
  onSelectSlot: (runId: string, slotId: string) => void;
  onClearSelection: () => void;
  onPatchSlot: (runId: string, slotId: string, patch: SlotPatch) => void;
  onReset: () => void;
}

export function DesignStep({ kitchen, selectedSlotId, onSelectSlot, onClearSelection, onPatchSlot, onReset }: Props) {
  let selected: { runId: string; slot: Slot } | undefined;
  for (const run of kitchen.runs) {
    const s = run.slots.find((sl) => sl.id === selectedSlotId);
    if (s) selected = { runId: run.id, slot: s };
  }

  return (
    <div>
      <h2>Your layout — tap any unit to change it</h2>
      <p className="lede">We’ve auto-designed a starting layout. Tap a cabinet to swap it, resize it, or make it oak.</p>

      <div className="design-canvas">
        <KitchenDrawing kitchen={kitchen} selectedSlotId={selectedSlotId} onSelectSlot={onSelectSlot} />
      </div>

      <div className="fit-row">
        {kitchen.runs.map((run) => {
          const used = floorSlots(run).reduce((a, s) => a + s.widthMm, 0);
          const over = used > run.lengthMm;
          const pct = Math.min(100, Math.round((used / run.lengthMm) * 100));
          return (
            <div key={run.id} className="fit-item">
              <div className="fit-label">
                Wall {run.wall}: {(used / 1000).toFixed(2)}m / {(run.lengthMm / 1000).toFixed(2)}m {over ? '⚠ over' : ''}
              </div>
              <div className="fit-bar">
                <div className={`fit-fill ${over ? 'over' : ''}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <button className="btn ghost" onClick={onReset} style={{ marginTop: 12 }}>↺ Reset to auto layout</button>

      {selected && (
        <UnitEditor
          slot={selected.slot}
          onPatch={(patch) => onPatchSlot(selected!.runId, selected!.slot.id, patch)}
          onClose={onClearSelection}
        />
      )}
    </div>
  );
}
