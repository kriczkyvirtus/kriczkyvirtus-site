import { useEffect, useRef, useState } from "react";
import PageTexture from "./PageTexture.jsx";
import RoadmapSystem from "./RoadmapSystem";
import BarbellMark from "./BarbellMark.jsx";
import { WORKSHOPS } from "./workshopEvents.js";
import { C, T, DARK, glow, CARD, KICKER, CREAM_CSS, FONTS, Num, HaloButton, ContactFooter } from "./CreamKit.jsx";

/* ═══════════════════════════════════════════════════════════════════
   HOMEPAGE v2 - /home-v2 (review build, noindex). Will replace / once approved.

   One job: show an owner the whole path and get them onto its first step.
   The page follows the funnel in order, the same story the workbook tells:

     Hero            the promise (workbook p.26) + the two ways in
     The problem     the barbell: every dollar goes one of two places
     The roadmap     the six stations (RoadmapSystem, as on /workshop-rh)
     How it starts   scorecard -> workshop -> Execution Debrief
     The workshop    what you leave with + the next date
     Owner's Office  one team, one plan, three ways (workbook p.26-29)
     Proof           the one permissioned business-side quote
     Edward          the approved bio lines from /workshop-rh
     Free tools      for owners not ready for a room
     Fit, FAQ, last call, disclosures

   Every button leads somewhere that exists today: /workshop-rh, /reinvest-harvest,
   /free-session, /cohort, /12cs-recurring-revenue, /tools.
   Copy rules: no em dashes, growth-first (no exit language), "included with"
   rather than "free" for the wealth side.
   ═══════════════════════════════════════════════════════════════════ */

const MARKET = "Chester County and Greater Philadelphia area";

/* The next workshop with a date that hasn't passed - read from workshopEvents.js,
   so this page never needs editing when a date is added. */
const nextWorkshop = () => {
  const today = new Date().toISOString().slice(0, 10);
  return WORKSHOPS.find(w => w.date && w.date >= today) || null;
};

/* The gold lattice the cursor lamp polishes up - same cut as /workshop-rh. */
const guilloche = (stroke, op, w) => {
  const ring = (cx, cy) => [28, 19, 10].map(r => `<circle cx='${cx}' cy='${cy}' r='${r}'/>`).join("");
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'><g fill='none' stroke='${stroke}' stroke-opacity='${op}' stroke-width='${w}'>${ring(0,0)}${ring(56,0)}${ring(0,56)}${ring(56,56)}${ring(28,28)}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};
const TEX_GOLD = guilloche("#B08A3A", 0.5, 0.9);

/* ── type ── */
const H1 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.02, letterSpacing: "-.02em", margin: 0, fontSize: "clamp(44px,7.6vw,86px)", textWrap: "balance" };
const H2 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.05, letterSpacing: "-.015em", margin: "0 0 16px", fontSize: "clamp(34px,5.4vw,56px)", textWrap: "balance" };
const H3 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.15, margin: 0, fontSize: "clamp(22px,2.6vw,27px)" };
const EM = { fontStyle: "italic", fontWeight: 500, color: T.gold.ink };
const P = { fontSize: "clamp(15.5px,2vw,17.5px)", lineHeight: 1.7, color: C.ink2, margin: 0 };
const wrap = { maxWidth: 1180, margin: "0 auto", padding: "0 24px" };
const col = { maxWidth: 820, margin: "0 auto", padding: "0 24px" };
const DARK_CARD = { borderRadius: 22, background: DARK, border: "1px solid #0A0E14",
  boxShadow: "0 0 0 1px rgba(200,162,78,.35), 0 0 40px rgba(200,162,78,.22), 0 24px 50px rgba(10,14,20,.28)" };

const Sec = ({ id, children, style }) => (
  <section id={id} style={{ padding: "clamp(46px,7vw,92px) 0", scrollMarginTop: 70, ...style }}>{children}</section>
);
const Head = ({ kicker, children, sub, center }) => (
  <div style={{ textAlign: center ? "center" : "left", maxWidth: center ? 820 : "none", margin: center ? "0 auto" : 0 }}>
    {kicker && <div style={KICKER}>{kicker}</div>}
    <h2 style={H2}>{children}</h2>
    {sub && <p style={{ ...P, maxWidth: 680, margin: center ? "0 auto" : 0 }}>{sub}</p>}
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
const Tick = ({ children, no }) => (
  <li style={{ display: "flex", gap: 11, alignItems: "flex-start", marginBottom: 12, fontSize: 15.5, lineHeight: 1.6, color: no ? C.ink3 : C.ink2 }}>
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0, marginTop: 4 }}>
      {no ? <path d="M6 6L18 18M18 6L6 18" stroke={T.red.ink} strokeWidth="2.2" strokeLinecap="round" />
          : <path d="M4 12.5L9.5 18L20 6.5" stroke={T.green.ink} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />}
    </svg><span>{children}</span></li>
);

