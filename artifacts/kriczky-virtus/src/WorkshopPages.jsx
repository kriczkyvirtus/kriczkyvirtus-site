import { useState } from "react";
import { SitePage, SiteNav, SiteFooter, wrap, GoldButton } from "./SiteChrome.jsx";
import { C, T, KICKER, glow, HaloButton } from "./CreamKit.jsx";
import { Head, Sec, H1, H3, EM, P, Tick, HOME_CSS } from "./HomeV2.jsx";
import { RequestForm, MEDIA_CSS } from "./MediaPages.jsx";

/* ═══════════════════════════════════════════════════════════════════
   Workshop landing pages (live from 7 Dec 2026). Linked from the Workshops menu.
   /workshop-sales   Sales Workshop, led by Chris Sanchez
   /workshop-tax     Tax Workshop, built from the Tax Infrastructure Window one-pager
   Both pages: hero above the fold, pains, what's covered, who leads it, how it fits
   the roadmap, FAQs, and an interest form (posts to /api/inquiry, emails Edward).
   Copy rules: benefit first, then "So ..."; growth-first; no em dashes.
   ═══════════════════════════════════════════════════════════════════ */

const Tile = ({ src, size = 64, full }) => (
  <span className="tile" style={{ width: size, height: size, borderRadius: Math.round(size * 0.27), overflow: full ? "hidden" : undefined, flex: "0 0 auto" }}>
    <img src={src} alt="" draggable="false" style={{ display: "block", width: full ? "100%" : "68%", height: full ? "100%" : "68%", objectFit: "cover" }} /></span>
);

const INTEREST_FIELDS = [
  ["name", "Your name", "text", null, true], ["email", "Email", "email", null, true],
  ["phone", "Phone", "tel", null, true], ["organization", "Company", "text", null, true],
  ["role", "Your role", "text", "Owner, sales leader, CFO..."],
  ["revenue", "Annual revenue", "select", ["Under $1M", "$1M–$3M", "$3M–$10M", "$10M+"]],
];

/* Pain card, the same as the homepage pain wall (warning tile, outlined number that lights cyan, red key phrase). */
const Pain = ({ n, p: [a, b, c] }) => (
  <div className="hv-pain">
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <Tile src="/icons/roadmap-system/pain.png" size={46} />
      <span className="hv-painnum">{String(n).padStart(2, "0")}</span>
    </div>
    <p className="hv-paint">{a}<span>{b}</span>{c}</p>
  </div>
);

function Faq({ items }) {
  const [open, setOpen] = useState(null);
  return (
    <div style={{ marginTop: 24 }}>
      {items.map(([q, a], i) => (
        <div key={q} className={`hv-faqi${open === i ? " open" : ""}`}>
          <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="hv-faqb">
            <span className="hv-faqq">{q}</span>
            <span className="hv-chev"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ transform: open === i ? "rotate(45deg)" : "none", transition: "transform .35s ease" }}>
              <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg></span>
          </button>
          <div className="hv-faqa"><div><p style={{ ...P, margin: 0, padding: "0 24px 24px" }}>{a}</p></div></div>
        </div>
      ))}
    </div>
  );
}

/* The red "date soon" pill under the hero buttons. */
const DatePill = ({ children }) => <span className="hv-datepill ws-date">{children}</span>;

/* ═══════════════════════════ SALES WORKSHOP ═══════════════════════════ */

const SALES_TOPICS = [
  { icon: "/img/icons/sales/sales-hire.png", t: "Recruiting, Hiring, and Retaining Top Talent",
    tag: "Closers and setters",
    d: "Where to find reps who can actually close, how to tell them apart in the interview, and how to pay and keep them once they’re performing.",
    so: "Your best salespeople stay, and your seats stop turning over every few months." },
  { icon: "/img/icons/sales/sales-process.png", t: "Developing an Optimized Sales Process",
    tag: "From first call to signed",
    d: "Map every step a buyer takes, cut the ones that slow a yes, and make the process easy to teach.",
    so: "More of the right buyers say yes, faster, without you on the call." },
  { icon: "/img/icons/sales/sales-ops.png", t: "Sales Ops",
    tag: "Tech, CRM and integrations",
    d: "The CRM, dialer, scheduling and integrations that keep every lead tracked and every follow-up on time.",
    so: "Nothing falls through the cracks, and you can see the pipeline without asking anyone." },
  { icon: "/img/icons/sales/sales-mgmt.png", t: "Sales Management",
    tag: "Cadence, tracking and removing the founder",
    d: "The weekly meeting rhythm with your reps, the few numbers to track for each one, and the steps that take you out of the process.",
    so: "The team performs because of the system, not because you’re watching." },
  { icon: "/img/icons/sales/sales-ai.png", t: "Leveraging AI in Sales",
    tag: "Practical, not hype",
    d: "Where AI already earns its keep in sales: research, follow-ups, call reviews and coaching, and where it doesn’t yet.",
    so: "Each rep handles more conversations without the quality slipping." },
  { icon: "/img/icons/sales/sales-convert.png", t: "Lead-to-Sales Conversion",
    tag: "80–90% show rates",
    d: "Driving high-quality, ready-to-buy prospects, getting 80–90% of them to show up, and the systems that automate lead-gen, pre-qualification and follow-ups.",
    so: "Your calendar fills with ready-to-buy prospects instead of tire-kickers who no-show." },
];

