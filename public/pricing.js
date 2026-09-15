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
 *   minQty   - lowest orderable quantity
 *   leadDays - [min, max] working days (default [5, 7])
 *
 * ---------------------------------------------------------------------------
 * HOW THESE FIGURES WERE DERIVED  (review before trusting them)
 *
 *   Monday Merch entry price (EUR, at their stated minimum)
 *     x 0.8648   their own published GBP list rate, taken from two products
 *                they list in both currencies and verified to the penny
 *     x 0.90     the requested 10% undercut
 *     rounded to the nearest GBP 0.10
 *
 * Each entry records the Monday Merch product matched and its EUR figure.
 *
 * THREE THINGS TO CHECK BEFORE THIS GOES LIVE:
 *
 * 1. ONE PRICE POINT PER PRODUCT. Monday Merch publishes only a "From" price;
 *    per-bracket figures come from endpoints their robots.txt disallows and
 *    were not collected. Each product has a single tier, so there is currently
 *    no volume discount. Adding brackets needs a discount policy of your own.
 *
 * 2. minQty IS 1 EVERYWHERE, because the site promises "no minimum order".
 *    Below the lowest bracket the page hides the price and routes to WhatsApp
 *    for a manual quote, so small runs are never billed at the bulk rate.
 *
 * 3. THESE ARE A COMPETITOR'S PRICES, NOT YOUR COSTS. Monday Merch buys at
 *    different volumes. Check each figure against what you actually pay,
 *    especially the low-value lines where rounding to 10p moves the effective
 *    discount well away from 10%.
 * ---------------------------------------------------------------------------
 */
window.MM_PRICING = {
  // matched to Monday Merch "Classic Backpack" (€46.68 = £40.37)
  "backpacks": { minQty: 1, tiers: [{ qty: 15, unit: 36.30 }] },
  // matched to Monday Merch "Shape Lapel Pin" (€4.01 = £3.47)
  "badges": { minQty: 1, tiers: [{ qty: 50, unit: 3.10 }] },
  // matched to Monday Merch "Dad Cap" (€13.67 = £11.82)
  "caps": { minQty: 1, tiers: [{ qty: 15, unit: 10.60 }] },
  // matched to Monday Merch "6-in-1 Charger" (€8.93 = £7.72)
  "charging-cables": { minQty: 1, tiers: [{ qty: 15, unit: 7.00 }] },
  // matched to Monday Merch "M&M Candy" (€2.06 = £1.78)
  "confectionery": { minQty: 1, tiers: [{ qty: 600, unit: 1.60 }] },
  // matched to Monday Merch "Moleskine Notebook" (€27.59 = £23.86)
  "diaries": { minQty: 1, tiers: [{ qty: 15, unit: 21.50 }] },
  // matched to Monday Merch "Printed Box" (€5.01 = £4.33)
  "gift-boxes": { minQty: 1, tiers: [{ qty: 15, unit: 3.90 }] },
  // matched to Monday Merch "Premium Card" (€0.54 = £0.47)
  "greeting-cards": { minQty: 1, tiers: [{ qty: 15, unit: 0.40 }] },
  // matched to Monday Merch "Duffel Weekend Bag" (€52.92 = £45.77)
  "gym-bags": { minQty: 1, tiers: [{ qty: 15, unit: 41.20 }] },
  // matched to Monday Merch "Active Dry Towel" (€18.85 = £16.30)
  "gym-towels": { minQty: 1, tiers: [{ qty: 15, unit: 14.70 }] },
  // matched to Monday Merch "Classic Hoodie" (€30.77 = £26.61)
  "hoodies": { minQty: 1, tiers: [{ qty: 15, unit: 23.90 }] },
  // matched to Monday Merch "Columbia Men's Full Zip Fleece Jacket" (€82.04 = £70.95)
  "jackets": { minQty: 1, tiers: [{ qty: 15, unit: 63.90 }] },
  // matched to Monday Merch "Full Colour Lanyard" (€1.58 = £1.37)
  "lanyards": { minQty: 1, tiers: [{ qty: 100, unit: 1.20 }] },
  // matched to Monday Merch "12-15 Laptop Case" (€28.33 = £24.50)
  "laptop-bags": { minQty: 1, tiers: [{ qty: 15, unit: 22.00 }] },
  // matched to Monday Merch "Full Colour Mug" (€7.86 = £6.80)
  "mugs": { minQty: 1, tiers: [{ qty: 15, unit: 6.10 }] },
  // matched to Monday Merch "Basic Notebook" (€5.86 = £5.07)
  "notebooks": { minQty: 1, tiers: [{ qty: 15, unit: 4.60 }] },
  // matched to Monday Merch "Classic Pen" (€1.78 = £1.54)
  "pens": { minQty: 1, tiers: [{ qty: 15, unit: 1.40 }] },
  // matched to Monday Merch "Basic Toiletry Bag" (€8.65 = £7.48)
  "pouches": { minQty: 1, tiers: [{ qty: 15, unit: 6.70 }] },
  // matched to Monday Merch "4000 mAh Powerbank" (€32.03 = £27.70)
  "power-banks": { minQty: 1, tiers: [{ qty: 15, unit: 24.90 }] },
  // matched to Monday Merch "Quick Dry Sport T-Shirt" (€17.17 = £14.85)
  "sportswear": { minQty: 1, tiers: [{ qty: 15, unit: 13.40 }] },
  // matched to Monday Merch "Die-Cut Stickers" (€0.57 = £0.49)
  "stickers": { minQty: 1, tiers: [{ qty: 15, unit: 0.40 }] },
  // matched to Monday Merch "Sticky Notes" (€2.96 = £2.56)
  "sticky-notes": { minQty: 1, tiers: [{ qty: 250, unit: 2.30 }] },
  // matched to Monday Merch "Premium Sweatshirt" (€41.22 = £35.65)
  "sweatshirts": { minQty: 1, tiers: [{ qty: 15, unit: 32.10 }] },
  // matched to Monday Merch "Classic T-Shirt" (€9.43 = £8.16)
  "t-shirts": { minQty: 1, tiers: [{ qty: 15, unit: 7.30 }] },
  // matched to Monday Merch "Classic Tote Bag" (€9.26 = £8.01)
  "tote-bags": { minQty: 1, tiers: [{ qty: 15, unit: 7.20 }] },
  // matched to Monday Merch "Urban Thermo" (€18.88 = £16.33)
  "travel-mugs": { minQty: 1, tiers: [{ qty: 15, unit: 14.70 }] },
  // matched to Monday Merch "Compact Small Tumbler" (€12.75 = £11.03)
  "tumblers": { minQty: 1, tiers: [{ qty: 15, unit: 9.90 }] },
  // matched to Monday Merch "Mini Umbrella" (€16.47 = £14.24)
  "umbrellas": { minQty: 1, tiers: [{ qty: 15, unit: 12.80 }] },
  // matched to Monday Merch "Sleek Bottle" (€10.09 = £8.73)
  "water-bottles": { minQty: 1, tiers: [{ qty: 15, unit: 7.90 }] },
  // matched to Monday Merch "Kiss-Cut Stickers" (€0.36 = £0.31)
  "windshield-stickers": { minQty: 1, tiers: [{ qty: 15, unit: 0.30 }] },
};