/* ═══════════════════ CONTENT ═══════════════════ */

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
    d: "Twenty questions on the business and your personal wealth. You get a report that shows which way your next dollar of profit should go, and why.",
    href: "/reinvest-harvest", cta: "Take the scorecard" },
  { n: "02", tone: T.gold, icon: "/icons/reinvest-harvest/c3.png", tag: "In person · one afternoon",
    t: "Come to a Reinvest or Harvest Workshop",
    d: "Twenty owners, one afternoon in West Chester. Work Stations 01 to 03 on your own numbers and leave with a written 90-day plan.",
    href: "/workshop-rh", cta: "See the workshop" },
  { n: "03", tone: T.green, icon: "/icons/roadmap-system/get-green.png", tag: "One to one · 60 minutes",
    t: "Book your Execution Debrief",
    d: "After the workshop, we decide together what gets executed first, how you’ll know it’s working, and where it fits in the next 24 months.",
    href: null, cta: "Booked at the workshop" },
];

const LEAVE_WITH = [
  ["Stations 01 to 03, done", "Reinvest or Harvest, Know Your Numbers, and Find The Constraint, worked on your numbers rather than in theory."],
  ["Your 90-day sprint", "Three moves, the weekly signal that tells you each one is working, and what you do before Friday."],
  ["Your workbook and Sprint Ledger", "A workbook printed with your name on the cover, and the Ledger you bring back every quarter."],
];

const TEAM = [
  ["Business strategy", "Kriczky Virtus, LLC"],
  ["Wealth strategy", "Kriczky Wealth Management LLC"],
  ["Tax and legal", "Both, coordinating with your CPA and attorney"],
];