const SALES_PAINS = [
  ["Every big deal still ", "needs you on the call", "."],
  ["You’ve hired salespeople who looked great and ", "never closed", "."],
  ["Good leads ", "go cold", " waiting for a reply or a proposal."],
  ["Half the booked calls ", "don’t show up", "."],
  ["Nobody can tell you the pipeline without ", "opening five tools", "."],
  ["Sales grows only as fast as ", "you can personally sell", "."],
];

const SALES_FAQ = [
  ["Who is this for?", "Owners doing roughly $1M–$10M+ a year who want sales to grow without every deal running through them, and the sales leaders who work alongside them."],
  ["Should I bring my sales lead?", "Yes, if you have one. The workshop is built so you leave with the same plan, and the person running it day to day hears it first-hand."],
  ["How is this different from the Reinvest or Harvest Workshop?", "Reinvest or Harvest finds where your next dollar should go and which constraint to work on. If that constraint is Stage 2, Capacity to Sell, this is where you go deep on fixing it."],
  ["When is it, and what does it cost?", "The first date and the price are announced to the interest list first. Join it below and you’ll hear before anyone else."],
];

/* "Built businesses alongside" logos, scrolling sideways on a loop (pauses on hover, still under reduced motion).
   Logo files go in /public/img/partners/; until a file is added, that name shows as a wordmark. */
const PARTNERS = [
  { name: "Tony Robbins", src: "/img/partners/tony-robbins.png" }, { name: "Daymond John", src: "/img/partners/daymond-john.png" },
  { name: "Robert Herjavec", src: "/img/partners/robert-herjavec.png" }, { name: "Grant Cardone", src: "/img/partners/grant-cardone.png" },
];
const LogoMarquee = () => {
  const row = PARTNERS.map(p => (
    <span key={p.name} className="ws-logo">{p.src ? <img src={p.src} alt={p.name} draggable="false" /> : <b>{p.name}</b>}</span>
  ));
  return (
    <div className="ws-marq" aria-label={PARTNERS.map(p => p.name).join(", ")}>
      <div className="ws-marqtrack">{row}{row}{row}{row}</div>
    </div>
  );
};

/* Hero proof: Chris's numbers in a porcelain card. */
const SalesProof = () => (
  <div className="ws-proof" style={{ ...glow(T.gold) }}>
    <div style={{ ...KICKER, fontSize: "clamp(12px,.9vw,16px)", color: T.gold.ink, marginBottom: 18 }}>Your workshop lead</div>
    <div style={{ display: "flex", alignItems: "center", gap: "clamp(16px,1.4vw,26px)" }}>
      <img src="/img/team/chris-sanchez.webp" alt="Chris Sanchez" className="ws-photo" />
      <div>
        <div style={{ ...H3, fontSize: "clamp(34px,3.1vw,60px)", margin: 0 }}>Chris Sanchez</div>
        <div style={{ fontSize: "clamp(15px,1.15vw,21px)", color: C.ink3, marginTop: 6 }}>Sales, Kriczky Virtus</div>
      </div>
    </div>
    <div className="ws-stats">
      {[["$40M+", "revenue generated for clients"], ["300+", "clients served"], ["10 yrs", "building and scaling businesses"]].map(([n, l]) => (
        <div key={l} className="ws-stat"><b>{n}</b><span>{l}</span></div>
      ))}
    </div>
    <p style={{ ...P, fontSize: "clamp(16px,1.25vw,23px)", marginTop: 22 }}>Played a pivotal role in scaling an Inc. 5000 fastest-growing marketing company, and has built businesses alongside some of the greats, including:</p>
    <LogoMarquee />
  </div>
);

