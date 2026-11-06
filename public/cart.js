/* Merch Magic — shared cart engine. Include on any page with:
   <script src="cart.js" defer></script>
   Single-product landing pages should also set, before this script:
   <script>window.__PRODUCT__ = { id: "slug", name: "Product Name", image: "image.png" };</script>
*/
(function () {
  "use strict";

  var STORAGE_KEY = "mm_cart";
  var WHATSAPP_NUMBER = "447892734800";
  var PURPLE = "#5b21b6";
  var PURPLE_DARK = "#1e0f3a";
  var PURPLE_PALE = "#ede9fe";
  var GREEN = "#25D366";

  /* ── Cart data layer ── */
  function getCart() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    renderBadge();
    renderDrawer();
    if (document.getElementById("cart-page-root")) renderCartPage();
  }

  function addToCart(item, qty) {
    qty = Math.max(1, qty || 1);
    var cart = getCart();
    var existing = cart.find(function (i) { return i.id === item.id; });
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({ id: item.id, name: item.name, image: item.image, qty: qty, notes: "" });
    }
    saveCart(cart);
    return cart;
  }

  function updateQty(id, qty) {
    var cart = getCart();
    var item = cart.find(function (i) { return i.id === id; });
    if (!item) return;
    if (qty <= 0) {
      cart = cart.filter(function (i) { return i.id !== id; });
    } else {
      item.qty = qty;
    }
    saveCart(cart);
  }

  function updateNotes(id, notes) {
    var cart = getCart();
    var item = cart.find(function (i) { return i.id === id; });
    if (!item) return;
    item.notes = notes;
    saveCart(cart);
  }

  function removeItem(id) {
    saveCart(getCart().filter(function (i) { return i.id !== id; }));
  }

  function cartCount() {
    return getCart().reduce(function (sum, i) { return sum + i.qty; }, 0);
  }

  /* ── Thumbnails ────────────────────────────────────────────────────────
   * Carts store the photo the page was built with, which is the full-size
   * PNG. Serving that at 56px costs megabytes, so render the webp twin and
   * leave the original as the <picture> fallback.
   */
  function thumbHTML(src, alt, cls) {
    if (!src) return "";
    var webp = src.replace(/\.(png|jpe?g)$/i, ".webp");
    var img = '<img' + (cls ? ' class="' + cls + '"' : "") +
      ' src="' + src + '" alt="' + alt + '" loading="lazy">';
    return webp === src ? img : "<picture><source srcset=\"" + webp +
      "\" type=\"image/webp\">" + img + "</picture>";
  }

  /* ── Line pricing ──────────────────────────────────────────────────────
   * A cart line carries only an id and a quantity, so the price is worked
   * out here from the same table the product page used. Ids for a spec'd
   * product look like "padel-rackets::18K carbon fibre".
   */
  function splitId(id) {
    var i = id.indexOf("::");
    return i < 0
      ? { slug: id, variant: null }
      : { slug: id.slice(0, i), variant: id.slice(i + 2) };
  }

  /** null when we have no price for this line, or the run is below the
   *  lowest bracket, which we quote by hand. */
  function linePrice(id, qty) {
    var parts = splitId(id);
    var pricing = pricingFor(parts.slug);
    if (!pricing) return null;
    var tiers = pricing.tiers;
    if (pricing.variants && parts.variant) {
      var v = pricing.variants.filter(function (x) { return x.name === parts.variant; })[0];
      if (v) tiers = v.tiers;
    }
    if (qty < tiers[0].qty) return null;
    var unit = unitAt(tiers, qty);
    return { unit: unit, total: unit * qty, pricing: pricing };
  }

  /** Subtotal across the cart, flagging any line we still have to quote. */
  function cartTotals() {
    var total = 0;
    var toQuote = 0;
    getCart().forEach(function (item) {
      var lp = linePrice(item.id, item.qty);
      if (lp) total += lp.total;
      else toQuote++;
    });
    return { total: total, toQuote: toQuote };
  }

  function checkoutText() {
    var cart = getCart();
    if (!cart.length) return "";
    var lines = ["Hi! I'd like to order the following:", ""];
    cart.forEach(function (item, idx) {
      var lp = linePrice(item.id, item.qty);
      var count = countOf(lp && lp.pricing, item.qty);
      lines.push(
        (idx + 1) + ". " + item.name + ", " + count +
        (lp ? " at " + money(lp.unit) + " each = " + money(lp.total) : " (price to confirm)")
      );
      if (item.notes && item.notes.trim()) {
        lines.push("   Note: " + item.notes.trim());
      }
    });
    var sums = cartTotals();
    lines.push("");
    lines.push(
      "Indicative total: " + money(sums.total) + " ex VAT" +
      (sums.toQuote ? ", plus " + sums.toQuote + " item(s) to quote" : "")
    );
    lines.push("");
    lines.push("Please can you send me a quote + mockup for this order? I'll attach any artwork or reference files here in the chat.");
    return lines.join("\n");
  }

  function checkoutUrl() {
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(checkoutText());
  }

  /* ── Shared styles ── */
  function injectStyles() {
    if (document.getElementById("mm-cart-styles")) return;
    var style = document.createElement("style");
    style.id = "mm-cart-styles";
    style.textContent = [
      ".mm-cart-fab{position:fixed;bottom:24px;right:96px;z-index:998;width:56px;height:56px;border-radius:50%;background:" + PURPLE_DARK + ";display:flex;align-items:center;justify-content:center;box-shadow:0 4px 16px rgba(0,0,0,0.28),0 2px 6px rgba(0,0,0,0.15);cursor:pointer;border:none;transition:transform .2s ease;}",
      ".mm-cart-fab:hover{transform:scale(1.08);}",
      ".mm-cart-fab svg{width:26px;height:26px;fill:#fff;}",
      ".mm-cart-badge{position:absolute;top:-4px;right:-4px;background:" + PURPLE + ";color:#fff;font-family:'Space Grotesk',sans-serif;font-size:.72rem;font-weight:800;min-width:20px;height:20px;border-radius:10px;display:flex;align-items:center;justify-content:center;padding:0 5px;border:2px solid #fff;}",
      "@media(max-width:600px){.mm-cart-fab{width:48px;height:48px;bottom:16px;right:80px;}.mm-cart-fab svg{width:22px;height:22px;}}",
      ".mm-cart-overlay{position:fixed;inset:0;background:rgba(30,15,58,0.45);z-index:999;opacity:0;pointer-events:none;transition:opacity .25s ease;}",
      ".mm-cart-overlay.open{opacity:1;pointer-events:auto;}",
      ".mm-cart-drawer{position:fixed;top:0;right:0;bottom:0;width:min(420px,92vw);background:#f8f8f6;z-index:1000;box-shadow:-8px 0 32px rgba(0,0,0,0.18);transform:translateX(100%);transition:transform .3s ease;display:flex;flex-direction:column;font-family:'Inter',sans-serif;color:" + PURPLE_DARK + ";}",
      ".mm-cart-drawer.open{transform:translateX(0);}",
      ".mm-cart-head{padding:20px 20px 16px;border-bottom:1px solid rgba(30,15,58,0.1);display:flex;align-items:center;justify-content:space-between;}",
      ".mm-cart-head h3{font-family:'Space Grotesk',sans-serif;font-size:1.15rem;font-weight:800;margin:0;}",
      ".mm-cart-close{background:none;border:none;font-size:1.4rem;cursor:pointer;color:" + PURPLE_DARK + ";line-height:1;padding:4px;}",
      ".mm-cart-items{flex:1;overflow-y:auto;padding:16px 20px;}",
      ".mm-cart-empty{text-align:center;color:rgba(30,15,58,0.45);font-size:.9rem;padding:60px 20px;}",
      ".mm-cart-item{display:flex;gap:12px;padding:14px 0;border-bottom:1px solid rgba(30,15,58,0.08);}",
      ".mm-cart-item img{width:56px;height:56px;border-radius:10px;object-fit:cover;background:#ede9fe;flex-shrink:0;}",
      // the <picture> wrapper must not become a flex child of its own
      ".mm-cart-item picture,.mm-qa-head picture{display:contents;}",
      ".mm-cart-item-body{flex:1;min-width:0;}",
      ".mm-cart-item-name{font-family:'Space Grotesk',sans-serif;font-weight:700;font-size:.88rem;margin-bottom:6px;}",
      ".mm-cart-item-unit{font-size:.78rem;color:rgba(30,15,58,0.5);margin-bottom:8px;}",
      ".mm-cart-qty-row{display:flex;align-items:center;gap:10px;margin-bottom:8px;}",
      ".mm-cart-line-total{margin-left:auto;font-family:'Space Grotesk',sans-serif;font-weight:800;font-size:.9rem;}",
      ".mm-qty-btn{width:24px;height:24px;border-radius:6px;border:1px solid rgba(30,15,58,0.15);background:#fff;cursor:pointer;font-size:.9rem;display:flex;align-items:center;justify-content:center;color:" + PURPLE_DARK + ";}",
      ".mm-qty-val{font-size:.85rem;font-weight:700;min-width:20px;text-align:center;}",
      ".mm-cart-remove{background:none;border:none;color:rgba(30,15,58,0.4);cursor:pointer;font-size:.78rem;text-decoration:underline;}",
      ".mm-cart-total{border-top:1px solid rgba(30,15,58,0.12);padding-top:14px;margin-bottom:14px;}",
      ".mm-cart-total-row{display:flex;align-items:baseline;justify-content:space-between;font-size:.9rem;margin-bottom:4px;}",
      ".mm-cart-total-row strong{font-family:'Space Grotesk',sans-serif;font-size:1.3rem;font-weight:800;}",
      ".mm-cart-total-quote{font-size:.8rem;color:rgba(30,15,58,0.5);}",
      ".mm-cart-total-note{font-size:.72rem;color:rgba(30,15,58,0.5);line-height:1.5;margin:8px 0 0;}",
      ".mm-cart-notes{width:100%;font-size:.78rem;font-family:'Inter',sans-serif;border:1px solid rgba(30,15,58,0.12);border-radius:8px;padding:6px 8px;resize:vertical;min-height:32px;box-sizing:border-box;}",
      ".mm-cart-foot{padding:16px 20px 20px;border-top:1px solid rgba(30,15,58,0.1);background:#fff;}",
      ".mm-cart-foot-note{font-size:.72rem;color:rgba(30,15,58,0.5);margin-bottom:12px;line-height:1.5;}",
      ".mm-btn-checkout{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:14px;background:" + GREEN + ";color:#fff;border:none;border-radius:100px;font-weight:700;font-size:.95rem;cursor:pointer;text-decoration:none;box-shadow:0 4px 14px rgba(37,211,102,0.35);}",
      ".mm-btn-viewcart{display:block;text-align:center;width:100%;padding:10px;margin-top:8px;background:none;border:none;color:" + PURPLE + ";font-weight:600;font-size:.82rem;cursor:pointer;text-decoration:underline;}",
      ".mm-atc-widget{display:flex;align-items:center;gap:12px;margin:16px 0;flex-wrap:wrap;}",
      ".mm-cfg{margin:18px 0 6px;max-width:480px;}",
      ".mm-cfg-row{display:flex;gap:16px;padding:14px 0;border-top:1px solid rgba(30,15,58,0.10);}",
      ".mm-cfg-row:last-of-type{border-bottom:1px solid rgba(30,15,58,0.10);}",
      ".mm-cfg-lbl{flex:0 0 96px;font-size:.8rem;font-weight:700;color:" + PURPLE_DARK + ";}",
      ".mm-cfg-lbl small{display:block;font-weight:500;opacity:.55;margin-top:2px;}",
      ".mm-cfg-opts{display:flex;flex-wrap:wrap;gap:8px;flex:1;}",
      ".mm-tier.mm-spec{width:auto;padding:0 14px;font-size:.8rem;}",
      ".mm-card-meta{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px;}",
      ".product-img{position:relative;}",
      ".mm-qa-btn{position:absolute;left:50%;bottom:12px;transform:translate(-50%,8px);z-index:3;",
        "font:700 .8rem inherit;padding:9px 18px;border-radius:100px;cursor:pointer;border:none;",
        "background:" + PURPLE + ";color:#fff;white-space:nowrap;box-shadow:0 6px 18px rgba(30,15,58,.25);",
        "opacity:0;pointer-events:none;transition:opacity .18s ease,transform .18s ease;}",
      ".product-card:hover .mm-qa-btn,.product-card:focus-within .mm-qa-btn{opacity:1;transform:translate(-50%,0);pointer-events:auto;}",
      ".mm-qa-btn:focus-visible{outline:2px solid #fff;outline-offset:2px;}",
      "@media (hover:none){.mm-qa-btn{opacity:1;transform:translate(-50%,0);pointer-events:auto;}}",
      "@media (prefers-reduced-motion:reduce){.mm-qa-btn{transition:none;}}",
      ".mm-card-from{font-size:.78rem;font-weight:500;color:rgba(30,15,58,0.42);}",
        "border:1px solid " + PURPLE + ";background:transparent;color:" + PURPLE + ";white-space:nowrap;transition:background .15s,color .15s;}",
      ".mm-qa-overlay{position:fixed;inset:0;z-index:9999;background:rgba(30,15,58,.45);backdrop-filter:blur(2px);",
        "display:flex;align-items:center;justify-content:center;padding:20px;}",
      ".mm-qa-panel{background:#fff;border-radius:20px;max-width:460px;width:100%;max-height:90vh;overflow:auto;",
        "box-shadow:0 24px 60px rgba(30,15,58,.3);}",
      ".mm-qa-head{display:flex;align-items:center;gap:12px;padding:16px 18px;border-bottom:1px solid rgba(30,15,58,.08);}",
      ".mm-qa-thumb{width:46px;height:46px;border-radius:12px;object-fit:cover;flex:0 0 auto;}",
      ".mm-qa-title{font-family:'Space Grotesk',sans-serif;font-weight:800;font-size:1rem;flex:1;min-width:0;color:" + PURPLE_DARK + ";}",
      ".mm-qa-close{background:none;border:none;font-size:1.6rem;line-height:1;cursor:pointer;color:rgba(30,15,58,.4);padding:0 4px;}",
      ".mm-qa-close:hover{color:" + PURPLE_DARK + ";}",
      ".mm-qa-body{padding:4px 18px 18px;}",
      ".mm-qa-body .mm-cfg{margin-top:4px;max-width:none;}",
      ".mm-qa-add{width:100%;margin-top:16px;padding:13px;border:none;border-radius:100px;background:" + PURPLE + ";",
        "color:#fff;font-weight:700;font-size:.95rem;cursor:pointer;}",
      ".mm-qa-note{font-size:.88rem;color:rgba(30,15,58,.6);margin:14px 0 16px;}",
      ".mm-qa-wa{display:block;text-align:center;padding:13px;border-radius:100px;background:" + GREEN + ";",
        "color:#fff;font-weight:700;font-size:.95rem;text-decoration:none;}",
      ".mm-enq{margin-top:28px;border-top:1px solid rgba(30,15,58,0.10);padding-top:20px;}",
      ".mm-enq-toggle{cursor:pointer;font-weight:700;font-size:.9rem;color:" + PURPLE + ";list-style:none;padding:6px 0;}",
      ".mm-enq-toggle::-webkit-details-marker{display:none;}",
      ".mm-enq-form{display:flex;flex-direction:column;gap:14px;margin-top:16px;}",
      ".mm-enq-intro{font-size:.85rem;color:rgba(30,15,58,0.6);margin:0;}",
      ".mm-enq-row{display:flex;gap:14px;flex-wrap:wrap;}",
      ".mm-enq-row > label{flex:1 1 200px;}",
      ".mm-enq-form label{display:flex;flex-direction:column;gap:6px;font-size:.82rem;font-weight:700;color:" + PURPLE_DARK + ";}",
      ".mm-enq-lbl{display:flex;align-items:baseline;gap:5px;}",
      ".mm-enq-lbl i{color:" + PURPLE + ";font-style:normal;}",
      ".mm-enq-form label small{font-weight:500;opacity:.5;}",
      ".mm-enq-form input,.mm-enq-form textarea{font:inherit;font-size:.9rem;font-weight:400;padding:11px 13px;" +
        "border:1px solid rgba(30,15,58,0.18);border-radius:12px;background:#fff;color:" + PURPLE_DARK + ";width:100%;}",
      ".mm-enq-form input:focus,.mm-enq-form textarea:focus{outline:2px solid " + PURPLE + ";outline-offset:1px;border-color:transparent;}",
      ".mm-enq-form textarea{resize:vertical;min-height:76px;}",
      ".mm-enq-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden;}",
      ".mm-enq-send{margin-top:4px;padding:13px;border:none;border-radius:100px;background:" + PURPLE + ";color:#fff;" +
        "font-weight:700;font-size:.92rem;cursor:pointer;}",
      ".mm-enq-send:disabled{opacity:.6;cursor:default;}",
      ".mm-enq-status{margin:0;font-size:.82rem;min-height:1em;}",
      ".mm-enq-status.err{color:#b91c1c;}",
      ".mm-enq-done{padding:18px;border-radius:14px;background:#f5f3ff;font-size:.9rem;color:" + PURPLE_DARK + ";}",
      ".mm-enq-done p{margin:6px 0 0;font-weight:400;color:rgba(30,15,58,0.7);}",
      ".mm-tier{min-width:46px;padding:9px 12px;border:1px solid rgba(30,15,58,0.15);border-radius:10px;background:#fff;cursor:pointer;font-family:'Inter',sans-serif;font-size:.85rem;font-weight:700;color:" + PURPLE_DARK + ";}",
      ".mm-tier:hover{border-color:" + PURPLE + ";}",
      ".mm-tier.on{border-color:" + PURPLE_DARK + ";box-shadow:inset 0 0 0 1px " + PURPLE_DARK + ";}",
      ".mm-tier.mm-tier-wa{background:#25D366;border-color:#25D366;color:#fff;}",
      ".mm-tier.mm-tier-wa:hover{background:#1fbb59;border-color:#1fbb59;}",
      ".mm-cfg-note{font-size:.78rem;color:rgba(30,15,58,0.5);padding:12px 0 0;}",
      ".mm-price{padding:16px 0 4px;}",
      ".mm-price-total{font-family:'Space Grotesk',sans-serif;font-size:1.9rem;font-weight:800;letter-spacing:-.02em;color:" + PURPLE_DARK + ";line-height:1;}",
      ".mm-price-unit{font-size:.8rem;color:rgba(30,15,58,0.5);margin-top:6px;}",
      ".mm-price-vat{font-size:.72rem;color:rgba(30,15,58,0.38);margin-top:2px;}",
      ".mm-price-guide{font-size:.72rem;line-height:1.5;color:rgba(30,15,58,0.46);margin-top:8px;",
        "padding-top:8px;border-top:1px solid rgba(30,15,58,0.09);max-width:46ch;}",
      ".mm-smallorder{padding:14px 0 2px;}",
      ".mm-smallorder-h{font-family:'Space Grotesk',sans-serif;font-size:1rem;font-weight:800;color:" + PURPLE_DARK + ";margin-bottom:4px;}",
      ".mm-smallorder-p{font-size:.82rem;color:rgba(30,15,58,0.55);line-height:1.5;margin-bottom:12px;}",
      ".mm-smallorder-btn{display:inline-flex;align-items:center;justify-content:center;background:#25D366;color:#fff;font-family:'Inter',sans-serif;font-size:.85rem;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:100px;}",
      ".mm-smallorder-btn:hover{opacity:.9;}",
      ".product-img{position:relative;}",
      ".mm-atc-qty{display:flex;align-items:center;gap:0;border:1px solid rgba(30,15,58,0.15);border-radius:100px;overflow:hidden;background:#fff;}",
      ".mm-atc-qty button{width:36px;height:40px;border:none;background:#fff;cursor:pointer;font-size:1.1rem;color:" + PURPLE_DARK + ";}",
      ".mm-atc-qty button:hover{background:#f0f0ee;}",
      ".mm-atc-qty span{min-width:32px;text-align:center;font-weight:700;font-size:.9rem;}",
      ".mm-qty-input{width:44px;min-width:44px;text-align:center;font-weight:700;font-size:.9rem;font-family:'Inter',sans-serif;border:none;background:transparent;color:" + PURPLE_DARK + ";-moz-appearance:textfield;}",
      ".mm-qty-input::-webkit-outer-spin-button,.mm-qty-input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0;}",
      ".mm-qty-input:focus{outline:none;background:#f0f0ee;border-radius:4px;}",
      ".mm-btn-atc{display:inline-flex;align-items:center;gap:8px;padding:11px 24px;border-radius:100px;background:" + PURPLE + ";color:#fff;border:none;font-weight:700;font-size:.9rem;cursor:pointer;white-space:nowrap;transition:opacity .2s,transform .2s;}",
      ".mm-btn-atc:hover{opacity:.9;transform:translateY(-1px);}",
      ".mm-btn-atc.added{background:" + GREEN + ";}",
      "#cart-page-root .mm-cart-item{padding:20px 0;}",
      "#cart-page-root .mm-cart-item img{width:80px;height:80px;}",
      "#cart-page-root .mm-cart-notes{min-height:44px;}"
    ].join("\n");
    document.head.appendChild(style);
  }

  /* ── Floating cart button ── */
  var fabBadgeEl;
  function injectFab() {
    if (document.querySelector(".mm-cart-fab")) return;
    var btn = document.createElement("button");
    btn.className = "mm-cart-fab";
    btn.setAttribute("aria-label", "View cart");
    btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12L8.1 13h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/></svg><span class="mm-cart-badge" style="display:none;">0</span>';
    btn.addEventListener("click", toggleDrawer);
    document.body.appendChild(btn);
    fabBadgeEl = btn.querySelector(".mm-cart-badge");
  }

  function renderBadge() {
    if (!fabBadgeEl) return;
    var n = cartCount();
    fabBadgeEl.textContent = n;
    fabBadgeEl.style.display = n > 0 ? "flex" : "none";
  }

  /* ── Drawer ── */
  var drawerEl, overlayEl, drawerItemsEl;
  function injectDrawer() {
    if (document.querySelector(".mm-cart-drawer")) return;
    overlayEl = document.createElement("div");
    overlayEl.className = "mm-cart-overlay";
    overlayEl.addEventListener("click", closeDrawer);

    drawerEl = document.createElement("div");
    drawerEl.className = "mm-cart-drawer";
    drawerEl.innerHTML =
      '<div class="mm-cart-head"><h3>Your Cart</h3><button class="mm-cart-close" aria-label="Close cart">×</button></div>' +
      '<div class="mm-cart-items"></div>' +
      '<div class="mm-cart-foot">' +
      '<div class="mm-cart-foot-totals"></div>' +
      '<p class="mm-cart-foot-note">Have artwork or reference files? Attach them directly in the WhatsApp chat once your order opens there.</p>' +
      '<a class="mm-btn-checkout" href="#">💬 Checkout on WhatsApp</a>' +
      '<button class="mm-btn-viewcart">View Full Cart Page →</button>' +
      "</div>";

    drawerEl.querySelector(".mm-cart-close").addEventListener("click", closeDrawer);
    drawerEl.querySelector(".mm-btn-viewcart").addEventListener("click", function () {
      window.location.href = "/cart";
    });

    document.body.appendChild(overlayEl);
    document.body.appendChild(drawerEl);
    drawerItemsEl = drawerEl.querySelector(".mm-cart-items");
  }

  function openDrawer() {
    drawerEl.classList.add("open");
    overlayEl.classList.add("open");
  }
  function closeDrawer() {
    drawerEl.classList.remove("open");
    overlayEl.classList.remove("open");
  }
  function toggleDrawer() {
    if (drawerEl.classList.contains("open")) closeDrawer();
    else openDrawer();
  }

  /** The subtotal block. Guide pricing, so it says so rather than posing
   *  as a checkout total the customer could hold us to. */
  function totalsHTML() {
    var sums = cartTotals();
    return (
      '<div class="mm-cart-total">' +
      '<div class="mm-cart-total-row"><span>Subtotal</span><strong>' + money(sums.total) + "</strong></div>" +
      (sums.toQuote
        ? '<div class="mm-cart-total-row mm-cart-total-quote"><span>Still to quote</span><span>' +
          sums.toQuote + (sums.toQuote === 1 ? " item" : " items") + "</span></div>"
        : "") +
      '<p class="mm-cart-total-note">Guide price, excluding VAT and delivery. ' +
      "Your final quote depends on the print method, how many colours, and where " +
      "the design goes. We'll confirm it with your mockup.</p>" +
      "</div>"
    );
  }

  function itemRowHTML(item) {
    var safeName = escapeHtml(item.name);
    var lp = linePrice(item.id, item.qty);
    var noun = lp && lp.pricing ? lp.pricing.noun : null;
    var unitLine = lp
      ? money(lp.unit) + " per " + (noun ? noun[0] : "pc") + " · " + countOf(lp.pricing, item.qty)
      : "We'll quote this one for you";
    return (
      '<div class="mm-cart-item" data-id="' + item.id + '">' +
      thumbHTML(item.image, safeName) +
      '<div class="mm-cart-item-body">' +
      '<div class="mm-cart-item-name">' + safeName + "</div>" +
      '<div class="mm-cart-item-unit">' + unitLine + "</div>" +
      '<div class="mm-cart-qty-row">' +
      '<div class="mm-atc-qty">' +
      '<button type="button" data-action="dec">−</button>' +
      '<input type="number" class="mm-qty-input" min="1" value="' + item.qty + '">' +
      '<button type="button" data-action="inc">+</button>' +
      "</div>" +
      '<span class="mm-cart-line-total">' + (lp ? money(lp.total) : "") + "</span>" +
      '<button type="button" class="mm-cart-remove">Remove</button>' +
      "</div>" +
      '<textarea class="mm-cart-notes" placeholder="Optional instructions (e.g. colour, logo placement)">' + escapeHtml(item.notes || "") + "</textarea>" +
      "</div>" +
      "</div>"
    );
  }

  function wireItemRow(rowEl, id) {
    rowEl.querySelector('[data-action="inc"]').addEventListener("click", function () {
      var item = getCart().find(function (i) { return i.id === id; });
      updateQty(id, (item ? item.qty : 0) + 1);
    });
    rowEl.querySelector('[data-action="dec"]').addEventListener("click", function () {
      var item = getCart().find(function (i) { return i.id === id; });
      updateQty(id, (item ? item.qty : 1) - 1);
    });
    var qtyInput = rowEl.querySelector(".mm-qty-input");
    qtyInput.addEventListener("change", function () {
      var val = parseInt(qtyInput.value, 10);
      if (isNaN(val)) val = 1;
      updateQty(id, val);
    });
    qtyInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") qtyInput.blur();
    });
    rowEl.querySelector(".mm-cart-remove").addEventListener("click", function () {
      removeItem(id);
    });
    var notesEl = rowEl.querySelector(".mm-cart-notes");
    var t;
    notesEl.addEventListener("input", function () {
      clearTimeout(t);
      var val = notesEl.value;
      t = setTimeout(function () { updateNotes(id, val); }, 300);
    });
  }

  function renderDrawer() {
    if (!drawerItemsEl) return;
    var cart = getCart();
    var checkoutBtn = drawerEl.querySelector(".mm-btn-checkout");
    if (!cart.length) {
      drawerItemsEl.innerHTML = '<div class="mm-cart-empty">Your cart is empty.<br>Add a product to get started.</div>';
      drawerEl.querySelector(".mm-cart-foot-totals").innerHTML = "";
      checkoutBtn.style.pointerEvents = "none";
      checkoutBtn.style.opacity = ".5";
      return;
    }
    checkoutBtn.style.pointerEvents = "auto";
    checkoutBtn.style.opacity = "1";
    checkoutBtn.href = checkoutUrl();
    checkoutBtn.setAttribute("target", "_blank");

    var activeId = document.activeElement && document.activeElement.closest ? (document.activeElement.closest(".mm-cart-item") || {}).dataset : null;
    drawerEl.querySelector(".mm-cart-foot-totals").innerHTML = totalsHTML();
    drawerItemsEl.innerHTML = cart.map(itemRowHTML).join("");
    cart.forEach(function (item) {
      wireItemRow(drawerItemsEl.querySelector('.mm-cart-item[data-id="' + cssEscape(item.id) + '"]'), item.id);
    });
  }

  /* ── Dedicated cart page ── */
  function renderCartPage() {
    var root = document.getElementById("cart-page-root");
    if (!root) return;
    var cart = getCart();
    if (!cart.length) {
      root.innerHTML =
        '<div class="mm-cart-empty" style="padding:100px 20px;">Your cart is empty.<br><br><a href="/products" style="color:' + PURPLE + ';font-weight:700;">Browse Products →</a></div>';
      return;
    }
    var itemsHtml = cart.map(itemRowHTML).join("");
    root.innerHTML =
      '<div class="mm-cart-items" style="max-width:640px;margin:0 auto;padding:0;">' + itemsHtml + "</div>" +
      '<div style="max-width:640px;margin:24px auto 0;">' + totalsHTML() + "</div>" +
      '<div style="max-width:640px;margin:24px auto 0;">' +
      '<p class="mm-cart-foot-note" style="text-align:center;">Have artwork or reference files? Attach them directly in the WhatsApp chat once your order opens there.</p>' +
      '<a class="mm-btn-checkout" id="cart-page-checkout" href="' + checkoutUrl() + '" target="_blank">💬 Checkout on WhatsApp</a>' +
      enquiryFormHTML() +
      "</div>";
    cart.forEach(function (item) {
      wireItemRow(root.querySelector('.mm-cart-item[data-id="' + cssEscape(item.id) + '"]'), item.id);
    });
    wireEnquiryForm(root);
  }

  /* ── Email enquiry: the alternative to WhatsApp ──────────────────────────
   * Plenty of corporate buyers can't or won't use WhatsApp, so the same cart
   * can be sent as an email enquiry. The cart lines travel with it — nobody
   * retypes what they already chose.
   */
  function enquiryFormHTML() {
    return (
      '<details class="mm-enq">' +
      '<summary class="mm-enq-toggle">Prefer email? Send your enquiry instead →</summary>' +
      '<form class="mm-enq-form" novalidate>' +
      '<p class="mm-enq-intro">We\'ll reply with a quote and a free mockup. Your cart is attached automatically.</p>' +
      '<div class="mm-enq-row">' +
      '<label><span class="mm-enq-lbl">Your name<i aria-hidden="true">*</i></span>' +
      '<input name="name" required autocomplete="name"></label>' +
      '<label><span class="mm-enq-lbl">Email<i aria-hidden="true">*</i></span>' +
      '<input name="email" type="email" required autocomplete="email"></label>' +
      "</div>" +
      '<div class="mm-enq-row">' +
      '<label><span class="mm-enq-lbl">Phone<small>optional</small></span>' +
      '<input name="phone" type="tel" autocomplete="tel"></label>' +
      '<label><span class="mm-enq-lbl">Company<small>optional</small></span>' +
      '<input name="company" autocomplete="organization"></label>' +
      "</div>" +
      '<label><span class="mm-enq-lbl">Needed by<small>optional</small></span>' +
      '<input name="neededBy" type="date"></label>' +
      '<label><span class="mm-enq-lbl">Anything else?<small>optional</small></span>' +
      '<textarea name="notes" rows="3" placeholder="Colours, logo placement, deadlines, delivery address…"></textarea></label>' +
      // Honeypot: hidden from people, irresistible to bots.
      '<div class="mm-enq-hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>' +
      '<button type="submit" class="mm-enq-send">Send enquiry</button>' +
      '<p class="mm-enq-status" role="status" aria-live="polite"></p>' +
      "</form>" +
      "</details>"
    );
  }

  function wireEnquiryForm(root) {
    var form = root.querySelector(".mm-enq-form");
    if (!form) return;
    var btn = form.querySelector(".mm-enq-send");
    var status = form.querySelector(".mm-enq-status");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = {};
      ["name", "email", "phone", "company", "neededBy", "notes", "website"].forEach(function (k) {
        data[k] = (form.elements[k] && form.elements[k].value || "").trim();
      });

      if (!data.name) return fail("Please tell us your name.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return fail("Please enter a valid email address.");

      var cart = getCart();
      if (!cart.length) return fail("Your cart is empty.");
      data.items = cart.map(function (i) {
        return { id: i.id, name: i.name, qty: i.qty, notes: i.notes || "" };
      });

      btn.disabled = true;
      btn.textContent = "Sending…";
      status.className = "mm-enq-status";
      status.textContent = "";

      fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      })
        .then(function (res) {
          return res.json().then(function (j) { return { ok: res.ok, body: j }; });
        })
        .then(function (r) {
          if (!r.ok) throw new Error(r.body && r.body.error);
          form.innerHTML =
            '<div class="mm-enq-done"><strong>Enquiry sent.</strong>' +
            "<p>We'll come back to you by email, usually within an hour during UK business hours. " +
            "If it's urgent, message us on WhatsApp above.</p></div>";
        })
        .catch(function (err) {
          btn.disabled = false;
          btn.textContent = "Send enquiry";
          fail(err.message || "We couldn't send that just now. Please message us on WhatsApp.");
        });

      function fail(msg) {
        status.className = "mm-enq-status err";
        status.textContent = msg;
        return false;
      }
    });
  }

  /* ── Catalogue cards: quantity pill + quick add ──────────────────────────
   * The cards used to carry two full-width buttons, which was most of their
   * visual weight. The card itself is now the link to the product (the name
   * carries a stretched pseudo-element), leaving one control: quick add,
   * which opens the same configurator the product page uses so the quantity
   * is chosen deliberately rather than guessed.
   */
  function injectCardMeta() {
    var cards = document.querySelectorAll(".product-card");
    if (!cards.length) return;

    Array.prototype.forEach.call(cards, function (card) {
      if (card.querySelector(".mm-card-meta")) return;
      var body = card.querySelector(".product-body");
      var link = card.querySelector("a.product-name");
      var img = card.querySelector("img");
      if (!body || !link) return;

      var slug = (link.getAttribute("href") || "").replace(/^\//, "");
      if (!slug) return;
      var pricing = pricingFor(slug);
      var item = {
        id: slug,
        name: link.textContent.trim(),
        image: img ? img.getAttribute("src") : ""
      };

      var meta = document.createElement("div");
      meta.className = "mm-card-meta";

      if (pricing) {
        // "from" is the lowest the unit price ever gets, which is the deepest
        // bracket — not the entry one, which is the most expensive.
        var ladders = pricing.variants
          ? pricing.variants.map(function (v) { return v.tiers; })
          : [pricing.tiers];
        var best = null;
        ladders.forEach(function (tiers) {
          var deepest = tiers[tiers.length - 1].unit;
          if (best === null || deepest < best) best = deepest;
        });
        // The unit is kept where it isn't a piece, so "from £43.30" on golf
        // balls can't be read as the price of one ball.
        var plain = pricing.noun[1] === "pcs";
        meta.innerHTML =
          '<span class="mm-card-from">from ' + money(best) +
            (plain ? "" : "/" + pricing.noun[0]) + "</span>";
      }

      if (meta.innerHTML) body.appendChild(meta);

      // Overlaid on the photo and revealed on hover. Hover does not exist on a
      // touch screen, so there it stays visible — a hover-only control would
      // simply be unreachable on a phone.
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mm-qa-btn";
      btn.textContent = pricing ? "Quick add" : "Get a quote";
      btn.setAttribute("aria-label",
        (pricing ? "Choose a quantity of " : "Ask for a quote for ") + item.name);
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        openQuickAdd(item, pricing);
      });
      var imgWrap = card.querySelector(".product-img");
      (imgWrap || body).appendChild(btn);
    });
  }

  /* ── Quick-add dialog ──────────────────────────────────────────────────── */
  var qaOpen = null;

  function closeQuickAdd() {
    if (!qaOpen) return;
    document.removeEventListener("keydown", qaKey);
    qaOpen.overlay.remove();
    if (qaOpen.lastFocus) qaOpen.lastFocus.focus();
    qaOpen = null;
  }

  function qaKey(e) {
    if (e.key === "Escape") closeQuickAdd();
  }

  function openQuickAdd(item, pricing) {
    closeQuickAdd();

    var overlay = document.createElement("div");
    overlay.className = "mm-qa-overlay";
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closeQuickAdd();
    });

    var panel = document.createElement("div");
    panel.className = "mm-qa-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-label", "Add " + item.name + " to basket");
    panel.innerHTML =
      '<div class="mm-qa-head">' +
        thumbHTML(item.image, "", "mm-qa-thumb") +
        '<div class="mm-qa-title">' + escapeHtml(item.name) + "</div>" +
        '<button type="button" class="mm-qa-close" aria-label="Close">&times;</button>' +
      "</div>" +
      '<div class="mm-qa-body"></div>';

    var bodyEl = panel.querySelector(".mm-qa-body");
    var cfg = null;

    if (pricing) {
      // the product page's own configurator, so quantity, spec, units and the
      // below-bracket WhatsApp route all behave identically here
      cfg = buildConfigurator(pricing);
      bodyEl.appendChild(cfg.el);
    } else {
      bodyEl.innerHTML =
        '<p class="mm-qa-note">We quote this one by hand. Tell us the quantity you need and ' +
        "we'll come back with a price and a free mockup.</p>" +
        '<a class="mm-qa-wa" target="_blank" rel="noopener" href="https://wa.me/' + WHATSAPP_NUMBER +
          "?text=" + encodeURIComponent("Hi, I'd like a quote for " + item.name + ".") +
        '">Ask on WhatsApp</a>';
    }

    if (cfg) {
      var add = document.createElement("button");
      add.type = "button";
      add.className = "mm-qa-add";
      add.textContent = "Add to basket";
      cfg.onChange(function (q) {
        add.style.display = q < cfg.lowestBracket ? "none" : "";
      });
      add.addEventListener("click", function () {
        var v = cfg.getVariant ? cfg.getVariant() : null;
        var line = v
          ? { id: item.id + "::" + v.name, name: item.name + " (" + v.name + ")", image: item.image }
          : item;
        addToCart(line, cfg.getQty());
        closeQuickAdd();
        openDrawer();
      });
      bodyEl.appendChild(add);
    }

    panel.querySelector(".mm-qa-close").addEventListener("click", closeQuickAdd);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);
    document.addEventListener("keydown", qaKey);
    qaOpen = { overlay: overlay, lastFocus: document.activeElement };
    var first = panel.querySelector(".mm-tier, .mm-qa-wa, .mm-qa-close");
    if (first) first.focus();
  }

  /* ── Quantity + live price configurator (only when pricing data exists) ── */
  function pricingFor(id) {
    var all = window.MM_PRICING;
    if (!all || !all[id]) return null;
    var cfg = all[id];

    // Some products come in specs that price very differently (a beginner
    // racket against a pro one), so those declare variants instead of a single
    // ladder. The first variant is the one the page opens on.
    var sortTiers = function (t) {
      return t.slice().sort(function (a, b) { return a.qty - b.qty; });
    };
    var variants = null;
    if (cfg.variants && cfg.variants.length) {
      variants = cfg.variants.map(function (v) {
        return { name: v.name, note: v.note || "", tiers: sortTiers(v.tiers) };
      });
    }
    var tiers = variants ? variants[0].tiers : (cfg.tiers ? sortTiers(cfg.tiers) : null);
    if (!tiers || !tiers.length) return null;
    return {
      tiers: tiers,
      variants: variants,
      minQty: cfg.minQty || 1,
      leadDays: cfg.leadDays || [5, 7],
      leadLabel: cfg.leadLabel || "",
      // Most products are counted in plain pieces, but some are sold by the
      // pair or the box, and quoting those "per piece" would misprice them.
      noun: cfg.unitNoun || ["pc", "pcs"],
      unitNote: cfg.unitNote || ""
    };
  }

  /** "12 boxes", "1 pair", "250 pcs" */
  function countOf(pricing, qty) {
    var n = (pricing && pricing.noun) || ["pc", "pcs"];
    return qty + " " + (qty === 1 ? n[0] : n[1]);
  }

  /** How an order reads in a WhatsApp message. */
  function orderPhrase(pricing, qty, name) {
    var n = (pricing && pricing.noun) || ["pc", "pcs"];
    if (n[1] === "pcs") return qty + " x " + name;
    return countOf(pricing, qty) + " of " + name;
  }

  function unitAt(tiers, qty) {
    var unit = tiers[0].unit;
    for (var i = 0; i < tiers.length; i++) {
      if (qty >= tiers[i].qty) unit = tiers[i].unit;
    }
    return unit;
  }

  function money(n) {
    return "£" + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  /** Working-day delivery window, skipping weekends. */
  function deliveryWindow(leadDays) {
    function addWorkdays(days) {
      var d = new Date();
      while (days > 0) {
        d.setDate(d.getDate() + 1);
        if (d.getDay() !== 0 && d.getDay() !== 6) days--;
      }
      return d;
    }
    var opts = { day: "numeric", month: "short" };
    var a = addWorkdays(leadDays[0]).toLocaleDateString("en-GB", opts);
    var b = addWorkdays(leadDays[1]).toLocaleDateString("en-GB", opts);
    return a + " – " + b;
  }

  function buildConfigurator(pricing, onQtyChange) {
    var variant = pricing.variants ? pricing.variants[0] : null;
    var tiersNow = function () { return variant ? variant.tiers : pricing.tiers; };
    // Name the chosen spec in anything we send to WhatsApp, or the quote comes
    // back for the wrong racket.
    var productName = function () {
      var n = (window.__PRODUCT__ && window.__PRODUCT__.name) || "your merch";
      return variant ? n + " (" + variant.name + ")" : n;
    };
    var presets = tiersNow().map(function (t) { return t.qty; });
    var qty = presets[0];

    var wrap = document.createElement("div");
    wrap.className = "mm-cfg";
    wrap.innerHTML =
      (pricing.variants
        ? '<div class="mm-cfg-row">' +
            '<div class="mm-cfg-lbl">Spec<small class="mm-cfg-spec"></small></div>' +
            '<div class="mm-cfg-opts mm-spec-opts"></div>' +
          "</div>"
        : "") +
      '<div class="mm-cfg-row">' +
        '<div class="mm-cfg-lbl">Quantity<small class="mm-cfg-qty"></small></div>' +
        '<div class="mm-cfg-opts mm-qty-opts"></div>' +
      "</div>" +
      '<div class="mm-cfg-row">' +
        '<div class="mm-cfg-lbl">Delivery<small>' + (pricing.minQty > 1 ? pricing.minQty + " min" : "No minimum") + "</small></div>" +
        '<div class="mm-cfg-opts"><span class="mm-cfg-note" style="padding:0;">Arrives ' +
          deliveryWindow(pricing.leadDays) + " · " +
          (pricing.leadLabel || pricing.leadDays[0] + "–" + pricing.leadDays[1] + " working days") +
        "</span></div>" +
      "</div>" +
      '<div class="mm-price">' +
        '<div class="mm-price-total"></div>' +
        '<div class="mm-price-unit"></div>' +
        '<div class="mm-price-vat">' + (pricing.unitNote ? escapeHtml(pricing.unitNote) + " · " : "") +
          "Excludes VAT · free digital mockup before production</div>" +
        // what is quoted here is a standard print; artwork changes it
        '<div class="mm-price-guide">Guide price. Your final quote depends on the print ' +
          "method, how many colours, and where the design goes. We'll confirm it with your mockup.</div>" +
      "</div>" +
      '<div class="mm-smallorder" style="display:none;">' +
        '<div class="mm-smallorder-h">Small order? No problem.</div>' +
        '<p class="mm-smallorder-p">We have no minimum order. Under ' + countOf(pricing, pricing.tiers[0].qty) +
          ' we quote you directly so you get the right price for the run.</p>' +
        '<a class="mm-smallorder-btn" target="_blank" rel="noopener">Get a quote on WhatsApp</a>' +
      "</div>";

    var opts = wrap.querySelector(".mm-qty-opts");
    var qtyLbl = wrap.querySelector(".mm-cfg-qty");
    var specLbl = wrap.querySelector(".mm-cfg-spec");
    var totalEl = wrap.querySelector(".mm-price-total");
    var unitEl = wrap.querySelector(".mm-price-unit");

    var priceBlock = wrap.querySelector(".mm-price");
    var smallBlock = wrap.querySelector(".mm-smallorder");
    var smallBtn = wrap.querySelector(".mm-smallorder-btn");
    var lowestBracket = tiersNow()[0].qty;

    function paint() {
      qtyLbl.textContent = countOf(pricing, qty);
      if (specLbl && variant) specLbl.textContent = variant.note || variant.name;

      // Below the lowest bracket we deliberately do NOT show the bulk rate —
      // small runs cost more per unit, so those go to a human for a quote.
      if (qty < lowestBracket) {
        priceBlock.style.display = "none";
        smallBlock.style.display = "block";
        smallBtn.href = "https://wa.me/447892734800?text=" +
          encodeURIComponent("Hi, I'd like a quote for " + orderPhrase(pricing, qty, productName()) + ".");
        Array.prototype.forEach.call(opts.querySelectorAll(".mm-tier"), function (b) {
          b.classList.toggle("on", parseInt(b.dataset.qty, 10) === qty);
        });
        if (onQtyChange) onQtyChange(qty);
        return;
      }
      priceBlock.style.display = "";
      smallBlock.style.display = "none";

      var unit = unitAt(tiersNow(), qty);
      totalEl.textContent = money(unit * qty);
      unitEl.textContent = money(unit) + "/" + pricing.noun[0] + " · " + countOf(pricing, qty);
      Array.prototype.forEach.call(opts.querySelectorAll(".mm-tier"), function (b) {
        b.classList.toggle("on", parseInt(b.dataset.qty, 10) === qty);
      });
      if (onQtyChange) onQtyChange(qty);
    }

    // Show a handful of brackets, then reveal the rest on demand. Once every
    // bracket is visible the same control becomes the route to a human, since
    // anything larger than the top bracket needs a conversation anyway.
    var INITIAL_TIERS = 5;

    function renderTiers() {
      opts.innerHTML = "";
      presets = tiersNow().map(function (t) { return t.qty; });
      lowestBracket = presets[0];

      presets.forEach(function (n) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "mm-tier";
        b.dataset.qty = n;
        b.textContent = n;
        b.addEventListener("click", function () { qty = n; paint(); });
        opts.appendChild(b);
      });

      var hiddenTiers = Array.prototype.slice.call(opts.querySelectorAll(".mm-tier"), INITIAL_TIERS);
      hiddenTiers.forEach(function (b) { b.style.display = "none"; });

      var custom = document.createElement("button");
      custom.type = "button";
      custom.className = "mm-tier";
      custom.textContent = "＋";
      var expanded = hiddenTiers.length === 0;

      function setMode() {
        if (expanded) {
          custom.classList.add("mm-tier-wa");
          custom.title = "Need a larger quantity? Talk to us on WhatsApp";
          custom.setAttribute("aria-label", "Need a larger quantity? Chat on WhatsApp");
        } else {
          custom.title = "Show larger quantities";
          custom.setAttribute("aria-label", "Show larger quantities");
        }
      }
      setMode();

      custom.addEventListener("click", function () {
        if (!expanded) {
          hiddenTiers.forEach(function (b) { b.style.display = ""; });
          expanded = true;
          setMode();
          return;
        }
        var topQty = presets[presets.length - 1];
        window.open(
          "https://wa.me/447892734800?text=" +
            encodeURIComponent("Hi, I'd like a quote for more than " + orderPhrase(pricing, topQty, productName()) + "."),
          "_blank", "noopener"
        );
      });
      opts.appendChild(custom);
    }
    renderTiers();

    // Switching spec can change the ladder, so the brackets are rebuilt and the
    // chosen quantity kept only if the new spec still offers it.
    if (pricing.variants) {
      var specOpts = wrap.querySelector(".mm-spec-opts");
      pricing.variants.forEach(function (v) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "mm-tier mm-spec" + (v === variant ? " on" : "");
        b.textContent = v.name;
        b.addEventListener("click", function () {
          variant = v;
          Array.prototype.forEach.call(specOpts.children, function (el) {
            el.classList.toggle("on", el === b);
          });
          renderTiers();
          if (presets.indexOf(qty) === -1) qty = presets[0];
          paint();
        });
        specOpts.appendChild(b);
      });
    }

    var listeners = [];
    onQtyChange = function (q) { listeners.forEach(function (f) { f(q); }); };
    paint();
    return {
      el: wrap,
      getQty: function () { return qty; },
      getVariant: function () { return variant; },
      // a getter, not a snapshot — switching spec can move the lowest bracket
      get lowestBracket() { return lowestBracket; },
      onChange: function (f) { listeners.push(f); f(qty); }
    };
  }

  /* ── Add-to-cart widget: single product landing pages ── */
  function injectSingleProductWidget() {
    var product = window.__PRODUCT__;
    if (!product || !product.id) return;
    // Sits directly under the description, above the trust chips: on a phone
    // the chips alone pushed the price most of a screen further down.
    var mount = document.querySelector(".hero-sub") || document.querySelector(".hero-chips");
    if (!mount) return;

    // When this product has pricing, show the tier + live price configurator
    // above the add-to-cart row. Otherwise the page is unchanged.
    var pricing = pricingFor(product.id);
    var cfg = null;
    if (pricing) {
      cfg = buildConfigurator(pricing);
      mount.parentNode.insertBefore(cfg.el, mount.nextSibling);
      mount = cfg.el;
    }

    var widget = document.createElement("div");
    widget.className = "mm-atc-widget";
    widget.innerHTML =
      '<div class="mm-atc-qty">' +
      '<button type="button" data-action="dec">−</button>' +
      '<input type="number" class="mm-qty-input" min="1" value="1">' +
      '<button type="button" data-action="inc">+</button>' +
      "</div>" +
      '<button type="button" class="mm-btn-atc">🛒 Add to Cart</button>';
    if (cfg) {
      widget.querySelector(".mm-atc-qty").style.display = "none";
      // below the lowest bracket there is no price, so there is nothing to add
      cfg.onChange(function (q) {
        widget.style.display = q < cfg.lowestBracket ? "none" : "";
      });
    }
    mount.parentNode.insertBefore(widget, mount.nextSibling);

    var qtyInput = widget.querySelector(".mm-qty-input");
    function currentQty() {
      if (cfg) return cfg.getQty();
      var val = parseInt(qtyInput.value, 10);
      return isNaN(val) || val < 1 ? 1 : val;
    }
    widget.querySelector('[data-action="inc"]').addEventListener("click", function () {
      qtyInput.value = currentQty() + 1;
    });
    widget.querySelector('[data-action="dec"]').addEventListener("click", function () {
      qtyInput.value = Math.max(1, currentQty() - 1);
    });
    qtyInput.addEventListener("change", function () {
      qtyInput.value = currentQty();
    });
    qtyInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") qtyInput.blur();
    });
    var atcBtn = widget.querySelector(".mm-btn-atc");
    atcBtn.addEventListener("click", function () {
      // A spec'd product is its own line in the basket — two racket types are
      // not the same item, and the quote has to say which is which.
      var v = cfg && cfg.getVariant ? cfg.getVariant() : null;
      var line = v
        ? { id: product.id + "::" + v.name, name: product.name + " (" + v.name + ")", image: product.image }
        : product;
      addToCart(line, currentQty());
      atcBtn.textContent = "✓ Added";
      atcBtn.classList.add("added");
      openDrawer();
      setTimeout(function () {
        atcBtn.textContent = "🛒 Add to Cart";
        atcBtn.classList.remove("added");
      }, 1800);
    });
  }

  /* ── Utils ── */
  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str == null ? "" : str;
    return div.innerHTML;
  }
  function cssEscape(id) {
    return String(id).replace(/"/g, '\\"');
  }

  /* ── Init ── */
  function init() {
    injectStyles();
    injectFab();
    injectDrawer();
    renderBadge();
    renderDrawer();
    injectSingleProductWidget();
    injectCardMeta();
    renderCartPage();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.MMCart = {
    add: addToCart,
    get: getCart,
    updateQty: updateQty,
    remove: removeItem,
    openDrawer: openDrawer
  };
})();
