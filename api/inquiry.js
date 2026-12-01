// api/inquiry.js
// POST /api/inquiry  { kind: "speaking", name, email, ... } → emails Edward the answers.
// Used by /speaking-request and /podcast-request. A filled "website" field (hidden from people) marks a bot:
// it gets a quiet success and nothing is sent.

const { validateInquiry, sendInquiry } = require("../lib/inquiry-alert");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: "Method not allowed" }); }
  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  if (body.website) return res.status(200).json({ ok: true });
  const v = validateInquiry(body);
  if (!v.ok) return res.status(400).json({ error: v.error });
  try {
    await sendInquiry(v.form, v.data);
    console.log(`[Inquiry] ${body.kind} from ${v.data.email}`);
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("[Inquiry] send failed:", err.message);
    return res.status(502).json({ error: "We couldn't send that just now. Please email ekriczky@kriczkyvirtus.com." });
  }
};
