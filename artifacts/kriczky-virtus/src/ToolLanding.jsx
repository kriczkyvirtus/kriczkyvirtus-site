import { useState } from "react";
import { SitePage, SiteNav, SiteFooter, wrap, GoldButton } from "./SiteChrome.jsx";
import { C, T, KICKER, HaloButton, PageCarousel } from "./CreamKit.jsx";
import { TOOLS } from "./toolsData.js";
import { ReportBuild, REPORTS, SystemsAnim, FlywheelAnim, BenchAnim, RadarAnim, LV_CSS } from "./LandingVisuals.jsx";

/* ═══════════════════════════════════════════════════════════════════
   FREE TOOL LANDING PAGES - one template, one page per tool.
     /tools/value-drivers   Value Drivers for Sustainable Growth  -> /tools/wmbw
     /tools/team            Human Capital Deep Dive               -> /tools/human-capital
     /tools/customers       Customer Capital DD                   -> /tools/customer-capital
     /tools/systems         Structural Capital DD                 -> /tools/structural-capital
     /tools/12cs            The 12 C's of Recurring Revenue       -> /12cs-recurring-revenue
   (The Reinvest or Harvest Scorecard already has its landing page at /reinvest-harvest.)
   Each page sells the tool before the questions start: the pain it removes, what the
   owner walks away with, a look inside the real report, how it works, where it sits on
   the roadmap, a short FAQ. The question flows keep their own addresses, so the QR
   codes on the printed one-pagers still go straight in.
   Copy rules: pain first, then the benefit and the benefit of the benefit ("So ...").
   No em dashes, growth-first, every CTA a shine button (dark first, gold second).
   ═══════════════════════════════════════════════════════════════════ */

const H1 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.02, letterSpacing: "-.02em", margin: 0, fontSize: "clamp(40px,4.1vw,80px)", textWrap: "balance" };
const H2 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.05, letterSpacing: "-.015em", margin: "0 0 16px", fontSize: "clamp(34px,3.9vw,68px)", textWrap: "balance" };
const H3 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.15, margin: 0, fontSize: "clamp(23px,1.7vw,31px)" };
const EM = { fontStyle: "italic", fontWeight: 500, color: T.gold.ink };
const P = { fontSize: "clamp(16px,1.08vw,19.5px)", lineHeight: 1.68, color: C.ink2, margin: 0 };
const SO = { fontSize: "clamp(15px,.98vw,18px)", lineHeight: 1.55, color: T.gold.ink, fontStyle: "italic", margin: "10px 0 0" };
const LABEL = { fontSize: 11, fontWeight: 700, letterSpacing: ".16em", textTransform: "uppercase" };

const Sec = ({ id, children, style }) => (
  <section id={id} style={{ padding: "clamp(40px,6vw,84px) 0", scrollMarginTop: 80, ...style }}>{children}</section>
);
const Tile = ({ src, size = 52, fill }) => (
  <span className="tile" style={{ width: size, height: size, borderRadius: Math.round(size * 0.27), overflow: "hidden" }}>
    <img src={src} alt="" draggable="false" style={fill ? { width: "100%", height: "100%", objectFit: "cover", display: "block" } : { width: "66%", height: "66%", display: "block" }} /></span>
);
const ICON = {
  pain: "/icons/roadmap-system/pain.png", get: "/icons/roadmap-system/get-gold.png", why: "/icons/roadmap-system/why.png",
};

