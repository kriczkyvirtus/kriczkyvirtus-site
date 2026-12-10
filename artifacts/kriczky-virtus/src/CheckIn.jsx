import { useEffect, useMemo, useRef, useState } from "react";
import PageTexture from "./PageTexture.jsx";
import { C, T, CARD, KICKER, CREAM_CSS, FONTS, Logo, HaloButton } from "./CreamKit.jsx";
import { EVENT_TERMS, EVENT_TERMS_VERSION } from "./legal/eventTerms.jsx";
import { WORKSHOPS } from "./workshopEvents.js";

// ═══════════════════════════════════════════════════════════════════
// EVENT CHECK-IN - /check-in
//
// One page for every in-person event. Attendees check in on their phone (QR
// code at the door) or on a front-desk tablet. Every event term is shown in
// full with its box already ticked; all must stay ticked and the attendee
// types their name to sign. POST /api/check-in keeps the record and emails
// them a copy.
//
//   /check-in                        → the next dated Reinvest or Harvest Workshop
//   /check-in?event=2026q4           → that workshop
//   /check-in?event=happy-hour-2027-01-14&name=Owner%20Happy%20Hour%20-%20Jan%2014
//                                    → any other event, labelled by the link
//
// After a check-in the page resets itself after 20 seconds, so a front-desk
// tablet is ready for the next person. Unlinked and noindex.
// ═══════════════════════════════════════════════════════════════════

const H = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, letterSpacing: "-.01em" };
const P = { fontSize: 15, lineHeight: 1.65, color: C.ink2, margin: 0 };
const RESET_AFTER = 20000;

const CSS = `
  .ci-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  @media (max-width: 560px) { .ci-grid { grid-template-columns: 1fr; } }
  .ci-label { display: block; font-size: 12px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: ${C.ink3}; margin-bottom: 6px; }
  .ci-input { width: 100%; font: 500 16px 'DM Sans',sans-serif; color: ${C.ink1}; padding: 14px 16px; border-radius: 12px; border: 1px solid ${C.rule};
    background: #FFFEFB; box-shadow: inset 0 1px 2px rgba(10,14,20,.05); outline: none; transition: border-color .2s ease, box-shadow .2s ease; }
  .ci-input:focus { border-color: ${T.gold.fill}; box-shadow: inset 0 1px 2px rgba(10,14,20,.05), 0 0 0 3px ${T.gold.fill}33; }
  .ci-input.bad { border-color: ${T.red.fill}; }
  .ci-term { display: flex; gap: 14px; align-items: flex-start; padding: 18px 18px 16px; border-radius: 14px; border: 1px solid ${C.ruleLight};
    background: linear-gradient(135deg,#FFFFFF 50%, ${T.gold.tint}); cursor: pointer; transition: border-color .2s ease, background .2s ease; }
  .ci-term + .ci-term { margin-top: 10px; }
  .ci-term.off { background: #FFFFFF; border-color: ${T.red.fill}88; }
  .ci-box { flex: 0 0 auto; width: 26px; height: 26px; margin-top: 1px; border-radius: 7px; display: flex; align-items: center; justify-content: center;
    border: 1.5px solid ${T.gold.fill}; background: ${C.ink1}; box-shadow: 0 0 12px ${T.gold.fill}55; transition: all .2s ease; }
  .ci-term.off .ci-box { background: #FFFEFB; border-color: ${C.rule}; box-shadow: none; }
  .ci-term input { position: absolute; opacity: 0; width: 1px; height: 1px; }
  .ci-term:has(input:focus-visible) { outline: 3px solid ${T.gold.fill}66; outline-offset: 2px; }
  .ci-sig { width: 100%; font: italic 600 30px 'Cormorant Garamond',serif; color: ${C.ink1}; padding: 6px 4px 8px; border: none;
    border-bottom: 1.5px solid ${C.ink1}; background: transparent; outline: none; }
  .ci-sig::placeholder { color: ${C.ink4}; font-weight: 500; }
`;

function resolveEvent() {
  const q = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
  const id = (q.get("event") || "").trim().toLowerCase();
  const name = (q.get("name") || "").trim().slice(0, 100);
  const workshop = (wid) => WORKSHOPS.find(w => w.id === wid && w.date);
  if (id) {
    const w = workshop(id);
    if (w) return { id, name: "", label: `Reinvest or Harvest Workshop`, when: w.long };
    return { id, name, label: name || "Kriczky Virtus In-Person Event", when: "" };
  }
  /* no event on the link: the next dated workshop (today counts), else the last one */
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
  const dated = WORKSHOPS.filter(w => w.date);
  const w = dated.find(x => x.date >= today) || dated[dated.length - 1];
  return w ? { id: w.id, name: "", label: "Reinvest or Harvest Workshop", when: w.long } : { id: "", name: "", label: "Kriczky Virtus In-Person Event", when: "" };
}

const EMPTY = { firstName: "", lastName: "", email: "", phone: "", business: "", signature: "", website: "" };
const ALL = Object.fromEntries(EVENT_TERMS.map(t => [t.id, true]));

