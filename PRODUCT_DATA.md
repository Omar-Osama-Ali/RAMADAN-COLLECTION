# Product data

Source of truth: the WhatsApp group export (19 Dec 2026) and the second batch of photos + message screenshots (20 Dec 2026) and its photos. Each product = the photo the seller priced +
the "على الطبيعة" (real-life) photos that followed it. Prices are EGP, **full-payment** prices.

Fields in `src/data/products.ts`: `id`, `slug`, `name {ar,en}`, `description {ar,en}`, `category` (+`alsoIn`), `price`, `priceUnit`
(`item | pair | set | piece | bag | listed`); `price` may be `null` (= not confirmed: see "Pending price" below), `images[]` + `alts[]`, optional `variations`, optional `dimensions`, `availability`, `featured`, `isNew`, `seq` (posting order = "newest"), `keywords` (search aid only).

| ID | Product | EGP | Price applies | Photos (WA numbers) |
|---|---|---|---|---|
| rc-001 | Black "Ramadan Kareem" calligraphy stand | 290 | item | 0022, 0023 |
| rc-002 | "Nawwartona" tissue box | 220 | item | 0040, 0032 |
| rc-003 | Ramadan day counter | 265 | item | 0050, 0024 |
| rc-004 | Hanging crescent & star with tassels | 550 | **both pieces** ("الاتنين 550") | 0025, 0028 |
| rc-005 | Street-lamp style table lamp | 265 | item | 0036, 0042 |
| rc-006 | Scalloped-shade table lamp | 265 | item | 0046, 0054 |
| rc-007 | White lantern | 245 | as listed (photo shows two — confirm contents) | 0030, 0034 |
| rc-008 | Mixed tower incense, bag of 180 | 265 | bag ("الكيس ١٨٠ واحدة") | 0038 |
| rc-009 | LED string lights 3 m — lanterns | 415 | item | 0026, 0044 |
| rc-010 | LED string lights 3 m — stars & balls | 350 | item ("شكل تاني") | 0048, 0027 |
| rc-011 | LED branch, crescents & stars | 400 | whole stem; the seller called it "new" → `isNew` | 0029 |
| rc-012 | LED crescent & star wire lights | 550 | **both** ("الاتنين ب ٥٥٠") | 0031, 0033, 0035 |
| rc-013 | LED candle, crescent or star top | 125 | per candle ("شمعة الواحدة") | 0037, 0039, 0041, 0043 |
| rc-014 | Gold & white bead strand ("سبحة") | 220 | item | 0045, 0047 |
| rc-015 | White bead strand ("سبحة بيضة") | 200 | item | 0049, 0051 |
| rc-016 | LED string lights 2 m — black lanterns | 375 | item | 0056, 0057 |
| rc-017 | Gold "Ramadan" tabletop sign | 250 | item | 0058, 0059 |
| rc-018 | Incense burner with golden dome + tongs | 500 | burner + tongs | 0060, 0062, 0066, 0065, 0064, 0061, 0063 |
| rc-019 | Wood incense burner (second design) + tongs | 550 | burner + tongs | 0069, 0067 |
| rc-020 | Crescent incense burner + tongs | 350 | burner + tongs | 0068, 0070 |
| rc-021 | 3-piece minaret décor set | 375 | set of 3 | 0072 |
| rc-022 | "Nawwartona" incense set, 3 pieces | 1,105 | set of 3 | 0073, 0074 |
| rc-023 | Wooden crescent moon table décor | 265 | item | `crescent-pink-wood`, `crescent-gold-black` |
| rc-024 | Wooden serving tray set, large & small (29 × 10.5 × 1.5 / 19 × 10.5 × 1.5 cm) | 765 | set of 2 | `tray-peanut-set-food`, `-set-dimensions`, `-single` |
| rc-025 | Wooden serving tray set, wavy oval, large & medium | 950 | set of 2 | `tray-wavy-set-held`, `tray-wavy-set-nested` |
| rc-026 | Men's warm winter socks (grey, black) | 120 | item ("الواحد") | `socks-men-grey-black` |
| rc-027 | Warm fold-over cuff socks (colour chosen by the seller at random) | 120 | item ("الواحد") | `socks-cuff-neutral` |
| rc-028 | Men's checkered scarf, black & grey | 310 | item | `scarf-men-checkered` |
| rc-029 | Women's checkered scarf, beige & brown | 320 | item | `scarf-women-checkered` |
| rc-030 | Plain fringed scarf (beige, black, red, blue) | 260 | item | `scarf-plain-beige` |
| rc-031 | Insulated travel tumbler with lid (beige, black) | 485 | item | `tumbler-beige-hand` |