export function SalesWorkshopPage() {
  return (
    <SitePage css={HOME_CSS + MEDIA_CSS + CSS}>
      <SiteNav current="Workshops" />

      <section className="ws-hero">
        <div style={{ ...wrap, width: "100%" }} className="ws-split">
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
            <div style={{ ...KICKER, fontSize: "clamp(16px,1.3vw,25px)", letterSpacing: ".14em" }}>The Sales Workshop</div>
            <h1 style={{ ...H1, fontSize: "clamp(44px,4.9vw,104px)" }}>Build a sales team that closes <span style={EM}>without you in every deal.</span></h1>
            <p style={{ ...P, fontSize: "clamp(19px,1.55vw,29px)", lineHeight: 1.55, marginTop: 28, maxWidth: "34em" }}>
              Hire the right closers and setters, run them on a sales process that runs without you, and reverse-engineer a Sales Engine that attracts and pre-sells only qualified leads who will buy. To achieve <em>sustainable growth</em> you need an engine that can perform beyond what you can personally sell so your time can go back to higher value tasks by running the company.
            </p>
            <div className="ws-ctas">
              <HaloButton href="#reserve">Join the interest list</HaloButton>
              <GoldButton href="/free-session">Book a Free Working Session Call</GoldButton>
            </div>
            <div className="ws-dates"><DatePill>First date announced soon</DatePill><span>Interest list hears first.</span></div>
          </div>
          <div className="ws-heroright"><SalesProof /></div>
        </div>
      </section>

      <Sec style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <Head kicker="Sound familiar?" center maxW={1200} sub="If three or more of these are true, sales has become the thing capping your growth.">
            When sales still <span style={EM}>runs through you</span>
          </Head>
          <div className="ws-pains">{SALES_PAINS.map((p, i) => <Pain key={p[1]} n={i + 1} p={p} />)}</div>
        </div>
      </Sec>

      <Sec style={{ paddingTop: 0 }} id="topics">
        <div style={wrap}>
          <Head kicker="What we’ll cover" center maxW={1200} sub="Six parts of a sales engine that grows without the founder carrying it.">
            Six topics, <span style={EM}>one sales system</span>
          </Head>
          <div className="ws-topics">
            {SALES_TOPICS.map((t, i) => (
              <div key={t.t} className="ws-topic">
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14 }}>
                  <Tile src={t.icon} full={t.full} size={72} />
                  <span className="ws-topicn">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <div className="ws-tag">{t.tag}</div>
                <div style={{ ...H3, fontSize: "clamp(24px,1.75vw,32px)", margin: "6px 0 10px" }}>{t.t}</div>
                <p style={P}>{t.d}</p>
                <p className="ws-so"><span className="ws-solab">The payoff</span>{t.so}</p>
              </div>
            ))}
          </div>
        </div>
      </Sec>

      <Sec style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <div className="ws-band ws-split">
            <Tile src="/img/workbook/st3-sell.png" size={110} />
            <div style={{ flex: "1 1 0", minWidth: 0 }}>
              <div style={{ ...KICKER, fontSize: "clamp(11px,.72vw,13px)", color: T.green.ink }}>Where it fits on your roadmap</div>
              <div style={{ ...H3, fontSize: "clamp(26px,2vw,38px)", margin: "6px 0 8px" }}>Station 03 &middot; Stage 2, <span style={EM}>Capacity to Sell</span></div>
              <p style={P}>If more qualified leads would go cold before you could sell them, sales is your constraint. Not sure? The free tools tell you in a few minutes, so you fix the right stage first.</p>
              <div className="ws-ctas" style={{ marginTop: 18 }}>
                <GoldButton href="/tools-v2#all" small>Find your constraint</GoldButton>
              </div>
            </div>
          </div>
        </div>
      </Sec>

      <Sec style={{ paddingTop: 0 }} id="reserve">
        <div className="ws-formwrap" style={wrap}>
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
            <Head kicker="Be first in the room">Join the <span style={EM}>interest list</span></Head>
            <p style={{ ...P, marginTop: 14 }}>You’ll hear the first date and price before they’re announced anywhere else, with first pick of seats.</p>
            <ul style={{ listStyle: "none", padding: 0, margin: "22px 0 0" }}>
              <Tick>All six topics, built around your own sales process</Tick>
              <Tick>Bring your sales lead so you leave with one plan</Tick>
              <Tick>Practical steps you can start the following week</Tick>
            </ul>
          </div>
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
            <RequestForm kind="sales-workshop" heading="Sales Workshop interest list" fields={INTEREST_FIELDS} button="Join the interest list"
              detailsHint="Where sales feels stuck today: hiring, process, show rates, tracking..." note="By providing your information you consent to Kriczky Virtus, LLC contacting you by phone, text, or email using automated telephone dialing systems and AI to the information provided, even if the phone number is present on a state or national Do Not Call List. We do not sell your personal information. By providing this information you agree to our Privacy Policy and Terms of Service."
              thanks="You’re on the list. We’ll be in touch before the first date is announced." />
          </div>
        </div>
      </Sec>

      <Sec style={{ paddingTop: 0 }} id="faq">
        <div style={{ ...wrap, maxWidth: 940 }}>
          <Head center>FAQs</Head>
          <Faq items={SALES_FAQ} />
        </div>
      </Sec>

      <SiteFooter />
    </SitePage>
  );
}

