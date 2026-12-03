import { useState } from "react";
import { SitePage, SiteNav, SiteFooter, wrap, GoldButton } from "./SiteChrome.jsx";
import { C, T, DARK, glow, CARD, KICKER, HaloButton } from "./CreamKit.jsx";
import { TOOLS } from "./toolsData.js";
import BarbellMark from "./BarbellMark.jsx";
import { LV_CSS } from "./LandingVisuals.jsx";
import { ToolCard, Tick, WS_TICKS, nextWorkshop, LATTICE_GOLD, Head, Sec, H1, H3, EM, P, HOME_CSS } from "./HomeV2.jsx";

/* ═══════════════════════════════════════════════════════════════════
   FREE TOOLS v2 - /tools-v2 (review build, noindex). Will replace /tools.
   Rebuilt 3 Dec 2026 on the homepage's system so the two read as one site:
   the same type scale, tool cards (one-pager icons, red FREE pill, gold
   line, the tool page's animation on hover), workshop card, FAQ and buttons.

   Order: hero (above the fold) -> start here (the scorecard) -> the finder
   (pick the problem that sounds like you) -> every tool by roadmap station
   -> how the tools work -> the workshop -> FAQs.
   Copy rules: benefit first, then the benefit of the benefit; growth-first;
   no em dashes; every CTA a shine button.
   ═══════════════════════════════════════════════════════════════════ */

/* the button on each tool card */
const CTA = {
  rh: "Get your free scorecard", vd: "Score Your Value Drivers", team: "Start the deep dive",
  customers: "Start the deep dive", systems: "Start the deep dive", rr: "Score your 12 C’s",
};

/* The finder: a problem an owner would say out loud -> the tool for it. */
const FINDER = [
  ["I’m not sure how much to put back in vs take out", "rh"],
  ["I keep “reinvesting” without seeing ROI", "vd"],
  ["Everything still runs through me", "team"],
  ["I’m worried about losing key people", "team"],
  ["Revenue would stall if I stepped back", "customers"],
  ["Too many processes live in my head", "systems"],
  ["Our revenue is hard to predict month to month", "rr"],
];

const STATIONS = [
  { n: "01", name: "Reinvest or Harvest?", tone: T.gold, icon: "/icons/reinvest-harvest/c1.png", tools: ["rh"],
    line: "Decide what to reinvest and what to take out, without sacrificing your freedom." },
  { n: "02", name: "Know Your Numbers", tone: T.gold, icon: "/icons/reinvest-harvest/c2.png", tools: ["vd"],
    line: "See which improvements create real ROI before you spend a dollar on them." },
  { n: "03", name: "Find The Constraint", tone: T.gold, icon: "/icons/reinvest-harvest/c3.png", tools: ["team", "customers", "systems", "rr"],
    line: "Find the one thing capping growth, so you stop paying for problems you don’t have yet." },
];

const HOW = [
  ["No prep, no spreadsheets", "Rough numbers and good guesses work, so you can do it tonight instead of waiting for the books to close."],
  ["See your blind spots in minutes", "Your report shows what’s working, what’s quietly costing you and what to do first, so you stop guessing where to start."],
  ["Go deeper 1-on-1 with our team", "Bring your report to a workshop or a free working session, so our team can make everything more detailed and more personalized so you can have confidence executing in the areas your business needs for long-term sustainable growth."],
];

const FAQ = [
  ["Are the tools really free?", "Yes. No credit card, no trial, nothing to cancel. Some ask for your email so we can send your report.", { href: "/reinvest-harvest", label: "Get your free scorecard", dark: true }],
  ["Which one should I take first?", "The Reinvest or Harvest Scorecard. It looks at the business and your personal freedom together, so it tells you where to look next. If one problem is already keeping you up at night, use the finder above instead.", { href: "#finder", label: "Find the right tool" }],
  ["Do I need exact numbers?", "No. Ranges and good guesses are fine. The point is to see where you stand and which way you’re heading, not to audit anything."],
  ["What happens after I get my report?", "Use it on your own if you like. If you want it turned into a plan you’ll actually run, bring it to a Reinvest or Harvest Workshop or book a free working session.", { href: "/workshop-rh", label: "Reserve a workshop seat", dark: true }],
];

const Tile = ({ src, size = 56 }) => (
  <span className="tile" style={{ width: size, height: size, borderRadius: Math.round(size * 0.27) }}>
    <img src={src} alt="" width={Math.round(size * 0.68)} height={Math.round(size * 0.68)} draggable="false" style={{ display: "block" }} /></span>
);

