// The ONE interface that changes between environments (docs/Tech-Setup.md §4).
// Local/dev: log to the console. Production: POST to the Render endpoint, which
// stores the lead and forwards it into HollyWoodApp. Nothing else in the app
// knows or cares where leads go.

import type { Finish, LayoutId, Size, Style } from '../model/types';

export interface LeadContact {
  name: string;
  email: string;
  phone: string;
  area: string;
}

/** Everything captured with a lead: the design spec, the price, and the contact. */
export interface LeadSpec {
  contact: LeadContact;
  design: {
    layoutId: LayoutId;
    size: Size;
    style: Style;
    finish: Finish;
    island?: { size: Size };
  };
  price: {
    currency: string;
    total: number;
    subtotal: number;
    vat: number;
  };
  submittedAt: string; // ISO timestamp
}

export interface SubmitResult {
  ok: boolean;
  message: string;
}

/**
 * Submit a lead. If `apiUrl` is empty we're in stub mode (local dev): log and
 * resolve ok. Otherwise POST the spec as JSON.
 */
export async function submitLead(spec: LeadSpec, apiUrl: string): Promise<SubmitResult> {
  if (!apiUrl) {
    // Stub mode — prove the loop without a backend.
    // eslint-disable-next-line no-console
    console.info('[hwds-kitchen-visualiser] lead captured (stub):', spec);
    return { ok: true, message: 'Thanks — your details are with us (demo mode).' };
  }

  try {
    const res = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(spec),
    });
    if (!res.ok) {
      return { ok: false, message: `Submission failed (${res.status}). Please try again.` };
    }
    return { ok: true, message: 'Thanks — a designer will be in touch shortly.' };
  } catch {
    return { ok: false, message: 'Network error — please try again.' };
  }
}