const WAYS = [
  { n: "01", tone: T.gold, name: "Clarity Partner", tag: "1-on-1",
    d: "Someone working inside your business with you, so your constraint gets removed instead of just discussed. Eight 90-day sprints over 24 months.",
    pts: ["Monthly 1-1 working sessions, plus the biweekly semi-private sessions",
          "A Customized Value Enhancement Playbook, with its execution overseen",
          "Your CPA, attorney and financial advisor aligned to one plan",
          "Everything in the Virtus Collective"],
    price: "$36,000", per: "/ year", note: "Billed $3,000 monthly. No contract, no minimum term. Only 3 spots open right now.",
    href: "/free-session", cta: "Book a free working session" },
  { n: "02", tone: T.green, name: "The Virtus Collective", tag: "Semi-private",
    d: "A room of owners solving the same problems you are, so you keep making real progress between workshops.",
    pts: ["Biweekly sessions with ten owners in your revenue tier",
          "A seat at every quarterly Reinvest or Harvest workshop",
          "Monthly invite-only happy hours, with a guest invite each time",
          "Monthly Sales Q&A and quarterly Sales Deep-Dive Trainings"],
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

/* ═══════════════════ PAGE ═══════════════════ */

export default function HomeV2() {
  const next = nextWorkshop();
  const [openQ, setOpenQ] = useState(null);

  /* The travelling light, as on /workshop-rh: a warm glow, and the engraving
     polished to gold where it falls. Fine pointers only, never with reduced
     motion. Written to the DOM in a rAF loop, never setState per pixel. */
  const lampRef = useRef(null);
  const sheenRef = useRef(null);
  useEffect(() => {
    const lamp = lampRef.current, sheen = sheenRef.current;
    if (!lamp || !sheen) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || still) return;
    lamp.style.display = "block"; sheen.style.display = "block";
    let tx = innerWidth / 2, ty = innerHeight * 0.3, x = tx, y = ty, frame = 0, queued = false, sframe = 0;
    const onMove = (e) => { tx = e.clientX; ty = e.clientY; };
    const onScroll = () => { if (!queued) { queued = true; sframe = requestAnimationFrame(() => {
      queued = false; sheen.style.backgroundPosition = `0px ${-Math.round(window.scrollY)}px`; }); } };
    const tick = () => {
      x += (tx - x) * 0.09; y += (ty - y) * 0.09;
      lamp.style.transform = `translate3d(${x - 340}px, ${y - 340}px, 0)`;
      sheen.style.setProperty("--lx", `${x.toFixed(1)}px`);
      sheen.style.setProperty("--ly", `${y.toFixed(1)}px`);
      frame = requestAnimationFrame(tick);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll(); frame = requestAnimationFrame(tick);
    return () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame); cancelAnimationFrame(sframe); };
  }, []);

  const toWorkshop = (e) => { e.preventDefault(); window.location.href = "/workshop-rh"; };

  return (
    <div style={{ background: C.page, minHeight: "100vh", fontFamily: "'DM Sans',sans-serif", color: C.ink1, position: "relative", isolation: "isolate", overflowX: "hidden" }}>
      <link href={FONTS} rel="stylesheet" />
      <style>{CREAM_CSS + CSS}</style>
      <PageTexture />
      <div aria-hidden="true" style={{ position: "absolute", top: -80, left: "50%", transform: "translateX(-50%)", width: "min(1200px,150vw)", height: 640,
        background: `radial-gradient(ellipse at center, ${T.gold.fill}1f 0%, transparent 66%)`, pointerEvents: "none", zIndex: -1 }} />
      <div ref={lampRef} aria-hidden="true" style={{ position: "fixed", top: 0, left: 0, width: 680, height: 680, borderRadius: "50%",
        background: `radial-gradient(circle, ${T.gold.fill}38 0%, ${T.gold.fill}16 30%, transparent 64%)`,
        pointerEvents: "none", zIndex: -1, willChange: "transform", display: "none" }} />
      <div ref={sheenRef} aria-hidden="true" className="hv-sheen" style={{ position: "fixed", inset: 0, backgroundImage: TEX_GOLD, pointerEvents: "none", zIndex: -1, display: "none" }} />

      {/* ── NAV ── */}
      <header className="hv-nav">
        <div className="hv-bar" style={{ ...wrap, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18, height: 72 }}>
          <a href="/" style={{ display: "flex", alignItems: "center", gap: 11, textDecoration: "none" }}>
            <span className="tile" style={{ width: 38, height: 38, borderRadius: 10 }}>
              <img src="/icons/roadmap-system/shield.png" alt="" width="26" height="26" draggable="false" style={{ display: "block" }} /></span>
            <span className="hv-word" style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, fontSize: 18, color: C.ink1, letterSpacing: ".14em", whiteSpace: "nowrap" }}>
              KRICZKY <span style={{ color: "#9A7A34" }}>VIRTUS</span></span>
          </a>
          <nav className="hv-links">
            <a href="/workshop-rh">The Workshop</a>
            <a href="#roadmap">The Roadmap</a>
            <a href="#office">How We Work</a>
            <a href="/tools">Free Tools</a>
            <a href="#about">About</a>
          </nav>
          <a href="/workshop-rh" className="cta hv-navcta" style={{ display: "inline-flex", alignItems: "center", padding: "11px 20px", borderRadius: 999, background: DARK,
            color: T.gold.fill, fontWeight: 700, fontSize: 14, textDecoration: "none", whiteSpace: "nowrap" }}>Reserve a seat</a>
        </div>
      </header>

      {/* ── HERO ── */}
      <Sec style={{ paddingTop: "clamp(34px,5vw,64px)" }}>
        <div style={{ ...wrap, display: "flex", gap: "clamp(28px,5vw,64px)", alignItems: "center" }} className="hv-split">
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
            <div style={KICKER}>For owners doing $1M–$10M a year</div>
            <h1 style={H1}>Grow the business. Build the outside. <span style={EM}>Keep it all aligned.</span></h1>
            <p style={{ ...P, fontSize: "clamp(17px,2.3vw,20.5px)", lineHeight: 1.55, marginTop: 22, maxWidth: 620 }}>
              Your business strategy, wealth strategy and tax strategy should compound together, not silently sabotage each other. We build them as one plan, run by one team, one 90-day sprint at a time.
            </p>
            <div className="hv-ctas" style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 30 }}>
              <HaloButton href="/workshop-rh">Reserve a workshop seat</HaloButton>
              <SoftButton href="/reinvest-harvest">Take the free scorecard</SoftButton>
            </div>
            <div className="ppill" style={{ marginTop: 26, height: 40, padding: "0 16px 0 12px", fontSize: 13.5, color: T.gold.ink, borderColor: `${T.gold.fill}88`, whiteSpace: "normal", textAlign: "left" }}>
              <span className="gem" style={{ background: `radial-gradient(circle at 35% 30%, #fff 0%, ${T.gold.fill} 45%, ${T.gold.ink} 100%)`, boxShadow: `0 0 8px ${T.gold.fill}aa` }} />
              {next ? <>Next workshop: {next.short} &middot; West Chester, PA &middot; 20 seats</> : <>Next workshop date announced soon &middot; West Chester, PA</>}
            </div>
          </div>
          <div style={{ flex: "0 0 auto", width: "min(44%, 470px)" }} className="hv-vis">
            <div style={{ ...DARK_CARD, padding: "clamp(30px,4vw,44px) clamp(24px,3.4vw,36px) clamp(22px,3vw,28px)" }}>
              <BarbellMark />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, fontSize: 11, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase" }}>
                <span style={{ color: T.gold.fill }}>Reinvest<span style={{ display: "block", fontWeight: 500, letterSpacing: ".1em", marginTop: 3, opacity: .8 }}>Into the company</span></span>
                <span style={{ color: T.green.fill, textAlign: "right" }}>Harvest<span style={{ display: "block", fontWeight: 500, letterSpacing: ".1em", marginTop: 3, opacity: .8 }}>Out to you</span></span>
              </div>
              <p style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 18, fontWeight: 600, letterSpacing: ".04em", color: "#E8ECF1", textAlign: "center", margin: "20px 0 0", paddingTop: 16, borderTop: "1px solid rgba(200,162,78,.18)" }}>
                The Owner&rsquo;s Wealth <span style={{ color: T.gold.fill, fontStyle: "italic", fontWeight: 500 }}>Barbell</span></p>
            </div>
          </div>
        </div>
      </Sec>

      {/* ── THE PROBLEM ── */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <Head kicker="The problem" center
            sub="Back into the business, or out to you. Most owners load one end for years and never notice the other is empty. Almost nobody makes that trade on purpose.">
            Every dollar of profit goes one of <span style={EM}>two places</span>
          </Head>
          <div className="hv-grid3" style={{ marginTop: 38 }}>
            {PAINS.map(p => (
              <div key={p.t} className="lift" style={{ ...CARD, padding: "26px 26px 28px" }}>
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
            sub="Six stations, from where you are today to work being optional. Each one feeds the next, and every owner we work with is somewhere on this map.">
            One map for the business <span style={EM}>and your wealth</span>
          </Head>
          <div style={{ marginTop: "clamp(18px,3vw,34px)" }}><RoadmapSystem onCta={toWorkshop} /></div>
        </div>
      </Sec>

      {/* ── HOW IT STARTS ── */}
      <Sec id="start" style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <Head kicker="How it starts" center sub="Three steps, in order. Most owners start with the scorecard; some come straight to a workshop.">
            From your first answer to <span style={EM}>a plan you run</span>
          </Head>
          <div className="hv-grid3 hv-path" style={{ marginTop: 40 }}>
            {PATH.map((s, i) => (
              <div key={s.n} className="lift hv-step" style={{ ...glow(s.tone, i === 0), padding: "26px 26px 24px", display: "flex", flexDirection: "column", position: "relative" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <Num n={s.n} t={s.tone} size={40} />
                  <Tile src={s.icon} size={56} />
                </div>
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".16em", textTransform: "uppercase", color: s.tone.ink, margin: "18px 0 6px" }}>{s.tag}</div>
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
          <p style={{ ...P, textAlign: "center", fontSize: 15, color: C.ink3, marginTop: 24 }}>
            Then, if you want help executing it, there are three ways to keep going. <a href="#office" style={{ color: T.gold.ink, fontWeight: 700, textDecoration: "none" }}>See them below.</a>
          </p>
        </div>
      </Sec>

      {/* ── THE WORKSHOP ── */}
      <Sec id="workshop" style={{ paddingTop: 0 }}>
        <div style={{ ...wrap, display: "flex", gap: "clamp(28px,5vw,60px)", alignItems: "center" }} className="hv-split rev">
          <div style={{ flex: "0 0 auto", width: "min(46%, 500px)" }} className="hv-vis">
            <img src="/img/workshop/books-cream.webp" alt="The Reinvest or Harvest workbook and Sprint Ledger" width="1000" height="800" loading="lazy"
              style={{ width: "100%", height: "auto", display: "block", filter: "drop-shadow(0 24px 40px rgba(10,14,20,.18))" }} />
          </div>
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
            <Head kicker="Reinvest or Harvest Workshop">Not notes. <span style={EM}>A plan.</span></Head>
            <p style={{ ...P, marginBottom: 18 }}>
              One afternoon, twenty owners, in person in West Chester. Lunch through happy hour. You work on your own business with your own numbers, and you leave knowing exactly what happens in the next 90 days.
            </p>
            {LEAVE_WITH.map(([t, d], i) => (
              <div key={t} style={{ display: "flex", gap: 14, padding: "13px 0", borderTop: i ? `1px solid ${C.ruleLight}` : "none" }}>
                <Num n={i + 1} t={T.gold} size={32} />
                <div><div style={{ fontSize: 16.5, fontWeight: 700, color: C.ink1, marginBottom: 3 }}>{t}</div>
                  <p style={{ ...P, fontSize: 14.5 }}>{d}</p></div>
              </div>
            ))}
            <div style={{ ...glow(T.gold), padding: "18px 20px", margin: "18px 0 24px" }}>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".16em", textTransform: "uppercase", color: T.gold.ink, marginBottom: 6 }}>
                {next ? `Next workshop · ${next.long}` : "Next workshop · date announced soon"}</div>
              <p style={{ ...P, fontSize: 15 }}>
                The first two workshops are free. A $250 deposit holds your seat, and you get it back when you walk in. After that, seats are $2,000.
              </p>
            </div>
            <HaloButton href="/workshop-rh">Reserve your seat</HaloButton>
          </div>
        </div>
      </Sec>

      {/* ── THE OWNER'S OFFICE ── */}
      <Sec id="office" style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <Head kicker="How clients work with me" center
            sub="Your reinvestment goes to your highest-return opportunities, and you build personal financial freedom without slowing the business down. One plan, run by one team.">
            The Owner&rsquo;s <span style={EM}>Office</span>
          </Head>

          {/* one team */}
          <div className="hv-grid3" style={{ marginTop: 36, maxWidth: 940, marginLeft: "auto", marginRight: "auto" }}>
            {TEAM.map(([t, w]) => (
              <div key={t} style={{ textAlign: "center", padding: "18px 16px", borderRadius: 14, background: "linear-gradient(180deg,#FFFEFB 0%,#F5EFE3 100%)",
                border: "1px solid #E6DFD1", boxShadow: "inset 0 1px 0 rgba(255,255,255,.95), 0 6px 16px rgba(10,14,20,.07)" }}>
                <div style={{ ...H3, fontSize: 22 }}>{t}</div>
                <div style={{ fontSize: 13, color: C.ink3, marginTop: 4 }}>{w}</div>
              </div>
            ))}
          </div>

          {/* three ways */}
          <div className="hv-grid3" style={{ marginTop: 22 }}>
            {WAYS.map((w, i) => (
              <div key={w.n} className="lift" style={{ ...glow(w.tone, i === 0), padding: "28px 26px 26px", display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
                  <span style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: 30, color: w.tone.ink, lineHeight: 1 }}>{w.n}</span>
                  <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: ".16em", textTransform: "uppercase", color: C.ink3 }}>{w.tag}</span>
                </div>
                <div style={{ ...H3, fontSize: "clamp(24px,2.8vw,29px)", margin: "10px 0 8px" }}>{w.name}</div>
                <p style={{ ...P, fontSize: 15, marginBottom: 14 }}>{w.d}</p>
                <ul style={{ listStyle: "none", margin: "0 0 18px", padding: 0 }}>
                  {w.pts.map(p => (
                    <li key={p} style={{ display: "flex", gap: 10, padding: "7px 0", borderTop: `1px solid ${C.ruleLight}`, fontSize: 14.5, lineHeight: 1.5, color: C.ink2 }}>
                      <span style={{ color: w.tone.ink, fontWeight: 700 }}>&#10003;</span><span>{p}</span></li>
                  ))}
                </ul>
                <div style={{ marginTop: "auto", paddingTop: 16, borderTop: `1px solid ${C.rule}` }}>
                  {w.pre && <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: C.ink3, marginBottom: 2 }}>{w.pre}</div>}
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

          {/* the Founding 50 */}
          <div style={{ ...CARD, display: "flex", gap: 18, alignItems: "center", padding: "22px 26px", marginTop: 22 }} className="hv-f50">
            <Tile src="/icons/roadmap-system/shield.png" size={60} tone={T.gold} />
            <div>
              <div style={{ ...H3, fontSize: 23, marginBottom: 4 }}>The Founding 50</div>
              <p style={{ ...P, fontSize: 15 }}>
                For the first 50 owners in the {MARKET}, wealth clients get the workshops, happy hours and Collective benefits included. Collective members can hold a place before they qualify. When the 50 are gone, that offer closes here.
              </p>
            </div>
          </div>
          <p style={{ fontSize: 11.5, lineHeight: 1.6, color: C.ink4, maxWidth: 900, margin: "18px auto 0", textAlign: "center" }}>
            Business advisory services are provided by Kriczky Virtus, LLC. Investment advisory services are provided by Kriczky Wealth Management LLC, an Investment Advisor in the state of Pennsylvania and Virginia. Edward Kriczky owns both firms, which is a conflict of interest disclosed in Form ADV. You are never required to engage either firm to work with the other, and you may use any business consultant or investment advisor you choose.
          </p>
        </div>
      </Sec>

      {/* ── PROOF ── */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={col}>
          <figure style={{ ...CARD, margin: 0, padding: "clamp(26px,4vw,38px) clamp(22px,4vw,44px)", position: "relative" }}>
            <div aria-hidden="true" style={{ position: "absolute", top: 10, left: 18, fontFamily: "'Cormorant Garamond',serif", fontSize: 76, color: T.gold.fill, opacity: 0.45, lineHeight: 1 }}>&ldquo;</div>
            <blockquote style={{ margin: 0, padding: "0 0 0 34px", fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(20px,3.2vw,25px)", lineHeight: 1.45, color: C.ink2, fontStyle: "italic" }}>
              Within 9 months of working with Edward we have implemented two core improvements in our business and both our{" "}
              <span style={{ color: C.ink1, fontWeight: 600, textDecoration: "underline", textDecorationColor: T.gold.fill, textUnderlineOffset: "4px" }}>revenue and profit are on track now to be up ~50% compared to last year.</span>{" "}
              He also helped us see that we still have a{" "}
              <span style={{ color: C.ink1, fontWeight: 700 }}>Profit Gap of $300K per year we are leaving on the table</span>{" "}
              that we are actively working to close so we can attract and retain better talent.
            </blockquote>
            <figcaption style={{ padding: "16px 0 0 34px", fontSize: 13.5, fontWeight: 600, color: C.ink3 }}>Phil C. &middot; $3.0M Revenue &middot; Home Services</figcaption>
          </figure>
        </div>
      </Sec>

      {/* ── EDWARD ── */}
      <Sec id="about" style={{ paddingTop: 0 }}>
        <div style={{ ...wrap, maxWidth: 1000, display: "flex", gap: "clamp(28px,5vw,56px)", alignItems: "center" }} className="hv-split">
          <div style={{ flex: "0 0 auto" }} className="hv-photo">
            <span style={{ display: "block", padding: 8, borderRadius: 28, background: "linear-gradient(180deg,#FFFEFB 0%,#F3ECDF 100%)", border: `1px solid ${T.gold.fill}66`,
              boxShadow: `inset 0 1px 0 rgba(255,255,255,.95), 0 18px 40px rgba(10,14,20,.18), 0 0 30px ${T.gold.fill}2e` }}>
              <img src="/img/edward.jpg" alt="Edward Kriczky" width="300" height="300" loading="lazy"
                style={{ width: "min(300px, 70vw)", height: "auto", aspectRatio: "1 / 1", borderRadius: 21, objectFit: "cover", objectPosition: "center 20%", display: "block" }} />
            </span>
          </div>
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
            <div style={KICKER}>Who you&rsquo;d work with</div>
            <h2 style={{ ...H2, fontSize: "clamp(30px,4.4vw,46px)" }}>A quarterback for every domain of <span style={EM}>your wealth</span></h2>
            <p style={P}>I started as an aerospace engineer, co-leading a team of 25: hiring, scaling the team, and building the comp plans to help keep them. Then I left to build my own business.</p>
            <p style={{ ...P, marginTop: 12, color: C.ink1 }}>Working with business owners taught me one thing above everything else: <strong style={{ color: T.gold.ink, fontWeight: 700 }}>roughly 80% of an owner&rsquo;s net worth sits inside the business.</strong> Almost nobody helps with that 80%, let alone gets it rowing in the same direction as the other 20%.</p>
            <p style={{ ...P, marginTop: 12 }}>My job is to keep your business, your wealth and your existing advisors working on one plan, so you can run the company instead of coordinating everyone around it.</p>
            <p style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, fontSize: 24, color: C.ink1, margin: "20px 0 0" }}>
              Edward Kriczky, <span style={{ color: T.gold.ink }}>CEPA&reg;</span></p>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".16em", textTransform: "uppercase", color: C.ink3, marginTop: 2 }}>Founder, Kriczky Virtus</div>
          </div>
        </div>
      </Sec>

      {/* ── FREE TOOLS ── */}
      <Sec id="tools" style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <Head kicker="Not ready for a room yet?" center sub="Start on your own. Each tool gives you a report on your own business, and none of them ask for a credit card.">
            Start with a <span style={EM}>free tool</span>
          </Head>
          <div className="hv-grid3" style={{ marginTop: 36 }}>
            {[
              { icon: "/icons/reinvest-harvest/c1.png", t: "Reinvest or Harvest Scorecard", d: "Should your next dollar of profit go back into the business or out to you? Twenty questions, about 7 minutes.", href: "/reinvest-harvest", cta: "Take the scorecard" },
              { icon: "/icons/reinvest-harvest/c2.png", t: "Recurring Revenue Roadmap", d: "Score your business across the 12 C’s of recurring revenue and see which ones would make your revenue more predictable.", href: "/12cs-recurring-revenue", cta: "Score your revenue" },
              { icon: "/icons/reinvest-harvest/c3.png", t: "Every free tool", d: "Deep dives on your team, your customers and your systems, plus the rest of the library, all in one place.", href: "/tools", cta: "Browse the library" },
            ].map(x => (
              <a key={x.t} href={x.href} className="lift hv-tool" style={{ ...CARD, padding: "26px 26px 24px", textDecoration: "none", display: "flex", flexDirection: "column" }}>
                <Tile src={x.icon} size={56} />
                <div style={{ ...H3, margin: "16px 0 8px" }}>{x.t}</div>
                <p style={{ ...P, fontSize: 15, marginBottom: 16 }}>{x.d}</p>
                <span style={{ marginTop: "auto", fontSize: 14.5, fontWeight: 700, color: T.gold.ink }}>{x.cta} <span aria-hidden="true">&rarr;</span></span>
              </a>
            ))}
          </div>
        </div>
      </Sec>

      {/* ── FIT ── */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={{ ...wrap, maxWidth: 1000 }}>
          <Head kicker="Is this right for you?" center>Who this is <span style={EM}>for</span></Head>
          <div className="hv-grid2" style={{ marginTop: 30 }}>
            <div style={{ ...CARD, padding: "26px 28px" }}>
              <div style={{ ...KICKER, color: T.green.ink }}>This is for you if</div>
              <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>{FIT.map(t => <Tick key={t}>{t}</Tick>)}</ul>
            </div>
            <div style={{ ...CARD, padding: "26px 28px" }}>
              <div style={{ ...KICKER, color: T.red.ink }}>It isn&rsquo;t if</div>
              <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>{NOT_FIT.map(t => <Tick key={t} no>{t}</Tick>)}</ul>
            </div>
          </div>
        </div>
      </Sec>

      {/* ── FAQ ── */}
      <Sec id="faq" style={{ paddingTop: 0 }}>
        <div style={col}>
          <Head center>Common <span style={EM}>questions</span></Head>
          <div style={{ marginTop: 24 }}>
            {FAQ.map(([q, a], i) => (
              <div key={q} style={{ ...CARD, borderRadius: 14, marginBottom: 10, overflow: "hidden", borderColor: openQ === i ? `${T.gold.fill}88` : C.rule }}>
                <button onClick={() => setOpenQ(openQ === i ? null : i)} aria-expanded={openQ === i} className="hv-faq"
                  style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14, padding: "18px 22px",
                    background: "transparent", border: "none", cursor: "pointer", textAlign: "left", fontFamily: "'DM Sans',sans-serif" }}>
                  <span style={{ fontSize: "clamp(15.5px,2vw,17px)", fontWeight: 600, color: C.ink1 }}>{q}</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0, transform: openQ === i ? "rotate(45deg)" : "none", transition: "transform .22s ease" }}>
                    <path d="M12 5v14M5 12h14" stroke={openQ === i ? T.gold.ink : C.ink3} strokeWidth="2" strokeLinecap="round" /></svg>
                </button>
                {openQ === i && <p style={{ ...P, fontSize: 15.5, padding: "0 22px 20px" }}>{a}</p>}
              </div>
            ))}
          </div>
        </div>
      </Sec>

      {/* ── LAST CALL ── */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={col}>
          <div style={{ ...glow(T.gold), padding: "clamp(34px,5vw,52px) clamp(22px,5vw,48px)", textAlign: "center" }}>
            <Tile src="/icons/roadmap-system/shield.png" size={68} />
            <h2 style={{ ...H2, fontSize: "clamp(32px,5vw,50px)", margin: "20px 0 14px" }}>Start with <span style={EM}>one afternoon</span></h2>
            <p style={{ ...P, maxWidth: 560, margin: "0 auto 28px" }}>
              Bring your numbers, work on your own business, and leave with a 90-day plan you believe in. Or take the scorecard first and see where you stand today.
            </p>
            <div className="hv-ctas" style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" }}>
              <HaloButton href="/workshop-rh">Reserve a workshop seat</HaloButton>
              <SoftButton href="/reinvest-harvest">Take the free scorecard</SoftButton>
            </div>
          </div>
        </div>
      </Sec>

      {/* ── FOOTER ── */}
      <footer style={{ ...wrap, paddingBottom: 56 }}>
        <div style={{ height: 1, background: `linear-gradient(90deg, transparent, ${C.rule}, transparent)`, marginBottom: 28 }} />
        <nav className="hv-foot" style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "10px 26px", marginBottom: 22 }}>
          <a href="/workshop-rh">The Workshop</a>
          <a href="/reinvest-harvest">Free Scorecard</a>
          <a href="/tools">Free Tools</a>
          <a href="/cohort">The Virtus Collective</a>
          <a href="/disclosures">Disclosures</a>
        </nav>
        <p style={{ fontSize: 11.5, lineHeight: 1.65, color: C.ink4, textAlign: "center", maxWidth: 860, margin: "0 auto 28px" }}>
          Business advisory services are provided by Kriczky Virtus, LLC. Investment advisory services are provided by Kriczky Wealth Management LLC, an Investment Advisor in the state of Pennsylvania and Virginia. Professionals are registered with Kriczky Wealth Management LLC. Edward Kriczky owns both firms, which is a conflict of interest disclosed in Form ADV. You are never required to engage either firm to work with the other, and you may use any business consultant or investment advisor you choose. Form ADV is provided before any investment advisory agreement is signed. Client examples describe individual engagements; individual results vary and are not representative of all clients. No outcome is projected or guaranteed. Nothing on this page is individualized financial, tax, legal, or accounting advice.
        </p>
        <ContactFooter />
        <p style={{ fontSize: 11.5, color: C.ink4, textAlign: "center", margin: "18px 0 0" }}>&copy; {new Date().getFullYear()} Kriczky Virtus, LLC. Building Businesses Worth Owning.</p>
      </footer>
    </div>
  );
}

