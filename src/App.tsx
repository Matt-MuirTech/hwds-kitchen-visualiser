// Top-level wizard: Layout → Size → Style → Finish → Estimate.
// Holds the in-progress Selection; the drawing and price are derived from it.

import { useMemo, useState } from 'react';
import type { AppConfig } from './config';
import { buildKitchen, defaultFinish } from './model/presets';
import { KitchenDrawing } from './svg/KitchenDrawing';
import { Stepper } from './ui/Stepper';
import { EstimateStep } from './ui/EstimateStep';
import { FinishStep, LayoutStep, SizeStep, StyleStep } from './ui/steps';
import { canDraw, type Selection } from './ui/selection';

const STEPS = ['Layout', 'Size', 'Style', 'Finish', 'Estimate'];

interface Props {
  config: AppConfig;
}

export default function App({ config }: Props) {
  const [step, setStep] = useState(0);
  const [sel, setSel] = useState<Selection>({});

  const set = (patch: Partial<Selection>) => setSel((s) => ({ ...s, ...patch }));

  // The live kitchen, once we have layout + size.
  const kitchen = useMemo(() => {
    if (!canDraw(sel)) return null;
    return buildKitchen(sel.layoutId, sel.size, sel.style ?? 'modern', sel.finish ?? defaultFinish(), sel.island);
  }, [sel]);

  const canProceed = [
    sel.layoutId != null,
    sel.size != null,
    sel.style != null,
    true, // finish has sensible defaults
  ];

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
          {step === 4 && kitchen && <EstimateStep kitchen={kitchen} apiUrl={config.apiUrl} />}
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
