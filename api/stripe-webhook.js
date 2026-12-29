// api/stripe-webhook.js
// POST /api/stripe-webhook ← Stripe, when a checkout finishes. Emails Edward each new
// membership (lib/member-alert.js) and each paid Owners' Roundtable ticket (lib/roundtable.js)
// with the person's name, phone and email.
// Needs STRIPE_WEBHOOK_SECRET (the endpoint's signing secret, whsec_...) in Vercel.
// Uses Vercel's web-standard handler because Stripe's signature covers the exact raw body.
// If the email can't be sent this answers 500, and Stripe tries again later.

const alerts = require("../lib/member-alert");
const roundtable = require("../lib/roundtable");

const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

async function POST(request) {
  const secret = (process.env.STRIPE_WEBHOOK_SECRET || "").trim();
  if (!secret) { console.error("[Stripe] STRIPE_WEBHOOK_SECRET is not set"); return reply(500, { error: "Not configured" }); }
  const raw = await request.text();
  if (!alerts.verifySignature(raw, request.headers.get("stripe-signature"), secret)) return reply(400, { error: "Bad signature" });
  let event;
  try { event = JSON.parse(raw); } catch { return reply(400, { error: "Bad request" }); }
  const ticket = roundtable.ticketFromEvent(event);
  const member = ticket || alerts.memberFromEvent(event);
  if (!member) return reply(200, { received: true, ignored: true });
  try {
    await alerts.sendMemberAlert(member, event.id);
    /* tagging is best effort: the email above is the record */
    if (ticket) await roundtable.tagPaid(ticket).catch((err) => console.error(`[Stripe] ticket tag failed for ${event.id}:`, err.message));
    console.log(`[Stripe] member alert sent for ${event.id}`);
    return reply(200, { received: true });
  } catch (err) {
    console.error(`[Stripe] member alert failed for ${event.id}:`, err.message);
    return reply(500, { error: "Alert not sent" });
  }
}

module.exports = { POST };
