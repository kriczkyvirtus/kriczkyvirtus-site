import { useState } from "react";
import { SitePage, SiteNav, SiteFooter, wrap, GoldButton, SoftButton, YOUTUBE, SKOOL } from "./SiteChrome.jsx";
import { C, T, KICKER, HaloButton } from "./CreamKit.jsx";

/* ═══════════════════════════════════════════════════════════════════
   MEDIA - the two pages under "Media" in the nav.
     /media              Socials: where to follow Edward, and what each place is for
     /speaking-request   Book Edward to speak: topics, formats, and a request form
     /podcast-request    Invite Edward onto a podcast: topics, fit, and a request form
   Both forms email Edward through /api/inquiry (Resend), Reply-To set to the sender.
   Copy rules: benefit first, no em dashes, growth-first, every CTA a shine button.
   ═══════════════════════════════════════════════════════════════════ */

const H1 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.02, letterSpacing: "-.02em", margin: 0, fontSize: "clamp(42px,6.4vw,76px)", textWrap: "balance" };
const H2 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.05, letterSpacing: "-.015em", margin: "0 0 14px", fontSize: "clamp(32px,4.6vw,50px)", textWrap: "balance" };
const H3 = { fontFamily: "'Cormorant Garamond',serif", fontWeight: 700, color: C.ink1, lineHeight: 1.15, margin: 0, fontSize: "clamp(22px,2.2vw,26px)" };
const EM = { fontStyle: "italic", fontWeight: 500, color: T.gold.ink };
const P = { fontSize: "clamp(15.5px,2vw,17.5px)", lineHeight: 1.7, color: C.ink2, margin: 0 };
const LABEL = { fontSize: 11, fontWeight: 700, letterSpacing: ".16em", textTransform: "uppercase" };

const Sec = ({ id, children, style }) => (
  <section id={id} style={{ padding: "clamp(40px,6vw,80px) 0", scrollMarginTop: 80, ...style }}>{children}</section>
);

const Portrait = ({ size = 300 }) => (
  <span style={{ display: "block", padding: 8, borderRadius: 28, background: "linear-gradient(180deg,#FFFEFB 0%,#F3ECDF 100%)", border: `1px solid ${T.gold.fill}66`,
    boxShadow: `inset 0 1px 0 rgba(255,255,255,.95), 0 18px 40px rgba(10,14,20,.18), 0 0 30px ${T.gold.fill}2e` }}>
    <img src="/img/edward.jpg" alt="Edward Kriczky" width={size} height={size}
      style={{ width: `min(${size}px, 72vw)`, height: "auto", aspectRatio: "1 / 1", borderRadius: 21, objectFit: "cover", objectPosition: "center 20%", display: "block" }} />
  </span>
);

/* the same marks as the footer's social squares */
const ICON = {
  linkedin: <path fill="currentColor" d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1 4.98 2.12 4.98 3.5zM.22 8.02h4.56V23H.22V8.02zM8.34 8.02h4.37v2.05h.06c.61-1.15 2.1-2.37 4.32-2.37 4.62 0 5.47 3.04 5.47 6.99V23h-4.55v-7.27c0-1.73-.03-3.96-2.41-3.96-2.42 0-2.79 1.89-2.79 3.84V23H8.34V8.02z" />,
  instagram: <g fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" /></g>,
  youtube: <path fill="currentColor" fillRule="evenodd" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9l5.8 3.1-5.8 3.1z" />,
  skool: <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.6-3.4 3-5.4 6-5.4s5.4 2 6 5.4" /><circle cx="17" cy="9" r="2.4" /><path d="M16.2 14.2c2.6.1 4.3 1.9 4.8 4.8" /></g>,
};
const TopicHead = ({ t, i }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
    <span className="tile" style={{ width: 58, height: 58, borderRadius: 16, overflow: "hidden" }}>
      <img src={t.icon} alt="" draggable="false" style={t.full ? { width: "100%", height: "100%", objectFit: "cover", display: "block" } : { width: "68%", height: "68%", display: "block" }} /></span>
    <span className="md-num">{String(i + 1).padStart(2, "0")}</span>
  </div>
);
/* Skool's wordmark, drawn in its own letter colours, for the community card */
const SkoolMark = () => (
  <span className="md-mark" style={{ color: "inherit" }}>
    <svg width="46" height="20" viewBox="0 0 92 40" aria-label="Skool" role="img">
      {[["s", "#2C5BE8"], ["k", "#E5463B"], ["o", "#F5B400"], ["o", "#2C9BEA"], ["l", "#E5463B"]].map(([ch, col], i) => (
        <text key={i} x={[2, 19, 39, 60, 80][i]} y="30" fill={col} fontFamily="'DM Sans', Arial, sans-serif" fontWeight="800" fontSize="32">{ch}</text>
      ))}
    </svg>
  </span>
);
const Mark = ({ k, size = 26 }) => k === "skool" ? <SkoolMark /> : (
  <span className="md-mark"><svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">{ICON[k]}</svg></span>
);

