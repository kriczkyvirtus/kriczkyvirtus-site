// lib/event-checkin.js
// Check-in for in-person events (/check-in → POST /api/check-in).
//
// At check-in the attendee ticks one box, agreeing to the Terms and Conditions
// (which hold the in-person event terms as section 7) and the Privacy Policy,
// and types their name to sign. Each check-in is kept as a record: one row on
// the "Event Check-Ins" tab of the lead sheet, with a confirmation ID, the
// terms version, the signature, the time, IP and browser. The attendee is
// emailed a one-page PDF confirmation of what they signed (BCC Edward).
//
// The consent words and versions live in lib/event-terms.json, the same file the page reads.

const crypto = require("crypto");
const { WORKSHOP_DATES } = require("./workshop-events");
const LEGAL = require("./event-terms.json");
const { buildPdf } = require("./receipt-pdf");

const TERMS_VERSION = LEGAL.version;
const SITE = "https://www.kriczkyvirtus.com";
const BCC = "ekriczky@kriczkyvirtus.com";
const TAB = "Event Check-Ins";
const HEADERS = ["Timestamp (ET)", "Event ID", "Event", "First Name", "Last Name", "Email", "Phone", "Business",
  "Signature", "Terms Accepted", "Terms Version", "IP", "User Agent", "Confirmation ID"];

const EVENT_ID = /^[a-z0-9][a-z0-9-]{1,59}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clean = (v, max = 120) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

/* The consent sentence as signed, with the two documents named in plain words. */
const CONSENT = LEGAL.consent.replace("{terms}", "Terms and Conditions").replace("{privacy}", "Privacy Policy");

/* "2026q4" → { name: "Reinvest or Harvest Workshop", label: "Reinvest or Harvest Workshop - Friday, December 11, 2026" };
   anything else uses the name on the link (?name=...), or a plain label. */
function eventInfo(id, name) {
  const date = WORKSHOP_DATES[id];
  if (date) {
    const d = new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
    return { name: "Reinvest or Harvest Workshop", label: `Reinvest or Harvest Workshop - ${d}` };
  }
  const n = clean(name, 100) || "Kriczky Virtus In-Person Event";
  return { name: n, label: n };
}
const eventLabel = (id, name) => eventInfo(id, name).label;

function validateCheckIn(body = {}) {
  const d = {
    eventId: clean(body.eventId, 60).toLowerCase(),
    firstName: clean(body.firstName, 60),
    lastName: clean(body.lastName, 60),
    email: clean(body.email, 120).toLowerCase(),
    phone: clean(body.phone, 30),
    business: clean(body.business, 120),
    signature: clean(body.signature, 120),
  };
  if (!EVENT_ID.test(d.eventId)) return { ok: false, error: "This check-in link is missing its event. Please ask the front desk for help." };
  if (!d.firstName || !d.lastName) return { ok: false, error: "Please enter your first and last name." };
  if (!EMAIL.test(d.email)) return { ok: false, error: "Please enter a valid email." };
  if (!d.business) return { ok: false, error: "Please enter your business name." };
  if (d.signature.length < 3) return { ok: false, error: "Please type your full name to sign." };
  if (body.agreed !== true) return { ok: false, error: "Please tick the box to agree to the Terms and Conditions and Privacy Policy." };
  if (body.termsVersion !== TERMS_VERSION) return { ok: false, error: "This page is out of date. Please refresh and try again." };
  const ev = eventInfo(d.eventId, body.eventName);
  d.event = ev.label;
  d.eventName = ev.name;
  return { ok: true, data: d };
}

