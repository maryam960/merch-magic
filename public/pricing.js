/*
 * Merch Magic — product pricing
 * =============================
 *
 * Keyed by product slug (filename without .html, same as window.__PRODUCT__.id).
 * `unit` is the price PER PIECE in GBP, excluding VAT, at that quantity.
 * A product with no entry here keeps the quote-only page, so this can be
 * filled in incrementally.
 *
 * Optional per product:
 *   minQty   - lowest orderable quantity
 *   leadDays - [min, max] working days (default [5, 7])
 *
 * ---------------------------------------------------------------------------
 * HOW THESE FIGURES WERE DERIVED  (review before trusting them)
 *
 *   Monday Merch entry price (EUR, at their stated minimum)
 *     x 0.8648   their own published GBP list rate
 *     x 0.85     the requested 15% undercut
 *     rounded to the nearest GBP 0.10
 *
 * Each entry records the Monday Merch product it was matched against.
 *
 * TWO IMPORTANT LIMITS:
 *
 * 1. ONE PRICE POINT PER PRODUCT. Monday Merch only publishes a "From" price
 *    on its catalogue; the per-bracket figures are served from endpoints their
 *    robots.txt disallows, so they were not collected. Each product therefore
 *    has a single tier at Monday Merch's own minimum. Volume brackets need a
 *    discount policy that is yours to set.
 *
 * 2. THESE ARE A COMPETITOR'S PRICES, NOT YOUR COSTS. Monday Merch buys at
 *    different volumes. Check each figure against what you actually pay before
 *    this goes live — particularly the low-value items, where 15% off a large
 *    supplier's price can fall under cost.
 * ---------------------------------------------------------------------------
 */
window.MM_PRICING = {
  // matched to Monday Merch "Classic Backpack"
  "backpacks": { minQty: 15, tiers: [{ qty: 15, unit: 34.30 }] },
  // matched to Monday Merch "Shape Lapel Pin"
  "badges": { minQty: 50, tiers: [{ qty: 50, unit: 2.90 }] },
  // matched to Monday Merch "Dad Cap"
  "caps": { minQty: 15, tiers: [{ qty: 15, unit: 10.00 }] },
  // matched to Monday Merch "6-in-1 Charger"
  "charging-cables": { minQty: 15, tiers: [{ qty: 15, unit: 6.60 }] },
  // matched to Monday Merch "M&M Candy"
  "confectionery": { minQty: 600, tiers: [{ qty: 600, unit: 1.50 }] },
  // matched to Monday Merch "Moleskine Notebook"
  "diaries": { minQty: 15, tiers: [{ qty: 15, unit: 20.30 }] },
  // matched to Monday Merch "Printed Box"
  "gift-boxes": { minQty: 15, tiers: [{ qty: 15, unit: 3.70 }] },
  // matched to Monday Merch "Premium Card"
  "greeting-cards": { minQty: 15, tiers: [{ qty: 15, unit: 0.40 }] },
  // matched to Monday Merch "Duffel Weekend Bag"
  "gym-bags": { minQty: 15, tiers: [{ qty: 15, unit: 38.90 }] },
  // matched to Monday Merch "Active Dry Towel"
  "gym-towels": { minQty: 15, tiers: [{ qty: 15, unit: 13.90 }] },
  // matched to Monday Merch "Classic Hoodie"
  "hoodies": { minQty: 15, tiers: [{ qty: 15, unit: 22.60 }] },
  // matched to Monday Merch "Columbia Men's Full Zip Fleece Jacket"
  "jackets": { minQty: 15, tiers: [{ qty: 15, unit: 60.30 }] },
  // matched to Monday Merch "Full Colour Lanyard"
  "lanyards": { minQty: 100, tiers: [{ qty: 100, unit: 1.20 }] },
  // matched to Monday Merch "12-15 Laptop Case"
  "laptop-bags": { minQty: 15, tiers: [{ qty: 15, unit: 20.80 }] },
  // matched to Monday Merch "Full Colour Mug"
  "mugs": { minQty: 15, tiers: [{ qty: 15, unit: 5.80 }] },
  // matched to Monday Merch "Basic Notebook"
  "notebooks": { minQty: 15, tiers: [{ qty: 15, unit: 4.30 }] },
  // matched to Monday Merch "Classic Pen"
  "pens": { minQty: 15, tiers: [{ qty: 15, unit: 1.30 }] },
  // matched to Monday Merch "Basic Toiletry Bag"
  "pouches": { minQty: 15, tiers: [{ qty: 15, unit: 6.40 }] },
  // matched to Monday Merch "4000 mAh Powerbank"
  "power-banks": { minQty: 15, tiers: [{ qty: 15, unit: 23.50 }] },
  // matched to Monday Merch "Quick Dry Sport T-Shirt"
  "sportswear": { minQty: 15, tiers: [{ qty: 15, unit: 12.60 }] },
  // matched to Monday Merch "Die-Cut Stickers"
  "stickers": { minQty: 15, tiers: [{ qty: 15, unit: 0.40 }] },
  // matched to Monday Merch "Sticky Notes"
  "sticky-notes": { minQty: 250, tiers: [{ qty: 250, unit: 2.20 }] },
  // matched to Monday Merch "Premium Sweatshirt"
  "sweatshirts": { minQty: 15, tiers: [{ qty: 15, unit: 30.30 }] },
  // matched to Monday Merch "Classic T-Shirt"
  "t-shirts": { minQty: 15, tiers: [{ qty: 15, unit: 6.90 }] },
  // matched to Monday Merch "Classic Tote Bag"
  "tote-bags": { minQty: 15, tiers: [{ qty: 15, unit: 6.80 }] },
  // matched to Monday Merch "Urban Thermo"
  "travel-mugs": { minQty: 15, tiers: [{ qty: 15, unit: 13.90 }] },
  // matched to Monday Merch "Compact Small Tumbler"
  "tumblers": { minQty: 15, tiers: [{ qty: 15, unit: 9.40 }] },
  // matched to Monday Merch "Mini Umbrella"
  "umbrellas": { minQty: 15, tiers: [{ qty: 15, unit: 12.10 }] },
  // matched to Monday Merch "Sleek Bottle"
  "water-bottles": { minQty: 15, tiers: [{ qty: 15, unit: 7.40 }] },
  // matched to Monday Merch "Kiss-Cut Stickers"
  "windshield-stickers": { minQty: 15, tiers: [{ qty: 15, unit: 0.30 }] },
};
