import { useState } from "react";
import { SitePage, SiteNav, SiteFooter, wrap } from "./SiteChrome.jsx";
import ReportPreview, { REPORT_PREVIEW_CSS } from "./ReportPreview.jsx";
import { C, T, glow, CARD, KICKER, Num, HaloButton } from "./CreamKit.jsx";

/* ═══════════════════════════════════════════════════════════════════
   FREE TOOLS v2 - /tools-v2 (review build, noindex). Will replace /tools.

   Built around the owner's question, "where do I start?":
     Start here      the Reinvest or Harvest Scorecard (roadmap station 01)
     The finder      pick the problem that sounds like you -> the tool for it
     By station      every tool under the roadmap station it serves (01-03);
                     04-06 are the personal side, worked one to one
   then how the tools work, the bridge to the workshop, and an FAQ.

   Every card previews the inside of its report (ReportPreview), not the cover.
   Copy principle: lead with the benefit (often a problem avoided), then the
   benefit of that benefit ("So ..."). Features stay in the small chips.
   Tools listed: the six current cream tools. Not listed: Constraint Roadmap and
   Business Independence Blueprint (removed 27 Nov 2026), Owner Dependency and
   Cash Flow Fortress (no pages yet). No em dashes, growth-first, no "capital"
   in our own words (the deep dives keep their product names for now).
   ═══════════════════════════════════════════════════════════════════ */

const H1 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.02, letterSpacing: "-.02em", margin: 0, fontSize: "clamp(42px,7vw,80px)", textWrap: "balance" };
const H2 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.05, letterSpacing: "-.015em", margin: "0 0 16px", fontSize: "clamp(34px,5.2vw,54px)", textWrap: "balance" };
const H3 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.15, margin: 0, fontSize: "clamp(22px,2.5vw,26px)" };
const EM = { fontStyle: "italic", fontWeight: 500, color: T.gold.ink };
const P = { fontSize: "clamp(15.5px,2vw,17px)", lineHeight: 1.7, color: C.ink2, margin: 0 };
const SO = { fontSize: 14.5, lineHeight: 1.55, color: T.gold.ink, fontStyle: "italic", margin: 0 };

const Sec = ({ id, children, style }) => (
  <section id={id} style={{ padding: "clamp(46px,7vw,88px) 0", scrollMarginTop: 80, ...style }}>{children}</section>
);
const Tile = ({ src, size = 52 }) => (
  <span className="tile" style={{ width: size, height: size, borderRadius: Math.round(size * 0.27) }}>
    <img src={src} alt="" width={Math.round(size * 0.66)} height={Math.round(size * 0.66)} draggable="false" style={{ display: "block" }} /></span>
);

/* The inside pages each report is previewed with (never the cover). */
const deep = (dir, dim) => [
  { src: `/img/${dir}/page-03.jpg`, t: "Each area, scored" },
  { src: `/img/${dir}/page-09.jpg`, t: dim },
  { src: `/img/${dir}/page-13.jpg`, t: "Your score and what it means" },
];

/* ═══════════════════ THE TOOLS ═══════════════════ */

