import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";

export const runtime = "nodejs";
export const maxDuration = 20;

const TO = process.env.ENQUIRY_TO || "maryam@merchmagic.uk";
const FROM = process.env.ENQUIRY_FROM || "Merch Magic <enquiries@merchmagic.uk>";

const MAX_ITEMS = 60;
const MAX_QTY = 1_000_000;
const RATE_LIMIT = 5; // submissions per window, per IP
const RATE_WINDOW_MS = 10 * 60 * 1000;

/* ── Pricing, read from the same file the browser uses ──────────────────────
 * Duplicating the price table here would guarantee it drifts, so the server
 * evaluates public/pricing.js (our own file, not user input) and reuses it.
 */
type Tier = { qty: number; unit: number };
type Entry = {
  tiers?: Tier[];
  variants?: { name: string; tiers: Tier[] }[];
  unitNoun?: [string, string];
};

let pricingCache: Record<string, Entry> | null = null;

async function loadPricing(): Promise<Record<string, Entry>> {
  if (pricingCache) return pricingCache;
  const src = await readFile(path.join(process.cwd(), "public", "pricing.js"), "utf8");
  const win: { MM_PRICING?: Record<string, Entry> } = {};
  new Function("window", src)(win);
  pricingCache = win.MM_PRICING || {};
  return pricingCache;
}

/** Cart ids for a spec'd product look like "padel-rackets::18K carbon fibre". */
function splitId(id: string): { slug: string; variant: string | null } {
  const i = id.indexOf("::");
  return i < 0 ? { slug: id, variant: null } : { slug: id.slice(0, i), variant: id.slice(i + 2) };
}

function tiersFor(entry: Entry, variant: string | null): Tier[] | null {
  if (entry.variants && entry.variants.length) {
    const v = variant ? entry.variants.find((x) => x.name === variant) : entry.variants[0];
    return v ? v.tiers.slice().sort((a, b) => a.qty - b.qty) : null;
  }
  return entry.tiers ? entry.tiers.slice().sort((a, b) => a.qty - b.qty) : null;
}

/** null when the run is below the lowest bracket — those are quoted by hand. */
function unitAt(tiers: Tier[], qty: number): number | null {
  if (!tiers.length || qty < tiers[0].qty) return null;
  let unit = tiers[0].unit;
  for (const t of tiers) if (qty >= t.qty) unit = t.unit;
  return unit;
}

const money = (n: number) =>
  "£" + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/* ── Validation ─────────────────────────────────────────────────────────── */

