const test = require("node:test");
const assert = require("node:assert");
const { getGoogleReviews, normalize } = require("../lib/google-reviews");

const place = {
  id: "abc", rating: 5, userRatingCount: 1, googleMapsUri: "https://maps.google.com/?cid=1",
  reviews: [
    { rating: 5, text: { text: "Edward helped us see where the money should go." }, relativePublishTimeDescription: "a week ago",
      authorAttribution: { displayName: "Phil C.", uri: "https://www.google.com/maps/contrib/1", photoUri: "https://lh3/x" } },
    { rating: 5 },
  ],
};

test("normalize keeps rating, count, link and reviews that have text", () => {
  const n = normalize(place);
  assert.equal(n.rating, 5); assert.equal(n.count, 1); assert.equal(n.reviews.length, 1);
  assert.equal(n.reviews[0].name, "Phil C."); assert.equal(n.reviews[0].when, "a week ago");
});

test("without an API key nothing is fetched", async () => {
  let called = false;
  const r = await getGoogleReviews({}, async () => { called = true; });
  assert.deepEqual(r, { configured: false }); assert.equal(called, false);
});

test("finds the place by name when no place ID is set, then reads it", async () => {
  const urls = [];
  const fake = async (url) => { urls.push(url); return { ok: true, json: async () => (url.includes("searchText") ? { places: [{ id: "abc" }] } : place) }; };
  const r = await getGoogleReviews({ GOOGLE_PLACES_API_KEY: "k" }, fake);
  assert.equal(urls.length, 2); assert.match(urls[1], /places\/abc$/); assert.equal(r.count, 1);
});