const CSS = `
  .hv-sheen { --lx: 50vw; --ly: 30vh;
    -webkit-mask-image: radial-gradient(circle 250px at var(--lx) var(--ly), #000 0%, rgba(0,0,0,.55) 40%, transparent 100%);
            mask-image: radial-gradient(circle 250px at var(--lx) var(--ly), #000 0%, rgba(0,0,0,.55) 40%, transparent 100%); }

  .hv-nav { position: sticky; top: 0; z-index: 20; background: rgba(242,238,230,.86); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
    border-bottom: 1px solid rgba(220,212,197,.7); }
  .hv-links { display: flex; gap: 26px; }
  .hv-links a, .hv-foot a { font-size: 14.5px; font-weight: 600; color: ${C.ink2}; text-decoration: none; transition: color .2s ease; }
  .hv-links a:hover, .hv-foot a:hover { color: ${T.gold.ink}; }
  .hv-navcta { padding: 11px 20px !important; font-size: 14px !important; }

  .hv-grid3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
  .hv-grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .hv-path { gap: 34px; }
  .hv-arrow { position: absolute; right: -29px; top: 50%; transform: translateY(-50%); z-index: 2; width: 26px; display: flex; justify-content: center; }
  .tlink:hover { text-decoration: underline; text-underline-offset: 3px; }
  .hv-tool:hover { border-color: ${T.gold.fill}88 !important; box-shadow: 0 0 26px ${T.gold.fill}33, 0 10px 28px rgba(10,14,20,.08) !important; }
  .hv-faq:hover span { color: ${T.gold.ink}; }

  @media (max-width: 1040px) { .hv-links { display: none; } }
  @media (max-width: 960px) {
    .hv-split { flex-direction: column !important; align-items: stretch !important; }
    .hv-split.rev { flex-direction: column-reverse !important; }
    .hv-vis { width: 100% !important; max-width: 480px; margin: 0 auto; }
    .hv-photo { align-self: center; }
    .hv-grid3 { grid-template-columns: 1fr; }
    .hv-path { gap: 30px; }
    .hv-arrow { right: auto; left: 50%; top: auto; bottom: -27px; transform: translateX(-50%) rotate(90deg); }
  }
  @media (max-width: 640px) {
    .hv-grid2 { grid-template-columns: 1fr; }
    .hv-ctas > * { width: 100%; }
    .hv-f50 { flex-direction: column; align-items: flex-start !important; }
  }
  @media (max-width: 440px) {
    .hv-bar { padding: 0 14px !important; gap: 10px !important; height: 64px !important; }
    .hv-word { font-size: 15px !important; letter-spacing: .1em !important; }
    .hv-navcta { padding: 9px 14px !important; font-size: 13px !important; }
  }
`;
