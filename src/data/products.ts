// Product catalog — single source of truth for the shop.
// Every price / caption comes from the seller's WhatsApp group (19 Dec 2026).
// Fields not confirmed by the seller are left out on purpose (see PRODUCT_DATA.md).
import manifest from "./images.generated.json";

export type Lang = "ar" | "en";
export type L10n = Record<Lang, string>;
export type CategoryId =
  | "decorations"
  | "lanterns"
  | "lighting"
  | "candles"
  | "incense"
  | "prayer"
  | "gifts"
  | "home"
  | "winter"
  | "drinkware"
  | "other";
export type Availability = "available" | "limited" | "soldout";
export type PriceUnit = "item" | "pair" | "set" | "piece" | "bag" | "listed";

export interface Variation {
  id: string;
  label: L10n;
}
export interface Product {
  id: string;
  slug: string;
  name: L10n;
  description: L10n;
  category: CategoryId;
  alsoIn?: CategoryId[];
  /** EGP, full-payment price as published by the seller. `null` = price not confirmed yet:
   *  the site shows "contact for price", hides Add to Cart and offers a WhatsApp inquiry instead. */
  price: number | null;
  priceUnit: PriceUnit;
  /** image keys (see images.generated.json); first = cover */
  images: string[];
  alts: L10n[]; // one per image
  variationLabel?: L10n;
  variations?: Variation[];
  dimensions?: L10n;
  availability: Availability;
  featured: boolean;
  isNew: boolean;
  /** order the seller posted the product (higher = newer) */
  seq: number;
  keywords: string;
}

export const CATALOG_UPDATED = "2026-12-20";

/** true when the seller has confirmed a selling price (never treat a missing price as 0). */
export const hasPrice = (p: Product): p is Product & { price: number } => typeof p.price === "number" && p.price > 0;

export interface ImgInfo {
  w: number;
  h: number;
  widths: number[];
  color: string;
}
export const imageInfo = (key: string): ImgInfo =>
  (manifest as Record<string, ImgInfo>)[key];

export interface CategoryDef {
  id: CategoryId;
  name: L10n;
  blurb: L10n;
  cover: string; // image key
}
export const categories: CategoryDef[] = [
  { id: "decorations", name: { ar: "ديكورات رمضان", en: "Ramadan Decorations" }, blurb: { ar: "لافتات وديكورات للتعليق والتزيين", en: "Signs and pieces to hang and display" }, cover: "p0022" },
  { id: "lanterns", name: { ar: "الفوانيس", en: "Lanterns" }, blurb: { ar: "فوانيس بنور دافئ", en: "Lanterns with a warm glow" }, cover: "p0034" },
  { id: "lighting", name: { ar: "إضاءة ديكور", en: "Decorative Lighting" }, blurb: { ar: "أباجورات وسلاسل إضاءة", en: "Lamps and string lights" }, cover: "p0026" },
  { id: "candles", name: { ar: "الشموع", en: "Candles" }, blurb: { ar: "شموع ليد بالهلال والنجمة", en: "LED candles with crescent and star tops" }, cover: "p0039" },
  { id: "incense", name: { ar: "المباخر والبخور", en: "Incense Burners" }, blurb: { ar: "مباخر ومساكات وبخور", en: "Burners, tongs and incense" }, cover: "p0060" },
  { id: "prayer", name: { ar: "إكسسوارات الصلاة", en: "Prayer Accessories" }, blurb: { ar: "سبح بخرز وشرابات", en: "Bead strands with tassels" }, cover: "p0045" },
  { id: "gifts", name: { ar: "هدايا رمضان", en: "Ramadan Gifts" }, blurb: { ar: "قريباً", en: "Coming soon" }, cover: "p0073" },
  { id: "home", name: { ar: "المنزل والتقديم", en: "Home & Serving" }, blurb: { ar: "سرافيس وإكسسوارات للتقديم", en: "Serving trays and table pieces" }, cover: "tray-peanut-set-food" },
  { id: "winter", name: { ar: "إكسسوارات الشتاء", en: "Winter Accessories" }, blurb: { ar: "شرابات وكوفيات دافية", en: "Warm socks and scarves" }, cover: "socks-cuff-neutral" },
  { id: "drinkware", name: { ar: "الأكواب", en: "Drinkware" }, blurb: { ar: "كوب للخروج بغطاء", en: "A cup with a lid, made to carry" }, cover: "tumbler-beige-hand" },
  { id: "other", name: { ar: "منتجات أخرى", en: "Other Products" }, blurb: { ar: "إكسسوارات منزلية موسمية", en: "Seasonal home accessories" }, cover: "p0040" },
];

