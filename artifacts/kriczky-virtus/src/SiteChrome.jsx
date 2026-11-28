import { useEffect, useRef } from "react";
import PageTexture from "./PageTexture.jsx";
import { C, T, DARK, CREAM_CSS, FONTS, ContactFooter } from "./CreamKit.jsx";

/* ═══════════════════════════════════════════════════════════════════
   SITE CHROME - what every v2 site page shares (homepage, /tools, ...):
   the cream ground with its engraving, the cursor lamp and gold sheen,
   the sticky header and the footer with both firms' disclosure.

   Funnel pages (workshop, scorecard, booking) keep their own single-logo
   header on purpose: a landing page has one way forward. Site pages get
   the full menu.

   <SitePage> wraps a page:  <SitePage css={extraCss}> ...sections... </SitePage>
   ═══════════════════════════════════════════════════════════════════ */

export const wrap = { maxWidth: 1180, margin: "0 auto", padding: "0 24px" };

/* The gold lattice the cursor lamp polishes up - same cut as /workshop-rh. */
const guilloche = (stroke, op, w) => {
  const ring = (cx, cy) => [28, 19, 10].map(r => `<circle cx='${cx}' cy='${cy}' r='${r}'/>`).join("");
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'><g fill='none' stroke='${stroke}' stroke-opacity='${op}' stroke-width='${w}'>${ring(0,0)}${ring(56,0)}${ring(0,56)}${ring(56,56)}${ring(28,28)}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};
const TEX_GOLD = guilloche("#B08A3A", 0.5, 0.9);

export const NAV = [
  ["The Workshop", "/workshop-rh"],
  ["The Roadmap", "/home-v2#roadmap"],
  ["How We Work", "/home-v2#office"],
  ["Free Tools", "/tools-v2"],
  ["About", "/home-v2#about"],
];
/* When v2 replaces the live pages, change "/home-v2" to "/" and "/tools-v2" to "/tools" here. */

export function SiteNav({ current }) {
  return (
    <header className="sc-nav">
      <div className="sc-bar" style={{ ...wrap, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18, height: 72 }}>
        <a href="/home-v2" style={{ display: "flex", alignItems: "center", gap: 11, textDecoration: "none" }}>
          <span className="tile" style={{ width: 38, height: 38, borderRadius: 10 }}>
            <img src="/icons/roadmap-system/shield.png" alt="" width="26" height="26" draggable="false" style={{ display: "block" }} /></span>
          <span className="sc-word" style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, fontSize: 18, color: C.ink1, letterSpacing: ".14em", whiteSpace: "nowrap" }}>
            KRICZKY <span style={{ color: "#9A7A34" }}>VIRTUS</span></span>
        </a>
        <nav className="sc-links">
          {NAV.map(([l, h]) => <a key={l} href={h} className={current === l ? "on" : undefined} aria-current={current === l ? "page" : undefined}>{l}</a>)}
        </nav>
        <a href="/workshop-rh" className="cta sc-navcta" style={{ display: "inline-flex", alignItems: "center", padding: "11px 20px", borderRadius: 999, background: DARK,
          color: T.gold.fill, fontWeight: 700, fontSize: 14, textDecoration: "none", whiteSpace: "nowrap" }}>Reserve a seat</a>
      </div>
    </header>
  );
}

export const DISCLOSURE = "Business advisory services are provided by Kriczky Virtus, LLC. Investment advisory services are provided by Kriczky Wealth Management LLC, an Investment Advisor in the state of Pennsylvania and Virginia. Professionals are registered with Kriczky Wealth Management LLC. Edward Kriczky owns both firms, which is a conflict of interest disclosed in Form ADV. You are never required to engage either firm to work with the other, and you may use any business consultant or investment advisor you choose. Form ADV is provided before any investment advisory agreement is signed. Client examples describe individual engagements; individual results vary and are not representative of all clients. No outcome is projected or guaranteed. Nothing on this page is individualized financial, tax, legal, or accounting advice.";

