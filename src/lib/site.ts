export const SITE = {
  name: "RAMADAN COLLECTION",
  tagline: { ar: "بنجيب روح رمضان لكل بيت.", en: "Bringing the Spirit of Ramadan Into Every Home." },
  phoneDisplay: "+20 109 419 4926",
  phoneE164: "201094194926",
  /** Set VITE_SITE_URL at build time (e.g. VITE_SITE_URL=https://your-domain.com npm run build). */
  url: (import.meta.env.VITE_SITE_URL as string | undefined) ?? "https://ramadan-collection.example",
  currency: "EGP",
};
export const waLink = (text?: string) =>
  `https://wa.me/${SITE.phoneE164}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
export const telLink = `tel:+${SITE.phoneE164}`;
