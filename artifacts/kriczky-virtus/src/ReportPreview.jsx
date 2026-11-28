import { useEffect, useRef, useState } from "react";
import { C, T } from "./CreamKit.jsx";

/* ═══════════════════════════════════════════════════════════════════
   REPORT PREVIEW - a window onto the inside of a report.
   Each page eases slowly downward (as if someone were reading it), then
   fades to the next, with the page's name in a chip. It plays only while
   it's on screen, holds while the pointer rests on it, and stands still
   under prefers-reduced-motion (the dots still flip pages).

   pages: [{ src, t }]   aspect: CSS aspect-ratio of the window
   ═══════════════════════════════════════════════════════════════════ */

const DWELL = 4400;   /* ms per page: matches the pan in REPORT_PREVIEW_CSS */

export default function ReportPreview({ pages, aspect = "4 / 3", tone = T.gold, label = "Inside the report" }) {
  const box = useRef(null);
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState(false);
  const [held, setHeld] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => { setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  useEffect(() => {
    const el = box.current; if (!el || typeof IntersectionObserver === "undefined") { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    io.observe(el); return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!seen || held || still || pages.length < 2) return;
    const id = setTimeout(() => setAt(i => (i + 1) % pages.length), DWELL);
    return () => clearTimeout(id);
  }, [at, seen, held, still, pages.length]);

  return (
    <div ref={box} className={`rp${seen && !held && !still ? " play" : ""}`} style={{ aspectRatio: aspect }}
      onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} aria-label={`${label}: ${pages[at].t}`} role="img">
      {pages.map((p, i) => (
        <img key={p.src} src={p.src} alt="" width="680" height="880" loading="lazy" draggable="false"
          className={`rp-page${i === at ? " on" : ""}`} />
      ))}
      <div className="rp-shade" aria-hidden="true" />
      <div className="rp-foot" aria-hidden="true">
        <span className="rp-chip" style={{ color: tone.ink }}>
          <span className="rp-gem" style={{ background: `radial-gradient(circle at 35% 30%, #fff 0%, ${tone.fill} 45%, ${tone.ink} 100%)` }} />
          {pages[at].t}
        </span>
      </div>
      {pages.length > 1 && (
        <div className="rp-dots">
          {pages.map((p, i) => (
            <button key={p.src} type="button" aria-label={`Show ${p.t}`} onClick={(e) => { e.preventDefault(); e.stopPropagation(); setAt(i); }}
              className={i === at ? "on" : undefined} />
          ))}
        </div>
      )}
    </div>
  );
}

export const REPORT_PREVIEW_CSS = `
  .rp { position: relative; overflow: hidden; border-radius: 12px; background: #EFE9DE;
    box-shadow: inset 0 0 0 1px ${C.ruleLight}; isolation: isolate; }
  /* the page sits a little larger than the window, so text reads and the margins fall away */
  .rp-page { position: absolute; left: -9%; top: -3%; width: 118%; height: auto; opacity: 0; transition: opacity .7s ease;
    transform: translateY(0); will-change: transform, opacity; user-select: none; }
  .rp-page.on { opacity: 1; }
  .rp.play .rp-page.on { animation: rp-pan ${DWELL + 600}ms cubic-bezier(.45,.05,.4,1) both; }
  @keyframes rp-pan { from { transform: translateY(0); } to { transform: translateY(-24%); } }
  .rp-shade { position: absolute; left: 0; right: 0; bottom: 0; height: 38%; pointer-events: none;
    background: linear-gradient(180deg, rgba(242,238,230,0) 0%, rgba(242,238,230,.55) 55%, rgba(242,238,230,.92) 100%); }
  .rp-foot { position: absolute; left: 12px; right: 74px; bottom: 12px; display: flex; }
  .rp-chip { display: inline-flex; align-items: center; gap: 7px; max-width: 100%; padding: 6px 11px 6px 9px; border-radius: 999px;
    font-size: 12px; font-weight: 700; letter-spacing: .01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    background: linear-gradient(180deg,#FFFEFB 0%,#F5EFE3 100%); border: 1px solid #E6DFD1;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.95), 0 4px 12px rgba(10,14,20,.1); }
  .rp-gem { width: 7px; height: 7px; border-radius: 50%; flex: 0 0 auto; }
  .rp-dots { position: absolute; right: 8px; bottom: 12px; display: flex; gap: 0; }
  .rp-dots button { width: 18px; height: 22px; border: none; padding: 0; cursor: pointer; background: transparent; position: relative; }
  .rp-dots button::after { content: ""; position: absolute; left: 6px; top: 8px; width: 6px; height: 6px; border-radius: 50%; background: #CFC6B5; }
  .rp-dots button.on::after { background: ${T.gold.fill}; }
  @media (prefers-reduced-motion: reduce) { .rp-page { transition: none; } }
`;