type Raw = Omit<Product, "alts" | "availability"> & { alt?: L10n[] };
const alt = (ar: string, en: string): L10n => ({ ar, en });

const raw: Raw[] = [
  {
    id: "rc-001", slug: "ramadan-kareem-calligraphy-stand", seq: 1,
    name: alt("ديكور «رمضان كريم» أسود بقاعدة", "Black “Ramadan Kareem” calligraphy stand"),
    description: alt("ديكور مكتبي بخط «رمضان كريم» وهلال، يقف على قاعدة.", "A tabletop piece with “Ramadan Kareem” calligraphy and a crescent, standing on a base."),
    category: "decorations", price: 290, priceUnit: "item", featured: true, isNew: false,
    images: ["p0022", "p0023"],
    alt: [alt("ديكور رمضان كريم أسود على طاولة", "Black Ramadan Kareem stand on a table"), alt("ديكور رمضان كريم على الطبيعة", "Ramadan Kareem stand, real photo")],
    keywords: "رمضان كريم خط عربي هلال ديكور طاولة kareem calligraphy",
  },
  {
    id: "rc-002", slug: "nawwartona-tissue-box", seq: 2,
    name: alt("علبة مناديل «نورتونا»", "“Nawwartona” tissue box"),
    description: alt("علبة مناديل مكتوب عليها «نورتونا» بالخط الذهبي.", "A tissue box with “Nawwartona” written in gold lettering."),
    category: "other", price: 220, priceUnit: "item", featured: false, isNew: false,
    images: ["p0040", "p0032"],
    alt: [alt("علب مناديل نورتونا بعدة ألوان", "Nawwartona tissue boxes in several colors"), alt("علبة مناديل نورتونا على الطبيعة", "Nawwartona tissue box, real photo")],
    variationLabel: alt("اللون (الظاهر في الصورة)", "Color (as shown in the photo)"),
    variations: [
      { id: "black", label: alt("أسود", "Black") }, { id: "grey", label: alt("رمادي", "Grey") },
      { id: "cream", label: alt("كريمي", "Cream") }, { id: "brown", label: alt("بني", "Brown") },
      { id: "beige", label: alt("بيج ذهبي", "Gold beige") },
    ],
    keywords: "مناديل علبة نورتونا نورتونا tissue box home",
  },
  {
    id: "rc-003", slug: "ramadan-day-counter", seq: 3,
    name: alt("عدّاد أيام رمضان", "Ramadan day counter"),
    description: alt("ديكور على شكل قوس بهلال ونجوم، يعرض اليوم من رمضان.", "An arch-shaped piece with a crescent and stars that shows the day of Ramadan."),
    category: "decorations", price: 265, priceUnit: "item", featured: true, isNew: false,
    images: ["p0050", "p0024"],
    alt: [alt("عداد أيام رمضان بتصميم قوس", "Arch-shaped Ramadan day counter"), alt("عداد أيام رمضان على الطبيعة", "Ramadan day counter, real photo")],
    keywords: "عداد رمضان تقويم يوم countdown calendar counter",
  },
  {
    id: "rc-004", slug: "hanging-crescent-and-star", seq: 4,
    name: alt("هلال ونجمة للتعليق بشرابات", "Hanging crescent & star with tassels"),
    description: alt("قطعتان للتعليق: هلال ونجمة بنقوش وشرابات. السعر للاتنين.", "Two hanging pieces: a crescent and a star with carved patterns and tassels. The price is for both."),
    category: "decorations", price: 550, priceUnit: "pair", featured: true, isNew: false,
    images: ["p0025", "p0028"],
    alt: [alt("هلال ونجمة معلقان بشرابات", "Hanging crescent and star with tassels"), alt("الهلال والنجمة على الطبيعة", "Crescent and star, real photo")],
    keywords: "هلال نجمة تعليق شرابات crescent star hanging tassel",
  },
  {
    id: "rc-005", slug: "street-lamp-style-table-lamp", seq: 5,
    name: alt("أباجورة صغيرة بتصميم عمود الإنارة", "Small street-lamp style table lamp"),
    description: alt("أباجورة بيضاء صغيرة بإضاءة دافئة على شكل عمود إنارة.", "A small white lamp shaped like a street lamp, with a warm glow."),
    category: "lighting", price: 265, priceUnit: "item", featured: true, isNew: false,
    images: ["p0036", "p0042"],
    alt: [alt("أباجورة بتصميم عمود إنارة", "Street-lamp style lamp"), alt("الأباجورة على الطبيعة", "The lamp, real photo")],
    keywords: "اباجورة أباجورة لمبة عمود انارة lamp light street",
  },
  {
    id: "rc-006", slug: "scalloped-shade-table-lamp", seq: 6,
    name: alt("أباجورة صغيرة بغطاء بتلات", "Small scalloped-shade table lamp"),
    description: alt("أباجورة بيضاء صغيرة بغطاء على شكل بتلات وإضاءة دافئة.", "A small white lamp with a petal-shaped shade and a warm glow."),
    category: "lighting", price: 265, priceUnit: "item", featured: false, isNew: false,
    images: ["p0046", "p0054"],
    alt: [alt("أباجورة بغطاء بتلات", "Lamp with a petal-shaped shade"), alt("الأباجورة على الطبيعة", "The lamp, real photo")],
    keywords: "اباجورة أباجورة لمبة بتلات lamp light tulip",
  },
  {
    id: "rc-007", slug: "white-lantern", seq: 7,
    name: alt("فانوس أبيض", "White lantern"),
    description: alt("فانوس أبيض بنقوش مفرغة ونور دافئ. برجاء تأكيد محتويات السعر على واتساب.", "A white lantern with cut-out patterns and a warm glow. Please confirm on WhatsApp what the price includes."),
    category: "lanterns", price: 245, priceUnit: "listed", featured: true, isNew: false,
    images: ["p0030", "p0034"],
    alt: [alt("فانوسان أبيضان بنور دافئ", "White lanterns with a warm glow"), alt("فانوس أبيض بشمعة على الطبيعة", "White lantern with a candle, real photo")],
    keywords: "فانوس فوانيس أبيض lantern white",
  },
  {
    id: "rc-008", slug: "mixed-tower-incense-180", seq: 8,
    name: alt("بخور أبراج مشكّل — كيس ١٨٠ قطعة", "Mixed tower incense — bag of 180"),
    description: alt("كيس بخور مشكّل فيه ١٨٠ قطعة.", "A bag of mixed tower incense containing 180 pieces."),
    category: "incense", price: 265, priceUnit: "bag", featured: false, isNew: false,
    images: ["p0038"],
    alt: [alt("كيس بخور أبراج مشكّل ١٨٠ قطعة", "Bag of mixed tower incense, 180 pieces")],
    dimensions: alt("حجم القطعة ٢٫٥ × ١٫٣ سم (حسب صورة المنتج)", "Piece size 2.5 × 1.3 cm (per the product photo)"),
    keywords: "بخور أبراج مخاريط incense cones tower",
  },
  {
    id: "rc-009", slug: "led-lantern-string-lights-3m", seq: 9,
    name: alt("فرع ليد ٣ متر — فوانيس", "LED string lights 3 m — lanterns"),
    description: alt("فرع إضاءة ليد طوله ٣ متر بفوانيس صغيرة بنور دافئ.", "A 3 m LED string with small lanterns and warm light."),
    category: "lighting", alsoIn: ["lanterns"], price: 415, priceUnit: "item", featured: true, isNew: false,
    images: ["p0026", "p0044"],
    alt: [alt("سلسلة إضاءة بفوانيس ذهبية", "String lights with golden lanterns"), alt("السلسلة على الطبيعة", "The string lights, real photo")],
    keywords: "فرع ليد سلسلة اضاءة فوانيس led string lights lanterns 3m",
  },
  {
    id: "rc-010", slug: "led-star-ball-string-lights-3m", seq: 10,
    name: alt("فرع ليد ٣ متر — نجوم وكرات", "LED string lights 3 m — stars & balls"),
    description: alt("فرع إضاءة ليد طوله ٣ متر بنجوم وكرات.", "A 3 m LED string with stars and balls."),
    category: "lighting", price: 350, priceUnit: "item", featured: true, isNew: false,
    images: ["p0048", "p0027"],
    alt: [alt("سلسلة إضاءة بنجوم وكرات", "String lights with stars and balls"), alt("السلسلة على الطبيعة", "The string lights, real photo")],
    keywords: "فرع ليد سلسلة اضاءة نجوم كرات led string lights stars balls 3m",
  },
  {
    id: "rc-011", slug: "led-branch-crescents-and-stars", seq: 11,
    name: alt("فرع ليد بهلال ونجوم", "LED branch with crescents & stars"),
    description: alt("فرع ليد بأطراف على شكل هلال ونجوم، السعر للعود كامل.", "An LED branch whose tips are crescents and stars. The price is for the whole stem."),
    category: "lighting", price: 400, priceUnit: "item", featured: true, isNew: true,
    images: ["p0029"],
    alt: [alt("فرع ليد بهلال ونجوم في فازة", "LED branch with crescents and stars in a vase")],
    keywords: "فرع ليد عود هلال نجوم led branch crescent stars vase",
  },
  {
    id: "rc-012", slug: "led-crescent-and-star-wire-lights", seq: 12,
    name: alt("هلال ونجمة ليد للتعليق", "LED crescent & star wire lights"),
    description: alt("هلال ونجمة بإضاءة ليد دافئة. السعر للاتنين.", "A crescent and a star with warm LED lights. The price is for both."),
    category: "lighting", price: 550, priceUnit: "pair", featured: false, isNew: false,
    images: ["p0031", "p0033", "p0035"],
    alt: [alt("هلال ونجمة بإضاءة ليد", "Crescent and star with LED lights"), alt("النجمة في عبوتها", "The star in its pack"), alt("الهلال في عبوته", "The crescent in its pack")],
    keywords: "هلال نجمة ليد تعليق crescent star led wire lights",
  },
  {
    id: "rc-013", slug: "led-candle-crescent-star-top", seq: 13,
    name: alt("شمعة ليد بهلال أو نجمة", "LED candle with crescent or star top"),
    description: alt("شمعة ليد بنور دافئ وغطاء معدني على شكل هلال أو نجمة. السعر للشمعة الواحدة.", "A flameless LED candle with a metal-mesh crescent or star on top. The price is per candle."),
    category: "candles", price: 125, priceUnit: "piece", featured: true, isNew: false,
    images: ["p0037", "p0039", "p0041", "p0043"],
    alt: [alt("شموع ليد بهلال ونجمة", "LED candles with crescent and star"), alt("شموع ليد بنجمتين وهلال", "LED candles with stars and a crescent"), alt("شمعة بنجمة على الطبيعة", "Star candle, real photo"), alt("شمعة بهلال على الطبيعة", "Crescent candle, real photo")],
    variationLabel: alt("الشكل (الظاهر في الصور)", "Shape (as shown in the photos)"),
    variations: [{ id: "crescent", label: alt("هلال", "Crescent") }, { id: "star", label: alt("نجمة", "Star") }],
    keywords: "شمعة شموع ليد هلال نجمة candle led crescent star",
  },
  {
    id: "rc-014", slug: "gold-and-white-bead-strand", seq: 14,
    name: alt("سبحة خرز ذهبي وأبيض بشرابات", "Gold & white bead strand with tassels"),
    description: alt("سبحة بخرز ذهبي وأبيض وشرابتين.", "A bead strand in gold and white with two tassels."),
    category: "prayer", price: 220, priceUnit: "item", featured: true, isNew: false,
    images: ["p0045", "p0047"],
    alt: [alt("سبحة خرز ذهبي وأبيض", "Gold and white bead strand"), alt("السبحة على الطبيعة", "The strand, real photo")],
    keywords: "سبحة خرز شرابات ذهبي prayer beads sebha tassel gold",
  },
  {
    id: "rc-015", slug: "white-bead-strand", seq: 15,
    name: alt("سبحة بيضاء بشرابات", "White bead strand with tassels"),
    description: alt("سبحة بخرز أبيض وشرابتين.", "A white bead strand with two tassels."),
    category: "prayer", price: 200, priceUnit: "item", featured: false, isNew: false,
    images: ["p0049", "p0051"],
    alt: [alt("سبحة بيضاء بشرابات", "White bead strand with tassels"), alt("السبحة على صينية", "The strand on a tray")],
    keywords: "سبحة بيضاء خرز شرابات prayer beads sebha white",
  },
  {
    id: "rc-016", slug: "led-black-lantern-string-lights-2m", seq: 16,
    name: alt("فرع ليد ٢ متر — فوانيس سوداء", "LED string lights 2 m — black lanterns"),
    description: alt("فرع إضاءة ليد طوله ٢ متر بفوانيس سوداء صغيرة.", "A 2 m LED string with small black lanterns."),
    category: "lighting", alsoIn: ["lanterns"], price: 375, priceUnit: "item", featured: false, isNew: false,
    images: ["p0056", "p0057"],
    alt: [alt("سلسلة إضاءة بفوانيس سوداء", "String lights with black lanterns"), alt("السلسلة على الطبيعة", "The string lights, real photo")],
    keywords: "فرع ليد سلسلة اضاءة فوانيس سوداء led string lights black lanterns 2m",
  },
  {
    id: "rc-017", slug: "gold-ramadan-tabletop-sign", seq: 17,
    name: alt("ديكور «Ramadan» ذهبي بقاعدة", "Gold “Ramadan” tabletop sign"),
    description: alt("كلمة Ramadan بخط ذهبي مع هلال، على قاعدة صغيرة.", "The word Ramadan in gold script with a crescent, on a small base."),
    category: "decorations", price: 250, priceUnit: "item", featured: false, isNew: false,
    images: ["p0058", "p0059"],
    alt: [alt("ديكور Ramadan ذهبي", "Gold Ramadan sign"), alt("الديكور على الطبيعة", "The sign, real photo")],
    keywords: "رمضان ذهبي ديكور ramadan gold sign",
  },
  {
    id: "rc-018", slug: "incense-burner-with-tongs", seq: 18,
    name: alt("مبخرة بغطاء ذهبي + مساكة", "Incense burner with golden dome + tongs"),
    description: alt("مبخرة سداسية بغطاء ذهبي مفرغ، ومعاها مساكة. السعر للمبخرة والمساكة.", "A hexagonal burner with a cut-out golden dome, plus tongs. The price covers burner and tongs."),
    category: "incense", price: 500, priceUnit: "set", featured: true, isNew: false,
    images: ["p0060", "p0062", "p0066", "p0065", "p0064", "p0061", "p0063"],
    alt: [alt("مبخرة سوداء بغطاء ذهبي", "Black burner with golden dome"), alt("مبخرة بيضاء بغطاء ذهبي", "White burner with golden dome"), alt("المبخرة السوداء على الطبيعة", "Black burner, real photo"), alt("المبخرة البيضاء على الطبيعة", "White burner, real photo"), alt("المساكة على الطبيعة", "Tongs, real photo"), alt("مساكة ذهبية وبخور", "Golden tongs holding incense"), alt("مساكة سوداء", "Black tongs")],
    variationLabel: alt("اللون (الظاهر في الصور)", "Color (as shown in the photos)"),
    variations: [{ id: "black", label: alt("أسود", "Black") }, { id: "white", label: alt("أبيض", "White") }],
    keywords: "مبخرة مباخر بخور مساكة burner incense tongs",
  },
  {
    id: "rc-019", slug: "wood-incense-burner-with-tongs", seq: 19,
    name: alt("مبخرة خشب (شكل تاني) + مساكة", "Wood incense burner (second design) + tongs"),
    description: alt("مبخرة بحلقات متراصة على قاعدة خشب داكنة، ومعاها مساكة.", "A burner with stacked rings on a dark wooden base, plus tongs."),
    category: "incense", price: 550, priceUnit: "set", featured: false, isNew: false,
    images: ["p0069", "p0067"],
    alt: [alt("مباخر بحلقات متراصة", "Burners with stacked rings"), alt("المبخرة على الطبيعة", "The burner, real photo")],
    variationLabel: alt("اللون (الظاهر في الصورة)", "Color (as shown in the photo)"),
    variations: [{ id: "black", label: alt("أسود", "Black") }, { id: "cream", label: alt("كريمي", "Cream") }],
    keywords: "مبخرة خشب مساكة بخور burner wood incense tongs",
  },
  {
    id: "rc-020", slug: "crescent-incense-burner-with-tongs", seq: 20,
    name: alt("مبخرة هلال + مساكة", "Crescent incense burner + tongs"),
    description: alt("مبخرة على شكل هلال بنقوش ذهبية، ومعاها مساكة.", "A crescent-shaped burner with golden patterns, plus tongs."),
    category: "incense", price: 350, priceUnit: "set", featured: true, isNew: false,
    images: ["p0068", "p0070"],
    alt: [alt("مبخرة هلال بنقوش ذهبية", "Crescent burner with golden patterns"), alt("المبخرة على الطبيعة", "The burner, real photo")],
    keywords: "مبخرة هلال مساكة بخور crescent burner incense tongs",
  },
  {
    id: "rc-021", slug: "minaret-decor-set-3-pieces", seq: 21,
    name: alt("طقم ديكور ٣ قطع بتصميم المآذن", "3-piece minaret décor set"),
    description: alt("ثلاث قطع سوداء مفرغة على شكل مآذن بهلال.", "Three black laser-cut pieces shaped like minarets, each topped with a crescent."),
    category: "decorations", price: 375, priceUnit: "set", featured: false, isNew: false,
    images: ["p0072"],
    alt: [alt("طقم مآذن سوداء ٣ قطع", "Set of three black minaret pieces")],
    keywords: "مآذن مئذنة طقم ديكور ٣ قطع minaret decor set",
  },
  {
    id: "rc-022", slug: "nawwartona-incense-set-3-pieces", seq: 22,
    name: alt("طقم مبخرة «نورتونا» ٣ قطع", "“Nawwartona” incense set — 3 pieces"),
    description: alt("طقم ٣ قطع: مبخرة ولوحة «نورتونا» وصينية.", "A 3-piece set: a burner, a “Nawwartona” plaque and a tray."),
    category: "incense", price: 1105, priceUnit: "set", featured: true, isNew: false,
    images: ["p0073", "p0074"],
    alt: [alt("طقم مبخرة نورتونا", "Nawwartona incense set"), alt("الطقم على الطبيعة", "The set, real photo")],
    keywords: "طقم مبخرة نورتونا ٣ قطع incense set nawwartona",
  },
  // ---- added 20 Dec 2026 (seller's WhatsApp group; prices from the seller's messages) ----
  {
    id: "rc-023", slug: "wooden-crescent-moon-table-decor", seq: 23,
    name: alt("ديكور هلال خشبي", "Wooden crescent moon table décor"),
    description: alt("ديكور خشبي بهلال بنقوش مفرغة وقوس بتصميم معماري، يتحط على الطاولة أو الرف. الصور بتعرض شكلين: هلال دهبي بقاعدة سودا، وهلال وردي مع الخشب الطبيعي. برجاء تأكيد الشكل المتاح على واتساب.", "A wooden tabletop piece with a cut-out crescent and an arched, architectural silhouette, for a table or shelf. The photos show two finishes: a golden crescent on a black base, and a pink crescent with natural wood. Please confirm on WhatsApp which one is available."),
    category: "decorations", price: 265, priceUnit: "item", featured: true, isNew: true,
    images: ["crescent-pink-wood", "crescent-gold-black"],
    alt: [alt("ديكور هلال خشبي بهلال وردي على الطبيعة", "Wooden crescent décor with a pink crescent, real photo"), alt("ديكور هلال خشبي بهلال دهبي وقاعدة سودا عند نافذة", "Wooden crescent décor with a golden crescent on a black base, by a window")],
    keywords: "هلال خشبي ديكور خشب رمضان طاولة وردي دهبي اسود wooden crescent moon decor table wood pink gold black",
  },
  {
    id: "rc-024", slug: "wooden-serving-trays-set-large-small", seq: 24,
    name: alt("طقم سرافيس خشب للتقديم — كبيرة وصغيرة", "Wooden serving tray set — large & small"),
    description: alt("طقم سرافيس خشب بحواف منحنية وشكل طبيعي: واحدة كبيرة وواحدة صغيرة. مناسبة لتقديم الحلويات والسناكس. السعر للاتنين.", "A set of two wooden serving trays with softly curved edges and a natural wood look: one large, one small. Suitable for serving sweets and snacks. The price is for both trays."),
    category: "home", price: 765, priceUnit: "set", featured: true, isNew: true,
    images: ["tray-peanut-set-food", "tray-peanut-set-dimensions", "tray-peanut-single"],
    alt: [alt("سرافيس خشب كبيرة وصغيرة بشرائح برتقال وبسكويت", "Large and small wooden serving trays with orange slices and a biscuit"), alt("أبعاد السرافيس الكبيرة والصغيرة", "Dimensions of the large and small trays"), alt("سرفيس خشب على الطبيعة", "Wooden serving tray, real photo")],
    dimensions: alt("الكبيرة: ٢٩ × ١٠٫٥ × ١٫٥ سم — الصغيرة: ١٩ × ١٠٫٥ × ١٫٥ سم (حسب صورة المنتج)", "Large: 29 × 10.5 × 1.5 cm — Small: 19 × 10.5 × 1.5 cm (per the product photo)"),
    keywords: "سرافيس سرفيس صينية صواني تقديم خشب طقم serving tray trays wooden set snacks sweets",
  },
  {
    id: "rc-025", slug: "wooden-serving-trays-set-wavy-oval", seq: 25,
    name: alt("طقم سرافيس خشب للتقديم — شكل تاني", "Wooden serving tray set — wavy oval design"),
    description: alt("طقم سرافيس خشب بحواف متموجة وشكل بيضاوي: واحدة كبيرة وواحدة وسط، بتتحط جوه بعض. السعر للاتنين. الأبعاد لسه محتاجة تأكيد.", "A set of two wooden serving trays with wavy oval edges: one large, one medium, which nest inside each other. The price is for both trays. Dimensions still need confirmation."),
    category: "home", price: 950, priceUnit: "set", featured: false, isNew: true,
    images: ["tray-wavy-set-held", "tray-wavy-set-nested"],
    alt: [alt("سرفيسان خشب بيضاويان بحواف متموجة", "Two wavy oval wooden serving trays"), alt("السرافيس جوه بعض على الطبيعة", "The trays nested together, real photo")],
    keywords: "سرافيس سرفيس صينية صواني تقديم خشب شكل تاني بيضاوي طقم serving tray trays wooden oval wavy set",
  },
  {
    id: "rc-026", slug: "mens-warm-winter-socks", seq: 26,
    name: alt("شرابات رجالي دفاية", "Men’s warm winter socks"),
    description: alt("شرابات رجالي دفاية بحاشية مضلعة، متاحة باللونين الرمادي والأسود. السعر للواحد.", "Warm men’s winter socks with a ribbed cuff, available in grey or black. The price is per item."),
    category: "winter", price: 120, priceUnit: "item", featured: false, isNew: true,
    images: ["socks-men-grey-black"],
    alt: [alt("شرابات رجالي دفاية، الرمادي والأسود هما المتاحان", "Men’s warm socks; grey and black are the available colors")],
    variationLabel: alt("اللون المتاح", "Available color"),
    variations: [{ id: "grey", label: alt("رمادي", "Grey") }, { id: "black", label: alt("أسود", "Black") }],
    keywords: "شرابات شراب جوارب رجالي دفاية شتوي رمادي اسود socks men warm winter grey black",
  },
  {
    id: "rc-027", slug: "warm-fold-cuff-socks", seq: 27,
    name: alt("شرابات دفاية بحاشية مطوية", "Warm fold-over cuff socks"),
    description: alt("شرابات دفاية بحاشية مطوية بألوان هادية (بني وبيج وكريمي وأبيض وأسود كما في الصورة). اختيار اللون عشوائي من عندنا. السعر للواحد.", "Warm socks with a fold-over cuff in calm shades (brown, beige, cream, white and black in the photo). The color is chosen at random by the seller. The price is per item."),
    category: "winter", price: 120, priceUnit: "item", featured: false, isNew: true,
    images: ["socks-cuff-neutral"],
    alt: [alt("شرابات دفاية بحاشية مطوية بألوان بني وبيج وكريمي وأبيض وأسود", "Warm fold-over cuff socks in brown, beige, cream, white and black")],
    keywords: "شرابات شراب جوارب دفاية شتوي حريمي بني بيج كريمي socks warm winter cuff fold brown beige cream",
  },
  {
    id: "rc-028", slug: "mens-checkered-scarf-black-grey", seq: 28,
    name: alt("كوفية رجالي كاروهات رمادي وأسود", "Men’s checkered scarf — black & grey"),
    description: alt("كوفية رجالي بنقشة كاروهات رمادي وأسود وأطراف بشرابات.", "A men’s scarf in a black and grey check with fringed ends."),
    category: "winter", price: 310, priceUnit: "item", featured: false, isNew: true,
    images: ["scarf-men-checkered"],
    alt: [alt("كوفية رجالي كاروهات رمادي وأسود على الرقبة", "Men’s black and grey checkered scarf, worn")],
    keywords: "كوفية كوفيه سكارف وشاح رجالي كاروهات رمادي اسود شتوي scarf men checkered check black grey winter",
  },
  {
    id: "rc-029", slug: "womens-checkered-scarf-beige-brown", seq: 29,
    name: alt("كوفيه حريمي كاروهات بيج وبني", "Women’s checkered scarf — beige & brown"),
    description: alt("كوفيه حريمي بنقشة كاروهات بيج وبني على خلفية كريمي، بملمس وبري وأطراف بشرابات سميكة.", "A women’s scarf in a beige and brown check on a cream ground, with a fuzzy texture and thick fringed ends."),
    category: "winter", price: 320, priceUnit: "item", featured: false, isNew: true,
    images: ["scarf-women-checkered"],
    alt: [alt("كوفيه حريمي كاروهات بيج وبني على الرقبة", "Women’s beige and brown checkered scarf, worn")],
    keywords: "كوفية كوفيه سكارف وشاح حريمي كاروهات بيج بني كريمي شتوي scarf women checkered check beige brown cream winter",
  },
  {
    id: "rc-030", slug: "plain-fringed-winter-scarf", seq: 30,
    name: alt("كوفيه سادة بشرابات", "Plain fringed winter scarf"),
    description: alt("كوفيه سادة بملمس وبري وأطراف بشرابات. الألوان المتاحة: بيج وأسود وأحمر وأزرق. الصورة بتعرض اللون البيج.", "A plain scarf with a fuzzy texture and fringed ends. Available colors: beige, black, red and blue. The photo shows beige."),
    category: "winter", price: 260, priceUnit: "item", featured: false, isNew: true,
    images: ["scarf-plain-beige"],
    alt: [alt("كوفيه سادة بيج بشرابات", "Plain beige scarf with fringe")],
    variationLabel: alt("اللون المتاح", "Available color"),
    variations: [{ id: "beige", label: alt("بيج", "Beige") }, { id: "black", label: alt("أسود", "Black") }, { id: "red", label: alt("أحمر", "Red") }, { id: "blue", label: alt("أزرق", "Blue") }],
    keywords: "كوفية كوفيه سكارف وشاح سادة بيج اسود احمر ازرق شتوي scarf plain beige black red blue winter fringe",
  },
  {
    id: "rc-031", slug: "insulated-travel-tumbler-with-lid", seq: 31,
    name: alt("كوب حراري بغطاء", "Insulated travel tumbler with lid"),
    description: alt("كوب سفر قابل لإعادة الاستخدام بغطاء، مناسب لقهوتك أو شايك وقت التراويح. متاح باللونين البيج والأسود. الصورة بتعرض اللون البيج. مدة الاحتفاظ بالحرارة غير منشورة لحد ما تتأكد.", "A reusable travel tumbler with a lid, handy for taking your coffee or tea along at taraweeh. Available in beige or black; the photo shows beige. Heat-retention time is not published until confirmed."),
    category: "drinkware", price: 485, priceUnit: "item", featured: false, isNew: true,
    images: ["tumbler-beige-hand"],
    alt: [alt("كوب حراري بيج بغطاء في اليد", "Beige travel tumbler with a lid, held in a hand")],
    variationLabel: alt("اللون المتاح", "Available color"),
    variations: [{ id: "beige", label: alt("بيج", "Beige") }, { id: "black", label: alt("أسود", "Black") }],
    keywords: "كوب حراري ترمس قهوة شاي سفر تراويح غطاء بيج اسود tumbler insulated travel mug cup coffee tea thermos lid",
  },
];

export const products: Product[] = raw.map((r) => ({
  ...r,
  alts: r.alt!,
  availability: "limited" as Availability, // seller: "limited quantities of each product"
}));

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const getCategory = (id: CategoryId) => categories.find((c) => c.id === id)!;
export const inCategory = (p: Product, c: CategoryId) => p.category === c || !!p.alsoIn?.includes(c);
export const visibleCategories = () =>
  categories.filter((c) => products.some((p) => inCategory(p, c.id)));
