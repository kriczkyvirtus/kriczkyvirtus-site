import { useState } from "react";
import { SitePage, SiteNav, SiteFooter, wrap, GoldButton } from "./SiteChrome.jsx";
import { C, T, KICKER, glow, CARD, HaloButton } from "./CreamKit.jsx";

/* ═══════════════════════════════════════════════════════════════════
   FREE WORKING SESSION v2 - the booking page for the new site.
   Review route /free-session-v2; it replaces /free-session (the Profit Gap /
   Value Gap page) at go-live.
   The scheduler sits in the hero, beside what the session covers, so an owner
   can book without scrolling. Below: what you'll work on (roadmap stations
   01-03 plus the first move), how it works, who it fits, a review, Edward, FAQs.
   Copy rules: growth-first, no exit or valuation language, no em dashes,
   benefit then "So ...", every CTA a shine button.
   ═══════════════════════════════════════════════════════════════════ */

const BOOKING = "https://app.iclosed.io/e/kriczkyvirtus/free-working-session";

const H1 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.02, letterSpacing: "-.02em", margin: 0, fontSize: "clamp(42px,4.4vw,86px)", textWrap: "balance" };
const H2 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.05, letterSpacing: "-.015em", margin: "0 0 16px", fontSize: "clamp(34px,3.6vw,62px)", textWrap: "balance" };
const H3 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.15, margin: 0, fontSize: "clamp(23px,1.6vw,30px)" };
const EM = { fontStyle: "italic", fontWeight: 500, color: T.gold.ink };
const P = { fontSize: "clamp(16px,1.08vw,19.5px)", lineHeight: 1.68, color: C.ink2, margin: 0 };
const SO = { fontSize: "clamp(15px,.98vw,18px)", lineHeight: 1.55, color: T.gold.ink, fontStyle: "italic", margin: "10px 0 0" };

const Sec = ({ id, children, style }) => (
  <section id={id} style={{ padding: "clamp(56px,7vw,110px) 0", position: "relative", ...style }}><div style={wrap}>{children}</div></section>
);
const Tile = ({ src, size = 56 }) => (
  <span className="tile" style={{ width: size, height: size, borderRadius: Math.round(size * 0.27) }}>
    <img src={src} alt="" width={Math.round(size * 0.68)} height={Math.round(size * 0.68)} draggable="false" style={{ display: "block" }} /></span>
);
const Tick = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "0 0 auto", marginTop: 3 }}>
    <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke={T.green.ink} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

const COVERS = [
  ["Where your next dollar of profit should go", "Back into the business, or out to you, decided on your real numbers."],
  ["The one constraint capping growth right now", "So you stop paying to fix problems you don’t have yet."],
  ["Your first move for the next 90 days", "Written down before we hang up, whether we ever work together or not."],
];

const WORK = [
  { n: "01", icon: "/icons/reinvest-harvest/c1.png", t: T.gold, title: "Reinvest or Harvest?",
    d: "We look at what the business earns and what you take home, and decide where the next dollar works hardest.",
    so: "So growth and your personal freedom stop competing for the same money." },
  { n: "02", icon: "/icons/reinvest-harvest/c2.png", t: T.gold, title: "Know Your Numbers",
    d: "A plain read of the few numbers that actually drive your growth: margin, cash, capacity and the customers behind them.",
    so: "So you spend on what moves the business instead of what feels urgent." },
  { n: "03", icon: "/icons/reinvest-harvest/c3.png", t: T.gold, title: "Find The Constraint",
    d: "Leads, sales, delivery, team or cash: we find the one thing holding everything else back today.",
    so: "So the next quarter goes to the fix that unlocks the rest." },
  { n: "Next", icon: "/icons/reinvest-harvest/c4.png", t: T.green, title: "Your first move",
    d: "One concrete move for the next 90 days, and the weekly signal that tells you it’s working.",
    so: "So you know by week two, not day 90, and can adjust while it’s cheap." },
];

const STEPS = [
  ["Pick a time", "Choose a slot that suits you. It’s by video, so you can join from anywhere."],
  ["Tell us a little", "A few short questions when you book, so the time goes to your business, not background."],
  ["Work on it together", "We go through your numbers with you and leave you with your next move. If it makes sense to keep going, we’ll show you how. If not, the move is still yours."],
];

