import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import PageTexture from "./PageTexture.jsx";
import { C, T, DARK, CREAM_CSS, FONTS, Arrow } from "./CreamKit.jsx";
import BarbellMark from "./BarbellMark.jsx";

/* The engraved lattice in gold on dark (the same texture as the homepage scorecard card). */
const LATTICE_GOLD = (() => {
  const t = 40, h = t / 2, radii = [h, h * 0.68, h * 0.36];
  const ring = (cx, cy) => radii.map(r => `<circle cx='${cx}' cy='${cy}' r='${r.toFixed(2)}'/>`).join("");
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${t}' height='${t}' viewBox='0 0 ${t} ${t}'><g fill='none' stroke='#C8A24E' stroke-opacity='.16' stroke-width='.7'>`
    + ring(0, 0) + ring(t, 0) + ring(0, t) + ring(t, t) + ring(h, h) + `</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
})();

/* ═══════════════════════════════════════════════════════════════════
   SITE CHROME - what every v2 site page shares (homepage, /tools, ...):
   the cream ground with its engraving, the cursor lamp and gold sheen,
   the header with its mega menus, and the full footer.

   Funnel pages (workshop, scorecard, booking) keep their own single-logo
   header on purpose: a landing page has one way forward. Site pages get
   the full menu.

   <SitePage> wraps a page:  <SitePage css={extraCss}> ...sections... </SitePage>

   When v2 replaces the live pages: change HOME to "/" and TOOLS to "/tools".
   ═══════════════════════════════════════════════════════════════════ */

const HOME = "/home-v2";
const TOOLS = "/tools-v2";

/* Full-width sites breathe: up to 1560px, with margins that grow with the screen. */
/* Content fills about 89% of a desktop screen (5.5% gutters), up to 1880px. */
export const GUT = "max(clamp(20px, 4vw, 64px), 5.5vw)";
export const wrap = { maxWidth: 1880, margin: "0 auto", padding: `0 ${GUT}` };

/* The gold lattice the cursor lamp polishes up - same cut as /workshop-rh. */
const guilloche = (stroke, op, w) => {
  const ring = (cx, cy) => [28, 19, 10].map(r => `<circle cx='${cx}' cy='${cy}' r='${r}'/>`).join("");
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'><g fill='none' stroke='${stroke}' stroke-opacity='${op}' stroke-width='${w}'>${ring(0,0)}${ring(56,0)}${ring(0,56)}${ring(56,56)}${ring(28,28)}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};
const TEX_GOLD = guilloche("#B08A3A", 0.5, 0.9);
const TEX_DARK = guilloche("#C8A24E", 0.13, 0.7);

/* ═══════════════════ THE MENU ═══════════════════
   NavMenu lets a page (or a preview) swap in another menu, e.g. MENU_WORKSHOPS.
   kind "mega": a full-width panel - numbered pillars, a list of links, a promo card.
   kind "list": a small panel under its trigger.   No kind: a plain link. */

export const YOUTUBE = "https://www.youtube.com/@EdwardKriczky";
export const SKOOL = "https://www.skool.com/virtus-collective";
const SOCIALS = [
  ["LinkedIn", "https://www.linkedin.com/in/edwardkriczky/", <path key="l" fill="currentColor" d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1 4.98 2.12 4.98 3.5zM.22 8.02h4.56V23H.22V8.02zM8.34 8.02h4.37v2.05h.06c.61-1.15 2.1-2.37 4.32-2.37 4.62 0 5.47 3.04 5.47 6.99V23h-4.55v-7.27c0-1.73-.03-3.96-2.41-3.96-2.42 0-2.79 1.89-2.79 3.84V23H8.34V8.02z" />],
  ["Instagram", "https://www.instagram.com/edwardkriczky", <g key="i" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" /></g>],
  ["YouTube", YOUTUBE, <path key="y" fill="currentColor" fillRule="evenodd" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9l5.8 3.1-5.8 3.1z" />],
];

export const MENU = [
  { label: "The Workshop", href: "/workshop-rh" },
  { label: "How We Work", kind: "mega",
    pillarsTitle: "Three ways to work together",
    pillars: [
      { title: "1-on-1 Execution", icon: "/icons/reinvest-harvest/c3.png", href: "/free-session",
        d: "Our team helps execute inside your business with you and your team, so your constraints today, next year, and beyond get removed, not just discussed." },
      { title: "Private Owner Cohorts", icon: "/icons/reinvest-harvest/c5.png", href: SKOOL, ext: true,
        d: "10 owners at your revenue stage, so you keep making progress between workshops solving the same problems the other owners are facing (or have already successfully solved)." },
      { title: "Wealth Clients", icon: "/icons/reinvest-harvest/c6.png", href: `${HOME}#office`,
        d: "Your business, wealth, and tax strategy on one aligned plan. Wealth management through a separate firm.", note: `${HOME}#notes` },
    ],
    linksTitle: "Start here",
    links: [["The Reinvest or Harvest Workshop", "/workshop-rh"], ["Book a free working session", "/free-session"],
            ["The Owner’s Virtus Roadmap", `${HOME}#roadmap`]],
    more: ["See how it works", `${HOME}#start`],   /* TODO: point at the How We Work landing pages once they are built */
    promo: { art: "fan", title: "The Reinvest or Harvest Workshop",
             d: "One afternoon, a room of owners at your stage, and a written 90-day plan you’ll actually run.", cta: "Reserve your seat", href: "/workshop-rh" } },
  { label: "Free Tools", kind: "mega",
    pillarsTitle: "By roadmap station",
    pillars: [
      { title: "Reinvest or Harvest?", icon: "/icons/reinvest-harvest/c1.png", href: "/reinvest-harvest",
        d: "Decide where profit goes on purpose, so growth and your freedom stop competing." },
      { title: "Know Your Numbers", icon: "/icons/reinvest-harvest/c2.png", href: "/tools/value-drivers",
        d: "See what really drives growth before you spend money to fix it." },
      { title: "Find The Constraint", icon: "/icons/reinvest-harvest/c3.png", href: `${TOOLS}#all`,
        d: "Find the one thing capping growth, so you stop paying for problems you don’t have yet." },
    ],
    linksTitle: "Tools",
    /* each tool's own landing page, with the metallic icon from its one-pager */
    links: [["Reinvest or Harvest Scorecard", "/reinvest-harvest", "/icons/reinvest-harvest/c1.png"],
            ["Value Drivers for Sustainable Growth", "/tools/value-drivers", "/icons/reinvest-harvest/c2.png"],
            ["Human Capital Deep Dive", "/tools/team", "/img/onepagers/icon-team.png", true],
            ["Customer Capital Deep Dive", "/tools/customers", "/img/onepagers/icon-customers.png", true],
            ["Structural Capital Deep Dive", "/tools/systems", "/img/onepagers/icon-systems.png", true],
            ["The 12 C’s of Recurring Revenue", "/tools/12cs", "/img/onepagers/icon-rr.png", true]],
    more: ["View all free tools", TOOLS],
    promo: { art: "barbell", title: "Stop splitting profit on gut feel",
             d: "The Reinvest or Harvest Scorecard shows where your next dollar should go. About 7 minutes.", cta: "Take the scorecard", href: "/reinvest-harvest" } },
  { label: "Education", kind: "mega",
    pillarsTitle: "Case studies",
    pillars: [
      { title: "They thought sales was the problem", icon: "/img/icons/landscaping-light.svg", href: "/workshop-rh#stories",
        d: "Two landscaping owners about to hire salespeople found the real constraint was leads, so they chose their jobs and raised prices instead." },
      { title: "They almost borrowed to grow", icon: "/img/icons/remodeling-light.svg", href: "/workshop-rh#stories",
        d: "A remodeler skipped the debt for trucks and technicians, doubled down on its best service, and the cash flow problem took care of itself." },
      { title: "The Virtus Collective community", icon: "/icons/reinvest-harvest/c5.png", href: SKOOL, ext: true,
        d: "Learn alongside owners at your stage between workshops, wherever you are." },
    ],
    linksTitle: "Keep learning",
    links: [["Trainings on YouTube", YOUTUBE], ["The Virtus Collective on Skool", SKOOL], ["Owner reviews", `${HOME}#proof`],
            ["FAQs", `${HOME}#faq`], ["Disclosures", "/disclosures"]],
    promo: { art: "youtube", title: "Go deeper on YouTube",
             d: "Full trainings and case study breakdowns, so you can work on the business between workshops.", cta: "Watch on YouTube", href: YOUTUBE, ext: true } },
  { label: "Media", kind: "list",
    links: [["Socials", "/media", "Follow along on LinkedIn, Instagram and YouTube"],
            ["Invite Edward to a Podcast", "/podcast-request", "Conversations your listeners can act on"],
            ["Book Speaking Engagements", "/speaking-request", "Bring Edward to your event or association"]] },
  { label: "About", href: `${HOME}#about` },
];

