// api/check-in.js
// POST /api/check-in → records an in-person event check-in (signed agreement to the Terms
// and Conditions and Privacy Policy) on the "Event Check-Ins" sheet tab, then emails the
// attendee a PDF confirmation, BCC Edward.
// Body: { eventId, eventName?, firstName, lastName, email, phone?, business, signature,
//         agreed: true, termsVersion, website (honeypot) }
// The sheet row is the record, so it must land: if Sheets fails the attendee is told
// to see the front desk. The emailed confirmation is best-effort.

const { validateCheckIn, recordCheckIn, sendReceipt, confirmationId } = require("../lib/event-checkin");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: "Method not allowed" }); }
  let body = req.body || {};
  if (typeof body === "string") { try { body = JSON.parse(body || "{}"); } catch { return res.status(400).json({ error: "Bad request" }); } }
  if (body.website) return res.status(200).json({ ok: true });   /* a bot filled the hidden field */

  const v = validateCheckIn(body);
  if (!v.ok) return res.status(400).json({ error: v.error });

  const now = new Date();
  const ip = String(req.headers?.["x-forwarded-for"] || "").split(",")[0].trim() || req.socket?.remoteAddress || "";
  const meta = { now, ip, userAgent: String(req.headers?.["user-agent"] || ""), id: confirmationId() };
  try {
    await recordCheckIn(v.data, meta);
  } catch (err) {
    console.error("[Check-in] Sheets failed:", err.message);
    return res.status(502).json({ error: "We couldn't save your check-in just now. Please try again, or see the front desk." });
  }
  try { await sendReceipt(v.data, meta); }
  catch (err) { console.error("[Check-in] receipt email failed:", err.message); }

  console.log(`[Check-in] ${v.data.eventId}: ${v.data.email} ${meta.id}`);
  return res.status(200).json({ ok: true, firstName: v.data.firstName });
};