/* ═══════════════════════════ TAX WORKSHOP ═══════════════════════════ */

const WINDOW = [
  ["Today", "Most options open"], ["Growing years", "Lead times can be met"], ["Income jumps", "Some setups too late for this year"],
  ["Sale or transition", "Clocks that needed years have run out"], ["Window closed", "The tax is mostly set"],
];

const TAX_PRINCIPLES = [
  { icon: "/icons/reinvest-harvest/c1.png", t: "Fund growth, don’t slow it",
    d: "The right structure keeps more of each year’s profit working inside the business.", so: "Reinvestment compounds instead of leaking to tax every April." },
  { icon: "/icons/reinvest-harvest/c3.png", t: "Simpler, not more complicated",
    d: "Only the strategies that fit your business and your goals, in the right order.", so: "You get the savings without a pile of entities and paperwork you can’t run." },
  { icon: "/icons/reinvest-harvest/c5.png", t: "Build freedom outside the business",
    d: "Retirement plans, real estate and account choices that build wealth that isn’t stuck in the company.", so: "Your financial freedom grows alongside the business instead of waiting on a sale." },
];

const LOWER = [
  ["Owner pay mix", "Every year", "Salary, distributions and benefits balanced so payroll tax and retirement contributions work together."],
  ["Retirement plan design", "Before year-end", "A plan built around your pay and age, from a 401(k) with profit sharing to a cash balance plan."],
  ["Family on payroll", "Real, documented work", "Where family genuinely works in the business: real wages, a second set of retirement contributions, income taxed lower."],
  ["Company real estate owned separately", "When you buy or refinance", "The building in its own entity, leased to the business at market rent, kept apart from business risk."],
  ["Asset location", "As accounts grow", "Which account holds what, so each kind of investment sits where it’s taxed least."],
  ["Tax-loss harvesting", "Through the year", "Using investments that are down to offset gains elsewhere, while staying invested."],
  ["Income and purchase timing", "Before December", "When equipment is bought, when income lands and which year deductions fall in, especially around a big year."],
  ["Tax-efficient investments and accounts", "Every year", "Tax-managed funds, municipal bonds where they fit, HSAs, and Roth contributions or conversions."],
];
const ADVANCED = [
  ["Coordinated growth reinvestments", "Every year", "Reinvesting where tax incentives line up with real growth opportunities, so capital keeps compounding."],
  ["Real estate capital recycling", "Years ahead", "Cost segregation, bonus depreciation and borrowing against appreciated property, so capital keeps working."],
  ["Entity structure and sale options", "Now and before a sale", "How each year’s profit is taxed today, and what you keep when you sell or pass it down."],
  ["Charitable giving and trusts", "Before a sale or big year", "Donor-advised funds, charitable remainder trusts and gifts of appreciated assets."],
  ["Multi-generational planning", "Years, even decades", "Moving future growth to the next generation while values are lower."],
  ["QSBS conversions", "Years before a sale", "Whether a C corporation could let a future sale qualify for the QSBS exclusion."],
  ["Accrual vs. cash accounting", "A year ahead", "Which year income and expenses count in, and when a change makes sense."],
  ["Layering the options", "Ongoing", "Several strategies sequenced over years. Most of the benefit lives here, and so do most of the mistakes."],
];

const TAX_PAINS = [
  ["You find out what you could have done ", "after the year is over", "."],
  ["Your CPA files the return, but ", "nobody plans the next five years", "."],
  ["A big year just meant ", "a big tax bill", "."],
  ["You’ve heard of strategies that sound ", "too complicated to run", "."],
  ["Almost everything you own is ", "still inside the business", "."],
  ["A sale someday is the plan, but ", "nothing has been set up for it", "."],
];

const TAX_FAQ = [
  ["Who is this for?", "Owners doing roughly $1M–$10M+ a year whose tax bill is growing with the business, and who want a plan for the next five years, not just next April."],
  ["Should I bring my CPA?", "You’re welcome to. The workshop is built to work with your CPA, not around them, and you’ll leave with three questions to take to them this quarter."],
  ["Will I leave with tax advice for my situation?", "You’ll leave knowing which options are worth a closer look for you and what to ask. Decisions are made with your CPA, attorney and advisor, who know your full picture."],
  ["When is it, and what does it cost?", "The first date and the price go to the interest list first. Join it below and you’ll hear before anyone else."],
];

