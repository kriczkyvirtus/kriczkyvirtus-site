// lib/roundtable.js
// Owners' Roundtable tickets (/roundtable, public/roundtable.html).
//   register()        the form: saves the owner to the "Roundtable" sheet tab and ActiveCampaign,
//                     then emails Edward. The page sends ticket buyers on to Stripe afterwards.
//   ticketFromEvent() a paid ticket, from /api/stripe-webhook: emails Edward and tags the contact.
//
// kind   "ticket"        a date is on sale (eventId "2027-01-21-1600") → on to Stripe
//        "first-access"  no date on sale yet → hears first, pays nothing
//        "under-1m"      under $1M in revenue → pointed to the free community, never to Stripe
// Tags (created on first use): Roundtable: First Access · Roundtable: Ticket Started ·
//   Roundtable: Ticket Paid · Roundtable: Paid <date> · Roundtable: Under $1M ·
//   Roundtable Constraint: <answer>. No Website Lead tag (7), so nobody enters the website nurture.
// Fields written when a ticket is paid, found by personalization tag: ROUNDTABLE_DATE (date, times the
//   reminder emails) and ROUNDTABLE_WHEN (text, e.g. "Thursday, January 21 at 4:00 PM").

const REF_PREFIX = "roundtable-";
const EVENT_ID = /^(\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01]))-((?:[01]\d|2[0-3])[0-5]\d)$/; /* date-time, Eastern: 2027-01-21-1600 */
const TIERS = { "Under $500K": [51, 62], "$500K – $1M": [51, 59], "$1M – $3M": [18], "$3M – $10M": [52], "$10M+": [53] };
const SMALL = ["Under $500K", "$500K – $1M"];
const CONSTRAINTS = ["Qualified Leads", "Capacity to Sell", "Capacity to Fulfill", "Not sure yet"];
const HEADLINE = {
  ticket: ["Roundtable ticket started", "They've been sent to Stripe to pay. A second email confirms the ticket once it's paid."],
  "first-access": ["Roundtable first-access list", "No date was on sale, so they weren't charged. They expect to hear before the date goes public."],
  "under-1m": ["Roundtable form, under $1M", "Pointed to the free community. They were not offered a ticket."],
};

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const text = (v, max = 200) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const slug = (v) => (typeof v === "string" ? v.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 60) : "") || null;
const dateOf = (id) => id.match(EVENT_ID)[1];
function whenLabel(id) {
  const [, date, hm] = id.match(EVENT_ID);
  const d = new Date(`${date}T${hm.slice(0, 2)}:${hm.slice(2)}:00Z`);
  return `${d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" })} at ${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).replace(/\s/g, " ")}`;
}

/* Returns { lead } or { error }. The server decides the kind, not the browser. */
function readForm(body) {
  const lead = {
    firstName: text(body.firstName, 80), lastName: text(body.lastName, 80), email: text(body.email, 200).toLowerCase(),
    phone: text(body.phone, 40), company: text(body.company, 160), revenue: text(body.revenue), constraint: text(body.constraint),
    utmSource: slug(body.utmSource), utmMedium: slug(body.utmMedium), utmCampaign: slug(body.utmCampaign), ref: slug(body.ref),
  };
  if (!lead.firstName || !lead.lastName || !lead.company || lead.phone.replace(/\D/g, "").length < 10) return { error: "All fields are required" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) return { error: "Invalid email" };
  if (!TIERS[lead.revenue]) return { error: "Invalid revenue band" };
  if (!CONSTRAINTS.includes(lead.constraint)) return { error: "Invalid constraint" };
  if (body.eventId && !EVENT_ID.test(body.eventId)) return { error: "Unknown roundtable" };
  lead.eventId = body.eventId || null;
  lead.kind = SMALL.includes(lead.revenue) ? "under-1m" : lead.eventId ? "ticket" : "first-access";
  return { lead };
}

