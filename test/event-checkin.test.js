const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { TERMS_VERSION, HEADERS, CONSENT, BCC, validateCheckIn, eventLabel, eventInfo, rowFor, confirmationId, buildReceipt } = require("../lib/event-checkin");
const { buildPdf, wrap, plain } = require("../lib/receipt-pdf");
const LEGAL = require("../lib/event-terms.json");

const good = {
  eventId: "2026q4", firstName: "Dana", lastName: "Lee", email: "Dana@Example.org", phone: "610-555-0100",
  business: "Lee HVAC", signature: "Dana Lee", agreed: true, termsVersion: TERMS_VERSION,
};
const meta = { now: new Date("2026-12-11T17:05:00Z"), ip: "1.2.3.4", userAgent: "Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15", id: "KV-7F3A-92C1" };

test("the legal file has the consent, the versions and the event terms", () => {
  assert.match(LEGAL.consent, /\{terms\}/);
  assert.match(LEGAL.consent, /\{privacy\}/);
  assert.match(CONSENT, /agree to the Kriczky Virtus Terms and Conditions and Privacy Policy/);
  assert.ok(LEGAL.termsEffective && LEGAL.privacyEffective);
  assert.match(LEGAL.items[0].body[0], /Kriczky Virtus, LLC/);
  assert.match(LEGAL.items[0].body[0], /Simmons Media LLC/);
});

test("the page reads the same legal file the server does", () => {
  const src = fs.readFileSync(path.join(__dirname, "../artifacts/kriczky-virtus/src/legal/eventTerms.jsx"), "utf8");
  assert.match(src, /lib\/event-terms\.json/);
});

test("a complete check-in passes and is tidied", () => {
  const v = validateCheckIn(good);
  assert.equal(v.ok, true);
  assert.equal(v.data.email, "dana@example.org");
  assert.equal(v.data.event, "Reinvest or Harvest Workshop - Friday, December 11, 2026");
  assert.equal(v.data.eventName, "Reinvest or Harvest Workshop");
});

test("the box must be ticked, on the current version", () => {
  assert.equal(validateCheckIn({ ...good, agreed: false }).ok, false);
  assert.equal(validateCheckIn({ ...good, agreed: "true" }).ok, false);
  assert.equal(validateCheckIn({ ...good, agreed: undefined }).ok, false);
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
  assert.deepEqual(eventInfo("happy-hour-2027-01-14", ""), { name: "Kriczky Virtus In-Person Event", label: "Kriczky Virtus In-Person Event" });
});

test("the sheet row lines up with the headers and carries the confirmation ID", () => {
  const v = validateCheckIn(good);
  const row = rowFor(v.data, meta);
  assert.equal(row.length, HEADERS.length);
  assert.equal(HEADERS[HEADERS.length - 1], "Confirmation ID");   // new columns only ever go on the end
  assert.equal(row[0], "2026-12-11 12:05:00 PM ET");
  assert.equal(row[HEADERS.indexOf("Terms Version")], TERMS_VERSION);
  assert.equal(row[HEADERS.indexOf("Confirmation ID")], "KV-7F3A-92C1");
  assert.match(confirmationId(), /^KV-[0-9A-F]{4}-[0-9A-F]{4}$/);
});

test("the email: subject, short body, BCC Edward, PDF attached", () => {
  const v = validateCheckIn({ ...good, firstName: "Dana <b>" });
  const r = buildReceipt(v.data, meta);
  assert.equal(r.subject, "Check in Confirmation: Reinvest or Harvest Workshop");
  assert.match(r.html, /Dana &lt;b&gt;/);
  assert.ok(r.html.length < 800, "no wall of text");
  assert.equal(BCC, "ekriczky@kriczkyvirtus.com");
  assert.match(r.filename, /^Check-In Confirmation - .* - KV-7F3A-92C1\.pdf$/);
  assert.equal(r.pdf.subarray(0, 8).toString(), "%PDF-1.4");
});

test("the PDF is well formed and holds the signature, time, version and ID", () => {
  const v = validateCheckIn(good);
  const pdf = buildReceipt(v.data, meta).pdf.toString("latin1");
  for (const s of ["/s/ Dana Lee", "2026-12-11 12:05:00 PM ET", "TERMS VERSION", TERMS_VERSION, "KV-7F3A-92C1", "1.2.3.4", "Reinvest or Harvest Workshop"])
    assert.ok(pdf.includes(s), s);
  /* every xref offset points at its object */
  const start = Number(pdf.match(/startxref\n(\d+)/)[1]);
  assert.ok(pdf.slice(start).startsWith("xref"));
  const offs = [...pdf.slice(start).matchAll(/^(\d{10}) 00000 n $/gm)].map(m => Number(m[1]));
  offs.forEach((o, i) => assert.ok(pdf.slice(o).startsWith(`${i + 1} 0 obj`), `obj ${i + 1}`));
});

test("text is made safe for the PDF and wrapped to width", () => {
  assert.equal(plain("Owner’s “plan” — done"), `Owner's "plan" - done`);
  const lines = wrap("a ".repeat(300) + "https://www.kriczkyvirtus.com/" + "x".repeat(200), 10, 300, false);
  assert.ok(lines.length > 3);
  const pdf = buildPdf({ title: "T (1)", rows: [["A", "back\\slash (paren)"]] }).toString("latin1");
  assert.ok(pdf.includes("back\\\\slash \\(paren\\)"));
});

test("the PDF opens in a real reader, when one is installed", (t) => {
  let ok = true;
  try { execFileSync("pdfinfo", ["-v"], { stdio: "ignore" }); } catch { ok = false; }
  if (!ok) return t.skip("pdfinfo not installed");
  const file = path.join(require("os").tmpdir(), `checkin-${process.pid}.pdf`);
  fs.writeFileSync(file, buildReceipt(validateCheckIn(good).data, meta).pdf);
  const info = execFileSync("pdfinfo", [file]).toString();
  assert.match(info, /Pages:\s+1/);
  fs.unlinkSync(file);
});