const TOOLS = {
  rh: { name: "Reinvest or Harvest Scorecard", href: "/reinvest-harvest", icon: "/icons/reinvest-harvest/c1.png",
        pages: [{ src: "/img/reinvest-harvest/page-04.jpg", t: "Your business side, scored" },
                { src: "/img/reinvest-harvest/page-05.jpg", t: "Your personal side, scored" },
                { src: "/img/reinvest-harvest/page-03.jpg", t: "What your result means" },
                { src: "/img/reinvest-harvest/page-06.jpg", t: "Your first three moves" }],
        q: "Stop splitting profit on gut feel.",
        d: "See whether your next dollar should go back into the business or out to you, and the three moves to make first.",
        so: "So the business keeps growing while more of what you earn becomes yours.",
        meta: ["20 questions", "About 7 minutes", "16-page report"] },
  vd: { name: "Value Drivers", href: "/tools/wmbw", icon: "/icons/reinvest-harvest/c2.png",
        pages: [{ src: "/img/vd-sample/page-02.jpg", t: "Where you land today" },
                { src: "/img/vd-sample/page-03.jpg", t: "Each driver, scored" },
                { src: "/img/vd-sample/page-07.jpg", t: "Your first three moves" }],
        q: "Find what’s quietly holding growth back.",
        d: "Score the ten drivers that make a business stronger and easier to grow, and see which ones are working against you.",
        so: "So you put money into the fix that moves the business, not the one that only feels urgent.",
        meta: ["10 drivers", "Scored report"] },
  team: { name: "Team Deep Dive", product: "Human Capital Deep-Dive", href: "/tools/human-capital", icon: "/img/icons/stage-fulfill-light.svg",
        pages: deep("human", "One area up close"),
        q: "Stop being one resignation away from trouble.",
        d: "See where hiring, keeping your best people and leadership depth are strong, and where a key person could take the business with them.",
        so: "So the business can grow without every decision landing back on your desk.",
        meta: ["10 areas", "Scored 1 to 6"] },
  customers: { name: "Customer Deep Dive", product: "Customer Capital Deep-Dive", href: "/tools/customer-capital", icon: "/img/icons/stage-leads-light.svg",
        pages: deep("customer", "One area up close"),
        q: "Make sure one phone call can’t sink a good year.",
        d: "See how exposed you are to losing a big customer, and what keeps the rest coming back.",
        so: "So your revenue holds steady and you can plan around it.",
        meta: ["10 areas", "Scored 1 to 6"] },
  systems: { name: "Systems Deep Dive", product: "Structural Capital Deep-Dive", href: "/tools/structural-capital", icon: "/img/icons/stage-sell-light.svg",
        pages: deep("structural", "One area up close"),
        q: "Find what breaks first when you get busy.",
        d: "Spot the processes, tools and data that will crack under more volume, before your customers find them for you.",
        so: "So you can say yes to more work without your team or your quality paying for it.",
        meta: ["10 areas", "Scored 1 to 6"] },
  rr: { name: "Recurring Revenue Roadmap", product: "The 12 C’s", href: "/12cs-recurring-revenue", icon: "/icons/roadmap-system/why.png",
        pages: [{ src: "/img/12cs-sample/page-03.jpg", t: "Each C, scored" },
                { src: "/img/12cs-sample/page-15.jpg", t: "Your results at a glance" },
                { src: "/img/12cs-sample/page-16.jpg", t: "Your first moves" }],
        q: "Stop starting every month from zero.",
        d: "See which revenue you have to win again every month, and which of the 12 C’s would make more of it repeat on its own.",
        so: "So you can hire and invest from a forecast you trust instead of hoping next month shows up.",
        meta: ["12 C’s", "Scored 1 to 6"] },
};

/* The finder: a problem an owner would say out loud -> the tool for it. */
const FINDER = [
  ["I’m not sure how much to put back in vs take out", "rh"],
  ["We’re growing, just not as fast as we should be", "vd"],
  ["Everything still runs through me", "team"],
  ["I’m worried about losing key people", "team"],
  ["Too much revenue rides on a few customers", "customers"],
  ["Things break when we get busy", "systems"],
  ["Our revenue is hard to predict month to month", "rr"],
];

const STATIONS = [
  { n: "01", name: "Reinvest or Harvest?", tone: T.gold, icon: "/icons/reinvest-harvest/c1.png", tools: ["rh"],
    line: "Decide where profit goes on purpose, so growth and your freedom stop competing." },
  { n: "02", name: "Know Your Numbers", tone: T.gold, icon: "/icons/reinvest-harvest/c2.png", tools: ["vd"],
    line: "See what really drives the business before you spend money to fix it." },
  { n: "03", name: "Find The Constraint", tone: T.gold, icon: "/icons/reinvest-harvest/c3.png", tools: ["team", "customers", "systems", "rr"],
    line: "Find the one thing capping growth, so you stop paying for problems you don’t have yet." },
];