const Tick = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={T.gold.fill} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 12.5 9.5 18 20 6.5" /></svg>
);

export default function CheckIn() {
  const event = useMemo(resolveEvent, []);
  const [f, setF] = useState(EMPTY);
  const [ok, setOk] = useState(ALL);
  const [touched, setTouched] = useState(false);
  const [state, setState] = useState("idle");      /* idle | sending | done | error */
  const [err, setErr] = useState("");
  const [who, setWho] = useState("");
  const top = useRef(null);

  useEffect(() => {
    let robots = document.querySelector('meta[name="robots"]');
    if (!robots) { robots = document.createElement("meta"); robots.name = "robots"; document.head.appendChild(robots); }
    robots.content = "noindex, nofollow";
    return () => robots?.remove();
  }, []);

  const reset = () => { setF(EMPTY); setOk(ALL); setTouched(false); setState("idle"); setErr(""); setWho(""); window.scrollTo({ top: 0, behavior: "smooth" }); };
  useEffect(() => {
    if (state !== "done") return;
    const t = setTimeout(reset, RESET_AFTER);
    return () => clearTimeout(t);
  }, [state]);

  const set = (k) => (e) => setF(s => ({ ...s, [k]: e.target.value }));
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim());
  const missing = {
    firstName: !f.firstName.trim(), lastName: !f.lastName.trim(), email: !email,
    business: !f.business.trim(), signature: f.signature.trim().length < 3,
  };
  const allTicked = EVENT_TERMS.every(t => ok[t.id]);
  const valid = !Object.values(missing).some(Boolean) && allTicked && !!event.id;
  const bad = (k) => touched && missing[k] ? " bad" : "";

  async function submit(e) {
    e.preventDefault();
    setTouched(true);
    if (!valid || state === "sending") return;
    setState("sending"); setErr("");
    try {
      const r = await fetch("/api/check-in", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, eventId: event.id, eventName: event.name, accepted: EVENT_TERMS.filter(t => ok[t.id]).map(t => t.id), termsVersion: EVENT_TERMS_VERSION }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Something went wrong.");
      setWho(f.firstName.trim()); setState("done"); window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (x) {
      setErr(x.message || "Something went wrong. Please try again, or see the front desk."); setState("error");
    }
  }

  const today = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" });

  return (
    <div style={{ background: C.page, minHeight: "100vh", fontFamily: "'DM Sans',sans-serif", color: C.ink1, position: "relative", isolation: "isolate", overflowX: "hidden" }}>
      <link href={FONTS} rel="stylesheet" />
      <style>{CREAM_CSS + CSS}</style>
      <PageTexture />
      <div aria-hidden="true" style={{ position: "absolute", top: -80, left: "50%", transform: "translateX(-50%)", width: "min(1100px,150vw)", height: 560,
        background: `radial-gradient(ellipse at center, ${T.gold.fill}1c 0%, transparent 66%)`, pointerEvents: "none", zIndex: -1 }} />

      <div ref={top} style={{ maxWidth: 720, margin: "0 auto", padding: "0 18px 60px" }}>
        <Logo style={{ padding: "28px 0 0" }} />

        <header style={{ textAlign: "center", padding: "clamp(26px,5vw,42px) 0 clamp(20px,4vw,30px)" }}>
          <div style={KICKER}>{event.label}{event.when ? ` · ${event.when}` : ""}</div>
          <h1 style={{ ...H, fontSize: "clamp(38px,7vw,60px)", lineHeight: 1.05, margin: "0 0 12px" }}>
            {state === "done" ? <>You&rsquo;re checked in{who ? `, ${who}` : ""}.</> : <>Welcome. Let&rsquo;s get you <i style={{ color: T.gold.ink }}>checked in.</i></>}
          </h1>
          {state !== "done" && <p style={{ ...P, fontSize: 16.5, maxWidth: 520, margin: "0 auto" }}>
            About a minute. Fill in your details, read the event terms below, and sign at the bottom.</p>}
        </header>

        {state === "done" ? (
          <div style={{ ...CARD, padding: "clamp(26px,5vw,40px)", textAlign: "center" }}>
            <div style={{ width: 64, height: 64, margin: "0 auto 18px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
              background: C.ink1, boxShadow: `0 0 0 1px ${T.gold.fill}99, 0 0 26px ${T.gold.fill}66` }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={T.gold.fill} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 12.5 9.5 18 20 6.5" /></svg>
            </div>
            <p style={{ ...P, fontSize: 17, maxWidth: 460, margin: "0 auto" }}>
              Grab your name tag and workbook, and find a seat. A copy of the terms you signed is on its way to your email.</p>
            <div style={{ marginTop: 26 }}>
              <button type="button" className="pbtn" onClick={reset}
                style={{ padding: "15px 30px", borderRadius: 999, font: "700 15px 'DM Sans',sans-serif" }}>Check in the next person</button>
            </div>
            <p style={{ fontSize: 12.5, color: C.ink4, margin: "16px 0 0" }}>This page clears itself in a few seconds.</p>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            {/* ─── DETAILS ─── */}
            <section style={{ ...CARD, padding: "clamp(22px,4vw,30px)" }}>
              <div style={{ ...KICKER, marginBottom: 16 }}>Your details</div>
              <div className="ci-grid">
                <label><span className="ci-label">First name</span>
                  <input className={`ci-input${bad("firstName")}`} value={f.firstName} onChange={set("firstName")} autoComplete="given-name" /></label>
                <label><span className="ci-label">Last name</span>
                  <input className={`ci-input${bad("lastName")}`} value={f.lastName} onChange={set("lastName")} autoComplete="family-name" /></label>
                <label><span className="ci-label">Email</span>
                  <input className={`ci-input${bad("email")}`} type="email" inputMode="email" value={f.email} onChange={set("email")} autoComplete="email" autoCapitalize="none" /></label>
                <label><span className="ci-label">Mobile phone <span style={{ textTransform: "none", letterSpacing: 0, fontWeight: 500 }}>(optional)</span></span>
                  <input className="ci-input" type="tel" inputMode="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" /></label>
              </div>
              <label style={{ display: "block", marginTop: 14 }}><span className="ci-label">Business name</span>
                <input className={`ci-input${bad("business")}`} value={f.business} onChange={set("business")} autoComplete="organization" /></label>
              {/* honeypot: hidden from people */}
              <input type="text" name="website" value={f.website} onChange={set("website")} tabIndex={-1} autoComplete="off" aria-hidden="true"
                style={{ position: "absolute", left: -9999, width: 1, height: 1, opacity: 0 }} />
            </section>

            {/* ─── TERMS ─── */}
            <section style={{ ...CARD, padding: "clamp(22px,4vw,30px)", marginTop: 14 }}>
              <div style={{ ...KICKER, marginBottom: 6 }}>Event terms</div>
              <p style={{ ...P, fontSize: 14, marginBottom: 16 }}>
                These apply to every in-person event Kriczky Virtus hosts. Each box is ticked for you. Please read each one; all must stay ticked to check in.</p>
              {EVENT_TERMS.map((t, i) => (
                <label key={t.id} className={`ci-term${ok[t.id] ? "" : " off"}`} style={{ position: "relative" }}>
                  <input type="checkbox" checked={!!ok[t.id]} onChange={() => setOk(s => ({ ...s, [t.id]: !s[t.id] }))} />
                  <span className="ci-box" aria-hidden="true">{ok[t.id] && <Tick />}</span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: "block", fontSize: 15.5, fontWeight: 700, color: C.ink1, marginBottom: 6 }}>
                      <span style={{ color: T.gold.ink, marginRight: 8 }}>{i + 1}.</span>{t.title}</span>
                    {t.body.map((b, j) => <span key={j} style={{ ...P, fontSize: 14, display: "block", marginTop: j ? 8 : 0 }}>{b}</span>)}
                  </span>
                </label>
              ))}
              <p style={{ ...P, fontSize: 13, marginTop: 14 }}>
                Full terms: <a href="/terms" target="_blank" rel="noopener noreferrer" style={{ color: T.gold.ink, fontWeight: 600 }}>Terms and Conditions</a> and{" "}
                <a href="/privacy" target="_blank" rel="noopener noreferrer" style={{ color: T.gold.ink, fontWeight: 600 }}>Privacy Policy</a>.</p>
              {touched && !allTicked && <p style={{ color: T.red.ink, fontSize: 14, margin: "10px 0 0" }}>Every box needs to be ticked to check in.</p>}
            </section>

            {/* ─── SIGNATURE ─── */}
            <section style={{ ...CARD, padding: "clamp(22px,4vw,30px)", marginTop: 14 }}>
              <div style={{ ...KICKER, marginBottom: 6 }}>Sign</div>
              <p style={{ ...P, fontSize: 14, marginBottom: 14 }}>Type your full name. This is your electronic signature on the event terms above.</p>
              <input className="ci-sig" value={f.signature} onChange={set("signature")} placeholder="Your full name" autoComplete="name"
                style={touched && missing.signature ? { borderBottomColor: T.red.fill } : undefined} aria-label="Signature: type your full name" />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: C.ink4, marginTop: 8 }}>
                <span>Signature</span><span>{today}</span>
              </div>

              <div style={{ marginTop: 26 }}>
                <HaloButton type="submit" block disabled={state === "sending"}>{state === "sending" ? "Checking you in..." : "Agree and check in"}</HaloButton>
              </div>
              {touched && !valid && state !== "error" &&
                <p style={{ color: T.red.ink, fontSize: 14, textAlign: "center", margin: "12px 0 0" }}>Please fill in the fields marked in red.</p>}
              {state === "error" && <p style={{ color: T.red.ink, fontSize: 14, textAlign: "center", margin: "12px 0 0" }}>{err}</p>}
            </section>
          </form>
        )}
      </div>
    </div>
  );
}