/* ─────────────── per tool ─────────────── */
const PAGES = {
  "value-drivers": {
    samples: [
      { n: "01", t: "Your Value Drivers report", src: "/img/vd-sample/page-01.jpg" }, { n: "02", t: "Your zone", src: "/img/vd-sample/page-02.jpg" },
      { n: "03", t: "Business attractiveness, scored", src: "/img/vd-sample/page-03.jpg" }, { n: "05", t: "What closing the gap is worth", src: "/img/vd-sample/page-05.jpg" },
      { n: "07", t: "Your first three moves", src: "/img/vd-sample/page-07.jpg" },
    ],
    id: "vd", station: ["02", "Know Your Numbers"], visual: null, icon: "/icons/reinvest-harvest/c2.png", iconFill: false,
    kicker: "Free tool · Value Drivers for Sustainable Growth",
    h1: ["Stop “reinvesting” money into your business ", "that doesn’t create ROI"],
    sub: "Score the ten drivers that make a business stronger and easier to grow, and see which ones are working against you. So your next dollar goes to the fix that moves the whole business, not the one that only feels urgent.",
    chips: ["10 drivers", "Rough numbers are fine", "Scored report, free"],
    cta: "Score Your Value Drivers",
    pains: [
      "You’re growing, just not as fast as you should be, and you can’t say why.",
      "Money goes to whatever feels most urgent this month.",
      "You’ve paid for fixes that felt important, and the business doesn’t feel any stronger.",
    ],
    gets: [
      ["See all ten drivers, scored", "Where the business is strong and where it’s quietly working against you.", "So you stop guessing which problem deserves the money."],
      ["Find your two weakest links", "The drivers holding the rest of the business back.", "So the next fix lifts everything around it, not just one corner."],
      ["Know which zone you’re in", "What your total says about how easy the business is to grow from here.", "So you can measure progress quarter to quarter instead of hoping."],
    ],
    faq: [
      ["Do I need my financials in front of me?", "No. Ranges and good guesses are fine. The point is to see where you stand and which way you’re heading, not to audit anything."],
      ["What do I get at the end?", "A scored report: all ten drivers, your zone, your two weakest drivers and the first moves for each. It’s emailed to you so you can come back to it."],
    ],
  },
  team: {
    samples: [
      { n: "01", t: "Your deep-dive", src: "/img/human/page-01.jpg" }, { n: "03", t: "Each dimension, scored", src: "/img/human/page-03.jpg" },
      { n: "09", t: "One dimension in depth", src: "/img/human/page-09.jpg" }, { n: "13", t: "Your score and diagnosis", src: "/img/human/page-13.jpg" },
      { n: "14", t: "Your first three moves", src: "/img/human/page-14.jpg" },
    ],
    id: "team", station: ["03", "Find The Constraint"], visual: "/img/onepagers/visual-team.webp", icon: "/img/onepagers/icon-team.png", iconFill: true,
    kicker: "Free tool · Human Capital Deep Dive",
    h1: ["Tactical steps towards having a team ", "that can run the business without you"],
    sub: "See where hiring, keeping your best people and leadership depth are strong, and where one person leaving could take know-how or customers with them. So the business can grow without every decision landing back on your desk.",
    chips: ["10 areas", "Scored 1 to 6", "Scored report, free"],
    cta: "Start the human capital deep dive",
    pains: [
      "Every decision still runs through you.",
      "One key person leaving would set the business back a quarter or more.",
      "You hire when it hurts, and hope the new person works out.",
    ],
    gets: [
      ["See your team, scored", "Ten areas, from hiring and keeping your best people to leadership depth.", "So you build the team the business needs next, not just fill the seat that’s empty."],
      ["Spot your key-person risks", "Where one departure would hurt most, and how exposed you are.", "So a resignation becomes an inconvenience instead of a crisis."],
      ["See where a bench would help", "Which areas a leader could own, so decisions stop landing on you.", "So growth stops depending on your hours."],
    ],
    faq: [
      ["Is this about my people’s performance?", "No. It looks at how the business is set up: how decisions get made, who holds what know-how and how deep the bench is. Nobody on your team is scored."],
      ["What do I get at the end?", "A scored report across all ten areas, your two lowest, and what strong looks like for each, emailed to you."],
    ],
  },
  customers: {
    samples: [
      { n: "01", t: "Your deep-dive", src: "/img/customer/page-01.jpg" }, { n: "03", t: "Each dimension, scored", src: "/img/customer/page-03.jpg" },
      { n: "09", t: "One dimension in depth", src: "/img/customer/page-09.jpg" }, { n: "13", t: "Your score and diagnosis", src: "/img/customer/page-13.jpg" },
      { n: "14", t: "Your first three moves", src: "/img/customer/page-14.jpg" },
    ],
    id: "customers", station: ["03", "Find The Constraint"], visual: "/img/onepagers/visual-customers.webp", icon: "/img/onepagers/icon-customers.png", iconFill: true,
    kicker: "Free tool · Customer Capital Deep Dive",
    h1: ["Reverse-engineer your customers so revenue stays and compounds ", "without depending on the owner"],
    sub: "See how exposed you are to losing a big customer, what keeps the rest coming back, and where your revenue is held by you alone. So your revenue holds steady and you can plan around it.",
    chips: ["10 areas", "Scored 1 to 6", "Scored report, free"],
    cta: "Start the customer capital deep dive",
    pains: [
      "A handful of customers carry too much of the revenue.",
      "The best relationships run through you, so they leave if you step back.",
      "You win new customers, then quietly lose them without knowing why.",
    ],
    gets: [
      ["See your customer base, scored", "Ten areas, from concentration and loyalty to how much revenue repeats.", "So you know whether growth is building on solid ground."],
      ["Find where revenue is exposed", "The customers and relationships the business can’t afford to lose.", "So one lost account is a bad week, not a bad year."],
      ["See what keeps them coming back", "Which turns of the customer flywheel are strong and which are stalling.", "So every new customer is worth more for longer."],
    ],
    faq: [
      ["Do I need customer lists or reports?", "No. A rough sense of your biggest customers and how long they stay is enough to score each area honestly."],
      ["What do I get at the end?", "A scored report across all ten areas, your two lowest, and what strong looks like for each, emailed to you."],
    ],
  },
  systems: {
    samples: [
      { n: "01", t: "Your deep-dive", src: "/img/structural/page-01.jpg" }, { n: "03", t: "Each dimension, scored", src: "/img/structural/page-03.jpg" },
      { n: "09", t: "One dimension in depth", src: "/img/structural/page-09.jpg" }, { n: "13", t: "Your score and diagnosis", src: "/img/structural/page-13.jpg" },
      { n: "14", t: "Your first three moves", src: "/img/structural/page-14.jpg" },
    ],
    id: "systems", station: ["03", "Find The Constraint"], visual: "/img/onepagers/visual-systems.webp", icon: "/img/onepagers/icon-systems.png", iconFill: true,
    kicker: "Free tool · Structural Capital Deep Dive",
    h1: ["Build your business systems so your team ", "can run your company without you"],
    sub: "Spot the processes, tools and data that will crack under more volume, before your customers find them for you. So you can say yes to more work without your team or your quality paying for it.",
    chips: ["10 areas", "Scored 1 to 6", "Scored report, free"],
    cta: "Start the structural capital deep dive",
    pains: [
      "Things slip through the cracks every time it gets busy.",
      "The know-how lives in people’s heads, so it walks out when they do.",
      "Every new hire needs you to explain how things really work.",
    ],
    gets: [
      ["See what your business stands on", "Ten areas, from documentation and quality to technology, data and financial systems.", "So you know which part of the structure to strengthen first."],
      ["Find the weak column", "The one or two areas that would buckle first under more volume.", "So you fix it before a busy season or a big customer finds it for you."],
      ["Get the know-how out of heads", "Where processes depend on one person remembering how it’s done.", "So the business runs the same way no matter who does the work."],
    ],
    faq: [
      ["Do I need to know software to answer?", "No. The questions are about how work gets done in your business, not which tools you use."],
      ["What do I get at the end?", "A scored report across all ten areas, your two lowest, and what strong looks like for each, emailed to you."],
    ],
  },
  "12cs": {
    samples: [
      { n: "01", t: "Your roadmap", src: "/img/12cs-sample/page-01.jpg" }, { n: "03", t: "Each C, scored", src: "/img/12cs-sample/page-03.jpg" },
      { n: "15", t: "Your score", src: "/img/12cs-sample/page-15.jpg" }, { n: "16", t: "Your first moves", src: "/img/12cs-sample/page-16.jpg" },
    ],
    id: "rr", station: ["03", "Find The Constraint"], visual: "/img/onepagers/visual-rr.webp", icon: "/img/onepagers/icon-rr.png", iconFill: true,
    kicker: "Free tool · The 12 C’s of Recurring Revenue",
    h1: ["Stop starting every ", "month from zero"],
    sub: "See which revenue you have to win again every month, and which of the 12 C’s would make more of it repeat on its own. So you can hire and invest from a forecast you trust instead of hoping next month shows up.",
    chips: ["12 C’s", "Scored 1 to 6", "Scored report, free"],
    cta: "Score my 12 C’s",
    pains: [
      "Every month starts from zero, however good the last one was.",
      "You can’t hire ahead because next month’s revenue is a guess.",
      "Cash comes in waves, so the business lurches from feast to famine.",
    ],
    gets: [
      ["See your recurring revenue shape", "All twelve C’s scored, drawn as one shape you can see at a glance.", "So you know exactly what makes your revenue repeat, and what doesn’t."],
      ["Know which band you’re in", "From leaky bucket to revenue fortress, and what moves you up.", "So you have a clear target, not a vague wish for steadier sales."],
      ["Pick the C to build first", "The one or two that would add the most repeat revenue for your business.", "So more of next month is already won before it starts."],
    ],
    faq: [
      ["My business isn’t a subscription. Is this still for me?", "Yes. Most businesses that score well here never call it a subscription. It’s about how much revenue repeats without being won again from scratch."],
      ["What do I get at the end?", "A scored report: your shape across the 12 C’s, your band and the first moves to make, emailed to you."],
    ],
  },
};