async function applyTags(ac, contactId, ids, names) {
  let failed = 0;
  for (const tag of [...ids, ...names]) {
    try {
      const id = typeof tag === "number" ? tag : await ac.getOrCreateTag(tag);
      await ac.acFetch("contactTags", "POST", { contactTag: { contact: contactId, tag: id } });
    } catch (err) { failed += 1; console.error(`[Roundtable] tag "${tag}" failed:`, err.message); }
  }
  return failed;
}

async function syncLead(lead) {
  if (!process.env.ACTIVECAMPAIGN_URL || !process.env.ACTIVECAMPAIGN_KEY) throw new Error("ActiveCampaign is not configured");
  const ac = require("./activecampaign");
  const { contact } = await ac.acFetch("contact/sync", "POST", { contact: {
    email: lead.email, firstName: lead.firstName, lastName: lead.lastName, phone: lead.phone,
    fieldValues: [{ field: "2", value: lead.revenue }, { field: "18", value: lead.company }],
  } });
  const title = (v) => v.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  const names = [
    { ticket: "Roundtable: Ticket Started", "first-access": "Roundtable: First Access", "under-1m": "Roundtable: Under $1M" }[lead.kind],
    `Roundtable Constraint: ${lead.constraint}`,
    ...(lead.utmSource ? [ac.SOURCE_MAP[lead.utmSource] || `Source: ${title(lead.utmSource)}`] : []),
    ...(lead.utmCampaign ? [`Campaign: ${title(lead.utmCampaign)}`] : []),
    ...(lead.ref ? [`Referred by: ${lead.ref}`] : []),
  ];
  const failed = await applyTags(ac, contact.id, TIERS[lead.revenue], names);
  if (failed) throw new Error(`${failed} tag(s) not applied`);
}

function buildSignupEmail(lead) {
  const [heading, note] = HEADLINE[lead.kind];
  const rows = [
    ["Name", `${lead.firstName} ${lead.lastName}`], ["Phone", lead.phone], ["Email", lead.email], ["Business", lead.company],
    ["Revenue", lead.revenue], ["Holding them back", lead.constraint], ["Roundtable", lead.eventId ? whenLabel(lead.eventId) : ""],
    ["Referred by", lead.ref], ["Source", [lead.utmSource, lead.utmMedium, lead.utmCampaign].filter(Boolean).join(" / ")],
  ].filter(([, v]) => v).map(([k, v]) =>
    `<tr><td style="padding:9px 0;border-top:1px solid #EFE9DD;font-size:12px;color:#6B6459;width:130px;vertical-align:top;">${k}</td><td style="padding:9px 0;border-top:1px solid #EFE9DD;font-size:16px;">${esc(v)}</td></tr>`).join("");
  return {
    subject: `${heading}: ${lead.firstName} ${lead.lastName} (${lead.company})`,
    html: `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:24px;background:#F2EEE6;font-family:Arial,sans-serif;color:#0A0E14;">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
  <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#FFFFFF;border:1px solid #E6DFD1;border-radius:14px;">
    <tr><td style="padding:26px 26px 8px;">
      <div style="font-size:11px;font-weight:bold;letter-spacing:.16em;text-transform:uppercase;color:#7A5C1E;">Owners' Roundtable</div>
      <h1 style="font-family:Georgia,serif;font-size:24px;font-weight:normal;margin:8px 0 6px;">${esc(heading)}</h1>
      <p style="font-size:13px;color:#6B6459;margin:0 0 14px;">${esc(note)}</p>
    </td></tr>
    <tr><td style="padding:0 26px 24px;"><table width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>
  </table></td></tr></table>
</body></html>`,
  };
}

/* Best effort: a failed alert never fails the sign-up. */
async function sendSignupAlert(lead) {
  if (!process.env.RESEND_API_KEY) return;
  try {
    const { Resend } = require("resend");
    const r = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: "Kriczky Virtus <growth@kriczkyvirtus.com>", to: "ekriczky@kriczkyvirtus.com", replyTo: lead.email, ...buildSignupEmail(lead) });
    if (r && r.error) throw new Error(r.error.message);
  } catch (err) { console.error("[Roundtable] alert email failed:", err.message); }
}

