const test = require("node:test");
const assert = require("node:assert");
const { validateInquiry, buildInquiryEmail } = require("../lib/inquiry-alert");

const good = { kind: "speaking", name: "Dana Lee", email: "dana@example.org", organization: "Chester County Chamber", eventName: "Owner Summit", eventDate: "March 12, 2027", details: "Line one\nLine two" };

test("a complete speaking request passes and keeps its fields", () => {
  const v = validateInquiry(good);
  assert.equal(v.ok, true);
  assert.equal(v.data.organization, "Chester County Chamber");
});

test("missing required fields, a bad email or an unknown form are refused", () => {
  assert.equal(validateInquiry({ ...good, organization: "" }).ok, false);
  assert.equal(validateInquiry({ ...good, email: "nope" }).ok, false);
  assert.equal(validateInquiry({ ...good, kind: "other" }).ok, false);
});

test("the email names the person, escapes what they typed and keeps line breaks", () => {
  const v = validateInquiry({ ...good, details: "<b>hi</b>\nthere" });
  const { subject, html } = buildInquiryEmail(v.form, v.data);
  assert.match(subject, /^Speaking request: Dana Lee \(Chester County Chamber\)/);
  assert.match(html, /&lt;b&gt;hi&lt;\/b&gt;<br>there/);
  assert.match(html, /mailto:dana@example.org/);
});

test("a podcast request needs the show's name and names it in the subject", () => {
  const p = { kind: "podcast", name: "Sam Ortiz", email: "sam@example.com", phone: "610-555-0100", podcastName: "Main Street Owners", podcastUrl: "mainstreet.fm",
    role: "Host", audience: "Business owners", audienceSize: "500–2,500", format: "Remote, video", recordingDate: "January 2027", topic: "Reinvest or harvest", heard: "LinkedIn",
    consentPresence: "yes", consentFootage: "yes", consentApproval: "yes" };
  assert.equal(validateInquiry({ ...p, podcastName: "" }).ok, false);
  assert.equal(validateInquiry({ ...p, topic: "" }).ok, false);
  assert.equal(validateInquiry({ ...p, consentApproval: "" }).ok, false);
  const v = validateInquiry(p);
  assert.equal(v.ok, true);
  assert.match(buildInquiryEmail(v.form, v.data).subject, /^Podcast request: Sam Ortiz \(Main Street Owners\) - January 2027/);
});
