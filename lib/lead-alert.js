// lib/lead-alert.js
// Emails Edward the moment someone finishes a scorecard, report or deep dive, so he can
// reach out while it's fresh: which tool (and whether it was the website or the workshop
// version), their name, company, email and phone (tap to call or email), the headline
// result, every score with its label, the other answers, and a link to their report.
// Best effort: a failed alert is logged and never fails the submission.
// No RESEND_API_KEY (tests, local runs) -> nothing is sent.

const TO = "ekriczky@kriczkyvirtus.com";

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/* Display names for each tool slug sent to /api/lead-capture. */
const TOOL_NAMES = {
  "reinvest-harvest": "Reinvest or Harvest Scorecard",
  "value-drivers": "Value Drivers for Sustainable Growth",
  "human-capital": "Human Capital Deep Dive",
  "customer-capital": "Customer Capital Deep Dive",
  "structural-capital": "Structural Capital Deep Dive",
  "recurring-revenue-12cs": "The 12 C’s of Recurring Revenue",
  "business-independence-blueprint": "Business Independence Blueprint",
  "value-range-estimator": "Value Range Estimator",
  "constraint-roadmap": "Constraint Roadmap",
};

const RH_LABELS = {
  b1: "Business ROI Opportunities", b2: "Margin Position vs. Industry", b3: "The Binding Constraint",
  b4: "Growing Without Breaking", b5: "Proven Demand Runway",
  p1: "What You Take Out", p2: "Liquid Reserve", p3: "Assets Outside The Business",
  p4: "Proactive Tax Coordination", p5: "Your Long-Term Destination",
};
const VD_LABELS = {
  marketPosition: "Market Position", revenueQuality: "Revenue Quality & Growth",
  financialPerformance: "Financial Performance & Margins", customerConcentration: "Customer Concentration",
  managementTeam: "Operational Independence", documentation: "Documentation", contingency: "Contingency & Risk",
  financialInfra: "Financial Reporting", revPredictability: "Revenue Predictability", succession: "Leadership Depth",
};
const LABELS = { "reinvest-harvest": RH_LABELS, "value-drivers": VD_LABELS };

/* "revenueBand" -> "Revenue band" */
const humanize = (k) => String(k).replace(/([a-z])([A-Z0-9])/g, "$1 $2").replace(/[-_]/g, " ")
  .replace(/^./, (c) => c.toUpperCase());

const fmt = (v) => {
  if (v === null || v === undefined || v === "") return "";
  if (Array.isArray(v)) return v.join(", ");
  if (typeof v === "object") return Object.entries(v).map(([k, x]) => `${humanize(k)}: ${fmt(x)}`).join("; ");
  return String(v);
};

