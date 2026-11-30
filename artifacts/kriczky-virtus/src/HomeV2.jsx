import { useEffect, useRef, useState } from "react";
import { SitePage, SiteNav, SiteFooter, wrap } from "./SiteChrome.jsx";
import RoadmapSystem from "./RoadmapSystem";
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
     The problem     every dollar goes one of two places
     The roadmap     the six stations (RoadmapSystem)
     How it starts   scorecard -> workshop -> Execution Debrief
     The workshop    what you leave with + the next date
     Free tools      the reports themselves, the camera zooming and panning across them
     Learn           case study breakdowns and trainings (CONTENT below)
     Owner's Office  one team, three ways, the Founding 50
     Proof wall      Google reviews, video testimonials, workshop photos
     Edward, fit, FAQ, last call, the full footer (SiteChrome)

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
const CONTENT = [
  { type: "Case study", icon: "/img/icons/landscaping-light.svg", industry: "Landscaping",
    title: "They thought sales was the problem. It was leads.",
    d: "Two owners were about to hire salespeople. Finding the real constraint first let them choose their jobs and raise prices instead.",
    len: "Breakdown", href: null },
  { type: "Case study", icon: "/img/icons/remodeling-light.svg", industry: "Residential Remodeling",
    title: "They almost borrowed to brute-force growth.",
    d: "Instead of debt for trucks and technicians, one remodeler doubled down on its best service. The cash flow problem took care of itself.",
    len: "Breakdown", href: null },
  { type: "Training", icon: "/icons/reinvest-harvest/c1.png", industry: "Station 01",
    title: "Reinvest or harvest: where your next dollar should go",
    d: "How to decide on purpose, so growing the business and building your own freedom stop competing.",
    len: "Training", href: null },
  { type: "Training", icon: "/icons/reinvest-harvest/c3.png", industry: "Station 03",
    title: "The 3-Stage Constraint Framework",
    d: "Leads, capacity to sell, capacity to fulfill. Find the one capping you, so you stop paying for problems you don’t have yet.",
    len: "Training", href: null },
];

const MARKET = "Chester County and Greater Philadelphia area";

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
  { t: "Profit gets split on gut feel",
    d: "Every reinvestment felt right at the time. Ten years of good calls later, the business is worth something and the owner isn’t." },
  { t: "Most of your net worth is stuck in one place",
    d: "Roughly 80% of an owner’s net worth sits inside the business. Grow the other 20% perfectly and it still won’t decide much." },
  { t: "Five advisors, five different answers",
    d: "Your CPA sees last year. Your advisor sees a portfolio. Nobody sees the whole picture, so you end up coordinating all of it on top of running the company." },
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
    href: null, cta: "Booked at the workshop" },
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

const TEAM = [
  ["Business strategy", "Kriczky Virtus, LLC"],
  ["Wealth strategy", "Kriczky Wealth Management LLC"],
  ["Tax and legal", "Both, coordinating with your CPA and attorney"],
];

const WAYS = [
  { n: "01", tone: T.gold, name: "Clarity Partner", tag: "1-on-1",
    d: "Your constraint gets removed instead of just discussed, with someone working inside the business with you. So growth stops depending on you finding the time.",
    pts: ["Your constraint worked every two weeks, not only when you find time",
          "A playbook built for your business, with its execution overseen so it actually gets done",
          "Your CPA, attorney and financial advisor on one plan, so you stop being the go-between",
          "Everything in the Virtus Collective"],
    price: "$36,000", per: "/ year", note: "Billed $3,000 monthly. No contract, no minimum term. Only 3 spots open right now.",
    href: "/free-session", cta: "Book a free working session" },
  { n: "02", tone: T.green, name: "The Virtus Collective", tag: "Semi-private",
    d: "A room of owners solving the same problems you are. So you keep making progress between workshops instead of drifting back into firefighting.",
    pts: ["Accountability every two weeks from ten owners at your stage",
          "Every quarterly workshop, so each 90 days starts with a plan",
          "A straight answer at the monthly happy hour, the month the question comes up",
          "Sales training, so growth doesn’t run through you"],
    pre: "Starting at", price: "$797", per: "/ month", note: "Locked for as long as you stay. The price rises after the first 20 members.",
    href: "/cohort", cta: "Apply for a seat" },
  { n: "03", tone: T.cyan, name: "Wealth clients", tag: "Separate firm",
    d: "Your business, tax and wealth strategies run by one coordinated team, so nothing falls through the cracks and you can focus on running the company.",
    pts: ["For owners with $1M or more in investable assets",
          "Through Kriczky Wealth Management LLC, a separate firm",
          "Workshops, happy hours and Collective benefits included",
          "Entirely optional: nothing else depends on it"],
    price: "Included", per: "", note: "No additional cost for the Founding 50 - the first 50 owners in the " + MARKET + ".",
    href: null, cta: null },
];

