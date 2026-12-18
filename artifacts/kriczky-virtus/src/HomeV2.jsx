import { useEffect, useRef, useState } from "react";
import { SitePage, SiteNav, SiteFooter, wrap, SoftButton, GoldButton, pageZoom } from "./SiteChrome.jsx";
import { TOOLS } from "./toolsData.js";
import RoadmapSystem from "./RoadmapSystem";
import BarbellMark from "./BarbellMark.jsx";
import { ReportBuild, REPORTS, SystemsAnim, FlywheelAnim, BenchAnim, RadarAnim, LV_CSS } from "./LandingVisuals.jsx";
import { WORKSHOPS } from "./workshopEvents.js";
import { C, T, DARK, glow, CARD, KICKER, Num, HaloButton, Arrow } from "./CreamKit.jsx";

/* ═══════════════════════════════════════════════════════════════════
   HOMEPAGE v2 - /home-v2 (review build, noindex). Will replace / once approved.

   One job: show an owner the whole path, prove it's real, and get them onto
   its first step. Top to bottom:

     Hero            the promise + the two ways in; "three strategies, one plan" visual
     Review strip    Google rating (fills in from GOOGLE below)
     Watch           the workshop film (VSL slot - fills in from VSL below)
     Industries      the scrolling banner from /workshop-rh
     Pain wall       twelve owner pain points, a sideways row
     The roadmap     the six stations (RoadmapSystem)
     How it starts   scorecard -> workshop (wide, with the video and Skool paths) -> Execution Debrief
     Proof wall      Google reviews, video testimonials, workshop photos
     Edward, FAQ, last call, the footnote, the full footer (SiteChrome)
   Case studies and trainings live in the Education menu (SiteChrome).

   ── WHAT TO FILL IN AFTER THE FIRST WORKSHOP ──────────────────────────
   GOOGLE, VSL, REVIEWS, VIDEO_TESTIMONIALS and WORKSHOP_PHOTOS are empty until
   the real thing exists. While PLACEHOLDERS is true (this review build) every
   empty slot shows a labelled dashed placeholder, so the layout can be judged.
   Set PLACEHOLDERS to false before this page replaces "/": empty slots then
   disappear, and nothing invented ever shows.

   Copy rules: benefit first, then the benefit of the benefit ("So ...").
   No em dashes, growth-first (no exit language), "included" rather than
   "free" for the wealth side. Reviews never touch the wealth side.
   ═══════════════════════════════════════════════════════════════════ */

const PLACEHOLDERS = true;

/* Google Business Profile. The live numbers and reviews come from /api/google-reviews
   (Places API, refreshed daily). These values are only the fallback if that is not set up. */
const GOOGLE = { rating: null, count: null, url: null };

/* Live Google reviews never show if they mention the wealth side (SEC marketing rule),
   or if the reviewer's name is listed here. */
const REVIEW_HIDE_NAMES = [];
/* Google only sends the site 5 reviews (its pick), so every review is hand-added to REVIEWS.
   These map a live review to its hand-added card (username → real name), so it never shows twice. */
const REVIEW_ALIASES = {
  "BrianQCFX": { name: "Ethan S.", industry: "Landscaping", photo: "/img/reviewers/ethan-s.webp" },
  /* Matched by "First L." too. strip: words taken out of the shown text (Andrew is removing
     "wealth" from his Google review; once his edit is live this does nothing). */
  "Andrew R.": { name: "Andrew R.", industry: "Accounting Firm", photo: "/img/reviewers/andrew-r.webp", strip: /\s*\bwealth\b/gi },
};
const tidy = (t, re) => re ? String(t).replace(re, "").replace(/\s+([,.;:!?])/g, "$1").replace(/ {2,}/g, " ").trim() : t;
const WEALTH_WORDS = /wealth management|financial advis|investment|portfolio|retirement|kriczky wealth|\bKWM\b/i;

function useGoogleProfile(demo) {
  const [live, setLive] = useState(null);
  useEffect(() => {
    if (demo) return;
    let gone = false;
    fetch("/api/google-reviews").then(r => (r.ok ? r.json() : null))
      .then(j => { if (!gone && j && j.configured && !j.error) setLive(j); }).catch(() => {});
    return () => { gone = true; };
  }, []);
  if (demo) return { ...GOOGLE, ...demo, reviews: demo.reviews || [] };
  if (live && live.count) return live;
  return { ...GOOGLE, reviews: [] };
}
/* The review count joins the pill once there are enough reviews for the number to help. */
const SHOW_COUNT_FROM = 10;
const reviewsLabel = (n) => `${n} review${n === 1 ? "" : "s"}`;

/* The workshop film. src: a YouTube/Vimeo embed URL or an .mp4; poster: a still. */
const VSL = { src: null, poster: null };

/* Verbatim Google reviews, business side only.
   { name: "Phil C.", business: "Clean Peak Landscaping", industry: "Landscaping", text: "…", stars: 5, url: "…" } */
/* Verified 5-star Google reviews, added by hand with each reviewer's permission to use
   their photo. The live feed skips anyone already listed here, so nobody shows twice. */
const REVIEWS = [
  { name: "Phil C.", industry: "Landscaping", stars: 5, when: "Dec 2026", photo: "/img/reviewers/phil-c.webp",
    text: "One of the things I appreciate most about working with Eddie is his ability to make the complicated feel simple. He’s helped us think differently about our business, make fewer but better decisions, and really zero in on the one or two things that matter most.\n\nWorking with Eddie has taken a tremendous amount of mental weight off my shoulders. He’s helped us realize that growing our business isn’t always about doing more, but rather doing less of the wrong things and more of the right things.\n\nIf you’re looking for someone who is a high-level, creative thinker, genuinely cares about your success, and can help you get back your time to focus on what truly matters in your business, I can’t recommend Eddie enough. I’m incredibly grateful for the perspective and clarity he’s brought to our business." },
  { name: "Arman A.", industry: "Marketing Agency", stars: 5, when: "Dec 2026", photo: "/img/reviewers/arman-a.webp",
    text: "Edward and I share a client in common, where he is an advisor and we are a marketing agency to the same client. The depth of knowledge that Edward provides for this client and his expertise helps us provide better outcomes for our client.\n\nSo much so that it lead me to engage in his services, because every business owner deserves an advisor that is looking out for your best interests for the next 10 to 20+ years in business and actively helping them in their growth." },
  { name: "Mark S.", industry: "B2B SaaS", stars: 5, when: "Dec 2026", photo: "/img/reviewers/mark-sauer.webp",
    text: "Working with Edward has been the biggest unlock for our business. He helped us find the real constraints holding us back and fix a business model that wouldn’t have lasted. He also keeps us accountable week after week. His advice is clear, practical and honest. I’d recommend Kriczky Virtus to any business owner who’s serious about growth." },
  { name: "Brandon A.", industry: "Construction and Home Remodeling", stars: 5, when: "Dec 2026", photo: "/img/reviewers/brandon-augustine.webp",
    text: "Working with Edward has helped me pin down my challenges and figure out how to fix them. He’s also helped me break the work into manageable pieces with 90-day sprints, so I can take on one challenge at a time instead of trying to fix everything at once.\n\nI already had a fire to grow my business, and working with Edward has made it burn even hotter. I leave every meeting with more energy and drive to keep moving toward my North Star. Honestly, he makes me want to skip sleep and keep working on the business so I can knock out the next challenge and get to the next level." },
  { name: "Dan C.", industry: "Landscaping", stars: 5, when: "Dec 2026", photo: "/img/reviewers/dan-c.webp",
    text: "Edward’s help has been huge for us at Clean Peak Landscaping. One of the things he does best is combining solid business practices with our own personal goals, both inside and outside the business, and finding the best way to bring those together so we can run and grow Clean Peak the right way.\n\nHe also helped us recognize our biggest constraints and prioritize the best way to remove them. That was really important for us because it kept us from getting overwhelmed by too many priorities at once. My partner and I really grateful for Eddie and thankful to have him in our corner." },
  { name: "John B.", industry: "B2B SaaS", stars: 5, when: "Dec 2026", photo: "/img/reviewers/john-b.webp",
    text: "Wow! What a great workshop. Eddie was insightful, organized, and provided real value. 10/10 recommendation for any business owners out there who actually care about growing their business into something special." },
  { name: "John R.", industry: "Accounting Firm", stars: 5, when: "Dec 2026", photo: "/img/reviewers/john-r.webp",
    text: "We only recently started working with Kriczky Virtus, and the depth of their business and tax knowledge is already clear. With so much information out there, what sets the Kriczky team apart is a real framework, both for growing our business and for my own goals. It’s brought us momentum and genuine peace of mind." },
  { name: "Andrew R.", industry: "Accounting Firm", stars: 5, when: "Dec 2026", photo: "/img/reviewers/andrew-r.webp",
    text: "The team at Virtus has helped my business partner and I significantly when it comes to thinking through how to build our business. For example, they’ve helped us refine our Offer so we can better explain how what we do adds value to our clients, which has been very valuable in sales conversations. I also appreciate how they consider not only short term success but long term goals, particularly how to include personal and family goals into the long term strategy for our business." },
  { name: "Ethan S.", industry: "Landscaping", stars: 5, when: "Dec 2026", photo: "/img/reviewers/ethan-s.webp",
    text: "I recently attended Eddie’s workshop on reinvesting and harvesting. He is incredibly knowledgeable and passionate about what he does. I got a lot out of the event and made some good connections too. I would highly recommend making time for one and exploring how Eddie and his team can help improve your business." },
  { name: "Evan L.", industry: "Digital Media & Advertising", stars: 5, when: "Dec 2026", photo: "/img/reviewers/evan-l.webp",
    text: "Eddie is an absolute business expert. He is surgical in his ability to identify your roadblocks standing between you and your goals. I run a social media platform, which to me always felt unique, and I never felt like the advice that I read online applied directly to my business. After working with Eddie, I feel I have a much better understanding of my business and how to grow. Not only how to grow in the next year or two but action steps to take in the next 3 to 6 months. Specifically, we outline strategies to capture more qualified customers, Reduce churn of those qualified customers, And build out an offer that allows those qualified customers to get more value from my business and increase my revenue. After working with Eddie, I’ve realized what I thought was my main business is actually just the tip of the iceberg. I feel not only a sense of greater understanding, but also personal confidence. For me personally, I value stability greater than absolute maximum possible revenue. Eddie and I have developed the strategy that increases revenue substantially while also ensuring business Stability. Which is something that if you were just reading a book or watching YouTube videos you would never get that type of personalized feedback and strategy.\n\nAltogether, I highly recommend working with Edward Kriczky. He’s not only a highly intelligent business mind but also a person of exceptional character." },
];

