import {
  createContext, forwardRef, useCallback, useContext, useEffect, useId, useMemo, useRef, useState,
  type ButtonHTMLAttributes, type ReactNode, type MouseEvent as RMouseEvent,
} from "react";
import { Link, type LinkProps } from "react-router-dom";
import { useI18n } from "../lib/i18n";

/* ---------- icons (single consistent 24px / 1.6 stroke set) ---------- */
const P: Record<string, ReactNode> = {
  bag: <><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></>,
  menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" /></>,
  moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  trash: <><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13M9 7V4h6v3" /></>,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  filter: <><path d="M4 6h16M7 12h10M10 18h4" /></>,
  copy: <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h9" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
  up: <path d="m6 15 6-6 6 6" />,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18" /></>,
  left: <path d="m15 6-6 6 6 6" />,
  right: <path d="m9 6 6 6-6 6" />,
  wa: <path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5Zm-3 4.4c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.2-.2.3 0 .6.5.9 1.4 1.8 2.5 2.3.3.1.5.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.2.1.4.2.4.4 0 .5-.2 1.1-.7 1.5-.5.4-1.1.6-1.9.5-3.1-.5-5.5-3-6.2-5.1-.3-.8-.1-1.6.3-2.1Z" />,
};
export function Icon({ name, size = 20, className }: { name: keyof typeof P | string; size?: number; className?: string }) {
  const filled = name === "wa";
  return (
    <svg className={`icon ${className ?? ""}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false"
      fill={filled ? "currentColor" : "none"} stroke={filled ? "none" : "currentColor"} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {P[name]}
    </svg>
  );
}

/* ---------- buttons ---------- */
type Variant = "primary" | "ghost" | "outline" | "quiet";
interface BtnBase { variant?: Variant; size?: "md" | "lg" | "sm"; block?: boolean; icon?: string; children?: ReactNode }
const cls = (v: Variant = "primary", s = "md", block?: boolean, extra?: string) => `btn btn--${v} btn--${s}${block ? " btn--block" : ""}${extra ? " " + extra : ""}`;

export const Button = forwardRef<HTMLButtonElement, BtnBase & ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ variant, size, block, icon, children, className, type = "button", ...rest }, ref) => (
    <button ref={ref} type={type} className={cls(variant, size, block, className)} {...rest}>
      {icon && <Icon name={icon} size={18} />}<span>{children}</span>
    </button>
  ),
);
Button.displayName = "Button";

export function LinkButton({ variant, size, block, icon, children, className, ...rest }: BtnBase & LinkProps) {
  return (
    <Link className={cls(variant, size, block, className)} {...rest}>
      {icon && <Icon name={icon} size={18} />}<span>{children}</span>
    </Link>
  );
}
export function ExtButton({ variant, size, block, icon, children, className, href, ...rest }: BtnBase & { href: string; className?: string; target?: string; rel?: string; onClick?: (e: RMouseEvent) => void }) {
  return (
    <a className={cls(variant, size, block, className)} href={href} {...rest}>
      {icon && <Icon name={icon} size={18} />}<span>{children}</span>
    </a>
  );
}
export function IconButton({ icon, label, className, ...rest }: { icon: string; label: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={`iconbtn ${className ?? ""}`} aria-label={label} title={label} {...rest}>
      <Icon name={icon} size={20} />
    </button>
  );
}

/* ---------- dialog (native <dialog>: focus trap, Esc, inert page) ---------- */
export function Dialog({ open, onClose, title, variant = "center", children, origin, labelledBy }: {
  open: boolean; onClose: () => void; title: string; variant?: "center" | "drawer" | "sheet"; children: ReactNode;
  origin?: { x: number; y: number } | null; labelledBy?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [mounted, setMounted] = useState(open);
  const id = useId();
  const { t } = useI18n();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open) {
      setMounted(true);
      if (!d.open) {
        if (origin) {
          // approximate the panel box (centered) so it grows out of the element that opened it
          const pw = Math.min(560, window.innerWidth - 32), ph = Math.min(window.innerHeight * 0.8, 520);
          d.style.setProperty("--tox", `${Math.round(origin.x - (window.innerWidth / 2 - pw / 2))}px`);
          d.style.setProperty("--toy", `${Math.round(origin.y - (window.innerHeight / 2 - ph / 2))}px`);
        }
        d.classList.remove("is-closing");
        d.showModal();
        document.documentElement.classList.add("scroll-lock");
      }
    } else if (d.open) {
      d.classList.add("is-closing");
      const done = () => { d.close(); d.classList.remove("is-closing"); setMounted(false); document.documentElement.classList.remove("scroll-lock"); };
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) done(); else { const t = window.setTimeout(done, 200); return () => window.clearTimeout(t); }
    }
  }, [open, origin]);
  useEffect(() => () => document.documentElement.classList.remove("scroll-lock"), []);

  return (
    <dialog ref={ref} className={`dlg dlg--${variant}`} aria-labelledby={labelledBy ?? id}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onMouseDown={(e) => { if (e.target === ref.current) onClose(); }}>
      {mounted && (
        <div className="dlg__panel">
          <header className="dlg__head">
            <h2 id={id} className="dlg__title">{title}</h2>
            <IconButton icon="close" label={t.ui.close} onClick={onClose} />
          </header>
          <div className="dlg__body">{children}</div>
        </div>
      )}
    </dialog>
  );
}

/* ---------- popover ---------- */
export function Popover({ label, trigger, children, align = "start" }: { label: string; trigger: ReactNode; children: ReactNode; align?: "start" | "end" }) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const id = useId();
  const close = useCallback(() => { setClosing(true); window.setTimeout(() => { setOpen(false); setClosing(false); }, 120); }, []);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) close(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { close(); root.current?.querySelector("button")?.focus(); } };
    document.addEventListener("mousedown", onDoc); document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onKey); };
  }, [open, close]);
  return (
    <span className="pop" ref={root}>
      <button type="button" className="pop__btn" aria-label={label} aria-expanded={open} aria-controls={id} onClick={() => (open ? close() : setOpen(true))}>{trigger}</button>
      {open && <div id={id} role="dialog" aria-label={label} className={`pop__panel pop__panel--${align}${closing ? " is-closing" : ""}`}>{children}</div>}
    </span>
  );
}

/* ---------- dropdown (select-only listbox) ---------- */
export function Dropdown<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  const cur = options.find((o) => o.value === value) ?? options[0];
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);
  const choose = (i: number) => { onChange(options[i].value); setOpen(false); root.current?.querySelector("button")?.focus(); };
  const onKey = (e: React.KeyboardEvent) => {
    if (!open && ["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); setActive(Math.max(0, options.findIndex((o) => o.value === value))); setOpen(true); return; }
    if (!open) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % options.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a - 1 + options.length) % options.length); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(options.length - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(active); }
    else if (e.key === "Escape" || e.key === "Tab") setOpen(false);
  };
  return (
    <div className="dd" ref={root} onKeyDown={onKey}>
      <span className="dd__label" id={`${id}-l`}>{label}</span>
      <button type="button" className="dd__btn" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-lb`} aria-labelledby={`${id}-l`}
        aria-activedescendant={open ? `${id}-o${active}` : undefined} onClick={() => { setActive(Math.max(0, options.findIndex((o) => o.value === value))); setOpen(!open); }}>
        <span>{cur.label}</span><Icon name="chevron" size={16} />
      </button>
      {open && (
        <ul className="dd__list" role="listbox" id={`${id}-lb`} aria-labelledby={`${id}-l`}>
          {options.map((o, i) => (
            <li key={o.value} id={`${id}-o${i}`} role="option" aria-selected={o.value === value} className={i === active ? "is-active" : ""}
              onMouseEnter={() => setActive(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => choose(i)} style={{ ["--i" as string]: i }}>
              <span>{o.label}</span>{o.value === value && <Icon name="check" size={16} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------- combobox (autocomplete search) ---------- */
export interface Suggestion { id: string; label: string; hint?: string; img?: ReactNode; href?: string }
export function ComboBox({ label, placeholder, value, onChange, onSubmit, onPick, suggestions, clearLabel, listLabel, emptyLabel, autoFocus }: {
  label: string; placeholder: string; value: string; onChange: (v: string) => void; onSubmit: (v: string) => void;
  onPick?: (s: Suggestion) => void; suggestions: Suggestion[]; clearLabel: string; listLabel: string; emptyLabel: string; autoFocus?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const showList = open && value.trim().length > 0;
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => Math.min(suggestions.length - 1, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(-1, a - 1)); }
    else if (e.key === "Escape") { if (open) { e.stopPropagation(); setOpen(false); } else if (value) onChange(""); }
    else if (e.key === "Enter") {
      e.preventDefault();
      if (showList && active >= 0 && suggestions[active]) { onPick?.(suggestions[active]); setOpen(false); }
      else { onSubmit(value); setOpen(false); }
    }
  };
  return (
    <div className="combo" role="search">
      <label className="sr-only" htmlFor={`${id}-i`}>{label}</label>
      <Icon name="search" size={18} className="combo__icon" />
      <input ref={input} id={`${id}-i`} className="combo__input" type="search" inputMode="search" enterKeyHint="search" autoComplete="off" autoFocus={autoFocus}
        placeholder={placeholder} value={value} role="combobox" aria-expanded={showList} aria-controls={`${id}-lb`} aria-autocomplete="list"
        aria-activedescendant={showList && active >= 0 ? `${id}-o${active}` : undefined} maxLength={80}
        onChange={(e) => { onChange(e.target.value); setOpen(true); setActive(-1); }} onFocus={() => setOpen(true)} onBlur={() => window.setTimeout(() => setOpen(false), 120)} onKeyDown={onKey} />
      {value && <button type="button" className="combo__clear" aria-label={clearLabel} onMouseDown={(e) => e.preventDefault()} onClick={() => { onChange(""); input.current?.focus(); }}><Icon name="close" size={16} /></button>}
      {showList && (
        <ul className="combo__list" id={`${id}-lb`} role="listbox" aria-label={listLabel}>
          {suggestions.length === 0 && <li className="combo__empty" role="presentation">{emptyLabel}</li>}
          {suggestions.map((s, i) => (
            <li key={s.id} id={`${id}-o${i}`} role="option" aria-selected={i === active} className={i === active ? "is-active" : ""}
              onMouseEnter={() => setActive(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => { onPick?.(s); setOpen(false); }}>
              {s.img}<span className="combo__txt"><span>{s.label}</span>{s.hint && <small>{s.hint}</small>}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------- quantity selector ---------- */
export function Quantity({ value, onChange, min = 1, max = 99, label }: { value: number; onChange: (n: number) => void; min?: number; max?: number; label?: string }) {
  const { t } = useI18n();
  return (
    <div className="qty" role="group" aria-label={label ?? t.product.qty}>
      <button type="button" aria-label={t.product.dec} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}><Icon name="minus" size={16} /></button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label={t.product.inc} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}><Icon name="plus" size={16} /></button>
    </div>
  );
}

/* ---------- accordion ---------- */
export function Accordion({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const id = useId();
  return (
    <div className="acc">
      {items.map((it, i) => (
        <div className="acc__item" key={i}>
          <h3>
            <button type="button" aria-expanded={open === i} aria-controls={`${id}-p${i}`} id={`${id}-b${i}`} onClick={() => setOpen(open === i ? null : i)}>
              <span>{it.q}</span><Icon name="chevron" size={18} />
            </button>
          </h3>
          <div className="acc__panel" id={`${id}-p${i}`} role="region" aria-labelledby={`${id}-b${i}`} data-open={open === i}>
            <div><p>{it.a}</p></div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- toast ---------- */
interface ToastItem { id: number; text: string; icon?: string }
const ToastCtx = createContext<(text: string, icon?: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const [leaving, setLeaving] = useState<number[]>([]);
  const n = useRef(0);
  const push = useCallback((text: string, icon = "check") => {
    const id = ++n.current;
    setItems((x) => [...x.slice(-2), { id, text, icon }]);
    window.setTimeout(() => setLeaving((l) => [...l, id]), 2600);
    window.setTimeout(() => { setItems((x) => x.filter((i) => i.id !== id)); setLeaving((l) => l.filter((i) => i !== id)); }, 2800);
  }, []);
  const val = useMemo(() => push, [push]);
  return (
    <ToastCtx.Provider value={val}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((i) => (
          <div key={i.id} className={`toast${leaving.includes(i.id) ? " is-leaving" : ""}`}><Icon name={i.icon ?? "check"} size={18} /><span>{i.text}</span></div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export const Skeleton = ({ h = 120 }: { h?: number }) => <div className="skeleton" style={{ height: h }} aria-hidden="true" />;