const FAQ = [
  ["Is it really free?", "Yes. There’s no cost and no commitment. You keep everything we work out, whether we ever work together or not."],
  ["Do I need to take a scorecard first?", "No. If you have, bring your results and we’ll start from them. If not, we’ll start from your numbers."],
  ["What should I bring?", "A rough sense of your revenue, profit and what you pay yourself is enough. Exact statements help but aren’t required."],
  ["Is this right for me?", "It fits if you’re doing roughly $1M–$10M+ a year, you’re profitable, and you want the business and your personal wealth working as one plan. It isn’t a fit if you want quick tax tips or would rather not share real numbers."],
  ["Will you try to sell me something?", "If there’s a clear way we can help, we’ll tell you what it looks like and what it costs. If there isn’t, we’ll say that too. Either way you leave with your next move."],
];

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <div className="fs-faq">
      {FAQ.map(([q, a], i) => (
        <div key={q} className={`fs-q${open === i ? " on" : ""}`}>
          <button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
            <span className="fs-qn">{String(i + 1).padStart(2, "0")}</span><span style={{ flex: 1 }}>{q}</span>
            <span className="fs-plus" aria-hidden="true">+</span>
          </button>
          {open === i && <p style={{ ...P, padding: "0 0 24px 58px" }}>{a}</p>}
        </div>
      ))}
    </div>
  );
}