/* The live menu: "The Workshop" becomes a Workshops menu with all three workshops.
   MENU (single workshop) is kept for rollback: change the NavMenu default below. */
export const MENU_WORKSHOPS = [
  { label: "Workshops", kind: "mega",
    pillarsTitle: "Live workshops",
    pillars: [
      { title: "Reinvest or Harvest Workshop", icon: "/icons/reinvest-harvest/c1.png", href: "/workshop-rh",
        d: "In person. One afternoon on your own numbers, so you leave knowing where your highest-ROI reinvestment is and how much you can take out." },
      { title: "Sales Workshop", icon: "/img/icons/sales/sales-convert.png", href: "/workshop-sales",
        d: "With Chris Sanchez. Hire, run and systemize a sales team that closes without you, so revenue stops depending on the founder." },
      { title: "Tax Workshop", icon: "/img/icons/sales/tax-workshop.png", href: "/workshop-tax",
        d: "Use the Tax Infrastructure Window while it’s open, so taxes help fund growth and your freedom instead of slowing both." },
    ],
    linksTitle: "Not sure which one?",
    links: [["Take the free Reinvest or Harvest Scorecard", "/workshop-rh/snapshot"],
            ["Find the stage holding you back", `${TOOLS}#all`],
            ["Book a free working session", "/free-session"]],
    promo: { art: "fan", title: "Next up: the Reinvest or Harvest Workshop",
             d: "Start where every plan starts: where your next dollar of profit should go.", cta: "Reserve your seat", href: "/workshop-rh" } },
  ...MENU.slice(1),
];
export const NavMenu = createContext(MENU_WORKSHOPS);

/* ═══════════════════ BUTTONS ═══════════════════
   Every CTA on these pages is a button with the shine: dark (CreamKit's
   HaloButton), gold (GoldButton) or light (SoftButton). No bare text links as CTAs. */