/* The Tax Infrastructure Window, drawn as a closing window across five stages. */
const TaxWindow = () => (
  <div className="ws-window" role="img" aria-label="The Tax Infrastructure Window: most options are open today and close over time">
    <div style={{ ...KICKER, fontSize: "clamp(11px,.72vw,13px)", color: T.green.ink, marginBottom: 6 }}>The Tax Infrastructure Window</div>
    <div style={{ ...H3, fontSize: "clamp(24px,2vw,38px)", margin: "0 0 18px" }}>More options today, <span style={EM}>each one more effective</span></div>
    <svg viewBox="0 0 600 150" className="ws-wsvg" aria-hidden="true">
      <defs>
        <linearGradient id="wsWin" x1="0" x2="1"><stop offset="0" stopColor="#34D399" stopOpacity=".55" /><stop offset=".55" stopColor="#C8A24E" stopOpacity=".35" /><stop offset="1" stopColor="#F87171" stopOpacity=".25" /></linearGradient>
      </defs>
      <path d="M10 10 L590 66 L590 84 L10 140 Z" fill="url(#wsWin)" stroke="#E2D9C6" />
      {WINDOW.map((_, i) => { const x = 10 + i * 145; return <circle key={i} cx={x} cy="75" r="7" fill="#fff" stroke={i < 2 ? "#1B7A57" : i < 4 ? "#7A5C1E" : "#B4403F"} strokeWidth="3" />; })}
      <text x="590" y="58" textAnchor="end" fontFamily="'DM Sans',sans-serif" fontSize="12" fontWeight="700" fill="#8C8476" letterSpacing="2">TIME &rarr;</text>
    </svg>
    <div className="ws-wlabels">
      {WINDOW.map(([t, d]) => <div key={t}><b>{t}</b><span>{d}</span></div>)}
    </div>
  </div>
);

const OptionGrid = ({ items, start }) => (
  <div className="ws-opts">
    {items.map(([t, when, d], i) => (
      <div key={t} className="ws-opt">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <span className="ws-optn">{String(start + i).padStart(2, "0")}</span>
          <span className="ws-when">{when}</span>
        </div>
        <div style={{ ...H3, fontSize: "clamp(21px,1.45vw,27px)", margin: "10px 0 6px" }}>{t}</div>
        <p style={{ ...P, fontSize: "clamp(15px,1vw,17.5px)" }}>{d}</p>
      </div>
    ))}
  </div>
);

