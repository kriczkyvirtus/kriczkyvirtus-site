import { useState } from "react";
import { SitePage, SiteNav, SiteFooter, wrap } from "./SiteChrome.jsx";
import { C, T, glow, CARD, KICKER, Num, HaloButton } from "./CreamKit.jsx";

/* ═══════════════════════════════════════════════════════════════════
   FREE TOOLS v2 - /tools-v2 (review build, noindex). Will replace /tools.

   The old hub sorted tools by "tier" and "capital". This one answers the
   owner's question instead: where do I start? Three ways in, top to bottom:
     Start here      the Reinvest or Harvest Scorecard (roadmap station 01)
     The finder      pick the question on your mind -> the tool that answers it
     By station      every live tool under the roadmap station it serves (01-03);
                     04-06 are the personal side, worked one to one
   then how the tools work, the bridge to the workshop, and an FAQ.

   Only live tools are listed: Owner Dependency and Cash Flow Fortress have no
   page yet, so they are left off rather than shown as "coming soon".
   Copy rules: no em dashes, growth-first, no "capital" in our own words
   (the deep dives keep their product names until those pages are renamed).
   ═══════════════════════════════════════════════════════════════════ */

const H1 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.02, letterSpacing: "-.02em", margin: 0, fontSize: "clamp(42px,7vw,80px)", textWrap: "balance" };
const H2 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.05, letterSpacing: "-.015em", margin: "0 0 16px", fontSize: "clamp(34px,5.2vw,54px)", textWrap: "balance" };
const H3 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.15, margin: 0, fontSize: "clamp(22px,2.5vw,26px)" };
const EM = { fontStyle: "italic", fontWeight: 500, color: T.gold.ink };
const P = { fontSize: "clamp(15.5px,2vw,17px)", lineHeight: 1.7, color: C.ink2, margin: 0 };

const Sec = ({ id, children, style }) => (
  <section id={id} style={{ padding: "clamp(46px,7vw,88px) 0", scrollMarginTop: 80, ...style }}>{children}</section>
);
const Tile = ({ src, size = 52 }) => (
  <span className="tile" style={{ width: size, height: size, borderRadius: Math.round(size * 0.27) }}>
    <img src={src} alt="" width={Math.round(size * 0.66)} height={Math.round(size * 0.66)} draggable="false" style={{ display: "block" }} /></span>
);

/* ═══════════════════ THE TOOLS ═══════════════════ */

const TOOLS = {
  rh: { name: "Reinvest or Harvest Scorecard", href: "/reinvest-harvest", icon: "/icons/reinvest-harvest/c1.png", cover: "/img/rh-sample/page-01.jpg",
        q: "Should your next dollar of profit go back into the business, or out to you?",
        d: "Ten areas across the business and your personal wealth. Your report places you on the Reinvest or Harvest map and shows what to work on first.",
        meta: ["20 questions", "About 7 minutes", "16-page report"] },
  vd: { name: "Value Drivers", href: "/tools/wmbw", icon: "/icons/reinvest-harvest/c2.png", cover: "/img/vd-sample/page-01.jpg",
        q: "What’s driving your growth, and what’s holding it back?",
        d: "Rate the drivers that make a business stronger and easier to grow, and see which ones are working for you and which are costing you.",
        meta: ["Scored report", "Business side"] },
  constraint: { name: "Constraint Roadmap", href: "/constraint-roadmap", icon: "/icons/reinvest-harvest/c3.png", cover: null,
        q: "What’s the one thing capping your growth right now?",
        d: "Find the single biggest thing holding the business back, with three moves to start on, matched to your revenue.",
        meta: ["7 questions", "No email to start"] },
  team: { name: "Team Deep Dive", product: "Human Capital Deep-Dive", href: "/tools/human-capital", icon: "/img/icons/stage-fulfill-light.svg", cover: "/img/human/page-01.jpg",
        q: "Is your team ready for the next stage of growth?",
        d: "Hiring, keeping your best people, leadership depth and who can run things without you.",
        meta: ["10 areas", "Scored 1 to 6"] },
  customers: { name: "Customer Deep Dive", product: "Customer Capital Deep-Dive", href: "/tools/customer-capital", icon: "/img/icons/stage-leads-light.svg", cover: "/img/customer/page-01.jpg",
        q: "How strong are the customer relationships that power your revenue?",
        d: "How loyal your customers are, how concentrated your revenue is, and what keeps them coming back.",
        meta: ["10 areas", "Scored 1 to 6"] },
  systems: { name: "Systems Deep Dive", product: "Structural Capital Deep-Dive", href: "/tools/structural-capital", icon: "/img/icons/stage-sell-light.svg", cover: "/img/structural/page-01.jpg",
        q: "Are your systems ready to handle more volume?",
        d: "Written processes, the tools you run on, your data, and what breaks first when volume goes up.",
        meta: ["10 areas", "Scored 1 to 6"] },
  rr: { name: "Recurring Revenue Roadmap", product: "The 12 C’s", href: "/12cs-recurring-revenue", icon: "/icons/roadmap-system/why.png", cover: "/img/12cs-sample/page-01.jpg",
        q: "How predictable is your revenue, really?",
        d: "Score the 12 C’s that make revenue sticky. Skip the ones that don’t fit your business; the score only counts the ones that do.",
        meta: ["12 C’s", "Scored 1 to 6"] },
  bib: { name: "Business Independence Blueprint", href: "/tools/bib", icon: "/icons/roadmap-system/shield.png", cover: null,
        q: "Could the business keep growing without you in the room?",
        d: "How much of the business depends on you, across your team, your customers, your systems and your relationships.",
        meta: ["12 areas"] },
};

