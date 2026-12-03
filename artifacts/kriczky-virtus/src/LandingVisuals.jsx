import { useEffect, useRef, useState } from "react";
import { C, T } from "./CreamKit.jsx";

/* ═══════════════════════════════════════════════════════════════════
   LANDING VISUALS - the moving pictures on the free-tool landing pages.
     ReportBuild    a sample report assembling itself: the score counts up, the gauge
                    sweeps, each row fills, the two lowest light up, the first moves arrive.
     SystemsAnim    the Systems one-pager's building, raised from the foundation up,
                    then the weakest column cracks.
     FlywheelAnim   the Customers flywheel turning, slowing where it stalls.
     BenchAnim      the Team hub-and-spoke re-forming into a bench, and back.
     RadarAnim      the 12 C's radar drawing a sample shape.
   Everything plays only while on screen, loops, and shows its finished state still
   under prefers-reduced-motion. Sample data only: illustrative, never a client's.
   ═══════════════════════════════════════════════════════════════════ */

const RED = { ink: "#B4403F", fill: "#F87171" };
const FONT = "'DM Sans', Arial, sans-serif";
const SERIF = "'Cormorant Garamond', Georgia, serif";

function useInView(ref, threshold = 0.25) {
  const [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el || typeof IntersectionObserver === "undefined") { setV(true); return; }
    const io = new IntersectionObserver(([e]) => setV(e.isIntersecting), { threshold });
    io.observe(el); return () => io.disconnect();
  }, []);
  return v;
}
const reduced = () => typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Steps through `durs` (ms per step) while in view, then loops. Returns the step index. */
function useSequence(ref, durs, still = false) {
  const inView = useInView(ref);
  const last = durs.length - 1;
  const [step, setStep] = useState(() => (reduced() ? last - 1 : 0));
  useEffect(() => { if (still) setStep(0); }, [still]);
  useEffect(() => {
    if (still || !inView || reduced()) return;
    const t = setTimeout(() => setStep(s => (s + 1) % durs.length), durs[step]);
    return () => clearTimeout(t);
  }, [inView, step, still]);
  return step;
}

/* ─────────────── ReportBuild ─────────────── */

export const REPORTS = {
  vd: { title: "Your Value Drivers", of: 60, score: 35, zone: "Midpoint Zone", more: "+ 4 more drivers",
    rows: [["Market Position", 4], ["Revenue Quality & Growth", 2], ["Financial Performance", 3], ["Customer Concentration", 5], ["Operational Independence", 3], ["Documentation", 2]],
    moves: ["Put your top 10 clients on 12-month agreements", "Write down the three processes only you know", "Build a one-page monthly numbers dashboard"] },
  team: { title: "Your Human Capital Deep Dive", of: 54, score: 29, more: "+ 3 more areas",
    rows: [["Talent Acquisition", 3], ["Compensation Architecture", 4], ["Retention & Flight Risk", 2], ["Role Clarity", 4], ["Cross-Training & Redundancy", 2], ["Leadership Pipeline", 3]],
    moves: ["Write a one-page “Why Work Here” this week", "Map who could step in for each key person", "Create a simple pay band for every role"] },
  customers: { title: "Your Customer Capital Deep Dive", of: 54, score: 31, more: "+ 3 more areas",
    rows: [["Concentration Risk", 2], ["Relationship Transferability", 3], ["Revenue Recurrence", 4], ["Contract Strength", 2], ["Lifetime Value & Retention", 4], ["Satisfaction & Advocacy", 5]],
    moves: ["Calculate your exact concentration ratio", "Log every client conversation in a CRM", "Write relationship briefs for your top 10"] },
  systems: { title: "Your Structural Capital Deep Dive", of: 60, score: 30, more: "+ 4 more areas",
    rows: [["SOP Coverage", 2], ["Process Consistency", 3], ["Technology & Automation", 4], ["Data Ownership", 3], ["Scalability", 2], ["Intellectual Property", 4]],
    moves: ["Document the process that breaks first when busy", "Start a monthly quality review with leads", "Move key data out of personal inboxes"] },
  rr: { title: "Your 12 C’s Score", of: 72, score: 38, more: "+ 6 more C’s",
    rows: [["Consumption", 4], ["Collateral", 2], ["Cost of Switching", 3], ["Choice", 3], ["Control of Payments", 5], ["Customization", 2]],
    moves: ["Map your top 20 clients’ actual usage", "Add one touchpoint between billing cycles", "Integrate with a system clients use daily"] },
};

