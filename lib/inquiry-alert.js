// lib/inquiry-alert.js
// Emails Edward the answers from the request forms on the site (today: the
// speaking request at /speaking-request and the podcast request at /podcast-request).
// Sent through Resend from growth@kriczkyvirtus.com, with Reply-To set to the
// person who filled it in, so answering the email answers them.
// No RESEND_API_KEY (tests, local runs) → nothing is sent.

const TO = "ekriczky@kriczkyvirtus.com";

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/* Each form: its label in the email, and its fields in the order they're shown. */
const WORKSHOP_INTEREST = (label) => ({
  label,
  required: ["name", "email", "phone", "organization"],
  fields: [
    ["name", "Name"], ["email", "Email"], ["phone", "Phone"], ["organization", "Company"], ["role", "Their role"],
    ["revenue", "Annual revenue"], ["teamSize", "Team size"], ["details", "What they want help with"], ["heard", "How they heard"],
  ],
});

const FORMS = {
  "sales-workshop": WORKSHOP_INTEREST("Sales Workshop interest"),
  "tax-workshop": WORKSHOP_INTEREST("Tax Workshop interest"),
  speaking: {
    label: "Speaking request",
    required: ["name", "email", "organization", "eventName"],
    fields: [
      ["name", "Name"], ["email", "Email"], ["phone", "Phone"], ["organization", "Organization"], ["role", "Their role"],
      ["eventName", "Event"], ["eventDate", "Date"], ["location", "Location"], ["format", "Format"],
      ["audience", "Audience"], ["audienceSize", "Audience size"], ["topic", "Topic"], ["budget", "Speaker budget"],
      ["details", "Details"], ["heard", "How they heard"],
    ],
  },
  podcast: {
    label: "Podcast request",
    required: ["name", "email", "phone", "podcastName", "podcastUrl", "role", "audience", "audienceSize", "format", "recordingDate", "topic", "heard"],
    consents: [["consentPresence", "Media presence and use of footage"], ["consentFootage", "Shares raw footage afterwards"], ["consentApproval", "Edward approves all content with his name or likeness"]],
    fields: [
      ["name", "Name"], ["email", "Email"], ["phone", "Phone"], ["podcastName", "Podcast"], ["podcastUrl", "Link"], ["role", "Their role"],
      ["audience", "Listeners"], ["audienceSize", "Downloads per episode"], ["format", "Format"], ["recordingDate", "Recording date"],
      ["topic", "Topic"], ["details", "Details"], ["heard", "How they heard"],
    ],
  },
};

const clean = (v) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, 300);
const cleanLong = (v) => String(v ?? "").trim().slice(0, 4000);

/* Checks a submission; returns { ok, form, data } or { ok: false, error }. */
function validateInquiry(body) {
  const form = FORMS[body && body.kind];
  if (!form) return { ok: false, error: "Unknown form" };
  const data = {};
  for (const [key] of form.fields) data[key] = key === "details" ? cleanLong(body[key]) : clean(body[key]);
  for (const key of form.required) if (!data[key]) return { ok: false, error: `Missing ${key}` };
  for (const [key] of form.consents || []) {
    if (body[key] !== "yes") return { ok: false, error: "Please agree to each media term" };
    data[key] = "yes";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return { ok: false, error: "Invalid email" };
  return { ok: true, form, data };
}

function buildInquiryEmail(form, d) {
  const org = d.organization || d.podcastName, when = d.eventDate || d.recordingDate;
  const subject = `${form.label}: ${d.name}${org ? ` (${org})` : ""}${when ? ` - ${when}` : ""}`;
  const rows = [...form.fields, ...(form.consents || []).map(([k, l]) => [k, `Agreed: ${l}`])]
    .filter(([k]) => d[k])
    .map(([k, label]) => {
      const v = k === "email" ? `<a href="mailto:${esc(d.email)}">${esc(d.email)}</a>` : esc(d[k]).replace(/\n/g, "<br>");
      return `<tr><td style="padding:7px 0;border-top:1px solid #EFE9DD;font-size:12px;color:#6B6459;width:150px;vertical-align:top;">${label}</td><td style="padding:7px 0;border-top:1px solid #EFE9DD;font-size:14px;">${v}</td></tr>`;
    }).join("");
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:24px;background:#F2EEE6;font-family:Arial,sans-serif;color:#0A0E14;">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
  <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#FFFFFF;border:1px solid #E6DFD1;border-radius:14px;">
    <tr><td style="padding:26px 26px 8px;">
      <div style="font-size:11px;font-weight:bold;letter-spacing:.16em;text-transform:uppercase;color:#7A5C1E;">kriczkyvirtus.com</div>
      <h1 style="font-family:Georgia,serif;font-size:22px;font-weight:normal;margin:8px 0 6px;">New ${esc(form.label.toLowerCase())}</h1>
      <p style="font-size:13px;color:#6B6459;margin:0 0 14px;">Reply to this email to answer ${esc(d.name)} directly.</p>
    </td></tr>
    <tr><td style="padding:0 26px 24px;"><table width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>
  </table></td></tr></table>
</body></html>`;
  return { subject, html };
}

async function sendInquiry(form, data) {
  if (!process.env.RESEND_API_KEY) return { skipped: true };
  const { Resend } = require("resend");
  const { subject, html } = buildInquiryEmail(form, data);
  const r = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: "Kriczky Virtus <growth@kriczkyvirtus.com>", to: TO, replyTo: data.email, subject, html,
  });
  if (r && r.error) throw new Error(r.error.message || "Resend error");
  return { sent: true };
}

module.exports = { FORMS, validateInquiry, buildInquiryEmail, sendInquiry };