const HOW = [
  ["No prep, no spreadsheets", "Rough numbers and good guesses work, so you can do it tonight instead of waiting for the books to close."],
  ["See your blind spots in minutes", "Your report shows what’s working, what’s quietly costing you and what to do first, so you stop guessing where to start."],
  ["Turn it into a plan", "Bring your report to a workshop or a free working session, so the time goes straight to your business instead of the basics."],
];

const FAQ = [
  ["Are the tools really free?", "Yes. No credit card, no trial, nothing to cancel. Some ask for your email so we can send your report."],
  ["Which one should I take first?", "The Reinvest or Harvest Scorecard. It looks at the business and your personal wealth together, so it tells you where to look next. If one problem is already keeping you up at night, use the finder above instead."],
  ["Do I need exact numbers?", "No. Ranges and good guesses are fine. The point is to see where you stand and which way you’re heading, not to audit anything."],
  ["What happens after I get my report?", "Use it on your own if you like. If you want it turned into a plan you’ll actually run, bring it to a Reinvest or Harvest Workshop or book a free working session."],
];

/* ═══════════════════ PIECES ═══════════════════ */

const Meta = ({ items }) => (
  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
    {items.map(m => (
      <span key={m} style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: ".06em", color: T.gold.ink, padding: "5px 10px", borderRadius: 999,
        background: "linear-gradient(180deg,#FFFEFB 0%,#F5EFE3 100%)", border: "1px solid #E6DFD1" }}>{m}</span>
    ))}
  </div>
);

/* A tool card: the inside of its report on top, then the benefit. `hit` lights it from the finder. */
const ToolCard = ({ id, hit }) => {
  const t = TOOLS[id];
  return (
    <a id={`tool-${id}`} href={t.href} className={`lift tv-tool${hit ? " hit" : ""}`}
      style={{ ...CARD, padding: 0, textDecoration: "none", display: "flex", flexDirection: "column", overflow: "hidden", scrollMarginTop: 110 }}>
      <div style={{ padding: "12px 12px 0" }}><ReportPreview pages={t.pages} aspect="16 / 11" label={t.name} /></div>
      <div style={{ padding: "18px 22px 22px", display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
          <Tile src={t.icon} size={40} />
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", color: C.ink3 }}>{t.name}</div>
            {t.product && <div style={{ fontSize: 11.5, color: C.ink4, marginTop: 1 }}>{t.product}</div>}
          </div>
        </div>
        <div style={{ ...H3, marginBottom: 8 }}>{t.q}</div>
        <p style={{ ...P, fontSize: 15, lineHeight: 1.6, marginBottom: 8 }}>{t.d}</p>
        <p style={{ ...SO, marginBottom: 16 }}>{t.so}</p>
        <div style={{ marginTop: "auto" }}>
          <Meta items={t.meta} />
          <div style={{ fontSize: 14.5, fontWeight: 700, color: T.gold.ink, marginTop: 14 }}>Start this tool <span aria-hidden="true">&rarr;</span></div>
        </div>
      </div>
    </a>
  );
};

/* One station: its header, then its tools. */
const Station = ({ s, pick, cols }) => (
  <div style={{ marginTop: "clamp(40px,6vw,64px)", display: "flex", flexDirection: "column" }}>
    <div className="tv-stationhead">
      <Tile src={s.icon} size={56} />
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".18em", textTransform: "uppercase", color: s.tone.ink }}>Station {s.n}</div>
        <div style={{ ...H3, fontSize: "clamp(26px,3.2vw,32px)" }}>{s.name}</div>
        <p style={{ ...P, fontSize: 15, marginTop: 2 }}>{s.line}</p>
      </div>
    </div>
    <div className={`tv-grid c${cols}`}>
      {s.tools.map(id => <ToolCard key={id} id={id} hit={pick === id} />)}
    </div>
  </div>
);