/* "In their words" videos, filmed at the workshop.
   { src: ".mp4 URL or YouTube link", poster: "/img/workshop/videos/…jpg",
     quote: "Their one-line takeaway", who: "Fencing company owner", revenue: "$3M a year" }
   revenue is optional (shown as the owner stated it; see the disclaimer under the section). */
const VIDEO_TESTIMONIALS = [];
/* review build only: what an empty carousel looks like */
const VIDEO_SLOTS = [
  { slot: true, quote: "Their biggest takeaway, in one line", who: "Industry owner", revenue: "$X a year" },
  { slot: true, quote: "What changed in how they’ll reinvest", who: "Industry owner", revenue: "$X a year" },
  { slot: true, quote: "Why they’d tell another owner to come", who: "Industry owner", revenue: "$X a year" },
  { slot: true, quote: "The constraint they found in the room", who: "Industry owner", revenue: "$X a year" },
];
/* Where each hand-added review sits on desktop (left, middle, right). */
const REVIEW_COLUMNS = [
  ["Phil C.", "John R.", "Mark S.", "John B."],
  ["Brandon A.", "Dan C.", "Andrew R."],
  ["Arman A.", "Ethan S.", "Evan L."],
];

/* "From the room" photos under the videos.
   { src: "/img/workshop/photos/…jpg", alt: "Owners working through Station 02" } */
const WORKSHOP_PHOTOS = [];

/* Case study breakdowns and trainings. href null = not published yet. */
/* The next workshop with a date that hasn't passed - read from workshopEvents.js. */
const nextWorkshop = () => {
  const today = new Date().toISOString().slice(0, 10);
  return WORKSHOPS.find(w => w.date && w.date >= today) || null;
};

/* ── type ── */
const H1 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.04, letterSpacing: "-.02em", margin: 0, fontSize: "clamp(40px,5.4vw,74px)", textWrap: "balance" };
const H2 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.04, letterSpacing: "-.015em", margin: "0 0 18px", fontSize: "clamp(36px,4.1vw,72px)", textWrap: "balance" };
const H3 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.15, margin: 0, fontSize: "clamp(23px,1.75vw,32px)" };
const EM = { fontStyle: "italic", fontWeight: 500, color: T.gold.ink };
const P = { fontSize: "clamp(16px,1.08vw,19.5px)", lineHeight: 1.68, color: C.ink2, margin: 0 };
const LABEL = { fontSize: 11, fontWeight: 700, letterSpacing: ".16em", textTransform: "uppercase" };

const Sec = ({ id, children, style }) => (
  <section id={id} style={{ padding: "clamp(50px,7vw,104px) 0", scrollMarginTop: 80, ...style }}>{children}</section>
);
const Head = ({ kicker, children, sub, center, maxW = 860, subW = "46em" }) => (
  <div style={{ textAlign: center ? "center" : "left", maxWidth: center ? maxW : "none", margin: center ? "0 auto" : 0 }}>
    {kicker && <div style={{ ...KICKER, fontSize: "clamp(11px,.72vw,13px)" }}>{kicker}</div>}
    <h2 style={H2}>{children}</h2>
    {sub && <p style={{ ...P, fontSize: "clamp(16.5px,1.2vw,22px)", maxWidth: `min(100%, ${subW})`, margin: center ? "0 auto" : 0 }}>{sub}</p>}
  </div>
);
/* One-pager icons (/img/onepagers/icon-*.png) are cropped with their own porcelain tile,
   so they fill the tile edge to edge instead of sitting inside a second one. */
const Tile = ({ src, size = 56, tone }) => {
  const full = /\/onepagers\/icon-/.test(src);
  return (
    <span className="tile" style={{ width: size, height: size, borderRadius: Math.round(size * 0.27), overflow: full ? "hidden" : undefined, ...(tone ? { borderColor: `${tone.fill}66` } : {}) }}>
      <img src={src} alt="" width={full ? size : Math.round(size * 0.68)} height={full ? size : Math.round(size * 0.68)} draggable="false" style={{ display: "block", ...(full ? { width: "100%", height: "100%", objectFit: "cover" } : {}) }} /></span>
  );
};
function ReviewCard({ r, G }) {
  return (
    <figure className="hv-brick" style={{ ...CARD, margin: 0, padding: "22px 24px" }}>
      <Stars n={r.stars || 5} size={30} />
      <blockquote style={{ margin: "20px 0 0", fontFamily: "'DM Sans',sans-serif", fontSize: "clamp(16.5px,1.05vw,19px)", fontWeight: 500, lineHeight: 1.6, color: C.ink1, whiteSpace: "pre-line" }}>&ldquo;{r.text}&rdquo;</blockquote>
      <figcaption className="hv-cap">
        {r.photo && <img src={r.photo} alt="" className="hv-capimg" referrerPolicy="no-referrer" loading="lazy" />}
        {r.authorUrl ? <a href={r.authorUrl} target="_blank" rel="noopener noreferrer" style={{ color: "inherit", textDecoration: "none" }}>{r.name}</a> : r.name}
        <span>
          {r.source === "google"
            ? <a href={r.url || G.url || "#"} target="_blank" rel="noopener noreferrer" style={{ color: "inherit" }}>Posted on Google{r.when ? ` · ${r.when}` : ""}</a>
            : <><span className="hv-gver"><GoogleG />Google verified review</span>{r.industry && <span className="hv-ind">{r.industry}</span>}</>}
        </span></figcaption>
    </figure>
  );
}

/* ── IN THEIR WORDS: workshop video testimonials (carousel + play-in-place) and photos ── */
const ytId = (u) => { const m = String(u || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : null; };
const VIDEO_DISCLAIMER = "Testimonials represent the personal experiences of specific workshop attendees and may not be typical. Revenue figures are as stated by each business owner and are not guaranteed results. Individual results vary and depend on many factors unique to each business. Videos describe Kriczky Virtus business advisory work only.";

function VideoModal({ v, onClose }) {
  const ref = useRef(null);
  const [muted, setMuted] = useState(true);
  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k); document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [onClose]);
  const yt = ytId(v.src);
  return (
    <div className="itw-modal" role="dialog" aria-modal="true" aria-label={v.who || "Video testimonial"} onClick={onClose}>
      <button className="itw-x" onClick={onClose} aria-label="Close">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" /></svg>
      </button>
      <div className="itw-mbox" onClick={(e) => e.stopPropagation()}>
        <div className="itw-player">
          {yt ? <iframe src={`https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0&modestbranding=1&playsinline=1`} title={v.who || "Video testimonial"}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
              : <>
                  <video ref={ref} src={v.src} poster={v.poster} autoPlay muted={muted} playsInline controls={!muted} />
                  {muted && <button className="itw-unmute" onClick={() => { setMuted(false); const el = ref.current; if (el) { el.muted = false; el.currentTime = 0; el.play?.(); } }}>
                    <svg width="58" height="58" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" /></svg>
                    <b>Your video is playing</b><span>Click to unmute</span>
                  </button>}
                </>}
        </div>
        <div className="itw-mcap"><b>{v.who}</b>{v.revenue ? ` · ${v.revenue}` : ""} · workshop attendee</div>
        <p className="itw-mdisc">{VIDEO_DISCLAIMER}</p>
      </div>
    </div>
  );
}

