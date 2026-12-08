// api/inquiry.js
// POST /api/inquiry  { kind: "speaking", name, email, ... } → emails Edward the answers.
// Used by /speaking-request and /podcast-request. A filled "website" field (hidden from people) marks a bot:
// it gets a quiet success and nothing is sent.

const { validateInquiry, sendInquiry } = require("../lib/inquiry-alert");
const { appendLead } = require("../lib/sheets");
const { syncContact } = require("../lib/activecampaign");

/* Workshop interest lists also go to the lead sheet and ActiveCampaign, like the tools do. */
const INTEREST_TOOLS = { "sales-workshop": "sales-workshop-interest", "tax-workshop": "tax-workshop-interest" };
/* the form's revenue choices → the wording ActiveCampaign's tier tags and field 2 use */
const REVENUE_AC = { "Under $1M": "Under $1M", "$1M–$3M": "$1M - $3M", "$3M–$10M": "$3M - $10M", "$10M+": "$10M+" };
const utm = (v) => String(v || "").trim().slice(0, 80);

async function recordInterest(kind, d, body) {
  const tool = INTEREST_TOOLS[kind];
  const [firstName, ...rest] = d.name.split(" ");
  const revenueBand = REVENUE_AC[d.revenue] || d.revenue || "";
  const utmSource = utm(body.utmSource), utmCampaign = utm(body.utmCampaign);
  try {
    await appendLead({
      name: d.name, email: d.email, tool, firstName, lastName: rest.join(" "), phone: d.phone,
      businessName: d.organization, revenueBand, notes: d.details, role: d.role, utmSource, utmCampaign,
    });
  } catch (err) { console.error(`[Inquiry] Sheets failed for ${kind}:`, err.message); }
  try {
    await syncContact({
      name: d.name, email: d.email, phone: d.phone, tool, businessName: d.organization, revenueBand, utmSource, utmCampaign,
    });
  } catch (err) { console.error(`[Inquiry] ActiveCampaign failed for ${kind}:`, err.message); }
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: "Method not allowed" }); }
  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  if (body.website) return res.status(200).json({ ok: true });
  const v = validateInquiry(body);
  if (!v.ok) return res.status(400).json({ error: v.error });
  if (INTEREST_TOOLS[body.kind]) await recordInterest(body.kind, v.data, body);
  try {
    await sendInquiry(v.form, v.data);
    console.log(`[Inquiry] ${body.kind} from ${v.data.email}`);
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("[Inquiry] send failed:", err.message);
    return res.status(502).json({ error: "We couldn't send that just now. Please email ekriczky@kriczkyvirtus.com." });
  }
};