const CHANNELS = [
  { k: "youtube", name: "YouTube", handle: "@EdwardKriczky", href: YOUTUBE, cta: "Watch on YouTube",
    t: "Full trainings and case study breakdowns",
    d: "Work through the same frameworks the workshop uses, on your own time. So you can fix the next thing in the business without waiting for a seat." },
  { k: "linkedin", name: "LinkedIn", handle: "Edward Kriczky", href: "https://www.linkedin.com/in/edwardkriczky/", cta: "Follow on LinkedIn",
    t: "Short lessons for owners, every week",
    d: "One idea at a time on growing the business and building wealth outside it. So the right question is already in your head before the big decision shows up." },
  { k: "instagram", name: "Instagram", handle: "@edwardkriczky", href: "https://www.instagram.com/edwardkriczky", cta: "Follow on Instagram",
    t: "Quick ideas and the workshop room",
    d: "Bite-sized takeaways and a look inside the workshops. So you can see how other owners think through the same choices you are facing." },
  { k: "skool", name: "Skool", handle: "The Virtus Collective", href: SKOOL, cta: "Join the community",
    t: "Learn alongside owners at your stage",
    d: "A community for owners working on the business and their wealth at the same time. So you are not figuring out every stage of growth alone." },
];

/* ═══════════════════ /media ═══════════════════ */