/* The sheet and ActiveCampaign are tried separately. Only if BOTH fail is the owner asked to
   try again, so one service being down never blocks a ticket sale. */
async function register(body) {
  if (body.website) return { status: 200, body: { success: true } }; /* hidden field: a bot filled it */
  const { lead, error } = readForm(body);
  if (error) return { status: 400, body: { error } };
  const saves = await Promise.allSettled([
    require("./sheets").appendLead({
      tool: "roundtable-registration", name: `${lead.firstName} ${lead.lastName}`, firstName: lead.firstName, lastName: lead.lastName,
      email: lead.email, phone: lead.phone, businessName: lead.company, revenueBand: lead.revenue, notes: lead.constraint, kind: lead.kind,
      workshopId: lead.eventId || "", utmSource: lead.utmSource, utmMedium: lead.utmMedium, utmCampaign: lead.utmCampaign, ref: lead.ref,
      summary: {}, answers: {}, timestamp: new Date().toISOString(),
    }),
    module.exports.syncLead(lead),
  ]);
  saves.forEach((s, i) => { if (s.status === "rejected") console.error(`[Roundtable] ${i ? "ActiveCampaign" : "Sheet"} save failed:`, s.reason?.message); });
  if (saves.every((s) => s.status === "rejected")) return { status: 503, body: { error: "Sign-up could not be saved. Please try again." } };
  await module.exports.sendSignupAlert(lead);
  return { status: 200, body: { success: true } };
}

/* A Stripe checkout started from /roundtable carries client_reference_id "roundtable-<eventId>".
   Returns the alert for it, or null for every other payment. */
function ticketFromEvent(event) {
  const s = event?.data?.object;
  const ref = String(s?.client_reference_id || "");
  const eventId = ref.slice(REF_PREFIX.length);
  if (!s || s.mode !== "payment" || !ref.startsWith(REF_PREFIX) || !EVENT_ID.test(eventId)) return null;
  const m = require("./member-alert").memberFromEvent({ ...event, data: { object: { ...s, mode: "subscription" } } });
  if (!m) return null;
  const pending = event.type === "checkout.session.completed" && s.payment_status === "unpaid";
  const failed = event.type === "checkout.session.async_payment_failed";
  const title = failed ? "Roundtable ticket payment FAILED" : pending ? "Roundtable ticket (bank payment pending)" : "Roundtable ticket paid";
  return { ...m, kicker: "Owners' Roundtable", subject: title, heading: title, paid: !pending && !failed, eventId,
    custom: [["Roundtable", whenLabel(eventId)], ...m.custom] };
}

async function tagPaid(ticket) {
  if (!ticket.paid || ticket.test || !ticket.email || !process.env.ACTIVECAMPAIGN_URL || !process.env.ACTIVECAMPAIGN_KEY) return;
  const ac = require("./activecampaign");
  /* The fields go in before the tag: the tag starts the ticket emails, which print and time off them. */
  const values = { ROUNDTABLE_DATE: dateOf(ticket.eventId), ROUNDTABLE_WHEN: whenLabel(ticket.eventId) };
  const { fields = [] } = await ac.acFetch("fields?limit=100");
  const fieldValues = Object.entries(values).flatMap(([tag, value]) => {
    const field = fields.find((f) => f.perstag === tag);
    if (!field) console.error(`[Roundtable] ActiveCampaign field ${tag} not found`);
    return field ? [{ field: String(field.id), value }] : [];
  });
  const { contact } = await ac.acFetch("contact/sync", "POST", { contact: { email: ticket.email.toLowerCase(), ...(fieldValues.length ? { fieldValues } : {}) } });
  await applyTags(ac, contact.id, [], [`Roundtable: Paid ${dateOf(ticket.eventId)}`, "Roundtable: Ticket Paid"]);
}

module.exports = { EVENT_ID, register, readForm, syncLead, buildSignupEmail, sendSignupAlert, ticketFromEvent, tagPaid };
