// lib/member-alert.js
// Emails Edward when someone starts a monthly membership through a Stripe payment link
// (the "Get Access" button). Fed by /api/stripe-webhook. Sent through Resend from
// growth@kriczkyvirtus.com, with Reply-To set to the new member, so replying answers them.
// One-time payments are ignored here. Paid Owners' Roundtable tickets reuse this email through
// lib/roundtable.js; workshop deposits are never emailed.

const { createHmac, timingSafeEqual } = require("node:crypto");

const TO = "ekriczky@kriczkyvirtus.com";
const TOLERANCE_S = 300;

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const line = (v) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, 300);

/* Stripe signs "<timestamp>.<raw body>" with the endpoint's signing secret (HMAC SHA-256).
   The header can hold several v1 signatures while a secret is being rolled. */
function verifySignature(rawBody, header, secret, nowS = Math.floor(Date.now() / 1000)) {
  if (!rawBody || !header || !secret) return false;
  const parts = String(header).split(",").map((p) => { const i = p.indexOf("="); return [p.slice(0, i).trim(), p.slice(i + 1).trim()]; });
  const t = (parts.find(([k]) => k === "t") || [])[1];
  if (!/^\d+$/.test(t || "") || Math.abs(nowS - Number(t)) > TOLERANCE_S) return false;
  const want = createHmac("sha256", secret).update(`${t}.${rawBody}`, "utf8").digest();
  return parts.some(([k, v]) => {
    if (k !== "v1" || !/^[0-9a-f]{64}$/i.test(v)) return false;
    return timingSafeEqual(Buffer.from(v, "hex"), want);
  });
}

/* A bank (ACH) payment completes checkout first and clears or fails days later. */
const KINDS = {
  "checkout.session.completed": (s) => s.payment_status === "unpaid"
    ? { subject: "New member (bank payment pending)", heading: "New member, payment pending", payment: "Bank payment started, not cleared yet" }
    : { subject: "New member", heading: "New member", payment: s.payment_status === "paid" ? "Paid" : "No payment due today" },
  "checkout.session.async_payment_succeeded": () => ({ subject: "Bank payment cleared", heading: "Bank payment cleared", payment: "Paid" }),
  "checkout.session.async_payment_failed": () => ({ subject: "Bank payment FAILED", heading: "Bank payment failed", payment: "Failed. Please contact them." }),
};

/* Returns the alert for a Stripe event, or null when the event isn't a membership sign-up. */
function memberFromEvent(event) {
  const kind = KINDS[event?.type];
  const s = event?.data?.object;
  if (!kind || !s || s.mode !== "subscription") return null;
  const c = s.customer_details || {};
  const custom = (s.custom_fields || []).map((f) => [line(f.label?.custom || f.key), line(f.text?.value ?? f.dropdown?.value ?? f.numeric?.value)]).filter(([, v]) => v);
  return {
    ...kind(s), test: event.livemode === false,
    name: line(c.name || c.individual_name || c.business_name), business: line(c.business_name),
    email: line(c.email || s.customer_email), phone: line(c.phone),
    amount: Number.isFinite(s.amount_total) ? (s.amount_total / 100).toLocaleString("en-US", { style: "currency", currency: (s.currency || "usd").toUpperCase() }) : "",
    when: new Date((s.created || event.created || 0) * 1000).toLocaleString("en-US", { timeZone: "America/New_York", dateStyle: "long", timeStyle: "short" }),
    custom,
  };
}

function buildMemberEmail(m) {
  const subject = `${m.test ? "[TEST] " : ""}${m.subject}: ${m.name || m.email || "no name given"}${m.amount ? ` - ${m.amount}` : ""}`;
  const rows = [
    ["Name", esc(m.name) || "Not given"],
    ["Phone", m.phone ? `<a href="tel:${esc(m.phone.replace(/[^\d+]/g, ""))}">${esc(m.phone)}</a>` : "Not collected. Turn on phone numbers on the Stripe payment link."],
    ["Email", m.email ? `<a href="mailto:${esc(m.email)}">${esc(m.email)}</a>` : "Not given"],
    ...(m.business && m.business !== m.name ? [["Business", esc(m.business)]] : []),
    ...m.custom.map(([k, v]) => [esc(k), esc(v)]),
    ["Payment", esc(m.payment)], ["Amount", esc(m.amount)], ["Signed up", `${esc(m.when)} ET`],
  ].filter(([, v]) => v).map(([k, v]) =>
    `<tr><td style="padding:9px 0;border-top:1px solid #EFE9DD;font-size:12px;color:#6B6459;width:110px;vertical-align:top;">${k}</td><td style="padding:9px 0;border-top:1px solid #EFE9DD;font-size:16px;">${v}</td></tr>`).join("");
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:24px;background:#F2EEE6;font-family:Arial,sans-serif;color:#0A0E14;">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
  <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#FFFFFF;border:1px solid #E6DFD1;border-radius:14px;">
    <tr><td style="padding:26px 26px 8px;">
      <div style="font-size:11px;font-weight:bold;letter-spacing:.16em;text-transform:uppercase;color:#7A5C1E;">${esc(m.kicker || "Virtus Collective")}</div>
      <h1 style="font-family:Georgia,serif;font-size:24px;font-weight:normal;margin:8px 0 6px;">${esc(m.heading)}</h1>
      ${m.email ? `<p style="font-size:13px;color:#6B6459;margin:0 0 14px;">Reply to this email to answer ${esc(m.name || "them")} directly.</p>` : ""}
    </td></tr>
    <tr><td style="padding:0 26px 24px;"><table width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>
  </table></td></tr></table>
</body></html>`;
  return { subject, html };
}

/* The event id is the idempotency key, so a repeat delivery from Stripe doesn't send a second email. */
async function sendMemberAlert(m, eventId) {
  if (!process.env.RESEND_API_KEY) throw new Error("RESEND_API_KEY is not set");
  const { Resend } = require("resend");
  const { subject, html } = buildMemberEmail(m);
  const r = await new Resend(process.env.RESEND_API_KEY).emails.send(
    { from: "Kriczky Virtus <growth@kriczkyvirtus.com>", to: TO, ...(m.email ? { replyTo: m.email } : {}), subject, html },
    { idempotencyKey: `member-alert-${eventId}` });
  if (r && r.error) throw new Error(r.error.message || "Resend error");
}

module.exports = { verifySignature, memberFromEvent, buildMemberEmail, sendMemberAlert };
