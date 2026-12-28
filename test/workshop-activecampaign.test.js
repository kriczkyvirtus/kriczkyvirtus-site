const { before, after, test } = require("node:test");
const assert = require("node:assert/strict");

const originalFetch = global.fetch;
const originalUrl = process.env.ACTIVECAMPAIGN_URL;
const originalKey = process.env.ACTIVECAMPAIGN_KEY;
const originalLog = console.log;
const calls = [];
let syncContact;

before(() => {
  process.env.ACTIVECAMPAIGN_URL = "https://activecampaign.test";
  process.env.ACTIVECAMPAIGN_KEY = "test-key";
  delete require.cache[require.resolve("../lib/activecampaign")];
  ({ syncContact } = require("../lib/activecampaign"));
  console.log = () => {};
  global.fetch = async (url, options = {}) => {
    calls.push({ url: String(url), body: options.body && JSON.parse(options.body) });
    const data = String(url).endsWith("/contact/sync")
        ? { contact: { id: "contact-1" } }
        : { contactTag: { id: "tagged" } };
    return { ok: true, status: 200, json: async () => data };
  };
});

after(() => {
  global.fetch = originalFetch;
  console.log = originalLog;
  if (originalUrl === undefined) delete process.env.ACTIVECAMPAIGN_URL;
  else process.env.ACTIVECAMPAIGN_URL = originalUrl;
  if (originalKey === undefined) delete process.env.ACTIVECAMPAIGN_KEY;
  else process.env.ACTIVECAMPAIGN_KEY = originalKey;
  delete require.cache[require.resolve("../lib/activecampaign")];
});

test("workshop answers use supplied field IDs, scorecard revenue field, and tag 90", async () => {
  calls.length = 0;
  await syncContact({
    tool: "workshop-registration",
    name: "Test Owner",
    email: "test@example.com",
    phone: "5555550100",
    revenueBand: "$1M – $3M",
    outcome: "Build cash runway",
    appetite: "None — I'll run it myself",
  });
  assert.deepEqual(calls.map(call => call.url.split("/api/3/")[1]), [
    "contact/sync", "contactTags",
  ]);
  assert.deepEqual(calls[0].body.contact.fieldValues, [
    { field: "2", value: "$1M – $3M" },
    { field: "16", value: "Build cash runway" },
    { field: "15", value: "None — I'll run it myself" },
  ]);
  assert.deepEqual(calls[1].body.contactTag, { contact: "contact-1", tag: 90 });
});
test("client seat writes Workshop ID and date, then tags 90, 91, 101 and the event seat tag", async () => {
  calls.length = 0;
  const realFetch = global.fetch;
  global.fetch = async (url, options = {}) => {
    calls.push({ url: String(url), body: options.body && JSON.parse(options.body) });
    const u = String(url);
    const data = u.endsWith("/contact/sync") ? { contact: { id: "contact-1" } }
      : u.includes("/tags?search=") ? { tags: [{ id: "97", tag: "workshop-2026q4-seat" }] }
      : { contactTag: { id: "tagged" } };
    return { ok: true, status: 200, json: async () => data };
  };
  await syncContact({
    tool: "workshop-registration", name: "Test Owner", email: "test@example.com", phone: "5555550100",
    revenueBand: "$1M – $3M", outcome: "Build cash runway", appetite: "Strong",
    kind: "client", workshopId: "2026q4", workshopDate: "2026-12-11",
  });
  global.fetch = realFetch;
  assert.deepEqual(calls[0].body.contact.fieldValues.slice(-2), [
    { field: "17", value: "2026q4" }, { field: "14", value: "2026-12-11" },
  ]);
  const tagged = calls.filter(c => c.url.endsWith("/contactTags")).map(c => String(c.body.contactTag.tag));
  assert.deepEqual(tagged, ["90", "91", "101", "97"]);
});

