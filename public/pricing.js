/*
 * Merch Magic — product pricing
 * =============================
 *
 * Keyed by product slug (filename without .html, same as window.__PRODUCT__.id).
 * `unit` is the price PER PIECE in GBP, excluding VAT, at that quantity.
 * A product with no entry keeps the quote-only page, so this can be filled in
 * incrementally.
 *
 * Optional per product:
 *   minQty    - lowest orderable quantity
 *   leadDays  - [min, max] working days (default [5, 7])
 *   leadLabel - overrides the "5–7 working days" wording, for long lead times
 *   unitNoun  - ["pair", "pairs"] etc. where a unit is not a plain piece
 *   unitNote  - a line under the price, e.g. "12 balls per box"
 *   variants  - specs that price differently; each has its own `tiers` and the
 *               first is the one the page opens on. Use INSTEAD of `tiers`.
 *
 * NOT every figure here is competitor-derived. Entries marked FIRST-PARTY are
 * Merch Magic's own quoted prices and must NOT have a discount applied.
 *
 * ---------------------------------------------------------------------------
 * READ THIS FIRST: THE MONDAY MERCH FIGURES ARE NOT ENTRY PRICES
 *
 * Checked against Monday Merch on 17 Nov 2026, when they began publishing full
 * quantity ladders. The EUR figure recorded against each of the 27 Monday Merch
 * products is their price at 250 to 500 units, NOT at their 15-unit minimum:
 *
 *     Classic T-Shirt   recorded EUR 9.43   their 500-unit price   entry EUR 21.49
 *     Full Colour Mug   recorded EUR 7.86   their 250-unit price   entry EUR 22.18
 *     Classic Hoodie    recorded EUR 30.77  their 250-unit price   entry EUR 39.16
 *
 * So those products set their 15-unit price from a 250-unit benchmark, took 10%
 * off, then discounted further down the ladder. The result is 23% to 67% under
 * Monday Merch at every matched quantity, which is a deliberate position we are
 * keeping, not a mistake to unwind. But it means the deep brackets rest on three
 * compounding discounts and have never been checked against cost.
 *
 * DO NOT re-derive anything from these EUR figures as though they were entry
 * prices. Monday Merch now shows the whole ladder on each product page; read the
 * bracket you actually want.
 *
 * HOW THE ORIGINAL FIGURES WERE DERIVED
 *
 *   Monday Merch price (EUR, see the caveat above)
 *     x 0.8648   the EUR->GBP rate at the time of the original derivation.
 *                It was 0.8356 on 11 Nov 2026, so every EUR-derived line is now
 *                about 3.4% less of an undercut than it was meant to be.
 *     x 0.90     the requested 10% undercut
 *     rounded to the nearest GBP 0.10
 *
 * Each entry records the Monday Merch product matched and its EUR figure.
 *
 * THIRD SOURCE - Merchery (merchery.co), checked 17 Nov 2026
 *
 *   Premium EU supplier, prices in EUR. They publish a range per product rather
 *   than a ladder: the high end is their MOQ price, the low end their volume
 *   floor. They discount far harder with volume than our house curve does, and
 *   on six products they were under us at the deep end. Those ladders have been
 *   re-cut to land 10% under their floor and are marked RE-CUT with the date.
 *
 *   Everything marked UNVERIFIED AGAINST COST is competitor-derived only. No
 *   figure in this file has ever been checked against what Merch Magic pays.
 *
 * THREE THINGS TO CHECK BEFORE THIS GOES LIVE:
 *
 * 1. ONLY THE BASE PRICE IS COMPETITOR-DERIVED. Monday Merch publishes just a
 *    "From" price; per-bracket figures sit behind endpoints their robots.txt
 *    disallows. The higher brackets therefore come from an agreed volume curve
 *    applied to the base, NOT from their data:
 *
 *        base 0%   -5%   -10%   -15%   -22%   -28%   -33%   -38%
 *        across the ladder 15 / 25 / 50 / 100 / 250 / 500 / 1000 / 2500
 *
 *    At the top bracket this compounds with the 10% undercut, landing roughly
 *    30% below Monday Merch's UK price. Check that clears cost at volume.
 *
 * 2. minQty IS 1 EVERYWHERE, because the site promises "no minimum order".
 *    Below the lowest bracket the page hides the price and routes to WhatsApp
 *    for a manual quote, so small runs are never billed at the bulk rate.
 *
 * 3. THESE ARE A COMPETITOR'S PRICES, NOT YOUR COSTS. Monday Merch buys at
 *    different volumes. Check each figure against what you actually pay,
 *    especially the low-value lines where rounding to 10p moves the effective
 *    discount well away from 10%.
 *
 * SECOND SOURCE — Total Merchandise (totalmerchandise.co.uk)
 *
 *   Used for products Monday Merch does not sell. Their pages publish full
 *   quantity/price tables, so these entries keep THEIR ladder rather than the
 *   apparel one, because bracket structure varies by category:
 *
 *     apparel      MOQ 15,  about -47% by 1000   (garment cost dominates)
 *     promo/print  MOQ 50+, about -80% by 2500   (setup cost dominates)
 *
 *   Same 10% undercut applied. Sub-GBP-2 lines round to the penny.
 * ---------------------------------------------------------------------------
 */
