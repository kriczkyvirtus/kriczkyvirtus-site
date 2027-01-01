// lib/roundtable-seats.js
// The counter on /roundtable. Served by GET /api/workshop-seats?roundtable=<eventId> (empty when no date is on sale).
//   { waiting: 7, seats: null }   owners on the first-access list; null until SHOW_WAITING is reached
//   { waiting: null, seats: 3 }   non-member seats left; "open" above SHOW_SEATS, 0 when full, null when unknown
// The thresholds are applied here, so the numbers we don't show never leave the server.
//
// waiting = ActiveCampaign contacts tagged "Roundtable: First Access" ($1M+ only, see lib/roundtable.js), leaving out
//           anyone tagged "Roundtable: Ticket Paid" and our own @kriczkyvirtus.com addresses.
// seats   = the "Seats For Non-Members" number for that date in the "Roundtable Seats" sheet tab, minus contacts tagged
//           "Roundtable: Paid <date>". A refunded or moved ticket is handled by changing the number in the sheet by 1.
// Anything that can't be read answers null and the page shows no number.

const SHOW_WAITING = 5;
const SHOW_SEATS = 3;
const TAB = "Roundtable Seats";
const HEADERS = ["Date", "Seats For Non-Members", "Notes"];
const OURS = /@kriczkyvirtus\.com$/i;
const TTL_MS = 2 * 60 * 1000;
let cache = new Map();

/* One load per key every two minutes. A failed load is not kept. */
function cached(key, load) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value;
  const value = load();
  cache.set(key, { at: Date.now(), value });
  value.catch(() => cache.delete(key));
  return value;
}

async function ac(endpoint) {
  const res = await fetch(`${process.env.ACTIVECAMPAIGN_URL}/api/3/${endpoint}`, {
    headers: { "Api-Token": process.env.ACTIVECAMPAIGN_KEY, Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`AC GET ${endpoint} → ${res.status}`);
  return res.json();
}

/* Contacts carrying a tag, whatever their list status. A tag nobody has used yet has none. */
async function tagged(name) {
  const { tags = [] } = await ac(`tags?search=${encodeURIComponent(name)}&limit=100`);
  const tag = tags.find((t) => t.tag === name);
  const people = [];
  while (tag) {
    const page = await ac(`contacts?tagid=${tag.id}&status=-1&limit=100&offset=${people.length}`);
    const rows = page.contacts || [];
    people.push(...rows);
    if (!rows.length || people.length >= Number(page.meta?.total || 0)) break;
  }
  return people;
}

async function countWaiting() {
  const [list, paid] = await Promise.all([tagged("Roundtable: First Access"), tagged("Roundtable: Ticket Paid")]);
  const done = new Set(paid.map((c) => String(c.id)));
  return list.filter((c) => !done.has(String(c.id)) && !OURS.test(String(c.email || "").trim())).length;
}

/* "2027-01-21", "1/21/2027" and "January 21, 2027" all work, however Google Sheets displays the cell. */
function isoDate(cell) {
  const v = String(cell ?? "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
  const d = new Date(`${v} UTC`);
  return v && !Number.isNaN(d.getTime()) ? d.toISOString().slice(0, 10) : null;
}

/* { "2027-01-21": 6 } from the sheet tab. The tab is created, with headers, the first time it's needed. */
async function loadSeats() {
  const { getSheets, ensureSheetWithHeaders } = require("./sheets");
  const sheets = getSheets();
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  const { data } = await sheets.spreadsheets.get({ spreadsheetId, fields: "sheets.properties.title" });
  if (!data.sheets?.some((s) => s.properties?.title === TAB)) {
    await ensureSheetWithHeaders(sheets, spreadsheetId, TAB, HEADERS);
    return {};
  }
  const { data: rows } = await sheets.spreadsheets.values.get({ spreadsheetId, range: `'${TAB}'!A2:B` });
  const seats = {};
  for (const [date, count] of rows.values || []) {
    const day = isoDate(date);
    if (day && /^\d+$/.test(String(count ?? "").trim())) seats[day] = Number(count);
  }
  return seats;
}

async function seatsLeft(eventId) {
  const day = eventId.slice(0, 10);
  const total = (await cached("sheet", loadSeats))[day];
  if (total === undefined) return null;
  const paid = await cached(`paid ${day}`, async () => (await tagged(`Roundtable: Paid ${day}`)).length);
  return Math.max(0, total - paid);
}

async function handler(req, res) {
  const eventId = String(req.query?.roundtable || "");
  if (eventId && !require("./roundtable").EVENT_ID.test(eventId)) return res.status(400).json({ error: "Unknown roundtable" });
  let failed = false;
  const attempt = async (what, load) => {
    try { return await load(); } catch (err) { failed = true; console.error(`[Roundtable seats] ${what} failed:`, err.message); return null; }
  };
  /* The sheet is read even with no date on sale, so its tab is there to fill in before the first one. */
  const left = await attempt("Seats", () => (eventId ? seatsLeft(eventId) : cached("sheet", loadSeats).then(() => null)));
  const waiting = eventId && left !== 0 ? null : await attempt("Interest list", () => cached("waiting", countWaiting));
  res.setHeader?.("Cache-Control", failed ? "no-store" : "public, s-maxage=120, stale-while-revalidate=60");
  return res.status(200).json({
    waiting: waiting !== null && waiting >= SHOW_WAITING ? waiting : null,
    seats: left === null ? null : left > SHOW_SEATS ? "open" : left,
  });
}

module.exports = { handler, isoDate, _resetCache: () => { cache = new Map(); } };