/* The finder: the question on an owner's mind -> the tool that answers it. */
const FINDER = [
  ["Where should my next dollar of profit go?", "rh"],
  ["What’s driving my growth, and what’s holding it back?", "vd"],
  ["What’s the one thing capping growth right now?", "constraint"],
  ["Is my team ready for more growth?", "team"],
  ["How strong are my customer relationships?", "customers"],
  ["Are my systems ready for more volume?", "systems"],
  ["How predictable is my revenue?", "rr"],
  ["Could the business run without me?", "bib"],
];

const STATIONS = [
  { n: "01", name: "Reinvest or Harvest?", tone: T.gold, icon: "/icons/reinvest-harvest/c1.png", tools: ["rh"],
    line: "Decide where the next dollar of profit goes, on purpose." },
  { n: "02", name: "Know Your Numbers", tone: T.gold, icon: "/icons/reinvest-harvest/c2.png", tools: ["vd"],
    line: "See what’s really driving the business, and what it’s costing you." },
  { n: "03", name: "Find The Constraint", tone: T.gold, icon: "/icons/reinvest-harvest/c3.png", tools: ["constraint", "team", "customers", "systems", "rr", "bib"],
    line: "Find the one thing capping growth, then look underneath it." },
];

const HOW = [
  ["Answer honestly", "Rough numbers are fine. Nobody audits anything, and you can stop and come back."],
  ["Get your report", "A scored report on your own business, with what to work on first. Some send it by email, so have yours handy."],
  ["Bring it to the room", "Your report is the starting point for a workshop or a free working session, so the time goes to your business."],
];

const FAQ = [
  ["Are the tools really free?", "Yes. No credit card, no trial, nothing to cancel. Some ask for your email so we can send your report."],
  ["Which one should I take first?", "The Reinvest or Harvest Scorecard. It covers the business and your personal wealth together, and points to where to look next. If one question is already keeping you up at night, use the finder above instead."],
  ["Do I need exact numbers?", "No. Ranges and good guesses are fine. The point is to see where you stand and which direction you’re heading."],
  ["What happens after I get my report?", "You can use it on your own. If you want a plan built on it, bring it to a Reinvest or Harvest Workshop or book a free working session."],
];

/* ═══════════════════ PIECES ═══════════════════ */

const Meta = ({ items, tone = T.gold }) => (
  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
    {items.map(m => (
      <span key={m} style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: ".06em", color: tone.ink, padding: "5px 10px", borderRadius: 999,
        background: "linear-gradient(180deg,#FFFEFB 0%,#F5EFE3 100%)", border: "1px solid #E6DFD1" }}>{m}</span>
    ))}
  </div>
);

