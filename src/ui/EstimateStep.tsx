// Final step: the SVG drawing, the itemised indicative price (framed "from /
// confirmed on measure"), a summary of the picks, and the lead-capture form.

import { useState } from 'react';
import { handles, layouts, styles } from '../model/catalogue';
import { formatPrice, priceKitchen } from '../model/pricing';
import type { Kitchen } from '../model/types';
import { submitLead, type LeadContact } from '../lead/submitLead';
import { KitchenDrawing } from '../svg/KitchenDrawing';

interface Props {
  kitchen: Kitchen;
  apiUrl: string;
}

const OAK_LABEL = { none: 'Painted (no oak)', accents: 'Oak accents', full: 'Full oak' } as const;
const EMPTY: LeadContact = { name: '', email: '', phone: '', area: '' };

export function EstimateStep({ kitchen, apiUrl }: Props) {
  const price = priceKitchen(kitchen);
  const [contact, setContact] = useState<LeadContact>(EMPTY);
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const valid = contact.name.trim() !== '' && /\S+@\S+\.\S+/.test(contact.email);

  const onField = (k: keyof LeadContact) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setContact((c) => ({ ...c, [k]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || sending) return;
    setSending(true);
    setMsg(null);
    const res = await submitLead(
      {
        contact,
        design: {
          layoutId: kitchen.layoutId,
          size: kitchen.size,
          style: kitchen.style,
          finish: kitchen.finish,
          ...(kitchen.island ? { island: kitchen.island } : {}),
        },
        price: { currency: price.currency, total: price.total, subtotal: price.subtotal, vat: price.vat },
        submittedAt: new Date().toISOString(),
      },
      apiUrl,
    );
    setSending(false);
    setMsg({ ok: res.ok, text: res.message });
  }

  return (
    <div>
      <h2>Your kitchen estimate</h2>
      <div className="preview" style={{ marginBottom: 18 }}>
        <KitchenDrawing kitchen={kitchen} />
      </div>

      <div className="summary-chips">
        <span className="summary-chip">{layouts[kitchen.layoutId].name}</span>
        <span className="summary-chip" style={{ textTransform: 'capitalize' }}>{kitchen.size}</span>
        <span className="summary-chip">{styles[kitchen.style].name}</span>
        <span className="summary-chip">{kitchen.finish.colour.name}</span>
        <span className="summary-chip">{handles[kitchen.finish.handle].name}</span>
        <span className="summary-chip">{OAK_LABEL[kitchen.finish.oak]}</span>
      </div>

      <div className="price-from">From — indicative</div>
      <div className="price-head">{formatPrice(price.total, price.currency)}</div>

      <table className="lines">
        <tbody>
          {price.lines.map((l, i) => (
            <tr key={i}>
              <td>{l.label}</td>
              <td className="amt">{formatPrice(l.amount, price.currency)}</td>
            </tr>
          ))}
          <tr>
            <td>VAT (15%)</td>
            <td className="amt">{formatPrice(price.vat, price.currency)}</td>
          </tr>
          <tr className="total">
            <td>Total (incl. VAT)</td>
            <td className="amt">{formatPrice(price.total, price.currency)}</td>
          </tr>
        </tbody>
      </table>

      <div className="disclaimer">
        This is an indicative “from” price to help you budget — <strong>confirmed on measure</strong>. The final
        figure depends on your exact walls, appliances and finishes. Think of it as the start of the conversation,
        not a quote.
      </div>

      <h3>Leave your details and a designer will be in touch</h3>
      <form onSubmit={onSubmit}>
        <div className="row">
          <div>
            <label className="lbl" htmlFor="kv-name">Name *</label>
            <input id="kv-name" className="inp" value={contact.name} onChange={onField('name')} required />
          </div>
          <div>
            <label className="lbl" htmlFor="kv-email">Email *</label>
            <input id="kv-email" className="inp" type="email" value={contact.email} onChange={onField('email')} required />
          </div>
        </div>
        <div className="row">
          <div>
            <label className="lbl" htmlFor="kv-phone">Phone</label>
            <input id="kv-phone" className="inp" value={contact.phone} onChange={onField('phone')} />
          </div>
          <div>
            <label className="lbl" htmlFor="kv-area">Area / suburb</label>
            <input id="kv-area" className="inp" value={contact.area} onChange={onField('area')} />
          </div>
        </div>
        <button className="btn primary" type="submit" disabled={!valid || sending}>
          {sending ? 'Sending…' : 'Send me this estimate'}
        </button>
        {msg && <div className={`form-msg ${msg.ok ? 'ok' : 'err'}`}>{msg.text}</div>}
      </form>
    </div>
  );
}