const Chips = ({ items }) => (
  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
    {items.map(m => <span key={m} className="tv-meta">{m}</span>)}
  </div>
);

/* One roadmap station: its header, then its tool cards. */
const Station = ({ s, pick }) => (
  <div className="tv-station">
    <div className="tv-stationhead">
      <Tile src={s.icon} size={72} />
      <div>
        <div style={{ ...KICKER, fontSize: "clamp(11px,.72vw,13px)", color: s.tone.ink, marginBottom: 4 }}>Station {s.n}</div>
        <div style={{ ...H3, fontSize: "clamp(28px,2.1vw,40px)" }}>{s.name}</div>
        <p style={{ ...P, marginTop: 4 }}>{s.line}</p>
      </div>
    </div>
    <div className={`tv-grid n${s.tools.length}`}>
      {s.tools.map(id => (
        <div key={id} id={`tool-${id}`} className={`tv-cell${pick === id ? " hit" : ""}`}>
          <ToolCard id={id} cta={CTA[id]} />
        </div>
      ))}
    </div>
  </div>
);

/* Station 03, as the workbook teaches it: the 3-Stage Constraint Framework. Each stage shows
   what it looks like, a few of what sits underneath, and the free tool that digs into it. */
const STAGES = [
  { n: 1, name: "Qualified Leads", d: "Not enough of the right customers.", tell: "Capacity sits idle, or you take work you shouldn’t.",
    under: ["Improving your offer", "Fixing ad targeting for your ideal customer", "Acquisition channel dependency", "Client concentration"], tools: ["customers"] },
  { n: 2, name: "Capacity to Sell", d: "Leads arrive faster than you can convert them.", tell: "Good leads go cold waiting for a reply or a proposal.",
    under: ["Hiring the right sales role by workflow", "A sales process built for easier buying", "Revenue that grows only through you", "No recurring revenue offer"], tools: ["rr", "team"] },
  { n: 3, name: "Capacity to Fulfill", d: "You can’t fulfill more without breaking.", tell: "Quality slips or lead times grow as volume rises.",
    under: ["Equipping your team with “exoskeletons”", "Workflow automation", "Margin structure", "Vendor dependency"], tools: ["systems", "team"] },
];

const MiniTool = ({ id, pick }) => {
  const t = TOOLS[id];
  return (
    <a href={t.page} className={`tv-mini${pick === id ? " hit" : ""}`} id={`tool-${id}`}>
      <span className="tile" style={{ width: 56, height: 56, borderRadius: 15, overflow: "hidden", flex: "0 0 auto" }}>
        <img src={t.icon} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /></span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span className="tv-mininame">{t.name}</span>
        <span className="hv-datepill tv-minifree">Free</span>
      </span>
      <svg className="tv-miniarrow" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </a>
  );
};

function ConstraintStation({ pick }) {
  const s = STATIONS[2];
  return (
    <div className="tv-station">
      <div className="tv-stationhead">
        <Tile src={s.icon} size={72} />
        <div>
          <div style={{ ...KICKER, fontSize: "clamp(11px,.72vw,13px)", color: s.tone.ink, marginBottom: 4 }}>Station {s.n}</div>
          <div style={{ ...H3, fontSize: "clamp(28px,2.1vw,40px)" }}>{s.name}</div>
          <p style={{ ...P, marginTop: 4 }}>Which stage is your current constraint, and which constraint will come next?</p>
        </div>
      </div>
      <p style={{ ...P, margin: "22px 0 0", maxWidth: "62em" }}>
        Every business is held back at one of three stages. Start with two questions: if you got double your qualified leads tomorrow, could you sell them all? Could you fulfill them all? Whichever answer is &ldquo;no&rdquo; is your stage.
      </p>
      <div className="tv-stages">
        {STAGES.map(g => (
          <div key={g.n} className="tv-stage">
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span className="tv-stagen">{g.n}</span>
              <div>
                <div style={{ ...KICKER, fontSize: "clamp(11px,.72vw,13px)", color: T.gold.ink, marginBottom: 2 }}>Stage {g.n}</div>
                <div style={{ ...H3, fontSize: "clamp(26px,1.9vw,36px)" }}>{g.name}</div>
              </div>
            </div>
            <p style={{ ...P, color: C.ink1, fontWeight: 600, marginTop: 14 }}>{g.d}</p>
            <p style={{ ...P, marginTop: 6 }}><b style={{ color: T.gold.ink }}>The tell:</b> {g.tell}</p>
            <div className="tv-under">
              <div style={{ ...KICKER, fontSize: 11, color: C.ink3, marginBottom: 8 }}>What can sit underneath</div>
              <ul>{g.under.map(u => <li key={u}>{u}</li>)}</ul>
            </div>
            <div className="tv-minis">
              <div style={{ ...KICKER, fontSize: 11, color: C.ink3, marginBottom: 2 }}>Free tools for this stage</div>
              {g.tools.map(id => <MiniTool key={id} id={id} pick={pick} />)}
            </div>
          </div>
        ))}
      </div>
      <div className="tv-across">
        <span style={{ ...KICKER, fontSize: 11, color: T.gold.ink, margin: 0 }}>Across all three stages</span>
        {["Owner dependency", "Cash flow health", "Financial metrics tracking"].map(x => <span key={x} className="tv-meta">{x}</span>)}
      </div>
    </div>
  );
}

