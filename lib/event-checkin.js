// lib/event-checkin.js
// Check-in for in-person events (/check-in → POST /api/check-in).
//
// Each check-in is a signed acceptance of the event terms, so it is kept as a
// record: one row per check-in on the "Event Check-Ins" tab of the lead sheet,
// with the terms version, the items accepted, the typed signature, the time,
// IP and browser. The attendee is emailed a copy of what they agreed to.
//
// The terms themselves live in lib/event-terms.json, the same file the page reads.

const { WORKSHOP_DATES } = require("./workshop-events");
const EVENT_TERMS = require("./event-terms.json");

const TERMS_VERSION = EVENT_TERMS.version;
const TERM_IDS = EVENT_TERMS.items.map(t => t.id);
const TAB = "Event Check-Ins";
const HEADERS = ["Timestamp (ET)", "Event ID", "Event", "First Name", "Last Name", "Email", "Phone", "Business",
  "Signature", "Terms Accepted", "Terms Version", "IP", "User Agent"];

const EVENT_ID = /^[a-z0-9][a-z0-9-]{1,59}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clean = (v, max = 120) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

/* "2026q4" → "Reinvest or Harvest Workshop - Friday, December 11, 2026"; anything else uses
   the name on the link (?name=...), or a plain label. */
function eventLabel(id, name) {
  const date = WORKSHOP_DATES[id];
  if (date) {
    const d = new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
    return `Reinvest or Harvest Workshop - ${d}`;
  }
  return clean(name, 100) || "Kriczky Virtus in-person event";
}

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
  const accepted = Array.isArray(body.accepted) ? body.accepted.map(String) : [];
  const missing = TERM_IDS.filter(id => !accepted.includes(id));
  if (missing.length) return { ok: false, error: "Please accept every item to check in." };
  if (body.termsVersion !== TERMS_VERSION) return { ok: false, error: "This page is out of date. Please refresh and try again." };
  d.event = eventLabel(d.eventId, body.eventName);
  return { ok: true, data: d };
}

function etTimestamp(now = new Date()) {
  const p = {};
  for (const { type, value } of new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true }).formatToParts(now)) p[type] = value;
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second} ${p.dayPeriod} ET`;
}

let sheets = null, headersReady = false;
function getSheets() {
  if (sheets) return sheets;
  const { google } = require("googleapis");
  const auth = new google.auth.GoogleAuth({ credentials: JSON.parse(process.env.GOOGLE_SHEETS_CREDENTIALS), scopes: ["https://www.googleapis.com/auth/spreadsheets"] });
  sheets = google.sheets({ version: "v4", auth });
  return sheets;
}

/* The tab is created on first use, with its header row. */
async function ensureTab(api, spreadsheetId) {
  if (headersReady) return;
  const book = await api.spreadsheets.get({ spreadsheetId, fields: "sheets.properties.title" });
  if (!book.data.sheets?.some(s => s.properties?.title === TAB)) {
    await api.spreadsheets.batchUpdate({ spreadsheetId, requestBody: { requests: [{ addSheet: { properties: { title: TAB } } }] } });
    await api.spreadsheets.values.update({ spreadsheetId, range: `'${TAB}'!A1`, valueInputOption: "RAW", requestBody: { values: [HEADERS] } });
  }
  headersReady = true;
}

function rowFor(d, meta) {
  return [etTimestamp(meta.now), d.eventId, d.event, d.firstName, d.lastName, d.email, d.phone, d.business,
    d.signature, TERM_IDS.join(", "), TERMS_VERSION, clean(meta.ip, 60), clean(meta.userAgent, 300)];
}

async function recordCheckIn(d, meta = {}) {
  const api = getSheets();
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  await ensureTab(api, spreadsheetId);
  await api.spreadsheets.values.append({
    spreadsheetId, range: `'${TAB}'!A:M`, valueInputOption: "RAW", insertDataOption: "INSERT_ROWS",
    requestBody: { values: [rowFor(d, meta)] },
  });
}

const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* The attendee's copy: the event, the time, their signature and every term, word for word. */
function buildReceipt(d, when, terms = EVENT_TERMS.items) {
  const items = terms.map((t, i) => `<p style="margin:14px 0 4px;font-weight:700;color:#0A0E14">${i + 1}. ${esc(t.title)}</p>` +
    t.body.map(b => `<p style="margin:0 0 8px">${esc(b)}</p>`).join("")).join("");
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6;color:#3E4652;max-width:620px">
<p>Hi ${esc(d.firstName)},</p>
<p>You're checked in to <b>${esc(d.event)}</b>. Here is a copy of the event terms you accepted, for your records.</p>
<p style="margin:0">Signed: <b>${esc(d.signature)}</b><br>Time: ${esc(when)}<br>Terms version: ${TERMS_VERSION}</p>
${items}
<p style="margin-top:18px">Questions? Reply to this email.</p>
<p>Kriczky Virtus, LLC</p></div>`;
  return { subject: `You're checked in: ${d.event}`, html };
}

async function sendReceipt(d, when) {
  if (!process.env.RESEND_API_KEY) return;
  const { Resend } = require("resend");
  const { subject, html } = buildReceipt(d, when);
  await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: "Kriczky Virtus <growth@kriczkyvirtus.com>", to: d.email, replyTo: "ekriczky@kriczkyvirtus.com", subject, html,
  });
}

module.exports = { TERMS_VERSION, TERM_IDS, HEADERS, validateCheckIn, eventLabel, rowFor, buildReceipt, recordCheckIn, sendReceipt, etTimestamp };