function InTheirWords({ videos, photos }) {
  const track = useRef(null);
  const [open, setOpen] = useState(null);
  const [edge, setEdge] = useState([true, false]);
  const sync = () => { const t = track.current; if (!t) return; setEdge([t.scrollLeft < 8, t.scrollLeft + t.clientWidth > t.scrollWidth - 8]); };
  useEffect(() => { sync(); }, [videos.length]);
  const step = (d) => { const t = track.current; if (!t) return; const card = t.firstElementChild; const w = card ? card.offsetWidth + 20 : t.clientWidth;
    t.scrollBy({ left: d * w, behavior: "smooth" }); };
  if (!videos.length && !photos.length) return null;
  return (
    <Sec id="in-their-words" style={{ paddingTop: 0 }}>
      <div style={wrap}>
        <Head kicker="In their words" center maxW={1600} sub="Filmed in West Chester, right after their workshop.">
          Here&rsquo;s what owners say about <span style={EM}>the workshop</span>
        </Head>
        {videos.length > 0 && <>
          <div className="itw-track" ref={track} onScroll={sync}>
            {videos.map((v, i) => (
              <figure key={i} className={`itw-card${v.slot ? " slot" : ""}`}>
                <button className="itw-thumb" onClick={() => !v.slot && setOpen(v)} disabled={v.slot} aria-label={v.slot ? undefined : `Play: ${v.who}`}
                  style={{ backgroundImage: v.poster ? `url(${v.poster})` : undefined }}>
                  {v.revenue && <span className="itw-rev">{v.revenue}</span>}
                  <Play size={58} />
                  {v.slot && <span className="itw-slotlab">Video testimonial · filmed at the workshop</span>}
                </button>
                <figcaption>
                  <q>{v.quote}</q>
                  <span>{v.who}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          {videos.length > 1 && (
            <div className="itw-arrows">
              <button onClick={() => step(-1)} disabled={edge[0]} aria-label="Previous videos">&larr;</button>
              <button onClick={() => step(1)} disabled={edge[1]} aria-label="More videos">&rarr;</button>
            </div>
          )}
        </>}
        {photos.length > 0 && (
          <div className="itw-photos">
            {photos.map((p, i) => p.src
              ? <img key={i} src={p.src} alt={p.alt || "At the Reinvest or Harvest Workshop"} loading="lazy" />
              : <Slot key={i} label="Workshop photo" note="From the room" icon={<Tile src="/img/icons/venue-pin-light.svg" size={40} />} style={{ aspectRatio: "4 / 3", minHeight: 0 }} />)}
          </div>
        )}
        <p className="itw-disc">{VIDEO_DISCLAIMER}</p>
      </div>
      {open && <VideoModal v={open} onClose={() => setOpen(null)} />}
    </Sec>
  );
}

/* Google's "G", marking reviews that were posted on the Google Business Profile. */
const GoogleG = () => (
  <svg width="17" height="17" viewBox="0 0 48 48" aria-hidden="true" style={{ flex: "0 0 auto" }}>
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.7 17.7 9.5 24 9.5z"/>
    <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/>
    <path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.9-6.1z"/>
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/>
  </svg>
);
const Stars = ({ n = 5, size = 16, color = "#C8A24E" }) => (
  <span style={{ display: "inline-flex", gap: 2 }} aria-label={`${n} out of 5 stars`}>
    {[0, 1, 2, 3, 4].map(i => (
      <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2.6l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill={i < n ? color : "none"} stroke={color} strokeWidth="1.4" strokeLinejoin="round" /></svg>
    ))}
  </span>
);
/* The Google rating pill: reviewer faces, the score, stars and the review count.
   Used under the hero and under the Proof heading. */
const initials = (n) => String(n).replace(/[^A-Za-z ]/g, "").split(" ").filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join("");
function RatingPill({ G, people, has }) {
  const faces = people.slice(0, 4);
  const Tag = has ? "a" : "span";
  return (
    <Tag className={`hv-pill${has ? "" : " hv-pill-slot"}`} {...(has ? { href: G.url || "#proof", target: G.url ? "_blank" : undefined, rel: "noopener noreferrer" } : {})}>
      {faces.length > 0 && <span className="hv-faces" aria-hidden="true">
        {faces.map((p, i) => p.photo
          ? <img key={i} className="hv-face" src={p.photo} alt="" referrerPolicy="no-referrer" />
          : <span key={i} className={`hv-face ${i % 2 ? "g" : "o"}`}>{initials(p.name)}</span>)}
      </span>}
      {has ? <>
        <span className="hv-pillrate">
          <span className="hv-pillrow"><Stars n={Math.round(G.rating)} size={24} /><b className="hv-pillscore">{G.rating.toFixed(1)}</b></span>
          <span className="hv-pillsub">on Google{G.count >= SHOW_COUNT_FROM && <> &middot; <strong>{reviewsLabel(G.count)}</strong></>}</span>
        </span>
      </> : <span className="hv-pilltxt"><Stars n={0} size={19} /><span>Google rating and review count appear here</span></span>}
    </Tag>
  );
}
/* A labelled empty slot, only while PLACEHOLDERS is on. */
const Slot = ({ label, note, icon, style }) => (
  <div className="hv-slot" style={style}>
    {icon}
    <div style={{ ...LABEL, color: T.gold.ink, marginTop: icon ? 10 : 0 }}>{label}</div>
    {note && <div style={{ fontSize: 13, color: C.ink3, marginTop: 6, lineHeight: 1.5 }}>{note}</div>}
  </div>
);
const Play = ({ size = 64 }) => (
  <span className="hv-play" style={{ width: size, height: size }}>
    <svg width={size * 0.36} height={size * 0.36} viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="#0A0E14" /></svg>
  </span>
);
const Tick = ({ children, no }) => (
  <li style={{ display: "flex", gap: 11, alignItems: "flex-start", marginBottom: 12, fontSize: 15.5, lineHeight: 1.6, color: no ? C.ink3 : C.ink2 }}>
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0, marginTop: 4 }}>
      {no ? <path d="M6 6L18 18M18 6L6 18" stroke={T.red.ink} strokeWidth="2.2" strokeLinecap="round" />
          : <path d="M4 12.5L9.5 18L20 6.5" stroke={T.green.ink} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />}
    </svg><span>{children}</span></li>
);

/* ═══════════════════ COPY ═══════════════════ */

const PAINS = [
  ["Profit gets split on ", "gut feel", " instead of tracked ROI data."],
  ["Most of your net worth is ", "stuck in one place", "."],
  ["You write a ", "six- or seven-figure check", " to the IRS every year."],
  ["You’re making millions in revenue, but you’re ", "still cash poor", "."],
  ["Revenue keeps growing, but ", "your bank account doesn’t feel it", "."],
  ["Everyone says “reinvest in your business,” but ", "no one shows you where", " for your business."],
  ["You can’t tell whether ", "your last big investment", " actually paid off."],
  ["You want to grow, but you can’t tell if the problem is ", "leads, sales or delivery", "."],
  ["The business keeps growing, and ", "depends on you more", " every year."],
  ["Every new stage of growth feels ", "harder and riskier", " than the last."],
  ["Five advisors across legal, tax and accounting who ", "never talk to each other", ", so the advice conflicts and you hold the full picture alone."],
  ["Every quarter starts with a new plan and ", "ends with the same fires", "."],
];

const TOOL_ORDER = [
  ["rh", "Get your free scorecard"],
  ["vd", "Score Your Value Drivers"],
  ["team", "Start the deep dive"],
  ["customers", "Start the deep dive"],
  ["systems", "Start the deep dive"],
  ["rr", "Score your 12 C’s"],
];

/* The top third of each tool card: the diagram from that tool's one-pager.
   Value Drivers has no one-pager yet, so it keeps a page from its report. */
const VISUAL = {
  systems: "/img/onepagers/visual-systems.webp", customers: "/img/onepagers/visual-customers.webp",
  team: "/img/onepagers/visual-team.webp", rr: "/img/onepagers/visual-rr.webp",
};

/* One free-tool card: the visual, the tool's name beside its tile, the pain-first headline,
   the "So..." line, FREE, a button. On hover (mouse only) the visual plays the same animation
   as the tool's own page. Used by the rolling tools row and at the end of the pain wall. */
const ANIM = { team: BenchAnim, customers: FlywheelAnim, systems: SystemsAnim, rr: RadarAnim };
/* These cards show their animation at rest instead of the one-pager image, and play it on hover. */
const STILL_ANIM = { customers: FlywheelAnim, team: BenchAnim };
const canPlay = () => typeof window !== "undefined" && window.matchMedia
  && window.matchMedia("(hover: hover) and (pointer: fine)").matches
  && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* The Value Drivers report building itself, shrunk to fit the card's visual box. */
function MiniReport() {
  const box = useRef(null), inner = useRef(null);
  useEffect(() => {
    const b = box.current, i = inner.current; if (!b || !i) return;
    const fit = () => { const k = Math.min((b.clientHeight - 16) / i.offsetHeight, (b.clientWidth - 24) / i.offsetWidth, 1); i.style.transform = `scale(${k})`; };
    fit(); const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(fit) : null; ro && ro.observe(b); return () => ro && ro.disconnect();
  }, []);
  return <div ref={box} className="hv-minirep"><div ref={inner} className="hv-minirep-in"><ReportBuild data={REPORTS.vd} /></div></div>;
}

function ToolCard({ id, cta, hidden, className = "" }) {
  const t = TOOLS[id];
  const [play, setPlay] = useState(false);
  const Anim = ANIM[id];
  const hasAnim = Anim || id === "vd";
  return (
    <div className={`hv-tool ${className}${play ? " playing" : ""}`} aria-hidden={hidden ? "true" : undefined}
      onMouseEnter={() => { if (canPlay()) setPlay(true); }} onMouseLeave={() => setPlay(false)}>
      {id === "rh"
        ? <div className="hv-toolshot hv-toolbb">
            <span className="hv-bbword w0" style={{ color: T.gold.fill }}>Reinvest</span>
            <div className="hv-bbmark"><BarbellMark /></div>
            <span className="hv-bbword w1" style={{ color: T.green.fill }}>Harvest</span>
          </div>
        : <div className={`hv-toolshot${VISUAL[id] ? " hv-toolop" : ""}`}>
            <img src={VISUAL[id] || t.pages[0].src} alt="" loading="lazy" draggable="false" />
            {STILL_ANIM[id]
              ? <div className="hv-anim on" aria-hidden="true">{(() => { const S = STILL_ANIM[id]; return <S still={!play} />; })()}</div>
              : hasAnim && <div className={`hv-anim${play ? " on" : ""}`} aria-hidden="true">
                  {play && (Anim ? <Anim /> : <MiniReport />)}
                </div>}
          </div>}
      <div className="hv-toolbody">
        <div className="hv-toolhead">
          <Tile src={t.icon} size={76} />
          <div className="hv-toolname">{t.nameLines ? t.nameLines.map((l, i) => <span key={l} style={{ display: "block" }}>{l}</span>) : t.name}</div>
        </div>
        <div className="hv-toolq">{t.q}</div>
        <p className="hv-toolso">{t.so}</p>
        <div style={{ marginTop: "auto" }}>
          <div className="hv-free"><span>Free</span></div>
          <SoftButton href={t.page} small block>{cta}</SoftButton>
        </div>
      </div>
    </div>
  );
}

const LATTICE_GOLD = (() => {   /* the engraved lattice, in gold on dark (design system, dark page strength) */
  const t = 40, h = t / 2, radii = [h, h * 0.68, h * 0.36];
  const ring = (cx, cy) => radii.map(r => `<circle cx='${cx}' cy='${cy}' r='${r.toFixed(2)}'/>`).join("");
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${t}' height='${t}' viewBox='0 0 ${t} ${t}'><g fill='none' stroke='#C8A24E' stroke-opacity='.16' stroke-width='.7'>`
    + ring(0, 0) + ring(t, 0) + ring(0, t) + ring(t, t) + ring(h, h) + `</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
})();

/* The three ticks on the workshop card in the free tools row. */
const WS_TICKS = [
  "Clarity on where your highest ROI opportunities exist in your business.",
  "Identifying how much profit you can take out personally without sabotaging growth.",
  "Avoid the sub-bottlenecks and landmines that would risk your future profits.",
];
const LEAVE_WITH = [
  ["Clarity on where the money goes", "Reinvest or harvest, your real numbers and the one constraint capping growth, worked out on your business instead of in theory. So you stop spreading money across problems you don’t have yet."],
  ["A 90-day plan you’ll actually run", "Three moves, plus the weekly signal that tells you each one is working. So you know by week two, not day 90, and fix course while it’s cheap."],
  ["Something that keeps you on track", "A workbook printed with your name on it, and a Sprint Ledger you bring back every quarter. So progress compounds instead of starting over each quarter."],
];

const SECTORS = [
  ["Home Services", "home-services"], ["Manufacturing", "manufacturing"],
  ["In-Person Medical Practices", "medical"], ["Ecommerce", "ecommerce"],
  ["Local Services", "local-services"], ["Professional Services", "professional-services"],
  ["B2B SaaS", "saas"], ["Financial Services", "financial-services"],
  ["Marketing Agencies", "marketing"], ["Education", "education"],
];

const FAQ = [
  ["Where do I start?",
   "With the free scorecard if you want an answer today, or with a workshop if you’d rather work on your real numbers in a room of owners. Both lead to the same 90-day plan.", { href: "/reinvest-harvest", label: "Get Your Free Scorecard" }],
  ["Is this right for me?",
   "It fits if you’re doing roughly $1M–$10M+ a year, you’re profitable, and you want the business and your personal wealth working as one plan, executed 90 days at a time. It isn’t a fit if you want quick tax tips, would rather not share real numbers, or want someone to hand you a plan and leave.", { href: "/free-session", label: "Book a Free Working Session Call" }],
  ["Is the workshop really free?",
   "The first two workshops are free. A $250 deposit holds your seat, and you get it back in full when you walk in. After those, seats are $2,000 per workshop.", { href: "/workshop-rh", label: "Reserve a workshop seat", dark: true }],
  ["I’m not near West Chester. Can I still work with you?",
   "Yes. The workshops are in person for now. Owners anywhere can book a free working session by video, or join our online owner cohorts for hands-on help executing from wherever you live.", { href: "/free-session", label: "Book a Free Working Session Call" }],
  ["Do I have to become a wealth client?",
   "No. Wealth management runs through a separate firm and is entirely optional. Nothing about the workshops, our small group owner cohorts, or our deep dive 1-on-1 services inside owners’ businesses depend on, or require, it.", { href: "/free-session", label: "Book a Free Working Session Call" }],
];



/* ═══════════════════ PAGE ═══════════════════ */

export default function HomeV2({ demoGoogle = null }) {
  const G = useGoogleProfile(demoGoogle);
  const next = nextWorkshop();
  const [openQ, setOpenQ] = useState(null);
  const painRef = useRef(null);
  const [rollHeld, setRollHeld] = useState(false);
  /* the rolling tool cards take the workshop card's exact size */
  const rollRef = useRef(null), wsRef = useRef(null);
  useEffect(() => {
    const ws = wsRef.current, roll = rollRef.current; if (!ws || !roll) return;
    const sync = () => {
      const wide = window.innerWidth > 980;
      roll.style.setProperty("--wsw", `${ws.offsetWidth}px`);
      roll.style.setProperty("--wsh", wide ? `${ws.offsetHeight}px` : "auto");
      const fan = ws.querySelector(".hv-wsfan");
      if (fan) document.documentElement.style.setProperty("--wsv", `${Math.round((fan.getBoundingClientRect().bottom - ws.getBoundingClientRect().top) / pageZoom())}px`);
    };
    sync();
    const ro = new ResizeObserver(sync); ro.observe(ws);
    return () => ro.disconnect();
  }, []);
  const painBy = (dir) => {
    const el = painRef.current; if (!el) return;
    const card = el.querySelector(".hv-pain");
    el.scrollBy({ left: dir * ((card ? card.offsetWidth : 320) + 20), behavior: "smooth" });
  };
  const toWorkshop = (e) => { e.preventDefault(); window.location.href = "/workshop-rh"; };

  const hasGoogle = !!(G.rating && G.count);
  /* The live feed skips anyone already on a hand-added card: same review text, or the same
     person under a longer first name (Phil C. = Phillip Carnuccio). Live names show as "First L." */
  const norm = (t) => String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 60);
  const nameParts = (n) => { const w = String(n).trim().toLowerCase().split(/\s+/); return [w[0] || "", (w[w.length - 1] || "")[0] || ""]; };
  const samePerson = (x, r) => {
    if (norm(x.text) && norm(x.text) === norm(r.text)) return true;
    const [xf, xl] = nameParts(x.name), [rf, rl] = nameParts(r.name);
    return xl === rl && (xf.startsWith(rf) || rf.startsWith(xf));
  };
  const shortName = (n) => { const w = String(n).trim().split(/\s+/); return w.length > 1 ? `${w[0]} ${w[w.length - 1][0]}.` : w[0]; };
  const liveReviews = (G.reviews || [])
    .map(r => { const a = REVIEW_ALIASES[String(r.name).trim()] || REVIEW_ALIASES[shortName(r.name)];
      if (!a) return { ...r, name: shortName(r.name) };
      const { strip, ...rest } = a;
      return { ...r, ...rest, text: tidy(r.text, strip), source: "verified", authorUrl: null }; })
    .filter(r => r.stars >= 4 && !WEALTH_WORDS.test(r.text) && !REVIEW_HIDE_NAMES.includes(r.name)
      && !REVIEWS.some(x => samePerson(x, r)));
  const allReviews = [...REVIEWS, ...liveReviews];
  /* Reviewer faces use the photo from each person's Google profile (sent by the live feed);
     anyone without one yet shows initials. */
  const first = (n) => String(n).split(" ")[0].toLowerCase();
  const photoOf = (n) => { const m = (G.reviews || []).find(r => r.photo && first(r.name) === first(n)); return m ? m.photo : null; };
  /* Only reviewers with a photo we have permission to use appear in the pill. */
  const people = allReviews.map(p => ({ ...p, photo: p.photo || photoOf(p.name) })).filter(p => p.photo);
  const vslEmbed = VSL.src && /youtube|vimeo/.test(VSL.src);

  /* Reviews only, in three fixed columns (REVIEW_COLUMNS), so every card stays where it was put.
     Anyone not listed (a new live review) goes to the shortest column. Phones: one column, in this order. */
  const byName = Object.fromEntries(allReviews.map(r => [r.name, r]));
  const cols = REVIEW_COLUMNS.map(c => c.map(n => byName[n]).filter(Boolean));
  const placed = new Set(REVIEW_COLUMNS.flat());
  allReviews.filter(r => !placed.has(r.name)).forEach(r => {
    const weight = (c) => c.reduce((t, x) => t + 260 + String(x.text).length, 0);
    cols.reduce((a, b) => weight(b) < weight(a) ? b : a).push(r);
  });
  const videos = VIDEO_TESTIMONIALS.length ? VIDEO_TESTIMONIALS : PLACEHOLDERS ? VIDEO_SLOTS : [];
  const photos = WORKSHOP_PHOTOS.length ? WORKSHOP_PHOTOS : PLACEHOLDERS ? [{}, {}, {}, {}] : [];

  return (
    <SitePage css={CSS + LV_CSS}>
      {demoGoogle && <div className="hv-demo">Preview: sample numbers ({demoGoogle.count} five-star Google reviews). Not live.</div>}
      <SiteNav />

      {/* ── HERO ── */}
      <Sec style={{ paddingTop: "clamp(22px,2.6vw,40px)", paddingBottom: "clamp(22px,2.4vw,34px)" }}>
        <div style={{ ...wrap, maxWidth: 2600, display: "flex", gap: "clamp(28px,4.4vw,72px)", alignItems: "center" }} className="hv-split">
          <div style={{ flex: "1 1 0", minWidth: 0 }} className="hv-herocopy">
            <div style={{ ...KICKER, fontSize: "clamp(16px,1.3vw,25px)", letterSpacing: ".14em" }} className="hv-herokick">For owners doing $1M–$10M+<span className="hv-kickyear"> a year</span></div>
            <h1 style={{ ...H1, fontSize: "clamp(44px,4.9vw,104px)" }}>Your business, wealth, and tax strategies should compound together, <span style={EM}>not silently sabotage each other.</span></h1>
            <p style={{ ...P, fontSize: "clamp(19px,1.55vw,29px)", lineHeight: 1.55, marginTop: 28, maxWidth: "none", textWrap: "balance" }}>
              We build all three into an aligned plan.<a href="#notes" className="hv-fn" aria-label="Note 1: who does what">1</a> So every dollar you reinvest has a reason behind it, and your freedom grows alongside the company instead of waiting on it.
            </p>
            <div className="hv-ctas" style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 28 }}>
              <HaloButton href="/workshop-rh" size={18} className="hv-herobtn" style={{ padding: "20px 30px" }}>Reserve a workshop seat</HaloButton>
              <GoldButton href="/reinvest-harvest" className="hv-herobtn">Get Your Free Reinvest or Harvest Scorecard</GoldButton>
            </div>
            <a href="/workshop-rh" className="hv-nextpill kvshine">
              <span className="gem" />
              <span><b>Next workshop:</b> {next ? <>{next.short} &middot; West Chester, PA &middot; 20 seats</> : <>date announced soon</>}</span>
              <Arrow size={16} />
            </a>
          </div>
          <div style={{ flex: "0 0 auto", width: "min(46%, 880px)" }} className="hv-vis hv-heroright"><RoadmapSystem stacked /></div>
        </div>
      </Sec>

      {/* ── REVIEW STRIP ── */}
      {(hasGoogle || PLACEHOLDERS) && <div className="hv-strip">
        <div style={{ ...wrap, display: "flex", alignItems: "center", justifyContent: "center", gap: "14px 40px", flexWrap: "wrap" }}>
          <RatingPill G={G} people={people} has={hasGoogle} />
        </div>
      </div>}

      {/* ── WATCH (the VSL) ── */}
      {(VSL.src || PLACEHOLDERS) && (
        <Sec id="watch">
          <div style={{ ...wrap, maxWidth: 1240 }}>
            <div style={{ textAlign: "center" }}>
              <div className="hv-vslkick">$1M+ Business Owners:</div>
              <h2 className="hv-vslh" style={{ ...H2, margin: 0 }}>Grow the business <span style={EM}>without it owning you</span></h2>
            </div>
            <div className="hv-film" style={{ marginTop: 34 }}>
              {VSL.src ? (vslEmbed
                ? <iframe src={VSL.src} title="How Kriczky Virtus helps owners grow" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }} />
                : <video src={VSL.src} poster={VSL.poster || undefined} controls playsInline preload="metadata" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />)
              : (
                <div className="hv-filmslot">
                  <Play size={84} />
                  <div style={{ ...LABEL, color: T.gold.fill, marginTop: 22 }}>Video placeholder</div>
                  <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(22px,2.6vw,30px)", color: "#E8ECF1", marginTop: 8, textAlign: "center" }}>
                    How Kriczky Virtus helps owners grow</div>
                  <div style={{ fontSize: 14, color: "#8B95A5", marginTop: 6 }}>Edward&rsquo;s video goes here</div>
                </div>
              )}
            </div>
            <p className="hv-vslp">
              Most owners&rsquo; business, wealth, and tax strategies quietly work against each other, but it doesn&rsquo;t have to be that way. Our team<a href="#notes" className="hv-fn" aria-label="Note 1: who does what">1</a> finds the constraint capping your business growth, identifies where each dollar of profit should go based on highest ROI potential, and we help you and your team execute it inside the business (and outside it for your personal freedom). The goal is that your company keeps compounding <em>sustainably long-term</em>, and so does your life and freedom outside it.
            </p>
          </div>
        </Sec>
      )}

      {/* ── INDUSTRIES ── */}
      <div style={{ padding: "0 0 clamp(40px,6vw,80px)" }}>
        <p style={{ ...LABEL, fontSize: 22, color: C.ink3, textAlign: "center", margin: "0 0 30px", letterSpacing: ".2em" }}>Industries of owners we have helped</p>
        <div className="hv-marqwrap">
          <div className="hv-marq">
            {[0, 1].map(pass => (
              <div key={pass} style={{ display: "flex", flexShrink: 0 }} aria-hidden={pass === 1}>
                {SECTORS.map(([name, d]) => (
                  <div key={name} style={{ display: "flex", alignItems: "center", gap: 18, padding: "0 45px", whiteSpace: "nowrap" }}>
                    <Tile src={`/img/icons/${d}-light.svg`} size={75} />
                    <span style={{ fontSize: 24, fontWeight: 500, color: C.ink1 }}>{name}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── THE PAIN WALL ── */}
      <Sec id="problem" style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <div className="hv-painhead">
            <Head kicker="Sound familiar?"
              sub="Most owners recognize three or four of these. Each one is a sign the business, the wealth, and the tax strategies are running separately.">
              Growth is supposed to <span style={EM}>feel better than this</span>
            </Head>
            <div className="hv-painnav" aria-hidden="true">
              <button type="button" onClick={() => painBy(-1)} tabIndex={-1}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 6 9 12 15 18" /></svg></button>
              <button type="button" onClick={() => painBy(1)} tabIndex={-1}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 6 15 12 9 18" /></svg></button>
            </div>
          </div>
        </div>
        <div ref={painRef} className="hv-pains" tabIndex={0} aria-label="Owner pain points, scroll sideways for more">
          {PAINS.map(([a, b, c], i) => (
            <div key={b} className="hv-pain" style={{ gridRow: i < 6 ? 1 : 2, gridColumn: (i % 6) + 1 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <Tile src="/icons/roadmap-system/pain.png" size={46} />
                <span className="hv-painnum">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <p className="hv-paint">{a}<span>{b}</span>{c}</p>
            </div>
          ))}
          <div style={{ gridRow: "1 / span 2", gridColumn: 7, display: "flex" }}>
            <ToolCard id="rh" cta="Get your free scorecard" className="hv-painend" />
          </div>
        </div>
      </Sec>

      {/* ── GET HELP: the free tools roll by; the workshop card stays put ── */}
      <Sec id="start" style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <Head kicker="Free advanced tools" sub="Each one shows you in minutes where you stand and what to fix first, so your next dollar of reinvestment goes towards your highest ROI opportunities instead of whatever “feels” urgent. Want us to go deeper on these 1-on-1 with you and your own numbers? Come to a workshop, or book a free working session call.">
            Stop guessing. <span style={EM}>Start fixing it today.</span>
          </Head>
          <div className="hv-help">
            <div className="hv-roll" ref={rollRef} onMouseEnter={() => setRollHeld(true)} onMouseLeave={() => setRollHeld(false)}
              onFocus={() => setRollHeld(true)} onBlur={() => setRollHeld(false)}>
              <div className={`hv-rolltrack${rollHeld ? " held" : ""}`}>
                {[0, 1].map(copy => TOOL_ORDER.map(([id, cta]) => {
                  return (
                    <ToolCard key={`${copy}-${id}`} id={id} cta={cta} hidden={copy === 1} />
                  );
                }))}
              </div>
            </div>

            <div className="hv-wsside" id="workshop">
              <div id="office" className="hv-wscard" ref={wsRef}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                  <div className="hv-tooltag">Live &middot; in person</div>
                  <span className="hv-datepill">{next ? next.short : "Date soon"}</span>
                </div>
                <div className="hv-wsfan" aria-hidden="true">
                  {["/img/workshop/framework.jpg", "/img/workshop/page-roadmap.jpg", "/img/workshop/page-sprint.jpg"].map((src, i) => (
                    <img key={src} src={src} alt="" className={`hv-wsp p${i}`} loading="lazy" draggable="false" />
                  ))}
                </div>
                <div className="hv-toolname" style={{ margin: "14px 0 6px" }}>Reinvest or Harvest Workshop</div>
                <div style={{ ...H3, fontSize: "clamp(30px,1.9vw,36px)", lineHeight: 1.1, marginBottom: 10 }}>Stop reinvesting profit on gut feel.</div>
                <p className="hv-toolso" style={{ fontStyle: "normal", color: C.ink2 }}>One afternoon on your own numbers pointed at your highest ROI opportunities, so the next 90 days go towards the moves that matter, not whatever &ldquo;feels&rdquo; urgent.</p>
                <ul style={{ listStyle: "none", margin: "0 0 20px", padding: 0 }}>{WS_TICKS.map(t => <Tick key={t}>{t}</Tick>)}</ul>
                <HaloButton href="/workshop-rh" block size={17.5}>Reserve your seat</HaloButton>
              </div>
              <GoldButton href="/free-session" block>Book a Free Working Session Call</GoldButton>
            </div>
          </div>
        </div>
      </Sec>

      {/* ── PROOF WALL ── */}
      <Sec id="proof" style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <Head kicker="Don’t take our word for it" center maxW={1600} subW="66em"
            sub="Every review here comes from owners and their team members who’ve been to a workshop, joined us at an in-person event, or worked hands-on, one-on-one with our team. Shared exactly as they came in.">
            Owners, Teams, and Businesses <span style={EM}>We&rsquo;ve Helped</span>
          </Head>
          {(hasGoogle || PLACEHOLDERS) && (
            <div style={{ display: "flex", justifyContent: "center", marginTop: 22 }}>
              <RatingPill G={G} people={people} has={hasGoogle} />
            </div>
          )}
          <div className="hv-wall" style={{ marginTop: 34 }}>
            {cols.map((col, ci) => (
              <div key={ci} className="hv-wallcol" style={{ "--ord": ci }}>
                {col.map(r => <ReviewCard key={r.name} r={r} G={G} />)}
              </div>
            ))}
          </div>
          <p style={{ fontSize: "clamp(15px,1.6vw,23px)", color: C.ink4, textAlign: "center", margin: "26px auto 0", maxWidth: 1240, lineHeight: 1.55 }}>
            Individual experiences presented here may not be typical. Their background, education, effort, and application affected their experience. Information shared is for example purposes and not a guarantee of a rate of return or a specific result. Your results may vary. Reviews describe Kriczky Virtus business advisory work only.
          </p>
        </div>
      </Sec>

      <InTheirWords videos={videos} photos={photos} />

      {/* ── FAQs ── */}
      <Sec id="faq" style={{ paddingTop: 0 }}>
        <div style={{ ...wrap, maxWidth: 940 }}>
          <Head center>FAQs</Head>
          <div style={{ marginTop: 24 }}>
            {FAQ.map(([q, a, cta], i) => (
              <div key={q} className={`hv-faqi${openQ === i ? " open" : ""}`}>
                <button onClick={() => setOpenQ(openQ === i ? null : i)} aria-expanded={openQ === i} className="hv-faqb">
                  <span className="hv-faqq">{q}</span>
                  <span className="hv-chev"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ transform: openQ === i ? "rotate(45deg)" : "none", transition: "transform .35s ease" }}>
                    <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg></span>
                </button>
                <div className="hv-faqa"><div><div style={{ padding: "0 24px 24px" }}>
                  <p style={{ ...P, margin: "0 0 18px" }}>{a}</p>
                  {cta && (cta.dark ? <HaloButton href={cta.href} size={17} style={{ padding: "15px 26px" }}>{cta.label}</HaloButton>
                                    : <GoldButton href={cta.href} small>{cta.label}</GoldButton>)}
                </div></div></div>
              </div>
            ))}
          </div>
        </div>
      </Sec>

      {/* ── EDWARD ── */}
      <Sec id="about" style={{ paddingTop: 0 }}>
        <div style={{ ...wrap, maxWidth: 1180, display: "flex", gap: "clamp(28px,5vw,72px)", alignItems: "center" }} className="hv-split">
          <div style={{ flex: "0 0 auto" }} className="hv-photo">
            <span style={{ display: "block", padding: 8, borderRadius: 28, background: "linear-gradient(180deg,#FFFEFB 0%,#F3ECDF 100%)", border: `1px solid ${T.gold.fill}66`,
              boxShadow: `inset 0 1px 0 rgba(255,255,255,.95), 0 18px 40px rgba(10,14,20,.18), 0 0 30px ${T.gold.fill}2e` }}>
              <img src="/img/edward.jpg" alt="Edward Kriczky" width="340" height="340" loading="lazy"
                style={{ width: "min(340px, 72vw)", height: "auto", aspectRatio: "1 / 1", borderRadius: 21, objectFit: "cover", objectPosition: "center 20%", display: "block" }} />
            </span>
          </div>
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
            <div style={{ ...KICKER, fontSize: "clamp(11px,.72vw,13px)" }}>About Our Founder</div>
            <h2 style={{ ...H2, fontSize: "clamp(30px,4vw,48px)" }}>A quarterback for every domain of <span style={EM}>your wealth</span></h2>
            <p style={P}>I started as an aerospace engineer, co-leading a team of 25: hiring, scaling the team, and building the comp plans to help keep them. Then I left to build my own business.</p>
            <p style={{ ...P, marginTop: 12, color: C.ink1 }}>Working with business owners taught me one thing above everything else: <strong style={{ color: T.gold.ink, fontWeight: 700 }}>roughly 80% of an owner&rsquo;s net worth sits inside the business.</strong> Almost nobody helps with that 80%, let alone gets it rowing in the same direction as the other 20%.</p>
            <p style={{ ...P, marginTop: 12 }}>My job is to keep your business, your wealth and your existing advisors working on one plan. So you get to run the company instead of coordinating everyone around it, and what you build inside the business turns into freedom outside it.</p>
            <p style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, fontSize: 24, color: C.ink1, margin: "20px 0 0" }}>
              Edward Kriczky, <span style={{ color: T.gold.ink }}>CEPA&reg;</span></p>
            <div style={{ ...LABEL, color: C.ink3, marginTop: 2 }}>Founder, Kriczky Virtus</div>
          </div>
        </div>
      </Sec>

      {/* ── LAST CALL ── */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={{ ...wrap, maxWidth: 1080 }}>
          <div style={{ ...glow(T.gold), padding: "clamp(36px,5vw,60px) clamp(22px,5vw,56px)", textAlign: "center" }}>
            <Tile src="/icons/roadmap-system/shield.png" size={68} />
            <h2 style={{ ...H2, fontSize: "clamp(32px,4.4vw,52px)", margin: "20px 0 14px" }}>Start with <span style={EM}>one afternoon</span></h2>
            <p style={{ ...P, maxWidth: 600, margin: "0 auto 28px" }}>
              Bring your numbers and leave knowing where your highest ROI opportunities are, so the next 90 days go towards the moves that matter, not whatever &ldquo;feels&rdquo; urgent. Not local, or no date that works? Book a free working session by video call.
            </p>
            <div className="hv-ctas" style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" }}>
              <HaloButton href="/workshop-rh">Reserve a workshop seat</HaloButton>
              <GoldButton href="/free-session">Book a Free Working Session Call</GoldButton>
            </div>
          </div>
        </div>
      </Sec>

      {/* ── NOTES (the hero's footnote) ── */}
      <section id="notes" className="hv-notes">
        <div style={wrap}>
          <p><sup>1</sup> Kriczky Virtus, LLC develops and helps implement your business strategy. Kriczky Wealth Management LLC develops and helps manage your personal wealth strategy. Your CPA or accountant prepares your returns and implements your tax strategy. Kriczky Virtus helps coordinate the three so they work from one plan. Kriczky Virtus, LLC and Kriczky Wealth Management LLC are affiliated businesses, both owned by Edward Kriczky. You are never required to engage either firm to work with the other, and you may keep your own CPA, consultant or investment advisor. See <a href="/disclosures">Disclosures</a>.</p>
        </div>
      </section>

      <SiteFooter />
    </SitePage>
  );
}

const CSS = `
  .hv-grid3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
  .hv-grid4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 20px; }
  .hv-grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
  .hv-path { gap: 36px; }
  .hv-arrow { position: absolute; right: -30px; top: 50%; transform: translateY(-50%); z-index: 2; width: 26px; display: flex; justify-content: center; }
  .tlink:hover { text-decoration: underline; text-underline-offset: 3px; }
  .hv-faq:hover span { color: ${T.gold.ink}; }

  /* pain wall: a sideways row, the fourth card cut off so it reads as more */
  .hv-painhead { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; }
  .hv-painhead > div:first-child { margin-bottom: 0; }
  .hv-painnav { display: flex; gap: 10px; flex-shrink: 0; padding-bottom: 6px; }
  .hv-painnav button { width: 46px; height: 46px; border-radius: 999px; border: 1px solid ${C.rule}; background: #fff; color: ${C.ink1}; cursor: pointer;
    display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(10,14,20,.06); transition: border-color .2s ease, color .2s ease; }
  .hv-painnav button:hover { border-color: ${T.gold.fill}; color: ${T.gold.ink}; }
  .hv-pains { --gut: max(clamp(20px,4vw,64px), 5.5vw, calc((100vw - 1880px) / 2 + 5.5vw));
    display: grid; grid-template-rows: auto auto; grid-auto-flow: column; grid-auto-columns: var(--pw); gap: 18px 20px; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-left: var(--gut);
    padding: 34px var(--gut) 28px; scrollbar-width: none; outline: none; }
  .hv-pains::-webkit-scrollbar { display: none; }
  .hv-pains { --pw: clamp(250px, calc((100vw - 2 * var(--gut) - 60px) / 3.4), 560px); }
  .hv-pain { scroll-snap-align: start;
    background: #fff; border: 1px solid ${C.rule}; border-radius: 18px; padding: 24px 26px 28px; display: flex; flex-direction: column; min-height: 196px;
    box-shadow: 0 1px 2px rgba(10,14,20,.04), 0 12px 28px rgba(10,14,20,.06); transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease; }
  .hv-pains .hv-pain { min-height: 0; }
  @media (hover: hover) and (pointer: fine) { .hv-pain:hover { transform: translateY(-3px); border-color: ${T.red.fill}88; box-shadow: 0 0 26px ${T.red.fill}26, 0 16px 34px rgba(10,14,20,.08); } }
  .hv-painnum { font-family: 'Playfair Display',serif; font-weight: 700; font-size: 30px; color: transparent; -webkit-text-stroke: 1px ${C.rule}; transition: color .3s ease, -webkit-text-stroke-color .3s ease, text-shadow .3s ease; }
  @media (hover: hover) and (pointer: fine) { .hv-pain:hover .hv-painnum { color: ${T.cyan.fill}; -webkit-text-stroke-color: ${T.cyan.ink}; text-shadow: 0 0 14px ${T.cyan.fill}aa; } }
  .hv-tool.hv-painend { width: auto; height: auto; flex: 1 1 auto; margin: 0; }
  /* the pain wall's last card: the scorecard card, compact so the two rows keep their height */
  .hv-painend .hv-toolshot { height: 170px; }
  .hv-painend .hv-bbmark { width: 46%; } .hv-painend .hv-bbword { font-size: 19px; }
  .hv-painend .hv-toolbody { padding: 16px 20px 20px; }
  .hv-painend .tile { width: 44px !important; height: 44px !important; border-radius: 12px !important; }
  .hv-painend .hv-toolhead { gap: 12px; margin-bottom: 10px; } .hv-painend .hv-toolname { font-size: 15px; }
  .hv-painend .hv-toolq { font-size: clamp(22px,1.4vw,27px); } .hv-painend .hv-toolso { font-size: 12.5px; margin: 6px 0 12px; }
  .hv-painend .hv-free { margin-bottom: 10px; } .hv-painend .hv-free > span { font-size: 13px; padding: 6px 14px 5px; }
  .hv-paint { font-family: 'Cormorant Garamond',serif; font-weight: 700; font-size: clamp(23px,2.1vw,27px); line-height: 1.18; color: ${C.ink1}; margin: 20px 0 0; text-wrap: pretty; }
  .hv-paint span { color: ${T.red.ink}; font-style: italic; }

  .hv-fn { font-size: .62em; font-weight: 700; vertical-align: super; line-height: 0; margin-left: 2px; color: ${T.gold.ink}; text-decoration: none; padding: 0 2px; }
  .hv-fn:hover { text-decoration: underline; }
  .hv-notes { padding: 26px 0 30px; border-top: 1px solid ${C.ruleLight}; }
  .hv-notes p { margin: 0; max-width: 980px; font-size: 13px; line-height: 1.6; color: ${C.ink3}; }
  .hv-notes sup { font-weight: 700; color: ${T.gold.ink}; margin-right: 3px; } .hv-notes a { color: ${T.gold.ink}; }
  .hv-notes:target p { color: ${C.ink2}; }

  @media (max-width: 600px) { .hv-kickyear { display: none; } }
  @media (min-width: 981px) and (max-width: 1640px) {
    .hv-split { gap: 40px !important; }
    .hv-heroright { width: 41% !important; }
    .hv-herobtn { font-size: 16px !important; padding: 17px 24px !important; }
  }
  .hv-nextpill { display: inline-flex; align-items: center; gap: 10px; margin-top: 24px; padding: 10px 18px 10px 14px; border-radius: 999px; text-decoration: none;
    background: linear-gradient(180deg,#E5534F 0%,#C23A36 100%); box-shadow: inset 0 1px 0 rgba(255,255,255,.28), 0 6px 16px rgba(194,58,54,.30);
    font-size: 14.5px; font-weight: 500; color: #fff; line-height: 1.35; transition: transform .2s ease, box-shadow .2s ease; }
  .hv-nextpill b { color: #fff; font-weight: 800; }
  .hv-nextpill .gem { width: 9px; height: 9px; border-radius: 50%; flex: 0 0 auto; background: #fff; box-shadow: 0 0 8px rgba(255,255,255,.9); }
  /* one line at every width from a small laptop up: the size shrinks with the window instead of wrapping */
  @media (min-width: 600px) { .hv-vslh { white-space: nowrap !important; text-wrap-mode: nowrap !important; font-size: min(clamp(36px,4.1vw,72px), 4.6vw) !important;
    width: max-content; position: relative; left: 50%; transform: translateX(-50%); } }
  .hv-vslkick { font-family: 'Cormorant Garamond',serif; font-weight: 700; color: ${T.gold.ink}; font-size: clamp(28.8px,3.28vw,57.6px); line-height: 1.1; white-space: nowrap; margin-bottom: 4px; letter-spacing: -.01em; }
  .hv-vslp { font-size: clamp(16px,1.02vw,19.5px); line-height: 1.6; color: ${C.ink2}; text-align: center; margin: 30px auto 0; max-width: 100%; text-wrap: pretty; }
  .hv-vslp em { font-style: italic; color: ${T.gold.ink}; }
  .hv-nextpill .ctaArrow { stroke: #fff; transition: transform .2s ease; }
  @media (hover: hover) and (pointer: fine) { .hv-nextpill:hover { transform: translateY(-1px); box-shadow: inset 0 1px 0 rgba(255,255,255,.28), 0 10px 22px rgba(194,58,54,.38); } .hv-nextpill:hover .ctaArrow { transform: translateX(3px); } }

  /* get help: tools roll by on the left, the workshop card holds on the right */
  .hv-help { display: grid; grid-template-columns: minmax(0, 1fr) clamp(340px, 30%, 480px); gap: 28px; align-items: start; margin-top: 34px; }
  .hv-roll { container-type: inline-size; overflow: hidden; padding: 14px 0 26px; margin: -14px 0 -26px;
    -webkit-mask-image: linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent); mask-image: linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent); }
  .hv-rolltrack { display: flex; width: max-content; animation: hv-roll 60s linear infinite; }
  .hv-rolltrack.held { animation-play-state: paused; }
  @keyframes hv-roll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
  .hv-tool { flex: 0 0 auto; width: var(--wsw, 400px); height: var(--wsh, auto); margin-right: 20px; display: flex; flex-direction: column; background: #fff; border: 1px solid ${C.rule};
    border-radius: 18px; overflow: hidden; box-shadow: 0 1px 2px rgba(10,14,20,.04), 0 12px 28px rgba(10,14,20,.07); transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease; }
  @media (hover: hover) and (pointer: fine) { .hv-tool:hover { transform: translateY(-3px); border-color: ${T.gold.fill}99; box-shadow: 0 0 26px ${T.gold.fill}33, 0 16px 34px rgba(10,14,20,.09); } }
  .hv-toolshot { height: var(--wsv, 300px); flex: 0 0 auto; background: #E9E2D4 radial-gradient(rgba(122,92,30,.14) 1px, transparent 1.4px) 0 0 / 9px 9px; overflow: hidden; position: relative;
    display: flex; justify-content: center; padding-top: 16px; box-shadow: inset 0 -1px 0 ${C.rule}; }
  .hv-toolshot img { width: 74%; height: auto; align-self: flex-start; border-radius: 4px; box-shadow: 0 2px 4px rgba(10,14,20,.08), 0 18px 34px rgba(10,14,20,.2); }
  .hv-toolbb { flex-direction: row !important; align-items: center; justify-content: center; gap: 10px; padding: 0 16px !important;
    background: ${LATTICE_GOLD} 0 0 / 40px 40px, radial-gradient(ellipse 70% 80% at 50% 50%, rgba(200,162,78,.16), transparent 70%), ${DARK}; }
  .hv-bbword { font-family: 'Cormorant Garamond',serif; font-weight: 700; font-style: italic; font-size: clamp(20px,1.5vw,28px); white-space: nowrap; text-shadow: 0 0 14px currentColor; }
  .hv-bbmark { width: 52%; flex: 0 0 auto; }
  .hv-pains .hv-bbmark { width: 48%; }
  .hv-bblab { display: flex; justify-content: space-between; margin-top: 10px; font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
  .hv-toolbody { padding: 20px 24px 24px; display: flex; flex-direction: column; flex: 1 1 auto; }
  .hv-tooltag { font-size: clamp(15px,1.1vw,21px); font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: ${T.gold.ink}; line-height: 1.2; }
  .hv-toolname { font-size: clamp(18px,1.35vw,26px); font-weight: 700; color: ${T.gold.ink}; line-height: 1.2; text-wrap: balance; }
  .hv-demo { position: fixed; left: 50%; bottom: 18px; transform: translateX(-50%); z-index: 90; padding: 10px 18px; border-radius: 999px; background: #0A0E14; color: ${T.gold.fill};
    font: 700 13px/1.3 'DM Sans',sans-serif; letter-spacing: .04em; box-shadow: 0 8px 24px rgba(10,14,20,.3); white-space: nowrap; }
  .hv-toolhead { display: flex; align-items: center; gap: 16px; margin-bottom: 14px; }
  @media (max-width: 600px) { .hv-toolhead { gap: 12px; } .hv-toolhead .tile { width: 50px !important; height: 50px !important; border-radius: 14px !important; } .hv-toolname { font-size: 16px; } }
  /* red FREE pill, as on acquisition.com's free trainings */
  .hv-free { text-align: center; margin: 0 0 14px; }
  .hv-free > span, .hv-datepill { display: inline-block; padding: 7px 18px 6px; border-radius: 999px; font: 800 clamp(14px,.95vw,17px)/1.2 'DM Sans',sans-serif;
    letter-spacing: .12em; text-transform: uppercase; color: #fff; background: linear-gradient(180deg,#E5534F 0%,#C23A36 100%);
    box-shadow: inset 0 1px 0 rgba(255,255,255,.28), 0 4px 12px rgba(194,58,54,.30); }
  .hv-datepill { letter-spacing: .04em; text-transform: none; padding: 7px 16px 6px; }
  /* hover: the tool's own page animation plays over its visual */
  .hv-anim { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; padding: 10px 14px; opacity: 0; pointer-events: none;
    background: #F2EEE6 radial-gradient(rgba(122,92,30,.12) 1px, transparent 1.4px) 0 0 / 9px 9px; transition: opacity .35s ease; }
  .hv-anim.on { opacity: 1; }
  .hv-anim .lv-svg { width: 100%; height: 100%; }
  .hv-minirep { position: absolute; inset: 0; display: flex; justify-content: center; align-items: flex-start; padding-top: 8px; overflow: hidden; }
  .hv-minirep-in { width: 460px; flex: 0 0 auto; transform-origin: top center; }
  @keyframes hv-rock { 0%, 100% { transform: rotate(0deg); } 25% { transform: rotate(-9deg); } 75% { transform: rotate(9deg); } }
  @keyframes hv-glow0 { 0%, 50%, 100% { opacity: .55; } 25% { opacity: 1; text-shadow: 0 0 22px currentColor; } }
  @keyframes hv-glow1 { 0%, 50%, 100% { opacity: .55; } 75% { opacity: 1; text-shadow: 0 0 22px currentColor; } }
  .hv-tool.playing .hv-bbmark { animation: hv-rock 3.6s ease-in-out infinite; }
  .hv-tool.playing .hv-bbword.w0 { animation: hv-glow0 3.6s ease-in-out infinite; }
  .hv-tool.playing .hv-bbword.w1 { animation: hv-glow1 3.6s ease-in-out infinite; }
  .hv-toolq { font-family: 'Cormorant Garamond',serif; font-weight: 700; font-size: clamp(30px,1.9vw,36px); line-height: 1.15; color: ${C.ink1}; text-wrap: balance; }
  .hv-toolso { font-size: clamp(16px,1.28vw,25.6px); line-height: 1.4; color: ${T.gold.ink}; font-style: italic; margin: 10px 0 20px; }
  .hv-wsside { display: flex; flex-direction: column; gap: 14px; }
  .hv-wscard { ${''}background: linear-gradient(180deg,#FFFEFB 0%,#F7F1E4 100%); border: 1px solid ${T.gold.fill}88; border-radius: 20px; padding: 22px 24px 24px;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.9), 0 0 30px ${T.gold.fill}26, 0 16px 34px rgba(10,14,20,.1); scroll-margin-top: 90px; }
  .hv-toolop { background: #F2EEE6; padding: 12px 14px; align-items: center; }
  .hv-toolop img { width: 100%; height: 100%; object-fit: contain; box-shadow: none; border-radius: 0; align-self: center; mix-blend-mode: multiply; }
  .hv-wsfan { position: relative; height: 250px; margin: 14px 0 6px; }
  .hv-wsp { position: absolute; top: 50%; left: 50%; width: 44%; height: auto; border-radius: 5px;
    box-shadow: 0 1px 2px rgba(10,14,20,.1), 0 18px 38px rgba(10,14,20,.22); transition: transform .5s cubic-bezier(.4,0,.2,1); }
  .hv-wsp.p0 { transform: translate(-98%, -50%) rotate(-9deg) scale(.88); }
  .hv-wsp.p2 { transform: translate(-2%, -50%) rotate(9deg) scale(.88); }
  .hv-wsp.p1 { transform: translate(-50%, -52%); z-index: 2; box-shadow: 0 1px 2px rgba(10,14,20,.1), 0 22px 46px rgba(10,14,20,.26), 0 0 30px rgba(200,162,78,.3); }
  @media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
    .hv-wscard:hover .hv-wsp.p0 { transform: translate(-110%, -50%) rotate(-13deg) scale(.88); }
    .hv-wscard:hover .hv-wsp.p2 { transform: translate(10%, -50%) rotate(13deg) scale(.88); }
  }
  .hv-books { width: 100%; height: 150px; object-fit: contain; display: block; margin-top: 10px; filter: drop-shadow(0 14px 22px rgba(10,14,20,.16)); }
  @media (prefers-reduced-motion: reduce) { .hv-rolltrack { animation: none; } .hv-roll { overflow-x: auto; } }

  /* FAQs: porcelain rows that glide open, as on /workshop-rh */
  .hv-faqi { margin-bottom: 12px; border-radius: 16px; background: linear-gradient(180deg,#FFFEFB 0%,#F7F2E8 100%); border: 1px solid #E6DFD1;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.9), 0 1px 2px rgba(10,14,20,.06), 0 10px 22px rgba(10,14,20,.08); transition: border-color .3s ease, box-shadow .3s ease, transform .3s ease; }
  .hv-faqb { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 14px; padding: 18px 20px 18px 24px; background: transparent; border: none;
    cursor: pointer; text-align: left; font-family: 'DM Sans',sans-serif; }
  .hv-faqq { font-size: clamp(15.5px,1.8vw,17.5px); font-weight: 600; color: ${C.ink1}; transition: color .25s ease; }
  .hv-chev { flex-shrink: 0; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: ${C.ink3};
    background: linear-gradient(180deg,#FFFEFB 0%,#F5EFE3 100%); border: 1px solid #E6DFD1; box-shadow: inset 0 1px 0 rgba(255,255,255,.95), 0 6px 14px rgba(10,14,20,.08); transition: color .25s ease, border-color .25s ease; }
  .hv-faqa { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows .45s cubic-bezier(.4,0,.2,1), opacity .35s ease; }
  .hv-faqa > div { overflow: hidden; min-height: 0; }
  .hv-faqi.open { border-color: ${T.gold.fill}88; box-shadow: inset 0 1px 0 rgba(255,255,255,.9), 0 0 26px ${T.gold.fill}2e, 0 12px 26px rgba(10,14,20,.09); }
  .hv-faqi.open .hv-faqa { grid-template-rows: 1fr; opacity: 1; }
  .hv-faqi.open .hv-faqq, .hv-faqi.open .hv-chev { color: ${T.gold.ink}; } .hv-faqi.open .hv-chev { border-color: ${T.gold.fill}88; }
  @media (hover: hover) and (pointer: fine) {
    .hv-faqi:hover { transform: translateY(-2px); border-color: ${T.gold.fill}88; }
    .hv-faqi:hover .hv-faqq, .hv-faqi:hover .hv-chev { color: ${T.gold.ink}; }
  }

  /* review strip */
  .hv-strip { padding: 6px 0 30px; }
  .hv-gver { display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; }
  .hv-ind { display: block; margin-top: 2px; }
  .hv-cap { margin-top: 18px; text-align: center; font-size: clamp(21px,1.45vw,27px); font-weight: 700; line-height: 1.25; color: ${C.ink1}; }
  .hv-capimg { display: block; width: 64px; height: 64px; border-radius: 50%; object-fit: cover; margin: 0 auto 10px; border: 3px solid #fff; box-shadow: 0 0 0 1px #E6DFD1, 0 6px 14px rgba(10,14,20,.14); }
  .hv-cap > span { display: block; margin-top: 4px; font-size: clamp(17px,1.2vw,23px); font-weight: 500; color: ${C.ink3}; }
  /* the rating pill */
  .hv-pill { position: relative; display: inline-flex; align-items: center; gap: 16px; padding: 11px 34px 11px 13px; border-radius: 999px; text-decoration: none; color: ${C.ink2};
    background: linear-gradient(180deg,#FFFFFF 0%,#FBF8F2 100%); border: 1px solid #E6DFD1;
    box-shadow: inset 0 1px 0 #fff, 0 1px 2px rgba(10,14,20,.05), 0 14px 34px -10px rgba(10,14,20,.20), 0 0 0 6px rgba(255,255,255,.45);
    transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease; }
  @media (hover: hover) and (pointer: fine) { a.hv-pill:hover { transform: translateY(-2px); border-color: ${T.gold.fill}88;
    box-shadow: inset 0 1px 0 #fff, 0 2px 4px rgba(10,14,20,.06), 0 20px 44px -12px rgba(10,14,20,.24), 0 0 0 6px rgba(255,255,255,.5), 0 0 30px ${T.gold.fill}40; } }
  .hv-faces { display: inline-flex; padding-left: 10px; }
  .hv-face { width: 52px; height: 52px; margin-left: -10px; border-radius: 50%; border: 3px solid #fff; display: inline-flex; align-items: center; justify-content: center; object-fit: cover;
    font: 700 16px/1 'DM Sans',sans-serif; letter-spacing: .02em; box-shadow: 0 2px 6px rgba(10,14,20,.14); }
  .hv-face.o { background: linear-gradient(160deg,#F6EBD0,#E7D3A2); color: ${T.gold.ink}; }
  .hv-face.g { background: linear-gradient(160deg,#DDF3E8,#B9E6D0); color: ${T.green.ink}; }
  .hv-pillrate { display: inline-flex; flex-direction: column; gap: 4px; padding-left: 18px; border-left: 1px solid ${C.ruleLight}; }
  .hv-pillrow { display: inline-flex; align-items: center; gap: 12px; }
  .hv-pillscore { font-family: 'Playfair Display',serif; font-size: 34px; font-weight: 700; line-height: 1; color: ${C.ink1}; }
  .hv-pillsub { font-size: 14.5px; color: ${C.ink3}; line-height: 1.2; }
  .hv-pillsub strong { color: ${C.ink1}; font-weight: 700; }
  .hv-pilltxt { display: inline-flex; flex-direction: column; gap: 5px; font-size: 16.5px; line-height: 1.2; }
  .hv-pilltxt strong { color: ${C.ink1}; font-weight: 700; }
  .hv-pill-slot { border-style: dashed; border-color: ${T.gold.fill}; }
  .hv-pill-slot .hv-pilltxt { color: ${T.gold.ink}; padding-left: 16px; border-left: 1px solid ${C.ruleLight}; }
  @media (max-width: 520px) { .hv-pill { gap: 12px; padding: 8px 20px 8px 10px; } .hv-face { width: 38px; height: 38px; font-size: 13px; } .hv-pillscore { font-size: 26px; } .hv-pillrate { padding-left: 12px; } .hv-pilltxt, .hv-pillsub { font-size: 13.5px; } }
  .hv-rating { display: inline-flex; align-items: center; gap: 10px; font-size: 14.5px; color: ${C.ink2}; text-decoration: none; }
  .hv-rating b { font-family: 'Playfair Display',serif; font-size: 22px; color: ${C.ink1}; }
  .hv-rating-slot { padding: 8px 16px; border: 1.5px dashed ${T.gold.fill}; border-radius: 999px; font-size: 13px; color: ${T.gold.ink}; background: rgba(255,255,255,.6); }
  .hv-fact { font-size: 14.5px; color: ${C.ink3}; } .hv-fact b { color: ${C.ink1}; font-weight: 700; }

  /* the film */
  .hv-film { position: relative; aspect-ratio: 16 / 9; border-radius: 22px; overflow: hidden; background: ${DARK};
    box-shadow: 0 0 0 1px rgba(200,162,78,.35), 0 0 46px rgba(200,162,78,.18), 0 30px 60px rgba(10,14,20,.25); }
  .hv-filmslot { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 20px;
    background-image: radial-gradient(ellipse at center, rgba(200,162,78,.16) 0%, transparent 62%); }
  .hv-play { display: inline-flex; align-items: center; justify-content: center; border-radius: 50%; padding-left: 4%;
    background: radial-gradient(circle at 35% 30%, #FFF6DC 0%, #E2C27A 45%, #B08A3A 100%);
    box-shadow: 0 0 0 6px rgba(200,162,78,.22), 0 10px 26px rgba(10,14,20,.35); transition: transform .25s ease; }
  .hv-film:hover .hv-play, .hv-learn:hover .hv-play, .hv-vid:hover .hv-play { transform: scale(1.06); }

  /* industries */
  .hv-marqwrap { overflow: hidden; padding: 6px 0 24px; margin-bottom: -18px;
    -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent); mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent); }
  .hv-marq { display: flex; width: max-content; animation: hv-marq 52s linear infinite; }
  @keyframes hv-marq { from { transform: translateX(0); } to { transform: translateX(-50%); } }
  @media (prefers-reduced-motion: reduce) { .hv-marq { animation: none; } }

  /* proof wall */
  .hv-wall { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; align-items: start; }
  .hv-wallcol { display: flex; flex-direction: column; gap: 20px; }
  .hv-wallcol > .hv-brick { margin-bottom: 0 !important; }
  @media (max-width: 1100px) { .hv-wall { grid-template-columns: 1fr 1fr; } .hv-wallcol:nth-child(3) { grid-column: 1 / -1; display: grid; grid-template-columns: 1fr 1fr; align-items: start; } }
  @media (max-width: 720px) { .hv-wall { grid-template-columns: 1fr; } .hv-wallcol:nth-child(3) { display: flex; } }
  .itw-track { display: grid; grid-auto-flow: column; grid-auto-columns: calc((100% - 40px) / 3); gap: 20px; overflow-x: auto; scroll-snap-type: x mandatory;
    margin-top: 38px; padding: 4px 2px 18px; scrollbar-width: none; }
  .itw-track::-webkit-scrollbar { display: none; }
  .itw-card { margin: 0; scroll-snap-align: start; background: #fff; border: 1px solid ${C.rule}; border-radius: 18px; overflow: hidden;
    box-shadow: 0 1px 2px rgba(10,14,20,.05), 0 12px 28px rgba(10,14,20,.08); display: flex; flex-direction: column; transition: transform .25s ease, box-shadow .25s ease; }
  @media (hover: hover) and (pointer: fine) { .itw-card:not(.slot):hover { transform: translateY(-3px); box-shadow: 0 0 26px ${T.gold.fill}40, 0 16px 34px rgba(10,14,20,.12); } }
  .itw-thumb { position: relative; display: flex; align-items: center; justify-content: center; aspect-ratio: 16 / 9; width: 100%; border: 0; padding: 0; cursor: pointer;
    background: ${DARK} center / cover; }
  .itw-card.slot .itw-thumb { cursor: default; background: repeating-linear-gradient(135deg, #F6F1E7 0 14px, #F1EADC 14px 28px); border-bottom: 1px dashed ${T.gold.fill}99; }
  .itw-rev { position: absolute; top: 12px; left: 12px; padding: 6px 12px 5px; border-radius: 999px; font: 700 14px/1 'DM Sans',sans-serif; color: ${T.gold.fill};
    background: linear-gradient(160deg,#141B26 0%,#0A0E14 72%); box-shadow: 0 4px 12px rgba(10,14,20,.25); }
  .itw-slotlab { position: absolute; bottom: 12px; left: 0; right: 0; text-align: center; font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: ${T.gold.ink}; }
  .itw-card figcaption { padding: 16px 18px 18px; display: flex; flex-direction: column; gap: 8px; }
  .itw-card q { font: 600 clamp(17px,1.15vw,21px)/1.4 'DM Sans',sans-serif; color: ${C.ink1}; quotes: "“" "”"; }
  .itw-card.slot q { color: ${C.ink3}; font-style: italic; }
  .itw-card figcaption span { font-size: clamp(14px,.95vw,16.5px); color: ${C.ink3}; }
  .itw-arrows { display: flex; justify-content: center; gap: 12px; margin-top: 10px; }
  .itw-arrows button { width: 48px; height: 48px; border-radius: 50%; border: 1px solid ${C.rule}; background: #fff; font-size: 22px; color: ${C.ink1}; cursor: pointer;
    box-shadow: 0 2px 8px rgba(10,14,20,.08); transition: border-color .2s ease, box-shadow .2s ease, opacity .2s ease; }
  .itw-arrows button:hover:not(:disabled) { border-color: ${T.gold.fill}; box-shadow: 0 0 16px ${T.gold.fill}55; }
  .itw-arrows button:disabled { opacity: .35; cursor: default; }
  .itw-photos { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-top: 34px; }
  .itw-photos img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 14px; display: block; box-shadow: 0 10px 24px rgba(10,14,20,.1); }
  .itw-disc { font-size: clamp(13px,.85vw,15px); color: ${C.ink4}; text-align: center; max-width: 1100px; margin: 26px auto 0; line-height: 1.6; }
  .itw-modal { position: fixed; inset: 0; z-index: 1000; background: rgba(10,14,20,.88); display: flex; align-items: center; justify-content: center; padding: 70px 24px 24px; }
  .itw-x { position: absolute; top: 18px; right: 20px; background: none; border: 0; cursor: pointer; padding: 8px; }
  .itw-mbox { width: min(1120px, 100%); }
  .itw-player { position: relative; aspect-ratio: 16 / 9; background: #000; border-radius: 6px; overflow: hidden; }
  .itw-player iframe, .itw-player video { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; object-fit: contain; background: #000; }
  .itw-unmute { position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%); width: min(520px, 70%); padding: 32px 20px; border: 0; border-radius: 18px; cursor: pointer;
    background: rgba(10,14,20,.55); backdrop-filter: blur(4px); color: #fff; display: flex; flex-direction: column; align-items: center; gap: 6px; }
  .itw-unmute b { font: 700 clamp(20px,2.2vw,34px)/1.15 'DM Sans',sans-serif; } .itw-unmute span { font: 600 clamp(16px,1.6vw,26px)/1.2 'DM Sans',sans-serif; color: ${T.gold.fill}; }
  .itw-mcap { color: #fff; font-size: 17px; margin-top: 14px; } .itw-mcap b { font-weight: 700; }
  .itw-mdisc { color: rgba(255,255,255,.75); font-size: 13.5px; line-height: 1.5; margin: 8px 0 0; }
  @media (max-width: 1100px) { .itw-track { grid-auto-columns: calc((100% - 20px) / 2); } .itw-photos { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 640px) { .itw-track { grid-auto-columns: 86%; } }
  .hv-brick { break-inside: avoid; margin-bottom: 20px !important; display: block; }
  .hv-slot { break-inside: avoid; margin-bottom: 20px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;
    padding: 22px; border-radius: 16px; border: 1.5px dashed ${T.gold.fill}99; background: rgba(255,255,255,.5); }
  .hv-vid { position: relative; aspect-ratio: 9 / 14; border-radius: 16px; overflow: hidden; background: ${DARK} center / cover; display: flex !important; align-items: center; justify-content: center; text-decoration: none; }
  .hv-vidcap { position: absolute; left: 0; right: 0; bottom: 0; padding: 40px 16px 14px; font-size: 13px; color: #E8ECF1; background: linear-gradient(transparent, rgba(10,14,20,.8)); }
  .hv-vidcap b { display: block; font-size: 15px; }

  @media (max-width: 1100px) { .hv-grid4 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 980px) {
    .hv-split { flex-direction: column !important; align-items: stretch !important; }
    .hv-split.rev { flex-direction: column-reverse !important; }
    .hv-vis { width: 100% !important; max-width: 560px; margin: 0 auto; }
    .hv-photo { align-self: center; }
    .hv-grid3 { grid-template-columns: 1fr; }
    .hv-path { gap: 30px; }
    .hv-arrow { right: auto; left: 50%; top: auto; bottom: -27px; transform: translateX(-50%) rotate(90deg); }
    .hv-help { grid-template-columns: 1fr; }
    .hv-wsside { max-width: 560px; width: 100%; margin: 0 auto; }
    .hv-herocopy { padding-top: 0 !important; }
    .hv-painhead { align-items: flex-start; }
  }
  @media (max-width: 640px) {
    .hv-grid2, .hv-grid4 { grid-template-columns: 1fr; }
    .hv-ctas > * { width: 100%; }
    .hv-f50 { flex-direction: column; align-items: flex-start !important; }
    .hv-tool { width: 78cqw; }
    .hv-painnav { display: none; }
    .hv-pain { min-height: 210px; }
  }
`;

/* Review preview: the page as it would look with 15 five-star Google reviews. */
export const HomeV2Demo15 = () => <HomeV2 demoGoogle={{ rating: 5, count: 15 }} />;

/* Shared with the Free Tools page so both read as one site. */
export { ToolCard, Tick, WS_TICKS, nextWorkshop, LATTICE_GOLD, Head, Sec, H1, H2, H3, EM, P, CSS as HOME_CSS };
