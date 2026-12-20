import { Link } from "react-router-dom";
import { useI18n } from "../lib/i18n";
import { useSeo } from "../lib/seo";
import { SITE, waLink, telLink } from "../lib/site";
import { generalMessage } from "../lib/whatsapp";
import { CATALOG_UPDATED, visibleCategories } from "../data/products";
import { Accordion, ExtButton, Icon, LinkButton } from "../components/ui";
import { CustomRequestSection } from "../components/CustomRequest";
import { Pic } from "../components/Media";

export function About() {
  const { t, l, lang, path } = useI18n();
  useSeo({ title: `${t.about.title} | ${SITE.name}`, description: t.seo.aboutD, path: "/about", lang });
  return (
    <div className="wrap prose-page">
      <header className="pagehead"><h1>{t.about.title}</h1><p className="lead">{t.about.intro}</p></header>
      <div className="about__split">
        <section aria-labelledby="v-h"><h2 id="v-h">{t.about.visionT}</h2><p>{t.about.vision}</p></section>
        <section aria-labelledby="m-h"><h2 id="m-h">{t.about.missionT}</h2><p>{t.about.mission}</p></section>
      </div>
      <section aria-labelledby="val-h"><h2 id="val-h">{t.about.valuesT}</h2>
        <ul className="values">{t.about.values.map((v) => <li key={v}>{v}</li>)}</ul></section>
      <section aria-labelledby="c-h"><h2 id="c-h">{t.about.catsT}</h2>
        <ul className="catlist">{visibleCategories().map((c) => (
          <li key={c.id}><Link to={`${path("/shop")}?cat=${c.id}`}><span className="catlist__img"><Pic k={c.cover} alt="" sizes="96px" /></span><span><strong>{l(c.name)}</strong><small>{l(c.blurb)}</small></span></Link></li>
        ))}</ul></section>
      <section aria-labelledby="e-h"><h2 id="e-h">{t.about.expT}</h2><p>{t.about.exp}</p>
        <LinkButton to={path("/shop")} variant="primary" icon="arrow">{t.about.cta}</LinkButton></section>
    </div>
  );
}

export function Contact() {
  const { t, lang } = useI18n();
  useSeo({
    title: `${t.contact.title} | ${SITE.name}`, description: t.seo.contactD, path: "/contact", lang,
    jsonLd: [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: t.contact.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }],
  });
  return (
    <div className="wrap prose-page">
      <header className="pagehead"><h1>{t.contact.title}</h1><p className="lead">{t.contact.intro}</p></header>
      <section className="contactcard" aria-labelledby="wa-c">
        <h2 id="wa-c" className="sr-only">{t.contact.phone}</h2>
        <div><p className="muted small">{t.contact.phone}</p>
          <p className="contactcard__ph"><a href={telLink} dir="ltr" className="num">{SITE.phoneDisplay}</a></p>
          <p className="muted small">{t.contact.callNote}</p></div>
        <ExtButton variant="primary" size="lg" icon="wa" href={waLink(generalMessage(lang))} target="_blank" rel="noopener noreferrer">{t.contact.wa}</ExtButton>
      </section>
      <CustomRequestSection />
      <section aria-labelledby="faq-h"><h2 id="faq-h">{t.contact.faqTitle}</h2><Accordion items={t.contact.faq} /></section>
    </div>
  );
}

/* ---------- legal pages: only what is known; everything else flagged for the business to confirm ---------- */
const Confirm = () => { const { t } = useI18n(); return <span className="needs"><Icon name="info" size={14} />{t.legal.confirm}</span>; };

