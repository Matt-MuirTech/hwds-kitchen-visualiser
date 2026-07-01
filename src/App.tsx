// Top-level wizard: Layout → Size → Style → Finish → Design → Estimate.
// Selection drives the auto-designed kitchen; the Design step lets the user tap
// units to override them, producing an `edited` kitchen the Estimate prices.

import { useEffect, useMemo, useState } from 'react';
import type { AppConfig } from './config';
import { buildKitchen, defaultFinish } from './model/presets';
import type { Kitchen } from './model/types';
import { KitchenDrawing } from './svg/KitchenDrawing';
import { Stepper } from './ui/Stepper';
import { EstimateStep } from './ui/EstimateStep';
import { DesignStep } from './ui/DesignStep';
import { FinishStep, LayoutStep, SizeStep, StyleStep } from './ui/steps';
import type { SlotPatch } from './ui/UnitEditor';
import { canDraw, type Selection } from './ui/selection';

const STEPS = ['Layout', 'Size', 'Style', 'Finish', 'Design', 'Estimate'];

interface Props {
  config: AppConfig;
}

export default function App({ config }: Props) {
  const [step, setStep] = useState(0);
  const [sel, setSel] = useState<Selection>({});
  const [edited, setEdited] = useState<Kitchen | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | undefined>();

  const set = (patch: Partial<Selection>) => setSel((s) => ({ ...s, ...patch }));

  // The auto-designed kitchen from the current selection (layout + size + finish).
  const derived = useMemo(() => {
    if (!canDraw(sel)) return null;
    return buildKitchen(sel.layoutId, sel.size, sel.style ?? 'modern', sel.finish ?? defaultFinish(), sel.island);
  }, [sel]);

  // Whole-kitchen choices (style/finish) keep flowing into an edited kitchen.
  useEffect(() => {
    if (edited && derived) setEdited((e) => (e ? { ...e, style: derived.style, finish: derived.finish } : e));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel.style, sel.finish]);

  const kitchen = edited ?? derived;

  function patchSlot(runId: string, slotId: string, patch: SlotPatch) {
    setEdited((prev) => {
      const board = prev ?? (derived ? structuredClone(derived) : null);
      if (!board) return prev;
      return {
        ...board,
        runs: board.runs.map((r) =>
          r.id !== runId ? r : { ...r, slots: r.slots.map((s) => (s.id === slotId ? { ...s, ...patch } : s)) },
        ),
      };
    });
  }

  const canProceed = [sel.layoutId != null, sel.size != null, sel.style != null, true, true];
  const showPreview = step >= 1 && step <= 3 && kitchen != null;

  return (
    <div className="hwds-kv">
      <h1>Design your kitchen</h1>
      <p className="lede">Pick a layout, size and finish for an indicative price — no showroom visit needed.</p>

      <Stepper steps={STEPS} current={step} />

      <div className={`stage ${showPreview ? 'with-preview' : ''}`}>
        <div>
          {step === 0 && <LayoutStep sel={sel} set={set} />}
          {step === 1 && <SizeStep sel={sel} set={set} />}
          {step === 2 && <StyleStep sel={sel} set={set} />}
          {step === 3 && <FinishStep sel={sel} set={set} />}
          {step === 4 && kitchen && (
            <DesignStep
              kitchen={kitchen}
              selectedSlotId={selectedSlotId}
              onSelectSlot={(_runId, slotId) => setSelectedSlotId(slotId)}
              onClearSelection={() => setSelectedSlotId(undefined)}
              onPatchSlot={patchSlot}
              onReset={() => { setEdited(null); setSelectedSlotId(undefined); }}
            />
          )}
          {step === 5 && kitchen && <EstimateStep kitchen={kitchen} apiUrl={config.apiUrl} />}
        </div>

        {showPreview && (
          <div className="preview">
            <h3>Live preview</h3>
            <KitchenDrawing kitchen={kitchen} />
          </div>
        )}
      </div>

      <div className="nav">
        <button className="btn ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
          ← Back
        </button>
        {step < STEPS.length - 1 && (
          <button className="btn primary" onClick={() => setStep((s) => s + 1)} disabled={!canProceed[step]}>
            Next →
          </button>
        )}
      </div>
    </div>
  );
}