export default function ToolsV2() {
  const [pick, setPick] = useState(null);       /* the finder's chosen chip (its index) */
  const [openQ, setOpenQ] = useState(null);
  const pickedId = pick === null ? null : FINDER[pick][1];
  const picked = pickedId ? TOOLS[pickedId] : null;
  const next = nextWorkshop();
  const rh = TOOLS.rh;

  return (
    <SitePage css={HOME_CSS + LV_CSS + CSS}>
      <SiteNav current="Free Tools" />

      {/* ── HERO: above the fold ── */}
      <section className="tv-hero">
        <div style={{ ...wrap, display: "flex", gap: "clamp(32px,4vw,90px)", alignItems: "center", width: "100%" }} className="tv-split">
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
            <div style={{ ...KICKER, fontSize: "clamp(14.4px,1.04vw,20px)", letterSpacing: ".14em" }}>Free tools for owners doing $1M–$10M+ a year</div>
            <h1 style={{ ...H1, fontSize: "clamp(40px,3.95vw,84px)" }}>Know where you stand <span style={EM}>before you spend a dollar fixing it.</span></h1>
            <p style={{ ...P, fontSize: "clamp(17px,1.25vw,23px)", lineHeight: 1.55, marginTop: 24, maxWidth: "36em" }}>
              In a few minutes, see what&rsquo;s working, what&rsquo;s quietly costing you and what to fix first. So your next hire, your next dollar and your next hour go where they create ROI, instead of wherever &ldquo;feels&rdquo; urgent.
            </p>
            <div className="tv-herocta">
              <div className="tv-ctawrap">
                <HaloButton href="/reinvest-harvest">Get your free scorecard</HaloButton>
                <span className="hv-datepill tv-free">Free</span>
              </div>
              <p className="tv-freenote">No credit card, no sales call, nothing to cancel.</p>
            </div>
          </div>
          {/* three real inside pages, fanned */}
          <div className="tv-fan" aria-hidden="true">
            {["/img/vd-sample/page-03.jpg", "/img/reinvest-harvest/page-06.jpg", "/img/12cs-sample/page-15.jpg"].map((src, i) => (
              <img key={src} src={src} alt="" className={`tv-fanpage p${i}`} width="680" height="880" draggable="false" />
            ))}
          </div>
        </div>
      </section>

      {/* ── START HERE: the scorecard ── */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <div className="tv-start tv-split">
            <div className="tv-startbb">
              <span className="hv-bbword w0" style={{ color: T.gold.fill }}>Reinvest</span>
              <div className="hv-bbmark"><BarbellMark /></div>
              <span className="hv-bbword w1" style={{ color: T.green.fill }}>Harvest</span>
            </div>
            <div style={{ flex: "1 1 0", minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16, flexWrap: "wrap" }}>
                <span className="hv-datepill" style={{ letterSpacing: ".12em", textTransform: "uppercase" }}>Start here</span>
                <span className="hv-toolname">{rh.name}</span>
              </div>
              <h2 style={{ ...H3, fontSize: "clamp(32px,2.7vw,54px)", lineHeight: 1.08 }}>{rh.q}</h2>
              <p className="hv-toolso" style={{ margin: "14px 0 20px" }}>{rh.so}</p>
              <Chips items={rh.meta} />
              <div className="tv-ctas" style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 26 }}>
                <HaloButton href="/reinvest-harvest">Get your free scorecard</HaloButton>
              </div>
            </div>
          </div>
        </div>
      </Sec>

      {/* ── THE FINDER ── */}
      <Sec id="finder" style={{ paddingTop: 0 }}>
        <div style={{ ...wrap, maxWidth: 1400 }}>
          <Head kicker="Not sure where to start?" center maxW={1100}
            sub="Pick the one that sounds most like you, and skip straight to the tool that deals with it.">
            What&rsquo;s keeping you <span style={EM}>up at night?</span>
          </Head>
          <div className="tv-chips" role="group" aria-label="Pick what sounds like you">
            {FINDER.map(([q], i) => (
              <button key={q} type="button" onClick={() => setPick(i)} aria-pressed={pick === i} className={`tv-chip${pick === i ? " on" : ""}`}>{q}</button>
            ))}
          </div>
          <div className="tv-answer" aria-live="polite">
            {picked ? (
              <div style={{ ...glow(T.gold), padding: "clamp(20px,1.8vw,30px)", display: "flex", gap: 20, alignItems: "center" }} className="tv-answerrow">
                <span className="tile tv-ansicon" style={{ width: 84, height: 84, borderRadius: 22, overflow: "hidden" }}>
                  <img src={picked.icon} alt="" style={{ width: /onepagers/.test(picked.icon) ? "100%" : "68%", height: /onepagers/.test(picked.icon) ? "100%" : "68%", objectFit: "cover", display: "block" }} />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="hv-toolname" style={{ marginBottom: 6 }}>Start with the {picked.name}</div>
                  <div style={{ ...H3, fontSize: "clamp(24px,1.8vw,34px)" }}>{picked.q}</div>
                  <p style={{ ...P, color: T.gold.ink, fontStyle: "italic", marginTop: 6 }}>{picked.so}</p>
                </div>
                <HaloButton href={picked.page} size={17.5} style={{ flex: "0 0 auto" }}>Start</HaloButton>
              </div>
            ) : (
              <p style={{ fontSize: 15, color: C.ink4, textAlign: "center", margin: 0, padding: "18px 0" }}>Your match shows here.</p>
            )}
          </div>
        </div>
      </Sec>

      {/* ── EVERY TOOL, BY STATION ── */}
      <Sec id="all" style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <Head kicker="Every free tool" center maxW={1300} subW="58em"
            sub="Each tool matches a station on the Owner’s Virtus Roadmap, so you work on what matters now and leave what can wait. The free tools cover the business side, the same three stations you work at a Reinvest or Harvest Workshop.">
            The right problem, <span style={EM}>in the right order</span>
          </Head>

          <div className="tv-pair">
            {STATIONS.slice(0, 2).map(s => <Station key={s.n} s={s} pick={pickedId} />)}
          </div>
          <ConstraintStation pick={pickedId} />

          {/* stations 04-06 */}
          <div style={{ ...CARD, marginTop: "clamp(40px,5vw,72px)", padding: "clamp(24px,2.6vw,40px)", display: "flex", gap: 28, alignItems: "center" }} className="tv-split tv-personal">
            <div style={{ display: "flex", gap: 14, flex: "0 0 auto", paddingBottom: 12 }}>
              {[["c4", "04", T.green], ["c5", "05", T.green], ["c6", "06", T.cyan]].map(([c, n, tone]) => (
                <span key={c} className="tv-numtile">
                  <Tile src={`/icons/reinvest-harvest/${c}.png`} size={76} />
                  <span className="tv-numpill" style={{ color: tone.ink, borderColor: `${tone.fill}99`, boxShadow: `0 2px 6px rgba(10,14,20,.08), 0 0 12px ${tone.fill}40` }}>{n}</span>
                </span>
              ))}
            </div>
            <div style={{ flex: "1 1 0", minWidth: 0 }}>
              <div style={{ ...KICKER, fontSize: "clamp(11px,.72vw,13px)", color: T.green.ink, marginBottom: 6 }}>Stations 04 to 06 &middot; the personal side</div>
              <div style={{ ...H3, fontSize: "clamp(26px,2vw,38px)", marginBottom: 8 }}>Where what the business earns becomes freedom that doesn&rsquo;t depend on it</div>
              <p style={P}>The Profit Split System, Build The Outside and Your Wealth North Star depend on your whole financial picture, so they&rsquo;re worked one-on-one, starting at your Execution Debrief after a workshop.<a href="#notes" className="tv-fn" aria-label="Note 1">1</a> The scorecard gives you a first read on your personal side today.</p>
            </div>
          </div>
        </div>
      </Sec>

      {/* ── HOW THEY WORK ── */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <Head kicker="How the tools work" center maxW={1200}>A few minutes in, <span style={EM}>a clear next move out</span></Head>
          <div className="tv-grid3" style={{ marginTop: 34 }}>
            {HOW.map(([t, d], i) => (
              <div key={t} className="tv-how">
                <span className="tv-hown">{String(i + 1).padStart(2, "0")}</span>
                <div style={{ ...H3, margin: "14px 0 8px" }}>{t}</div>
                <p style={P}>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </Sec>

      {/* ── THE WORKSHOP ── */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <div className="tv-ws tv-split">
            <div style={{ flex: "1 1 0", minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", marginBottom: 14 }}>
                <span className="hv-tooltag">Live &middot; in person</span>
                <span className="hv-datepill">{next ? next.short : "Date soon"}</span>
              </div>
              <div className="hv-toolname" style={{ marginBottom: 8 }}>Reinvest or Harvest Workshop</div>
              <h2 style={{ ...H3, fontSize: "clamp(32px,2.7vw,54px)", lineHeight: 1.08 }}>A tool tells you where you stand. <span style={EM}>The workshop turns it into a plan.</span></h2>
              <p style={{ ...P, margin: "16px 0 16px" }}>One afternoon on your own numbers pointed at your highest ROI opportunities, so the next 90 days go towards the moves that matter, not whatever &ldquo;feels&rdquo; urgent.</p>
              <ul style={{ listStyle: "none", margin: "0 0 24px", padding: 0 }}>{WS_TICKS.map(t => <Tick key={t}>{t}</Tick>)}</ul>
              <div className="tv-ctas" style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                <HaloButton href="/workshop-rh">Reserve your seat</HaloButton>
                <GoldButton href="/free-session">Book a Free Working Session Call</GoldButton>
              </div>
            </div>
            <div className="tv-wsfan" aria-hidden="true">
              {["/img/workshop/framework.jpg", "/img/workshop/page-roadmap.jpg", "/img/workshop/page-sprint.jpg"].map((src, i) => (
                <img key={src} src={src} alt="" className={`tv-fanpage p${i}`} draggable="false" />
              ))}
            </div>
          </div>
        </div>
      </Sec>

      {/* ── FAQ ── */}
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

      {/* ── NOTES ── */}
      <section id="notes" style={{ padding: "0 0 clamp(40px,5vw,72px)", scrollMarginTop: 110 }}>
        <div style={{ ...wrap, maxWidth: 1100 }}>
          <div style={{ borderTop: `1px solid ${C.rule}`, paddingTop: 22, display: "flex", gap: 10, fontSize: 13, lineHeight: 1.65, color: C.ink3 }}>
            <span style={{ fontWeight: 700, color: T.gold.ink }}>1</span>
            <p style={{ margin: 0 }}>
              Personal-side services (stations 04 to 06) are provided by Kriczky Wealth Management LLC, a separate registered investment advisor, working as one coordinated team with your CPA or accountant. Kriczky Virtus, LLC coordinates your business, wealth, and tax strategies so all three work from one aligned plan. Edward Kriczky owns both firms, which is a conflict of interest disclosed in Form ADV. You are never required to engage either firm to work with the other, and you may use any business consultant, investment advisor, or accountant you choose. Nothing on this page is individualized financial, tax, legal, or accounting advice.
            </p>
          </div>
        </div>
      </section>

      <SiteFooter />
    </SitePage>
  );
}

const CSS = `
  .tv-hero { min-height: calc(100svh - var(--navh, 76px)); display: flex; align-items: center; padding: clamp(28px,3vw,56px) 0; box-sizing: border-box; }
  .tv-freepill { display: flex; align-items: center; gap: 12px; margin-top: 20px; font-size: clamp(14px,.95vw,17px); color: ${C.ink3}; flex-wrap: wrap; }
  .tv-freepill .hv-datepill { letter-spacing: .12em; text-transform: uppercase; }

  /* fanned inside pages: hero and workshop */
  .tv-fan { flex: 0 0 auto; width: min(46%, 880px); height: clamp(360px, 34vw, 640px); position: relative; }
  .tv-wsfan { flex: 0 0 auto; width: min(44%, 760px); height: clamp(320px, 28vw, 540px); position: relative; }
  .tv-fanpage { position: absolute; top: 50%; left: 50%; width: 50%; height: auto; border-radius: 6px;
    box-shadow: 0 1px 2px rgba(10,14,20,.1), 0 22px 46px rgba(10,14,20,.22); transition: transform .5s cubic-bezier(.4,0,.2,1); }
  .tv-fanpage.p0 { transform: translate(-96%, -50%) rotate(-9deg) scale(.88); }
  .tv-fanpage.p2 { transform: translate(-4%, -50%) rotate(9deg) scale(.88); }
  .tv-fanpage.p1 { transform: translate(-50%, -52%); z-index: 2; box-shadow: 0 1px 2px rgba(10,14,20,.1), 0 26px 54px rgba(10,14,20,.26), 0 0 36px rgba(200,162,78,.3); }
  @media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
    .tv-fan:hover .p0, .tv-ws:hover .p0 { transform: translate(-108%, -50%) rotate(-13deg) scale(.88); }
    .tv-fan:hover .p2, .tv-ws:hover .p2 { transform: translate(8%, -50%) rotate(13deg) scale(.88); }
  }

  /* start here */
  .tv-start { display: flex; gap: clamp(28px,3.4vw,64px); align-items: center; padding: clamp(18px,1.8vw,30px);
    background: linear-gradient(180deg,#FFFEFB 0%,#F7F1E4 100%); border: 1px solid ${T.gold.fill}88; border-radius: 24px;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.9), 0 0 30px ${T.gold.fill}26, 0 16px 34px rgba(10,14,20,.1); }
  .tv-startbb { flex: 0 0 auto; width: min(46%, 820px); aspect-ratio: 16 / 10; border-radius: 18px; display: flex; align-items: center; justify-content: center; gap: 14px; padding: 0 22px;
    background: ${LATTICE_GOLD} 0 0 / 40px 40px, radial-gradient(ellipse 70% 80% at 50% 50%, rgba(200,162,78,.16), transparent 70%), ${DARK};
    box-shadow: inset 0 0 0 1px rgba(200,162,78,.35), 0 18px 40px rgba(10,14,20,.22); }
  .tv-startbb .hv-bbword { font-size: clamp(24px,2.1vw,42px); }
  .tv-startbb .hv-bbmark { width: 52%; }
  @media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
    .tv-start:hover .hv-bbmark { animation: hv-rock 3.6s ease-in-out infinite; }
    .tv-start:hover .hv-bbword.w0 { animation: hv-glow0 3.6s ease-in-out infinite; }
    .tv-start:hover .hv-bbword.w1 { animation: hv-glow1 3.6s ease-in-out infinite; }
  }
  .tv-meta { font-size: clamp(12px,.8vw,14px); font-weight: 700; letter-spacing: .06em; color: ${T.gold.ink}; padding: 6px 12px; border-radius: 999px;
    background: linear-gradient(180deg,#FFFEFB 0%,#F5EFE3 100%); border: 1px solid #E6DFD1; }

  /* the finder */
  .tv-chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 30px; }
  .tv-chip { font-family: 'DM Sans',sans-serif; font-size: clamp(15px,1.05vw,19px); font-weight: 600; color: ${C.ink2}; padding: 14px 22px; border-radius: 999px; cursor: pointer; min-height: 48px;
    background: linear-gradient(180deg,#FFFEFB 0%,#F5EFE3 100%); border: 1px solid #E6DFD1;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.95), 0 1px 2px rgba(10,14,20,.06), 0 6px 14px rgba(10,14,20,.07);
    transition: color .2s ease, border-color .2s ease, box-shadow .25s ease, transform .25s ease; }
  .tv-chip:focus-visible { outline: 2px solid ${T.gold.fill}; outline-offset: 2px; }
  @media (hover: hover) and (pointer: fine) { .tv-chip:hover { color: ${C.ink1}; transform: translateY(-1px); border-color: ${T.gold.fill}88; } }
  .tv-chip.on { color: ${T.gold.ink}; border-color: ${T.gold.fill}; box-shadow: inset 0 1px 0 rgba(255,255,255,.95), 0 0 20px ${T.gold.fill}55, 0 6px 14px rgba(10,14,20,.07); }
  .tv-answer { margin-top: 24px; min-height: 60px; }

  /* stations and their tool cards (the homepage card, sized by the grid) */
  .tv-station { margin-top: clamp(40px,5vw,72px); display: flex; flex-direction: column; min-width: 0; }
  .tv-stationhead { display: flex; gap: 20px; align-items: center; padding-bottom: 20px; border-bottom: 1px solid ${C.rule}; }
  .tv-pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 clamp(20px,2vw,36px); }
  .tv-grid { display: grid; gap: clamp(16px,1.4vw,26px); margin-top: 26px; flex: 1; }
  .tv-grid.n1 { grid-template-columns: 1fr; }
  .tv-grid.n4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .tv-cell { min-width: 0; display: flex; scroll-margin-top: 110px; border-radius: 22px; transition: box-shadow .3s ease; }
  .tv-cell .hv-tool { width: auto !important; height: auto !important; flex: 1 1 auto; margin: 0 !important; }
  .tv-cell .hv-toolshot { height: clamp(260px, 17vw, 330px); }
  .tv-grid.n1 .hv-toolshot { height: clamp(260px, 19vw, 380px); }
  .tv-cell.hit .hv-tool { border-color: ${T.gold.fill} !important; box-shadow: 0 0 0 1px ${T.gold.fill}, 0 0 34px ${T.gold.fill}55, 0 10px 28px rgba(10,14,20,.1) !important; }

  /* how it works */
  .tv-grid3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(16px,1.6vw,30px); }
  .tv-how { padding: clamp(24px,2vw,36px); border-radius: 20px; background: #fff; border: 1px solid ${C.rule}; box-shadow: 0 1px 2px rgba(10,14,20,.04), 0 10px 26px rgba(10,14,20,.06);
    transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease; }
  .tv-hown { font: 700 clamp(30px,2vw,40px)/1 'Playfair Display',serif; color: ${T.gold.ink}; transition: color .25s ease; }
  @media (hover: hover) and (pointer: fine) {
    .tv-how:hover { transform: translateY(-3px); border-color: ${T.gold.fill}99; box-shadow: 0 0 26px ${T.gold.fill}33, 0 16px 34px rgba(10,14,20,.09); }
    .tv-how:hover .tv-hown { color: ${T.cyan.ink}; }
  }

  /* the workshop */
  .tv-ws { display: flex; gap: clamp(28px,3.4vw,64px); align-items: center; padding: clamp(24px,2.6vw,48px);
    background: linear-gradient(180deg,#FFFEFB 0%,#F7F1E4 100%); border: 1px solid ${T.gold.fill}88; border-radius: 24px;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.9), 0 0 30px ${T.gold.fill}26, 0 16px 34px rgba(10,14,20,.1); }

  /* hero CTA with the FREE pill tucked over its bottom edge */
  .tv-herocta { display: inline-flex; flex-direction: column; align-items: center; margin-top: 34px; }
  .tv-ctawrap { position: relative; display: inline-flex; flex-direction: column; align-items: center; }
  .tv-ctawrap .cta { padding-bottom: 22px !important; }
  .tv-free { position: relative; z-index: 3; margin-top: -16px; font-size: clamp(16px,1.15vw,21px) !important; padding: 8px 24px 7px !important; letter-spacing: .14em !important; text-transform: uppercase !important; }
  .tv-freenote { margin: 12px 0 0; font-size: clamp(14px,.95vw,17px); color: ${C.ink3}; text-align: center; }
  /* stations 01 and 02 share rows, so their headers and cards line up */
  .tv-pair { grid-template-rows: auto auto; }
  .tv-pair > .tv-station { display: grid; grid-template-rows: subgrid; grid-row: span 2; }
  .tv-pair .tv-grid { margin-top: 26px; }
  /* buttons on the tool cards hug their text */
  .tv-cell .hv-tool .hv-toolbody > div:last-child { text-align: center; }
  .tv-cell .hv-tool .cta { display: inline-flex !important; width: auto !important; padding-left: 30px !important; padding-right: 30px !important; }
  /* station 03: the three-stage constraint framework */
  .tv-stages { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(16px,1.6vw,30px); margin-top: 26px; }
  .tv-stage { display: flex; flex-direction: column; padding: clamp(22px,1.9vw,34px); border-radius: 22px; background: #fff; border: 1px solid ${C.rule};
    box-shadow: 0 1px 2px rgba(10,14,20,.04), 0 12px 28px rgba(10,14,20,.07); }
  .tv-stagen { display: inline-flex; align-items: center; justify-content: center; width: 54px; height: 54px; border-radius: 50%; flex: 0 0 auto;
    font: 700 26px/1 'Playfair Display',serif; color: ${T.gold.ink}; background: linear-gradient(180deg,#FFFEFB 0%,#F7F2E8 100%); border: 1px solid #E6DFD1;
    box-shadow: inset 0 1px 0 #fff, 0 6px 14px rgba(10,14,20,.1); transition: color .25s ease; }
  @media (hover: hover) and (pointer: fine) { .tv-stage:hover .tv-stagen { color: ${T.cyan.ink}; } }
  .tv-under { margin-top: 18px; padding-top: 16px; border-top: 1px dashed ${C.rule}; }
  .tv-under ul { margin: 0; padding: 0 0 0 18px; display: grid; gap: 6px; font-size: clamp(14.5px,.95vw,17px); color: ${C.ink2}; line-height: 1.45; }
  .tv-under li::marker { color: ${T.gold.fill}; }
  .tv-minis { margin-top: auto; padding-top: 20px; display: grid; gap: 10px; }
  .tv-mini { display: flex; align-items: center; gap: 14px; padding: 10px 14px 10px 10px; border-radius: 16px; text-decoration: none; color: ${C.ink1};
    background: linear-gradient(180deg,#FFFEFB 0%,#F7F2E8 100%); border: 1px solid #E6DFD1; scroll-margin-top: 110px;
    transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease; }
  .tv-mininame { display: block; font-weight: 700; font-size: clamp(15px,1vw,18px); color: ${T.gold.ink}; line-height: 1.25; }
  .tv-minifree { margin-top: 6px; font-size: 11px !important; padding: 4px 10px 3px !important; letter-spacing: .12em !important; text-transform: uppercase !important; }
  .tv-miniarrow { color: ${T.gold.ink}; flex: 0 0 auto; transition: transform .25s ease; }
  @media (hover: hover) and (pointer: fine) { .tv-mini:hover { transform: translateY(-2px); border-color: ${T.gold.fill}; box-shadow: 0 0 22px ${T.gold.fill}40, 0 10px 22px rgba(10,14,20,.08); } .tv-mini:hover .tv-miniarrow { transform: translateX(4px); } }
  .tv-mini.hit { border-color: ${T.gold.fill}; box-shadow: 0 0 0 1px ${T.gold.fill}, 0 0 26px ${T.gold.fill}55; }
  .tv-across { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 18px; padding: 14px 20px; border-radius: 16px; background: rgba(255,255,255,.6); border: 1px solid ${C.ruleLight}; }
  /* personal side: number pills tucked under the tiles */
  .tv-numtile { position: relative; display: inline-flex; flex-direction: column; align-items: center; }
  .tv-numpill { position: absolute; bottom: -14px; left: 50%; transform: translateX(-50%); padding: 4px 14px 3px; border-radius: 999px; background: #fff; border: 1px solid;
    font: 700 16px/1.2 'Playfair Display',serif; white-space: nowrap; }
  .tv-fn { font-size: .7em; font-weight: 700; vertical-align: super; line-height: 0; margin-left: 1px; color: ${T.gold.ink}; text-decoration: none; }
  .tv-fn:hover { text-decoration: underline; }
  @media (max-width: 1100px) { .tv-stages { grid-template-columns: 1fr; } }
  @media (max-width: 1500px) { .tv-grid.n4 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 980px) {
    .tv-split { flex-direction: column !important; align-items: stretch !important; }
    .tv-hero { min-height: 0; }
    .tv-fan, .tv-wsfan { width: 100%; max-width: 520px; margin: 0 auto; height: clamp(280px, 72vw, 420px); }
    .tv-startbb { width: 100%; }
    .tv-personal > div:first-child { justify-content: center; }
    .tv-grid3, .tv-pair { grid-template-columns: 1fr; }
  }
  @media (max-width: 700px) { .tv-grid.n4 { grid-template-columns: 1fr; } }
  @media (max-width: 640px) {
    .tv-ctas > * { width: 100%; }
    .tv-chips { justify-content: flex-start; }
    .tv-chip { font-size: 14.5px; text-align: left; }
    .tv-answerrow { flex-direction: column; align-items: flex-start !important; }
    .tv-answerrow .cta { width: 100%; }
    .tv-stationhead { align-items: flex-start; }
  }
`;