/* A tool card. `hit` lights it when the finder points at it. */
const ToolCard = ({ id, hit }) => {
  const t = TOOLS[id];
  return (
    <a id={`tool-${id}`} href={t.href} className={`lift tv-tool${hit ? " hit" : ""}`}
      style={{ ...CARD, padding: 0, textDecoration: "none", display: "flex", flexDirection: "column", overflow: "hidden", scrollMarginTop: 110 }}>
      {t.cover ? (
        <div className="tv-cover"><img src={t.cover} alt={`${t.name} report cover`} width="680" height="880" loading="lazy" draggable="false" /></div>
      ) : (
        <div className="tv-cover tv-nocover"><Tile src={t.icon} size={84} /></div>
      )}
      <div style={{ padding: "20px 22px 22px", display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
          {t.cover && <Tile src={t.icon} size={40} />}
          <div>
            <div style={{ ...H3, fontSize: 22 }}>{t.name}</div>
            {t.product && <div style={{ fontSize: 11.5, color: C.ink4, marginTop: 2 }}>{t.product}</div>}
          </div>
        </div>
        <p style={{ fontSize: 15, lineHeight: 1.55, color: C.ink1, fontWeight: 600, margin: "0 0 6px" }}>{t.q}</p>
        <p style={{ ...P, fontSize: 14.5, lineHeight: 1.6, marginBottom: 14 }}>{t.d}</p>
        <div style={{ marginTop: "auto" }}>
          <Meta items={t.meta} />
          <div style={{ fontSize: 14.5, fontWeight: 700, color: T.gold.ink, marginTop: 14 }}>Start this tool <span aria-hidden="true">&rarr;</span></div>
        </div>
      </div>
    </a>
  );
};

/* One station: its header, then its tools. */
const Station = ({ s, pick, single }) => (
  <div style={{ marginTop: "clamp(40px,6vw,64px)", display: "flex", flexDirection: "column" }}>
    <div className="tv-stationhead">
      <Tile src={s.icon} size={56} />
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".18em", textTransform: "uppercase", color: s.tone.ink }}>Station {s.n}</div>
        <div style={{ ...H3, fontSize: "clamp(26px,3.2vw,32px)" }}>{s.name}</div>
        <p style={{ ...P, fontSize: 15, marginTop: 2 }}>{s.line}</p>
      </div>
    </div>
    <div className={single ? "tv-one" : "tv-grid"}>
      {s.tools.map(id => <ToolCard key={id} id={id} hit={pick === id} />)}
    </div>
  </div>
);

/* ═══════════════════ PAGE ═══════════════════ */

