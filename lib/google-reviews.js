// lib/google-reviews.js
// Reads the Kriczky Virtus Google Business Profile through the Places API (New):
// the average rating, the number of reviews, the Maps link, and up to five reviews
// (Google chooses which five). Used by /api/google-reviews, which the CDN caches for
// a day, so the numbers on the site refresh daily on their own.
//
// Needs GOOGLE_PLACES_API_KEY. GOOGLE_PLACE_ID is optional: without it the place is
// found once per call by a text search for GOOGLE_PLACE_QUERY (default below).

const DEFAULT_QUERY = "Kriczky Virtus";
const FIELDS = "id,rating,userRatingCount,googleMapsUri,reviews";

async function findPlaceId(key, query, fetchFn) {
  const r = await fetchFn("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": "places.id,places.displayName" },
    body: JSON.stringify({ textQuery: query, pageSize: 1 }),
  });
  if (!r.ok) throw new Error(`Places search ${r.status}`);
  const j = await r.json();
  const id = j.places && j.places[0] && j.places[0].id;
  if (!id) throw new Error("Place not found");
  return id;
}

/* Turns a Places API place into what the site shows. */
function normalize(place) {
  return {
    rating: typeof place.rating === "number" ? place.rating : null,
    count: typeof place.userRatingCount === "number" ? place.userRatingCount : 0,
    url: place.googleMapsUri || null,
    reviews: (place.reviews || [])
      .filter(rv => rv && rv.text && rv.text.text)
      .map(rv => ({
        name: (rv.authorAttribution && rv.authorAttribution.displayName) || "Google user",
        authorUrl: (rv.authorAttribution && rv.authorAttribution.uri) || null,
        photo: (rv.authorAttribution && rv.authorAttribution.photoUri) || null,
        stars: rv.rating || 5,
        text: rv.text.text,
        when: rv.relativePublishTimeDescription || "",
        url: rv.googleMapsUri || null,
        source: "google",
      })),
  };
}

async function getGoogleReviews(env = process.env, fetchFn = fetch) {
  const key = env.GOOGLE_PLACES_API_KEY;
  if (!key) return { configured: false };
  const id = env.GOOGLE_PLACE_ID || (await findPlaceId(key, env.GOOGLE_PLACE_QUERY || DEFAULT_QUERY, fetchFn));
  const r = await fetchFn(`https://places.googleapis.com/v1/places/${encodeURIComponent(id)}`, {
    headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": FIELDS },
  });
  if (!r.ok) throw new Error(`Place details ${r.status}`);
  return { configured: true, ...normalize(await r.json()) };
}

module.exports = { getGoogleReviews, normalize };