type Sec = { h: string; p: string[]; confirm?: boolean };
const LEGAL: Record<"privacy" | "terms" | "refund", { ar: Sec[]; en: Sec[] }> = {
  privacy: {
    en: [
      { h: "What we collect", p: ["We do not ask you to create an account and we do not collect payment details. The site stores your shopping bag, language and theme choice in your browser (local storage) so they survive a page refresh. This data stays on your device."] },
      { h: "Information you send us", p: ["When you press “Send order on WhatsApp” or “Request a Product”, WhatsApp opens with a ready message containing the products, quantities, prices and any name or notes you typed. The message reaches us only when you send it in WhatsApp, and WhatsApp's own privacy terms apply to it."] },
      { h: "Cookies and tracking", p: ["This site does not set cookies and does not use analytics or advertising trackers, so no cookie banner is shown. If that changes, this page and a consent notice will be updated first."] },
      { h: "How we use your messages", p: ["We use the details you send only to answer your request, confirm availability and arrange your order."] },
      { h: "Retention, sharing and your rights", p: ["How long WhatsApp conversations are kept, whether any details are shared with delivery partners, and how to request deletion."], confirm: true },
    ],
    ar: [
      { h: "ما الذي نجمعه", p: ["لا نطلب منك إنشاء حساب ولا نجمع بيانات الدفع. الموقع بيحفظ حقيبة التسوق واللغة والمظهر في متصفحك (التخزين المحلي) عشان يفضلوا بعد تحديث الصفحة. البيانات دي بتفضل على جهازك."] },
      { h: "المعلومات اللي بتبعتها لنا", p: ["لما تضغط «ابعت الطلب على واتساب» أو «اطلب منتج»، بيفتح واتساب برسالة جاهزة فيها المنتجات والكميات والأسعار وأي اسم أو ملاحظات كتبتها. الرسالة بتوصلنا بس لما تبعتها من واتساب، وتنطبق عليها شروط الخصوصية الخاصة بواتساب."] },
      { h: "ملفات الارتباط والتتبّع", p: ["الموقع مش بيستخدم ملفات تعريف الارتباط ولا أدوات تحليل أو إعلانات، عشان كده مفيش إشعار كوكيز. لو ده اتغيّر هنحدّث الصفحة دي وإشعار الموافقة الأول."] },
      { h: "إزاي بنستخدم رسائلك", p: ["بنستخدم التفاصيل اللي بتبعتها فقط للرد على طلبك وتأكيد التوافر وترتيب الطلب."] },
      { h: "مدة الاحتفاظ والمشاركة وحقوقك", p: ["مدة الاحتفاظ بمحادثات واتساب، وهل بتتشارك أي تفاصيل مع جهات التوصيل، وإزاي تطلب حذف بياناتك."], confirm: true },
    ],
  },
  terms: {
    en: [
      { h: "Orders are requests", p: ["Sending a message through WhatsApp creates a request only. An order or reservation is not confirmed until we reply and confirm availability and the order details."] },
      { h: "Prices and payment", p: ["Prices are in Egyptian pounds (EGP). Published prices are based on full payment. Deposit orders may have a slightly different price, so please contact us for confirmation. We do not add hidden fees to the published prices."] },
      { h: "Limited quantities", p: ["Quantities of each product are limited, and reservations are confirmed according to booking priority. Order windows may close at a specific date and time, shown in the announcement bar when one is set."] },
      { h: "Products not listed", p: ["You can ask us for products outside the catalog (for example prayer mats or abayas). We provide a price and confirm before anything is ordered for you."] },
      { h: "Delivery, deposit amounts, cancellations and legal business details", p: ["Delivery areas and fees, the exact deposit rules, cancellation terms, the business's legal name and registration details."], confirm: true },
    ],
    ar: [
      { h: "الطلبات مجرد طلبات", p: ["إرسال رسالة على واتساب بيسجّل طلب فقط. الطلب أو الحجز مش بيتأكد إلا بعد ما نرد ونأكد التوافر وتفاصيل الطلب."] },
      { h: "الأسعار والدفع", p: ["الأسعار بالجنيه المصري. الأسعار المنشورة على أساس الدفع الكامل، وفي حالة دفع عربون ممكن يختلف السعر بشكل بسيط، فبرجاء التواصل لتأكيد السعر. مفيش أي رسوم مخفية على الأسعار المنشورة."] },
      { h: "الكميات المحدودة", p: ["الكميات من كل منتج محدودة، والحجز بيتأكد بأسبقية الحجز. ممكن يتقفل الأوردر في تاريخ ووقت معيّن، وبيظهر في شريط الإعلان لما يتحدد."] },
      { h: "منتجات غير معروضة", p: ["تقدر تطلب منتجات برا الكتالوج (زي المصليات والعبايات). بنسعّرها ونأكد معاك قبل أي طلب."] },
      { h: "التوصيل ومبالغ العربون والإلغاء والبيانات القانونية للنشاط", p: ["مناطق ورسوم التوصيل، وقواعد العربون بالتحديد، وشروط الإلغاء، والاسم القانوني للنشاط وبيانات التسجيل."], confirm: true },
    ],
  },
  refund: {
    en: [
      { h: "Current status", p: ["The shop has not published a refund, return or exchange policy yet. Until it is confirmed, please ask us on WhatsApp before ordering."] },
      { h: "What we can say today", p: ["A request is not an order until we confirm it. Real photos of the products are shown so you can see what you are choosing; please contact us if you have a question about a product before you confirm."] },
      { h: "Returns, exchanges, damaged items and refund timing", p: ["Whether returns or exchanges are accepted, the time window, how damaged or incorrect items are handled, how deposits are treated, and how refunds are paid."], confirm: true },
    ],
    ar: [
      { h: "الوضع الحالي", p: ["المتجر لسه ما نشرش سياسة استرجاع أو استبدال. لحد ما تتأكد، برجاء السؤال على واتساب قبل الطلب."] },
      { h: "اللي نقدر نقوله دلوقتي", p: ["الطلب مش بيتحول لأوردر إلا بعد تأكيدنا. بنعرض صور حقيقية للمنتجات عشان تشوف اللي بتختاره، ولو عندك أي سؤال عن منتج تواصل معانا قبل ما تأكد."] },
      { h: "الاسترجاع والاستبدال والمنتجات التالفة وموعد رد المبلغ", p: ["هل بنقبل الاسترجاع أو الاستبدال، والمدة المسموحة، وإزاي بنتعامل مع المنتج التالف أو الغلط، ومصير العربون، وطريقة رد المبالغ."], confirm: true },
    ],
  },
};
export function Legal({ kind }: { kind: "privacy" | "terms" | "refund" }) {
  const { t, lang } = useI18n();
  const title = t.legal[kind];
  useSeo({ title: `${title} | ${SITE.name}`, description: t.seo[`${kind}D` as "privacyD"], path: `/${kind}`, lang });
  const upd = new Intl.DateTimeFormat(lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(CATALOG_UPDATED));
  return (
    <div className="wrap prose-page legal">
      <header className="pagehead"><h1>{title}</h1><p className="muted">{t.legal.updated}: <time dateTime={CATALOG_UPDATED}>{upd}</time></p></header>
      <p className="notice"><Icon name="info" size={18} /><span>{t.legal.draftNote}</span></p>
      {LEGAL[kind][lang].map((s) => (
        <section key={s.h}><h2>{s.h} {s.confirm && <Confirm />}</h2>{s.p.map((x, i) => <p key={i} className={s.confirm ? "muted" : ""}>{x}</p>)}</section>
      ))}
    </div>
  );
}
