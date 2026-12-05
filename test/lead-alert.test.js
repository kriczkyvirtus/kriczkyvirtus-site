const test = require("node:test");
const assert = require("node:assert");
const { buildLeadAlert, sendLeadAlert } = require("../lib/lead-alert");

test("Reinvest or Harvest alert names the tool, door, contact and labelled scores", () => {
  const { subject, html } = buildLeadAlert({
    tool: "reinvest-harvest", door: "workshop", name: "Pat Owner", company: "Acme HVAC", email: "pat@acme.com", phone: "(610) 555-0100",
    headline: "Reinvest - business 22/30, personal 18/30", scores: { b1: 4, p5: 2 }, reportUrl: "https://x/r/abc",
  });
  assert.match(subject, /Reinvest or Harvest Scorecard \(workshop\): Pat Owner \(Acme HVAC\)/);
  assert.match(html, /Business ROI Opportunities/); assert.match(html, /Your Long-Term Destination/);
  assert.match(html, /tel:6105550100/); assert.match(html, /mailto:pat@acme.com/); assert.match(html, /OPEN THEIR REPORT/);
});

test("deep dive alert uses the labels sent with the scores and says when no phone was asked", () => {
  const { subject, html } = buildLeadAlert({ tool: "human-capital", name: "Sam", email: "s@x.com", scores: { d1: 3 }, scoreLabels: { d1: "Hiring" } });
  assert.match(subject, /Human Capital Deep Dive/); assert.match(html, /Hiring/); assert.match(html, /Not asked on this form/);
});

test("escapes what people type", () => {
  const { html } = buildLeadAlert({ tool: "value-drivers", name: "<b>x</b>", email: "a@b.co" });
  assert.ok(!html.includes("<b>x</b>"));
});

test("sends nothing without a Resend key", async () => {
  const key = process.env.RESEND_API_KEY; delete process.env.RESEND_API_KEY;
  assert.deepEqual(await sendLeadAlert({ tool: "value-drivers", email: "a@b.co" }), { skipped: true });
  if (key) process.env.RESEND_API_KEY = key;
});

test("unfinished alert says they started and haven't submitted, with no scores", () => {
  const { buildUnfinishedAlert, pendingKey } = require("../lib/lead-alert");
  const { subject, html } = buildUnfinishedAlert({ tool: "value-drivers", door: "site", name: "Pat", company: "Acme", email: "p@a.co", phone: "6105550100" });
  assert.match(subject, /^Started, not finished: Value Drivers/);
  assert.match(html, /haven&rsquo;t submitted it/); assert.ok(!html.includes("OPEN THEIR REPORT"));
  assert.equal(pendingKey("value-drivers", " P@A.co "), pendingKey("value-drivers", "p@a.co"));
  assert.ok(!pendingKey("value-drivers", "p@a.co").includes("p@a.co"));
});