export default function FreeSessionV2() {
  return (
    <SitePage css={CSS}>
      <SiteNav />

      {/* ── HERO: the scheduler is right here ── */}
      <section className="fs-hero">
        <div style={{ ...wrap }} className="fs-herogrid">
          <div className="fs-herocopy">
            <div className="fs-badge">Free &middot; By video &middot; No commitment</div>
            <h1 style={H1}>Bring your numbers. <span style={EM}>Leave knowing your next move.</span></h1>
            <p style={{ ...P, fontSize: "clamp(17px,1.2vw,22px)", marginTop: 22, maxWidth: "34em" }}>
              A free working session with Edward on your real business. So the next dollar you reinvest has a reason behind it, and your freedom grows alongside the company instead of waiting on it.
            </p>
            <div style={{ ...KICKER, marginTop: 30, marginBottom: 14 }}>You&rsquo;ll leave with</div>
            <ul className="fs-list">
              {COVERS.map(([b, d]) => (
                <li key={b}><Tick /><span><b>{b}</b>{d}</span></li>
              ))}
            </ul>
          </div>
          <div className="fs-book">
            <div style={{ ...glow(T.gold), padding: "clamp(10px,1.4vw,18px)", overflow: "hidden" }}>
              <iframe src={BOOKING} title="Book your free working session" className="fs-frame" allow="payment" />
            </div>
          </div>
        </div>
      </section>

      {/* ── WHAT WE'LL WORK ON ── */}
      <Sec>
        <div style={{ textAlign: "center", maxWidth: 900, margin: "0 auto 40px" }}>
          <div style={KICKER}>What we&rsquo;ll work on</div>
          <h2 style={H2}>Three stations of <span style={EM}>your roadmap</span>, then your first move</h2>
          <p style={P}>The same ground the workshop covers, one-on-one and on your own numbers.</p>
        </div>
        <div className="fs-work">
          {WORK.map(w => (
            <div key={w.n} className="fs-card" style={{ ...CARD }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
                <Tile src={w.icon} size={64} />
                <span className="fs-num" style={{ color: w.t.ink }}>{w.n}</span>
              </div>
              <div style={H3}>{w.title}</div>
              <p style={{ ...P, marginTop: 10 }}>{w.d}</p>
              <p style={SO}>{w.so}</p>
            </div>
          ))}
        </div>
      </Sec>

      {/* ── HOW IT WORKS ── */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={KICKER}>How it works</div>
          <h2 style={H2}>Three steps, <span style={EM}>no homework</span></h2>
        </div>
        <div className="fs-steps">
          {STEPS.map(([t, d], i) => (
            <div key={t} className="fs-step">
              <span className="fs-stepn">{i + 1}</span>
              <div style={H3}>{t}</div>
              <p style={{ ...P, marginTop: 8 }}>{d}</p>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 40 }}>
          <HaloButton href="#top" onClick={e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Pick a time</HaloButton>
        </div>
      </Sec>

      {/* ── PROOF + EDWARD ── */}
      <Sec style={{ paddingTop: 0 }}>
        <div className="fs-split">
          <figure style={{ ...CARD, margin: 0, padding: "clamp(26px,3vw,40px)" }}>
            <div className="fs-stars" aria-label="5 out of 5 stars">★★★★★</div>
            <blockquote style={{ ...P, color: C.ink1, fontWeight: 500, fontSize: "clamp(17px,1.2vw,21px)", margin: "14px 0 0" }}>
              &ldquo;Within 9 months of working with Edward we have implemented two core improvements in our business and both our revenue and profit are on track now to be up ~50% compared to last year. He also helped us see that we still have a Profit Gap of $300K per year we are leaving on the table that we are actively working to close so we can attract and retain better talent.&rdquo;
            </blockquote>
            <figcaption className="fs-cap">Phil C.<span>$3.0M revenue &middot; Home Services</span></figcaption>
          </figure>
          <div className="fs-ed" style={{ ...glow(T.gold), padding: "clamp(26px,3vw,40px)" }}>
            <img src="/img/edward.jpg" alt="Edward Kriczky" className="fs-edimg" />
            <div>
              <div style={{ ...H3, fontSize: "clamp(26px,1.9vw,32px)" }}>Edward Kriczky, <span style={{ color: T.gold.ink }}>CEPA&reg;</span></div>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".16em", textTransform: "uppercase", color: T.gold.ink, margin: "4px 0 14px" }}>Founder, Kriczky Virtus</div>
              <p style={P}>I started as an aerospace engineer, co-leading a team of 25, then left to build my own business. Now I help owners keep the business, their wealth and their existing advisors working on one plan.</p>
              <p style={{ ...SO, marginTop: 12 }}>So you get to run the company instead of coordinating everyone around it.</p>
            </div>
          </div>
        </div>
      </Sec>

      {/* ── FAQ ── */}
      <Sec style={{ paddingTop: 0 }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 26 }}>
            <div style={KICKER}>Questions</div>
            <h2 style={H2}>Before you <span style={EM}>book</span></h2>
          </div>
          <Faq />
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center", marginTop: 40 }}>
            <HaloButton href="#top" onClick={e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Book your free session</HaloButton>
            <GoldButton href="/workshop-rh">Or reserve a workshop seat</GoldButton>
          </div>
          <p style={{ fontSize: 12, lineHeight: 1.6, color: C.ink4, textAlign: "center", maxWidth: 680, margin: "40px auto 0" }}>
            By providing your information you consent to Kriczky Virtus, LLC contacting you by phone, text, or email using automated telephone dialing systems and AI to the information provided, even if the phone number is present on a state or national Do Not Call List. We do not sell your personal information. By providing this information you agree to our Privacy Policy and Terms of Service.
          </p>
        </div>
      </Sec>

      <SiteFooter />
    </SitePage>
  );
}

const CSS = `
  .fs-hero { padding: clamp(34px,4vw,64px) 0 clamp(40px,5vw,80px); }
  .fs-herogrid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, min(46%, 760px)); gap: clamp(32px,4vw,80px); align-items: start; }
  .fs-herocopy { padding-top: clamp(4px,1.6vw,30px); }
  .fs-badge { display: inline-flex; padding: 9px 18px; border-radius: 999px; margin-bottom: 24px; font-size: 13px; font-weight: 700; letter-spacing: .06em; color: ${T.gold.ink};
    background: linear-gradient(180deg,#FFFEFB 0%,#F5EFE3 100%); border: 1px solid ${T.gold.fill}66;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.95), 0 1px 2px rgba(10,14,20,.06), 0 6px 16px rgba(10,14,20,.08), 0 0 20px ${T.gold.fill}2a; }
  .fs-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 16px; }
  .fs-list li { display: flex; gap: 12px; font-size: clamp(15.5px,1.05vw,18.5px); line-height: 1.5; color: ${C.ink2}; }
  .fs-list b { display: block; color: ${C.ink1}; font-weight: 700; }
  .fs-frame { width: 100%; height: 900px; border: none; border-radius: 12px; background: #fff; display: block; }
  .fs-work { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: clamp(16px,1.4vw,26px); }
  .fs-card { padding: clamp(24px,2vw,34px); transition: transform .25s ease, box-shadow .25s ease; }
  @media (hover: hover) and (pointer: fine) { .fs-card:hover { transform: translateY(-3px); box-shadow: 0 0 26px ${T.gold.fill}33, 0 18px 40px rgba(10,14,20,.12); } }
  .fs-num { font-family: 'Playfair Display',serif; font-weight: 700; font-size: 34px; line-height: 1; transition: color .25s ease; }
  .fs-card:hover .fs-num { color: ${T.cyan.ink} !important; }
  .fs-steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(16px,1.6vw,30px); max-width: 1400px; margin: 0 auto; }
  .fs-step { position: relative; padding: 30px 28px 28px; border-radius: 18px; background: rgba(255,255,255,.7); border: 1px solid ${C.ruleLight}; }
  .fs-stepn { display: inline-flex; align-items: center; justify-content: center; width: 46px; height: 46px; border-radius: 50%; margin-bottom: 16px;
    font: 700 22px/1 'Playfair Display',serif; color: ${T.gold.ink}; background: linear-gradient(180deg,#FFFEFB 0%,#F7F2E8 100%); border: 1px solid #E6DFD1;
    box-shadow: inset 0 1px 0 #fff, 0 6px 14px rgba(10,14,20,.1); }
  .fs-split { display: grid; grid-template-columns: minmax(0,1fr) minmax(0,1fr); gap: clamp(18px,2vw,34px); align-items: stretch; max-width: 1500px; margin: 0 auto; }
  .fs-stars { color: ${T.gold.fill}; font-size: 20px; letter-spacing: 3px; }
  .fs-cap { margin-top: 20px; text-align: center; font-size: clamp(21px,1.45vw,27px); font-weight: 700; color: ${C.ink1}; }
  .fs-cap span { display: block; margin-top: 4px; font-size: clamp(17px,1.2vw,23px); font-weight: 500; color: ${C.ink3}; }
  .fs-ed { display: flex; gap: clamp(18px,2vw,30px); align-items: flex-start; }
  .fs-edimg { width: clamp(120px,11vw,190px); aspect-ratio: 1 / 1; object-fit: cover; object-position: center 20%; border-radius: 20px; flex: 0 0 auto;
    border: 6px solid #FFFEFB; box-shadow: 0 0 0 1px ${T.gold.fill}66, 0 18px 40px rgba(10,14,20,.18); }
  .fs-faq { border-top: 1px solid ${C.rule}; }
  .fs-q { border-bottom: 1px solid ${C.rule}; }
  .fs-q button { all: unset; box-sizing: border-box; width: 100%; display: flex; align-items: center; gap: 18px; padding: 22px 0; cursor: pointer;
    font-family: 'Cormorant Garamond',serif; font-weight: 700; font-size: clamp(22px,1.6vw,28px); color: ${C.ink1}; }
  .fs-qn { width: 40px; font: 700 18px/1 'Playfair Display',serif; color: ${T.gold.ink}; transition: color .25s ease; }
  .fs-q button:hover .fs-qn, .fs-q.on .fs-qn { color: ${T.cyan.ink}; }
  .fs-plus { font: 400 30px/1 'DM Sans',sans-serif; color: ${T.gold.ink}; transition: transform .25s ease; }
  .fs-q.on .fs-plus { transform: rotate(45deg); }
  @media (max-width: 1100px) { .fs-work { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 980px) {
    .fs-herogrid { grid-template-columns: 1fr; }
    .fs-steps, .fs-split { grid-template-columns: 1fr; }
  }
  @media (max-width: 600px) { .fs-work { grid-template-columns: 1fr; } .fs-ed { flex-direction: column; } .fs-frame { height: 1000px; } }
`;
