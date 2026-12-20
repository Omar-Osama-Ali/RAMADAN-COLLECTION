import { useI18n } from "../lib/i18n";
import { useSeo } from "../lib/seo";
import { LinkButton } from "../components/ui";
import { LogoIcon } from "../components/Logo";

export default function NotFound() {
  const { t, lang, path } = useI18n();
  useSeo({ title: t.seo.nfT, description: t.nf.text, path: "/404", lang, noindex: true });
  return (
    <div className="wrap narrow nf">
      <LogoIcon size={72} />
      <p className="nf__code num" aria-hidden="true">404</p>
      <h1>{t.nf.title}</h1>
      <p>{t.nf.text}</p>
      <div className="done__actions"><LinkButton to={path("/")} variant="primary">{t.nf.home}</LinkButton><LinkButton to={path("/shop")} variant="outline">{t.nf.shop}</LinkButton></div>
    </div>
  );
}