/* ═══════════════════ PAGE ═══════════════════ */

export default function ToolsV2() {
  const [pick, setPick] = useState(null);       /* the finder's chosen chip (its index) */
  const [openQ, setOpenQ] = useState(null);
  const pickedId = pick === null ? null : FINDER[pick][1];
  const picked = pickedId ? TOOLS[pickedId] : null;

  return (
    <SitePage css={REPORT_PREVIEW_CSS + CSS}>
      <SiteNav current="Free Tools" />

      {/* ── HERO ── */}
      <Sec style={{ paddingTop: "clamp(34px,5vw,64px)" }}>
        <div style={{ ...wrap, display: "flex", gap: "clamp(28px,5vw,64px)", alignItems: "center" }} className="tv-split">
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
            <div style={KICKER}>Free tools for owners</div>
            <h1 style={H1}>Know where you stand <span style={EM}>before you spend a dollar fixing it.</span></h1>
            <p style={{ ...P, fontSize: "clamp(17px,2.3vw,20px)", lineHeight: 1.55, marginTop: 22, maxWidth: 600 }}>
              In a few minutes, see what’s working, what’s quietly costing you and what to fix first. So your next hire, your next dollar and your next hour go where they move the business, instead of where the loudest problem is.
            </p>
            <div className="tv-ctas" style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 30 }}>
              <HaloButton href="/reinvest-harvest">Start with the scorecard</HaloButton>
              <a href="#finder" className="pbtn" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "18px 30px", borderRadius: 999,
                fontSize: 16, fontWeight: 700, textDecoration: "none", color: C.ink1 }}>Find the right tool</a>
            </div>
            <p style={{ fontSize: 13.5, color: C.ink3, margin: "16px 0 0" }}>Free. No credit card, no sales call, nothing to cancel.</p>
          </div>
          {/* three real inside pages, fanned */}
          <div className="tv-fan" aria-hidden="true">
            {["/img/vd-sample/page-03.jpg", "/img/reinvest-harvest/page-06.jpg", "/img/12cs-sample/page-15.jpg"].map((src, i) => (
              <img key={src} src={src} alt="" className={`tv-fanpage p${i}`} width="680" height="880" draggable="false" />
            ))}
          </div>
        </div>
      </Sec>

      {/* ── START HERE ── */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <div style={{ ...glow(T.gold), padding: "clamp(22px,3.6vw,38px)", display: "flex", gap: "clamp(24px,4vw,48px)", alignItems: "center" }} className="tv-split tv-start">
            <div style={{ flex: "0 0 auto", width: "min(42%, 430px)" }} className="tv-startpic">
              <ReportPreview pages={TOOLS.rh.pages} aspect="5 / 6" label="Inside the Reinvest or Harvest report" />
            </div>
            <div style={{ flex: "1 1 0", minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, flexWrap: "wrap" }}>
                <span className="ppill" style={{ height: 30, padding: "0 12px 0 10px", fontSize: 12, color: T.gold.ink, borderColor: `${T.gold.fill}88` }}>
                  <span className="gem" style={{ background: `radial-gradient(circle at 35% 30%, #fff 0%, ${T.gold.fill} 45%, ${T.gold.ink} 100%)`, boxShadow: `0 0 8px ${T.gold.fill}aa` }} />
                  Start here</span>
                <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".16em", textTransform: "uppercase", color: C.ink3 }}>The Reinvest or Harvest Scorecard</span>
              </div>
              <h2 style={{ ...H2, fontSize: "clamp(32px,4.6vw,48px)" }}>Stop splitting profit <span style={EM}>on gut feel</span></h2>
              <p style={{ ...P, marginBottom: 12 }}>
                Every dollar of profit goes one of two places: back into the business, or out to you. Most owners load one side for years without noticing the other is empty. In about 7 minutes you’ll see which way your next dollar should go, and the three moves to make first.
              </p>
              <p style={{ ...SO, fontSize: 16, marginBottom: 16 }}>So growing the business and building your own freedom stop competing for the same dollar.</p>
              <Meta items={TOOLS.rh.meta} />
              <div style={{ marginTop: 24 }}><HaloButton href="/reinvest-harvest">Take the free scorecard</HaloButton></div>
            </div>
          </div>
        </div>
      </Sec>

      {/* ── THE FINDER ── */}
      <Sec id="finder" style={{ paddingTop: 0 }}>
        <div style={{ ...wrap, maxWidth: 1000 }}>
          <div style={{ textAlign: "center", maxWidth: 760, margin: "0 auto" }}>
            <div style={KICKER}>Not sure where to start?</div>
            <h2 style={H2}>What&rsquo;s keeping you <span style={EM}>up at night?</span></h2>
            <p style={P}>Pick the one that sounds most like you, and skip straight to the tool that deals with it.</p>
          </div>
          <div className="tv-chips" role="group" aria-label="Pick what sounds like you">
            {FINDER.map(([q], i) => (
              <button key={q} type="button" onClick={() => setPick(i)} aria-pressed={pick === i} className={`tv-chip${pick === i ? " on" : ""}`}>{q}</button>
            ))}
          </div>
          <div className="tv-answer" aria-live="polite">
            {picked ? (
              <div style={{ ...glow(T.gold), padding: "20px 22px", display: "flex", gap: 16, alignItems: "center" }} className="tv-answerrow">
                <Tile src={picked.icon} size={58} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".16em", textTransform: "uppercase", color: T.gold.ink, marginBottom: 4 }}>Start with the {picked.name}</div>
                  <div style={{ ...H3, fontSize: 24 }}>{picked.q}</div>
                  <p style={{ ...P, fontSize: 14.5, marginTop: 4 }}>{picked.d}</p>
                </div>
                <HaloButton href={picked.href} size={15} style={{ padding: "15px 26px", flex: "0 0 auto" }}>Start</HaloButton>
              </div>
            ) : (
              <p style={{ fontSize: 14, color: C.ink4, textAlign: "center", margin: 0, padding: "18px 0" }}>Your match shows here.</p>
            )}
          </div>
        </div>
      </Sec>

      {/* ── BY STATION ── */}
      <Sec id="all" style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <div style={{ textAlign: "center", maxWidth: 780, margin: "0 auto" }}>
            <div style={KICKER}>Every free tool</div>
            <h2 style={H2}>The right problem, <span style={EM}>in the right order</span></h2>
            <p style={P}>Each tool matches a station on the Owner&rsquo;s Virtus Roadmap, so you work on what matters now and leave what can wait. The free tools cover the first three stations, the business side, the same three you work at a Reinvest or Harvest Workshop.</p>
          </div>

          {/* 01 and 02 hold one tool each, so they share a row; 03 gets the grid */}
          <div className="tv-pair">
            {STATIONS.slice(0, 2).map(s => <Station key={s.n} s={s} pick={pickedId} cols={1} />)}
          </div>
          <Station s={STATIONS[2]} pick={pickedId} cols={2} />

          {/* stations 04-06 */}
          <div style={{ ...CARD, marginTop: "clamp(40px,6vw,64px)", padding: "clamp(24px,3.6vw,34px)", display: "flex", gap: 22, alignItems: "center" }} className="tv-split tv-personal">
            <div style={{ display: "flex", gap: 10, flex: "0 0 auto" }}>
              {["c4", "c5", "c6"].map(c => <Tile key={c} src={`/icons/reinvest-harvest/${c}.png`} size={54} />)}
            </div>
            <div style={{ flex: "1 1 0", minWidth: 0 }}>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".18em", textTransform: "uppercase", color: T.green.ink, marginBottom: 4 }}>Stations 04 to 06 &middot; the personal side</div>
              <div style={{ ...H3, marginBottom: 6 }}>Where what the business earns becomes wealth that doesn&rsquo;t depend on it</div>
              <p style={{ ...P, fontSize: 15 }}>The Profit Split System, Build The Outside and Your Wealth North Star depend on your whole financial picture, so they&rsquo;re worked one to one, starting at your Execution Debrief after a workshop. The scorecard gives you a first read on your personal side today.</p>
            </div>
          </div>
        </div>
      </Sec>

      {/* ── HOW THEY WORK ── */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <div style={{ textAlign: "center" }}>
            <div style={KICKER}>How the tools work</div>
            <h2 style={H2}>A few minutes in, <span style={EM}>a clear next move out</span></h2>
          </div>
          <div className="tv-grid3" style={{ marginTop: 30 }}>
            {HOW.map(([t, d], i) => (
              <div key={t} style={{ ...CARD, padding: "24px 24px 26px" }}>
                <Num n={i + 1} t={T.gold} size={40} />
                <div style={{ ...H3, margin: "16px 0 6px" }}>{t}</div>
                <p style={{ ...P, fontSize: 15 }}>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </Sec>

      {/* ── THE BRIDGE ── */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={{ ...wrap, maxWidth: 900 }}>
          <div style={{ ...glow(T.gold), padding: "clamp(32px,5vw,50px) clamp(22px,5vw,48px)", textAlign: "center" }}>
            <Tile src="/icons/roadmap-system/shield.png" size={66} />
            <h2 style={{ ...H2, fontSize: "clamp(30px,4.6vw,46px)", margin: "20px 0 14px" }}>A tool tells you where you stand. <span style={EM}>A workshop gives you the plan.</span></h2>
            <p style={{ ...P, maxWidth: 620, margin: "0 auto 28px" }}>
              Bring your report to a Reinvest or Harvest Workshop. In one afternoon with owners at your stage, you turn what you found into a written 90-day plan, so next quarter goes to the moves that matter instead of the loudest fire.
            </p>
            <div className="tv-ctas" style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" }}>
              <HaloButton href="/workshop-rh">Reserve a workshop seat</HaloButton>
              <a href="/free-session" className="pbtn" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "18px 30px", borderRadius: 999,
                fontSize: 16, fontWeight: 700, textDecoration: "none", color: C.ink1 }}>Book a free working session</a>
            </div>
          </div>
        </div>
      </Sec>

      {/* ── FAQ ── */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={{ ...wrap, maxWidth: 820 }}>
          <h2 style={{ ...H2, textAlign: "center" }}>Common <span style={EM}>questions</span></h2>
          <div style={{ marginTop: 24 }}>
            {FAQ.map(([q, a], i) => (
              <div key={q} style={{ ...CARD, borderRadius: 14, marginBottom: 10, overflow: "hidden", borderColor: openQ === i ? `${T.gold.fill}88` : C.rule }}>
                <button onClick={() => setOpenQ(openQ === i ? null : i)} aria-expanded={openQ === i} className="tv-faq"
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

      <SiteFooter />
    </SitePage>
  );
}

const CSS = `
  .tv-grid { display: grid; gap: 18px; margin-top: 22px; flex: 1; }
  .tv-grid.c1 { grid-template-columns: 1fr; }
  .tv-grid.c1 > a { height: 100%; }
  .tv-grid.c2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .tv-pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 28px; }
  .tv-pair > div { min-width: 0; }
  .tv-grid3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
  .tv-stationhead { display: flex; gap: 16px; align-items: center; padding-bottom: 16px; border-bottom: 1px solid ${C.rule}; }

  @media (hover: hover) and (pointer: fine) {
    .tv-tool:hover { border-color: ${T.gold.fill}88 !important; box-shadow: 0 0 26px ${T.gold.fill}33, 0 10px 28px rgba(10,14,20,.08) !important; }
  }
  .tv-tool.hit { border-color: ${T.gold.fill} !important; box-shadow: 0 0 0 1px ${T.gold.fill}, 0 0 34px ${T.gold.fill}55, 0 10px 28px rgba(10,14,20,.1) !important; }

  /* three inside pages, fanned, in the hero */
  .tv-fan { flex: 0 0 auto; width: min(46%, 500px); height: clamp(340px, 36vw, 470px); position: relative; }
  .tv-fanpage { position: absolute; top: 50%; left: 50%; width: 52%; height: auto; border-radius: 6px;
    box-shadow: 0 1px 2px rgba(10,14,20,.1), 0 22px 46px rgba(10,14,20,.22); transition: transform .5s cubic-bezier(.4,0,.2,1); }
  .tv-fanpage.p0 { transform: translate(-96%, -50%) rotate(-9deg) scale(.88); }
  .tv-fanpage.p2 { transform: translate(-4%, -50%) rotate(9deg) scale(.88); }
  .tv-fanpage.p1 { transform: translate(-50%, -52%); z-index: 2; box-shadow: 0 1px 2px rgba(10,14,20,.1), 0 26px 54px rgba(10,14,20,.26), 0 0 36px rgba(200,162,78,.3); }
  @media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
    .tv-fan:hover .p0 { transform: translate(-108%, -50%) rotate(-13deg) scale(.88); }
    .tv-fan:hover .p2 { transform: translate(8%, -50%) rotate(13deg) scale(.88); }
  }

  /* the finder */
  .tv-chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 28px; }
  .tv-chip { font-family: 'DM Sans',sans-serif; font-size: 15px; font-weight: 600; color: ${C.ink2}; padding: 12px 18px; border-radius: 999px; cursor: pointer; min-height: 44px;
    background: linear-gradient(180deg,#FFFEFB 0%,#F5EFE3 100%); border: 1px solid #E6DFD1;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.95), 0 1px 2px rgba(10,14,20,.06), 0 6px 14px rgba(10,14,20,.07);
    transition: color .2s ease, border-color .2s ease, box-shadow .25s ease, transform .25s ease; }
  .tv-chip:focus-visible { outline: 2px solid ${T.gold.fill}; outline-offset: 2px; }
  @media (hover: hover) and (pointer: fine) { .tv-chip:hover { color: ${C.ink1}; transform: translateY(-1px); } }
  .tv-chip.on { color: ${T.gold.ink}; border-color: ${T.gold.fill}; box-shadow: inset 0 1px 0 rgba(255,255,255,.95), 0 0 20px ${T.gold.fill}55, 0 6px 14px rgba(10,14,20,.07); }
  .tv-answer { margin-top: 22px; min-height: 60px; }
  .tv-faq:hover span { color: ${T.gold.ink}; }

  @media (max-width: 960px) {
    .tv-split { flex-direction: column !important; align-items: stretch !important; }
    .tv-fan { width: 100%; max-width: 460px; margin: 0 auto; height: clamp(280px, 72vw, 400px); }
    .tv-startpic { width: 100% !important; max-width: 460px; margin: 0 auto; }
    .tv-personal > div:first-child { justify-content: center; }
    .tv-grid3 { grid-template-columns: 1fr; }
  }
  @media (max-width: 760px) { .tv-pair, .tv-grid.c2 { grid-template-columns: 1fr; } }
  @media (max-width: 640px) {
    .tv-ctas > * { width: 100%; }
    .tv-chips { justify-content: flex-start; }
    .tv-chip { font-size: 14px; text-align: left; }
    .tv-answerrow { flex-direction: column; align-items: flex-start !important; }
    .tv-answerrow .cta { width: 100%; }
    .tv-stationhead { align-items: flex-start; }
  }
`;
