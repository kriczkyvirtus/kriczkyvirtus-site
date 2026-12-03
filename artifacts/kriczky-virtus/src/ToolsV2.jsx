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

/* Station 03, laid out like workbook pages 12 and 13: the 3-Stage Constraint Framework
   (what you can see above the line, the sub-bottlenecks and landmines underneath), then
   "Which stage is holding you back?" as two live questions that name your stage and the
   free tools that dig into it. Stage colours follow the workbook: 1 gold, 2 green, 3 cyan. */
const STAGES = [
  { n: 1, name: "Qualified Leads", tone: T.gold, tint: "#FBF6E8", icon: "/img/workbook/st3-leads.png",
    d: "Not enough of the right customers.", tell: "Capacity sits idle, or you take work you shouldn’t.",
    subs: ["Improving your offer", "Spending more on ads", "Fix ad targeting for desired ICP"],
    mines: ["Acquisition channel dependency", "Client concentration", "Growing into customers you don’t want"], tools: ["customers"] },
  { n: 2, name: "Capacity to Sell", tone: T.green, tint: "#EDF6F0", icon: "/img/workbook/st3-sell.png",
    d: "Leads arrive faster than you can convert them.", tell: "Good leads go cold waiting for a reply or a proposal.",
    subs: ["Hiring the right sales role by workflow", "Talent Compensation Structure Playbook", "Sales process for easier buying"],
    mines: ["Revenue that grows only through you", "Sales compensation crushing margins", "No recurring revenue offer"], tools: ["rr", "team"] },
  { n: 3, name: "Capacity to Fulfill", tone: T.cyan, tint: "#EAF4F6", icon: "/img/workbook/st3-fulfill.png",
    d: "You can’t fulfill more without breaking.", tell: "Quality slips or lead times grow as volume rises.",
    subs: ["Equip Talent with “Exoskeletons”", "Workflow automation", "Margin structure"],
    mines: ["Revenue up, margins suppressed", "“Optimizing” costs until top people leave", "Vendor dependency"], tools: ["systems", "team"] },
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

const WbTile = ({ src, size = 64 }) => (
  <span className="tile" style={{ width: size, height: size, borderRadius: Math.round(size * 0.27), overflow: "hidden", flex: "0 0 auto" }}>
    <img src={src} alt="" style={{ width: "78%", height: "78%", objectFit: "contain", display: "block" }} /></span>
);

const YesNo = ({ value, onChange, name }) => (
  <div className="wb-yn" role="radiogroup" aria-label={name}>
    {["Yes", "No"].map(v => (
      <button key={v} type="button" role="radio" aria-checked={value === v} className={`wb-box${value === v ? " on" : ""}`} onClick={() => onChange(v)}>
        <span className="wb-check" aria-hidden="true">{value === v && <svg width="14" height="14" viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>}</span>{v}
      </button>
    ))}
  </div>
);

function ConstraintStation({ pick }) {
  const s = STATIONS[2];
  const [fulfill, setFulfill] = useState(null);
  const [sell, setSell] = useState(null);
  /* 1, 2 or 3; 0 when both answers are No (stage 2 or 3, whichever has less room) */
  const stage = fulfill && sell ? (fulfill === "No" && sell === "No" ? 0 : fulfill === "No" ? 3 : sell === "No" ? 2 : 1) : null;
  const shown = stage === null ? [] : stage === 0 ? [STAGES[1], STAGES[2]] : [STAGES[stage - 1]];
  const tools = [...new Set(shown.flatMap(g => g.tools))];
  const lit = (n) => stage === n || (stage === 0 && n > 1);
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

      <div className="wb-page">
        {/* workbook page 12, above the surface: the three stages */}
        <div className="wb-kick">Station 03 &middot; Find the constraint</div>
        <h3 className="wb-h">The 3-Stage Constraint <em>Framework</em></h3>
        <p className="wb-lede">Every business is held back at one of three stages. This is the stage you can see. Underneath it sit the sub-bottlenecks that cause it, and the landmines that make it worse.</p>
        <div className="wb-stages">
          {STAGES.map((g, i) => (
            <div key={g.n} style={{ display: "contents" }}>
              <div className={`wb-stage${lit(g.n) ? " lit" : ""}${stage !== null && !lit(g.n) ? " dim" : ""}`}
                style={{ background: `linear-gradient(180deg, ${g.tint} 0%, #FFFFFF 100%)`, borderColor: `${g.tone.fill}66`, "--glow": `${g.tone.fill}66` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <span className="wb-n" style={{ color: g.tone.ink }}>{g.n}</span>
                  <WbTile src={g.icon} size={68} />
                </div>
                <div className="wb-sname">{g.name}</div>
                <p className="wb-sd">{g.d}</p>
                <p className="wb-tell">The tell: {g.tell}</p>
              </div>
              {i < 2 && <span className="wb-arrow" aria-hidden="true" style={{ color: STAGES[i + 1].tone.fill }}>
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none"><path d="M4 12h15M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>}
            </div>
          ))}
        </div>

        {/* workbook page 13: which stage is it? */}
        <h3 className="wb-h wb-h2">Which stage is <em>holding you back?</em></h3>
        <p className="wb-lede">Your constraint is whichever stage is stopping your business from growing. Start by answering these two questions.</p>
        <div className="wb-qs">
          <div className="wb-card">
            <div className="wb-qk">1 &middot; Could you fulfill it?</div>
            <p className="wb-q">If you got double your existing book of business tomorrow in new qualified leads, could you service them all?</p>
            <YesNo name="Could you fulfill it?" value={fulfill} onChange={setFulfill} />
          </div>
          <div className="wb-card">
            <div className="wb-qk">2 &middot; Could you sell it?</div>
            <p className="wb-q">If you could receive that increase in qualified leads, would you have the capacity to sell them all?</p>
            <YesNo name="Could you sell it?" value={sell} onChange={setSell} />
          </div>
        </div>
        <div className="wb-read">
          <div className="wb-readh">Reading your answers</div>
          <p className={stage === 3 ? "on" : ""}><b style={{ color: T.cyan.ink }}>Couldn&rsquo;t service them</b> &rarr; Stage 3, Capacity to Fulfill, is your constraint.</p>
          <p className={stage === 2 ? "on" : ""}><b style={{ color: T.green.ink }}>Could service them, couldn&rsquo;t sell them</b> &rarr; Stage 2, Capacity to Sell, is your constraint.</p>
          <p className={stage === 1 ? "on" : ""}><b style={{ color: T.gold.ink }}>Could do both</b> &rarr; Stage 1, Qualified Leads, is your constraint - you need more of them.</p>
          <p className={stage === 0 ? "on" : ""} style={{ color: C.ink3 }}>Couldn&rsquo;t do either? The one with less room is your constraint - compare how many more you could take on against how many more you could sell.</p>
        </div>

        {/* below the surface: only what sits under their stage */}
        {stage === null ? (
          <div className="wb-waitwrap"><span className="wb-wait">Answer both questions to see what sits underneath your stage.</span></div>
        ) : (
          <div className="wb-under" key={stage}>
            <div className="wb-surface" aria-hidden="true">
              <svg viewBox="0 0 1200 24" preserveAspectRatio="none"><path d="M0 12 Q 37.5 0 75 12 T 150 12 T 225 12 T 300 12 T 375 12 T 450 12 T 525 12 T 600 12 T 675 12 T 750 12 T 825 12 T 900 12 T 975 12 T 1050 12 T 1125 12 T 1200 12" fill="none" stroke="#7CC4D2" strokeWidth="1.6" /></svg>
              <div className="wb-surflab"><span>&#9650; What you can see</span><span>What&rsquo;s underneath &#9660;</span></div>
            </div>
            <div className="wb-result2">
              <div className="wb-reskick">Your constraint is</div>
              <div className="wb-resrow2">
                {shown.map((g, i) => (
                  <div key={g.n} style={{ display: "contents" }}>
                    {i > 0 && <span className="wb-or">or</span>}
                    <div className="wb-resbadge" style={{ borderColor: g.tone.fill, "--glow": `${g.tone.fill}77`, background: `linear-gradient(180deg, ${g.tint} 0%, #FFFFFF 100%)` }}>
                      <WbTile src={g.icon} size={84} />
                      <div style={{ textAlign: "left" }}>
                        <div className="wb-resn" style={{ color: g.tone.ink }}>Stage {g.n}</div>
                        <div className="wb-resname">{g.name}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <p className="wb-resline">{stage === 0 ? "Whichever has less room is your constraint. Here’s what tends to sit underneath both." : `${shown[0].d} Here’s what tends to sit underneath it.`}</p>
            </div>
            <div className="wb-two">
              <div className="wb-panel wb-subs">
                <div className="wb-phead"><WbTile src="/img/workbook/st3-wrench.png" size={52} /><span><b>Sub-bottlenecks</b> that could sit underneath</span></div>
                <ul className="wb-list">
                  {shown.flatMap(g => g.subs).map(x => <li key={x}>{x}</li>)}
                  {["Owner dependency", "Cash flow health", "Financial metrics tracking"].map(x => <li key={x}>{x}<span className="wb-any2">Any stage</span></li>)}
                </ul>
              </div>
              <div className="wb-panel wb-mines">
                <div className="wb-phead"><WbTile src="/img/workbook/st3-warn.png" size={52} /><span><b>Landmines</b> to watch for</span></div>
                <ul className="wb-list">
                  {shown.flatMap(g => g.mines).map(x => <li key={x}>{x}</li>)}
                  <li>Low-quality growth forcing you to go backwards in the future just to still try to grow further<span className="wb-any2">Any stage</span></li>
                </ul>
              </div>
            </div>

            {/* the invitation */}
            <div className="wb-invite">
              <div className="wb-kick">Go deeper</div>
              <h4 className="wb-h wb-h3">Find which of these is <em>costing you most</em></h4>
              <p className="wb-lede">Start with the free {tools.length > 1 ? "tools" : "tool"} built for your stage. Then bring what you find to a workshop or a free working session, so we can turn it into the first moves of your next 90 days.</p>
              <div className="tv-minirow" style={{ marginTop: 18 }}>{tools.map(id => <MiniTool key={id} id={id} pick={pick} />)}</div>
              <div className="tv-ctas" style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 22 }}>
                <HaloButton href="/workshop-rh">Reserve a workshop seat</HaloButton>
                <GoldButton href="/free-session">Book a Free Working Session Call</GoldButton>
              </div>
            </div>
          </div>
        )}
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

const RED_INK = "#B4403F";
const CSS = `
  .tv-hero { min-height: calc(100svh / var(--kvz, 1) - var(--navh, 76px)); display: flex; align-items: center; padding: clamp(28px,3vw,56px) 0; box-sizing: border-box; }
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
  /* station 03 as workbook pages */
  .wb-page { margin-top: clamp(26px,3vw,44px); padding: clamp(24px,3vw,56px); border-radius: 24px; background: #F5F0E4; border: 1px solid #E6DFD1;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.8), 0 1px 2px rgba(10,14,20,.04), 0 18px 40px rgba(10,14,20,.08); }
  .wb-kick { font-size: clamp(11px,.72vw,13px); font-weight: 700; letter-spacing: .18em; text-transform: uppercase; color: ${T.gold.ink}; }
  .wb-h { font-family: 'Cormorant Garamond',serif; font-weight: 700; font-size: clamp(36px,3.2vw,62px); line-height: 1.05; color: ${C.ink1}; margin: 10px 0 12px; letter-spacing: -.01em; }
  .wb-h em { font-style: italic; font-weight: 500; color: ${T.gold.ink}; }
  .wb-lede { font-size: clamp(16px,1.15vw,21px); line-height: 1.55; color: ${C.ink2}; margin: 0; max-width: 46em; }
  .wb-stages { display: grid; grid-template-columns: minmax(0,1fr) auto minmax(0,1fr) auto minmax(0,1fr); align-items: center; gap: 12px; margin-top: clamp(22px,2.4vw,40px); }
  .wb-stage { height: 100%; box-sizing: border-box; padding: clamp(18px,1.6vw,28px); border-radius: 18px; border: 1px solid; box-shadow: 0 1px 2px rgba(10,14,20,.05), 0 10px 24px rgba(10,14,20,.07); }
  .wb-n { font: 700 clamp(34px,2.4vw,46px)/1 'Playfair Display',serif; }
  .wb-sname { font-family: 'Cormorant Garamond',serif; font-weight: 700; font-size: clamp(26px,1.9vw,36px); color: ${C.ink1}; margin: 12px 0 4px; line-height: 1.1; }
  .wb-sd { font-size: clamp(15px,1vw,18px); line-height: 1.45; color: ${C.ink2}; margin: 0 0 12px; }
  .wb-tell { font-size: clamp(14px,.92vw,16.5px); line-height: 1.45; font-style: italic; color: ${C.ink3}; margin: 0; padding-top: 12px; border-top: 1px solid ${C.ruleLight}; }
  .wb-arrow { display: inline-flex; }
  .wb-stage { transition: opacity .35s ease, box-shadow .35s ease, transform .35s ease; }
  .wb-stage.lit { transform: translateY(-3px); box-shadow: 0 0 0 2px var(--glow), 0 0 30px var(--glow), 0 14px 30px rgba(10,14,20,.1); }
  .wb-stage.dim { opacity: .5; }
  .wb-h2 { font-size: clamp(30px,2.6vw,50px); margin-top: clamp(34px,3.6vw,60px); }
  .wb-h3 { font-size: clamp(28px,2.2vw,42px); margin-top: 8px; }
  .wb-waitwrap { display: flex; justify-content: center; margin-top: clamp(22px,2.4vw,36px); }
  .wb-wait { display: inline-block; padding: 14px 30px; border-radius: 999px; text-align: center; color: #fff; font-weight: 700; font-size: clamp(18px,1.6vw,30px); line-height: 1.3;
    background: linear-gradient(180deg,#E5534F 0%,#C23A36 100%); box-shadow: inset 0 1px 0 rgba(255,255,255,.28), 0 6px 16px rgba(194,58,54,.3);
    animation: wbPulse 2s ease-in-out infinite; }
  @keyframes wbPulse { 0%, 100% { box-shadow: inset 0 1px 0 rgba(255,255,255,.28), 0 6px 16px rgba(194,58,54,.3), 0 0 0 0 rgba(229,83,79,.45); }
    50% { box-shadow: inset 0 1px 0 rgba(255,255,255,.28), 0 6px 16px rgba(194,58,54,.3), 0 0 34px 10px rgba(229,83,79,.35); } }
  @media (prefers-reduced-motion: reduce) { .wb-wait { animation: none; } }
  .wb-result2 { text-align: center; margin: 6px 0 clamp(20px,2.2vw,34px); }
  .wb-reskick { font-size: clamp(13px,1vw,18px); font-weight: 700; letter-spacing: .2em; text-transform: uppercase; color: ${C.ink3}; margin-bottom: 14px; }
  .wb-resrow2 { display: flex; justify-content: center; align-items: center; gap: 18px; flex-wrap: wrap; }
  .wb-or { font-family: 'Cormorant Garamond',serif; font-style: italic; font-size: clamp(24px,1.8vw,34px); color: ${C.ink3}; }
  .wb-resbadge { display: inline-flex; align-items: center; gap: clamp(16px,1.4vw,24px); padding: clamp(16px,1.4vw,24px) clamp(26px,2.4vw,44px) clamp(16px,1.4vw,24px) clamp(16px,1.4vw,24px);
    border-radius: 26px; border: 2px solid; box-shadow: 0 0 40px var(--glow), 0 18px 40px rgba(10,14,20,.12); animation: wbPop .6s cubic-bezier(.2,1.4,.4,1) both; }
  @keyframes wbPop { from { opacity: 0; transform: scale(.85); } to { opacity: 1; transform: none; } }
  @media (prefers-reduced-motion: reduce) { .wb-resbadge { animation: none; } }
  .wb-resn { font: 700 clamp(18px,1.4vw,26px)/1 'Playfair Display',serif; letter-spacing: .02em; }
  .wb-resname { font-family: 'Cormorant Garamond',serif; font-weight: 700; font-size: clamp(40px,4vw,76px); line-height: 1; color: ${C.ink1}; margin-top: 6px; }
  .wb-resline { font-size: clamp(16px,1.2vw,22px); color: ${C.ink2}; margin: 18px auto 0; max-width: 40em; }
  .wb-under { animation: wbIn .45s ease both; }
  @keyframes wbIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
  @media (prefers-reduced-motion: reduce) { .wb-under { animation: none; } }
  .wb-yours { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 14px; font-size: clamp(15px,1vw,18px); }
  .wb-yourpill { display: inline-flex; align-items: center; gap: 10px; padding: 5px 16px 5px 6px; border-radius: 999px; background: #fff; border: 1px solid;
    font-weight: 700; box-shadow: 0 4px 12px rgba(10,14,20,.06); }
  .wb-two { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 14px; }
  .wb-two .wb-panel { margin-top: 0; }
  .wb-list { list-style: none; margin: 0; padding: 0; }
  .wb-list li { display: flex; justify-content: space-between; gap: 12px; align-items: baseline; padding: 10px 0; border-bottom: 1px solid ${C.ruleLight};
    font-size: clamp(15px,1vw,18px); color: ${C.ink2}; line-height: 1.35; }
  .wb-mines .wb-list li { color: ${RED_INK}; border-bottom-color: #F0D6D3; }
  .wb-any2 { font-size: 11px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; white-space: nowrap; opacity: .75; }
  .wb-invite { margin-top: 16px; padding: clamp(22px,2.2vw,36px); border-radius: 18px; background: linear-gradient(180deg,#FFFEFB 0%,#F7F1E4 100%); border: 1px solid ${T.gold.fill}88;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.9), 0 0 26px ${T.gold.fill}26, 0 12px 28px rgba(10,14,20,.08); }
  .wb-surface { margin: clamp(18px,2vw,30px) 0 clamp(12px,1.4vw,20px); }
  .wb-surface svg { display: block; width: 100%; height: 18px; }
  .wb-surflab { display: flex; justify-content: space-between; margin-top: 4px; font-size: clamp(11px,.72vw,13px); letter-spacing: .16em; text-transform: uppercase; color: ${T.cyan.ink}; }
  .wb-panel { padding: clamp(18px,1.8vw,30px); border-radius: 18px; border: 1px solid #E6DFD1; margin-top: 14px; box-shadow: 0 1px 2px rgba(10,14,20,.04), 0 8px 20px rgba(10,14,20,.05); }
  .wb-subs { background: linear-gradient(180deg,#F1F6F1 0%,#FFFFFF 100%); }
  .wb-mines { background: linear-gradient(180deg,#FBECEB 0%,#FFF8F7 100%); border-color: #F0C9C6; }
  .wb-across { background: #FFFEFB; }
  .wb-phead { display: flex; align-items: center; gap: 14px; margin-bottom: 14px; font-size: clamp(13px,.85vw,15px); color: ${C.ink3}; }
  .wb-phead b { font-weight: 800; letter-spacing: .14em; text-transform: uppercase; color: ${C.ink1}; margin-right: 4px; }
  .wb-mines .wb-phead b { color: ${RED_INK}; }
  .wb-cols { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 0 clamp(18px,2.4vw,44px); }
  .wb-cols ul { list-style: none; margin: 0; padding: 0; }
  .wb-cols li { padding: 10px 0; border-bottom: 1px solid ${C.ruleLight}; font-size: clamp(15px,1vw,18px); color: ${C.ink2}; line-height: 1.35; }
  .wb-mines li { color: ${RED_INK}; border-bottom-color: #F0D6D3; }
  .wb-any { display: flex; justify-content: space-between; gap: 16px; align-items: baseline; margin-top: 12px; padding-top: 12px; border-top: 1px dashed #E8BDB9;
    font-size: clamp(15px,1vw,18px); color: ${RED_INK}; }
  .wb-any b { font-size: 12px; letter-spacing: .14em; text-transform: uppercase; white-space: nowrap; }
  .wb-qs { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 16px; margin-top: clamp(20px,2.2vw,34px); }
  .wb-card { padding: clamp(20px,1.8vw,30px); border-radius: 18px; background: #fff; border: 1px solid #E6DFD1; box-shadow: 0 1px 2px rgba(10,14,20,.04), 0 10px 24px rgba(10,14,20,.06); }
  .wb-qk { font-size: clamp(11px,.72vw,13px); font-weight: 700; letter-spacing: .16em; text-transform: uppercase; color: ${C.ink3}; }
  .wb-q { font-size: clamp(16px,1.15vw,20px); line-height: 1.5; color: ${C.ink1}; margin: 10px 0 16px; }
  .wb-yn { display: flex; gap: 12px; }
  .wb-box { display: inline-flex; align-items: center; gap: 10px; padding: 10px 20px 10px 12px; border-radius: 12px; border: 1px solid #DDD5C6; background: #FFFEFB; cursor: pointer;
    font: 600 clamp(15px,1vw,17px)/1 'DM Sans',sans-serif; color: ${C.ink2}; transition: border-color .2s ease, box-shadow .2s ease, color .2s ease; }
  .wb-box.ghost { cursor: default; padding: 8px 14px 8px 10px; font-weight: 500; }
  .wb-check { width: 20px; height: 20px; border-radius: 5px; border: 1.5px solid #B9AF9C; display: inline-flex; align-items: center; justify-content: center; color: #fff; background: #fff; flex: 0 0 auto; }
  .wb-box.on { border-color: ${T.gold.fill}; color: ${C.ink1}; box-shadow: 0 0 16px ${T.gold.fill}44; }
  .wb-box.on .wb-check { background: ${T.gold.ink}; border-color: ${T.gold.ink}; }
  @media (hover: hover) and (pointer: fine) { button.wb-box:hover { border-color: ${T.gold.fill}; } }
  .wb-read { margin-top: 16px; padding: clamp(18px,1.6vw,26px); border-radius: 18px; background: #FBF6EC; border: 1px solid #EADFC8; }
  .wb-readh { font-weight: 700; font-size: clamp(16px,1.05vw,19px); color: ${C.ink1}; margin-bottom: 8px; }
  .wb-read p { margin: 4px 0; font-size: clamp(15px,1vw,18px); line-height: 1.5; color: ${C.ink2}; padding: 4px 10px; border-radius: 10px; transition: background .3s ease; }
  .wb-read p.on { background: #fff; box-shadow: 0 0 0 1px ${T.gold.fill}88, 0 0 18px ${T.gold.fill}33; }
  .wb-result { margin-top: 16px; }
  .wb-resrow { display: flex; align-items: center; gap: 16px; }
  .wb-boxes { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 10px; }
  .tv-minirow { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 12px; }
  .tv-minirow.four { grid-template-columns: repeat(4, minmax(0,1fr)); }
  .tv-alltools { margin-top: clamp(22px,2.4vw,36px); }
  .tv-mini { display: flex; align-items: center; gap: 14px; padding: 10px 14px 10px 10px; border-radius: 16px; text-decoration: none; color: ${C.ink1};
    background: linear-gradient(180deg,#FFFEFB 0%,#F7F2E8 100%); border: 1px solid #E6DFD1; scroll-margin-top: 110px;
    transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease; }
  .tv-minis { margin-top: auto; padding-top: 20px; display: grid; gap: 10px; }
  .tv-mininame { display: block; font-weight: 700; font-size: clamp(15px,1vw,18px); color: ${T.gold.ink}; line-height: 1.25; }
  .tv-minifree { margin-top: 6px; font-size: 11px !important; padding: 4px 10px 3px !important; letter-spacing: .12em !important; text-transform: uppercase !important; }
  .tv-miniarrow { color: ${T.gold.ink}; flex: 0 0 auto; transition: transform .25s ease; }
  @media (hover: hover) and (pointer: fine) { .tv-mini:hover { transform: translateY(-2px); border-color: ${T.gold.fill}; box-shadow: 0 0 22px ${T.gold.fill}40, 0 10px 22px rgba(10,14,20,.08); } .tv-mini:hover .tv-miniarrow { transform: translateX(4px); } }
  .tv-mini.hit { border-color: ${T.gold.fill}; box-shadow: 0 0 0 1px ${T.gold.fill}, 0 0 26px ${T.gold.fill}55; }
  /* personal side: number pills tucked under the tiles */
  .tv-numtile { position: relative; display: inline-flex; flex-direction: column; align-items: center; }
  .tv-numpill { position: absolute; bottom: -14px; left: 50%; transform: translateX(-50%); padding: 4px 14px 3px; border-radius: 999px; background: #fff; border: 1px solid;
    font: 700 16px/1.2 'Playfair Display',serif; white-space: nowrap; }
  .tv-fn { font-size: .7em; font-weight: 700; vertical-align: super; line-height: 0; margin-left: 1px; color: ${T.gold.ink}; text-decoration: none; }
  .tv-fn:hover { text-decoration: underline; }
  @media (max-width: 1100px) {
    .wb-stages { grid-template-columns: 1fr; } .wb-arrow { justify-content: center; transform: rotate(90deg); }
    .wb-cols, .wb-qs, .wb-two, .tv-minirow, .tv-minirow.four { grid-template-columns: 1fr; }
    .wb-cols ul[data-stage]::before { content: attr(data-stage); display: block; margin-top: 14px; font-size: 11px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: #8C8476; }
    .tv-minirow.four { grid-template-columns: repeat(2, minmax(0,1fr)); }
  }
  @media (max-width: 640px) { .tv-minirow.four { grid-template-columns: 1fr; } .wb-any { flex-direction: column; } }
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