export function MediaPage() {
  return (
    <SitePage css={CSS}>
      <SiteNav current="Media" />

      <Sec style={{ paddingTop: "clamp(34px,5vw,70px)" }}>
        <div style={{ ...wrap, maxWidth: 1180, display: "flex", gap: "clamp(28px,5vw,72px)", alignItems: "center" }} className="md-split">
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
            <div style={KICKER}>Media</div>
            <h1 style={H1}>Learn with Edward, <span style={EM}>wherever you are</span></h1>
            <p style={{ ...P, fontSize: "clamp(17px,2.2vw,20px)", marginTop: 22, maxWidth: 600 }}>
              Free lessons on aligning your business strategy, wealth strategy and tax strategy, in the places you already spend time. So you keep making better decisions between workshops, not just on the day.
            </p>
          </div>
          <div style={{ flex: "0 0 auto" }} className="md-photo"><Portrait size={300} /></div>
        </div>
      </Sec>

      <Sec style={{ paddingTop: 0 }}>
        <div style={{ ...wrap, maxWidth: 1180 }}>
          <div className="md-grid">
            {CHANNELS.map(c => (
              <div key={c.k} className="md-card">
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <Mark k={c.k} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16, color: C.ink1 }}>{c.name}</div>
                    <div style={{ fontSize: 13.5, color: C.ink3 }}>{c.handle}</div>
                  </div>
                </div>
                <div style={{ ...H3, margin: "20px 0 8px" }}>{c.t}</div>
                <p style={{ ...P, fontSize: 15.5, marginBottom: 22 }}>{c.d}</p>
                <div style={{ marginTop: "auto" }}>
                  <SoftButton href={c.href} small block target="_blank" rel="noopener noreferrer">{c.cta}</SoftButton>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Sec>

      <Sec style={{ paddingTop: 0 }}>
        <div style={{ ...wrap, maxWidth: 1080 }}>
          <div className="md-band">
            <div style={{ flex: "1 1 0", minWidth: 0 }}>
              <div style={{ ...KICKER, color: T.gold.fill }}>Speaking and podcasts</div>
              <h2 style={{ ...H2, color: "#F5F1E8" }}>Want Edward <span style={{ ...EM, color: T.gold.fill }}>in front of your owners?</span></h2>
              <p style={{ ...P, color: "#B7BFCB" }}>Keynotes, workshops and panels for owner groups and associations, and podcast conversations for shows with an owner audience. So your members and listeners leave with something they can use on Monday.</p>
            </div>
            <div style={{ flex: "0 0 auto", display: "flex", flexDirection: "column", gap: 12 }}>
              <GoldButton href="/speaking-request" block>Book Edward to Speak</GoldButton>
              <GoldButton href="/podcast-request" block>Invite Edward to a Podcast</GoldButton>
            </div>
          </div>
        </div>
      </Sec>

      <SiteFooter />
    </SitePage>
  );
}

/* ═══════════════════ /speaking-request ═══════════════════ */

const TOPICS = [
  { icon: "/icons/reinvest-harvest/c1.png", t: "Reinvest or Harvest?", d: "Where an owner’s next dollar of profit should go, and why splitting it on gut feel quietly costs both the business and the owner. Your audience leaves knowing which way their next dollar should go, and what to fix first." },
  { icon: "/icons/reinvest-harvest/c5.png", t: "80% of your net worth, in one place", d: "Why most owners’ wealth sits inside the business, and how business, wealth and tax strategy work better as one plan. Your audience leaves with a clearer picture of what they’ve actually built, and what to do about it." },
  { icon: "/icons/reinvest-harvest/c3.png", t: "Find the constraint before you fund the fix", d: "Leads, sales or delivery: how to tell which one is really capping growth before spending on the wrong one. Your audience stops paying for problems they don’t have yet." },
  { icon: "/img/onepagers/icon-moats.png", full: true, t: "Building a business worth owning", d: "The drivers that make growth easier at every stage instead of harder and riskier, and how to measure them. Your audience leaves with a short list of what makes their business stronger." },
];
const FORMATS = ["Keynote (30–60 minutes)", "Hands-on workshop (half day)", "Panel or fireside chat", "Virtual session or webinar", "Not sure yet"];
const AUDIENCES = ["Business owners", "Chamber or business association", "Peer advisory group", "Clients of a CPA, law or banking firm", "Industry or trade group", "Other"];
const SIZES = ["Under 25", "25–75", "75–200", "200+"];
const BUDGETS = ["Paid speaking fee", "Travel covered only", "No budget yet", "Prefer to discuss"];

const Label = ({ children, req }) => (
  <div style={{ fontSize: 12.5, fontWeight: 600, color: C.ink2, marginBottom: 7 }}>{children}{req && <span style={{ color: T.gold.ink }}> *</span>}</div>
);
const inputStyle = { width: "100%", padding: "14px 16px", borderRadius: 10, background: "#FFFFFF", border: `1px solid ${C.rule}`, color: C.ink1, fontSize: 16,
  fontFamily: "'DM Sans', sans-serif", outline: "none", boxSizing: "border-box", colorScheme: "light" };
const CHEVRON = "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%236B6459' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E";

/* One request form for speaking and podcast invitations. Each field: [key, label, kind, options/placeholder, required].
   Answers go to /api/inquiry, which emails Edward (Resend) with Reply-To set to the sender. */
/* Where the visitor came from (?utm_source=...&utm_campaign=...), passed on to ActiveCampaign and the lead sheet. */
const utmFromUrl = () => {
  try { const q = new URLSearchParams(window.location.search); return { utmSource: q.get("utm_source") || "", utmCampaign: q.get("utm_campaign") || "" }; }
  catch { return {}; }
};

export function RequestForm({ kind, heading, fields, button, consents = [], detailsHint = "What your audience is wrestling with, timing, and anything else that helps us tailor it.", note = "Your details go straight to Edward and are used only to reply to this request.", thanks = null }) {
  const blank = Object.fromEntries([["kind", kind], ["website", ""], ["details", ""], ...fields.map(([k]) => [k, ""]), ...consents.map(([k]) => [k, ""])]);
  const [f, setF] = useState(blank);
  const [state, setState] = useState("idle");      /* idle | sending | sent | error */
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const field = ([k, label, type, extra, req]) => (
    <div key={k}><Label req={req}>{label}</Label>
      {type === "select"
        ? <select value={f[k]} onChange={set(k)} className="md-in"
            style={{ ...inputStyle, appearance: "none", WebkitAppearance: "none", paddingRight: 46, cursor: "pointer", color: f[k] ? C.ink1 : C.ink3,
              backgroundImage: `url("${CHEVRON}")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 18px center", backgroundSize: "14px 14px" }}>
            <option value="">Select one</option>
            {extra.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        : <input value={f[k]} onChange={set(k)} className="md-in" style={inputStyle} type={type || "text"} required={req}
            placeholder={typeof extra === "string" ? extra : undefined}
            autoComplete={{ name: "name", email: "email", phone: "tel", organization: "organization" }[k]} />}
    </div>
  );

  const submit = async (e) => {
    e.preventDefault();
    setState("sending"); setErr("");
    try {
      const r = await fetch("/api/inquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, ...utmFromUrl() }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Something went wrong. Please email ekriczky@kriczkyvirtus.com.");
      setState("sent");
    } catch (x) {
      setErr(/^Missing|^Invalid email|^Please agree/.test(x.message) ? "Please answer every question marked with a star, with a valid email." : x.message);
      setState("error");
    }
  };

  if (state === "sent") return (
    <div className="md-form" style={{ textAlign: "center", padding: "48px 32px" }}>
      <div style={{ ...H3, fontSize: 32, marginBottom: 10 }}>Thank you, <span style={EM}>it’s on its way.</span></div>
      <p style={{ ...P, maxWidth: 460, margin: "0 auto" }}>{thanks || <>Edward will reply to you personally at {f.email}.</>}</p>
    </div>
  );

  return (
    <form className="md-form" onSubmit={submit}>
      <div style={{ ...LABEL, color: T.gold.ink, marginBottom: 18 }}>{heading}</div>
      <div className="md-two">{fields.map(field)}</div>
      <div style={{ marginTop: 18 }}>
        <Label>Anything else we should know?</Label>
        <textarea value={f.details} onChange={set("details")} rows={4} className="md-in" style={{ ...inputStyle, resize: "vertical", lineHeight: 1.55 }}
          placeholder={detailsHint} />
      </div>
      {consents.map(([k, q]) => (
        <div key={k} className="md-consent">
          <p>{q}<span style={{ color: T.gold.ink }}> *</span></p>
          <label className={`md-yes${f[k] === "yes" ? " on" : ""}`}>
            <input type="checkbox" required checked={f[k] === "yes"} onChange={(e) => setF({ ...f, [k]: e.target.checked ? "yes" : "" })} />
            <span className="md-box" aria-hidden="true">{f[k] === "yes" && <svg width="12" height="12" viewBox="0 0 20 20"><path d="M4.5 10.5L8.3 14.2L15.5 6.5" stroke={T.gold.ink} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>}</span>
            Yes, I agree
          </label>
        </div>
      ))}
      {/* people never see this; bots fill it in */}
      <input value={f.website} onChange={set("website")} tabIndex={-1} autoComplete="off" aria-hidden="true" name="website"
        style={{ position: "absolute", left: -9999, width: 1, height: 1, opacity: 0 }} />
      {state === "error" && <p role="alert" style={{ color: T.red.ink, fontSize: 14.5, fontWeight: 600, margin: "18px 0 0" }}>{err}</p>}
      <div style={{ marginTop: 24 }}>
        <HaloButton block size={17.5} type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending..." : button}</HaloButton>
      </div>
      <p style={{ fontSize: 12.5, lineHeight: 1.6, color: C.ink3, margin: "12px 0 0", textAlign: "center" }}>{note}</p>
    </form>
  );
}

const SPEAKING_FIELDS = [
  ["name", "Your name", "text", null, true], ["email", "Email", "email", null, true],
  ["phone", "Phone", "tel"], ["organization", "Organization", "text", null, true],
  ["role", "Your role", "text", "e.g. Program director"], ["eventName", "Event name", "text", null, true],
  ["eventDate", "Event date", "text", "A date or a month is fine"], ["location", "Location", "text", "City, venue, or virtual"],
  ["format", "Format", "select", FORMATS], ["audience", "Who’s in the audience", "select", AUDIENCES],
  ["audienceSize", "Audience size", "select", SIZES], ["topic", "Topic", "select", [...TOPICS.map(t => t.t), "Something tailored to our group"]],
  ["budget", "Speaker budget", "select", BUDGETS], ["heard", "How did you hear about Edward?"],
];
const PODCAST_FIELDS = [
  ["name", "Your name", "text", null, true], ["email", "Email", "email", null, true],
  ["podcastName", "Podcast name", "text", null, true], ["podcastUrl", "Link to the show", "text", "Apple, Spotify, YouTube or your site", true],
  ["role", "Your role", "text", "Host, producer...", true], ["phone", "Phone", "tel", null, true],
  ["audience", "Who listens", "select", ["Business owners", "Entrepreneurs and founders", "Executives and leaders", "Advisors (CPAs, attorneys, bankers)", "A specific industry", "Other"], true],
  ["audienceSize", "Downloads per episode", "select", ["Under 500", "500–2,500", "2,500–10,000", "10,000+", "Just launching"], true],
  ["format", "Format", "select", ["Remote, video", "Remote, audio only", "In person", "Flexible"], true], ["recordingDate", "Ideal recording date", "text", "A date or a month is fine", true],
  ["topic", "Topic you’d like Edward to cover", "text", "Type your topic or angle", true], ["heard", "How did you hear about Edward?", "text", null, true],
];
/* Edward's media terms, asked on every podcast request (worded after Acquisition.com's). */
const PODCAST_CONSENTS = [
  ["consentPresence", "Do you agree that Kriczky Virtus can have media presence during the podcast, with permission to use footage on Edward Kriczky’s and Kriczky Virtus’s social media accounts?"],
  ["consentFootage", "Do you agree to share the raw footage from the podcast recording with our team after the podcast is complete, and give permission for us to use that footage on Edward Kriczky’s and Kriczky Virtus’s social media accounts?"],
  ["consentApproval", "We require final approval of all content (pre- and post-interview materials) that has Edward Kriczky’s name, image and likeness attached to it. Do you agree?"],
];

export function SpeakingRequestPage() {
  return (
    <SitePage css={CSS}>
      <SiteNav current="Media" />

      <Sec style={{ paddingTop: "clamp(34px,5vw,70px)" }}>
        <div style={{ ...wrap, maxWidth: 1180, display: "flex", gap: "clamp(28px,5vw,72px)", alignItems: "center" }} className="md-split">
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
            <div style={KICKER}>Speaking requests</div>
            <h1 style={H1}>Give your owners <span style={EM}>a plan, not just a talk</span></h1>
            <p style={{ ...P, fontSize: "clamp(17px,2.2vw,20px)", marginTop: 22, maxWidth: 620 }}>
              Edward speaks to business owners about where their next dollar of profit should go, and how to get the business, their wealth and their taxes working as one plan. So your audience leaves with a decision they can make on Monday, not a page of notes they never open again.
            </p>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 30 }} className="md-ctas">
              <HaloButton href="#request">Request Edward for Your Event</HaloButton>
            </div>
          </div>
          <div style={{ flex: "0 0 auto" }} className="md-photo"><Portrait size={320} /></div>
        </div>
      </Sec>

      <Sec style={{ paddingTop: 0 }}>
        <div style={{ ...wrap, maxWidth: 1180 }}>
          <div style={KICKER}>Topics</div>
          <h2 style={H2}>Talks built around <span style={EM}>the decisions owners actually face</span></h2>
          <div className="md-topics">
            {TOPICS.map((t, i) => (
              <div key={t.t} className="md-card">
                <TopicHead t={t} i={i} />
                <div style={{ ...H3, margin: "6px 0 10px" }}>{t.t}</div>
                <p style={{ ...P, fontSize: 15.5 }}>{t.d}</p>
              </div>
            ))}
          </div>
          <p style={{ ...P, fontSize: 15, color: C.ink3, marginTop: 18 }}>Every talk is tailored to the group: the industries in the room, their stage, and the questions they bring.</p>
        </div>
      </Sec>

      <Sec style={{ paddingTop: 0 }}>
        <div style={{ ...wrap, maxWidth: 1180 }} className="md-req">
          <div className="md-about">
            <div style={KICKER}>About Edward</div>
            <div style={{ ...H3, fontSize: 30, marginBottom: 12 }}>Edward Kriczky, <span style={{ color: T.gold.ink }}>CEPA&reg;</span></div>
            <p style={{ ...P, fontSize: 15.5 }}>Founder of Kriczky Virtus. Edward started as an aerospace engineer, co-leading a team of 25, before building his own business. He now helps owners doing $1M–$10M+ a year align their business strategy, wealth strategy and tax strategy, one 90-day sprint at a time, and runs the Reinvest or Harvest Workshops.</p>
            <div style={{ ...LABEL, color: C.ink3, margin: "26px 0 10px" }}>Formats</div>
            <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {FORMATS.slice(0, 4).map(x => <li key={x} className="md-li">{x}</li>)}
            </ul>
          </div>
          <div id="request" style={{ scrollMarginTop: 90 }}><RequestForm kind="speaking" heading="Tell us about your event" fields={SPEAKING_FIELDS} button="Send Speaking Request" /></div>
        </div>
      </Sec>

      <SiteFooter />
    </SitePage>
  );
}

/* ═══════════════════ /podcast-request ═══════════════════ */

export function PodcastRequestPage() {
  return (
    <SitePage css={CSS}>
      <SiteNav current="Media" />

      <Sec style={{ paddingTop: "clamp(34px,5vw,70px)" }}>
        <div style={{ ...wrap, maxWidth: 1180, display: "flex", gap: "clamp(28px,5vw,72px)", alignItems: "center" }} className="md-split">
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
            <div style={KICKER}>Podcast requests</div>
            <h1 style={H1}>A conversation your listeners <span style={EM}>can act on Monday</span></h1>
            <p style={{ ...P, fontSize: "clamp(17px,2.2vw,20px)", marginTop: 22, maxWidth: 620 }}>
              Edward talks with owners about where their next dollar of profit should go, and how to get the business, their wealth and their taxes working as one plan. So your listeners come away with a decision to make, not just a good episode.
            </p>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 30 }} className="md-ctas">
              <HaloButton href="#request">Invite Edward to Your Show</HaloButton>
            </div>
          </div>
          <div style={{ flex: "0 0 auto" }} className="md-photo"><Portrait size={320} /></div>
        </div>
      </Sec>

      <Sec style={{ paddingTop: 0 }}>
        <div style={{ ...wrap, maxWidth: 1180 }}>
          <div style={KICKER}>Conversations Edward can lead</div>
          <h2 style={H2}>Topics owners <span style={EM}>lean in for</span></h2>
          <div className="md-topics">
            {TOPICS.map((t, i) => (
              <div key={t.t} className="md-card">
                <TopicHead t={t} i={i} />
                <div style={{ ...H3, margin: "6px 0 10px" }}>{t.t}</div>
                <p style={{ ...P, fontSize: 15.5 }}>{t.d.replace(/Your audience leaves/g, "Your listeners leave").replace(/Your audience stops/g, "Your listeners stop").replace(/Your audience/g, "Your listeners")}</p>
              </div>
            ))}
          </div>
        </div>
      </Sec>

      <Sec style={{ paddingTop: 0 }}>
        <div style={{ ...wrap, maxWidth: 1180 }} className="md-req">
          <div className="md-about">
            <div style={KICKER}>About Edward</div>
            <div style={{ ...H3, fontSize: 30, marginBottom: 12 }}>Edward Kriczky, <span style={{ color: T.gold.ink }}>CEPA&reg;</span></div>
            <p style={{ ...P, fontSize: 15.5 }}>Founder of Kriczky Virtus. Edward started as an aerospace engineer, co-leading a team of 25, before building his own business. He now helps owners doing $1M–$10M+ a year align their business strategy, wealth strategy and tax strategy, one 90-day sprint at a time, and runs the Reinvest or Harvest Workshops.</p>
            <div style={{ ...LABEL, color: C.ink3, margin: "26px 0 10px" }}>A good fit for shows about</div>
            <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {["Running and growing a business", "Entrepreneurship and leadership", "Personal finance for business owners", "Industry shows with an owner audience"].map(x => <li key={x} className="md-li">{x}</li>)}
            </ul>
          </div>
          <div id="request" style={{ scrollMarginTop: 90 }}><RequestForm kind="podcast" heading="Tell us about your show" fields={PODCAST_FIELDS} consents={PODCAST_CONSENTS} button="Send Podcast Request" /></div>
        </div>
      </Sec>

      <SiteFooter />
    </SitePage>
  );
}

const CSS = `
  .md-mark { width: 52px; height: 52px; border-radius: 14px; display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; color: ${T.gold.ink};
    background: linear-gradient(180deg,#FFFEFB 0%,#F7F2E8 100%); border: 1px solid ${T.gold.fill}88;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.9), 0 1px 2px rgba(10,14,20,.06), 0 10px 22px rgba(10,14,20,.12); transition: color .25s ease, box-shadow .25s ease; }
  .md-grid { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 22px; }
  .md-topics { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 20px; margin-top: 26px; }
  .md-card { display: flex; flex-direction: column; background: #fff; border: 1px solid ${C.rule}; border-radius: 18px; padding: 24px 24px 24px;
    box-shadow: 0 1px 2px rgba(10,14,20,.04), 0 12px 28px rgba(10,14,20,.07); transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease; }
  @media (hover: hover) and (pointer: fine) {
    .md-card:hover { transform: translateY(-3px); border-color: ${T.gold.fill}99; box-shadow: 0 0 26px ${T.gold.fill}33, 0 16px 34px rgba(10,14,20,.09); }
    .md-card:hover .md-mark { box-shadow: inset 0 1px 0 rgba(255,255,255,.9), 0 0 22px ${T.gold.fill}66, 0 10px 22px rgba(10,14,20,.12); }
  }
  .md-num { font-family: 'Playfair Display',serif; font-weight: 700; font-size: 30px; color: transparent; -webkit-text-stroke: 1px ${T.gold.fill}; transition: color .3s ease, -webkit-text-stroke-color .3s ease, text-shadow .3s ease; }
  @media (hover: hover) and (pointer: fine) { .md-card:hover .md-num { color: ${T.cyan.fill}; -webkit-text-stroke-color: ${T.cyan.ink}; text-shadow: 0 0 14px ${T.cyan.fill}aa; } }
  .md-band { display: flex; gap: 28px 44px; align-items: center; flex-wrap: wrap; padding: clamp(30px,4.6vw,52px) clamp(24px,4.6vw,56px); border-radius: 24px;
    background: ${"linear-gradient(160deg,#141B26 0%,#0A0E14 72%)"}; box-shadow: 0 0 0 1px rgba(200,162,78,.35), 0 24px 50px rgba(10,14,20,.22); }
  .md-req { display: grid; grid-template-columns: minmax(0,.8fr) minmax(0,1.2fr); gap: clamp(28px,4vw,56px); align-items: start; }
  .md-form { position: relative; background: linear-gradient(180deg,#FFFEFB 0%,#F7F1E4 100%); border: 1px solid ${T.gold.fill}88; border-radius: 22px;
    padding: clamp(22px,3.4vw,36px); box-shadow: inset 0 1px 0 rgba(255,255,255,.9), 0 0 30px ${T.gold.fill}22, 0 16px 34px rgba(10,14,20,.1); }
  .md-two { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 18px; }
  .md-in:focus { border-color: ${T.gold.fill}aa !important; box-shadow: 0 0 0 3px ${T.gold.fill}22; }
  .md-consent { margin-top: 18px; padding: 14px 16px; border-radius: 12px; background: #fff; border: 1px solid ${C.rule}; }
  .md-consent p { margin: 0 0 10px; font-size: 14.5px; line-height: 1.55; color: ${C.ink1}; font-weight: 500; }
  .md-yes { display: inline-flex; align-items: center; gap: 10px; cursor: pointer; font-size: 14.5px; font-weight: 600; color: ${C.ink2}; position: relative; }
  .md-yes input { position: absolute; opacity: 0; width: 1px; height: 1px; }
  .md-box { width: 22px; height: 22px; border-radius: 7px; border: 1.5px solid ${C.rule}; background: #fff; display: inline-flex; align-items: center; justify-content: center; transition: border-color .2s ease, box-shadow .2s ease; }
  .md-yes.on .md-box { border-color: ${T.gold.fill}; box-shadow: 0 0 10px ${T.gold.fill}55; }
  .md-yes input:focus-visible + .md-box { box-shadow: 0 0 0 3px ${T.gold.fill}44; }
  .md-li { position: relative; padding: 0 0 10px 24px; font-size: 15.5px; color: ${C.ink2}; }
  .md-li::before { content: ""; position: absolute; left: 2px; top: 8px; width: 8px; height: 8px; border-radius: 50%; background: ${T.gold.fill}; box-shadow: 0 0 8px ${T.gold.fill}aa; }
  @media (max-width: 900px) {
    .md-split { flex-direction: column-reverse !important; align-items: flex-start !important; }
    .md-req { grid-template-columns: 1fr; }
  }
  @media (max-width: 640px) {
    .md-grid, .md-topics, .md-two { grid-template-columns: 1fr; }
    .md-ctas > * { width: 100%; }
    .md-photo { align-self: center; }
  }
`;

export { CSS as MEDIA_CSS };
