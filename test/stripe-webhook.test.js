const test = require("node:test");
const assert = require("node:assert");
const { createHmac } = require("node:crypto");
const alerts = require("../lib/member-alert");
const { POST } = require("../api/stripe-webhook");

const SECRET = "whsec_test_only";
const event = (over = {}, type = "checkout.session.completed", top = {}) => ({
  id: "evt_1", type, livemode: true, created: 1798500000, ...top,
  data: { object: { mode: "subscription", payment_status: "paid", amount_total: 79700, currency: "usd", created: 1798500000,
    customer_details: { name: "Dana <b>Lee</b>", email: "dana@example.org", phone: "+16105550100" }, ...over } },
});
const sign = (raw, t = Math.floor(Date.now() / 1000), secret = SECRET) =>
  `t=${t},v1=${createHmac("sha256", secret).update(`${t}.${raw}`).digest("hex")},payload=abc`;
const send = (raw, sig) => POST(new Request("https://x.test/api/stripe-webhook", { method: "POST", body: raw, headers: { "stripe-signature": sig } }));

test("only Stripe's own signature over the exact body is accepted", () => {
  const raw = JSON.stringify(event());
  assert.equal(alerts.verifySignature(raw, sign(raw), SECRET), true);
  assert.equal(alerts.verifySignature(raw + " ", sign(raw), SECRET), false);
  assert.equal(alerts.verifySignature(raw, sign(raw, undefined, "whsec_other"), SECRET), false);
  assert.equal(alerts.verifySignature(raw, sign(raw, Math.floor(Date.now() / 1000) - 900), SECRET), false);
  assert.equal(alerts.verifySignature(raw, null, SECRET), false);
});

test("the alert carries the member's name, phone, email and amount, escaped", () => {
  const { subject, html } = alerts.buildMemberEmail(alerts.memberFromEvent(event()));
  assert.equal(subject, "New member: Dana <b>Lee</b> - $797.00");
  assert.match(html, /\+16105550100/);
  assert.match(html, /mailto:dana@example\.org/);
  assert.match(html, /Dana &lt;b&gt;Lee/);
});

test("deposits are ignored, a missing phone is called out, bank payments and test mode are labelled", () => {
  assert.equal(alerts.memberFromEvent(event({ mode: "payment" })), null);
  assert.equal(alerts.memberFromEvent(event({}, "invoice.paid")), null);
  const noPhone = alerts.memberFromEvent(event({ customer_details: { email: "a@b.co" } }));
  assert.match(alerts.buildMemberEmail(noPhone).html, /Turn on phone numbers/);
  assert.match(alerts.memberFromEvent(event({ payment_status: "unpaid" })).subject, /pending/);
  assert.match(alerts.memberFromEvent(event({}, "checkout.session.async_payment_failed")).subject, /FAILED/);
  assert.match(alerts.buildMemberEmail(alerts.memberFromEvent(event({}, undefined, { livemode: false }))).subject, /^\[TEST\]/);
});

test("the endpoint refuses bad signatures, sends once for a member, and asks Stripe to retry when the email fails", async (t) => {
  const old = process.env.STRIPE_WEBHOOK_SECRET;
  process.env.STRIPE_WEBHOOK_SECRET = SECRET;
  t.after(() => { if (old === undefined) delete process.env.STRIPE_WEBHOOK_SECRET; else process.env.STRIPE_WEBHOOK_SECRET = old; });
  t.mock.method(console, "error", () => {}); t.mock.method(console, "log", () => {});
  const mock = t.mock.method(alerts, "sendMemberAlert", async () => {});
  const raw = JSON.stringify(event());
  assert.equal((await send(raw, "t=1,v1=00")).status, 400);
  assert.equal(mock.mock.callCount(), 0);
  assert.equal((await send(raw, sign(raw))).status, 200);
  assert.deepEqual(mock.mock.calls[0].arguments[1], "evt_1");
  const dep = JSON.stringify(event({ mode: "payment" }));
  assert.equal((await send(dep, sign(dep))).status, 200);
  assert.equal(mock.mock.callCount(), 1);
  mock.mock.mockImplementation(async () => { throw new Error("down"); });
  assert.equal((await send(raw, sign(raw))).status, 500);
});

test("the email goes to Edward from growth@, replies go to the member, and repeats share one key", async (t) => {
  const old = process.env.RESEND_API_KEY; process.env.RESEND_API_KEY = "re_test";
  t.after(() => { if (old === undefined) delete process.env.RESEND_API_KEY; else process.env.RESEND_API_KEY = old; });
  const f = t.mock.method(globalThis, "fetch", async () => new Response(JSON.stringify({ id: "1" }), { status: 200, headers: { "content-type": "application/json" } }));
  await alerts.sendMemberAlert(alerts.memberFromEvent(event()), "evt_1");
  const [, init] = f.mock.calls[0].arguments, body = JSON.parse(init.body);
  assert.match(body.from, /growth@kriczkyvirtus\.com/);
  assert.equal(body.to, "ekriczky@kriczkyvirtus.com");
  assert.equal(body.reply_to, "dana@example.org");
  assert.equal(new Headers(init.headers).get("idempotency-key"), "member-alert-evt_1");
});
