import { useState } from "react";
import { useI18n } from "../lib/i18n";
import { useSeo } from "../lib/seo";
import { useCart } from "../lib/cart";
import { waLink } from "../lib/site";
import { clean, money } from "../lib/text";
import { orderMessage, type Payment } from "../lib/whatsapp";
import { Button, ExtButton, Icon, LinkButton, Quantity, useToast } from "../components/ui";
import { Pic } from "../components/Media";
import { PayNote } from "../components/PayNote";

export default function Checkout() {
  const { t, l, lang, path } = useI18n();
  const c = useCart();
  const toast = useToast();
  useSeo({ title: t.seo.checkoutT, description: t.seo.homeD, path: "/checkout", lang, noindex: true });
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [pay, setPay] = useState<Payment>("full");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const nameErr = name.length > 60 ? t.checkout.nameTooLong : "";
  const notesErr = notes.length > 500 ? t.checkout.notesTooLong : "";
  const message = orderMessage(lang, c.lines, pay, clean(name, 60) || undefined, clean(notes, 500) || undefined);
  const url = waLink(message);

  if (c.lines.length === 0 && !sent) {
    return (
      <div className="wrap narrow"><div className="empty"><Icon name="bag" size={40} /><h1>{t.checkout.emptyTitle}</h1><p>{t.checkout.emptyText}</p><LinkButton to={path("/shop")} variant="primary">{t.cart.continue}</LinkButton></div></div>
    );
  }
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (nameErr || notesErr) return;
    setBusy(true);
    window.open(url, "_blank", "noopener,noreferrer");
    window.setTimeout(() => { setBusy(false); setSent(true); window.scrollTo({ top: 0 }); }, 400);
  };
  const copy = async () => { try { await navigator.clipboard.writeText(message); toast(t.checkout.copied, "copy"); } catch { toast(t.product.copyFail, "info"); } };

  if (sent) {
    return (
      <div className="wrap narrow">
        <div className="done" role="status">
          <span className="done__ic"><Icon name="wa" size={28} /></span>
          <h1>{t.checkout.doneTitle}</h1>
          <p>{t.checkout.doneText}</p>
          <div className="done__actions">
            <ExtButton variant="primary" icon="wa" href={url} target="_blank" rel="noopener noreferrer">{t.checkout.doneOpen}</ExtButton>
            <Button variant="outline" icon="copy" onClick={copy}>{t.checkout.copy}</Button>
          </div>
          <div className="done__actions">
            <Button variant="quiet" onClick={() => setSent(false)}>{t.checkout.doneEdit}</Button>
            <Button variant="quiet" onClick={() => { c.clear(); toast(t.cart.cleared, "trash"); }}>{t.checkout.doneClear}</Button>
            <LinkButton variant="quiet" to={path("/shop")}>{t.checkout.doneBack}</LinkButton>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="wrap checkout">
      <header className="pagehead"><h1>{t.checkout.title}</h1><p>{t.checkout.intro}</p></header>
      <div className="checkout__grid">
        <form onSubmit={submit} noValidate className="form card-surface">
          <div className={`field${nameErr ? " has-error" : ""}`}>
            <label htmlFor="co-name">{t.checkout.name}</label>
            <input id="co-name" autoComplete="name" value={name} placeholder={t.checkout.namePh} onChange={(e) => setName(e.target.value)} aria-invalid={!!nameErr} aria-describedby={nameErr ? "co-name-e" : undefined} />
            {nameErr && <p className="field__err" id="co-name-e" role="alert">{nameErr}</p>}
          </div>
          <fieldset className="field"><legend>{t.checkout.payment}</legend>
            <div className="seg">
              {(["full", "deposit"] as Payment[]).map((v) => (
                <label key={v} className="chip chip--lg"><input type="radio" name="pay" checked={pay === v} onChange={() => setPay(v)} /><span>{t.pay[v]}</span></label>
              ))}
            </div>
            <PayNote compact />
          </fieldset>
          <div className={`field${notesErr ? " has-error" : ""}`}>
            <label htmlFor="co-notes">{t.checkout.notes}</label>
            <textarea id="co-notes" rows={3} value={notes} placeholder={t.checkout.notesPh} onChange={(e) => setNotes(e.target.value)} aria-invalid={!!notesErr} aria-describedby={notesErr ? "co-notes-e" : undefined} />
            {notesErr && <p className="field__err" id="co-notes-e" role="alert">{notesErr}</p>}
          </div>
          <p className="muted small">{t.pay.limited} {t.pay.reservation}</p>
          <Button type="submit" variant="primary" size="lg" block icon="wa" disabled={busy}>{busy ? t.checkout.sending : t.checkout.send}</Button>
          <details className="preview"><summary>{t.checkout.preview}</summary><pre dir="auto">{message}</pre>
            <Button variant="quiet" icon="copy" onClick={copy}>{t.checkout.copy}</Button></details>
        </form>
        <aside className="summary card-surface" aria-label={t.cart.title}>
          <h2>{t.cart.title}</h2>
          <ul className="lines">
            {c.lines.map((ln) => {
              const key = c.keyOf({ id: ln.product.id, variation: ln.variation });
              const v = ln.variation && ln.product.variations?.find((x) => x.id === ln.variation);
              return (
                <li key={key} className="line">
                  <div className="line__img"><Pic k={ln.product.images[0]} alt={l(ln.product.alts[0])} sizes="72px" /></div>
                  <div className="line__main">
                    <p className="line__name">{l(ln.product.name)}</p>
                    {v && <p className="line__var">{l(v.label)}</p>}
                    <p className="price"><span className="price__n">{money((ln.product.price ?? 0) * ln.qty, lang)}</span> <span className="price__u">× {ln.qty}</span></p>
                    <div className="line__row"><Quantity value={ln.qty} onChange={(n) => c.setQty(key, n)} />
                      <button type="button" className="linkbtn" onClick={() => c.remove(key)}><Icon name="trash" size={16} />{t.cart.remove}</button></div>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="sub"><span>{t.cart.subtotal}</span><strong className="price__n">{money(c.subtotal, lang)}</strong></div>
        </aside>
      </div>
    </div>
  );
}