export default function ToolsV2() {
  const [pick, setPick] = useState(null);       /* the finder's chosen tool id */
  const [openQ, setOpenQ] = useState(null);

  const choose = (id) => {
    setPick(id);
    /* on a phone the answer card sits right under the chips, so leave the scroll alone */
  };
  const picked = pick ? TOOLS[pick] : null;

  return (
    <SitePage css={CSS}>
      <SiteNav current="Free Tools" />

      {/* ── HERO ── */}
      <Sec style={{ paddingTop: "clamp(34px,5vw,64px)" }}>
        <div style={{ ...wrap, display: "flex", gap: "clamp(28px,5vw,64px)", alignItems: "center" }} className="tv-split">
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
            <div style={KICKER}>Free tools for owners</div>
            <h1 style={H1}>Know where you stand <span style={EM}>before you change anything.</span></h1>
            <p style={{ ...P, fontSize: "clamp(17px,2.3vw,20px)", lineHeight: 1.55, marginTop: 22, maxWidth: 600 }}>
              Each tool takes one question about your business and gives you a scored report on your own numbers. No credit card, no sales call, nothing to cancel.
            </p>
            <div className="tv-ctas" style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 30 }}>
              <HaloButton href="/reinvest-harvest">Start with the scorecard</HaloButton>
              <a href="#finder" className="pbtn" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "18px 30px", borderRadius: 999,
                fontSize: 16, fontWeight: 700, textDecoration: "none", color: C.ink1 }}>Find the right tool</a>
            </div>
          </div>
          {/* three real report covers, fanned like the workbook on the homepage */}
          <div className="tv-fan" aria-hidden="true">
            {["/img/vd-sample/page-01.jpg", "/img/rh-sample/page-01.jpg", "/img/12cs-sample/page-01.jpg"].map((src, i) => (
              <img key={src} src={src} alt="" className={`tv-fanpage p${i}`} width="680" height="880" draggable="false" />
            ))}
          </div>
        </div>
      </Sec>

      {/* ── START HERE ── */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <div style={{ ...glow(T.gold), padding: "clamp(26px,4vw,42px)", display: "flex", gap: "clamp(24px,4vw,48px)", alignItems: "center" }} className="tv-split tv-start">
            <div style={{ flex: "0 0 auto", width: "min(32%, 300px)" }} className="tv-startpic">
              <img src="/img/rh-sample/page-01.jpg" alt="The Reinvest or Harvest report" width="680" height="880" loading="lazy"
                style={{ width: "100%", height: "auto", display: "block", borderRadius: 8, boxShadow: "0 1px 2px rgba(10,14,20,.08), 0 18px 40px rgba(10,14,20,.22), 0 0 30px rgba(200,162,78,.28)" }} />
            </div>
            <div style={{ flex: "1 1 0", minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, flexWrap: "wrap" }}>
                <span className="ppill" style={{ height: 30, padding: "0 12px 0 10px", fontSize: 12, color: T.gold.ink, borderColor: `${T.gold.fill}88` }}>
                  <span className="gem" style={{ background: `radial-gradient(circle at 35% 30%, #fff 0%, ${T.gold.fill} 45%, ${T.gold.ink} 100%)`, boxShadow: `0 0 8px ${T.gold.fill}aa` }} />
                  Start here</span>
                <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".16em", textTransform: "uppercase", color: C.ink3 }}>Roadmap station 01</span>
              </div>
              <h2 style={{ ...H2, fontSize: "clamp(32px,4.6vw,48px)" }}>The Reinvest or Harvest <span style={EM}>Scorecard</span></h2>
              <p style={{ ...P, marginBottom: 16 }}>
                Every dollar of profit goes one of two places: back into the business, or out to you. Twenty questions show which way your next dollar should go, across ten areas of the business and your personal wealth, and what to work on first.
              </p>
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
            <h2 style={H2}>What&rsquo;s on your <span style={EM}>mind?</span></h2>
            <p style={P}>Pick the question that sounds most like you. We&rsquo;ll point you at the tool that answers it.</p>
          </div>
          <div className="tv-chips" role="group" aria-label="Pick a question">
            {FINDER.map(([q, id]) => (
              <button key={q} type="button" onClick={() => choose(id)} aria-pressed={pick === id} className={`tv-chip${pick === id ? " on" : ""}`}>{q}</button>
            ))}
          </div>
          <div className="tv-answer" aria-live="polite">
            {picked ? (
              <div style={{ ...glow(T.gold), padding: "20px 22px", display: "flex", gap: 16, alignItems: "center" }} className="tv-answerrow">
                <Tile src={picked.icon} size={58} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".16em", textTransform: "uppercase", color: T.gold.ink, marginBottom: 4 }}>Your best starting point</div>
                  <div style={{ ...H3, fontSize: 24 }}>{picked.name}</div>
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
            <h2 style={H2}>Sorted by where they sit <span style={EM}>on the roadmap</span></h2>
            <p style={P}>The Owner&rsquo;s Virtus Roadmap has six stations. The free tools cover the first three, the business side. They&rsquo;re the same three stations you work at a Reinvest or Harvest Workshop.</p>
          </div>

          {/* 01 and 02 hold one tool each, so they share a row; 03 gets the full grid */}
          <div className="tv-pair">
            {STATIONS.slice(0, 2).map(s => <Station key={s.n} s={s} pick={pick} single />)}
          </div>
          <Station s={STATIONS[2]} pick={pick} />

          {/* stations 04-06 */}
          <div style={{ ...CARD, marginTop: "clamp(40px,6vw,64px)", padding: "clamp(24px,3.6vw,34px)", display: "flex", gap: 22, alignItems: "center" }} className="tv-split tv-personal">
            <div style={{ display: "flex", gap: 10, flex: "0 0 auto" }}>
              {["c4", "c5", "c6"].map(c => <Tile key={c} src={`/icons/reinvest-harvest/${c}.png`} size={54} />)}
            </div>
            <div style={{ flex: "1 1 0", minWidth: 0 }}>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".18em", textTransform: "uppercase", color: T.green.ink, marginBottom: 4 }}>Stations 04 to 06 &middot; the personal side</div>
              <div style={{ ...H3, marginBottom: 6 }}>The Profit Split System, Build The Outside, Your Wealth North Star</div>
              <p style={{ ...P, fontSize: 15 }}>These depend on your whole financial picture, so they&rsquo;re worked one to one rather than by a form. The scorecard gives you a first read on the personal side; the rest starts at your Execution Debrief after a workshop.</p>
            </div>
          </div>
        </div>
      </Sec>

      {/* ── HOW THEY WORK ── */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <div style={{ textAlign: "center" }}>
            <div style={KICKER}>How the tools work</div>
            <h2 style={H2}>Three steps, <span style={EM}>no catch</span></h2>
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
            <p style={{ ...P, maxWidth: 600, margin: "0 auto 28px" }}>
              Bring your report to a Reinvest or Harvest Workshop: one afternoon in West Chester with twenty owners, working Stations 01 to 03 on your numbers. You leave with a written 90-day plan.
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
  .tv-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; margin-top: 22px; }
  .tv-pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 28px; }
  .tv-pair > div { min-width: 0; }
  .tv-one { display: grid; grid-template-columns: 1fr; margin-top: 22px; flex: 1; }
  .tv-one > a { height: 100%; }
  .tv-one .tv-cover img { width: min(44%, 230px); }
  .tv-grid3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
  .tv-stationhead { display: flex; gap: 16px; align-items: center; padding-bottom: 16px; border-bottom: 1px solid ${C.rule}; }

  /* a tool card: the report's own cover on top */
  .tv-cover { height: 210px; overflow: hidden; display: flex; justify-content: center; align-items: flex-start; padding-top: 20px;
    background: linear-gradient(180deg, #EFE9DE 0%, #F7F3EC 100%); border-bottom: 1px solid ${C.ruleLight}; }
  .tv-cover img { width: 62%; height: auto; border-radius: 5px; box-shadow: 0 1px 2px rgba(10,14,20,.1), 0 14px 30px rgba(10,14,20,.22);
    transition: transform .4s ease; }
  .tv-nocover { align-items: center; padding-top: 0; }
  @media (hover: hover) and (pointer: fine) {
    .tv-tool:hover { border-color: ${T.gold.fill}88 !important; box-shadow: 0 0 26px ${T.gold.fill}33, 0 10px 28px rgba(10,14,20,.08) !important; }
    .tv-tool:hover .tv-cover img { transform: translateY(-4px) rotate(-1deg); }
  }
  .tv-tool.hit { border-color: ${T.gold.fill} !important; box-shadow: 0 0 0 1px ${T.gold.fill}, 0 0 34px ${T.gold.fill}55, 0 10px 28px rgba(10,14,20,.1) !important; }

  /* the fanned covers in the hero */
  .tv-fan { flex: 0 0 auto; width: min(46%, 500px); height: clamp(340px, 36vw, 470px); position: relative; }
  .tv-fanpage { position: absolute; top: 50%; left: 50%; width: 52%; height: auto; border-radius: 6px;
    box-shadow: 0 1px 2px rgba(10,14,20,.1), 0 22px 46px rgba(10,14,20,.26); transition: transform .5s cubic-bezier(.4,0,.2,1); }
  .tv-fanpage.p0 { transform: translate(-96%, -50%) rotate(-9deg) scale(.88); }
  .tv-fanpage.p2 { transform: translate(-4%, -50%) rotate(9deg) scale(.88); }
  .tv-fanpage.p1 { transform: translate(-50%, -52%); z-index: 2; box-shadow: 0 1px 2px rgba(10,14,20,.1), 0 26px 54px rgba(10,14,20,.3), 0 0 36px rgba(200,162,78,.3); }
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

  @media (max-width: 1000px) {
    .tv-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 960px) {
    .tv-split { flex-direction: column !important; align-items: stretch !important; }
    .tv-fan { width: 100%; max-width: 460px; margin: 0 auto; height: clamp(280px, 72vw, 400px); }
    .tv-startpic { width: min(60%, 260px) !important; margin: 0 auto; }
    .tv-personal > div:first-child { justify-content: center; }
    .tv-grid3 { grid-template-columns: 1fr; }
  }
  @media (max-width: 760px) { .tv-pair { grid-template-columns: 1fr; } }
  @media (max-width: 640px) {
    .tv-grid { grid-template-columns: 1fr; }
    .tv-ctas > * { width: 100%; }
    .tv-chips { justify-content: flex-start; }
    .tv-chip { font-size: 14px; text-align: left; }
    .tv-answerrow { flex-direction: column; align-items: flex-start !important; }
    .tv-answerrow .cta { width: 100%; }
    .tv-stationhead { align-items: flex-start; }
  }
`;
