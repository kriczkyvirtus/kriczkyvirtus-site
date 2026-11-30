import { useEffect, useRef, useState } from "react";
import { SitePage, SiteNav, SiteFooter, wrap, SKOOL } from "./SiteChrome.jsx";
import RoadmapSystem from "./RoadmapSystem";
import BarbellMark from "./BarbellMark.jsx";
import { WORKSHOPS } from "./workshopEvents.js";
import { C, T, DARK, glow, CARD, KICKER, Num, HaloButton } from "./CreamKit.jsx";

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

/* Google Business Profile. rating e.g. 5.0, count e.g. 23, url = the "read reviews" link. */
const GOOGLE = { rating: null, count: null, url: null };

/* The workshop film. src: a YouTube/Vimeo embed URL or an .mp4; poster: a still. */
const VSL = { src: null, poster: null };

/* Verbatim Google reviews, business side only.
   { name: "Phil C.", business: "Clean Peak Landscaping", industry: "Landscaping", text: "…", stars: 5, url: "…" } */
const REVIEWS = [];

/* { name, business, industry, poster: "/img/…jpg", src: "embed or .mp4 URL" } */
const VIDEO_TESTIMONIALS = [];

/* { src: "/img/workshop/photos/…jpg", alt: "Owners working through Station 02" } */
const WORKSHOP_PHOTOS = [];

/* Case study breakdowns and trainings. href null = not published yet. */
/* The next workshop with a date that hasn't passed - read from workshopEvents.js. */
const nextWorkshop = () => {
  const today = new Date().toISOString().slice(0, 10);
  return WORKSHOPS.find(w => w.date && w.date >= today) || null;
};

/* ── type ── */
const H1 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.04, letterSpacing: "-.02em", margin: 0, fontSize: "clamp(40px,5.4vw,74px)", textWrap: "balance" };
const H2 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.05, letterSpacing: "-.015em", margin: "0 0 16px", fontSize: "clamp(34px,4.6vw,58px)", textWrap: "balance" };
const H3 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.15, margin: 0, fontSize: "clamp(22px,2.2vw,27px)" };
const EM = { fontStyle: "italic", fontWeight: 500, color: T.gold.ink };
const P = { fontSize: "clamp(15.5px,1.6vw,17.5px)", lineHeight: 1.7, color: C.ink2, margin: 0 };
const LABEL = { fontSize: 11, fontWeight: 700, letterSpacing: ".16em", textTransform: "uppercase" };

const Sec = ({ id, children, style }) => (
  <section id={id} style={{ padding: "clamp(50px,7vw,104px) 0", scrollMarginTop: 80, ...style }}>{children}</section>
);
const Head = ({ kicker, children, sub, center, maxW = 860 }) => (
  <div style={{ textAlign: center ? "center" : "left", maxWidth: center ? maxW : "none", margin: center ? "0 auto" : 0 }}>
    {kicker && <div style={KICKER}>{kicker}</div>}
    <h2 style={H2}>{children}</h2>
    {sub && <p style={{ ...P, maxWidth: 720, margin: center ? "0 auto" : 0 }}>{sub}</p>}
  </div>
);
const Tile = ({ src, size = 56, tone }) => (
  <span className="tile" style={{ width: size, height: size, borderRadius: Math.round(size * 0.27), ...(tone ? { borderColor: `${tone.fill}66` } : {}) }}>
    <img src={src} alt="" width={Math.round(size * 0.68)} height={Math.round(size * 0.68)} draggable="false" style={{ display: "block" }} /></span>
);
const SoftButton = ({ href, children }) => (
  <a href={href} className="pbtn" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "18px 30px", borderRadius: 999,
    fontSize: 16, fontWeight: 700, textDecoration: "none", color: C.ink1 }}>{children}</a>
);
const TextLink = ({ href, children }) => (
  <a href={href} className="tlink" style={{ fontSize: 14.5, fontWeight: 700, color: T.gold.ink, textDecoration: "none" }}>{children} <span aria-hidden="true">&rarr;</span></a>
);
const Stars = ({ n = 5, size = 16, color = "#C8A24E" }) => (
  <span style={{ display: "inline-flex", gap: 2 }} aria-label={`${n} out of 5 stars`}>
    {[0, 1, 2, 3, 4].map(i => (
      <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2.6l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill={i < n ? color : "none"} stroke={color} strokeWidth="1.4" strokeLinejoin="round" /></svg>
    ))}
  </span>
);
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

