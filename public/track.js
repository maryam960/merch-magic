/* Merch Magic tracking
 * 1. Loads the Google tag (Google Analytics property "Merch Magic", stream "Merch Magic website").
 * 2. Remembers where the visitor came from (UTM tag or referring site).
 * 3. When a WhatsApp link is clicked, adds "(ref: source/page)" to the pre-filled message
 *    and sends a whatsapp_click event to Analytics.
 */
(function () {
  var TAG_ID = "GTM-PRQVTXRG";

  // --- Google tag -----------------------------------------------------------
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtm.js?id=" + TAG_ID;
  document.head.appendChild(s);

  // --- Where did the visitor come from? -------------------------------------
  var KEY = "mm_src";
  function store(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }

  function clean(v) {
    return String(v).toLowerCase().replace(/[^a-z0-9_.-]+/g, "-").slice(0, 40);
  }

  function fromReferrer(ref) {
    var host;
    try { host = new URL(ref).hostname.replace(/^www\./, ""); } catch (e) { return null; }
    if (!host || host === location.hostname.replace(/^www\./, "")) return null;
    var map = [
      [/google\./, "google"], [/bing\./, "bing"], [/yahoo\./, "yahoo"],
      [/duckduckgo\./, "duckduckgo"], [/instagram\./, "instagram"],
      [/facebook\.|fb\./, "facebook"], [/linkedin\.|lnkd\./, "linkedin"],
      [/tiktok\./, "tiktok"], [/chatgpt\.|openai\./, "chatgpt"],
      [/t\.co$|twitter\.|x\.com/, "x"], [/mail\.|outlook\./, "email"]
    ];
    for (var i = 0; i < map.length; i++) if (map[i][0].test(host)) return map[i][1];
    return clean(host);
  }

  var params = new URLSearchParams(location.search);
  var utm = params.get("utm_source");
  var current = null;
  if (utm) {
    current = clean(utm);
    var camp = params.get("utm_campaign");
    if (camp) current += "-" + clean(camp);
  } else if (document.referrer) {
    current = fromReferrer(document.referrer);
  }
  if (current) store(current);
  var source = current || stored() || "direct";

  function pageName() {
    var p = location.pathname.replace(/\.html$/, "").replace(/^\/+|\/+$/g, "");
    return (!p || p === "index") ? "home" : p;
  }

  // --- WhatsApp links ---------------------------------------------------------
  function tagLink(a) {
    var url;
    try { url = new URL(a.href); } catch (e) { return null; }
    if (!/(^|\.)wa\.me$|whatsapp\.com$/.test(url.hostname)) return null;
    var ref = source + "/" + pageName();
    var text = url.searchParams.get("text") || "Hi, I'd like a quote";
    text = text.replace(/\s*\(ref: [^)]*\)\s*$/, "");
    url.searchParams.delete("text");
    var rest = url.searchParams.toString();
    a.href = url.origin + url.pathname + "?" + (rest ? rest + "&" : "") +
      "text=" + encodeURIComponent(text + " (ref: " + ref + ")");
    return ref;
  }

  // WhatsApp chats opened from script (e.g. "larger quantities" button in cart.js)
  var origOpen = window.open;
  window.open = function (u) {
    var args = Array.prototype.slice.call(arguments);
    if (typeof u === "string" && /wa\.me|whatsapp\.com/.test(u)) {
      var a = document.createElement("a");
      a.href = u;
      var ref = tagLink(a);
      if (ref) {
        args[0] = a.href;
        window.gtag("event", "whatsapp_click", { lead_source: source, page: pageName(), link_text: "script" });
      }
    }
    return origOpen.apply(window, args);
  };

  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var ref = tagLink(a);
    if (ref) {
      window.gtag("event", "whatsapp_click", {
        lead_source: source,
        page: pageName(),
        link_text: (a.textContent || "").trim().slice(0, 60)
      });
    }
  }, true);
})();