export const GoldButton = ({ href, children, block, small, arrow = true, style2, className = "", ...rest }) => {
  const Tag = href ? "a" : "button";
  return (
    <Tag href={href} {...rest} className={`cta kvgold${className ? ` ${className}` : ""}`} style={{ display: block ? "flex" : "inline-flex", width: block ? "100%" : undefined, alignItems: "center", justifyContent: "center",
      padding: small ? "16px 26px" : "18px 32px", borderRadius: 999, fontSize: small ? 17 : 18, fontWeight: 700, letterSpacing: ".02em", textDecoration: "none", color: C.ink1,
      textAlign: "center", lineHeight: 1.25, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", ...(style2 ? { marginTop: 18, padding: "12px 22px", fontSize: 16 } : {}) }}>
      <span>{children}</span>{arrow && <Arrow size={small ? 16 : 17} />}
    </Tag>
  );
};
/* Every secondary CTA is gold now (1 Dec 2026); SoftButton is kept as its old name. */
export const SoftButton = GoldButton;

/* ═══════════════════ HEADER ═══════════════════ */

const Wordmark = ({ dark }) => (
  <span className="sc-word" style={{ fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, fontSize: 18, color: dark ? "#E8ECF1" : C.ink1, letterSpacing: ".14em", whiteSpace: "nowrap" }}>
    KRICZKY <span style={{ color: dark ? T.gold.fill : "#9A7A34" }}>VIRTUS</span></span>
);
const ShieldTile = ({ size = 38 }) => (
  <span className="tile" style={{ width: size, height: size, borderRadius: Math.round(size * 0.26) }}>
    <img src="/icons/roadmap-system/shield.png" alt="" width={Math.round(size * 0.68)} height={Math.round(size * 0.68)} draggable="false" style={{ display: "block" }} /></span>
);
const Caret = ({ open }) => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .2s ease" }}>
    <path d="M5 9l7 7 7-7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/* Superscript 1 on a menu card (the card is itself a link, so this is a span that navigates). */
function Note({ href, onPick }) {
  const go = (e) => { e.preventDefault(); e.stopPropagation(); onPick && onPick(); window.location.href = href; };
  return <span role="link" tabIndex={0} className="sc-pnote" aria-label="Note 1" onClick={go} onKeyDown={e => (e.key === "Enter" ? go(e) : null)}>1</span>;
}

function MegaPanel({ m, onPick }) {
  return (
    <div className="sc-mega-in" style={{ ...wrap }}>
      <div className="sc-mega-grid">
        <div>
          <div className="sc-mtitle">{m.pillarsTitle}</div>
          {m.pillars.map((p, i) => (
            <a key={p.title} href={p.href} className="sc-pillar" onClick={onPick} {...(p.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              <span className="tile" style={{ width: 44, height: 44, borderRadius: 12 }}>
                <img src={p.icon} alt="" width="30" height="30" draggable="false" style={{ display: "block" }} /></span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span className="sc-ptitle">{p.title}</span>
                <span className="sc-pdesc">{p.d}{p.note && <Note href={p.note} onPick={onPick} />}</span>
              </span>
              <span className="sc-pnum" aria-hidden="true">{i + 1}</span>
            </a>
          ))}
        </div>
        <div>
          <div className="sc-mtitle">{m.linksTitle}</div>
          <ul className="sc-mlinks">
            {m.links.map(([l, h, icon, full]) => <li key={l}><a href={h} onClick={onPick} className={icon ? "sc-ilink" : undefined} {...(/^https?:/.test(h) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              {icon && <span className="tile sc-itile"><img src={icon} alt="" className={full ? "full" : undefined} draggable="false" /></span>}{l}</a></li>)}
          </ul>
          {m.more && <GoldButton href={m.more[1]} onClick={onPick} small style2>{m.more[0]}</GoldButton>}
        </div>
        <div className="sc-promo-cell">
          <a href={m.promo.href} className="sc-promo" onClick={onPick} {...(m.promo.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {m.promo.art === "youtube"
              ? <span className="sc-promo-img sc-yt"><span className="sc-ytplay"><svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg></span><span className="sc-ythandle">@EdwardKriczky</span></span>
              : m.promo.art === "barbell"
              ? <span className="sc-promo-img sc-bb"><span className="sc-bbw" style={{ color: T.gold.fill }}>Reinvest</span><span className="sc-bbm"><BarbellMark /></span><span className="sc-bbw" style={{ color: T.green.fill }}>Harvest</span></span>
              : m.promo.art === "fan"
              ? <span className="sc-promo-img sc-fan">{["/img/workshop/framework.jpg", "/img/workshop/page-roadmap.jpg", "/img/workshop/page-sprint.jpg"].map((src, i) => <img key={src} src={src} alt="" className={`p${i}`} draggable="false" loading="lazy" />)}</span>
              : <span className="sc-promo-img"><img src={m.promo.img} alt="" draggable="false" loading="lazy" /></span>}
            <span className="sc-promo-title">{m.promo.title}</span>
            <span className="sc-promo-d">{m.promo.d}</span>
            <span className="cta kvgold sc-promo-cta"><span>{m.promo.cta}</span><Arrow size={15} /></span>
          </a>
        </div>
      </div>
    </div>
  );
}

export function SiteNav({ current }) {
  const [open, setOpen] = useState(null);       /* label of the open menu */
  const [drawer, setDrawer] = useState(false);  /* phone menu */
  const [acc, setAcc] = useState(null);         /* phone accordion */
  const closeT = useRef(0);
  const headRef = useRef(null);

  /* Hover opens at once and closes after a short grace, so moving the pointer
     from the word down into the panel never snaps it shut. Click toggles
     (touch screens, keyboards); Escape and a click outside close it. */
  const enter = (label) => { clearTimeout(closeT.current); setOpen(label); };
  const leave = () => { clearTimeout(closeT.current); closeT.current = setTimeout(() => setOpen(null), 180); };
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") { setOpen(null); setDrawer(false); } };
    const onDown = (e) => { if (headRef.current && !headRef.current.contains(e.target)) setOpen(null); };
    window.addEventListener("keydown", onKey); window.addEventListener("pointerdown", onDown);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("pointerdown", onDown); clearTimeout(closeT.current); };
  }, []);
  useEffect(() => { document.body.style.overflow = drawer ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [drawer]);

  /* Hide the bar while the visitor scrolls down; bring it back on any scroll up. */
  const [hid, setHid] = useState(false);
  useEffect(() => {
    let last = window.scrollY, raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY, d = y - last;
        if (Math.abs(d) < 6) return;
        const bar = headRef.current ? headRef.current.offsetHeight : 90;
        setHid(d > 0 && y > bar);
        last = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);
  const hidden = hid && !open && !drawer;

  const MENU = useContext(NavMenu);
  const openMenu = MENU.find(m => m.label === open && m.kind === "mega");
  const pick = () => { setOpen(null); setDrawer(false); };

  return (
    <header ref={headRef} className={`sc-nav${open ? " open" : ""}${hidden ? " hid" : ""}`} onMouseLeave={leave}>
      <div className="sc-bar" style={{ ...wrap, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18, height: "var(--navh)" }}>
        <a href={HOME} className="sc-brand" style={{ display: "flex", alignItems: "center", gap: 11, textDecoration: "none" }} onMouseEnter={() => setOpen(null)}>
          <ShieldTile /><Wordmark />
        </a>

        <nav className="sc-links" aria-label="Main">
          {MENU.map(m => m.kind ? (
            <div key={m.label} className="sc-item" onMouseEnter={() => enter(m.label)}>
              <button type="button" className={`sc-trig${open === m.label ? " on" : ""}${current === m.label ? " cur" : ""}`}
                aria-expanded={open === m.label} aria-haspopup="true"
                onClick={() => setOpen(open === m.label ? null : m.label)}>
                {m.label} <Caret open={open === m.label} />
              </button>
              {m.kind === "list" && open === m.label && (
                <div className="sc-drop" role="menu">
                  {m.links.map(([l, h, d]) => (
                    <a key={l} href={h} role="menuitem" onClick={pick}><span className="sc-dl">{l}</span><span className="sc-dd">{d}</span></a>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <a key={m.label} href={m.href} className={`sc-trig${current === m.label ? " cur" : ""}`} onMouseEnter={() => setOpen(null)}
              aria-current={current === m.label ? "page" : undefined}>{m.label}</a>
          ))}
        </nav>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <a href="/workshop-rh" className="cta sc-navcta" onMouseEnter={() => setOpen(null)} style={{ display: "inline-flex", alignItems: "center", padding: "12px 22px", borderRadius: 999, background: DARK,
            color: T.gold.fill, fontWeight: 700, fontSize: 14, textDecoration: "none", whiteSpace: "nowrap" }}>Reserve a Workshop Seat</a>
          <button type="button" className="sc-burger" aria-label={drawer ? "Close menu" : "Open menu"} aria-expanded={drawer} onClick={() => setDrawer(!drawer)}>
            <span /><span />
          </button>
        </div>
      </div>

      {/* the mega panel, full width under the bar */}
      <div className={`sc-mega${openMenu ? " show" : ""}`} onMouseEnter={() => clearTimeout(closeT.current)}>
        {openMenu && <MegaPanel m={openMenu} onPick={pick} />}
      </div>
      <div className={`sc-veil${openMenu ? " show" : ""}`} aria-hidden="true" onClick={() => setOpen(null)} onMouseEnter={leave} />

      {/* phone menu */}
      <div className={`sc-drawer${drawer ? " show" : ""}`} aria-hidden={!drawer}>
        <div style={{ padding: "8px 20px 40px" }}>
          {MENU.map(m => m.kind ? (
            <div key={m.label} className="sc-acc">
              <button type="button" onClick={() => setAcc(acc === m.label ? null : m.label)} aria-expanded={acc === m.label}>
                {m.label} <Caret open={acc === m.label} />
              </button>
              {acc === m.label && (
                <div className="sc-accbody">
                  {(m.pillars || []).map(p => (
                    <a key={p.title} href={p.href} onClick={pick} className="sc-accp" {...(p.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                      <span className="tile" style={{ width: 38, height: 38, borderRadius: 10 }}><img src={p.icon} alt="" width="26" height="26" /></span>
                      <span><b>{p.title}</b><span>{p.d}{p.note && <Note href={p.note} onPick={pick} />}</span></span>
                    </a>
                  ))}
                  {m.links.map(([l, h, icon, full]) => <a key={l} href={h} onClick={pick} className={`sc-accl${icon ? " sc-ilink" : ""}`}>
                    {icon && <span className="tile sc-itile"><img src={icon} alt="" className={full ? "full" : undefined} draggable="false" /></span>}{l}</a>)}
                </div>
              )}
            </div>
          ) : (
            <a key={m.label} href={m.href} onClick={pick} className="sc-acclink">{m.label}</a>
          ))}
          <a href="/workshop-rh" onClick={pick} className="cta" style={{ display: "flex", justifyContent: "center", marginTop: 26, padding: "16px 22px", borderRadius: 999, background: DARK,
            color: T.gold.fill, fontWeight: 700, fontSize: 16, textDecoration: "none" }}>Reserve a workshop seat</a>
        </div>
      </div>
    </header>
  );
}

/* ═══════════════════ FOOTER ═══════════════════ */

export const DISCLOSURE = "Business advisory services are provided by Kriczky Virtus, LLC. Investment advisory services are provided by Kriczky Wealth Management LLC, an Investment Advisor in the state of Pennsylvania and Virginia. Professionals are registered with Kriczky Wealth Management LLC. Edward Kriczky owns both firms, which is a conflict of interest disclosed in Form ADV. You are never required to engage either firm to work with the other, and you may use any business consultant or investment advisor you choose. Form ADV is provided before any investment advisory agreement is signed. Client examples describe individual engagements; individual results vary and are not representative of all clients. No outcome is projected or guaranteed. Nothing on this page is individualized financial, tax, legal, or accounting advice.";

const FOOT = [
  ["The Workshop", [["Reserve a seat", "/workshop-rh"], ["What you leave with", `${HOME}#workshop`], ["Book a free working session", "/free-session"]]],
  ["How We Work", [["1-on-1 Execution", "/free-session"], ["Private Owner Cohorts", SKOOL], ["Wealth Clients", `${HOME}#office`]]],
  ["Free Tools", [["Reinvest or Harvest Scorecard", "/reinvest-harvest"], ["Value Drivers for Sustainable Growth", "/tools/value-drivers"], ["Human Capital Deep Dive", "/tools/team"],
                  ["Customer Capital Deep Dive", "/tools/customers"], ["Structural Capital Deep Dive", "/tools/systems"], ["The 12 C’s of Recurring Revenue", "/tools/12cs"]]],
  ["Education", [["About The Founder", `${HOME}#about`], ["Case studies", "/workshop-rh#stories"], ["Trainings on YouTube", YOUTUBE], ["The community on Skool", SKOOL], ["Owner reviews", `${HOME}#proof`], ["FAQs", `${HOME}#faq`], ["Disclosures", "/disclosures"]]],
];

export function SiteFooter() {
  return (
    <footer className="sc-footer" style={{ background: DARK, position: "relative", overflow: "hidden", marginTop: "clamp(30px,5vw,60px)" }}>
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, backgroundImage: TEX_DARK, backgroundSize: "40px 40px", opacity: 1,
        WebkitMaskImage: "linear-gradient(180deg, #000 0%, rgba(0,0,0,.25) 40%, transparent 70%)", maskImage: "linear-gradient(180deg, #000 0%, rgba(0,0,0,.25) 40%, transparent 70%)" }} />
      <div style={{ ...wrap, position: "relative", paddingTop: "clamp(48px,6vw,80px)", paddingBottom: 36 }}>
        <div className="sc-fgrid">
          <div className="sc-fbrand">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}><ShieldTile size={46} /><Wordmark dark /></div>
            <p style={{ fontFamily: "'Cormorant Garamond',serif", fontStyle: "italic", fontSize: 24, lineHeight: 1.25, color: "#E8ECF1", margin: "22px 0 10px", maxWidth: 360 }}>
              Build Businesses <span style={{ color: T.gold.fill }}>Worth Owning.</span></p>
            <p style={{ fontSize: 14.5, lineHeight: 1.65, color: "#8B95A5", margin: "0 0 20px", maxWidth: 360 }}>
              Aligning your business strategy, wealth strategy, and tax strategy for owners doing $1M&ndash;$10M+ a year, built as one coordinated plan, executed one 90-day sprint at a time.</p>
            <div className="sc-fcontact">
              <a href="mailto:ekriczky@kriczkyvirtus.com">ekriczky@kriczkyvirtus.com</a>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
              {SOCIALS.map(([n, h, icon]) => (
                <a key={n} href={h} className="sc-social" aria-label={`Edward Kriczky on ${n}`} target="_blank" rel="noopener noreferrer">
                  <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">{icon}</svg></a>
              ))}
            </div>
          </div>
          {FOOT.map(([title, links]) => (
            <div key={title}>
              <div className="sc-fhead">{title}</div>
              <ul className="sc-flinks">{links.map(([l, h]) => <li key={l}><a href={h} {...(/^https?:/.test(h) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{l}</a></li>)}</ul>
            </div>
          ))}
        </div>

        <div style={{ height: 1, background: "linear-gradient(90deg, transparent, rgba(200,162,78,.35), transparent)", margin: "44px 0 26px" }} />
        <p style={{ fontSize: 11.5, lineHeight: 1.7, color: "#6B7482", margin: "0 0 22px", maxWidth: 1100 }}>{DISCLOSURE}</p>
        <div className="sc-fbottom">
          <span>&copy; {new Date().getFullYear()} Kriczky Virtus, LLC. Building Businesses Worth Owning.</span>
          <span style={{ display: "flex", gap: 20 }}><a href="/disclosures">Disclosures</a><a href="mailto:ekriczky@kriczkyvirtus.com">Contact</a></span>
        </div>
      </div>
    </footer>
  );
}

/* ═══════════════════ PAGE GROUND ═══════════════════
   Cream, engraving, a soft glow behind the top, and on desktop the travelling
   lamp. Written to the DOM in a rAF loop, never setState per pixel; off for
   touch and for reduced motion. */
/* The new site renders at 75% on desktop (3 Dec 2026: everything read 25% too large live).
   CSS zoom on <html> scales every px, clamp() and vw size at once. Phones and small tablets
   stay at 100%. pageZoom() lets measuring code turn getBoundingClientRect (which reports
   zoomed pixels) back into CSS pixels. */
export const SITE_ZOOM = 0.75;
export const pageZoom = () => (typeof document === "undefined" ? 1 : parseFloat(document.documentElement.style.zoom) || 1);
function useSiteZoom() {
  useLayoutEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const apply = () => { const z = mq.matches ? SITE_ZOOM : 1; document.documentElement.style.zoom = z === 1 ? "" : String(z); document.documentElement.style.setProperty("--kvz", String(z)); };
    apply();
    mq.addEventListener ? mq.addEventListener("change", apply) : mq.addListener(apply);
    return () => { mq.removeEventListener ? mq.removeEventListener("change", apply) : mq.removeListener(apply); document.documentElement.style.zoom = ""; };
  }, []);
}

export function SitePage({ children, css = "", glowTone = T.gold }) {
  useSiteZoom();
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
    const onMove = (e) => { const z = pageZoom(); tx = e.clientX / z; ty = e.clientY / z; };
    const onScroll = () => { if (!queued) { queued = true; sframe = requestAnimationFrame(() => {
      queued = false; sheen.style.backgroundPosition = `0px ${-Math.round(window.scrollY / pageZoom())}px`; }); } };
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
    <div style={{ background: C.page, minHeight: "calc(100vh / var(--kvz, 1))", fontFamily: "'DM Sans',sans-serif", color: C.ink1, position: "relative", isolation: "isolate", overflowX: "clip" }}>
      <link href={FONTS} rel="stylesheet" />
      <style>{CREAM_CSS + SITE_CSS + css}</style>
      <PageTexture />
      <div aria-hidden="true" style={{ position: "absolute", top: -80, left: "50%", transform: "translateX(-50%)", width: "min(1400px,160vw)", height: 680,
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
  /* buttons: the light and gold ones shine like the dark one */
  .kvshine { position: relative; overflow: hidden; isolation: isolate; }
  .kvshine::after { content: ""; position: absolute; top: -10%; bottom: -10%; left: -75%; width: 55%; pointer-events: none; opacity: 0;
    background: linear-gradient(100deg, transparent 0%, rgba(255,255,255,0) 22%, rgba(255,255,255,.85) 50%, rgba(255,255,255,0) 78%, transparent 100%); transform: skewX(-18deg); }
  .kvgold .ctaArrow { stroke: #0A0E14; }
  .sc-flinks a { text-transform: capitalize; }
  .sc-ilink { display: flex !important; align-items: center; gap: 12px; }
  .sc-itile { width: 36px; height: 36px; border-radius: 10px; flex: 0 0 auto; overflow: hidden; }
  .sc-itile img { width: 70%; height: 70%; display: block; } .sc-itile img.full { width: 100%; height: 100%; object-fit: cover; }
  .kvgold { background: linear-gradient(180deg, #E6CB86 0%, ${T.gold.fill} 52%, #AE8838 100%); border: 1.5px solid #9C7A30; }
  .kvgold::after { background: linear-gradient(100deg, transparent 0%, rgba(255,250,232,0) 22%, rgba(255,250,232,.8) 50%, rgba(255,250,232,0) 78%, transparent 100%) !important; }
  @media (hover: hover) { .kvshine:hover::after { animation: kvshine .8s cubic-bezier(.4,0,.2,1); } }
  @media (prefers-reduced-motion: reduce) { .kvshine:hover::after { animation: none; } }

  .sc-sheen { --lx: 50vw; --ly: 30vh;
    -webkit-mask-image: radial-gradient(circle 250px at var(--lx) var(--ly), #000 0%, rgba(0,0,0,.55) 40%, transparent 100%);
            mask-image: radial-gradient(circle 250px at var(--lx) var(--ly), #000 0%, rgba(0,0,0,.55) 40%, transparent 100%); }

  /* header */
  /* the blur lives on a layer behind the bar: blur on the header itself would trap the
     fixed phone menu and veil inside it */
  /* the bar is 1.5x its old size on wide screens and scales down to fit narrower ones */
  :root { --navh: clamp(76px, 5.4vw, 104px); }
  .sc-nav { position: sticky; top: 0; z-index: 40; border-bottom: 1px solid rgba(220,212,197,.7); transition: transform .32s cubic-bezier(.4,0,.2,1); }
  .sc-nav.hid { transform: translateY(-101%); }
  .sc-brand { gap: clamp(11px,.85vw,16px) !important; }
  .sc-brand .tile { width: clamp(38px,3vw,57px) !important; height: clamp(38px,3vw,57px) !important; border-radius: 26% !important; }
  .sc-brand .tile img { width: 68% !important; height: 68% !important; }
  .sc-brand .sc-word { font-size: clamp(18px,1.43vw,27px) !important; letter-spacing: .1em !important; }
  .sc-bar { max-width: 2000px !important; }
  .sc-nav::before { content: ""; position: absolute; inset: 0; z-index: -1; background: rgba(242,238,230,.9);
    -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); transition: background .2s ease; }
  .sc-nav.open::before { background: #F7F3EC; }
  .sc-links { display: flex; align-items: center; gap: 2px; }
  .sc-item { position: relative; display: flex; align-items: center; }
  .sc-trig { display: inline-flex; align-items: center; gap: 7px; height: clamp(44px,3.2vw,60px); padding: 0 clamp(8px,.55vw,12px); border: none; background: transparent; cursor: pointer;
    font-family: 'DM Sans',sans-serif; font-size: clamp(15px,1.2vw,23.25px); white-space: nowrap; font-weight: 600; color: ${C.ink2}; text-decoration: none; border-radius: 999px;
    position: relative; transition: color .2s ease; }
  .sc-trig::after { content: ""; position: absolute; left: clamp(8px,.55vw,12px); right: clamp(8px,.55vw,12px); bottom: 4px; height: 2px; border-radius: 2px; background: ${T.gold.fill};
    transform: scaleX(0); transform-origin: left; transition: transform .25s ease; }
  .sc-trig:hover, .sc-trig.on, .sc-trig.cur { color: ${C.ink1}; }
  .sc-trig.on::after, .sc-trig.cur::after, .sc-trig:hover::after { transform: scaleX(1); }
  .sc-trig:focus-visible { outline: 2px solid ${T.gold.fill}; outline-offset: 2px; }
  .sc-navcta { padding: clamp(12px,.9vw,17px) clamp(18px,1.2vw,26px) !important; font-size: clamp(13.5px,1.1vw,21px) !important; }
  .sc-trig svg { width: .7em; height: .7em; }

  /* mega panel */
  .sc-mega { position: absolute; left: 0; right: 0; top: 100%; background: #F9F6F0; border-bottom: 1px solid ${C.rule};
    box-shadow: 0 24px 50px rgba(10,14,20,.12); opacity: 0; transform: translateY(-8px); pointer-events: none; visibility: hidden;
    transition: opacity .22s ease, transform .22s ease, visibility 0s linear .22s; }
  .sc-mega.show { opacity: 1; transform: none; pointer-events: auto; visibility: visible; transition: opacity .22s ease, transform .22s ease; }
  .sc-veil { position: fixed; left: 0; right: 0; top: var(--navh); bottom: 0; background: rgba(10,14,20,.18); opacity: 0; pointer-events: none; transition: opacity .22s ease; z-index: -1; }
  .sc-veil.show { opacity: 1; pointer-events: auto; }
  .sc-mega-grid { display: grid; grid-template-columns: minmax(0,1.25fr) minmax(0,.85fr) minmax(0,1fr); gap: 0 56px; min-height: 360px; }
  .sc-mega-in { padding-top: 0; padding-bottom: 0; }
  .sc-mega-grid > div:not(.sc-promo-cell) { padding: 40px 0 36px; }
  .sc-mtitle { font-size: 11.5px; font-weight: 700; letter-spacing: .22em; text-transform: uppercase; color: ${T.green.ink}; margin-bottom: 18px; }
  .sc-pillar { position: relative; display: flex; gap: 16px; align-items: flex-start; padding: 18px 70px 18px 0; text-decoration: none;
    border-bottom: 1px dashed ${C.rule}; overflow: hidden; }
  .sc-pillar:last-child { border-bottom: none; }
  .sc-ptitle { display: block; font-family: 'Cormorant Garamond',serif; font-weight: 700; font-size: 25px; line-height: 1.1; color: ${C.ink1}; transition: color .2s ease; }
  .sc-pdesc { display: block; font-size: 14.5px; line-height: 1.55; color: ${C.ink3}; margin-top: 5px; }
  .sc-pnum { position: absolute; right: 6px; top: 50%; transform: translateY(-50%); font-family: 'Playfair Display',serif; font-weight: 700; font-size: 88px; line-height: 1;
    color: transparent; -webkit-text-stroke: 1px ${C.rule}; transition: -webkit-text-stroke-color .25s ease; pointer-events: none; }
  .sc-pillar:hover .sc-ptitle { color: ${T.gold.ink}; }
  .sc-pillar:hover .sc-pnum { -webkit-text-stroke-color: ${T.gold.fill}; }
  .sc-mlinks { list-style: none; margin: 0; padding: 0; }
  .sc-mlinks a { display: block; padding: 9px 0; font-size: 16.5px; color: ${C.ink2}; text-decoration: none; transition: color .2s ease, transform .2s ease; }
  .sc-mlinks a:hover { color: ${T.gold.ink}; transform: translateX(3px); }
  .sc-more { display: inline-flex; align-items: center; gap: 8px; margin-top: 18px; padding: 11px 18px; border-radius: 10px; border: 1px solid ${C.ink2};
    font-size: 15px; font-weight: 700; color: ${C.ink1}; text-decoration: none; transition: background .2s ease, color .2s ease; }
  .sc-more:hover { background: ${C.ink1}; color: #F2EEE6; }
  .sc-promo-cell { position: relative; display: flex; align-items: center; justify-content: center; padding: 32px 0 32px 40px; }
  .sc-promo-cell::before { content: ""; position: absolute; top: 0; bottom: 0; left: 0; right: calc(-1 * max(0px, (100vw - 1560px) / 2) - clamp(20px, 4vw, 64px));
    background: #EEE7DA radial-gradient(rgba(122,92,30,.16) 1px, transparent 1.4px) 0 0 / 7px 7px; z-index: -1; }
  .sc-promo { display: flex; flex-direction: column; align-items: center; text-align: center; width: 100%; max-width: 380px; padding: 22px 24px 26px; border-radius: 16px;
    background: #FFFFFF; border: 1px solid ${C.rule}; box-shadow: 0 14px 34px rgba(10,14,20,.1); text-decoration: none; transition: transform .25s ease, box-shadow .25s ease; }
  .sc-promo:hover { transform: translateY(-2px); box-shadow: 0 0 26px ${T.gold.fill}33, 0 18px 40px rgba(10,14,20,.12); }
  .sc-promo-img { display: block; width: 100%; height: 150px; border-radius: 10px; overflow: hidden; background: linear-gradient(180deg,#EFE9DE,#F7F3EC); }
  .sc-yt { position: relative; display: flex !important; align-items: center; justify-content: center; background: ${DARK} !important;
    box-shadow: inset 0 0 0 1px rgba(200,162,78,.4); }
  .sc-ytplay { width: 64px; height: 64px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; padding-left: 4px;
    color: #0A0E14; background: radial-gradient(circle at 35% 30%, #F8ECC4 0%, ${T.gold.fill} 55%, ${T.gold.ink} 100%); box-shadow: 0 0 30px ${T.gold.fill}66; }
  .sc-ythandle { position: absolute; left: 14px; bottom: 11px; font-size: 12.5px; font-weight: 600; color: #B7BFCB; letter-spacing: .02em; }
  .sc-promo-img img { width: 100%; height: 100%; object-fit: cover; object-position: center 30%; display: block; }
  .sc-bb { display: flex !important; align-items: center; justify-content: center; gap: 8px; padding: 0 12px;
    background: ${LATTICE_GOLD} 0 0 / 40px 40px, radial-gradient(ellipse 70% 80% at 50% 50%, rgba(200,162,78,.18), transparent 70%), ${DARK} !important; box-shadow: inset 0 0 0 1px rgba(200,162,78,.4); }
  .sc-bbw { font-family: 'Cormorant Garamond',serif; font-weight: 700; font-style: italic; font-size: 19px; white-space: nowrap; text-shadow: 0 0 12px currentColor; }
  .sc-bbm { width: 50%; flex: 0 0 auto; display: block; }
  .sc-fan { position: relative; background: #E9E2D4 radial-gradient(rgba(122,92,30,.14) 1px, transparent 1.4px) 0 0 / 9px 9px !important; }
  .sc-fan img { position: absolute; top: 50%; left: 50%; width: 36% !important; height: auto !important; object-fit: contain !important; border-radius: 3px;
    box-shadow: 0 1px 2px rgba(10,14,20,.1), 0 12px 24px rgba(10,14,20,.22); transition: transform .45s cubic-bezier(.4,0,.2,1); }
  .sc-fan img.p0 { transform: translate(-96%, -46%) rotate(-9deg) scale(.86); }
  .sc-fan img.p2 { transform: translate(-4%, -46%) rotate(9deg) scale(.86); }
  .sc-fan img.p1 { transform: translate(-50%, -44%); z-index: 2; box-shadow: 0 1px 2px rgba(10,14,20,.1), 0 14px 30px rgba(10,14,20,.26), 0 0 24px rgba(200,162,78,.3); }
  .sc-promo:hover .sc-fan img.p0 { transform: translate(-106%, -46%) rotate(-13deg) scale(.86); }
  .sc-promo:hover .sc-fan img.p2 { transform: translate(6%, -46%) rotate(13deg) scale(.86); }
  .sc-pnote { font-size: .7em; font-weight: 700; vertical-align: super; line-height: 0; margin-left: 2px; color: ${T.gold.ink}; text-decoration: none; }
  .sc-pnote:hover { text-decoration: underline; }
  .sc-promo-title { font-family: 'Cormorant Garamond',serif; font-weight: 700; font-size: 23px; line-height: 1.15; color: ${C.ink1}; margin-top: 16px; }
  .sc-promo-d { font-size: 14px; line-height: 1.55; color: ${C.ink3}; margin-top: 6px; }
  .sc-promo-cta { margin-top: 16px; display: inline-flex; align-items: center; padding: 12px 22px; border-radius: 999px; font-size: 14.5px; font-weight: 700; color: ${C.ink1}; }
  .sc-promo:hover .sc-promo-cta::after { animation: kvshine .8s cubic-bezier(.4,0,.2,1); } .sc-promo:hover .sc-promo-cta .ctaArrow { transform: translateX(5px); }

  /* small dropdown */
  .sc-drop { position: absolute; top: calc(100% + 14px); left: -10px; width: 330px; padding: 10px; border-radius: 16px; background: #FFFFFF;
    border: 1px solid ${C.rule}; box-shadow: 0 24px 50px rgba(10,14,20,.14); animation: sc-in .2s ease both; }
  .sc-drop::before { content: ""; position: absolute; left: 0; right: 0; top: -16px; height: 16px; }
  .sc-drop a { display: block; padding: 12px 14px; border-radius: 10px; text-decoration: none; transition: background .2s ease; }
  .sc-drop a:hover { background: #F7F3EC; }
  .sc-dl { display: block; font-size: 15px; font-weight: 700; color: ${C.ink1}; }
  .sc-dd { display: block; font-size: 13px; color: ${C.ink3}; margin-top: 2px; }
  @keyframes sc-in { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }

  /* phone menu */
  .sc-burger { display: none; width: 44px; height: 44px; border-radius: 10px; border: 1px solid ${C.rule}; background: #FFFFFF; cursor: pointer; position: relative; }
  .sc-burger span { position: absolute; left: 12px; right: 12px; height: 2px; border-radius: 2px; background: ${C.ink1}; transition: transform .25s ease, top .25s ease; }
  .sc-burger span:first-child { top: 17px; } .sc-burger span:last-child { top: 25px; }
  .sc-burger[aria-expanded="true"] span:first-child { top: 21px; transform: rotate(45deg); }
  .sc-burger[aria-expanded="true"] span:last-child { top: 21px; transform: rotate(-45deg); }
  .sc-drawer { position: fixed; left: 0; right: 0; top: 64px; bottom: 0; background: #F7F3EC; overflow-y: auto; transform: translateX(100%); transition: transform .3s ease; z-index: 39; }
  .sc-drawer.show { transform: none; }
  .sc-acc > button, .sc-acclink { width: 100%; display: flex; justify-content: space-between; align-items: center; padding: 18px 2px; border: none; background: transparent;
    border-bottom: 1px solid ${C.rule}; font-family: 'Cormorant Garamond',serif; font-weight: 700; font-size: 26px; color: ${C.ink1}; text-decoration: none; cursor: pointer; }
  .sc-accbody { padding: 8px 0 14px; border-bottom: 1px solid ${C.rule}; }
  .sc-accp { display: flex; gap: 12px; align-items: flex-start; padding: 10px 0; text-decoration: none; }
  .sc-accp b { display: block; font-size: 16px; color: ${C.ink1}; }
  .sc-accp span span { display: block; font-size: 13.5px; color: ${C.ink3}; line-height: 1.5; margin-top: 2px; }
  .sc-accl { display: block; padding: 10px 0; font-size: 16px; color: ${C.ink2}; text-decoration: none; }

  /* footer */
  .sc-fgrid { display: grid; grid-template-columns: minmax(0,1.45fr) minmax(0,1fr) minmax(0,1fr) max-content minmax(0,.95fr); gap: 40px 34px; }
  @media (min-width: 1001px) { .sc-fgrid > div:nth-child(4) .sc-flinks a { white-space: nowrap; } }
  .sc-fhead { font-size: 11.5px; font-weight: 700; letter-spacing: .2em; text-transform: uppercase; color: ${T.gold.fill}; margin-bottom: 16px; }
  .sc-flinks { list-style: none; margin: 0; padding: 0; }
  .sc-flinks a, .sc-fbottom a, .sc-fcontact a { color: #B7BFCB; text-decoration: none; transition: color .2s ease; }
  .sc-flinks a { display: block; padding: 6px 0; font-size: 14.5px; }
  .sc-flinks a:hover, .sc-fbottom a:hover, .sc-fcontact a:hover { color: ${T.gold.fill}; }
  .sc-fcontact { display: flex; flex-direction: column; gap: 6px; font-size: 14px; color: #8B95A5; }
  .sc-social { width: 40px; height: 40px; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; color: #E8ECF1;
    border: 1px solid rgba(200,162,78,.35); transition: border-color .2s ease, color .2s ease; }
  .sc-social:hover { color: ${T.gold.fill}; border-color: ${T.gold.fill}; }
  .sc-fbottom { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 12px; font-size: 13px; color: #6B7482; }

  @media (max-width: 1340px) {
    .sc-links { display: none; }
    .sc-burger { display: inline-block; }
    .sc-mega, .sc-veil { display: none; }
  }
  @media (max-width: 1000px) { .sc-fgrid { grid-template-columns: repeat(2, minmax(0,1fr)); } .sc-fbrand { grid-column: 1 / -1; } }
  @media (max-width: 520px) {
    .sc-bar { gap: 8px !important; height: 64px !important; }
    .sc-word { font-size: 15px !important; letter-spacing: .1em !important; }
    .sc-navcta { display: none !important; }
    .sc-fgrid { grid-template-columns: 1fr 1fr; gap: 32px 20px; }
  }
  @media (min-width: 521px) { .sc-drawer { top: var(--navh); } }
`;