const FIT = ["You’re doing $1M–$10M a year and you’re profitable",
             "You can’t say what last year’s reinvestment actually returned",
             "You want the business and your personal wealth working as one plan",
             "You’d rather execute a 90-day sprint than collect more ideas"];
const NOT_FIT = ["You’re looking for tax tips or tactics",
                 "You’d rather not share real numbers",
                 "You want someone to hand you a plan and leave",
                 "You’re happy with the business staying where it is"];

const FAQ = [
  ["Where do I start?",
   "With the free scorecard if you want an answer today, or with a workshop if you’d rather work on your real numbers in a room of owners. Both lead to the same 90-day plan."],
  ["Is the workshop really free?",
   "The first two workshops are free. A $250 deposit holds your seat, and you get it back in full when you walk in. After those, seats are $2,000 per workshop."],
  ["Do I have to become a wealth client?",
   "No. Wealth management runs through a separate firm and is entirely optional. Nothing about the workshop, the Collective or Clarity Partner depends on it."],
  ["Who do you work with?",
   "Owners doing roughly $1M–$10M a year across home services, manufacturing, medical practices, professional services, SaaS and more. What changes between them is the constraint, not the method."],
  ["Where are you based?",
   "West Chester, PA. The workshops and happy hours are in person in the " + MARKET + "."],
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

/* ═══════════════════ FREE TOOLS: the camera ═══════════════════
   The reports laid out on one big board; a camera zooms into a page, pans to
   the next, pulls back out. Only while on screen; still under reduced motion. */

const BOARD = { w: 2400, h: 1300, pw: 360, ph: 466 };
const BOARD_PAGES = [
  { src: "/img/reinvest-harvest/page-04.jpg", x: 150,  y: 130, r: -3 },
  { src: "/img/reinvest-harvest/page-06.jpg", x: 590,  y: 80,  r: 2 },
  { src: "/img/vd-sample/page-02.jpg",        x: 1030, y: 150, r: -2 },
  { src: "/img/vd-sample/page-03.jpg",        x: 1470, y: 90,  r: 3 },
  { src: "/img/12cs-sample/page-15.jpg",      x: 1910, y: 160, r: -2 },
  { src: "/img/human/page-13.jpg",            x: 370,  y: 700, r: 2 },
  { src: "/img/customer/page-03.jpg",         x: 810,  y: 760, r: -2 },
  { src: "/img/structural/page-13.jpg",       x: 1250, y: 715, r: 2 },
  { src: "/img/12cs-sample/page-16.jpg",      x: 1690, y: 755, r: -3 },
];
const SHOTS = [
  { at: null, tool: null,   cap: "Six free tools. Every one ends in a scored report on your own business." },
  { at: 0,    tool: "rh",   cap: "Reinvest or Harvest · your business side, scored" },
  { at: 1,    tool: "rh",   cap: "Reinvest or Harvest · your first three moves" },
  { at: 2,    tool: "vd",   cap: "Value Drivers · where you land today", wide: true },
  { at: 3,    tool: "vd",   cap: "Value Drivers · each driver, scored" },
  { row: true, tool: "deep", cap: "Team, Customer and Systems Deep Dives · ten areas each, scored 1 to 6" },
  { at: 4,    tool: "rr",   cap: "Recurring Revenue Roadmap · your results at a glance" },
  { at: 8,    tool: "rr",   cap: "Recurring Revenue Roadmap · your first moves" },
];
const SHOW_TOOLS = [
  { id: "rh", name: "Reinvest or Harvest", href: "/reinvest-harvest", shot: 1 },
  { id: "vd", name: "Value Drivers", href: "/tools/wmbw", shot: 4 },
  { id: "deep", name: "Team Deep Dive", href: "/tools/human-capital", shot: 5 },
  { id: "deep", name: "Customer Deep Dive", href: "/tools/customer-capital", shot: 5 },
  { id: "deep", name: "Systems Deep Dive", href: "/tools/structural-capital", shot: 5 },
  { id: "rr", name: "Recurring Revenue Roadmap", href: "/12cs-recurring-revenue", shot: 6 },
];

function ToolCamera() {
  const stage = useRef(null);
  const [size, setSize] = useState({ w: 1200, h: 560 });
  const [i, setI] = useState(0);
  const [live, setLive] = useState(false);
  const [held, setHeld] = useState(false);
  const [still, setStill] = useState(false);
  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = stage.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); };
  }, []);
  useEffect(() => {
    if (!live || held || still) return;
    const t = setTimeout(() => setI(n => (n + 1) % SHOTS.length), i === 0 ? 3600 : 3300);
    return () => clearTimeout(t);
  }, [i, live, held, still]);

  /* where the camera points: the whole board, or the upper part of one page */
  const shot = SHOTS[still ? 0 : i];
  const fit = Math.min(size.w / BOARD.w, size.h / BOARD.h) * 1.02;
  let s = fit, cx = BOARD.w / 2, cy = BOARD.h / 2;
  if (shot.row) {
    /* the deep dives stay at a distance: titles and scores read, body text doesn't */
    s = Math.max(fit, (size.h * 0.62) / BOARD.ph);
    cx = 990; cy = 700 + BOARD.ph * 0.5;
  } else if (shot.at !== null) {
    const p = BOARD_PAGES[shot.at];
    s = Math.max(fit, (size.h * 1.18) / BOARD.ph) * (shot.wide ? 0.62 : 1);
    cx = p.x + BOARD.pw / 2;
    cy = p.y + BOARD.ph * (shot.wide ? 0.5 : 0.4);
  }
  const tx = size.w / 2 - cx * s, ty = size.h / 2 - cy * s;
  const activeTool = shot.tool;

  return (
    <div>
      <div ref={stage} className="hv-stage" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}
        role="img" aria-label={`Inside the free tool reports. ${shot.cap}`}>
        <div className="hv-board" style={{ width: BOARD.w, height: BOARD.h, transform: `translate(${tx}px, ${ty}px) scale(${s})` }}>
          {BOARD_PAGES.map(p => (
            <img key={p.src} src={p.src} alt="" width={BOARD.pw} height={BOARD.ph} draggable="false" loading="lazy"
              style={{ position: "absolute", left: p.x, top: p.y, width: BOARD.pw, height: BOARD.ph, transform: `rotate(${p.r}deg)` }} />
          ))}
        </div>
        <div className="hv-stagecap" aria-hidden="true">
          <span className="gem" style={{ background: `radial-gradient(circle at 35% 30%, #fff 0%, ${T.gold.fill} 45%, ${T.gold.ink} 100%)` }} />
          {shot.cap}
        </div>
      </div>
      <div className="hv-toolchips">
        {SHOW_TOOLS.map(t => (
          <a key={t.name} href={t.href} className={`hv-toolchip${activeTool === t.id ? " on" : ""}`}
            onMouseEnter={() => { setI(t.shot); setHeld(true); }} onMouseLeave={() => setHeld(false)} onFocus={() => setI(t.shot)}>
            {t.name} <span aria-hidden="true">&rarr;</span>
          </a>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════ PAGE ═══════════════════ */

export default function HomeV2() {
  const next = nextWorkshop();
  const [openQ, setOpenQ] = useState(null);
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
              {next ? <>Next workshop: {next.short} &middot; West Chester, PA &middot; 20 seats</> : <>Next workshop date announced soon &middot; West Chester, PA</>}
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

      {/* ── THE PROBLEM ── */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <Head kicker="The problem" center
            sub="Back into the business, or out to you. Most owners load one end for years and never notice the other is empty. Almost nobody makes that trade on purpose.">
            Every dollar of profit goes one of <span style={EM}>two places</span>
          </Head>
          <div className="hv-grid3" style={{ marginTop: 40 }}>
            {PAINS.map(p => (
              <div key={p.t} className="lift" style={{ ...CARD, padding: "28px 28px 30px" }}>
                <Tile src="/icons/roadmap-system/pain.png" size={52} />
                <div style={{ ...H3, margin: "16px 0 8px" }}>{p.t}</div>
                <p style={{ ...P, fontSize: 15.5 }}>{p.d}</p>
              </div>
            ))}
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

      {/* ── HOW IT STARTS ── */}
      <Sec id="start" style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <Head kicker="How it starts" center sub="Three steps that take you from guessing to a plan you trust. Most owners start with the scorecard; some come straight to a workshop.">
            From your first answer to <span style={EM}>a plan you run</span>
          </Head>
          <div className="hv-grid3 hv-path" style={{ marginTop: 42 }}>
            {PATH.map((s, i) => (
              <div key={s.n} className="lift hv-step" style={{ ...glow(s.tone, i === 0), padding: "28px 28px 26px", display: "flex", flexDirection: "column", position: "relative" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <Num n={s.n} t={s.tone} size={40} />
                  <Tile src={s.icon} size={56} />
                </div>
                <div style={{ ...LABEL, color: s.tone.ink, margin: "18px 0 6px" }}>{s.tag}</div>
                <div style={{ ...H3, marginBottom: 8 }}>{s.t}</div>
                <p style={{ ...P, fontSize: 15.5, marginBottom: 18 }}>{s.d}</p>
                <div style={{ marginTop: "auto" }}>
                  {s.href ? <TextLink href={s.href}>{s.cta}</TextLink>
                          : <span style={{ fontSize: 13.5, fontWeight: 600, color: C.ink3 }}>{s.cta}</span>}
                </div>
                {i < PATH.length - 1 && <span className="hv-arrow" aria-hidden="true">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={T.gold.ink} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="12" x2="19" y2="12" /><polyline points="13 6 19 12 13 18" /></svg></span>}
              </div>
            ))}
          </div>
        </div>
      </Sec>

      {/* ── THE WORKSHOP ── */}
      <Sec id="workshop" style={{ paddingTop: 0 }}>
        <div style={{ ...wrap, display: "flex", gap: "clamp(28px,5vw,80px)", alignItems: "center" }} className="hv-split rev">
          <div style={{ flex: "0 0 auto", width: "min(48%, 620px)" }} className="hv-vis">
            <img src="/img/workshop/books-cream.webp" alt="The Reinvest or Harvest workbook and Sprint Ledger" width="1000" height="800" loading="lazy"
              style={{ width: "100%", height: "auto", display: "block", filter: "drop-shadow(0 24px 40px rgba(10,14,20,.18))" }} />
          </div>
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
            <Head kicker="Reinvest or Harvest Workshop">Not notes. <span style={EM}>A plan.</span></Head>
            <p style={{ ...P, marginBottom: 18 }}>
              One afternoon in West Chester, lunch through happy hour, with a room of owners at your stage. You work on your own business with your own numbers, so you leave knowing exactly what to do in the next 90 days, and what to stop doing.
            </p>
            {LEAVE_WITH.map(([t, d], i) => (
              <div key={t} style={{ display: "flex", gap: 14, padding: "14px 0", borderTop: i ? `1px solid ${C.ruleLight}` : "none" }}>
                <Num n={i + 1} t={T.gold} size={32} />
                <div><div style={{ fontSize: 17, fontWeight: 700, color: C.ink1, marginBottom: 3 }}>{t}</div>
                  <p style={{ ...P, fontSize: 15 }}>{d}</p></div>
              </div>
            ))}
            <div style={{ ...glow(T.gold), padding: "18px 20px", margin: "18px 0 24px" }}>
              <div style={{ ...LABEL, color: T.gold.ink, marginBottom: 6 }}>
                {next ? `Next workshop · ${next.long}` : "Next workshop · date announced soon"}</div>
              <p style={{ ...P, fontSize: 15 }}>
                The first two workshops are free. A $250 deposit holds your seat, and you get it back when you walk in. After that, seats are $2,000.
              </p>
            </div>
            <HaloButton href="/workshop-rh">Reserve your seat</HaloButton>
          </div>
        </div>
      </Sec>

      {/* ── FREE TOOLS: the camera ── */}
      <Sec id="tools" style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <div className="hv-toolhead">
            <Head kicker="Not ready for a room yet?" sub="Start on your own tonight. In a few minutes, see what’s working, what’s quietly costing you and what to fix first. No credit card.">
              Start with a <span style={EM}>free tool</span>
            </Head>
            <div className="hv-toolctas">
              <HaloButton href="/reinvest-harvest">Take the free scorecard</HaloButton>
              <TextLink href="/tools-v2">See every free tool</TextLink>
            </div>
          </div>
          <div style={{ marginTop: 34 }}><ToolCamera /></div>
        </div>
      </Sec>

      {/* ── LEARN: case studies and trainings ── */}
      <Sec id="learn" style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <div className="hv-toolhead">
            <Head kicker="Case studies and trainings" sub="Real owner decisions, broken down step by step. So you can borrow what worked for someone a year ahead of you, instead of learning it the expensive way.">
              Learn from owners <span style={EM}>a step ahead</span>
            </Head>
          </div>
          <div className="hv-grid4" style={{ marginTop: 34 }}>
            {CONTENT.map(c => {
              const Tag = c.href ? "a" : "div";
              return (
                <Tag key={c.title} href={c.href || undefined} className="lift hv-learn" style={{ ...CARD, padding: 0, overflow: "hidden", textDecoration: "none", display: "flex", flexDirection: "column" }}>
                  <div className="hv-thumb">
                    <Tile src={c.icon} size={58} />
                    <Play size={46} />
                    <span className="hv-thumbtag">{c.type}</span>
                    {!c.href && <span className="hv-soon">Coming soon</span>}
                  </div>
                  <div style={{ padding: "18px 20px 22px", display: "flex", flexDirection: "column", flex: 1 }}>
                    <div style={{ ...LABEL, color: C.ink3, marginBottom: 8 }}>{c.industry}</div>
                    <div style={{ ...H3, fontSize: 22, marginBottom: 8 }}>{c.title}</div>
                    <p style={{ ...P, fontSize: 14.5, lineHeight: 1.6 }}>{c.d}</p>
                  </div>
                </Tag>
              );
            })}
          </div>
        </div>
      </Sec>

      {/* ── THE OWNER'S OFFICE ── */}
      <Sec id="office" style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <Head kicker="How clients work with me" center
            sub="One aligned plan, so your reinvestment goes to your highest-return opportunities and you build personal freedom without slowing the business down. And you stop being the go-between for five advisors who never talk to each other.">
            The Owner&rsquo;s <span style={EM}>Office</span>
          </Head>
          <div className="hv-grid3" style={{ marginTop: 38, maxWidth: 1060, marginLeft: "auto", marginRight: "auto" }}>
            {TEAM.map(([t, w]) => (
              <div key={t} style={{ textAlign: "center", padding: "18px 16px", borderRadius: 14, background: "linear-gradient(180deg,#FFFEFB 0%,#F5EFE3 100%)",
                border: "1px solid #E6DFD1", boxShadow: "inset 0 1px 0 rgba(255,255,255,.95), 0 6px 16px rgba(10,14,20,.07)" }}>
                <div style={{ ...H3, fontSize: 22 }}>{t}</div>
                <div style={{ fontSize: 13, color: C.ink3, marginTop: 4 }}>{w}</div>
              </div>
            ))}
          </div>
          <div className="hv-grid3" style={{ marginTop: 22 }}>
            {WAYS.map((w, i) => (
              <div key={w.n} className="lift" style={{ ...glow(w.tone, i === 0), padding: "30px 28px 28px", display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
                  <span style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: 30, color: w.tone.ink, lineHeight: 1 }}>{w.n}</span>
                  <span style={{ ...LABEL, fontSize: 10.5, color: C.ink3 }}>{w.tag}</span>
                </div>
                <div style={{ ...H3, fontSize: "clamp(24px,2.6vw,30px)", margin: "10px 0 8px" }}>{w.name}</div>
                <p style={{ ...P, fontSize: 15, marginBottom: 14 }}>{w.d}</p>
                <ul style={{ listStyle: "none", margin: "0 0 18px", padding: 0 }}>
                  {w.pts.map(p => (
                    <li key={p} style={{ display: "flex", gap: 10, padding: "7px 0", borderTop: `1px solid ${C.ruleLight}`, fontSize: 14.5, lineHeight: 1.5, color: C.ink2 }}>
                      <span style={{ color: w.tone.ink, fontWeight: 700 }}>&#10003;</span><span>{p}</span></li>
                  ))}
                </ul>
                <div style={{ marginTop: "auto", paddingTop: 16, borderTop: `1px solid ${C.rule}` }}>
                  {w.pre && <div style={{ ...LABEL, fontSize: 10.5, color: C.ink3, marginBottom: 2 }}>{w.pre}</div>}
                  <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                    <span style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: 34, color: C.ink1, lineHeight: 1.1 }}>{w.price}</span>
                    {w.per && <span style={{ fontSize: 14, color: C.ink3 }}>{w.per}</span>}
                  </div>
                  <p style={{ fontSize: 13, lineHeight: 1.5, color: C.ink3, margin: "6px 0 14px" }}>{w.note}</p>
                  {w.href ? <TextLink href={w.href}>{w.cta}</TextLink>
                          : <span style={{ fontSize: 13.5, fontWeight: 600, color: C.ink3 }}>Discussed at your Execution Debrief</span>}
                </div>
              </div>
            ))}
          </div>
          <div style={{ ...CARD, display: "flex", gap: 18, alignItems: "center", padding: "22px 26px", marginTop: 22 }} className="hv-f50">
            <Tile src="/icons/roadmap-system/shield.png" size={60} tone={T.gold} />
            <div>
              <div style={{ ...H3, fontSize: 23, marginBottom: 4 }}>The Founding 50</div>
              <p style={{ ...P, fontSize: 15 }}>
                For the first 50 owners in the {MARKET}, wealth clients get the workshops, happy hours and Collective benefits included. Collective members can hold a place before they qualify. When the 50 are gone, that offer closes here.
              </p>
            </div>
          </div>
          <p style={{ fontSize: 11.5, lineHeight: 1.6, color: C.ink4, maxWidth: 980, margin: "18px auto 0", textAlign: "center" }}>
            Business advisory services are provided by Kriczky Virtus, LLC. Investment advisory services are provided by Kriczky Wealth Management LLC, an Investment Advisor in the state of Pennsylvania and Virginia. Edward Kriczky owns both firms, which is a conflict of interest disclosed in Form ADV. You are never required to engage either firm to work with the other, and you may use any business consultant or investment advisor you choose.
          </p>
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

      {/* ── FIT ── */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={{ ...wrap, maxWidth: 1180 }}>
          <Head kicker="Is this right for you?" center>Who this is <span style={EM}>for</span></Head>
          <div className="hv-grid2" style={{ marginTop: 30 }}>
            <div style={{ ...CARD, padding: "28px 30px" }}>
              <div style={{ ...KICKER, color: T.green.ink }}>This is for you if</div>
              <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>{FIT.map(t => <Tick key={t}>{t}</Tick>)}</ul>
            </div>
            <div style={{ ...CARD, padding: "28px 30px" }}>
              <div style={{ ...KICKER, color: T.red.ink }}>It isn&rsquo;t if</div>
              <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>{NOT_FIT.map(t => <Tick key={t} no>{t}</Tick>)}</ul>
            </div>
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

  /* tools: heading row + the camera */
  .hv-toolhead { display: flex; justify-content: space-between; align-items: flex-end; gap: 30px; flex-wrap: wrap; }
  .hv-toolhead > div:first-child { max-width: 760px; }
  .hv-toolctas { display: flex; align-items: center; gap: 22px; flex-wrap: wrap; padding-bottom: 6px; }
  .hv-stage { position: relative; height: clamp(360px, 42vw, 600px); border-radius: 24px; overflow: hidden;
    background: #E9E2D4 radial-gradient(rgba(122,92,30,.14) 1px, transparent 1.4px) 0 0 / 9px 9px;
    box-shadow: inset 0 0 0 1px ${C.rule}, inset 0 20px 60px rgba(10,14,20,.08), 0 24px 50px rgba(10,14,20,.12); }
  .hv-board { position: absolute; left: 0; top: 0; transform-origin: 0 0; transition: transform 2.2s cubic-bezier(.65,0,.3,1); will-change: transform; }
  .hv-board img { border-radius: 6px; box-shadow: 0 2px 4px rgba(10,14,20,.08), 0 26px 50px rgba(10,14,20,.22); background: #F2EEE6; }
  .hv-stagecap { position: absolute; left: 18px; bottom: 18px; display: inline-flex; align-items: center; gap: 9px; max-width: calc(100% - 36px);
    padding: 9px 16px 9px 12px; border-radius: 999px; font-size: 14px; font-weight: 700; color: ${C.ink1};
    background: linear-gradient(180deg,#FFFEFB 0%,#F5EFE3 100%); border: 1px solid #E6DFD1; box-shadow: 0 8px 22px rgba(10,14,20,.14);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .hv-stagecap .gem { width: 8px; height: 8px; border-radius: 50%; flex: 0 0 auto; }
  @media (prefers-reduced-motion: reduce) { .hv-board { transition: none; } }
  .hv-toolchips { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; justify-content: center; }
  .hv-toolchip { font-size: 14px; font-weight: 600; color: ${C.ink2}; text-decoration: none; padding: 10px 16px; border-radius: 999px; min-height: 44px; display: inline-flex; align-items: center; gap: 6px;
    background: linear-gradient(180deg,#FFFEFB 0%,#F5EFE3 100%); border: 1px solid #E6DFD1; box-shadow: 0 4px 12px rgba(10,14,20,.06);
    transition: color .2s ease, border-color .2s ease, box-shadow .25s ease; }
  .hv-toolchip.on, .hv-toolchip:hover { color: ${T.gold.ink}; border-color: ${T.gold.fill}; box-shadow: 0 0 18px ${T.gold.fill}44; }

  /* learn */
  .hv-thumb { position: relative; aspect-ratio: 16 / 10; display: flex; align-items: center; justify-content: center; gap: 16px; background: ${DARK}; overflow: hidden; }
  .hv-thumb::before { content: ""; position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 60%, rgba(200,162,78,.22) 0%, transparent 65%); }
  .hv-thumb > * { position: relative; }
  .hv-thumbtag { position: absolute; left: 12px; top: 12px; font-size: 10.5px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: ${T.gold.fill};
    padding: 5px 10px; border-radius: 999px; border: 1px solid rgba(200,162,78,.45); background: rgba(10,14,20,.5); }
  .hv-soon { position: absolute; right: 12px; top: 12px; font-size: 10.5px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: #0A0E14;
    padding: 5px 10px; border-radius: 999px; background: ${T.gold.fill}; }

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
    .hv-stage { height: 340px; }
    .hv-stagecap { font-size: 12.5px; }
  }
`;