test("priority reservation gets only its priority tag", async () => {
  calls.length = 0;
  const realFetch = global.fetch;
  global.fetch = async (url, options = {}) => {
    calls.push({ url: String(url), body: options.body && JSON.parse(options.body) });
    const u = String(url);
    const data = u.endsWith("/contact/sync") ? { contact: { id: "contact-1" } }
      : u.includes("/tags?search=") ? { tags: [{ id: "99", tag: "workshop-2027q1-priority" }] }
      : { contactTag: { id: "tagged" } };
    return { ok: true, status: 200, json: async () => data };
  };
  await syncContact({
    tool: "workshop-registration", name: "Test Owner", email: "test@example.com", phone: "5555550100",
    revenueBand: "$1M – $3M", kind: "priority", workshopId: "2027q1", workshopDate: null,
  });
  global.fetch = realFetch;
  assert.deepEqual(calls[0].body.contact.fieldValues, [{ field: "2", value: "$1M – $3M" }, { field: "17", value: "2027q1" }]);
  const tagged = calls.filter(c => c.url.endsWith("/contactTags")).map(c => String(c.body.contactTag.tag));
  assert.deepEqual(tagged, ["99"]);
});

test("waitlist joins its waitlist and the priority list of every Date TBA workshop", async () => {
  calls.length = 0;
  const realFetch = global.fetch;
  const ids = { "workshop-2026q4-waitlist": "98", "workshop-2027q1-priority": "99", "workshop-2027q2-priority": "100", "workshop-2027q3-priority": "104" };
  global.fetch = async (url, options = {}) => {
    calls.push({ url: String(url), body: options.body && JSON.parse(options.body) });
    const u = String(url);
    const q = u.includes("/tags?search=") ? decodeURIComponent(u.split("search=")[1].split("&")[0]) : null;
    const data = u.endsWith("/contact/sync") ? { contact: { id: "contact-1" } }
      : q ? { tags: [{ id: ids[q], tag: q }] }
      : { contactTag: { id: "tagged" } };
    return { ok: true, status: 200, json: async () => data };
  };
  await syncContact({
    tool: "workshop-registration", name: "Test Owner", email: "test@example.com", phone: "5555550100",
    revenueBand: "$1M – $3M", kind: "waitlist", workshopId: "2026q4", workshopDate: "2026-12-11",
  });
  global.fetch = realFetch;
  const tagged = calls.filter(c => c.url.endsWith("/contactTags")).map(c => String(c.body.contactTag.tag));
  assert.deepEqual(tagged, ["98", "99", "100", "104"]);
});

test("business name is written to field 18 when a form sends one", async () => {
  calls.length = 0;
  await syncContact({
    tool: "workshop-registration", name: "Test Owner", email: "test@example.com", phone: "5555550100",
    revenueBand: "$1M – $3M", outcome: "Build cash runway", appetite: "Strong", businessName: "  Acme HVAC ",
  });
  assert.deepEqual(calls[0].body.contact.fieldValues.at(-1), { field: "18", value: "Acme HVAC" });
});

test("workshop valuation pre-work skips Website Lead and source tags", async () => {
  calls.length = 0;
  const realFetch = global.fetch;
  global.fetch = async (url, options = {}) => {
    calls.push({ url: String(url), body: options.body && JSON.parse(options.body) });
    const u = String(url);
    const data = u.endsWith("/contact/sync") ? { contact: { id: "contact-1" } }
      : u.includes("/tags?search=") ? { tags: [{ id: "5", tag: decodeURIComponent(u.split("search=")[1]) }] }
      : { contactTag: { id: "tagged" } };
    return { ok: true, status: 200, json: async () => data };
  };
  await syncContact({ tool: "valuation-questionnaire", name: "Test Owner", email: "test@example.com", door: "workshop", businessName: "Acme" });
  global.fetch = realFetch;
  const searched = calls.filter(c => c.url.includes("/tags?search=")).map(c => decodeURIComponent(c.url.split("search=")[1]));
  assert.deepEqual(searched, ["Tool: Valuation Questionnaire", "Snapshot: Workshop Pre-work"]);
});
