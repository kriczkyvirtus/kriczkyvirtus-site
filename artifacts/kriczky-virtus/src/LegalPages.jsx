import PageTexture from "./PageTexture.jsx";
import { C, T, glow, CARD, KICKER, CREAM_CSS, FONTS, Logo, Num, ContactFooter } from "./CreamKit.jsx";
import { TERMS, PRIVACY, EVENT_TERMS, TERMS_EFFECTIVE, PRIVACY_EFFECTIVE } from "./legal/legalContent.jsx";

// ═══════════════════════════════════════════════════════════════════
// LEGAL PAGES - /terms and /privacy
//
// Cream, built like /disclosures: the engraved ground, numbered white cards.
// The words live in legal/legalContent.jsx; the in-person event terms in
// legal/eventTerms.jsx, shared with the check-in form at /check-in.
// ═══════════════════════════════════════════════════════════════════

const H = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, letterSpacing: "-.01em" };
const P = { fontSize: "clamp(14px,1.9vw,15.5px)", lineHeight: 1.7, color: C.ink2, margin: 0 };

const LEGAL_CSS = `
  .lg-head { display: flex; align-items: center; gap: 14px; margin-bottom: 14px; }
  .lg-card + .lg-card { margin-top: 12px; }
  .lg-link { color: ${T.gold.ink}; font-weight: 600; text-decoration: underline; text-decoration-color: ${T.gold.fill}88; text-underline-offset: 3px; }
  .lg-list { margin: 0; padding-left: 20px; }
  .lg-list li { margin: 0 0 8px; padding-left: 2px; }
  .lg-list li::marker { color: ${T.gold.fill}; }
  .lg-toc { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px 10px; }
  .lg-toc a { font-size: 13px; font-weight: 600; color: ${C.ink2}; text-decoration: none; padding: 7px 14px; }
`;

function Body({ items }) {
  return items.map((b, j) => {
    const mt = j ? 12 : 0;
    if (b && typeof b === "object" && Array.isArray(b.list)) {
      return <ul key={j} className="lg-list" style={{ ...P, marginTop: mt }}>{b.list.map((li, k) => <li key={k}>{li}</li>)}</ul>;
    }
    return <p key={j} style={{ ...P, marginTop: mt }}>{b}</p>;
  });
}

/* The in-person event terms, set on a tinted panel, numbered 7.1, 7.2 ... */
function EventTerms({ n }) {
  return (
    <div style={{ padding: "16px 18px", borderRadius: 12, background: `linear-gradient(135deg, #FFFFFF 40%, ${T.gold.tint})`, border: `1px solid ${C.ruleLight}`,
      boxShadow: "inset 0 1px 0 rgba(255,255,255,.9)" }}>
      {EVENT_TERMS.map((t, i) => (
        <div key={t.id} style={{ marginTop: i ? 16 : 0 }}>
          <div style={{ fontSize: 14.5, fontWeight: 700, color: C.ink1, marginBottom: 6 }}>
            <span style={{ color: T.gold.ink, marginRight: 8 }}>{n}.{i + 1}</span>{t.title}
          </div>
          <Body items={t.body} />
        </div>
      ))}
    </div>
  );
}

function LegalPage({ title, lede, effective, sections, other }) {
  return (
    <div style={{ background: C.page, minHeight: "100vh", fontFamily: "'DM Sans',sans-serif", color: C.ink1, position: "relative", isolation: "isolate", overflowX: "hidden" }}>
      <link href={FONTS} rel="stylesheet" />
      <style>{CREAM_CSS + LEGAL_CSS}</style>
      <PageTexture />
      <div aria-hidden="true" style={{ position: "absolute", top: -80, left: "50%", transform: "translateX(-50%)", width: "min(1100px,150vw)", height: 560,
        background: `radial-gradient(ellipse at center, ${T.gold.fill}1c 0%, transparent 66%)`, pointerEvents: "none", zIndex: -1 }} />

      <div style={{ maxWidth: 800, margin: "0 auto", padding: "0 20px" }}>
        <Logo style={{ padding: "30px 0 0" }} />

        <header style={{ textAlign: "center", padding: "clamp(30px,5vw,50px) 0 clamp(26px,4vw,38px)" }}>
          <div style={KICKER}>Kriczky Virtus, LLC</div>
          <h1 style={{ ...H, fontSize: "clamp(40px,7.5vw,68px)", lineHeight: 1.04, letterSpacing: "-.02em", margin: "0 0 16px" }}>{title}</h1>
          <p style={{ ...P, fontSize: "clamp(16px,2.4vw,19px)", maxWidth: 580, margin: "0 auto" }}>{lede}</p>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".16em", textTransform: "uppercase", color: C.ink3, marginTop: 18 }}>
            Effective {effective}
          </div>
        </header>

        {sections.map((s, i) => (
          <section key={s.id} id={s.id} className="lg-card" style={{ ...CARD, padding: "clamp(22px,3.6vw,30px) clamp(20px,3.6vw,32px)", scrollMarginTop: 20 }}>
            <div className="lg-head">
              <Num n={String(i + 1).padStart(2, "0")} t={T.gold} size={36} />
              <h2 style={{ ...H, fontSize: "clamp(22px,3vw,27px)", lineHeight: 1.2, margin: 0 }}>{s.title}</h2>
            </div>
            {s.intro && <p style={{ ...P, marginBottom: 12 }}>{s.intro}</p>}
            {s.events ? <EventTerms n={i + 1} /> : <Body items={s.body} />}
          </section>
        ))}

        <div style={{ ...glow(T.gold), padding: "clamp(22px,3.6vw,30px)", margin: "28px 0 clamp(30px,5vw,44px)", textAlign: "center" }}>
          <div style={KICKER}>Related</div>
          <div className="lg-toc">
            {other.map(o => <a key={o.href} href={o.href} className="pbtn" style={{ borderRadius: 999 }}>{o.label}</a>)}
          </div>
        </div>

        <ContactFooter style={{ marginBottom: 56 }} />
      </div>
    </div>
  );
}

export function TermsPage() {
  return <LegalPage title="Terms and Conditions" effective={TERMS_EFFECTIVE} sections={TERMS}
    lede="The ground rules for our website, tools and events, in plain words."
    other={[{ href: "/privacy", label: "Privacy Policy" }, { href: "/disclosures", label: "Disclosures" }]} />;
}

export function PrivacyPage() {
  return <LegalPage title="Privacy Policy" effective={PRIVACY_EFFECTIVE} sections={PRIVACY}
    lede="What we collect, why, who sees it, and how to change your mind."
    other={[{ href: "/terms", label: "Terms and Conditions" }, { href: "/disclosures", label: "Disclosures" }]} />;
}