window.MM_PRICING = {
  // FIRST-PARTY — Merch Magic's own price list, NOT competitor-derived, so no
  // discount is applied. Three specs, MOQ 30, lead time 3–4 weeks.
  "padel-rackets": {
    minQty: 1, leadDays: [15, 20], leadLabel: "3–4 weeks",
    variants: [
      { name: "Fibre glass", note: "Beginner",
        tiers: [{ qty: 30, unit: 42.40 }, { qty: 50, unit: 35.10 }, { qty: 100, unit: 30.65 }] },
      { name: "6K carbon fibre", note: "Intermediate",
        tiers: [{ qty: 30, unit: 59.50 }, { qty: 50, unit: 47.00 }, { qty: 100, unit: 38.00 }] },
      { name: "18K carbon fibre", note: "Pro",
        tiers: [{ qty: 30, unit: 74.00 }, { qty: 50, unit: 61.00 }, { qty: 100, unit: 48.00 }] }
    ]
  },
  // Total Merchandise "Custom Flex Phone Cases", their ladder, -10%
  "phone-cases": { minQty: 1, tiers: [{ qty: 50, unit: 3.20 }, { qty: 100, unit: 2.30 }, { qty: 250, unit: 1.98 }, { qty: 500, unit: 1.85 }, { qty: 1000, unit: 1.74 }] },
  // Discount Displays "Printed Paper Car Floor Mats", -10%.
  // Only their MOQ-50 price is published; they discount larger runs but don't
  // say by how much. Holding this rate up to 1000 would overcharge, so bigger
  // orders go to WhatsApp via the "+" where we can pass the real break on.
  "car-mats": { minQty: 1, tiers: [{ qty: 50, unit: 1.07 }] },
  // Portfolio Display "Personalised Number Plate Surrounds", -10%.
  // They publish one flat price that holds all the way from 100 to 1000, so
  // the brackets below are deliberately all the same rate — a dealership
  // ordering 500 can just add them to the basket instead of asking us.
  "number-plate-surrounds": { minQty: 1, tiers: [{ qty: 100, unit: 1.99 }, { qty: 250, unit: 1.99 }, { qty: 500, unit: 1.99 }, { qty: 1000, unit: 1.99 }] },

  // 4imprint UK "Seed Paper Door Hanger", their ladder, -10%
  "door-hangers": { minQty: 1, tiers: [{ qty: 250, unit: 1.79 }, { qty: 500, unit: 1.40 }, { qty: 1000, unit: 0.98 }, { qty: 2500, unit: 0.76 }, { qty: 5000, unit: 0.62 }, { qty: 10000, unit: 0.56 }] },

  // 4imprint UK "8gb Twister USB Flashdrive", their ladder, -10%
  "usb-drives": { minQty: 1, tiers: [{ qty: 25, unit: 6.90 }, { qty: 50, unit: 5.10 }, { qty: 100, unit: 4.30 }, { qty: 250, unit: 3.80 }, { qty: 500, unit: 3.60 }, { qty: 1000, unit: 3.40 }, { qty: 2500, unit: 3.10 }] },
  // 4imprint UK "Snel Skipping Rope", their ladder, -10%
  "skipping-ropes": { minQty: 1, tiers: [{ qty: 50, unit: 6.20 }, { qty: 100, unit: 4.70 }, { qty: 250, unit: 4.00 }, { qty: 500, unit: 3.70 }, { qty: 1000, unit: 3.50 }, { qty: 2500, unit: 3.10 }, { qty: 5000, unit: 2.90 }] },

  // Total Merchandise "Srixon AD333 Golf Balls", their ladder, -10%.
  // Sold by the box of 12, which is also how the supplier prices them, so the
  // quantities below are boxes — not balls.
  "golf-balls": { minQty: 1, unitNoun: ["box", "boxes"], unitNote: "12 balls per box",
    tiers: [{ qty: 6, unit: 43.30 }, { qty: 12, unit: 28.50 }, { qty: 24, unit: 25.50 }, { qty: 48, unit: 19.80 }, { qty: 96, unit: 19.30 }] },

  // Total Merchandise "3m x 1m PVC Banner", their ladder, -10%
  "banners": { minQty: 1, tiers: [{ qty: 1, unit: 79.40 }, { qty: 2, unit: 59.30 }, { qty: 3, unit: 53.90 }, { qty: 4, unit: 50.70 }, { qty: 5, unit: 48.20 }, { qty: 10, unit: 45.70 }] },
  // Total Merchandise "Printed Safety Reflective Vest", their ladder, -10%
  "workwear": { minQty: 1, tiers: [{ qty: 25, unit: 5.70 }, { qty: 50, unit: 4.30 }, { qty: 100, unit: 3.50 }, { qty: 250, unit: 2.80 }, { qty: 500, unit: 2.60 }, { qty: 1000, unit: 2.40 }] },

  // Total Merchandise "Economy Roller Banner", their ladder, -10%
  "roller-banners": { minQty: 1, tiers: [{ qty: 1, unit: 83.90 }, { qty: 2, unit: 61.40 }, { qty: 3, unit: 55.90 }, { qty: 4, unit: 51.80 }, { qty: 5, unit: 49.30 }] },
  // Total Merchandise "A4 Clipboard", their ladder, -10%
  "clipboards": { minQty: 1, tiers: [{ qty: 50, unit: 4.10 }, { qty: 100, unit: 3.00 }, { qty: 250, unit: 2.70 }, { qty: 500, unit: 2.50 }, { qty: 1000, unit: 2.30 }] },
  // Total Merchandise "A3 Desk Pads", their ladder, -10%
  "desk-pads": { minQty: 1, tiers: [{ qty: 250, unit: 2.70 }, { qty: 500, unit: 2.40 }, { qty: 1000, unit: 2.10 }, { qty: 2500, unit: 1.97 }, { qty: 5000, unit: 1.93 }] },
  // Total Merchandise "Recycled E Leather Keyring", their ladder, -10%
  "leather-keychains": { minQty: 1, tiers: [{ qty: 50, unit: 4.90 }, { qty: 100, unit: 3.50 }, { qty: 250, unit: 2.60 }, { qty: 500, unit: 2.30 }, { qty: 1000, unit: 2.20 }, { qty: 2500, unit: 1.94 }] },
  // Total Merchandise "Engraved Real Wood Oblong Keyrings", their ladder, -10%
  "wood-keychains": { minQty: 1, tiers: [{ qty: 25, unit: 4.80 }, { qty: 50, unit: 3.30 }, { qty: 100, unit: 2.20 }, { qty: 250, unit: 1.59 }, { qty: 500, unit: 1.43 }, { qty: 1000, unit: 1.33 }, { qty: 2000, unit: 1.27 }] },
  // Total Merchandise "Any Shape Printed Acrylic Keyrings", their ladder, -10%
  "acrylic-keychains": { minQty: 1, tiers: [{ qty: 250, unit: 0.81 }, { qty: 500, unit: 0.69 }, { qty: 1000, unit: 0.61 }, { qty: 2500, unit: 0.57 }, { qty: 5000, unit: 0.53 }] },

  // Total Merchandise "Polyester Drawstring Bags", their ladder, -10%
  "drawstring-bags": { minQty: 1, tiers: [{ qty: 25, unit: 4.70 }, { qty: 50, unit: 2.60 }, { qty: 100, unit: 1.56 }, { qty: 250, unit: 0.97 }, { qty: 500, unit: 0.86 }, { qty: 1000, unit: 0.78 }, { qty: 2500, unit: 0.73 }] },
  // Total Merchandise "Spectrum Lunch Cooler Bag", their ladder, -10%
  "cool-bags": { minQty: 1, tiers: [{ qty: 25, unit: 4.60 }, { qty: 50, unit: 3.20 }, { qty: 100, unit: 2.30 }, { qty: 250, unit: 1.77 }, { qty: 500, unit: 1.46 }, { qty: 1000, unit: 1.34 }, { qty: 2500, unit: 1.27 }] },
  // Total Merchandise "500ml Active Protein Shaker Bottles", their ladder, -10%
  "protein-shakers": { minQty: 1, tiers: [{ qty: 50, unit: 4.80 }, { qty: 100, unit: 3.50 }, { qty: 250, unit: 2.80 }, { qty: 500, unit: 2.50 }, { qty: 1000, unit: 2.40 }, { qty: 2500, unit: 2.30 }] },
  // Total Merchandise "Microfibre Screen Cleaning Cloths", their ladder, -10%
  "microfibre-cloths": { minQty: 1, tiers: [{ qty: 100, unit: 1.05 }, { qty: 250, unit: 0.65 }, { qty: 500, unit: 0.46 }, { qty: 1000, unit: 0.40 }, { qty: 2500, unit: 0.33 }] },

  // Total Merchandise "PVC Easel Calendars", their ladder, -10%
  "calendars": { minQty: 1, tiers: [{ qty: 25, unit: 8.70 }, { qty: 50, unit: 6.40 }, { qty: 100, unit: 4.10 }, { qty: 250, unit: 3.00 }, { qty: 500, unit: 2.70 }, { qty: 1000, unit: 2.40 }] },
  // Total Merchandise "Recycled A4 Conference Folder", their ladder, -10%
  "folders": { minQty: 1, tiers: [{ qty: 50, unit: 9.80 }, { qty: 100, unit: 8.10 }, { qty: 250, unit: 7.70 }, { qty: 500, unit: 7.40 }, { qty: 1000, unit: 7.20 }] },
  // Total Merchandise "Car Air Fresheners", their ladder, -10%
  //   NOTE: their MOQ 250, then multiples of 500
  "air-fresheners": { minQty: 1, tiers: [{ qty: 250, unit: 0.86 }, { qty: 500, unit: 0.52 }, { qty: 1000, unit: 0.37 }, { qty: 2500, unit: 0.32 }, { qty: 5000, unit: 0.27 }] },
  // Total Merchandise "Silicone Wristbands", their ladder, -10%
  "wristbands": { minQty: 1, tiers: [{ qty: 250, unit: 0.43 }, { qty: 500, unit: 0.32 }, { qty: 1000, unit: 0.24 }, { qty: 2500, unit: 0.20 }, { qty: 5000, unit: 0.16 }] },
  // Total Merchandise "Credit Card Flexible Fridge Magnets", their ladder, -10%
  "magnets": { minQty: 1, tiers: [{ qty: 100, unit: 1.22 }, { qty: 250, unit: 0.59 }, { qty: 500, unit: 0.34 }, { qty: 1000, unit: 0.22 }, { qty: 2500, unit: 0.14 }] },
  // Total Merchandise "Brite Mat Mouse Mat", their ladder, -10%
  "mouse-pads": { minQty: 1, tiers: [{ qty: 100, unit: 2.90 }, { qty: 250, unit: 1.71 }, { qty: 500, unit: 1.40 }, { qty: 1000, unit: 1.18 }, { qty: 2500, unit: 1.14 }] },
  // Total Merchandise "Laminated Card Bookmark", their ladder, -10%
  "bookmarks": { minQty: 1, tiers: [{ qty: 100, unit: 0.88 }, { qty: 250, unit: 0.44 }, { qty: 500, unit: 0.29 }, { qty: 1000, unit: 0.18 }, { qty: 2500, unit: 0.12 }] },

  // Total Merchandise "Size 5 Promo Football", their ladder, -10%
  "footballs": { minQty: 1, tiers: [{ qty: 25, unit: 9.20 }, { qty: 50, unit: 6.50 }, { qty: 100, unit: 5.70 }, { qty: 250, unit: 5.50 }, { qty: 500, unit: 5.30 }, { qty: 1000, unit: 5.10 }] },
  // Total Merchandise "Orbit Recycled Plastic Frisbee", their ladder, -10%
  "frisbees": { minQty: 1, tiers: [{ qty: 100, unit: 2.00 }, { qty: 250, unit: 1.59 }, { qty: 500, unit: 1.28 }, { qty: 1000, unit: 1.12 }, { qty: 2500, unit: 1.04 }] },
  // Total Merchandise "All Over Printed Yoga Mat", their ladder, -10%
  "yoga-mats": { minQty: 1, tiers: [{ qty: 5, unit: 49.30 }, { qty: 10, unit: 46.70 }, { qty: 25, unit: 44.10 }, { qty: 50, unit: 43.30 }, { qty: 100, unit: 42.30 }] },
  // Total Merchandise "Beechfield Original Cuffed Beanies", their ladder, -10%
  "beanies": { minQty: 1, tiers: [{ qty: 25, unit: 7.40 }, { qty: 50, unit: 5.30 }, { qty: 100, unit: 4.60 }, { qty: 250, unit: 4.30 }, { qty: 500, unit: 4.10 }, { qty: 1000, unit: 3.80 }] },
  // Total Merchandise "Logo Classic Dress Socks", their ladder, -10%
  "socks": { minQty: 1, unitNoun: ["pair", "pairs"], tiers: [{ qty: 100, unit: 5.20 }, { qty: 250, unit: 4.50 }, { qty: 500, unit: 3.20 }, { qty: 1000, unit: 2.50 }] },
  // Total Merchandise "Shara Recycled Aprons", their ladder, -10%
  //   NOTE: their figures were a limited-time offer, not list price
  // Volume brackets RE-CUT 17 Nov 2026. Custom Planet sell the same Shara apron
  // at £2.53 ex VAT at 1000+, under our old £3.60 floor. Total Merchandise's
  // £7.54 at 25 is a "while stocks last" price running to 19/12/2026; their list
  // is £10.38, so the entry bracket has plenty of room and stays where it is.
  // ⚠ UNVERIFIED AGAINST COST at 250 and below.
  "aprons": { minQty: 1, tiers: [{ qty: 25, unit: 6.70 }, { qty: 50, unit: 5.50 }, { qty: 100, unit: 4.50 }, { qty: 250, unit: 3.40 }, { qty: 500, unit: 2.80 }, { qty: 1000, unit: 2.30 }] },

  // Total Merchandise "Metal Trolley Coin Keyring (exact match)", their ladder, -10%
  "trolley-coin-keychains": { minQty: 1, tiers: [{ qty: 100, unit: 1.12 }, { qty: 250, unit: 0.62 }, { qty: 500, unit: 0.46 }, { qty: 1000, unit: 0.38 }, { qty: 2500, unit: 0.34 }] },
  // Total Merchandise "Metal Trolley Coin Keyring (both metal keyrings)", their ladder, -10%
  "metal-keychains": { minQty: 1, tiers: [{ qty: 100, unit: 1.12 }, { qty: 250, unit: 0.62 }, { qty: 500, unit: 0.46 }, { qty: 1000, unit: 0.38 }, { qty: 2500, unit: 0.34 }] },
  // Total Merchandise "Recycled Plastic Keyrings (plastic keyring)", their ladder, -10%
  "pvc-keychains": { minQty: 1, tiers: [{ qty: 50, unit: 2.70 }, { qty: 100, unit: 1.52 }, { qty: 250, unit: 0.73 }, { qty: 500, unit: 0.56 }, { qty: 1000, unit: 0.48 }, { qty: 2500, unit: 0.40 }] },
  // Total Merchandise "Stress Balls (exact match)", their ladder, -10%
  "stress-balls": { minQty: 1, tiers: [{ qty: 50, unit: 3.50 }, { qty: 100, unit: 1.94 }, { qty: 250, unit: 1.12 }, { qty: 500, unit: 0.90 }, { qty: 1000, unit: 0.78 }, { qty: 2500, unit: 0.71 }] },
  // Total Merchandise "Fruit of the Loom Polo Shirts (exact match)", their ladder, -10%
  "polo-shirts": { minQty: 1, tiers: [{ qty: 15, unit: 10.50 }, { qty: 25, unit: 9.10 }, { qty: 50, unit: 7.50 }, { qty: 100, unit: 6.70 }, { qty: 250, unit: 6.30 }, { qty: 500, unit: 5.90 }, { qty: 1000, unit: 5.60 }] },

  // matched to Monday Merch "Classic Backpack" (€46.68 = £40.37)
  "backpacks": { minQty: 1, tiers: [{ qty: 15, unit: 36.30 }, { qty: 25, unit: 34.50 }, { qty: 50, unit: 32.70 }, { qty: 100, unit: 30.90 }, { qty: 250, unit: 28.30 }, { qty: 500, unit: 26.10 }, { qty: 1000, unit: 24.30 }, { qty: 2500, unit: 22.50 }] },
  // matched to Monday Merch "Shape Lapel Pin" (€4.01 = £3.47)
  "badges": { minQty: 1, tiers: [{ qty: 50, unit: 3.10 }, { qty: 100, unit: 2.90 }, { qty: 250, unit: 2.80 }, { qty: 500, unit: 2.60 }, { qty: 1000, unit: 2.40 }, { qty: 2500, unit: 2.20 }] },
  // matched to Monday Merch "Dad Cap" (€13.67 = £11.82)
  "caps": { minQty: 1, tiers: [{ qty: 15, unit: 10.60 }, { qty: 25, unit: 10.10 }, { qty: 50, unit: 9.50 }, { qty: 100, unit: 9.00 }, { qty: 250, unit: 8.30 }, { qty: 500, unit: 7.60 }, { qty: 1000, unit: 7.10 }, { qty: 2500, unit: 6.60 }] },
  // matched to Monday Merch "6-in-1 Charger" (€8.93 = £7.72)
  "charging-cables": { minQty: 1, tiers: [{ qty: 15, unit: 7.00 }, { qty: 25, unit: 6.60 }, { qty: 50, unit: 6.30 }, { qty: 100, unit: 6.00 }, { qty: 250, unit: 5.50 }, { qty: 500, unit: 5.00 }, { qty: 1000, unit: 4.70 }, { qty: 2500, unit: 4.30 }] },
  // matched to Monday Merch "M&M Candy" (€2.06 = £1.78)
  "confectionery": { minQty: 1, tiers: [{ qty: 600, unit: 1.60 }, { qty: 1000, unit: 1.52 }, { qty: 2500, unit: 1.44 }] },
  // matched to Monday Merch "Moleskine Notebook" (€27.59 = £23.86)
  "diaries": { minQty: 1, tiers: [{ qty: 15, unit: 21.50 }, { qty: 25, unit: 20.40 }, { qty: 50, unit: 19.40 }, { qty: 100, unit: 18.30 }, { qty: 250, unit: 16.80 }, { qty: 500, unit: 15.50 }, { qty: 1000, unit: 14.40 }, { qty: 2500, unit: 13.30 }] },
  // matched to Monday Merch "Printed Box" (€5.01 = £4.33)
  "gift-boxes": { minQty: 1, tiers: [{ qty: 15, unit: 3.90 }, { qty: 25, unit: 3.70 }, { qty: 50, unit: 3.50 }, { qty: 100, unit: 3.30 }, { qty: 250, unit: 3.00 }, { qty: 500, unit: 2.80 }, { qty: 1000, unit: 2.60 }, { qty: 2500, unit: 2.40 }] },
  // matched to Monday Merch "Premium Card" (€0.54 = £0.47)
  "greeting-cards": { minQty: 1, tiers: [{ qty: 15, unit: 0.42 }, { qty: 25, unit: 0.40 }, { qty: 50, unit: 0.38 }, { qty: 100, unit: 0.36 }, { qty: 250, unit: 0.33 }, { qty: 500, unit: 0.30 }, { qty: 1000, unit: 0.28 }, { qty: 2500, unit: 0.26 }] },
  // matched to Monday Merch "Duffel Weekend Bag" (€52.92 = £45.77)
  "gym-bags": { minQty: 1, tiers: [{ qty: 15, unit: 41.20 }, { qty: 25, unit: 39.10 }, { qty: 50, unit: 37.10 }, { qty: 100, unit: 35.00 }, { qty: 250, unit: 32.10 }, { qty: 500, unit: 29.70 }, { qty: 1000, unit: 27.60 }, { qty: 2500, unit: 25.50 }] },
  // matched to Monday Merch "Active Dry Towel" (€18.85 = £16.30)
  "gym-towels": { minQty: 1, tiers: [{ qty: 15, unit: 14.70 }, { qty: 25, unit: 14.00 }, { qty: 50, unit: 13.20 }, { qty: 100, unit: 12.50 }, { qty: 250, unit: 11.50 }, { qty: 500, unit: 10.60 }, { qty: 1000, unit: 9.80 }, { qty: 2500, unit: 9.10 }] },
  // matched to Monday Merch "Classic Hoodie" (€30.77 = £26.61)
  "hoodies": { minQty: 1, tiers: [{ qty: 15, unit: 23.90 }, { qty: 25, unit: 22.70 }, { qty: 50, unit: 21.50 }, { qty: 100, unit: 20.30 }, { qty: 250, unit: 18.60 }, { qty: 500, unit: 17.20 }, { qty: 1000, unit: 16.00 }, { qty: 2500, unit: 14.80 }] },
  // matched to Monday Merch "Columbia Men's Full Zip Fleece Jacket" (€82.04 = £70.95)
  "jackets": { minQty: 1, tiers: [{ qty: 15, unit: 63.90 }, { qty: 25, unit: 60.70 }, { qty: 50, unit: 57.50 }, { qty: 100, unit: 54.30 }, { qty: 250, unit: 49.80 }, { qty: 500, unit: 46.00 }, { qty: 1000, unit: 42.80 }, { qty: 2500, unit: 39.60 }] },
  // matched to Monday Merch "Full Colour Lanyard" (€1.58 = £1.37)
  "lanyards": { minQty: 1, tiers: [{ qty: 100, unit: 1.23 }, { qty: 250, unit: 1.17 }, { qty: 500, unit: 1.11 }, { qty: 1000, unit: 1.05 }, { qty: 2500, unit: 0.96 }] },
  // matched to Monday Merch "12-15 Laptop Case" (€28.33 = £24.50)
  "laptop-bags": { minQty: 1, tiers: [{ qty: 15, unit: 22.00 }, { qty: 25, unit: 20.90 }, { qty: 50, unit: 19.80 }, { qty: 100, unit: 18.70 }, { qty: 250, unit: 17.20 }, { qty: 500, unit: 15.80 }, { qty: 1000, unit: 14.70 }, { qty: 2500, unit: 13.60 }] },
  // Entry held at the Monday Merch figure. Volume brackets RE-CUT 17 Nov 2026
  // against Merchery "Ceramic mug" (€2.91 floor = £2.43), who were 56% under us
  // at volume. Note the spec gap: theirs is a plain ceramic, ours was matched to
  // a full-colour wrap, so some of that gap is product and not margin.
  // ⚠ UNVERIFIED AGAINST COST at 250 and below.
  "mugs": { minQty: 1, tiers: [{ qty: 15, unit: 6.10 }, { qty: 25, unit: 5.50 }, { qty: 50, unit: 4.80 }, { qty: 100, unit: 4.20 }, { qty: 250, unit: 3.50 }, { qty: 500, unit: 3.00 }, { qty: 1000, unit: 2.60 }, { qty: 2500, unit: 2.20 }] },
  // matched to Monday Merch "Basic Notebook" (€5.86 = £5.07)
  "notebooks": { minQty: 1, tiers: [{ qty: 15, unit: 4.60 }, { qty: 25, unit: 4.40 }, { qty: 50, unit: 4.10 }, { qty: 100, unit: 3.90 }, { qty: 250, unit: 3.60 }, { qty: 500, unit: 3.30 }, { qty: 1000, unit: 3.10 }, { qty: 2500, unit: 2.90 }] },
  // Matched 19 Dec 2026 to Monday Merch "Classic Pen" (classic-pen-103), bracket
  // by bracket from their published ladder: EUR 10.29 / 6.97 / 4.51 / 3.16 /
  // 2.62 / 2.32 at 15 / 25 / 50 / 100 / 200 / 250, x 0.8514 (EUR->GBP that day)
  // x 0.90 (10% undercut), to the penny. Minimum is their 15. They publish
  // nothing past 250, so 250+ is billed at the 250 price; quote bigger runs.
  // ⚠ UNVERIFIED AGAINST COST.
  "pens": { minQty: 15, tiers: [{ qty: 15, unit: 7.88 }, { qty: 25, unit: 5.34 }, { qty: 50, unit: 3.46 }, { qty: 100, unit: 2.42 }, { qty: 200, unit: 2.01 }, { qty: 250, unit: 1.78 }] },
  // matched to Monday Merch "Basic Toiletry Bag" (€8.65 = £7.48)
  "pouches": { minQty: 1, tiers: [{ qty: 15, unit: 6.70 }, { qty: 25, unit: 6.40 }, { qty: 50, unit: 6.00 }, { qty: 100, unit: 5.70 }, { qty: 250, unit: 5.20 }, { qty: 500, unit: 4.80 }, { qty: 1000, unit: 4.50 }, { qty: 2500, unit: 4.20 }] },
  // matched to Monday Merch "4000 mAh Powerbank" (€32.03 = £27.70)
  "power-banks": { minQty: 1, tiers: [{ qty: 15, unit: 24.90 }, { qty: 25, unit: 23.70 }, { qty: 50, unit: 22.40 }, { qty: 100, unit: 21.20 }, { qty: 250, unit: 19.40 }, { qty: 500, unit: 17.90 }, { qty: 1000, unit: 16.70 }, { qty: 2500, unit: 15.40 }] },
  // matched to Monday Merch "Quick Dry Sport T-Shirt" (€17.17 = £14.85)
  "sportswear": { minQty: 1, tiers: [{ qty: 15, unit: 13.40 }, { qty: 25, unit: 12.70 }, { qty: 50, unit: 12.10 }, { qty: 100, unit: 11.40 }, { qty: 250, unit: 10.50 }, { qty: 500, unit: 9.60 }, { qty: 1000, unit: 9.00 }, { qty: 2500, unit: 8.30 }] },
  // Entry held at the Monday Merch figure. Volume brackets RE-CUT 17 Nov 2026
  // against Merchery "Compostable stickers" (€0.22 floor = £0.18).
  // ⚠ UNVERIFIED AGAINST COST. At 17p a sticker, rounding to the penny is worth
  // 6% on its own, so check this one against real print cost before trusting it.
  "stickers": { minQty: 1, tiers: [{ qty: 15, unit: 0.44 }, { qty: 25, unit: 0.40 }, { qty: 50, unit: 0.35 }, { qty: 100, unit: 0.31 }, { qty: 250, unit: 0.26 }, { qty: 500, unit: 0.23 }, { qty: 1000, unit: 0.20 }, { qty: 2500, unit: 0.17 }] },
  // RE-CUT 17 Nov 2026 against Merchery "Recycled sticky notes" (€0.63–€2.69),
  // who beat us at BOTH ends: their MOQ price undercut our entry and their
  // volume price was a quarter of ours. Their spread is 4.3x across the ladder
  // and ours was 1.15x, which is why the curve below falls so much harder than
  // the house curve. Monday Merch's €2.96 is no longer the benchmark.
  // ⚠ UNVERIFIED AGAINST COST at 500 and below.
  "sticky-notes": { minQty: 1, tiers: [{ qty: 250, unit: 2.00 }, { qty: 500, unit: 1.31 }, { qty: 1000, unit: 0.84 }, { qty: 2500, unit: 0.47 }] },
  // matched to Monday Merch "Premium Sweatshirt" (€41.22 = £35.65)
  "sweatshirts": { minQty: 1, tiers: [{ qty: 15, unit: 32.10 }, { qty: 25, unit: 30.50 }, { qty: 50, unit: 28.90 }, { qty: 100, unit: 27.30 }, { qty: 250, unit: 25.00 }, { qty: 500, unit: 23.10 }, { qty: 1000, unit: 21.50 }, { qty: 2500, unit: 19.90 }] },
  // Entry held. Volume brackets RE-CUT 17 Nov 2026 against Merchery "T-shirt
  // heavy" (€5.45 floor = £4.55), who had drawn level with our deepest bracket.
  // The old €9.43 was NOT Monday Merch's entry price, see the header note.
  // ⚠ UNVERIFIED AGAINST COST at 1000 and below.
  "t-shirts": { minQty: 1, tiers: [{ qty: 15, unit: 7.30 }, { qty: 25, unit: 6.90 }, { qty: 50, unit: 6.40 }, { qty: 100, unit: 5.90 }, { qty: 250, unit: 5.30 }, { qty: 500, unit: 4.90 }, { qty: 1000, unit: 4.50 }, { qty: 2500, unit: 4.10 }] },
  // matched to Monday Merch "Classic Tote Bag" (€9.26 = £8.01)
  "tote-bags": { minQty: 1, tiers: [{ qty: 15, unit: 7.20 }, { qty: 25, unit: 6.80 }, { qty: 50, unit: 6.50 }, { qty: 100, unit: 6.10 }, { qty: 250, unit: 5.60 }, { qty: 500, unit: 5.20 }, { qty: 1000, unit: 4.80 }, { qty: 2500, unit: 4.50 }] },
  // matched to Monday Merch "Urban Thermo" (€18.88 = £16.33)
  "travel-mugs": { minQty: 1, tiers: [{ qty: 15, unit: 14.70 }, { qty: 25, unit: 14.00 }, { qty: 50, unit: 13.20 }, { qty: 100, unit: 12.50 }, { qty: 250, unit: 11.50 }, { qty: 500, unit: 10.60 }, { qty: 1000, unit: 9.80 }, { qty: 2500, unit: 9.10 }] },
  // matched to Monday Merch "Compact Small Tumbler" (€12.75 = £11.03)
  "tumblers": { minQty: 1, tiers: [{ qty: 15, unit: 9.90 }, { qty: 25, unit: 9.40 }, { qty: 50, unit: 8.90 }, { qty: 100, unit: 8.40 }, { qty: 250, unit: 7.70 }, { qty: 500, unit: 7.10 }, { qty: 1000, unit: 6.60 }, { qty: 2500, unit: 6.10 }] },
  // matched to Monday Merch "Mini Umbrella" (€16.47 = £14.24)
  "umbrellas": { minQty: 1, tiers: [{ qty: 15, unit: 12.80 }, { qty: 25, unit: 12.20 }, { qty: 50, unit: 11.50 }, { qty: 100, unit: 10.90 }, { qty: 250, unit: 10.00 }, { qty: 500, unit: 9.20 }, { qty: 1000, unit: 8.60 }, { qty: 2500, unit: 7.90 }] },
  // matched to Monday Merch "Sleek Bottle" (€10.09 = £8.73)
  "water-bottles": { minQty: 1, tiers: [{ qty: 15, unit: 7.90 }, { qty: 25, unit: 7.50 }, { qty: 50, unit: 7.10 }, { qty: 100, unit: 6.70 }, { qty: 250, unit: 6.20 }, { qty: 500, unit: 5.70 }, { qty: 1000, unit: 5.30 }, { qty: 2500, unit: 4.90 }] },
  // matched to Monday Merch "Kiss-Cut Stickers" (€0.36 = £0.31)
  "windshield-stickers": { minQty: 1, tiers: [{ qty: 15, unit: 0.28 }, { qty: 25, unit: 0.27 }, { qty: 50, unit: 0.25 }, { qty: 100, unit: 0.24 }, { qty: 250, unit: 0.22 }, { qty: 500, unit: 0.20 }, { qty: 1000, unit: 0.19 }, { qty: 2500, unit: 0.17 }] },
};