export function TaxWorkshopPage() {
  return (
    <SitePage css={HOME_CSS + MEDIA_CSS + CSS} glowTone={T.green}>
      <SiteNav current="Workshops" />

      <section className="ws-hero">
        <div style={{ ...wrap, width: "100%" }} className="ws-split">
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
            <div style={{ marginBottom: 18 }}><Tile src="/img/icons/sales/tax-workshop.png" size={76} /></div>
            <div style={{ ...KICKER, fontSize: "clamp(16px,1.3vw,25px)", letterSpacing: ".14em", color: T.green.ink }}>The Tax Workshop &middot; presented by Kriczky Wealth Management</div>
            <h1 style={{ ...H1, fontSize: "clamp(44px,4.9vw,104px)" }}>Taxes should help fund your growth, <span style={EM}>not slow it down.</span></h1>
            <p style={{ ...P, fontSize: "clamp(19px,1.55vw,29px)", lineHeight: 1.55, marginTop: 28, maxWidth: "34em" }}>
              A tax return looks back twelve months. The decisions that move your lifetime tax bill run on years. Learn which options fit your business while the window is still open, so more of every dollar you earn keeps working for the business, and for your freedom outside it.
            </p>
            <div className="ws-ctas">
              <HaloButton href="#reserve">Join the interest list</HaloButton>
              <GoldButton href="/free-session">Book a Free Working Session Call</GoldButton>
            </div>
            <div className="ws-dates"><DatePill>First date announced soon</DatePill><span>Tax-efficient, not tax-obsessed.</span></div>
          </div>
          <div className="ws-heroright"><TaxWindow /></div>
        </div>
      </section>

      <Sec style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <Head kicker="Sound familiar?" center maxW={1200} sub="If three or more of these are true, taxes are quietly working against your growth.">
            When tax is something that <span style={EM}>happens to you</span>
          </Head>
          <div className="ws-pains">{TAX_PAINS.map((p, i) => <Pain key={p[1]} n={i + 1} p={p} />)}</div>
        </div>
      </Sec>

      <Sec style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <Head kicker="The point of a tax strategy" center maxW={1200} sub="Not more complexity. More capital working for the business, and more freedom for you.">
            Three rules <span style={EM}>we plan by</span>
          </Head>
          <div className="ws-three">
            {TAX_PRINCIPLES.map(t => (
              <div key={t.t} className="ws-topic">
                <Tile src={t.icon} size={72} />
                <div style={{ ...H3, fontSize: "clamp(24px,1.75vw,32px)", margin: "16px 0 10px" }}>{t.t}</div>
                <p style={P}>{t.d}</p>
                <p className="ws-so"><span className="ws-solab">The payoff</span>{t.so}</p>
              </div>
            ))}
          </div>
        </div>
      </Sec>

      <Sec style={{ paddingTop: 0 }} id="topics">
        <div style={wrap}>
          <Head kicker="What we’ll cover" center maxW={1200} sub="Sixteen options, from the simpler ones you can set up this year to the bigger levers that need years of lead time.">
            The options, <span style={EM}>in the order they close</span>
          </Head>
          <div className="ws-opthead"><span className="ws-optpill green">Lower-hanging fruit</span><span>Simpler to set up</span></div>
          <OptionGrid items={LOWER} start={1} />
          <div className="ws-opthead" style={{ marginTop: 40 }}><span className="ws-optpill gold">Advanced options</span><span>More planning and coordination with your CPA and attorney</span></div>
          <OptionGrid items={ADVANCED} start={9} />
        </div>
      </Sec>

      <Sec style={{ paddingTop: 0 }}>
        <div style={wrap}>
          <div className="ws-band ws-split">
            <div style={{ flex: "1 1 0", minWidth: 0 }}>
              <div style={{ ...KICKER, fontSize: "clamp(11px,.72vw,13px)", color: T.green.ink }}>Bring to your CPA</div>
              <div style={{ ...H3, fontSize: "clamp(26px,2vw,38px)", margin: "6px 0 14px" }}>Three questions <span style={EM}>for this quarter</span></div>
              <ol className="ws-qs">
                <li>Which of these options may help reduce my taxes this year, plus for the long term?</li>
                <li>If revenue doubles in three years, which of these will we wish we had set up today?</li>
                <li>If I sold in five years, what would we need to have started already?</li>
              </ol>
              <p style={{ ...P, marginTop: 10, fontStyle: "italic", color: T.green.ink }}>With your CPA, not around them.</p>
            </div>
          </div>
        </div>
      </Sec>

      <Sec style={{ paddingTop: 0 }} id="reserve">
        <div className="ws-formwrap" style={wrap}>
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
            <Head kicker="Be first in the room">Join the <span style={EM}>interest list</span></Head>
            <p style={{ ...P, marginTop: 14 }}>You’ll hear the first date and price before they’re announced anywhere else, with first pick of seats.</p>
            <ul style={{ listStyle: "none", padding: 0, margin: "22px 0 0" }}>
              <Tick>Which options fit a business your size, and which can wait</Tick>
              <Tick>What has to start now so it’s ready before income jumps or a sale</Tick>
              <Tick>Three questions to take to your CPA this quarter</Tick>
            </ul>
          </div>
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
            <RequestForm kind="tax-workshop" heading="Tax Workshop interest list" fields={INTEREST_FIELDS} button="Join the interest list"
              detailsHint="What’s on your mind: a big year coming, real estate, a future sale, your CPA..." note="Your details go to Kriczky Wealth Management and are used only to tell you about the Tax Workshop."
              thanks="You’re on the list. We’ll be in touch before the first date is announced." />
          </div>
        </div>
      </Sec>

      <Sec style={{ paddingTop: 0 }} id="faq">
        <div style={{ ...wrap, maxWidth: 940 }}>
          <Head center>FAQs</Head>
          <Faq items={TAX_FAQ} />
        </div>
      </Sec>

      <section style={{ padding: "0 0 clamp(40px,5vw,72px)" }}>
        <div style={{ ...wrap, maxWidth: 1100 }}>
          <p className="ws-disc">
            The Tax Workshop is presented by Kriczky Wealth Management LLC, a registered investment advisor. For educational and informational purposes only; not tax, legal or individualized financial advice. Tax planning should be done in coordination with a qualified tax professional (such as a CPA or enrolled agent), an attorney and your financial advisor. The strategies described are general examples; not all are suitable for every individual or business, many depend on strict eligibility rules, documentation, valuations and deadlines, and some (such as trusts, gifts and entity changes) are difficult or impossible to reverse. Executed improperly, a strategy may be disallowed and result in additional tax, interest and penalties. Tax laws change often, sometimes retroactively. Business advisory services are provided by Kriczky Virtus, LLC. Investment advisory services are provided by Kriczky Wealth Management LLC, a registered investment advisor; Edward Kriczky owns both firms, a conflict of interest disclosed in Form ADV. Neither firm provides tax or legal advice.
          </p>
        </div>
      </section>

      <SiteFooter />
    </SitePage>
  );
}

