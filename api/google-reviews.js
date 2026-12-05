// api/google-reviews.js
// GET /api/google-reviews → { rating, count, url, reviews[] } from the Google Business
// Profile. The CDN keeps each answer for a day (and serves the last one while it
// refreshes), so Google is asked about once a day and the site updates by itself.

const { getGoogleReviews } = require("../lib/google-reviews");

module.exports = async function handler(req, res) {
  try {
    const data = await getGoogleReviews();
    res.setHeader("Cache-Control", data.configured && !data.error
      ? "public, s-maxage=86400, stale-while-revalidate=86400"
      : "public, s-maxage=300");
    return res.status(200).json(data);
  } catch (err) {
    console.error("[GoogleReviews]", err.message);
    res.setHeader("Cache-Control", "public, s-maxage=600");
    /* Say why, so the setup can be fixed from the browser. Google's message never contains the key. */
    return res.status(200).json({ configured: true, error: true, reason: String(err.message).slice(0, 400) });
  }
};