Rules applied
* **Availability** is `limited` for everything: the seller said a small quantity of each product was ordered. No stock numbers are shown anywhere.
* **Variations** (tissue-box colors, burner colors, candle shapes) are only options visible in the photos. They are optional preferences that the shop confirms on WhatsApp; the UI says so.
* **Dimensions**: only rc-008 (cone size printed on its product photo). Materials, delivery, discounts and deposit amounts are not published.
* Categories: lanterns also lists the two lantern string lights (`alsoIn`). `gifts` has no products and is hidden.
* Not listed: photo WA0055 (price message deleted in the chat). Add it once the seller confirms name and price.

To add a product: add the photos to `assets-src/`, run `npm run images`, append an entry to `products.ts`, rebuild.

## Second batch (20 Dec 2026) — what was decided and why

Prices come from the seller's own WhatsApp messages (screenshots), **not** from the brief where the two disagreed:
* Trays: two *different* sets were posted. The peanut-shaped set is **765** (large + small, with the printed dimensions photo); the wavy-oval set is **950** (large + medium, "شكل تاني"). They are two products, rc-024 and rc-025. Only rc-024 has dimensions (printed on its photo).
* Scarves: **men's black/grey = 310**, **women's beige/brown = 320** (the brief had attached 310 to beige/brown). A third plain scarf (photo WA0004) is **260** with the seller-listed colours beige / black / red / blue.
* Socks: both sock photos are **120 "الواحد"**. The dark-socks photo carries the seller's green ticks on grey and black only, so only those two colours are offered. The neutral cuff socks say the colour is chosen at random by the seller, so there is no colour selector.
* Tumbler: **485**, colours beige and black as the seller wrote.
* Crescent décor: **265**. Two finishes appear in the photos (gold on black base; pink on natural wood) but nobody confirmed they are options of one product, so they are **not** a selector: the description asks the customer to confirm the finish on WhatsApp.
* Tumbler: the supplier promo image ("SMEGGEMS", 6–8 h cold / 5–6 h hot) is **not used**: it carries unverified claims and different branding. No heat-retention figure and no brand-authenticity claim is published. The product photo shows a "SMEG" print and another shop's sign in the background; confirm authenticity before using the brand name.
* Availability for all new products is `limited`, like the rest. All are `isNew` so they appear under New arrivals.
* New categories (AR/EN): `home` (المنزل والتقديم / Home & Serving), `winter` (إكسسوارات الشتاء / Winter Accessories), `drinkware` (الأكواب / Drinkware).

### Pending price (price not confirmed)
Set `price: null` on a product. Then the site shows "السعر متاح عند التواصل معنا." / "Contact us for the current price.", hides Add to Cart and the quantity selector, shows an **Ask about the price on WhatsApp** button with the product name pre-filled, omits `offers`/price from the JSON-LD, and sorts the product last when sorting by price. Such a product can never enter the bag (also purged from a saved bag), and `hasPrice()` in `products.ts` is the single check. No product is pending right now.

### Photos
The new originals are in `assets-src/catalog-2026-12/` (descriptive file names = image keys). `crops.json` there lists the only two crops (marketing text removed from the tray photo, tighter frame for the tumbler). `npm run images` processes both the old `IMG-*-WA*.jpg` files and every folder under `assets-src/`. WhatsApp screenshots and the collage were not used as product images.
