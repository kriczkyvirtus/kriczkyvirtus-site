const test = require("node:test");
const assert = require("node:assert");
const { createHmac } = require("node:crypto");
const rt = require("../lib/roundtable");
const alerts = require("../lib/member-alert");
const sheets = require("../lib/sheets");
const ac = require("../lib/activecampaign");
const { POST } = require("../api/stripe-webhook");
const handler = require("../api/lead-capture");

const form = { tool: "roundtable-registration", firstName: "Dana", lastName: "Lee", email: "Dana@Example.org", phone: "610-555-0100",
  company: "Lee HVAC", revenue: "$1M – $3M", constraint: "Capacity to Sell", eventId: "2027-01-21-1600" };
const submit = async (body) => {
  const res = { status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } };
  await handler({ method: "POST", headers: {}, body }, res);
  return res;
};
const quiet = (t) => { t.mock.method(console, "error", () => {}); t.mock.method(console, "log", () => {}); };
const env = (t, vars) => { const old = {}; for (const k in vars) { old[k] = process.env[k]; process.env[k] = vars[k]; }
  t.after(() => { for (const k in old) { if (old[k] === undefined) delete process.env[k]; else process.env[k] = old[k]; } }); };

test("the server decides who gets a ticket, whatever the browser says", () => {
  assert.equal(rt.readForm(form).lead.kind, "ticket");
  assert.equal(rt.readForm({ ...form, eventId: null }).lead.kind, "first-access");
  for (const revenue of ["Under $500K", "$500K – $1M"]) assert.equal(rt.readForm({ ...form, revenue, kind: "ticket" }).lead.kind, "under-1m");
  for (const bad of [{ email: "x" }, { phone: "123" }, { company: " " }, { revenue: "lots" }, { constraint: "x" }, { eventId: "soon" }, { eventId: "2027-01" }, { firstName: {} }]) {
    assert.ok(rt.readForm({ ...form, ...bad }).error, JSON.stringify(bad));
  }
});

test("a sign-up is saved to both places and alerts Edward; one failure doesn't block it, two do", async (t) => {
  quiet(t);
  const append = t.mock.method(sheets, "appendLead", async () => {});
  const sync = t.mock.method(rt, "syncLead", async () => {});
  const alert = t.mock.method(rt, "sendSignupAlert", async () => {});
  assert.equal((await submit(form)).code, 200);
  assert.equal(append.mock.calls[0].arguments[0].kind, "ticket");
  assert.equal(append.mock.calls[0].arguments[0].notes, "Capacity to Sell");
  assert.equal(sync.mock.calls[0].arguments[0].email, "dana@example.org");
  sync.mock.mockImplementation(async () => { throw new Error("down"); });
  assert.equal((await submit(form)).code, 200);
  assert.equal(alert.mock.callCount(), 2);
  append.mock.mockImplementation(async () => { throw new Error("down"); });
  assert.equal((await submit(form)).code, 503);
  assert.equal(alert.mock.callCount(), 2);
  assert.equal((await submit({ ...form, email: "nope" })).code, 400);
  const before = append.mock.callCount();
  assert.equal((await submit({ ...form, website: "http://spam" })).code, 200);
  assert.equal(append.mock.callCount(), before);
});

test("ActiveCampaign gets the right tags, and never Website Lead", async (t) => {
  quiet(t); env(t, { ACTIVECAMPAIGN_URL: "https://ac.test", ACTIVECAMPAIGN_KEY: "k" });
  const names = []; const ids = [];
  t.mock.method(ac, "getOrCreateTag", async (n) => { names.push(n); return 900 + names.length; });
  t.mock.method(ac, "acFetch", async (path, _m, body) => { if (path === "contactTags") ids.push(body.contactTag.tag); return { contact: { id: 5 } }; });
  await rt.syncLead(rt.readForm(form).lead);
  assert.deepEqual(names, ["Roundtable: Ticket Started", "Roundtable Constraint: Capacity to Sell"]);
  assert.ok(ids.includes(18) && !ids.includes(7) && !ids.includes(90) && !ids.includes(91));
});