export function SiteFooter() {
  return (
    <footer style={{ ...wrap, paddingBottom: 56 }}>
      <div style={{ height: 1, background: `linear-gradient(90deg, transparent, ${C.rule}, transparent)`, marginBottom: 28 }} />
      <nav className="sc-foot" style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "10px 26px", marginBottom: 22 }}>
        <a href="/workshop-rh">The Workshop</a>
        <a href="/reinvest-harvest">Free Scorecard</a>
        <a href="/tools-v2">Free Tools</a>
        <a href="/cohort">The Virtus Collective</a>
        <a href="/disclosures">Disclosures</a>
      </nav>
      <p style={{ fontSize: 11.5, lineHeight: 1.65, color: C.ink4, textAlign: "center", maxWidth: 860, margin: "0 auto 28px" }}>{DISCLOSURE}</p>
      <ContactFooter />
      <p style={{ fontSize: 11.5, color: C.ink4, textAlign: "center", margin: "18px 0 0" }}>&copy; {new Date().getFullYear()} Kriczky Virtus, LLC. Building Businesses Worth Owning.</p>
    </footer>
  );
}

/* The page ground: cream, engraving, a soft glow behind the top, and on
   desktop the travelling lamp. Written to the DOM in a rAF loop, never
   setState per pixel; off for touch and for reduced motion. */
export function SitePage({ children, css = "", glowTone = T.gold }) {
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

  return (
    <div style={{ background: C.page, minHeight: "100vh", fontFamily: "'DM Sans',sans-serif", color: C.ink1, position: "relative", isolation: "isolate", overflowX: "hidden" }}>
      <link href={FONTS} rel="stylesheet" />
      <style>{CREAM_CSS + SITE_CSS + css}</style>
      <PageTexture />
      <div aria-hidden="true" style={{ position: "absolute", top: -80, left: "50%", transform: "translateX(-50%)", width: "min(1200px,150vw)", height: 640,
        background: `radial-gradient(ellipse at center, ${glowTone.fill}1f 0%, transparent 66%)`, pointerEvents: "none", zIndex: -1 }} />
      <div ref={lampRef} aria-hidden="true" style={{ position: "fixed", top: 0, left: 0, width: 680, height: 680, borderRadius: "50%",
        background: `radial-gradient(circle, ${T.gold.fill}38 0%, ${T.gold.fill}16 30%, transparent 64%)`,
        pointerEvents: "none", zIndex: -1, willChange: "transform", display: "none" }} />
      <div ref={sheenRef} aria-hidden="true" className="sc-sheen" style={{ position: "fixed", inset: 0, backgroundImage: TEX_GOLD, pointerEvents: "none", zIndex: -1, display: "none" }} />
      {children}
    </div>
  );
}

const SITE_CSS = `
  .sc-sheen { --lx: 50vw; --ly: 30vh;
    -webkit-mask-image: radial-gradient(circle 250px at var(--lx) var(--ly), #000 0%, rgba(0,0,0,.55) 40%, transparent 100%);
            mask-image: radial-gradient(circle 250px at var(--lx) var(--ly), #000 0%, rgba(0,0,0,.55) 40%, transparent 100%); }
  .sc-nav { position: sticky; top: 0; z-index: 20; background: rgba(242,238,230,.86); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
    border-bottom: 1px solid rgba(220,212,197,.7); }
  .sc-links { display: flex; gap: 26px; }
  .sc-links a, .sc-foot a { font-size: 14.5px; font-weight: 600; color: ${C.ink2}; text-decoration: none; transition: color .2s ease; }
  .sc-links a:hover, .sc-foot a:hover, .sc-links a.on { color: ${T.gold.ink}; }
  .sc-links a.on { text-decoration: underline; text-decoration-color: ${T.gold.fill}; text-underline-offset: 6px; text-decoration-thickness: 2px; }
  .sc-navcta { padding: 11px 20px !important; font-size: 14px !important; }
  @media (max-width: 1040px) { .sc-links { display: none; } }
  @media (max-width: 440px) {
    .sc-bar { padding: 0 14px !important; gap: 10px !important; height: 64px !important; }
    .sc-word { font-size: 15px !important; letter-spacing: .1em !important; }
    .sc-navcta { padding: 9px 14px !important; font-size: 13px !important; }
  }
`;
