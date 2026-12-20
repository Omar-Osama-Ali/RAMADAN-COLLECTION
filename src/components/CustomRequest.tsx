import { useState } from "react";
import { useI18n } from "../lib/i18n";
import { waLink } from "../lib/site";
import { clean } from "../lib/text";
import { customRequestMessage } from "../lib/whatsapp";
import { Button, Dialog, Icon } from "./ui";

export function CustomRequestDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, lang } = useI18n();
  const [f, setF] = useState({ name: "", desc: "", extra: "", image: false });
  const [err, setErr] = useState<{ name?: string; desc?: string }>({});
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = clean(f.name, 120), desc = clean(f.desc, 600), extra = clean(f.extra, 500);
    const er: typeof err = {};
    if (!name) er.name = t.custom.errName;
    if (!desc) er.desc = t.custom.errDesc;
    setErr(er);
    if (er.name || er.desc) { (document.getElementById(er.name ? "cr-name" : "cr-desc") as HTMLElement | null)?.focus(); return; }
    window.open(waLink(customRequestMessage(lang, { name, description: desc, extra, image: f.image })), "_blank", "noopener,noreferrer");
    onClose();
  };
  return (
    <Dialog open={open} onClose={onClose} title={t.custom.dialogTitle}>
      <form onSubmit={submit} noValidate className="form">
        <p className="muted small">{t.custom.hint}</p>
        <div className={`field${err.name ? " has-error" : ""}`}>
          <label htmlFor="cr-name">{t.custom.name}</label>
          <input id="cr-name" value={f.name} maxLength={120} placeholder={t.custom.namePh} aria-invalid={!!err.name} aria-describedby={err.name ? "cr-name-e" : undefined}
            onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="off" />
          {err.name && <p className="field__err" id="cr-name-e" role="alert">{err.name}</p>}
        </div>
        <div className={`field${err.desc ? " has-error" : ""}`}>
          <label htmlFor="cr-desc">{t.custom.desc}</label>
          <textarea id="cr-desc" rows={3} value={f.desc} maxLength={600} placeholder={t.custom.descPh} aria-invalid={!!err.desc} aria-describedby={err.desc ? "cr-desc-e" : undefined}
            onChange={(e) => setF({ ...f, desc: e.target.value })} />
          {err.desc && <p className="field__err" id="cr-desc-e" role="alert">{err.desc}</p>}
        </div>
        <div className="field">
          <label htmlFor="cr-extra">{t.custom.extra}</label>
          <textarea id="cr-extra" rows={2} value={f.extra} maxLength={500} onChange={(e) => setF({ ...f, extra: e.target.value })} />
        </div>
        <label className="check"><input type="checkbox" checked={f.image} onChange={(e) => setF({ ...f, image: e.target.checked })} /><span>{t.custom.image}</span></label>
        <div className="dlg__actions"><Button type="submit" variant="primary" icon="wa">{t.custom.send}</Button></div>
      </form>
    </Dialog>
  );
}

export function CustomRequestSection() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <section className="custom wrap" aria-labelledby="custom-h">
      <div className="custom__in">
        <Icon name="search" size={28} className="custom__ic" />
        <div>
          <h2 id="custom-h">{t.custom.title}</h2>
          <p>{t.custom.text}</p>
          <p className="muted">{t.custom.examples}</p>
        </div>
        <Button variant="primary" size="lg" icon="wa" onClick={() => setOpen(true)}>{t.custom.cta}</Button>
      </div>
      <CustomRequestDialog open={open} onClose={() => setOpen(false)} />
    </section>
  );
}