function etTimestamp(now = new Date()) {
  const p = {};
  for (const { type, value } of new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true }).formatToParts(now)) p[type] = value;
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second} ${p.dayPeriod} ET`;
}

/* Short, unambiguous ID shared by the sheet row and the PDF: KV-7F3A-92C1 */
const confirmationId = () => {
  const h = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `KV-${h.slice(0, 4)}-${h.slice(4)}`;
};

let sheets = null, headersReady = false;
function getSheets() {
  if (sheets) return sheets;
  const { google } = require("googleapis");
  const auth = new google.auth.GoogleAuth({ credentials: JSON.parse(process.env.GOOGLE_SHEETS_CREDENTIALS), scopes: ["https://www.googleapis.com/auth/spreadsheets"] });
  sheets = google.sheets({ version: "v4", auth });
  return sheets;
}

/* The tab is created on first use, with its header row. A tab made by an earlier version
   gets any new columns added to the end of its header row (existing data never moves). */
async function ensureTab(api, spreadsheetId) {
  if (headersReady) return;
  const book = await api.spreadsheets.get({ spreadsheetId, fields: "sheets.properties.title" });
  if (!book.data.sheets?.some(s => s.properties?.title === TAB)) {
    await api.spreadsheets.batchUpdate({ spreadsheetId, requestBody: { requests: [{ addSheet: { properties: { title: TAB } } }] } });
    await api.spreadsheets.values.update({ spreadsheetId, range: `'${TAB}'!A1`, valueInputOption: "RAW", requestBody: { values: [HEADERS] } });
  } else {
    const top = await api.spreadsheets.values.get({ spreadsheetId, range: `'${TAB}'!1:1` });
    if ((top.data.values?.[0]?.length || 0) < HEADERS.length) {
      await api.spreadsheets.values.update({ spreadsheetId, range: `'${TAB}'!A1`, valueInputOption: "RAW", requestBody: { values: [HEADERS] } });
    }
  }
  headersReady = true;
}

function rowFor(d, meta) {
  return [etTimestamp(meta.now), d.eventId, d.event, d.firstName, d.lastName, d.email, d.phone, d.business,
    d.signature, "Terms and Conditions; Privacy Policy", TERMS_VERSION, clean(meta.ip, 60), clean(meta.userAgent, 300), meta.id || ""];
}

async function recordCheckIn(d, meta = {}) {
  const api = getSheets();
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  await ensureTab(api, spreadsheetId);
  await api.spreadsheets.values.append({
    spreadsheetId, range: `'${TAB}'!A:N`, valueInputOption: "RAW", insertDataOption: "INSERT_ROWS",
    requestBody: { values: [rowFor(d, meta)] },
  });
}

/* The signed confirmation, as a one-page PDF. */
function buildReceiptPdf(d, meta) {
  return buildPdf({
    kicker: "KRICZKY VIRTUS",
    title: "Check-In Confirmation",
    subtitle: `${d.event}. Your signed agreement to the Kriczky Virtus Terms and Conditions and Privacy Policy.`,
    rows: [
      ["Confirmation ID", meta.id],
      ["Event", d.event],
      ["Attendee", `${d.firstName} ${d.lastName}`],
      ["Business", d.business],
      ["Email", d.email],
      ["Phone", d.phone || "Not given"],
      ["Agreement", CONSENT],
      ["Terms and Conditions", `${SITE}/terms (effective ${LEGAL.termsEffective})`],
      ["Privacy Policy", `${SITE}/privacy (effective ${LEGAL.privacyEffective})`],
      ["Terms version", TERMS_VERSION],
      ["Signature", `/s/ ${d.signature}  (typed electronic signature)`],
      ["Signed", `${etTimestamp(meta.now)}  (${meta.now.toISOString()})`],
      ["IP address", meta.ip || "Not recorded"],
      ["Device", meta.userAgent || "Not recorded"],
    ],
    footer: "This is your record of the electronic signature you gave when you checked in. Keep it for your records. Questions: ekriczky@kriczkyvirtus.com. Kriczky Virtus, LLC, West Chester, Pennsylvania.",
  });
}

const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* The email: short, plain, with the PDF attached. */
function buildReceipt(d, meta) {
  const subject = `Check in Confirmation: ${d.eventName}`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#3E4652;max-width:560px">
<p>Hi ${esc(d.firstName)},</p>
<p>You're checked in to the ${esc(d.event)}.</p>
<p>Attached is your signed confirmation of the Kriczky Virtus Terms and Conditions and Privacy Policy, for your records. Confirmation ID: ${esc(meta.id)}.</p>
<p>Kriczky Virtus, LLC</p></div>`;
  const text = `Hi ${d.firstName},\n\nYou're checked in to the ${d.event}.\n\nAttached is your signed confirmation of the Kriczky Virtus Terms and Conditions and Privacy Policy, for your records. Confirmation ID: ${meta.id}.\n\nKriczky Virtus, LLC`;
  const filename = `Check-In Confirmation - ${d.firstName} ${d.lastName} - ${meta.id}.pdf`.replace(/[^\w .()-]/g, "");
  return { subject, html, text, filename, pdf: buildReceiptPdf(d, meta) };
}

async function sendReceipt(d, meta) {
  if (!process.env.RESEND_API_KEY) return;
  const { Resend } = require("resend");
  const r = buildReceipt(d, meta);
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: "Kriczky Virtus <growth@kriczkyvirtus.com>", to: d.email, bcc: BCC, replyTo: "ekriczky@kriczkyvirtus.com",
    subject: r.subject, html: r.html, text: r.text,
    attachments: [{ filename: r.filename, content: r.pdf }],
  });
  if (error) throw new Error(error.message || "Resend error");
}

module.exports = { TERMS_VERSION, HEADERS, CONSENT, BCC, validateCheckIn, eventLabel, eventInfo, rowFor, confirmationId,
  buildReceipt, buildReceiptPdf, recordCheckIn, sendReceipt, etTimestamp };