const PATH = [
  { n: "01", tone: T.gold, icon: "/icons/reinvest-harvest/c1.png", tag: "Free · about 7 minutes",
    t: "Take the Reinvest or Harvest Scorecard",
    d: "Find out whether your next dollar of profit should go back into the business or out to you, and what to fix first. So you stop deciding on gut feel.",
    href: "/reinvest-harvest", cta: "Take the scorecard" },
  { n: "02", tone: T.gold, icon: "/icons/reinvest-harvest/c3.png", tag: "In person · one afternoon",
    t: "Come to a Reinvest or Harvest Workshop",
    d: "Spend one afternoon on your own numbers alongside owners at your stage and leave with a written 90-day plan. So next quarter goes to the moves that matter, not the loudest fire.",
    href: "/workshop-rh", cta: "See the workshop" },
  { n: "03", tone: T.green, icon: "/icons/roadmap-system/get-green.png", tag: "One to one · 60 minutes",
    t: "Book your Execution Debrief",
    d: "Decide what gets done first and how you’ll know it’s working week by week. So your plan doesn’t stall in the first month, when most plans quietly stop.",
    href: null, cta: "Booked at the workshop",
    after: "From there, the Owner’s Office keeps your business, wealth and tax strategy on one aligned plan, one 90-day sprint at a time." },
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
   "With the free scorecard if you want an answer today, or with a workshop if you’d rather work on your real numbers in a room of owners. Both lead to the same 90-day plan."],
  ["Is this right for me?",
   "It fits if you’re doing roughly $1M–$10M+ a year, you’re profitable, and you want the business and your personal wealth working as one plan, executed 90 days at a time. It isn’t a fit if you want quick tax tips, would rather not share real numbers, or want someone to hand you a plan and leave."],
  ["Is the workshop really free?",
   "The first two workshops are free. A $250 deposit holds your seat, and you get it back in full when you walk in. After those, seats are $2,000 per workshop."],
  ["I’m not near West Chester. Can I still work with you?",
   "Yes. The workshops are in person for now. Owners anywhere can book a free working session by video, or join the Virtus Collective community online."],
  ["Do I have to become a wealth client?",
   "No. Wealth management runs through a separate firm and is entirely optional. Nothing about the workshop, the Collective or Clarity Partner depends on it."],
];

/* ═══════════════════ HERO VISUAL: three strategies, one plan ═══════════════════
   Business, Wealth and Tax Strategy, each in its porcelain tile, orbit the plan
   clockwise. Hover (or tap) and all three fold in behind the centre tile, which
   grows to fill the ring: three strategies, one plan. Everything moves in one rAF
   loop through refs, paused off screen; reduced motion gets no orbit and no easing. */

const NODES = [
  { a: -150, name: "Business Strategy", tone: T.gold,  icon: "/icons/strategy/business.png" },
  { a: -30,  name: "Wealth Strategy",   tone: T.green, icon: "/icons/reinvest-harvest/dims/p1.png" },
  { a: 90,   name: "Tax Strategy",      tone: T.green, icon: "/icons/reinvest-harvest/dims/p4.png" },
];
const VB = { w: 520, h: 500, cx: 260, cy: 250, ring: 176 };
const ORBIT_DEG_PER_S = 6;   /* one turn a minute */

