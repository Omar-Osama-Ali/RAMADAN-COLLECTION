# Product data

Source of truth: the WhatsApp group export (19 Dec 2026) and its photos. Each product = the photo the seller priced +
the "على الطبيعة" (real-life) photos that followed it. Prices are EGP, **full-payment** prices.

Fields in `src/data/products.ts`: `id`, `slug`, `name {ar,en}`, `description {ar,en}`, `category` (+`alsoIn`), `price`, `priceUnit`
(`item | pair | set | piece | bag | listed`), `images[]` + `alts[]`, optional `variations`, optional `dimensions`, `availability`, `featured`, `isNew`, `seq` (posting order = "newest"), `keywords` (search aid only).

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

Rules applied
* **Availability** is `limited` for everything: the seller said a small quantity of each product was ordered. No stock numbers are shown anywhere.
* **Variations** (tissue-box colors, burner colors, candle shapes) are only options visible in the photos. They are optional preferences that the shop confirms on WhatsApp; the UI says so.
* **Dimensions**: only rc-008 (cone size printed on its product photo). Materials, delivery, discounts and deposit amounts are not published.
* Categories: lanterns also lists the two lantern string lights (`alsoIn`). `gifts` has no products and is hidden.
* Not listed: photo WA0055 (price message deleted in the chat). Add it once the seller confirms name and price.

To add a product: add the photos to `assets-src/`, run `npm run images`, append an entry to `products.ts`, rebuild.