function clean(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

// Deliberately loose: the goal is to catch typos, not to police valid addresses.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear(); // crude ceiling; this is per-instance anyway
  return recent.length > RATE_LIMIT;
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!)
  );
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: a real person never fills this in. Answer 200 so bots learn nothing.
  if (clean(body.website, 200)) {
    return NextResponse.json({ ok: true });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "That's a lot of enquiries in a short time — please message us on WhatsApp instead." },
      { status: 429 }
    );
  }

  const name = clean(body.name, 120);
  const email = clean(body.email, 200);
  const phone = clean(body.phone, 60);
  const company = clean(body.company, 160);
  const neededBy = clean(body.neededBy, 40);
  const notes = clean(body.notes, 4000);

  if (!name) return NextResponse.json({ error: "Please tell us your name." }, { status: 400 });
  if (!EMAIL.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const rawItems = Array.isArray(body.items) ? body.items : [];
  if (!rawItems.length) {
    return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
  }
  if (rawItems.length > MAX_ITEMS) {
    return NextResponse.json({ error: "That's too many lines for one enquiry." }, { status: 400 });
  }

  const pricing = await loadPricing();

  // Prices are recomputed here rather than taken from the browser, so an edited
  // cart can't put a price we never offered into an email that looks like ours.
  let total = 0;
  let anyQuoteOnly = false;
  const lines = rawItems.map((raw) => {
    const it = (raw ?? {}) as Record<string, unknown>;
    const id = clean(it.id, 200);
    const qty = Math.min(MAX_QTY, Math.max(1, Math.floor(Number(it.qty) || 1)));
    const { slug, variant } = splitId(id);
    const entry = pricing[slug];
    const tiers = entry ? tiersFor(entry, variant) : null;
    const unit = tiers ? unitAt(tiers, qty) : null;
    const noun = entry?.unitNoun || ["pc", "pcs"];
    if (unit === null) anyQuoteOnly = true;
    else total += unit * qty;
    return {
      name: clean(it.name, 200) || slug,
      qty,
      unitLabel: qty === 1 ? noun[0] : noun[1],
      unit,
      lineTotal: unit === null ? null : unit * qty,
      notes: clean(it.notes, 500),
    };
  });

  const rows = lines
    .map(
      (l) =>
        `<tr>
          <td style="padding:8px 12px;border-bottom:1px solid #eee;">${escapeHtml(l.name)}${
          l.notes ? `<br><span style="color:#666;font-size:12px;">${escapeHtml(l.notes)}</span>` : ""
        }</td>
          <td style="padding:8px 12px;border-bottom:1px solid #eee;white-space:nowrap;">${l.qty} ${l.unitLabel}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #eee;white-space:nowrap;">${
            l.unit === null ? "—" : money(l.unit)
          }</td>
          <td style="padding:8px 12px;border-bottom:1px solid #eee;white-space:nowrap;text-align:right;">${
            l.lineTotal === null ? "Quote required" : money(l.lineTotal)
          }</td>
        </tr>`
    )
    .join("");

  const html = `
    <div style="font-family:system-ui,sans-serif;max-width:640px;">
      <h2 style="margin:0 0 4px;">New enquiry from the website</h2>
      <p style="margin:0 0 20px;color:#666;">Reply to this email to answer ${escapeHtml(name)} directly.</p>
      <table style="border-collapse:collapse;width:100%;font-size:14px;margin-bottom:24px;">
        <tr><td style="padding:4px 0;color:#666;width:110px;">Name</td><td>${escapeHtml(name)}</td></tr>
        <tr><td style="padding:4px 0;color:#666;">Email</td><td><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td></tr>
        ${phone ? `<tr><td style="padding:4px 0;color:#666;">Phone</td><td>${escapeHtml(phone)}</td></tr>` : ""}
        ${company ? `<tr><td style="padding:4px 0;color:#666;">Company</td><td>${escapeHtml(company)}</td></tr>` : ""}
        ${neededBy ? `<tr><td style="padding:4px 0;color:#666;">Needed by</td><td>${escapeHtml(neededBy)}</td></tr>` : ""}
      </table>
      <table style="border-collapse:collapse;width:100%;font-size:14px;">
        <thead><tr style="text-align:left;background:#f5f3ff;">
          <th style="padding:8px 12px;">Product</th><th style="padding:8px 12px;">Qty</th>
          <th style="padding:8px 12px;">Unit</th><th style="padding:8px 12px;text-align:right;">Line total</th>
        </tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr>
          <td colspan="3" style="padding:12px;text-align:right;font-weight:700;">Indicative total (ex VAT)</td>
          <td style="padding:12px;text-align:right;font-weight:700;">${money(total)}${anyQuoteOnly ? " + items to quote" : ""}</td>
        </tr></tfoot>
      </table>
      ${notes ? `<p style="margin-top:24px;"><strong>Notes</strong><br>${escapeHtml(notes).replace(/\n/g, "<br>")}</p>` : ""}
      <p style="margin-top:24px;color:#888;font-size:12px;">
        Prices recalculated on the server from pricing.js at the time of sending. Indicative only — not a quote.
      </p>
    </div>`;

  const text =
    `New enquiry from the website\n\n` +
    `Name: ${name}\nEmail: ${email}\n` +
    (phone ? `Phone: ${phone}\n` : "") +
    (company ? `Company: ${company}\n` : "") +
    (neededBy ? `Needed by: ${neededBy}\n` : "") +
    `\n` +
    lines
      .map(
        (l) =>
          `- ${l.name} — ${l.qty} ${l.unitLabel} @ ${l.unit === null ? "quote required" : money(l.unit)}` +
          (l.lineTotal === null ? "" : ` = ${money(l.lineTotal)}`) +
          (l.notes ? `\n    Note: ${l.notes}` : "")
      )
      .join("\n") +
    `\n\nIndicative total (ex VAT): ${money(total)}${anyQuoteOnly ? " + items to quote" : ""}` +
    (notes ? `\n\nNotes:\n${notes}` : "");

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    // Fail loudly rather than showing the customer a success they won't get a reply to.
    console.error("enquiry: RESEND_API_KEY is not set — enquiry was NOT sent", { email });
    return NextResponse.json(
      { error: "Our enquiry form isn't available right now — please message us on WhatsApp." },
      { status: 503 }
    );
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        reply_to: email,
        subject: `Website enquiry — ${name}${company ? ` (${company})` : ""}`,
        html,
        text,
      }),
    });
    if (!res.ok) {
      console.error("enquiry: provider rejected the send", res.status, await res.text());
      return NextResponse.json(
        { error: "We couldn't send that just now — please message us on WhatsApp." },
        { status: 502 }
      );
    }
  } catch (err) {
    console.error("enquiry: send failed", err);
    return NextResponse.json(
      { error: "We couldn't send that just now — please message us on WhatsApp." },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true });
}
