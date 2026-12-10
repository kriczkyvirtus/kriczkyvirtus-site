const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { TERMS_VERSION, TERM_IDS, HEADERS, validateCheckIn, eventLabel, rowFor, buildReceipt } = require("../lib/event-checkin");
const TERMS = require("../lib/event-terms.json");

const good = {
  eventId: "2026q4", firstName: "Dana", lastName: "Lee", email: "Dana@Example.org", phone: "610-555-0100",
  business: "Lee HVAC", signature: "Dana Lee", accepted: [...TERM_IDS], termsVersion: TERMS_VERSION,
};

test("the terms file has the items the check-in needs, with titles and words", () => {
  assert.deepEqual(TERM_IDS, ["media", "education", "results", "confidentiality", "ip", "conduct", "agreement"]);
  for (const t of TERMS.items) { assert.ok(t.title); assert.ok(t.body.length && t.body.every(b => b.length > 40)); }
  assert.match(TERMS.items[0].body[0], /Kriczky Virtus, LLC/);
  assert.match(TERMS.items[0].body[0], /Simmons Media LLC/);
});

test("the page reads the same terms file the server does", () => {
  const src = fs.readFileSync(path.join(__dirname, "../artifacts/kriczky-virtus/src/legal/eventTerms.jsx"), "utf8");
  assert.match(src, /lib\/event-terms\.json/);
});

test("a complete check-in passes and is tidied", () => {
  const v = validateCheckIn(good);
  assert.equal(v.ok, true);
  assert.equal(v.data.email, "dana@example.org");
  assert.equal(v.data.event, "Reinvest or Harvest Workshop - Friday, December 11, 2026");
});

test("every term must be accepted, on the current version", () => {
  assert.equal(validateCheckIn({ ...good, accepted: TERM_IDS.slice(1) }).ok, false);
  assert.equal(validateCheckIn({ ...good, accepted: undefined }).ok, false);
  assert.equal(validateCheckIn({ ...good, termsVersion: "2020-01-01" }).ok, false);
});

test("name, email, business, signature and event are required", () => {
  for (const k of ["firstName", "lastName", "business", "signature", "eventId"]) assert.equal(validateCheckIn({ ...good, [k]: "" }).ok, false, k);
  assert.equal(validateCheckIn({ ...good, email: "nope" }).ok, false);
  assert.equal(validateCheckIn({ ...good, eventId: "../x" }).ok, false);
  assert.equal(validateCheckIn({ ...good, phone: "" }).ok, true);
});

test("other events take the name on the link", () => {
  assert.equal(eventLabel("happy-hour-2027-01-14", "Owner Happy Hour - Jan 14"), "Owner Happy Hour - Jan 14");
  assert.equal(eventLabel("happy-hour-2027-01-14", ""), "Kriczky Virtus in-person event");
});

test("the sheet row lines up with the headers and records the version", () => {
  const v = validateCheckIn(good);
  const row = rowFor(v.data, { now: new Date("2026-12-11T17:05:00Z"), ip: "1.2.3.4", userAgent: "iPad" });
  assert.equal(row.length, HEADERS.length);
  assert.equal(row[0], "2026-12-11 12:05:00 PM ET");
  assert.equal(row[HEADERS.indexOf("Terms Version")], TERMS_VERSION);
  assert.equal(row[HEADERS.indexOf("Signature")], "Dana Lee");
});

test("the emailed copy carries every term word for word, escaped", () => {
  const v = validateCheckIn({ ...good, signature: "Dana <b>Lee</b>" });
  const { subject, html } = buildReceipt(v.data, "2026-12-11 12:05:00 PM ET");
  assert.match(subject, /^You're checked in: Reinvest or Harvest Workshop/);
  assert.match(html, /Dana &lt;b&gt;Lee&lt;\/b&gt;/);
  for (const t of TERMS.items) assert.ok(html.includes(t.title.replace(/'/g, "&#39;")), t.id);
});