const CSS = `
  .ws-hero { min-height: calc(100svh / var(--kvz, 1) - var(--navh, 76px)); display: flex; align-items: center; padding: clamp(28px,3vw,56px) 0; box-sizing: border-box; }
  .ws-split { display: flex; gap: clamp(32px,4vw,90px); align-items: center; }
  .ws-heroright { flex: 0 0 auto; width: min(46%, 900px); }
  .ws-ctas { display: flex; gap: 14px; flex-wrap: wrap; margin-top: 32px; }
  .ws-dates { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; margin-top: 22px; font-size: clamp(15px,1.15vw,21px); color: ${C.ink3}; }
  .ws-date { letter-spacing: .08em !important; text-transform: uppercase; }
  .ws-proof { padding: clamp(26px,2.8vw,54px); }
  .ws-stats { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 12px; margin-top: 22px; }
  .ws-stat { padding: clamp(16px,1.4vw,26px) 14px; border-radius: 16px; background: linear-gradient(180deg,#FFFEFB 0%,#F7F2E8 100%); border: 1px solid #E6DFD1; text-align: center; }
  .ws-stat b { display: block; font: 700 clamp(30px,3vw,58px)/1 'Playfair Display',serif; color: ${T.gold.ink}; }
  .ws-stat span { display: block; margin-top: 8px; font-size: clamp(13px,1.05vw,19px); color: ${C.ink3}; line-height: 1.3; }
  .ws-photo { width: clamp(96px,7.8vw,156px); height: clamp(96px,7.8vw,156px); border-radius: 50%; object-fit: cover; flex: 0 0 auto;
    border: 3px solid #fff; box-shadow: 0 0 0 1px ${T.gold.fill}88, 0 0 22px ${T.gold.fill}55, 0 10px 22px rgba(10,14,20,.16); }
  .ws-marq { position: relative; overflow: hidden; margin-top: 14px; padding: 6px 0;
    -webkit-mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent); mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent); }
  .ws-marqtrack { display: flex; width: max-content; animation: wsMarq 26s linear infinite; }
  .ws-marq:hover .ws-marqtrack { animation-play-state: paused; }
  @keyframes wsMarq { to { transform: translateX(-50%); } }
  @media (prefers-reduced-motion: reduce) { .ws-marqtrack { animation: none; } }
  .ws-logo { flex: 0 0 auto; display: flex; align-items: center; justify-content: center; height: clamp(34px,2.8vw,54px); padding: 0 clamp(22px,2vw,40px); }
  .ws-logo img { height: 100%; width: auto; max-width: 240px; object-fit: contain; opacity: .9; }
  .ws-logo b { font: 700 clamp(18px,1.35vw,25px)/1 'Cormorant Garamond',serif; letter-spacing: .1em; text-transform: uppercase; color: ${C.ink2}; white-space: nowrap; }
  .ws-names { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
  .ws-names span { padding: 8px 14px 7px; border-radius: 999px; background: #fff; border: 1px solid #E6DFD1; font: 600 clamp(13px,.9vw,16px)/1 'DM Sans',sans-serif; color: ${C.ink1};
    box-shadow: 0 1px 2px rgba(10,14,20,.05); }
  .ws-pains { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 18px 20px; margin-top: 34px; }
  .ws-pain { display: flex; gap: 16px; align-items: flex-start; padding: clamp(18px,1.6vw,28px); border-radius: 18px; background: #fff; border: 1px solid ${C.rule};
    box-shadow: 0 1px 2px rgba(10,14,20,.04), 0 10px 24px rgba(10,14,20,.06); transition: transform .25s ease, box-shadow .25s ease; }
  .ws-pain p { margin: 0; font-size: clamp(16px,1.15vw,21px); line-height: 1.45; color: ${C.ink1}; font-weight: 500; }
  .ws-painn { font: 700 clamp(24px,1.7vw,32px)/1 'Playfair Display',serif; color: ${T.red.ink}; transition: color .25s ease; }
  @media (hover: hover) and (pointer: fine) { .ws-pain:hover { transform: translateY(-3px); } .ws-pain:hover .ws-painn { color: ${T.cyan.ink}; } }
  .ws-topics { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: clamp(16px,1.6vw,30px); margin-top: 34px; }
  .ws-three { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: clamp(16px,1.6vw,30px); margin-top: 34px; }
  .ws-topic { padding: clamp(24px,2vw,36px); border-radius: 22px; background: #fff; border: 1px solid ${C.rule};
    box-shadow: 0 1px 2px rgba(10,14,20,.04), 0 12px 28px rgba(10,14,20,.07); transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease; }
  @media (hover: hover) and (pointer: fine) { .ws-topic:hover { transform: translateY(-3px); border-color: ${T.gold.fill}99; box-shadow: 0 0 26px ${T.gold.fill}33, 0 16px 34px rgba(10,14,20,.09); } .ws-topic:hover .ws-topicn { color: ${T.cyan.ink}; } }
  .ws-topicn { font: 700 clamp(30px,2vw,40px)/1 'Playfair Display',serif; color: ${T.gold.ink}; transition: color .25s ease; }
  .ws-tag { margin-top: 18px; font-size: 12px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: ${T.gold.ink}; }
  .ws-solab { display: block; font-style: normal; font-size: 11px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; color: ${T.green.ink}; margin-bottom: 4px; }
  .ws-so { margin: 12px 0 0; font-size: clamp(15px,1.02vw,18.5px); line-height: 1.5; font-style: italic; color: ${T.gold.ink}; }
  .ws-band { padding: clamp(24px,2.6vw,48px); border-radius: 24px; background: linear-gradient(180deg,#FFFEFB 0%,#F2F7F1 100%); border: 1px solid ${T.green.fill}77;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.9), 0 0 30px ${T.green.fill}22, 0 16px 34px rgba(10,14,20,.08); }
  .ws-formwrap { display: flex; gap: clamp(28px,4vw,80px); align-items: flex-start; }
  .ws-window { padding: clamp(24px,2.4vw,40px); border-radius: 24px; background: #fff; border: 1px solid ${T.green.fill}77;
    box-shadow: 0 0 30px ${T.green.fill}22, 0 18px 40px rgba(10,14,20,.1); }
  .ws-wsvg { display: block; width: 100%; height: auto; }
  .ws-wlabels { display: grid; grid-template-columns: repeat(5, minmax(0,1fr)); gap: 8px; margin-top: 10px; }
  .ws-wlabels b { display: block; font-size: clamp(12.5px,1vw,18px); color: ${C.ink1}; }
  .ws-wlabels span { display: block; font-size: clamp(11.5px,.88vw,16px); color: ${C.ink3}; line-height: 1.35; margin-top: 3px; }
  .ws-opthead { display: flex; align-items: center; gap: 14px; margin-top: 34px; font-size: clamp(14px,.95vw,17px); color: ${C.ink3}; flex-wrap: wrap; }
  .ws-optpill { padding: 7px 16px 6px; border-radius: 999px; font-size: 12.5px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; background: #fff; border: 1px solid; }
  .ws-optpill.green { color: ${T.green.ink}; border-color: ${T.green.fill}; box-shadow: 0 0 14px ${T.green.fill}33; }
  .ws-optpill.gold { color: ${T.gold.ink}; border-color: ${T.gold.fill}; box-shadow: 0 0 14px ${T.gold.fill}33; }
  .ws-opts { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: clamp(12px,1.2vw,22px); margin-top: 16px; }
  .ws-opt { padding: clamp(18px,1.5vw,26px); border-radius: 18px; background: #fff; border: 1px solid ${C.rule}; box-shadow: 0 1px 2px rgba(10,14,20,.04), 0 8px 20px rgba(10,14,20,.05);
    transition: transform .25s ease; }
  @media (hover: hover) and (pointer: fine) { .ws-opt:hover { transform: translateY(-2px); } .ws-opt:hover .ws-optn { color: ${T.cyan.ink}; } }
  .ws-optn { font: 700 22px/1 'Playfair Display',serif; color: ${T.green.ink}; transition: color .25s ease; }
  .ws-when { font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: ${C.ink3}; padding: 4px 10px; border-radius: 999px; background: #F5F0E4; white-space: nowrap; }
  .ws-qs { margin: 0; padding-left: 24px; display: grid; gap: 12px; font-size: clamp(16px,1.15vw,21px); line-height: 1.5; color: ${C.ink1}; }
  .ws-qs li::marker { font-family: 'Playfair Display',serif; font-weight: 700; color: ${T.green.ink}; }
  .ws-disc { font-size: clamp(12px,.8vw,14px); line-height: 1.65; color: ${C.ink4}; margin: 0; padding-top: 22px; border-top: 1px solid ${C.rule}; }
  @media (max-width: 1200px) { .ws-opts { grid-template-columns: repeat(2, minmax(0,1fr)); } .ws-topics { grid-template-columns: repeat(2, minmax(0,1fr)); } }
  @media (max-width: 980px) {
    .ws-split, .ws-formwrap { flex-direction: column; align-items: stretch; }
    .ws-hero { min-height: 0; } .ws-heroright { width: 100%; }
    .ws-pains, .ws-three { grid-template-columns: 1fr; }
  }
  @media (max-width: 640px) {
    .ws-topics, .ws-opts { grid-template-columns: 1fr; }
    .ws-ctas > * { width: 100%; }
    .ws-wlabels { grid-template-columns: 1fr 1fr; }
    .ws-stats { grid-template-columns: 1fr; }
  }
`;