const tone = (s) => (s <= 2 ? RED : s === 3 ? { ink: "#9A6A00", fill: "#FBBF24" } : s === 4 ? T.gold : s === 5 ? T.cyan : T.green);

export function ReportBuild({ data }) {
  const ref = useRef(null);
  /* 0 blank · 1 score + gauge · 2 rows fill · 3 two lowest light up · 4 moves arrive · 5 hold · 6 fade */
  const step = useSequence(ref, [500, 1700, 1900, 1400, 1600, 5200, 700]);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (step === 0) { setN(0); return; }
    if (step !== 1) { setN(data.score); return; }
    let raf, t0 = performance.now();
    const tick = (t) => { const p = Math.min(1, (t - t0) / 1300); setN(Math.round(data.score * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [step]);
  const low = [...data.rows].map((r, i) => [r[1], i]).sort((a, b) => a[0] - b[0]).slice(0, 2).map(x => x[1]);
  const pct = (data.score / data.of) * 100;
  return (
    <div ref={ref} className={`lv-report s${step}`} aria-label={`Sample ${data.title} report assembling itself`} role="img">
      <div className="lv-rhead"><span>KRICZKY <b>VIRTUS</b></span><span>Sample report</span></div>
      <div className="lv-rtitle">{data.title}</div>
      <div className="lv-score">
        <div>
          <div className="lv-lbl">Your score</div>
          <div className="lv-num">{n}<small> / {data.of}</small></div>
        </div>
        {data.zone && <span className="lv-zone">{data.zone}</span>}
      </div>
      <div className="lv-gauge"><i style={{ width: step >= 1 && step < 6 ? `${pct}%` : 0 }} /><b style={{ left: step >= 1 && step < 6 ? `${pct}%` : 0 }} /></div>
      <div className="lv-lbl" style={{ margin: "16px 0 8px" }}>Each area, scored 1 to 6</div>
      {data.rows.map(([name, s], i) => {
        const tn = tone(s), isLow = low.includes(i);
        return (
          <div key={name} className={`lv-row${step >= 3 && step < 6 && isLow ? " low" : ""}`} style={{ transitionDelay: `${i * 90}ms` }}>
            <span className="lv-rname">{name}</span>
            <span className="lv-bar"><i style={{ width: step >= 2 && step < 6 ? `${(s / 6) * 100}%` : 0, background: tn.fill, transitionDelay: `${i * 160}ms` }} /></span>
            <span className="lv-rs" style={{ color: tn.ink, opacity: step >= 2 && step < 6 ? 1 : 0, transitionDelay: `${i * 160 + 300}ms` }}>{s}</span>
            {isLow && <span className="lv-tag">Lowest</span>}
          </div>
        );
      })}
      <div className="lv-more">{data.more}</div>
      <div className="lv-lbl" style={{ margin: "14px 0 8px" }}>Your first three moves</div>
      <div className="lv-moves">
        {data.moves.map((m, i) => (
          <div key={m} className="lv-move" style={{ transitionDelay: `${i * 220}ms` }}><span>{String(i + 1).padStart(2, "0")}</span>{m}</div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────── SystemsAnim: the building ─────────────── */

export function SystemsAnim() {
  const ref = useRef(null);
  /* 0 blank · 1 foundation · 2 columns · 3 lintel + roof · 4 the weak column cracks · 5 hold · 6 fade */
  const step = useSequence(ref, [500, 1300, 1500, 1100, 1300, 4600, 700]);
  const on = (k) => step >= k && step < 6;
  const cols = [["01", "SOP Coverage"], ["02", "Process Consistency"], ["03", "Technology"], ["04", "Data Ownership"], ["05", "Scalability"]];
  const steps = [["07", "Financial Systems & Reporting", 206, 358], ["08", "Vendor & Supply Chain", 224, 386], ["09", "Compliance, Legal & Risk", 242, 414]];
  return (
    <svg ref={ref} viewBox="0 0 640 450" className="lv-svg" role="img" aria-label="The ten parts of your systems, built up from the foundation, with the weakest column cracking">
      <defs>
        <linearGradient id="lvpor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFEFB" /><stop offset="1" stopColor="#F1EADC" /></linearGradient>
        <filter id="lvds" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#0A0E14" floodOpacity=".14" /></filter>
      </defs>
      {/* foundation */}
      {steps.map(([n, t, w, y], i) => (
        <g key={n} className="lv-piece" style={{ opacity: on(1) ? 1 : 0, transform: on(1) ? "none" : "translateY(18px)", transitionDelay: `${(2 - i) * 180}ms` }}>
          <rect x={320 - w} y={y - 24} width={w * 2} height="26" rx="4" fill="url(#lvpor)" stroke="#D9D0BE" filter="url(#lvds)" />
          <text x="320" y={y - 7} textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="12" fill={C.ink1}><tspan fill={T.gold.ink} fontFamily={SERIF} fontSize="13">{n}</tspan>  {t}</text>
        </g>
      ))}
      {/* columns */}
      {cols.map(([n, t], i) => {
        const x = 152 + i * 84, weak = n === "05";
        return (
          <g key={n} className="lv-col" style={{ transform: on(2) ? "scaleY(1)" : "scaleY(0)", transformOrigin: `${x}px 330px`, transitionDelay: `${i * 140}ms` }}>
            <rect x={x - 20} y="152" width="40" height="178" rx="3" fill="url(#lvpor)" stroke={weak && on(4) ? RED.ink : "#D9D0BE"} strokeWidth={weak && on(4) ? 1.6 : 1} filter="url(#lvds)" />
            <text x={x} y="172" textAnchor="middle" fontFamily={SERIF} fontWeight="700" fontSize="13" fill={T.gold.ink}>{n}</text>
            <text transform={`translate(${x + 4} 316) rotate(-90)`} fontFamily={FONT} fontWeight="700" fontSize="11" fill={C.ink1}>{t}</text>
          </g>
        );
      })}
      {/* lintel + roof */}
      <g className="lv-piece" style={{ opacity: on(3) ? 1 : 0, transform: on(3) ? "none" : "translateY(-22px)" }}>
        <rect x="104" y="122" width="432" height="28" rx="4" fill="url(#lvpor)" stroke="#D9D0BE" filter="url(#lvds)" />
        <text x="320" y="141" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="12" fill={C.ink1}><tspan fill={T.gold.ink} fontFamily={SERIF} fontSize="13">06</tspan>  Intellectual Property &amp; Proprietary Assets</text>
        <path d="M92 118 L320 40 L548 118 Z" fill="url(#lvpor)" stroke="#D9D0BE" filter="url(#lvds)" />
        <text x="320" y="96" textAnchor="middle" fontFamily={SERIF} fontWeight="700" fontSize="14" fill={T.gold.ink}>10</text>
        <text x="320" y="111" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="11.5" fill={C.ink1}>Continuous Improvement</text>
      </g>
      {/* the crack */}
      <path d="M488 160 L478 196 L494 220 L480 258 L492 290 L484 326" fill="none" stroke={RED.ink} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"
        className="lv-crack" style={{ strokeDashoffset: on(4) ? 0 : 200 }} />
      <g className="lv-piece" style={{ opacity: on(4) ? 1 : 0 }}>
        <rect x="520" y="196" width="112" height="44" rx="10" fill="#fff" stroke={`${RED.fill}aa`} />
        <text x="576" y="214" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="9.5" letterSpacing="1.2" fill={RED.ink}>WEAKEST COLUMN</text>
        <text x="576" y="230" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="11.5" fill={C.ink1}>Scalability</text>
      </g>
      <text x="320" y="446" textAnchor="middle" fontFamily={FONT} fontSize="12" fill={C.ink3}>When one part is missing, you become the part.</text>
    </svg>
  );
}

/* ─────────────── FlywheelAnim ─────────────── */

export function FlywheelAnim({ still = false }) {
  const ref = useRef(null), dot = useRef(null), dot2 = useRef(null), keep = useRef(null), pills = useRef([]);
  const inView = useInView(ref);
  const stages = [["10", "Win", "Market position & demand", -90], ["09", "Onboard", "Onboarding & experience", -18], ["05 06", "Keep", "Lifetime value · churn", 54],
                  ["08", "Grow", "Upsell & cross-sell", 126], ["07", "Refer", "Satisfaction & advocacy", 198]];
  const R = 150, cx = 320, cy = 215;
  const place = (ang) => { const r = (ang * Math.PI) / 180; return `translate(${(cx + (R + 8) * Math.cos(r)).toFixed(1)} ${(cy + (R + 8) * Math.sin(r)).toFixed(1)})`; };
  /* The five stage pills turn around the hub at 1/5 of a revolution a second. The two dots lap
     them, and drag (with the Keep pill glowing red) whenever they pass the Keep stage. */
  useEffect(() => {
    if (still || !inView || reduced()) return;
    let raf, rot = 0, a = -90, last = 0;
    const frame = (t) => {
      const dt = Math.min(48, t - (last || t)); last = t;
      rot += (dt / 1000) * 72;
      const rel = (((a - rot) % 360) + 360) % 360, d = Math.abs(((rel - 54 + 540) % 360) - 180);
      const slow = Math.max(0.18, Math.min(1, d / 50));
      a += (dt / 1000) * (72 + 80 * slow);
      [dot.current, dot2.current].forEach((el, k) => {
        if (!el) return; const r = ((a + k * 180) * Math.PI) / 180;
        el.setAttribute("cx", (cx + R * Math.cos(r)).toFixed(1)); el.setAttribute("cy", (cy + R * Math.sin(r)).toFixed(1));
      });
      pills.current.forEach((el, i) => { if (el) el.setAttribute("transform", place(stages[i][3] + rot)); });
      if (keep.current) keep.current.style.opacity = (1 - slow) * 1.2 > 1 ? 1 : ((1 - slow) * 1.2).toFixed(2);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [inView, still]);
  return (
    <svg ref={ref} viewBox="0 0 640 440" className="lv-svg" role="img" aria-label="The customer flywheel turning, slowing at the stage where customers are lost">
      <defs>
        <linearGradient id="lvpor2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFEFB" /><stop offset="1" stopColor="#F3ECDF" /></linearGradient>
        <radialGradient id="lvhub"><stop offset="0" stopColor="#FFFDF7" /><stop offset="1" stopColor="#F1E7D2" /></radialGradient>
        <filter id="lvds2" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#0A0E14" floodOpacity=".13" /></filter>
      </defs>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={`${T.gold.fill}44`} strokeWidth="16" />
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={T.gold.ink} strokeOpacity=".45" strokeWidth="1.4" strokeDasharray="3 7" className={still ? undefined : "lv-spin"} />
      <circle ref={dot} r="7" fill={T.gold.fill} stroke="#fff" strokeWidth="2" cx={cx} cy={cy - R} />
      <circle ref={dot2} r="7" fill={T.gold.fill} stroke="#fff" strokeWidth="2" cx={cx} cy={cy + R} />
      <circle cx={cx} cy={cy} r="96" fill="url(#lvhub)" stroke={`${T.gold.fill}88`} filter="url(#lvds2)" />
      <text x={cx} y={cy - 46} textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="10.5" letterSpacing="2" fill={T.gold.ink}>THE HUB</text>
      {["Spread out", "Held by the team", "Recurring", "Contracted"].map((t, i) => (
        <text key={t} x={cx} y={cy - 18 + i * 22} textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="13" fill={C.ink1}>{t}</text>
      ))}
      {stages.map(([n, t, d, ang], i) => {
        const isKeep = t === "Keep";
        return (
          <g key={t} ref={el => (pills.current[i] = el)} transform={place(ang)}>
            <rect x="-86" y="-26" width="172" height="52" rx="12" fill="url(#lvpor2)" stroke="#E2D9C6" filter="url(#lvds2)" />
            {isKeep && <rect ref={keep} x="-86" y="-26" width="172" height="52" rx="12" fill={`${RED.fill}22`} stroke={RED.fill} strokeWidth="1.6" style={{ opacity: 0 }} />}
            <text x="-72" y="-3" fontFamily={SERIF} fontWeight="700" fontSize="13" fill={T.gold.ink}>{n}</text>
            <text x={n.length > 2 ? -30 : -46} y="-1" fontFamily={SERIF} fontWeight="700" fontSize="21" fill={C.ink1}>{t}</text>
            <text x="-72" y="16" fontFamily={FONT} fontSize="11" fill={C.ink2}>{d}</text>
          </g>
        );
      })}
      <text x={cx} y="434" textAnchor="middle" fontFamily={FONT} fontSize="12" fill={C.ink3}>Where the wheel drags is where revenue leaks.</text>
    </svg>
  );
}

/* ─────────────── BenchAnim: hub and spoke → a bench ─────────────── */

export function BenchAnim({ still = false }) {
  const ref = useRef(null);
  /* hub holds 2.5s, then reaches the bench fast (2 Dec 2026). 0 hub and spoke · 1 re-forming · 2 the bench · 3 back */
  const step = useSequence(ref, [2500, 700, 3600, 900], still);
  const bench = step === 1 || step === 2;
  const hub = { x: 320, y: 220 }, top = { x: 320, y: 88 };
  const ring = Array.from({ length: 9 }, (_, i) => { const a = (i * 2 * Math.PI) / 9 - Math.PI / 2; return { x: hub.x + 168 * Math.cos(a), y: hub.y + 140 * Math.sin(a) }; });
  const leads = [{ x: 170, y: 220, t: "Operations" }, { x: 320, y: 220, t: "Sales" }, { x: 470, y: 220, t: "Marketing" }];
  const benchPos = [leads[0], leads[1], leads[2], ...leads.flatMap(l => [-30, 30].map(dx => ({ x: l.x + dx, y: 340 })))];
  const You = bench ? top : hub;
  const move = { transitionDuration: bench ? ".42s" : "1s" };
  return (
    <svg ref={ref} viewBox="0 0 640 430" className="lv-svg" role="img" aria-label="Today every decision runs through you; with a bench, leaders own their areas">
      <defs><filter id="lvds3" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#0A0E14" floodOpacity=".15" /></filter>
        <linearGradient id="lvpor3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFEFB" /><stop offset="1" stopColor="#F1EADC" /></linearGradient></defs>
      <text x="320" y="30" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="22" letterSpacing="2" fill={bench ? T.green.ink : T.gold.ink} className="lv-fadetxt">
        {bench ? "A BENCH: LEADERS OWN THEIR AREAS" : "TODAY: YOU JUGGLE EVERY DEPARTMENT"}</text>
      {/* lines */}
      {ring.map((p, i) => {
        const b = benchPos[i], from = bench ? (i < 3 ? top : leads[Math.floor((i - 3) / 2)]) : hub, to = bench ? b : p;
        return <path key={i} style={{ ...move, d: `path("M${from.x.toFixed(1)} ${from.y.toFixed(1)} L${to.x.toFixed(1)} ${to.y.toFixed(1)}")` }} fill="none"
          stroke={bench ? `${T.green.fill}` : "#C9BFAC"} strokeOpacity={bench ? 0.7 : 1} strokeWidth="1.3" className="lv-line" />;
      })}
      {/* people */}
      {ring.map((p, i) => {
        const b = benchPos[i], pos = bench ? b : p, lead = bench && i < 3, r = lead ? 19 : 15;
        return (
          <g key={i} className="lv-person" style={{ ...move, transform: `translate(${pos.x}px, ${pos.y}px)` }}>
            <circle r={r} fill="url(#lvpor3)" stroke={lead ? `${T.green.fill}` : "#D9D0BE"} filter="url(#lvds3)" />
            <circle cy={-r * 0.2} r={r * 0.27} fill="none" stroke={lead ? T.green.ink : T.gold.ink} strokeWidth="1.6" />
            <path d={`M${-r * 0.46} ${r * 0.5} Q0 ${r * 0.02} ${r * 0.46} ${r * 0.5}`} fill="none" stroke={lead ? T.green.ink : T.gold.ink} strokeWidth="1.6" strokeLinecap="round" />
            {lead && <text y={-r - 8} textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="24" fill={C.ink1}>{leads[i].t}</text>}
          </g>
        );
      })}
      <g className="lv-person" style={{ ...move, transform: `translate(${You.x}px, ${You.y}px)` }}>
        <circle r="42" fill="url(#lvpor3)" stroke={T.gold.fill} strokeWidth="1.4" filter="url(#lvds3)" />
        <text y="11" textAnchor="middle" fontFamily={SERIF} fontWeight="700" fontSize="34" fill={T.gold.ink}>You</text>
      </g>
      <text x="320" y="420" textAnchor="middle" fontFamily={FONT} fontSize="25" fill={C.ink3} className="lv-fadetxt">
        {bench ? "Leaders own their areas. You run the business." : "Every decision runs through you."}</text>
    </svg>
  );
}

/* ─────────────── RadarAnim: the 12 C's ─────────────── */

export function RadarAnim() {
  const ref = useRef(null), poly = useRef(null), dots = useRef([]);
  const inView = useInView(ref);
  const names = ["Consumption", "Collateral", "Cost of Switching", "Choice", "Control of Payments", "Customization", "Compounding Value", "Coordination", "Cadence", "Cause", "Community", "Contracts"];
  /* Five sample owners. The shape morphs quickly from one to the next and loops,
     marking each one's lowest C's in red. */
  const SETS = [
    [4, 2, 3, 3, 5, 2, 4, 3, 5, 3, 4, 3],
    [5, 4, 2, 4, 3, 4, 2, 5, 4, 3, 5, 4],
    [3, 5, 4, 2, 4, 5, 3, 4, 2, 5, 3, 5],
    [2, 3, 5, 5, 4, 3, 5, 2, 3, 4, 4, 2],
    [5, 3, 4, 4, 2, 4, 4, 3, 5, 2, 5, 3],
  ];
  const cx = 320, cy = 215, R = 150;
  const pt = (i, v) => { const a = (i * 2 * Math.PI) / 12 - Math.PI / 2; return [cx + (R * v / 6) * Math.cos(a), cy + (R * v / 6) * Math.sin(a)]; };
  const [view, setView] = useState({ k: 0, marked: !!reduced() });
  const paint = (vals) => {
    poly.current?.setAttribute("points", vals.map((s, i) => pt(i, s).map(v => v.toFixed(1)).join(",")).join(" "));
    vals.forEach((s, i) => { const el = dots.current[i]; if (!el) return; const [x, y] = pt(i, s); el.setAttribute("cx", x.toFixed(1)); el.setAttribute("cy", y.toFixed(1)); });
  };
  useEffect(() => {
    if (!inView || reduced()) return;
    let raf, timer, from = SETS[0].map(() => 0), k = 0, alive = true;
    const morph = (to, ms, done) => {
      const t0 = performance.now(), start = from.slice();
      const step = (t) => {
        const p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3);
        from = start.map((v, i) => v + (to[i] - v) * e); paint(from);
        if (p < 1) raf = requestAnimationFrame(step); else done();
      };
      raf = requestAnimationFrame(step);
    };
    const show = () => {
      if (!alive) return;
      setView({ k, marked: false });
      morph(SETS[k], k === 0 && from.every(v => v === 0) ? 1100 : 650, () => {
        setView({ k, marked: true });
        timer = setTimeout(() => { k = (k + 1) % SETS.length; show(); }, 1300);
      });
    };
    show();
    return () => { alive = false; cancelAnimationFrame(raf); clearTimeout(timer); };
  }, [inView]);
  const scores = SETS[view.k], low = Math.min(...scores);
  const full = scores.map((s, i) => pt(i, s).map(v => v.toFixed(1)).join(",")).join(" ");
  return (
    <svg ref={ref} viewBox="0 0 640 440" className="lv-svg" role="img" aria-label="Sample shapes across the 12 C's of recurring revenue, each with its lowest C's marked">
      {[1, 2, 3, 4, 5, 6].map(v => <polygon key={v} points={Array.from({ length: 12 }, (_, i) => pt(i, v).join(",")).join(" ")} fill="none" stroke="#D9D0BE" strokeWidth={v === 6 ? 1.2 : 0.8} />)}
      {names.map((_, i) => { const [x, y] = pt(i, 6); return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#E2DACB" strokeWidth=".8" />; })}
      <polygon ref={poly} points={reduced() ? full : scores.map(() => `${cx},${cy}`).join(" ")} fill={`${T.gold.fill}3a`} stroke={T.gold.ink} strokeWidth="2" strokeLinejoin="round" />
      {scores.map((s, i) => { const isLow = view.marked && s === low; const [x, y] = reduced() ? pt(i, s) : [cx, cy]; return (
        <circle key={i} ref={el => (dots.current[i] = el)} cx={x} cy={y} r={isLow ? 7 : 4} fill={isLow ? RED.fill : T.gold.ink} stroke="#fff" strokeWidth="1.5"
          style={{ transition: "r .3s ease, fill .3s ease" }} /> ); })}
      {names.map((n, i) => {
        const [x, y] = pt(i, 7.15), isLow = view.marked && scores[i] === low;
        return <text key={n} x={x} y={y + 4} textAnchor={x > cx + 10 ? "start" : x < cx - 10 ? "end" : "middle"} fontFamily={FONT} fontWeight="700" fontSize="11.5"
          fill={isLow ? RED.ink : C.ink1} style={{ transition: "fill .3s ease" }}><tspan fill={isLow ? RED.ink : T.gold.ink} fontFamily={SERIF} fontSize="12.5">{String(i + 1).padStart(2, "0")} </tspan>{n}</text>;
      })}
      <text x={cx} y="434" textAnchor="middle" fontFamily={FONT} fontSize="12" fill={C.ink3}>{view.marked ? "Your lowest C’s are where repeat revenue leaks." : "Each C scored 1 to 6, drawn as one shape."}</text>
    </svg>
  );
}

export const LV_CSS = `
  .lv-svg { display: block; width: 100%; height: auto; overflow: visible; }
  .lv-piece { transition: opacity .6s ease, transform .7s cubic-bezier(.2,.7,.2,1); }
  .lv-col { transition: transform .8s cubic-bezier(.2,.7,.2,1); }
  .lv-crack { stroke-dasharray: 200; transition: stroke-dashoffset 1.1s ease; }
  .lv-person { transition: transform 1s cubic-bezier(.45,0,.2,1); }
  .lv-line { transition: d 1s cubic-bezier(.45,0,.2,1), stroke .6s ease; }
  @keyframes lv-spin { to { stroke-dashoffset: -200; } }
  .lv-spin { animation: lv-spin 9s linear infinite; }

  .lv-report { position: relative; background: #FBF9F4; border: 1px solid #E2DACB; border-radius: 10px; padding: clamp(20px,2vw,30px) clamp(20px,2.2vw,34px);
    box-shadow: 0 1px 2px rgba(10,14,20,.06), 0 24px 54px rgba(10,14,20,.16), 0 0 34px ${T.gold.fill}22; font-family: ${FONT}; color: ${C.ink1}; transition: opacity .6s ease; }
  .lv-report.s6 { opacity: .35; }
  .lv-rhead { display: flex; justify-content: space-between; font-size: 10px; font-weight: 700; letter-spacing: .18em; color: ${C.ink3}; text-transform: uppercase; }
  .lv-rhead b { color: ${T.gold.ink}; }
  .lv-rtitle { font-family: ${SERIF}; font-weight: 700; font-size: clamp(26px,2vw,34px); margin: 12px 0 14px; }
  .lv-lbl { font-size: 10px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; color: ${C.ink3}; }
  .lv-score { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; }
  .lv-num { font-family: 'Playfair Display', serif; font-weight: 700; font-size: clamp(40px,3.2vw,56px); line-height: 1; color: ${T.gold.ink}; }
  .lv-num small { font-size: .38em; color: ${C.ink3}; }
  .lv-zone { font-size: 12px; font-weight: 700; padding: 7px 12px; border-radius: 999px; background: #0A0E14; color: ${T.gold.fill}; opacity: 0; transform: translateY(6px); transition: opacity .5s ease .9s, transform .5s ease .9s; }
  .lv-report.s1 .lv-zone, .lv-report.s2 .lv-zone, .lv-report.s3 .lv-zone, .lv-report.s4 .lv-zone, .lv-report.s5 .lv-zone { opacity: 1; transform: none; }
  .lv-gauge { position: relative; height: 10px; border-radius: 999px; margin-top: 14px; background: linear-gradient(90deg, #F8717133, #FBBF2433 35%, #C8A24E33 55%, #22D3EE33 75%, #34D39933); }
  .lv-gauge i { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 999px; background: linear-gradient(90deg, #F87171, #FBBF24 35%, #C8A24E 55%, #22D3EE 75%, #34D399); transition: width 1.4s cubic-bezier(.2,.7,.2,1); }
  .lv-gauge b { position: absolute; top: 50%; width: 18px; height: 18px; margin: -9px 0 0 -9px; border-radius: 50%; background: #fff; border: 3px solid ${T.gold.ink}; box-shadow: 0 2px 6px rgba(10,14,20,.25); transition: left 1.4s cubic-bezier(.2,.7,.2,1); }
  .lv-row { position: relative; display: grid; grid-template-columns: minmax(0,1fr) 38% 18px; align-items: center; gap: 12px; padding: 7px 10px; margin: 0 -10px; border-radius: 8px; transition: background .4s ease, box-shadow .4s ease; }
  .lv-rname { font-size: clamp(12.5px,.85vw,14px); font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .lv-bar { height: 8px; border-radius: 999px; background: #ECE5D8; overflow: hidden; }
  .lv-bar i { display: block; height: 100%; border-radius: 999px; transition: width .9s cubic-bezier(.2,.7,.2,1); }
  .lv-rs { font-family: 'Playfair Display', serif; font-weight: 700; font-size: 15px; text-align: right; transition: opacity .4s ease; }
  .lv-tag { position: absolute; right: calc(38% + 36px); top: 50%; transform: translateY(-50%); font-size: 9.5px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;
    color: #B4403F; background: #fff; border: 1px solid #F8717188; padding: 3px 7px; border-radius: 999px; opacity: 0; transition: opacity .4s ease; }
  .lv-row.low { background: #F871711a; box-shadow: inset 0 0 0 1px #F8717166; }
  .lv-row.low .lv-tag { opacity: 1; }
  .lv-more { font-size: 11.5px; color: ${C.ink3}; margin-top: 4px; }
  .lv-moves { display: grid; gap: 8px; }
  .lv-move { display: flex; gap: 10px; align-items: center; padding: 10px 12px; border-radius: 10px; background: #fff; border: 1px solid ${T.gold.fill}66; font-size: clamp(12.5px,.85vw,14px); font-weight: 600;
    opacity: 0; transform: translateX(26px); transition: opacity .5s ease, transform .6s cubic-bezier(.2,.7,.2,1); }
  .lv-move span { font-family: 'Playfair Display', serif; color: ${T.gold.ink}; font-size: 14px; }
  .lv-report.s4 .lv-move, .lv-report.s5 .lv-move { opacity: 1; transform: none; }
  @media (prefers-reduced-motion: reduce) { .lv-spin { animation: none; } .lv-report * { transition: none !important; } }
`;
