import { useI18n } from "../lib/i18n";
import { Icon, Popover } from "./ui";

/** The pricing / payment explanation required by the business (exact wording supplied in the brief). */
export function PayNote({ compact, showLimited }: { compact?: boolean; showLimited?: boolean }) {
  const { t } = useI18n();
  if (compact) {
    return (
      <p className="paynote paynote--compact">
        <Popover label={t.pay.infoLabel} trigger={<Icon name="info" size={18} />} align="end">
          <p>{t.pay.note}</p><p>{t.pay.limited}</p>
        </Popover>
        <span>{t.pay.note}</span>
      </p>
    );
  }
  return (
    <div className="paynote">
      <p><Icon name="info" size={18} /><span>{t.pay.note}</span></p>
      {showLimited && <p><Icon name="check" size={18} /><span>{t.pay.limited} {t.pay.reservation}</span></p>}
    </div>
  );
}