function OnePlan() {
  const ref = useRef(null), center = useRef(null), ring = useRef(null);
  const nodes = useRef([]), lines = useRef([]), glows = useRef([]), dots = useRef([]);
  const [open, setOpen] = useState(false);          /* true = folded into one plan */
  const want = useRef(0);
  useEffect(() => { want.current = open ? 1 : 0; }, [open]);

  useEffect(() => {
    const el = ref.current; if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = 0, seen = true, angle = 0, k = 0, t0 = performance.now();
    const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    const frame = now => {
      const dt = Math.min(64, now - (last || now)); last = now;
      if (!still) angle += ORBIT_DEG_PER_S * dt / 1000;
      k = still ? want.current : k + (want.current - k) * Math.min(1, dt / 240);
      if (Math.abs(k - want.current) < .002) k = want.current;
      const e = ease(k);
      const W = el.offsetWidth, s = W / VB.w;
      const n0 = nodes.current[0];
      const tile = n0 ? n0.firstChild.offsetHeight : 80, pill = n0 ? n0.lastChild.offsetHeight : 30, pw = n0 ? n0.lastChild.offsetWidth : 130;
      const below = (tile / 2 + 10 + pill) / s, side = (pw / 2) / s;
      const R = Math.max(110, Math.min(VB.ring, VB.cy - below - 2, VB.cx - side - 4));
      if (ring.current) ring.current.setAttribute("r", R.toFixed(1));
      NODES.forEach((n, i) => {
        const rad = (n.a + angle) * Math.PI / 180, r = R * (1 - e);
        const x = VB.cx + r * Math.cos(rad), y = VB.cy + r * Math.sin(rad);
        const nd = nodes.current[i];
        if (nd) {
          nd.style.left = `${(x / VB.w) * 100}%`; nd.style.top = `${(y / VB.h) * 100}%`;
          nd.style.opacity = (1 - e * 1.15 < 0 ? 0 : 1 - e * 1.15).toFixed(3);
          nd.style.transformOrigin = `50% ${tile / 2}px`;
          nd.style.transform = `translate(-50%, -${tile / 2}px) scale(${(1 - .45 * e).toFixed(3)})`;
        }
        /* a gentle swirl from tile to centre */
        const cr = (n.a + angle - 38) * Math.PI / 180;
        const qx = VB.cx + R * .55 * Math.cos(cr), qy = VB.cy + R * .55 * Math.sin(cr);
        const d = `M${x.toFixed(1)} ${y.toFixed(1)} Q ${qx.toFixed(1)} ${qy.toFixed(1)}, ${VB.cx} ${VB.cy}`;
        lines.current[i]?.setAttribute("d", d); glows.current[i]?.setAttribute("d", d);
        lines.current[i]?.setAttribute("stroke-opacity", (.75 * (1 - e)).toFixed(3));
        glows.current[i]?.setAttribute("stroke-opacity", (.28 * (1 - e)).toFixed(3));
        [0, 1, 2].forEach(j => {
          const c = dots.current[i * 3 + j]; if (!c) return;
          if (still) { c.setAttribute("opacity", "0"); return; }
          const p = ((now - t0) / 3600 + j / 3) % 1, q = ease(p);
          const bx = (1 - q) * (1 - q) * x + 2 * (1 - q) * q * qx + q * q * VB.cx;
          const by = (1 - q) * (1 - q) * y + 2 * (1 - q) * q * qy + q * q * VB.cy;
          c.setAttribute("cx", bx.toFixed(1)); c.setAttribute("cy", by.toFixed(1));
          c.setAttribute("opacity", ((1 - e) * Math.min(1, p * 6, (1 - p) * 6)).toFixed(3));
        });
      });
      const ct = center.current;
      if (ct) {
        const tl = ct.firstChild, pl = ct.lastChild;
        const target = (R * 2 * .39) * s, S = 1 + Math.max(0, target / tl.offsetHeight - 1) * e;
        const drop = (pl.offsetHeight - 16) / 2;     /* keep tile + pill centred as it grows */
        ct.style.transform = `translate(-50%, -50%) translateY(${(-drop * (S - 1)).toFixed(1)}px) scale(${S.toFixed(3)})`;
      }
      raf = seen ? requestAnimationFrame(frame) : 0;
    };
    const io = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([en]) => {
      seen = en.isIntersecting;
      if (seen && !raf) { last = 0; raf = requestAnimationFrame(frame); }
    }, { threshold: 0.05 });
    io?.observe(el);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io?.disconnect(); };
  }, []);

  const hoverable = useRef(false);
  return (
    <div ref={ref} className={`hv-plan${open ? " folded" : ""}`} role="img" tabIndex={0}
      aria-label="Business Strategy, Wealth Strategy and Tax Strategy orbiting and folding into One Plan"
      onPointerEnter={e => { if (e.pointerType === "mouse") { hoverable.current = true; setOpen(true); } }}
      onPointerLeave={e => { if (e.pointerType === "mouse") setOpen(false); }}
      onClick={() => { if (!hoverable.current) setOpen(o => !o); }}
      onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(o => !o); } }}
      onBlur={() => setOpen(false)}>
      <svg viewBox={`0 0 ${VB.w} ${VB.h}`} preserveAspectRatio="xMidYMid meet" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} aria-hidden="true">
        <defs>
          <pattern id="hvdots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="1.2" cy="1.2" r="1.1" fill="#C9BFA9" opacity=".55" /></pattern>
          <radialGradient id="hvglow"><stop offset="0%" stopColor="#C8A24E" stopOpacity=".38" /><stop offset="100%" stopColor="#C8A24E" stopOpacity="0" /></radialGradient>
          <radialGradient id="hvfade"><stop offset="55%" stopColor="#000" stopOpacity="1" /><stop offset="100%" stopColor="#000" stopOpacity="0" /></radialGradient>
          <mask id="hvmask"><rect width={VB.w} height={VB.h} fill="url(#hvfade)" /></mask>
        </defs>
        <rect width={VB.w} height={VB.h} fill="url(#hvdots)" mask="url(#hvmask)" />
        <circle cx={VB.cx} cy={VB.cy} r="170" fill="url(#hvglow)" className="hv-glow" />
        <circle cx={VB.cx} cy={VB.cy} r="108" fill="none" stroke="#C8A24E" strokeOpacity=".35" strokeDasharray="2 7" className="hv-spin" />
        <circle ref={ring} cx={VB.cx} cy={VB.cy} r={VB.ring} fill="none" stroke="#C9C2B4" strokeOpacity=".8" strokeWidth="1.2" />
        {NODES.map((n, i) => (
          <g key={n.name}>
            <path ref={el => (glows.current[i] = el)} fill="none" stroke={n.tone.fill} strokeOpacity=".28" strokeWidth="7" strokeLinecap="round" />
            <path ref={el => (lines.current[i] = el)} fill="none" stroke={n.tone.ink} strokeOpacity=".75" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="1 6" />
            {[0, 1, 2].map(j => <circle key={j} ref={el => (dots.current[i * 3 + j] = el)} r="4" opacity="0" fill={n.tone.fill} stroke="#fff" strokeWidth="1.2" />)}
          </g>
        ))}
      </svg>
      {NODES.map((n, i) => (
        <div key={n.name} ref={el => (nodes.current[i] = el)} className="hv-node">
          <span className="tile hv-ntile" style={{ borderColor: `${n.tone.fill}77`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.9), 0 10px 22px rgba(10,14,20,.14), 0 0 22px ${n.tone.fill}40` }}>
            <img src={n.icon} alt="" draggable="false" /></span>
          <span className="hv-nlabel">{n.name}</span>
        </div>
      ))}
      <div ref={center} className="hv-center" style={{ left: "50%", top: `${(VB.cy / VB.h) * 100}%` }}>
        <span className="tile hv-ctile"><img src="/icons/roadmap-system/shield.png" alt="" draggable="false" /></span>
        <span className="hv-clabel"><b>One Plan</b><span>The Owner&rsquo;s Office</span></span>
      </div>
    </div>
  );
}


/* ═══════════════════ PAGE ═══════════════════ */

export default function HomeV2() {
  const next = nextWorkshop();
  const [openQ, setOpenQ] = useState(null);
  const painRef = useRef(null);
  const painBy = (dir) => {
    const el = painRef.current; if (!el) return;
    const card = el.querySelector(".hv-pain");
    el.scrollBy({ left: dir * ((card ? card.offsetWidth : 320) + 20), behavior: "smooth" });
  };
  const toWorkshop = (e) => { e.preventDefault(); window.location.href = "/workshop-rh"; };

  const hasGoogle = GOOGLE.rating && GOOGLE.count;
  const vslEmbed = VSL.src && /youtube|vimeo/.test(VSL.src);

  /* the proof wall: real items first, then (review build only) the empty slots */
  const wall = [
    { kind: "quote" },
    ...REVIEWS.map(r => ({ kind: "review", r })),
    ...VIDEO_TESTIMONIALS.map(v => ({ kind: "video", v })),
    ...WORKSHOP_PHOTOS.map(p => ({ kind: "photo", p })),
  ];
  if (PLACEHOLDERS) {
    const fill = [["photo", "4 / 3"], ["review"], ["video", "9 / 13"], ["review"], ["photo", "1 / 1"], ["review"], ["photo", "16 / 10"]];
    fill.forEach(([kind, ar]) => {
      const have = kind === "review" ? REVIEWS.length : kind === "video" ? VIDEO_TESTIMONIALS.length : WORKSHOP_PHOTOS.length;
      if (!have) wall.push({ kind: `slot-${kind}`, ar });
    });
  }

  return (
    <SitePage css={CSS}>
      <SiteNav />

      {/* ── HERO ── */}
      <Sec style={{ paddingTop: "clamp(30px,4.6vw,66px)", paddingBottom: "clamp(30px,4vw,54px)" }}>
        <div style={{ ...wrap, display: "flex", gap: "clamp(28px,5vw,80px)", alignItems: "center" }} className="hv-split">
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
            <div style={KICKER}>For owners doing $1M–$10M a year</div>
            <h1 style={H1}>Your business, wealth and tax strategies should compound together, <span style={EM}>not silently sabotage each other.</span></h1>
            <p style={{ ...P, fontSize: "clamp(17px,1.8vw,20.5px)", lineHeight: 1.55, marginTop: 24, maxWidth: 640 }}>
              We build all three into an aligned plan.<a href="#notes" className="hv-fn" aria-label="Note 1: who does what">1</a> So every dollar you reinvest has a reason behind it, and your freedom grows alongside the company instead of waiting on it.
            </p>
            <div className="hv-ctas" style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 32 }}>
              <HaloButton href="/workshop-rh">Reserve a workshop seat</HaloButton>
              <SoftButton href="/reinvest-harvest">Take the free scorecard</SoftButton>
            </div>
            <div className="ppill" style={{ marginTop: 26, height: 40, padding: "0 16px 0 12px", fontSize: 13.5, color: T.gold.ink, borderColor: `${T.gold.fill}88`, whiteSpace: "normal", textAlign: "left" }}>
              <span className="gem" style={{ background: `radial-gradient(circle at 35% 30%, #fff 0%, ${T.gold.fill} 45%, ${T.gold.ink} 100%)`, boxShadow: `0 0 8px ${T.gold.fill}aa` }} />
              {next ? <>Next workshop: {next.short} &middot; West Chester, PA &middot; 20 seats</> : <>Next workshop date announced soon &middot; <a href="/free-session" className="hv-pilla">Book a call meanwhile</a></>}
            </div>
          </div>
          <div style={{ flex: "0 0 auto", width: "min(46%, 600px)" }} className="hv-vis"><OnePlan /></div>
        </div>
      </Sec>

      {/* ── REVIEW STRIP ── */}
      {(hasGoogle || PLACEHOLDERS) && <div className="hv-strip">
        <div style={{ ...wrap, display: "flex", alignItems: "center", justifyContent: "center", gap: "14px 40px", flexWrap: "wrap" }}>
          {hasGoogle ? (
            <a href={GOOGLE.url || "#proof"} className="hv-rating" target={GOOGLE.url ? "_blank" : undefined} rel="noopener noreferrer">
              <Stars n={Math.round(GOOGLE.rating)} size={18} />
              <b>{GOOGLE.rating.toFixed(1)}</b><span>on Google &middot; {GOOGLE.count} reviews</span>
            </a>
          ) : PLACEHOLDERS ? (
            <span className="hv-rating hv-rating-slot"><Stars n={0} size={18} /><span>Google rating and review count appear here once reviews are in</span></span>
          ) : null}
        </div>
      </div>}

      {/* ── WATCH (the VSL) ── */}
      {(VSL.src || PLACEHOLDERS) && (
        <Sec id="watch">
          <div style={{ ...wrap, maxWidth: 1240 }}>
            <Head kicker="Watch" center
              sub="One afternoon, a room full of owners, their own real numbers. Watch owners walk in unsure where their next dollar should go, and walk out with a 90-day plan they believe in.">
              See what happens <span style={EM}>in the room</span>
            </Head>
            <div className="hv-film" style={{ marginTop: 34 }}>
              {VSL.src ? (vslEmbed
                ? <iframe src={VSL.src} title="Inside the Reinvest or Harvest Workshop" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }} />
                : <video src={VSL.src} poster={VSL.poster || undefined} controls playsInline preload="metadata" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />)
              : (
                <div className="hv-filmslot">
                  <Play size={84} />
                  <div style={{ ...LABEL, color: T.gold.fill, marginTop: 22 }}>Video placeholder</div>
                  <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(22px,2.6vw,30px)", color: "#E8ECF1", marginTop: 8, textAlign: "center" }}>
                    Inside the Reinvest or Harvest Workshop</div>
                  <div style={{ fontSize: 14, color: "#8B95A5", marginTop: 6 }}>Footage from the first workshop goes here</div>
                </div>
              )}
            </div>
          </div>
        </Sec>
      )}

      {/* ── INDUSTRIES ── */}
      <div style={{ padding: "0 0 clamp(40px,6vw,80px)" }}>
        <p style={{ ...LABEL, color: C.ink3, textAlign: "center", margin: "0 0 22px", letterSpacing: ".2em" }}>Industries of owners we have helped</p>
        <div className="hv-marqwrap">
          <div className="hv-marq">
            {[0, 1].map(pass => (
              <div key={pass} style={{ display: "flex", flexShrink: 0 }} aria-hidden={pass === 1}>
                {SECTORS.map(([name, d]) => (
                  <div key={name} style={{ display: "flex", alignItems: "center", gap: 12, padding: "0 30px", whiteSpace: "nowrap" }}>
                    <Tile src={`/img/icons/${d}-light.svg`} size={50} />
                    <span style={{ fontSize: 16, fontWeight: 500, color: C.ink1 }}>{name}</span>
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
              sub="Most owners recognize three or four of these. Each one is a sign the business, the wealth and the tax strategy are running separately.">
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
            <div key={b} className="hv-pain">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <Tile src="/icons/roadmap-system/pain.png" size={46} />
                <span className="hv-painnum">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <p className="hv-paint">{a}<span>{b}</span>{c}</p>
            </div>
          ))}
          <div className="hv-pain hv-painend">
            <p className="hv-paint" style={{ marginTop: 0 }}>If this is you, <span>start here.</span></p>
            <p style={{ ...P, fontSize: 15 }}>Seven minutes tells you where your next dollar should go, and what to fix first.</p>
            <div style={{ marginTop: "auto" }}><TextLink href="/reinvest-harvest">Take the free scorecard</TextLink></div>
          </div>
        </div>
      </Sec>

      {/* ── THE ROADMAP ── */}
      <Sec id="roadmap" style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <Head kicker="The Owner’s Virtus Roadmap" center
            sub="Six stations, from where you are today to work being optional. Knowing which one you’re at tells you what to work on now and what can wait, so you stop paying for problems you don’t have yet.">
            One Aligned Roadmap for The Business <span style={EM}>and Your Wealth</span>
          </Head>
          <div style={{ marginTop: "clamp(18px,3vw,34px)" }}><RoadmapSystem onCta={toWorkshop} /></div>
        </div>
      </Sec>

      {/* ── HOW IT STARTS (the workshop is step 02) ── */}
      <Sec id="start" style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <Head kicker="How it starts" center sub="Three steps that take you from guessing to a plan you trust. Most owners start with the scorecard; some come straight to a workshop.">
            From your first answer to <span style={EM}>a plan you run</span>
          </Head>
          <div className="hv-steps" style={{ marginTop: 42 }}>
            {PATH.map((s, i) => {
              const big = i === 1;
              return (
              <div key={s.n} id={i === 1 ? "workshop" : i === 2 ? "office" : undefined}
                className={`lift hv-step${big ? " big" : ""}`} style={{ ...glow(s.tone, big), padding: big ? "30px 32px 28px" : "28px 28px 26px", display: "flex", flexDirection: "column", position: "relative" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <Num n={s.n} t={s.tone} size={40} />
                  <Tile src={s.icon} size={56} />
                </div>
                {i === 0 && (
                  <div className="hv-bb">
                    <div className="hv-bbmark"><BarbellMark /></div>
                    <div className="hv-bblab"><span style={{ color: T.gold.fill }}>Reinvest</span><span>The Owner&rsquo;s Wealth Barbell</span><span style={{ color: T.green.fill }}>Harvest</span></div>
                  </div>
                )}
                {big && (
                  <img src="/img/workshop/books-cream.webp" alt="The Reinvest or Harvest workbook and Sprint Ledger" width="1000" height="800" loading="lazy" className="hv-books" />
                )}
                <div style={{ ...LABEL, color: s.tone.ink, margin: "18px 0 6px" }}>{s.tag}</div>
                <div style={{ ...H3, marginBottom: 8 }}>{s.t}</div>
                <p style={{ ...P, fontSize: 15.5, marginBottom: 18 }}>{s.d}</p>
                {big && (
                  <>
                    <ul style={{ listStyle: "none", margin: "0 0 16px", padding: 0 }}>{LEAVE_WITH.map(([t]) => <Tick key={t}>{t}</Tick>)}</ul>
                    <div style={{ ...LABEL, color: T.gold.ink, marginBottom: 4 }}>
                      {next ? `Next workshop · ${next.long} · West Chester, PA` : "Next workshop · date announced soon"}</div>
                    <p style={{ ...P, fontSize: 14.5, marginBottom: 20 }}>The first two workshops are free. A $250 deposit holds your seat, and you get it back when you walk in.</p>
                    <div><HaloButton href="/workshop-rh">Reserve your seat</HaloButton></div>
                    <div className="hv-alt">
                      <div style={{ ...LABEL, color: C.ink3, marginBottom: 8 }}>Not local, or no date that works?</div>
                      <TextLink href="/free-session">Book a free working session by video</TextLink>
                      <a href={SKOOL} className="tlink" target="_blank" rel="noopener noreferrer" style={{ fontSize: 15, fontWeight: 700, color: C.ink1, textDecoration: "none" }}>
                        Join the Virtus Collective community <span aria-hidden="true" style={{ color: T.gold.ink }}>&rarr;</span></a>
                    </div>
                  </>
                )}
                {!big && <div style={{ marginTop: "auto" }}>
                  {s.after && <p style={{ ...P, fontSize: 14.5, color: C.ink3, marginBottom: 14, paddingTop: 14, borderTop: `1px solid ${C.ruleLight}` }}>{s.after}</p>}
                  {s.href ? <TextLink href={s.href}>{s.cta}</TextLink>
                          : <span style={{ fontSize: 13.5, fontWeight: 600, color: C.ink3 }}>{s.cta}</span>}
                </div>}
              </div>
            ); })}
          </div>
        </div>
      </Sec>

      {/* ── PROOF WALL ── */}
      <Sec id="proof" style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <Head kicker="Don’t take our word for it" center
            sub="Reviews, videos and photos from owners who’ve sat in the room, exactly as they came in.">
            Owners who&rsquo;ve <span style={EM}>been in the room</span>
          </Head>
          {(hasGoogle || PLACEHOLDERS) && (
            <div style={{ display: "flex", justifyContent: "center", marginTop: 22 }}>
              {hasGoogle
                ? <span className="hv-rating"><Stars n={Math.round(GOOGLE.rating)} size={18} /><b>{GOOGLE.rating.toFixed(1)}</b><span>on Google &middot; {GOOGLE.count} reviews</span></span>
                : <span className="hv-rating hv-rating-slot"><Stars n={0} size={18} /><span>Google rating appears here</span></span>}
            </div>
          )}
          <div className="hv-wall" style={{ marginTop: 34 }}>
            {wall.map((item, k) => {
              if (item.kind === "quote") return (
                <figure key="phil" className="hv-brick" style={{ ...CARD, margin: 0, padding: "26px 26px 22px" }}>
                  <Stars size={15} />
                  <blockquote style={{ margin: "12px 0 0", fontFamily: "'Cormorant Garamond',serif", fontSize: 21, lineHeight: 1.42, color: C.ink2, fontStyle: "italic" }}>
                    &ldquo;Within 9 months of working with Edward we have implemented two core improvements in our business and both our revenue and profit are on track now to be up ~50% compared to last year. He also helped us see that we still have a Profit Gap of $300K per year we are leaving on the table that we are actively working to close so we can attract and retain better talent.&rdquo;
                  </blockquote>
                  <figcaption style={{ marginTop: 14, fontSize: 13.5, fontWeight: 700, color: C.ink1 }}>Phil C.
                    <span style={{ display: "block", fontWeight: 500, color: C.ink3, marginTop: 2 }}>$3.0M revenue &middot; Home Services &middot; Kriczky Virtus client</span></figcaption>
                </figure>
              );
              if (item.kind === "review") { const r = item.r; return (
                <figure key={`r${k}`} className="hv-brick" style={{ ...CARD, margin: 0, padding: "22px 24px" }}>
                  <Stars n={r.stars || 5} size={15} />
                  <blockquote style={{ margin: "10px 0 0", fontSize: 15, lineHeight: 1.65, color: C.ink2 }}>{r.text}</blockquote>
                  <figcaption style={{ marginTop: 12, fontSize: 13.5, fontWeight: 700, color: C.ink1 }}>{r.name}
                    <span style={{ display: "block", fontWeight: 500, color: C.ink3, marginTop: 2 }}>Verified Google review{r.industry ? ` · ${r.industry}` : ""}</span></figcaption>
                </figure>); }
              if (item.kind === "video") { const v = item.v; return (
                <a key={`v${k}`} href={v.src} target="_blank" rel="noopener noreferrer" className="hv-brick hv-vid" style={{ backgroundImage: v.poster ? `url(${v.poster})` : undefined }}>
                  <Play size={56} /><span className="hv-vidcap"><b>{v.name}</b>{v.business}{v.industry ? ` · ${v.industry}` : ""}</span>
                </a>); }
              if (item.kind === "photo") { const p = item.p; return (
                <img key={`p${k}`} src={p.src} alt={p.alt} loading="lazy" className="hv-brick" style={{ width: "100%", borderRadius: 16, display: "block" }} />); }
              if (item.kind === "slot-review") return (
                <Slot key={`s${k}`} label="Google review" note="A verbatim review, name and industry" icon={<Stars n={0} size={15} />} style={{ minHeight: 170 }} />);
              if (item.kind === "slot-video") return (
                <Slot key={`s${k}`} label="Video testimonial" note="Filmed at the workshop" icon={<Play size={46} />} style={{ aspectRatio: item.ar }} />);
              return (
                <Slot key={`s${k}`} label="Workshop photo" note="From the first workshop" icon={<Tile src="/img/icons/venue-pin-light.svg" size={44} />} style={{ aspectRatio: item.ar }} />);
            })}
          </div>
          <p style={{ fontSize: 11.5, color: C.ink4, textAlign: "center", margin: "22px auto 0", maxWidth: 760, lineHeight: 1.6 }}>
            Individual experiences presented here may not be typical. Results vary and are not representative of all clients or attendees. Reviews describe Kriczky Virtus business advisory work only.
          </p>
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
            <div style={KICKER}>Who you&rsquo;d work with</div>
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

      {/* ── FAQ ── */}
      <Sec id="faq" style={{ paddingTop: 0 }}>
        <div style={{ ...wrap, maxWidth: 940 }}>
          <Head center>Common <span style={EM}>questions</span></Head>
          <div style={{ marginTop: 24 }}>
            {FAQ.map(([q, a], i) => (
              <div key={q} style={{ ...CARD, borderRadius: 14, marginBottom: 10, overflow: "hidden", borderColor: openQ === i ? `${T.gold.fill}88` : C.rule }}>
                <button onClick={() => setOpenQ(openQ === i ? null : i)} aria-expanded={openQ === i} className="hv-faq"
                  style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14, padding: "19px 24px",
                    background: "transparent", border: "none", cursor: "pointer", textAlign: "left", fontFamily: "'DM Sans',sans-serif" }}>
                  <span style={{ fontSize: "clamp(15.5px,1.8vw,17.5px)", fontWeight: 600, color: C.ink1 }}>{q}</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0, transform: openQ === i ? "rotate(45deg)" : "none", transition: "transform .22s ease" }}>
                    <path d="M12 5v14M5 12h14" stroke={openQ === i ? T.gold.ink : C.ink3} strokeWidth="2" strokeLinecap="round" /></svg>
                </button>
                {openQ === i && <p style={{ ...P, fontSize: 15.5, padding: "0 24px 20px" }}>{a}</p>}
              </div>
            ))}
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
              Bring your numbers and leave with a 90-day plan you believe in, so next quarter goes to what actually moves the business. Or take the scorecard tonight and see where you stand.
            </p>
            <div className="hv-ctas" style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" }}>
              <HaloButton href="/workshop-rh">Reserve a workshop seat</HaloButton>
              <SoftButton href="/reinvest-harvest">Take the free scorecard</SoftButton>
            </div>
            <p style={{ ...P, fontSize: 15, marginTop: 22 }}>Not local? <TextLink href="/free-session">Book a free working session by video</TextLink></p>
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
  .hv-pilla { color: ${T.gold.ink}; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }

  /* pain wall: a sideways row, the fourth card cut off so it reads as more */
  .hv-painhead { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; }
  .hv-painhead > div:first-child { margin-bottom: 0; }
  .hv-painnav { display: flex; gap: 10px; flex-shrink: 0; padding-bottom: 6px; }
  .hv-painnav button { width: 46px; height: 46px; border-radius: 999px; border: 1px solid ${C.rule}; background: #fff; color: ${C.ink1}; cursor: pointer;
    display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(10,14,20,.06); transition: border-color .2s ease, color .2s ease; }
  .hv-painnav button:hover { border-color: ${T.gold.fill}; color: ${T.gold.ink}; }
  .hv-pains { --gut: max(clamp(20px,4vw,64px), calc((100vw - 1400px) / 2 + clamp(20px,4vw,64px)));
    display: flex; align-items: flex-start; gap: 20px; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-left: var(--gut);
    padding: 34px var(--gut) 28px; scrollbar-width: none; outline: none; }
  .hv-pains::-webkit-scrollbar { display: none; }
  .hv-pain { flex: 0 0 clamp(250px, calc((min(100vw, 1400px) - 2 * clamp(20px,4vw,64px) - 60px) / 3.45), 380px); scroll-snap-align: start;
    background: #fff; border: 1px solid ${C.rule}; border-radius: 18px; padding: 24px 26px 28px; display: flex; flex-direction: column; min-height: 196px;
    box-shadow: 0 1px 2px rgba(10,14,20,.04), 0 12px 28px rgba(10,14,20,.06); transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease; }
  @media (hover: hover) and (pointer: fine) { .hv-pain:hover { transform: translateY(-3px); border-color: ${T.red.fill}88; box-shadow: 0 0 26px ${T.red.fill}26, 0 16px 34px rgba(10,14,20,.08); } }
  .hv-painnum { font-family: 'Playfair Display',serif; font-weight: 700; font-size: 30px; color: transparent; -webkit-text-stroke: 1px ${C.rule}; }
  .hv-paint { font-family: 'Cormorant Garamond',serif; font-weight: 700; font-size: clamp(23px,2.1vw,27px); line-height: 1.18; color: ${C.ink1}; margin: 20px 0 0; text-wrap: pretty; }
  .hv-paint span { color: ${T.red.ink}; font-style: italic; }
  .hv-painend { background: ${T.gold.fill}14; border-color: ${T.gold.fill}88; }
  .hv-painend .hv-paint span { color: ${T.gold.ink}; }
  .hv-painend .hv-paint { margin-bottom: 10px; }

  /* how it starts: the workshop is the wide middle step */
  .hv-steps { display: grid; grid-template-columns: 1fr 1.45fr 1fr; gap: 36px; align-items: stretch; }
  .hv-steps .hv-step:not(:last-child)::after { content: ""; position: absolute; right: -27px; top: 50%; width: 18px; height: 18px; transform: translateY(-50%) rotate(45deg);
    border-top: 2.2px solid ${T.gold.ink}; border-right: 2.2px solid ${T.gold.ink}; opacity: .8; }
  .hv-bb { margin-top: 18px; border-radius: 14px; background: ${DARK}; padding: 18px 18px 12px; box-shadow: 0 0 0 1px rgba(200,162,78,.35); }
  .hv-bbmark { width: 78%; margin: 0 auto; }
  .hv-bblab { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-top: 10px; font-size: 11px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: #8B95A5; }
  .hv-bblab span:nth-child(2) { font-weight: 600; letter-spacing: .04em; text-transform: none; font-size: 11.5px; text-align: center; }
  .hv-books { width: 100%; height: 190px; object-fit: contain; display: block; margin-top: 14px; filter: drop-shadow(0 16px 26px rgba(10,14,20,.16)); }
  .hv-alt { margin-top: 22px; padding-top: 18px; border-top: 1px solid ${C.ruleLight}; display: flex; flex-direction: column; gap: 10px; align-items: flex-start; }

  /* hero visual */
  .hv-plan { position: relative; width: 100%; aspect-ratio: 520 / 500; outline: none; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .hv-node { position: absolute; z-index: 2; display: flex; flex-direction: column; align-items: center; gap: 10px; transform-origin: 50% var(--th, 42px); will-change: left, top, transform, opacity; pointer-events: none; }
  .hv-ntile { width: clamp(62px, 6.4vw, 84px); height: clamp(62px, 6.4vw, 84px); border-radius: 22px; }
  .hv-ntile img { width: 70%; height: 70%; display: block; }
  .hv-nlabel { font-family: 'Cormorant Garamond',serif; font-size: 17px; font-weight: 700; line-height: 1.1; color: ${C.ink1}; white-space: nowrap; padding: 6px 12px; border-radius: 999px; background: linear-gradient(180deg,#FFFEFB 0%,#F5EFE3 100%);
    border: 1px solid #E6DFD1; box-shadow: inset 0 1px 0 rgba(255,255,255,.95), 0 4px 12px rgba(10,14,20,.08); }
  .hv-center { position: absolute; z-index: 3; display: flex; flex-direction: column; align-items: center; transform: translate(-50%, -50%); will-change: transform; }
  .hv-ctile { width: clamp(96px, 10vw, 132px); height: clamp(96px, 10vw, 132px); border-radius: 30px; border-color: ${T.gold.fill}99 !important;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.95), 0 18px 40px rgba(10,14,20,.18), 0 0 46px ${T.gold.fill}66 !important; }
  .hv-ctile img { width: 72%; height: 72%; display: block; }
  .hv-clabel { position: absolute; top: calc(100% - 16px); left: 50%; transform: translateX(-50%); white-space: nowrap;
    display: flex; flex-direction: column; align-items: center; padding: 7px 20px 8px; border-radius: 16px; background: ${DARK};
    box-shadow: 0 0 0 1px rgba(200,162,78,.5), 0 8px 20px rgba(10,14,20,.24); }
  .hv-clabel b { font-family: 'Cormorant Garamond',serif; font-size: 25px; font-weight: 700; color: ${T.gold.fill}; line-height: 1.05; }
  .hv-clabel span { font-size: 11.5px; font-weight: 600; letter-spacing: .08em; color: #C3CAD4; margin-top: 1px; }
  .hv-fn { font-size: .62em; font-weight: 700; vertical-align: super; line-height: 0; margin-left: 2px; color: ${T.gold.ink}; text-decoration: none; padding: 0 2px; }
  .hv-fn:hover { text-decoration: underline; }
  .hv-notes { padding: 26px 0 30px; border-top: 1px solid ${C.ruleLight}; }
  .hv-notes p { margin: 0; max-width: 980px; font-size: 13px; line-height: 1.6; color: ${C.ink3}; }
  .hv-notes sup { font-weight: 700; color: ${T.gold.ink}; margin-right: 3px; } .hv-notes a { color: ${T.gold.ink}; }
  .hv-notes:target p { color: ${C.ink2}; }
  .hv-glow { transition: opacity .5s ease; } .hv-plan.folded .hv-glow { opacity: 1.6; }
  .hv-plan.folded .hv-spin { opacity: 0; } .hv-spin { transition: opacity .4s ease; }
  @keyframes hv-spin { to { transform: rotate(360deg); } }
  .hv-spin { transform-origin: 260px 250px; animation: hv-spin 60s linear infinite; }
  @media (prefers-reduced-motion: reduce) { .hv-spin { animation: none; } }

  /* review strip */
  .hv-strip { padding: 18px 0; border-top: 1px solid ${C.ruleLight}; border-bottom: 1px solid ${C.ruleLight}; background: rgba(255,255,255,.45); }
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
  .hv-wall { columns: 3 300px; column-gap: 20px; }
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
    .hv-steps { grid-template-columns: 1fr; gap: 34px; max-width: 640px; margin-left: auto; margin-right: auto; }
    .hv-steps .hv-step:not(:last-child)::after { right: auto; left: 50%; top: auto; bottom: -26px; transform: translateX(-50%) rotate(135deg); }
    .hv-painhead { align-items: flex-start; }
  }
  @media (max-width: 640px) {
    .hv-grid2, .hv-grid4 { grid-template-columns: 1fr; }
    .hv-ctas > * { width: 100%; }
    .hv-f50 { flex-direction: column; align-items: flex-start !important; }
    .hv-nlabel { font-size: 11px; padding: 5px 9px; }
    .hv-ntile { width: 46px; height: 46px; border-radius: 13px; }
    .hv-ctile { width: 62px; height: 62px; border-radius: 17px; }
    .hv-clabel { padding: 4px 12px 5px; top: calc(100% - 10px); border-radius: 12px; } .hv-clabel b { font-size: 17px; } .hv-clabel span { display: none; }
    .hv-node { gap: 5px; } .hv-nlabel { font-size: 14px; padding: 4px 10px; }
    .hv-painnav { display: none; }
    .hv-pain { min-height: 210px; }
  }
`;