function buildLeadAlert(d) {
  const toolName = TOOL_NAMES[d.tool] || d.toolName || humanize(d.tool || "Website tool");
  const doorLabel = d.door === "workshop" ? "Workshop version" : "Website";
  const who = [d.name, d.company ? `(${d.company})` : ""].filter(Boolean).join(" ");
  const subject = `New ${toolName}${d.door === "workshop" ? " (workshop)" : ""}: ${who || d.email}${d.headline ? ` - ${d.headline}` : ""}`;

  const contact = [
    ["Name", esc(d.name)],
    ["Company", esc(d.company)],
    ["Email", d.email ? `<a href="mailto:${esc(d.email)}" style="color:#7A5C1E;">${esc(d.email)}</a>` : ""],
    ["Phone", d.phone ? `<a href="tel:${esc(String(d.phone).replace(/[^\d+]/g, ""))}" style="color:#7A5C1E;">${esc(d.phone)}</a>` : "<span style=\"color:#8C8476;\">Not asked on this form</span>"],
  ].filter(([, v]) => v);

  const labels = { ...(LABELS[d.tool] || {}), ...(d.scoreLabels || {}) };
  const scores = Object.entries(d.scores || {})
    .filter(([, v]) => v !== null && v !== undefined && v !== "")
    .map(([k, v]) => [labels[k] || humanize(k), v]);

  const results = (d.results || []).filter(([, v]) => v !== null && v !== undefined && v !== "");
  const answers = Object.entries(d.answers || {})
    .map(([k, v]) => [humanize(k), fmt(v)])
    .filter(([, v]) => v);

  const table = (rows, opts = {}) => rows.length ? `<table width="100%" cellpadding="0" cellspacing="0">${rows.map(([k, v]) =>
    `<tr><td style="padding:7px 0;border-top:1px solid #EFE9DD;font-size:12px;color:#6B6459;width:190px;vertical-align:top;">${esc(k)}</td>`
    + `<td style="padding:7px 0;border-top:1px solid #EFE9DD;font-size:14px;${opts.num ? "font-weight:bold;" : ""}">${opts.raw ? v : esc(v)}</td></tr>`).join("")}</table>` : "";
  const section = (title, body) => body ? `<tr><td style="padding:14px 26px 4px;">
      <div style="font-size:11px;font-weight:bold;letter-spacing:.14em;text-transform:uppercase;color:#7A5C1E;margin-bottom:4px;">${title}</div>${body}</td></tr>` : "";

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:24px;background:#F2EEE6;font-family:Arial,sans-serif;color:#0A0E14;">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
  <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#FFFFFF;border:1px solid #E6DFD1;border-radius:14px;">
    <tr><td style="padding:26px 26px 6px;">
      <div style="font-size:11px;font-weight:bold;letter-spacing:.16em;text-transform:uppercase;color:#7A5C1E;">${esc(doorLabel)} &middot; new submission</div>
      <h1 style="font-family:Georgia,serif;font-size:23px;font-weight:normal;margin:8px 0 4px;">${esc(toolName)}</h1>
      ${d.headline ? `<p style="font-size:16px;margin:4px 0 0;"><b>${esc(d.headline)}</b></p>` : ""}
    </td></tr>
    ${section("Contact them", table(contact, { raw: true }))}
    ${section("Result", table(results))}
    ${section("Scores", table(scores, { num: true }))}
    ${section("Their answers", table(answers))}
    ${d.reportUrl ? `<tr><td style="padding:18px 26px 6px;"><a href="${esc(d.reportUrl)}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#0A0E14;color:#C8A24E;font-weight:bold;font-size:13px;letter-spacing:.06em;text-decoration:none;">OPEN THEIR REPORT</a></td></tr>` : ""}
    <tr><td style="padding:14px 26px 24px;font-size:12px;color:#8C8476;">Reply to this email to write to them directly. Submitted ${esc(new Date(d.at || Date.now()).toLocaleString("en-US", { timeZone: "America/New_York", dateStyle: "medium", timeStyle: "short" }))} ET.</td></tr>
  </table></td></tr></table>
</body></html>`;
  return { subject, html };
}

async function sendLeadAlert(details) {
  if (!process.env.RESEND_API_KEY) return { skipped: true };
  try {
    const { Resend } = require("resend");
    const { subject, html } = buildLeadAlert(details);
    await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: "Kriczky Virtus <growth@kriczkyvirtus.com>",
      to: TO,
      ...(details.email ? { replyTo: details.email } : {}),
      subject,
      html,
    });
    console.log(`[LeadAlert] Sent: ${details.tool} for ${details.email}`);
    return { sent: true };
  } catch (err) {
    console.error("[LeadAlert] Failed:", err.message);
    return { failed: true };
  }
}

/* ── Started but not finished ──────────────────────────────────────────────────
   When someone gives their contact details at the start of a scorecard, Resend is asked
   to send Edward a "started, didn't finish" alert 30 minutes later. If they finish first,
   the scheduled email is cancelled. The Resend email id is kept in Vercel Blob under a
   hash of tool + email (no personal details in the file). */
const crypto = require("crypto");
const UNFINISHED_MINUTES = 30;
const pendingKey = (tool, email) => `pending-alerts/${crypto.createHash("sha256")
  .update(`${tool}|${String(email).trim().toLowerCase()}`).digest("hex").slice(0, 32)}.json`;

function buildUnfinishedAlert(d) {
  const toolName = TOOL_NAMES[d.tool] || humanize(d.tool || "Website tool");
  const who = [d.name, d.company ? `(${d.company})` : ""].filter(Boolean).join(" ");
  const subject = `Started, not finished: ${toolName}${d.door === "workshop" ? " (workshop)" : ""} - ${who || d.email}`;
  const base = buildLeadAlert({ ...d, results: [["Status", `Gave their details ${UNFINISHED_MINUTES} minutes ago and hasn't finished yet`]], scores: {}, answers: {}, reportUrl: null });
  const html = base.html
    .replace("new submission", "started, not finished")
    .replace(`<h1 style="font-family:Georgia,serif;font-size:23px;font-weight:normal;margin:8px 0 4px;">${esc(toolName)}</h1>`,
      `<h1 style="font-family:Georgia,serif;font-size:23px;font-weight:normal;margin:8px 0 4px;">${esc(toolName)}</h1><p style="font-size:14px;color:#B4403F;margin:4px 0 0;"><b>They started ${UNFINISHED_MINUTES} minutes ago and haven&rsquo;t submitted it.</b> A quick call or note now often gets them over the line.</p>`);
  return { subject, html };
}

async function cancelUnfinishedAlert({ tool, email }) {
  if (!process.env.RESEND_API_KEY || !email) return { skipped: true };
  try {
    const { get, del } = await import("@vercel/blob");
    const key = pendingKey(tool, email);
    const found = await get(key, { access: "public" }).catch(() => null);
    if (!found || found.statusCode !== 200) return { none: true };
    const { id } = JSON.parse(await new Response(found.stream).text());
    const { Resend } = require("resend");
    await new Resend(process.env.RESEND_API_KEY).emails.cancel(id).catch(e => console.log("[LeadAlert] Cancel skipped:", e.message));
    await del(key).catch(() => {});
    return { cancelled: true };
  } catch (err) {
    console.error("[LeadAlert] Cancel failed:", err.message);
    return { failed: true };
  }
}

async function scheduleUnfinishedAlert(details) {
  if (!process.env.RESEND_API_KEY || !details.email) return { skipped: true };
  try {
    await cancelUnfinishedAlert(details);            /* started again: replace the earlier one */
    const { Resend } = require("resend");
    const { subject, html } = buildUnfinishedAlert(details);
    const at = new Date(Date.now() + UNFINISHED_MINUTES * 60 * 1000).toISOString();
    const sent = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: "Kriczky Virtus <growth@kriczkyvirtus.com>", to: TO, replyTo: details.email, subject, html, scheduledAt: at,
    });
    const id = sent && sent.data && sent.data.id;
    if (!id) throw new Error((sent && sent.error && sent.error.message) || "no email id");
    const { put } = await import("@vercel/blob");
    await put(pendingKey(details.tool, details.email), JSON.stringify({ id, at }), {
      access: "public", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true,
    });
    console.log(`[LeadAlert] Unfinished alert scheduled for ${at}: ${details.tool}`);
    return { scheduled: true, id };
  } catch (err) {
    console.error("[LeadAlert] Schedule failed:", err.message);
    return { failed: true };
  }
}

module.exports = { sendLeadAlert, buildLeadAlert, buildUnfinishedAlert, scheduleUnfinishedAlert, cancelUnfinishedAlert, pendingKey, TOOL_NAMES };
