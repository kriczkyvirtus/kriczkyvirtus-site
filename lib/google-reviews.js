// lib/google-reviews.js
// Reads the Kriczky Virtus Google Business Profile through the Places API (New):
// the average rating, the number of reviews, the Maps link, and up to five reviews
// (Google chooses which five). Used by /api/google-reviews, which the CDN caches for
// a day, so the numbers on the site refresh daily on their own.
//
// Needs GOOGLE_PLACES_API_KEY. GOOGLE_PLACE_ID is optional: without it the place is
// found once per call by a text search for GOOGLE_PLACE_QUERY (default below).

const DEFAULT_QUERY = "Kriczky Virtus";
const FIELDS = "id,displayName,formattedAddress,rating,userRatingCount,googleMapsUri,reviews";
/* Safety net: only show a place whose Google name contains this (case-insensitive). */
const DEFAULT_MATCH = "Kriczky";

/* Google's own explanation of a refused request (never includes the key). */
async function googleMessage(r) {
  try { const j = await r.json(); return (j.error && (j.error.status ? `${j.error.status} - ` : "") + (j.error.message || "")) || "no detail"; }
  catch (e) { return "no detail"; }
}

async function findPlaceId(key, query, fetchFn) {
  const r = await fetchFn("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": "places.id,places.displayName" },
    /* Service-area businesses (no public street address) are left out of text search
       unless asked for, so ask for them. */
    body: JSON.stringify({ textQuery: query, pageSize: 5, includePureServiceAreaBusinesses: true }),
  });
  if (!r.ok) throw new Error(`Places search ${r.status}: ${await googleMessage(r)}`);
  const j = await r.json();
  const places = j.places || [];
  if (!places.length) throw new Error(`Place not found for "${query}" - set GOOGLE_PLACE_QUERY to the exact name (and town) on your Google profile`);
  /* prefer the result whose name matches, not just the first one */
  const match = (process.env.GOOGLE_PLACE_NAME_MATCH || DEFAULT_MATCH).toLowerCase();
  const best = places.find(p => p.displayName && p.displayName.text && p.displayName.text.toLowerCase().includes(match)) || places[0];
  return best.id;
}

/* Turns a Places API place into what the site shows. */
function normalize(place) {
  return {
    id: place.id || null,
    name: (place.displayName && place.displayName.text) || null,
    address: place.formattedAddress || null,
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
  if (!r.ok) throw new Error(`Place details ${r.status}: ${await googleMessage(r)}`);
  const data = normalize(await r.json());
  /* Never show another business's rating: if the name doesn't match, say which place was
     found (so the Place ID can be fixed) and show nothing on the site. */
  const match = (env.GOOGLE_PLACE_NAME_MATCH || DEFAULT_MATCH).toLowerCase();
  if (!data.name || !data.name.toLowerCase().includes(match)) {
    return { configured: true, error: true, wrongPlace: true, found: { id: data.id, name: data.name, address: data.address } };
  }
  return { configured: true, ...data };
}

module.exports = { getGoogleReviews, normalize };
