const test = require("node:test");
const assert = require("node:assert");
const handler = require("../api/workshop-seats");
const counter = require("../lib/roundtable-seats");
const sheets = require("../lib/sheets");

const env = (t, vars) => { const old = {}; for (const k in vars) { old[k] = process.env[k]; process.env[k] = vars[k]; }
  t.after(() => { for (const k in old) { if (old[k] === undefined) delete process.env[k]; else process.env[k] = old[k]; } }); };
const people = (n, from = 1) => Array.from({ length: n }, (_, i) => ({ id: String(from + i), email: `owner${from + i}@example.com` }));

/* A pretend ActiveCampaign ({ tag: [contacts] }) and Google Sheet (rows, or null when the tab is missing). */
function world(t, { tags = {}, rows = [], acDown = false, sheetDown = false }) {
  env(t, { ACTIVECAMPAIGN_URL: "https://ac.test", ACTIVECAMPAIGN_KEY: "k", GOOGLE_SHEETS_CREDENTIALS: "{}", GOOGLE_SHEETS_SPREADSHEET_ID: "s" });
  counter._resetCache();
  t.mock.method(console, "error", () => {});
  const names = Object.keys(tags), calls = [], created = [];
  t.mock.method(global, "fetch", async (url) => {
    const u = new URL(url); calls.push(u.pathname + u.search);
    if (acDown) return { ok: false, status: 500 };
    if (u.pathname.endsWith("/tags")) return { ok: true, json: async () => ({ tags: names.map((tag, i) => ({ id: String(i), tag })) }) };
    const all = tags[names[Number(u.searchParams.get("tagid"))]], at = Number(u.searchParams.get("offset"));
    return { ok: true, json: async () => ({ contacts: all.slice(at, at + 100), meta: { total: String(all.length) } }) };
  });
  t.mock.method(sheets, "getSheets", () => ({ spreadsheets: {
    get: async () => { if (sheetDown) throw new Error("sheet down"); return { data: { sheets: rows ? [{ properties: { title: "Roundtable Seats" } }] : [] } }; },
    batchUpdate: async (r) => { created.push(r.requestBody.requests[0].addSheet.properties.title); },
    values: { get: async () => ({ data: { values: rows || [] } }), update: async (r) => { created.push(r.requestBody.values[0]); } },
  } }));
  return { calls, created };
}
async function ask(roundtable = "") {
  const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } };
  await handler({ method: "GET", query: { roundtable } }, res);
  return res;
}
const JAN = "2027-01-21-1600", PAID = "Roundtable: Paid 2027-01-21";

test("the interest list stays private under 5 owners and shows from 5", async (t) => {
  world(t, { tags: { "Roundtable: First Access": people(4) } });
  assert.deepEqual((await ask()).body, { waiting: null, seats: null });
  t.mock.restoreAll();
  world(t, { tags: { "Roundtable: First Access": people(5) } });
  assert.deepEqual((await ask()).body, { waiting: 5, seats: null });
});

test("ticket holders and our own test sign-ups aren't counted as waiting", async (t) => {
  world(t, { tags: { "Roundtable: First Access": [...people(7), { id: "90", email: "EKriczky@kriczkyvirtus.com" }], "Roundtable: Ticket Paid": people(1) } });
  assert.equal((await ask()).body.waiting, 6);
});

test("a long list is counted past the first page", async (t) => {
  world(t, { tags: { "Roundtable: First Access": people(230) } });
  assert.equal((await ask()).body.waiting, 230);
});

test("seats: open above 3, a countdown from 3, then full", async (t) => {
  for (const [paid, seats] of [[0, "open"], [2, "open"], [3, 3], [5, 1], [6, 0], [8, 0]]) {
    world(t, { rows: [["1/21/2027", "6"]], tags: { [PAID]: people(paid), "Roundtable: First Access": people(9, 50) } });
    const { body } = await ask(JAN);
    assert.equal(body.seats, seats, `${paid} paid`);
    assert.equal(body.waiting, seats === 0 ? 9 : null);
    t.mock.restoreAll();
  }
});

test("no number for a date that isn't in the sheet, or has no usable count", async (t) => {
  for (const rows of [[], [["2027-02-18", "6"]], [["2027-01-21", "six"]], [["2027-01-21"]], [["soon", "6"]]]) {
    world(t, { rows, tags: {} });
    assert.equal((await ask(JAN)).body.seats, null);
    t.mock.restoreAll();
  }
});

test("dates are read however the sheet shows them", () => {
  for (const d of ["2027-01-21", "1/21/2027", "01/21/2027", "January 21, 2027", "Jan 21, 2027"]) assert.equal(counter.isoDate(d), "2027-01-21");
  for (const d of ["", "TBA", undefined]) assert.equal(counter.isoDate(d), null);
});

test("the sheet tab is created with its headers when it's missing", async (t) => {
  const { created } = world(t, { rows: null, tags: {} });
  await ask();
  assert.ok(created.includes("Roundtable Seats"));
  assert.ok(created.some((c) => Array.isArray(c) && c[0] === "Date"));
});

test("when something is down the page gets no number, and the answer isn't cached", async (t) => {
  world(t, { acDown: true, rows: [["2027-01-21", "6"]] });
  const res = await ask(JAN);
  assert.equal(res.code, 200);
  assert.deepEqual(res.body, { waiting: null, seats: null });
  assert.equal(res.headers["Cache-Control"], "no-store");
  t.mock.restoreAll();
  world(t, { sheetDown: true, tags: { "Roundtable: First Access": people(6) } });
  assert.deepEqual((await ask()).body, { waiting: 6, seats: null });
});

test("repeat visits reuse the last count, and a made-up roundtable is refused", async (t) => {
  const { calls } = world(t, { tags: { "Roundtable: First Access": people(6) } });
  await ask(); const n = calls.length; await ask();
  assert.equal(calls.length, n);
  assert.equal((await ask("soon")).code, 400);
});