const COMMON_FAQ = [
  ["Is it really free?", "Yes. No credit card, no trial, nothing to cancel. You give your email so we can send your report."],
  ["What happens after I get my report?", "Use it on your own if you like. If you want it turned into a plan you’ll actually run, bring it to a Reinvest or Harvest Workshop or book a free working session."],
];

/* ─────────────── page ─────────────── */
function ToolLanding({ slug }) {
  const pg = PAGES[slug], t = TOOLS[pg.id];
  const [openQ, setOpenQ] = useState(null);
  const faq = [...pg.faq, ...COMMON_FAQ];
  const Start = (props) => <HaloButton href={t.href} {...props}>{pg.cta}</HaloButton>;

  return (
    <SitePage css={CSS + LV_CSS}>
      <SiteNav current="Free Tools" />

      {/* HERO */}
      <section className="tl-hero">
        <div style={{ ...wrap, width: "100%", display: "flex", gap: "clamp(28px,4vw,80px)", alignItems: "center" }} className="tl-split">
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 22 }}>
              <Tile src={pg.icon} size={68} fill={pg.iconFill} />
              <div style={{ ...KICKER, margin: 0, fontSize: "clamp(11px,.75vw,14px)" }}>{pg.kicker}</div>
            </div>
            <h1 style={H1}>{pg.h1[0]}<span style={EM}>{pg.h1[1]}</span></h1>
            <p style={{ ...P, fontSize: "clamp(17.5px,1.3vw,25px)", lineHeight: 1.55, marginTop: 26, maxWidth: "34em" }}>{pg.sub}</p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 22 }}>
              {pg.chips.map(c => <span key={c} className="tl-chip">{c}</span>)}
            </div>
            <div className="tl-ctas" style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 34 }}>
              <Start className="tl-big" />
              <GoldButton href="#inside" className="tl-big">See What’s Inside</GoldButton>
            </div>
          </div>
          <div className="tl-vis">
            {pg.visual
              ? <div className="tl-frame">{{ team: <BenchAnim />, customers: <CustomersFly />, systems: <SystemsAnim />, rr: <RadarAnim /> }[pg.id] || <img src={pg.visual} alt="" draggable="false" />}</div>
              : <div className="tl-fan" aria-hidden="true">
                  {t.pages.slice(0, 3).map((p, i) => <img key={p.src} src={p.src} alt="" className={`tl-fp p${i}`} draggable="false" />)}
                </div>}
          </div>
        </div>
      </section>

      {/* PAIN */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <div style={KICKER}>Sound familiar?</div>
          <h2 style={H2}>If any of these are true, <span style={EM}>start here</span></h2>
          <div className="tl-grid3" style={{ marginTop: 26 }}>
            {pg.pains.map(x => (
              <div key={x} className="tl-card tl-pain">
                <Tile src={ICON.pain} size={46} />
                <p className="tl-paint">{x}</p>
              </div>
            ))}
          </div>
        </div>
      </Sec>

      {/* WHAT YOU GET */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <div style={KICKER}>What you walk away with</div>
          <h2 style={H2}>Answers you can <span style={EM}>act on this quarter</span></h2>
          <div className="tl-grid3" style={{ marginTop: 26 }}>
            {pg.gets.map(([h, d, so], i) => (
              <div key={h} className="tl-card">
                <span className="tl-num">{String(i + 1).padStart(2, "0")}</span>
                <div style={{ ...H3, margin: "10px 0 8px" }}>{h}</div>
                <p style={{ ...P, fontSize: 15.5 }}>{d}</p>
                <p style={SO}>{so}</p>
              </div>
            ))}
          </div>
        </div>
      </Sec>

      {/* WATCH IT BUILD: a sample report assembling itself */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={{ ...wrap, display: "flex", gap: "clamp(28px,4.4vw,88px)", alignItems: "center" }} className="tl-split">
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
            <div style={KICKER}>Watch it build</div>
            <h2 style={H2}>Your report, <span style={EM}>in about ten seconds</span></h2>
            <p style={P}>This is what happens the moment you finish. So you know exactly what you’re getting before you answer a single question.</p>
            <div className="tl-steps">
              {[["Your score", "One number for where you stand today, and where it sits on the scale."],
                ["Every area, scored", "Each one filled in from your answers, so the pattern is obvious at a glance."],
                ["Your two lowest", "Highlighted for you, because that’s where the next dollar does the most."],
                ["Your first three moves", "Specific, doable this quarter, so you leave with a plan instead of a list of worries."]].map(([h, d], i) => (
                <div key={h} className="tl-step"><span>{String(i + 1).padStart(2, "0")}</span><div><b>{h}</b><p>{d}</p></div></div>
              ))}
            </div>
            <div style={{ marginTop: 26 }}><Start className="tl-big" /></div>
          </div>
          <div style={{ flex: "0 0 auto", width: "min(44%, 640px)" }} className="tl-vis">
            <ReportBuild data={REPORTS[pg.id]} />
            <p style={{ fontSize: 12.5, color: C.ink3, fontStyle: "italic", margin: "12px 0 0", textAlign: "center" }}>Sample report. Scores and moves are illustrative.</p>
          </div>
        </div>
      </Sec>

      {/* A LOOK INSIDE: the same auto-carousel as the workshop pre-work pages */}
      <Sec id="inside" style={{ paddingTop: 0 }}>
        <div style={{ ...wrap, textAlign: "center" }}>
          <div style={KICKER}>A look inside</div>
          <h2 style={H2}>A real report, <span style={EM}>built from your answers</span></h2>
          <p style={{ ...P, maxWidth: "40em", margin: "0 auto" }}>Sample pages from a finished report. Yours shows your own scores, your two weakest areas and the first moves for each, ready to download as a PDF.</p>
        </div>
        <div className="tl-carousel"><PageCarousel pages={pg.samples} alt="Sample report page" /></div>
        <div style={{ ...wrap, textAlign: "center" }}>
          <p style={{ fontSize: 12.5, color: C.ink3, fontStyle: "italic", margin: "4px 0 26px" }}>Sample business. Scores and figures are illustrative.</p>
          <Start className="tl-big" />
        </div>
      </Sec>

      {/* HOW IT WORKS */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <div style={KICKER}>How it works</div>
          <h2 style={H2}>Three steps, <span style={EM}>no prep</span></h2>
          <div className="tl-grid3" style={{ marginTop: 26 }}>
            {[
              ["Answer honestly", "Rough numbers and good guesses work, so you can do it tonight instead of waiting for the books to close."],
              ["Get your scored report", "See what’s working, what’s quietly costing you and what to do first, emailed to you so you can come back to it."],
              ["Turn it into a plan", "Bring it to a workshop or a free working session, so the time goes straight to your business instead of the basics."],
            ].map(([h, d], i) => (
              <div key={h} className="tl-card">
                <span className="tl-num">{String(i + 1).padStart(2, "0")}</span>
                <div style={{ ...H3, margin: "10px 0 8px" }}>{h}</div>
                <p style={{ ...P, fontSize: 15.5 }}>{d}</p>
              </div>
            ))}
          </div>
          <div className="tl-station">
            <span className="tl-stnum">{pg.station[0]}</span>
            <p style={{ ...P, fontSize: 15.5, margin: 0 }}>
              <b style={{ color: C.ink1 }}>On the Owner’s Virtus Roadmap, this is station {pg.station[0]}: {pg.station[1]}.</b> Knowing it tells you what to work on now and what can wait, so you stop paying for problems you don’t have yet.
            </p>
          </div>
        </div>
      </Sec>

      {/* FAQ */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={{ ...wrap, maxWidth: 940 }}>
          <h2 style={{ ...H2, textAlign: "center" }}>FAQs</h2>
          <div style={{ marginTop: 20 }}>
            {faq.map(([q, a], i) => (
              <div key={q} className={`tl-faqi${openQ === i ? " open" : ""}`}>
                <button onClick={() => setOpenQ(openQ === i ? null : i)} aria-expanded={openQ === i} className="tl-faqb">
                  <span className="tl-faqq">{q}</span>
                  <span className="tl-chev"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ transform: openQ === i ? "rotate(45deg)" : "none", transition: "transform .35s ease" }}>
                    <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg></span>
                </button>
                <div className="tl-faqa"><div><p style={{ ...P, fontSize: 15.5, padding: "0 24px 22px" }}>{a}</p></div></div>
              </div>
            ))}
          </div>
        </div>
      </Sec>

      {/* LAST CALL */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={{ ...wrap, maxWidth: 1120 }}>
          <div className="tl-band">
            <div style={{ flex: "1 1 0", minWidth: 0 }}>
              <div style={{ ...KICKER, color: T.gold.fill }}>Free · scored report</div>
              <h2 style={{ ...H2, color: "#F5F1E8", marginBottom: 10 }}>{pg.h1[0]}<span style={{ ...EM, color: T.gold.fill }}>{pg.h1[1]}</span></h2>
              <p style={{ ...P, color: "#B7BFCB" }}>Want help turning your report into a plan? Book a free working session and we’ll walk through it together.</p>
            </div>
            <div className="tl-bandctas">
              <Start block size={16} />
              <GoldButton href="/free-session" block small>Book a Free Working Session Call</GoldButton>
            </div>
          </div>
        </div>
      </Sec>

      <SiteFooter />
    </SitePage>
  );
}

const CustomersFly = () => <FlywheelAnim />;

export const ValueDriversLanding = () => <ToolLanding slug="value-drivers" />;
export const TeamLanding = () => <ToolLanding slug="team" />;
export const CustomersLanding = () => <ToolLanding slug="customers" />;
export const SystemsLanding = () => <ToolLanding slug="systems" />;
export const TwelveCsLanding = () => <ToolLanding slug="12cs" />;
export default ToolLanding;

const CSS = `
  .tl-hero { min-height: calc(100svh / var(--kvz, 1) - var(--navh, 76px)); display: flex; align-items: center; padding: clamp(28px,3vw,56px) 0; box-sizing: border-box; }
  .tl-big { font-size: clamp(16px,1.05vw,19px) !important; padding: clamp(18px,1.25vw,24px) clamp(28px,2vw,40px) !important; }
  .tl-carousel { margin: 14px 0 0; }
  .tl-vis { flex: 0 0 auto; width: min(50%, 980px); }
  .tl-frame { border-radius: 22px; padding: clamp(16px,2vw,26px); background: #F2EEE6; border: 1px solid ${T.gold.fill}77;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.9), 0 0 34px ${T.gold.fill}26, 0 22px 46px rgba(10,14,20,.14); }
  .tl-frame img { display: block; width: 100%; height: auto; mix-blend-mode: multiply; }
  .tl-steps { margin-top: 24px; display: grid; gap: 14px; }
  .tl-step { display: flex; gap: 16px; align-items: flex-start; }
  .tl-step > span { flex: 0 0 auto; width: 44px; height: 44px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-family: 'Playfair Display',serif;
    font-weight: 700; font-size: 16px; color: ${T.gold.ink}; background: linear-gradient(180deg,#FFFEFB 0%,#F7F2E8 100%); border: 1px solid #E6DFD1; box-shadow: 0 6px 14px rgba(10,14,20,.08); }
  .tl-step b { display: block; font-size: clamp(16px,1.05vw,19px); color: ${C.ink1}; margin: 2px 0 3px; }
  .tl-step p { margin: 0; font-size: clamp(15px,.98vw,17.5px); line-height: 1.55; color: ${C.ink2}; }
  .tl-fan { position: relative; height: clamp(360px, 38vw, 720px); }
  .tl-fp { position: absolute; top: 50%; left: 50%; width: 52%; height: auto; border-radius: 6px; box-shadow: 0 1px 2px rgba(10,14,20,.1), 0 22px 46px rgba(10,14,20,.22);
    transition: transform .5s cubic-bezier(.4,0,.2,1); }
  .tl-fp.p0 { transform: translate(-96%, -50%) rotate(-9deg) scale(.88); }
  .tl-fp.p2 { transform: translate(-4%, -50%) rotate(9deg) scale(.88); }
  .tl-fp.p1 { transform: translate(-50%, -52%); z-index: 2; box-shadow: 0 1px 2px rgba(10,14,20,.1), 0 26px 54px rgba(10,14,20,.26), 0 0 36px rgba(200,162,78,.3); }
  @media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
    .tl-fan:hover .p0 { transform: translate(-108%, -50%) rotate(-13deg) scale(.88); }
    .tl-fan:hover .p2 { transform: translate(8%, -50%) rotate(13deg) scale(.88); }
  }
  .tl-chip { font-size: 13.5px; font-weight: 600; color: ${C.ink2}; padding: 8px 14px; border-radius: 999px; background: #fff; border: 1px solid ${C.rule}; }
  .tl-grid3 { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 20px; }
  .tl-card { background: #fff; border: 1px solid ${C.rule}; border-radius: 18px; padding: 24px 26px 26px;
    box-shadow: 0 1px 2px rgba(10,14,20,.04), 0 12px 28px rgba(10,14,20,.07); transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease; }
  @media (hover: hover) and (pointer: fine) {
    .tl-card:hover { transform: translateY(-3px); border-color: ${T.gold.fill}99; box-shadow: 0 0 26px ${T.gold.fill}33, 0 16px 34px rgba(10,14,20,.09); }
    .tl-pain:hover { border-color: ${T.red.fill}88; box-shadow: 0 0 26px ${T.red.fill}26, 0 16px 34px rgba(10,14,20,.08); }
  }
  .tl-paint { font-family: 'Cormorant Garamond',serif; font-weight: 700; font-size: clamp(23px,1.65vw,31px); line-height: 1.2; color: ${C.ink1}; margin: 16px 0 0; text-wrap: pretty; }
  .tl-num { font-family: 'Playfair Display',serif; font-weight: 700; font-size: 30px; color: transparent; -webkit-text-stroke: 1px ${T.gold.fill}; transition: color .3s ease, -webkit-text-stroke-color .3s ease, text-shadow .3s ease; }
  @media (hover: hover) and (pointer: fine) { .tl-card:hover .tl-num { color: ${T.cyan.fill}; -webkit-text-stroke-color: ${T.cyan.ink}; text-shadow: 0 0 14px ${T.cyan.fill}aa; } }
  .tl-station { display: flex; gap: 18px; align-items: center; margin-top: 22px; padding: 18px 22px; border-radius: 16px;
    background: linear-gradient(${T.gold.fill}14, ${T.gold.fill}14), #F2EEE6; border: 1px solid ${T.gold.fill}66; }
  .tl-stnum { flex: 0 0 auto; width: 52px; height: 52px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center;
    font-family: 'Playfair Display',serif; font-weight: 700; font-size: 19px; color: ${T.gold.ink}; background: linear-gradient(180deg,#FFFEFB 0%,#F7F2E8 100%);
    border: 1px solid #E6DFD1; box-shadow: inset 0 1px 0 rgba(255,255,255,.9), 0 8px 18px rgba(10,14,20,.1); }
  .tl-band { display: flex; gap: 26px 44px; align-items: center; flex-wrap: wrap; padding: clamp(30px,4.6vw,52px) clamp(24px,4.6vw,56px); border-radius: 24px;
    background: linear-gradient(160deg,#141B26 0%,#0A0E14 72%); box-shadow: 0 0 0 1px rgba(200,162,78,.35), 0 24px 50px rgba(10,14,20,.22); }
  .tl-bandctas { flex: 0 0 auto; display: flex; flex-direction: column; gap: 12px; width: min(100%, 380px); }
  .tl-faqi { margin-bottom: 12px; border-radius: 16px; background: linear-gradient(180deg,#FFFEFB 0%,#F7F2E8 100%); border: 1px solid #E6DFD1;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.9), 0 1px 2px rgba(10,14,20,.06), 0 10px 22px rgba(10,14,20,.08); transition: border-color .3s ease, box-shadow .3s ease, transform .3s ease; }
  .tl-faqb { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 14px; padding: 18px 20px 18px 24px; background: transparent; border: none;
    cursor: pointer; text-align: left; font-family: 'DM Sans',sans-serif; }
  .tl-faqq { font-size: clamp(15.5px,1.8vw,17.5px); font-weight: 600; color: ${C.ink1}; transition: color .25s ease; }
  .tl-chev { flex-shrink: 0; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: ${C.ink3};
    background: linear-gradient(180deg,#FFFEFB 0%,#F5EFE3 100%); border: 1px solid #E6DFD1; box-shadow: inset 0 1px 0 rgba(255,255,255,.95), 0 6px 14px rgba(10,14,20,.08); }
  .tl-faqa { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows .45s cubic-bezier(.4,0,.2,1), opacity .35s ease; }
  .tl-faqa > div { overflow: hidden; min-height: 0; }
  .tl-faqi.open { border-color: ${T.gold.fill}88; box-shadow: inset 0 1px 0 rgba(255,255,255,.9), 0 0 26px ${T.gold.fill}2e, 0 12px 26px rgba(10,14,20,.09); }
  .tl-faqi.open .tl-faqa { grid-template-rows: 1fr; opacity: 1; }
  .tl-faqi.open .tl-faqq, .tl-faqi.open .tl-chev { color: ${T.gold.ink}; }
  @media (hover: hover) and (pointer: fine) { .tl-faqi:hover { transform: translateY(-2px); border-color: ${T.gold.fill}88; } .tl-faqi:hover .tl-faqq { color: ${T.gold.ink}; } }
  @media (max-width: 980px) {
    .tl-split { flex-direction: column !important; align-items: stretch !important; }
    .tl-vis { width: 100% !important; max-width: 620px; margin: 0 auto; }
    .tl-hero { min-height: 0; }
    .tl-grid3 { grid-template-columns: 1fr; }
  }
  @media (max-width: 640px) {
    .tl-ctas > * { width: 100%; }
    .tl-fan { height: 300px; }
    .tl-station { flex-direction: column; align-items: flex-start; }
  }
`;