test("the sign-up email is escaped", () => {
  const { subject, html } = rt.buildSignupEmail(rt.readForm({ ...form, company: "<b>A&B</b>" }).lead);
  assert.match(subject, /^Roundtable ticket started: Dana Lee/);
  assert.match(html, /&lt;b&gt;A&amp;B/);
  assert.match(html, /Thursday, January 21 at 4:00 PM/);
});

const event = (over = {}, type = "checkout.session.completed", top = {}) => ({ id: "evt_9", type, livemode: true, created: 1798500000, ...top,
  data: { object: { mode: "payment", client_reference_id: "roundtable-2027-01-21-1600", payment_status: "paid", amount_total: 19700, currency: "usd",
    created: 1798500000, customer_details: { name: "Dana Lee", email: "Dana@example.org", phone: "+16105550100" }, ...over } } });

test("only checkouts started from /roundtable count as tickets", () => {
  assert.equal(rt.ticketFromEvent(event({ client_reference_id: null })), null);
  assert.equal(rt.ticketFromEvent(event({ client_reference_id: "workshop-2026q4" })), null);
  assert.equal(rt.ticketFromEvent(event({ mode: "subscription" })), null);
  assert.equal(rt.ticketFromEvent(event({}, "invoice.paid")), null);
  const { subject, html } = alerts.buildMemberEmail(rt.ticketFromEvent(event()));
  assert.equal(subject, "Roundtable ticket paid: Dana Lee - $197.00");
  assert.match(html, /Owners&#39; Roundtable/);
  assert.match(html, /Thursday, January 21 at 4:00 PM/);
  assert.equal(rt.ticketFromEvent(event({ payment_status: "unpaid" })).paid, false);
  assert.equal(rt.ticketFromEvent(event({}, "checkout.session.async_payment_failed")).paid, false);
  assert.equal(rt.ticketFromEvent(event({}, "checkout.session.async_payment_succeeded")).paid, true);
});

test("a paid ticket emails Edward and tags the contact; pending ones aren't tagged; a tag failure doesn't resend", async (t) => {
  quiet(t); env(t, { STRIPE_WEBHOOK_SECRET: "whsec_test_only", ACTIVECAMPAIGN_URL: "https://ac.test", ACTIVECAMPAIGN_KEY: "k" });
  const send = t.mock.method(alerts, "sendMemberAlert", async () => {});
  const names = [];
  t.mock.method(ac, "getOrCreateTag", async (n) => { names.push(n); return 1; });
  const api = t.mock.method(ac, "acFetch", async (path) => path.startsWith("fields")
    ? { fields: [{ id: "19", perstag: "ROUNDTABLE_DATE" }, { id: "20", perstag: "ROUNDTABLE_WHEN" }] } : { contact: { id: 5 } });
  const post = (e) => { const raw = JSON.stringify(e), ts = Math.floor(Date.now() / 1000);
    const sig = `t=${ts},v1=${createHmac("sha256", "whsec_test_only").update(`${ts}.${raw}`).digest("hex")}`;
    return POST(new Request("https://x.test/api/stripe-webhook", { method: "POST", body: raw, headers: { "stripe-signature": sig } })); };
  assert.equal((await post(event())).status, 200);
  assert.equal(send.mock.callCount(), 1);
  assert.deepEqual(names, ["Roundtable: Paid 2027-01-21", "Roundtable: Ticket Paid"]);
  assert.deepEqual(api.mock.calls.map((c) => c.arguments[0]).slice(0, 3), ["fields?limit=100", "contact/sync", "contactTags"]);
  assert.deepEqual(api.mock.calls[1].arguments[2].contact.fieldValues, [{ field: "19", value: "2027-01-21" }, { field: "20", value: "Thursday, January 21 at 4:00 PM" }]);
  assert.equal((await post(event({ payment_status: "unpaid" }))).status, 200);
  assert.equal(names.length, 2);
  api.mock.mockImplementation(async () => { throw new Error("down"); });
  assert.equal((await post(event())).status, 200);
  assert.equal((await post(event({ client_reference_id: "workshop-2026q4" }))).status, 200);
  assert.equal(send.mock.callCount(), 3);
});
