// api/lead-capture.js
// Vercel serverless function for lead capture + roadmap generation

const React = require("react");
const ReactDOMServer = require("react-dom/server");
const crypto = require("crypto");
const { appendLead } = require("../lib/sheets");
const { sendResultsEmail, sendCohortConfirmationEmail } = require("../lib/email");
const { syncContact } = require("../lib/activecampaign");
const { makeReportToken, writeReport } = require("../lib/reinvest-harvest-reports");
const valueDriversReports = require("../lib/value-drivers-reports");
const { WORKSHOP_DATES, ID_PATTERN, KINDS } = require("../lib/workshop-events");
const { sendLeadAlert, scheduleUnfinishedAlert, cancelUnfinishedAlert } = require("../lib/lead-alert");

const VALUE_DRIVER_KEYS = [
  "marketPosition", "revenueQuality", "financialPerformance", "customerConcentration", "managementTeam",
  "documentation", "contingency", "financialInfra", "revPredictability", "succession",
];

async function isUnsubscribed(email) {
  const { google } = require("googleapis");
  const credentials = JSON.parse(process.env.GOOGLE_SHEETS_CREDENTIALS);
  const auth = new google.auth.GoogleAuth({ credentials, scopes: ["https://www.googleapis.com/auth/spreadsheets"] });
  const sheets = google.sheets({ version: "v4", auth });
  const unsubscribed = await sheets.spreadsheets.values.get({
    spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID,
    range: "'Unsubscribed'!B:B",
  });
  return (unsubscribed.data.values || []).flat().map(value => String(value).toLowerCase()).includes(email.toLowerCase());
}

async function sendValueDriversEmail(data) {
  if (await isUnsubscribed(data.email)) {
    console.log(`[Email] Skipping Value Drivers send to ${data.email} — on unsubscribe list`);
    return { skipped: true };
  }
  const { renderResultsEmail } = await import("../lib/value-drivers-results-email.js");
  const rendered = renderResultsEmail(data);
  const { Resend } = require("resend");
  return new Resend(process.env.RESEND_API_KEY).emails.send({
    from: "Edward Kriczky <growth@kriczkyvirtus.com>",
    replyTo: "ekriczky@kriczkyvirtus.com",
    to: data.email,
    subject: rendered.subject,
    html: rendered.html,
    text: rendered.text,
  });
}

async function sendReinvestHarvestEmail(data) {
  const { google } = require("googleapis");
  const credentials = JSON.parse(process.env.GOOGLE_SHEETS_CREDENTIALS);
  const auth = new google.auth.GoogleAuth({ credentials, scopes: ["https://www.googleapis.com/auth/spreadsheets"] });
  const sheets = google.sheets({ version: "v4", auth });
  const unsubscribed = await sheets.spreadsheets.values.get({
    spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID,
    range: "'Unsubscribed'!B:B",
  });
  const emails = (unsubscribed.data.values || []).flat().map(value => String(value).toLowerCase());
  if (emails.includes(data.email.toLowerCase())) {
    console.log(`[Email] Skipping Reinvest or Harvest send to ${data.email} — on unsubscribe list`);
    return { skipped: true };
  }

  const { renderResultsEmail } = await import("../lib/reinvest-harvest-results-email.js");
  const rendered = renderResultsEmail(data);
  const { Resend } = require("resend");
  return new Resend(process.env.RESEND_API_KEY).emails.send({
    from: "Edward Kriczky <growth@kriczkyvirtus.com>",
    replyTo: "ekriczky@kriczkyvirtus.com",
    to: data.email,
    subject: rendered.subject,
    html: rendered.html,
    text: rendered.text,
  });
}

function utmsFromReferer(req) {
  const referer = req.headers?.referer || req.headers?.referrer;
  if (!referer) return {};
  try {
    const url = new URL(referer);
    return {
      utmSource: url.searchParams.get("utm_source") || null,
      utmCampaign: url.searchParams.get("utm_campaign") || null,
    };
  } catch {
    return {};
  }
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { name, email, tool, summary, answers, timestamp, utmSource, utmCampaign, revenueBand, partial } = req.body;
    const { scores: submittedScores, totalScore: submittedTotalScore, maxScore, band: resultBand } = req.body;
    const isPartial = partial === true;
    const { revenueRange, ownership, tierInterest, businessConstraint, timeline, reason } = req.body;
    const refererUtms = (tool === "reinvest-harvest" || tool === "value-drivers") ? utmsFromReferer(req) : {};
    const resolvedUtmSource = utmSource || refererUtms.utmSource || null;
    const resolvedUtmCampaign = utmCampaign || refererUtms.utmCampaign || null;
    const sheetsAnswers = tool === "cohort-waitlist"
      ? { revenueRange, ownership, tierInterest, businessConstraint, timeline, reason }
      : (answers || {});

    console.log("[Lead] businessName:", req.body.businessName);
    const constraintId = summary?.constraintId;
    const revenue = summary?.revenue;
    const categories = summary?.categories;
    const totalScore = summary?.totalScore;

    if (tool === "workshop-registration") {
      /* kind: "seat" (default - goes on to the $250 Stripe deposit), "client" (existing
         client via the private link, no deposit), "priority" (a quarter with no date yet,
         no deposit) or "waitlist" (a full date). See lib/workshop-events.js. */
      const { firstName, lastName, phone, company, printName, revenue, outcome, appetite } = req.body;
      const kind = req.body.kind || "seat";
      /* Where the sign-up came from: the utm_* and ref= on the link they arrived by (a CPA
         one-pager's QR / button, the flyer, an email). Sent by the page; cleaned here. */
      const tidy = (v) => (typeof v === "string" ? v.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 60) : "") || null;
      const attribution = { utmSource: tidy(req.body.utmSource), utmMedium: tidy(req.body.utmMedium),
        utmCampaign: tidy(req.body.utmCampaign), ref: tidy(req.body.ref) };
      const workshopId = req.body.workshopId || null;
      if (!KINDS.includes(kind)) {
        return res.status(400).json({ error: "Invalid workshop registration details" });
      }
      const short = kind === "priority" || kind === "waitlist";
      const required = short
        ? { firstName, lastName, email, phone, company, revenue }
        : { firstName, lastName, email, phone, company, printName, revenue, outcome, appetite };
      if (Object.values(required).some(value => typeof value !== "string" || !value.trim())) {
        return res.status(400).json({ error: "All workshop registration fields are required" });
      }
      const fullName = `${firstName.trim()} ${lastName.trim()}`;
      if ((!short && printName.trim() !== fullName) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return res.status(400).json({ error: "Invalid workshop registration details" });
      }
      const revenueBands = ["Under $500K", "$500K – $1M", "$1M – $3M", "$3M – $10M", "$10M+"];
      if (!revenueBands.includes(revenue)) {
        return res.status(400).json({ error: "Invalid revenue band" });
      }
      if (workshopId !== null && (!ID_PATTERN.test(workshopId) || !(workshopId in WORKSHOP_DATES))) {
        return res.status(400).json({ error: "Unknown workshop" });
      }
      if (kind !== "seat" && !workshopId) {
        return res.status(400).json({ error: "Unknown workshop" });
      }
      const workshopDate = workshopId ? WORKSHOP_DATES[workshopId] : null;
      if ((kind === "client" || kind === "waitlist") && !workshopDate) {
        return res.status(400).json({ error: "That workshop doesn't have a date yet" });
      }
      if (kind === "priority" && workshopDate) {
        return res.status(400).json({ error: "That workshop already has a date" });
      }
      /* The private client link carries a code; only a matching code skips the deposit. */
      if (kind === "client") {
        const code = process.env.WORKSHOP_CLIENT_CODE;
        if (!code || req.body.clientCode !== code) {
          return res.status(403).json({ error: "This client link isn't valid. Please contact Edward." });
        }
      }
      try {
        await appendLead({
          name: fullName, firstName: firstName.trim(), lastName: lastName.trim(),
          email: email.trim(), phone: phone.trim(), businessName: company.trim(),
          tool, printName: short ? "" : fullName, revenueBand: revenue,
          outcome: outcome || "", appetite: appetite || "",
          kind, workshopId: workshopId || "",
          summary: {}, answers: {}, timestamp: new Date().toISOString(),
          ...attribution,
        });
        await syncContact({
          name: fullName, email: email.trim(), phone: phone.trim(), tool,
          revenueBand: revenue, outcome, appetite, businessName: company.trim(),
          ...(workshopId ? { kind, workshopId, workshopDate } : {}),
          utmSource: attribution.utmSource, utmCampaign: attribution.utmCampaign, ref: attribution.ref,
        });
      } catch (registrationError) {
        console.error("[Workshop] Registration capture failed:", registrationError);
        return res.status(503).json({ error: "Registration could not be saved. Please try again." });
      }
      /* Tell Edward - best effort, never fails the registration (lib/workshop-alert.js). */
      await require("../lib/workshop-alert").sendWorkshopAlert({
        kind, workshopId, workshopDate, name: fullName, company: company.trim(),
        email: email.trim(), phone: phone.trim(), revenue, outcome: outcome || "", appetite: appetite || "",
        ...attribution,
      });
      return res.status(200).json({ success: true });
    }

    /* Owners' Roundtable form (/roundtable): see lib/roundtable.js */
    if (tool === "roundtable-registration") {
      const result = await require("../lib/roundtable").register(req.body);
      return res.status(result.status).json(result.body);
    }

    if (!name || !email) {
      return res.status(400).json({ error: "Missing required fields: name, email" });
    }

    // ── VALUE DRIVERS (/tools/wmbw and /workshop-rh/value-drivers) ─────────────
    // Two doors share one branch. `door` decides tags and where the email points:
    //   site     → website lead, partial capture at step 1, call page next
    //   workshop → pre-work for a ticket-holder: no Website Lead tag (keeps them
    //              out of the sales nurture), no partial capture, VSL page next
    if (tool === "value-drivers") {
      const door = req.body.door === "workshop" ? "workshop" : "site";
      const { first, last, company, phone } = req.body;

      if (partial === true) {
        if (door !== "site") return res.status(200).json({ success: true });
        const required = { first, last, company, email, phone };
        const missing = Object.entries(required)
          .filter(([, value]) => value === undefined || value === null || String(value).trim() === "")
          .map(([key]) => key);
        if (missing.length) {
          return res.status(400).json({ error: `Missing required fields: ${missing.join(", ")}` });
        }
        await appendLead({
          name, firstName: first, lastName: last, businessName: company, email, phone,
          tool, summary: {}, answers: {}, timestamp: timestamp || new Date().toISOString(),
          utmSource: resolvedUtmSource, utmCampaign: resolvedUtmCampaign, notes: "PARTIAL", door,
        });
        await syncContact({
          name, email, phone, tool, door, summary: {}, utmSource: resolvedUtmSource,
          utmCampaign: resolvedUtmCampaign, partial: true, businessName: company,
        });
        await scheduleUnfinishedAlert({ tool, door, name: name || [first, last].filter(Boolean).join(" "), company, email, phone });
        return res.status(200).json({ success: true });
      }

      const { guess = null, industry, ownership, ownerTier, timing = null, scores } = req.body;
      const s = req.body.summary || {};
      const required = {
        first, email, industry, ownership, ownerTier, scores,
        attractScore: s.attractScore, readyScore: s.readyScore, totalScore: s.totalScore, zoneKey: s.zoneKey, zone: s.zone,
        ...(door === "site" ? { last, company, phone, timing, revenueBand } : {}),
      };
      const missing = Object.entries(required)
        .filter(([, value]) => value === undefined || value === null || value === "")
        .map(([key]) => key);
      const badScores = VALUE_DRIVER_KEYS.filter(k => !Number.isInteger(scores?.[k]) || scores[k] < 1 || scores[k] > 6);
      if (missing.length || badScores.length) {
        return res.status(400).json({ error: `Missing or invalid fields: ${[...missing, ...badScores].join(", ")}` });
      }

      const token = valueDriversReports.makeReportToken();
      const report = {
        token, door, createdAt: new Date().toISOString(),
        firstName: first, lastName: last || "", company: company || "", email, phone: phone || "",
        guess, industry, ownership, ownerTier, timing, revenueBand: revenueBand || null,
        scores: Object.fromEntries(VALUE_DRIVER_KEYS.map(k => [k, scores[k]])),
        /* "Check what's true today" ticks — optional, four per driver, booleans only. */
        checks: Object.fromEntries(VALUE_DRIVER_KEYS.map(k => [k, [0, 1, 2, 3].map(i => Boolean(req.body.checks?.[k]?.[i]))])),
        attractScore: s.attractScore, readyScore: s.readyScore, totalScore: s.totalScore,
        zoneKey: s.zoneKey, zone: s.zone,
      };
      await valueDriversReports.writeReport(report);

      const host = req.headers["x-forwarded-host"] || req.headers.host;
      const protocol = req.headers["x-forwarded-proto"] || "https";
      const reportUrl = `${protocol}://${host}/tools/wmbw/r/${token}`;
      await appendLead({
        name, firstName: first, lastName: last, businessName: company, email, phone,
        tool, revenueBand, ownerTier, industry, ownership, timing, guess, scores: report.scores,
        summary: s, timestamp: timestamp || report.createdAt, blobUrl: reportUrl,
        utmSource: resolvedUtmSource, utmCampaign: resolvedUtmCampaign, answers: {}, door,
      });
      await syncContact({
        name, email, phone, tool, door, summary: s, utmSource: resolvedUtmSource,
        utmCampaign: resolvedUtmCampaign, revenueBand, ownership, businessName: company,
      });

      const emailData = {
        firstName: first, company, email, token, door, zoneKey: s.zoneKey,
        attractScore: s.attractScore, readyScore: s.readyScore, guess, scores: report.scores,
      };
      try {
        await sendValueDriversEmail(emailData);
      } catch (emailErr) {
        console.error("[Email] Value Drivers send failed; retry queued:", emailErr.message);
        setTimeout(() => sendValueDriversEmail(emailData).catch(
          retryErr => console.error("[Email] Value Drivers retry failed:", retryErr.message),
        ), 0);
      }
      /* They finished: drop the "started, not finished" alert, then tell Edward. */
      await cancelUnfinishedAlert({ tool, email });
      await sendLeadAlert({
        tool, door, name: name || [first, last].filter(Boolean).join(" "), company, email, phone,
        headline: `${s.zone} - ${s.totalScore}/60`,
        results: [["Zone", s.zone], ["Total", `${s.totalScore} / 60`], ["Attractiveness", `${s.attractScore} / 30`], ["Readiness", `${s.readyScore} / 30`], ["Their guess", guess]],
        scores: report.scores,
        answers: { industry, ownership, ownerTier, revenueBand, timing, source: [resolvedUtmSource, resolvedUtmCampaign].filter(Boolean).join(" / ") },
        reportUrl, at: report.createdAt,
      });
      return res.status(200).json({ token });
    }

    /* door "workshop" = /workshop-rh/scorecard (workshop pre-work): no website-lead tags,
       a workshop ending page, and a results email that points at the workshop. */
    const rhDoor = req.body.door === "workshop" ? "workshop" : "site";

    if (tool === "reinvest-harvest" && partial === true) {
      const { first, last, company, phone } = req.body;
      const required = { first, last, company, email, phone };
      const missing = Object.entries(required)
        .filter(([, value]) => value === undefined || value === null || String(value).trim() === "")
        .map(([key]) => key);
      if (missing.length) {
        return res.status(400).json({ error: `Missing required fields: ${missing.join(", ")}` });
      }

      await appendLead({
        name, firstName: first, lastName: last, businessName: company, email, phone,
        tool, summary: {}, answers: {}, timestamp: timestamp || new Date().toISOString(),
        utmSource: resolvedUtmSource, utmCampaign: resolvedUtmCampaign,
        notes: "PARTIAL", door: rhDoor,
      });
      await syncContact({
        name, email, phone, tool, summary: {}, utmSource: resolvedUtmSource,
        utmCampaign: resolvedUtmCampaign, partial: true, businessName: company, door: rhDoor,
      });
      await scheduleUnfinishedAlert({ tool, door: rhDoor, name: name || [first, last].filter(Boolean).join(" "), company, email, phone });
      return res.status(200).json({ success: true });
    }

    if (tool === "reinvest-harvest") {
      const {
        first, last, company, phone, guess = null, industry, ownership,
        ownerTier, timing, scores,
      } = req.body;
      const bizScore = req.body.summary?.bizScore;
      const persScore = req.body.summary?.persScore;
      const totalScore = req.body.summary?.totalScore;
      const quadrantKey = req.body.summary?.quadrantKey;
      const quadrant = req.body.summary?.quadrant;
      const trackIntent = req.body.summary?.trackIntent;
      const required = { first, last, company, email, phone, industry, ownership, ownerTier, timing, revenueBand, scores, bizScore, persScore, totalScore, quadrantKey, quadrant, trackIntent };
      const missing = Object.entries(required)
        .filter(([, value]) => value === undefined || value === null || value === "")
        .map(([key]) => key);
      if (missing.length) {
        return res.status(400).json({ error: `Missing required fields: ${missing.join(", ")}` });
      }

      const token = makeReportToken();
      const report = {
        token,
        createdAt: new Date().toISOString(),
        firstName: first,
        lastName: last,
        company,
        email,
        phone,
        guess,
        industry,
        ownership,
        ownerTier,
        timing,
        revenueBand,
        scores: {
          b1: scores.b1, b2: scores.b2, b3: scores.b3, b4: scores.b4, b5: scores.b5,
          p1: scores.p1, p2: scores.p2, p3: scores.p3, p4: scores.p4, p5: scores.p5,
        },
        bizScore,
        persScore,
        totalScore,
        quadrantKey,
        trackIntent,
        door: rhDoor,
      };
      await writeReport(report);

      const host = req.headers["x-forwarded-host"] || req.headers.host;
      const protocol = req.headers["x-forwarded-proto"] || "https";
      const reportUrl = `${protocol}://${host}/r/${token}`;
      await appendLead({
        name, firstName: first, lastName: last, businessName: company, email, phone,
        tool, revenueBand, ownerTier, industry, ownership, timing, guess, scores,
        summary: { ...req.body.summary }, trackIntent, timestamp: timestamp || report.createdAt,
        blobUrl: reportUrl, utmSource: resolvedUtmSource, utmCampaign: resolvedUtmCampaign,
        answers: {}, door: rhDoor,
      });
      await syncContact({
        name, email, phone, tool, summary: req.body.summary, utmSource: resolvedUtmSource,
        utmCampaign: resolvedUtmCampaign, revenueBand, ownership, businessName: company, door: rhDoor,
      });

      const emailData = { firstName: first, company, email, token, quadrantKey, bizScore, persScore, guess, revenueBand, ownerTier, door: rhDoor };
      try {
        await sendReinvestHarvestEmail(emailData);
      } catch (emailErr) {
        console.error("[Email] Reinvest or Harvest send failed; retry queued:", emailErr.message);
        setTimeout(() => sendReinvestHarvestEmail(emailData).catch(
          retryErr => console.error("[Email] Reinvest or Harvest retry failed:", retryErr.message),
        ), 0);
      }
      /* They finished: drop the "started, not finished" alert, then tell Edward. */
      await cancelUnfinishedAlert({ tool, email });
      await sendLeadAlert({
        tool, door: rhDoor, name: name || [first, last].filter(Boolean).join(" "), company, email, phone,
        headline: `${quadrant} - business ${bizScore}/30, personal ${persScore}/30`,
        results: [["Position", quadrant], ["Business capacity", `${bizScore} / 30`], ["Personal foundation", `${persScore} / 30`], ["Total", totalScore], ["Next step they chose", trackIntent], ["Their guess", guess]],
        scores: report.scores,
        answers: { industry, ownership, ownerTier, revenueBand, timing, source: [resolvedUtmSource, resolvedUtmCampaign].filter(Boolean).join(" / ") },
        reportUrl, at: report.createdAt,
      });
      return res.status(200).json({ token });
    }

    console.log(`[Lead] ${name} <${email}> — ${tool || "unknown"} — ${constraintId || "n/a"}/${revenue || "n/a"} — score: ${totalScore || "n/a"}`);
    console.log(`[Lead] Answers:`, JSON.stringify(sheetsAnswers));

    // ── STEP 1: Roadmap generation (Constraint Roadmap only) ──────────────────
    // Must complete BEFORE Sheets write so the URL is available for the Link column.
    let roadmapUrl = null;
    if (constraintId && revenue && categories) {
      try {
        const { put } = await import("@vercel/blob");

        const raw = `${email}-${constraintId}-${revenue}-${Date.now()}`;
        const id = crypto.createHash("sha256").update(raw).digest("hex").slice(0, 12);

        const data = { score: totalScore, constraintId, revenue, categories };

        const now = new Date();
        const generatedDate = now.toLocaleDateString("en-US", {
          month: "long", day: "numeric", year: "numeric",
        });

        const path = require("path");
        const ConstraintRoadmap = require(path.join(__dirname, "..", "shared", "ConstraintRoadmap-v5.compiled.js"));

        const CONSTRAINT_NAMES = {
          profitability: "Profitability",
          cash_flow: "Cash Flow",
          revenue_quality: "Revenue Quality",
          owner_dependency: "Owner Dependency",
          operational_efficiency: "Operational Efficiency",
          scalability: "Scalability",
        };
        const TIER_NAMES = {
          under_500k: "Survival",
          "500k_1m": "Stabilize",
          "1m_3m": "Growth",
          "3m_10m": "Optimize",
          over_10m: "Scaling",
        };

        const element = React.createElement(ConstraintRoadmap, {
          data,
          recipientName: name,
          generatedDate,
          diagnosticId: id.slice(0, 6).toUpperCase(),
        });
        const markup = ReactDOMServer.renderToStaticMarkup(element);

        const label = `${CONSTRAINT_NAMES[constraintId] || constraintId} · ${TIER_NAMES[revenue] || revenue}`;

        const fullHTML = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"/>
<meta name="viewport" content="width=816, initial-scale=0.5"/>
<title>Constraint Roadmap — ${label} — ${name}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500;600&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet"/>
<style>html,body{margin:0;padding:0;background:#0A0E14;font-family:'DM Sans',sans-serif}
body{display:flex;flex-direction:column;align-items:center;padding:24px 0;gap:24px}
@keyframes btnShimmer{0%{background-position:200% 50%}100%{background-position:-200% 50%}}
@keyframes btnShimmerSlow{0%{background-position:200% 50%}100%{background-position:-200% 50%}}
</style>
</head><body>${markup}</body></html>`;

        const nameSlug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        const blob = await put(`roadmaps/${nameSlug}-${id}.html`, fullHTML, {
          access: "public",
          contentType: "text/html; charset=utf-8",
          addRandomSuffix: false,
          contentDisposition: "inline",
          cacheControlMaxAge: 31536000,
        });

        // Wrap the raw blob URL in our /api/view proxy so mobile browsers open
        // the HTML inline instead of downloading it (Vercel Blob CDN forces
        // Content-Disposition: attachment for HTML regardless of upload options).
        const host = req.headers["x-forwarded-host"] || req.headers.host;
        const viewUrl = `https://${host}/api/view?url=${encodeURIComponent(blob.url)}`;
        roadmapUrl = viewUrl;
        console.log(`[Roadmap] Generated: ${id} for ${name} (${constraintId}/${revenue}) — ${Math.round(fullHTML.length / 1024)}KB — ${viewUrl}`);
      } catch (renderErr) {
        console.error("[Roadmap] Generation failed:", renderErr);
      }
    }

    // ── STEP 2: Google Sheets — always runs for ALL tools ─────────────────────
    // Roadmap URL is populated for Constraint Roadmap; other tool result links
    // are added by their standard /api/store-results snapshot flow.
    try {
      await appendLead({
        name,
        email,
        tool: tool || "constraint-roadmap",
        summary: summary || {},
        answers: sheetsAnswers,
        timestamp: timestamp || new Date().toISOString(),
        blobUrl: roadmapUrl || "",
        utmSource: resolvedUtmSource,
        utmCampaign: resolvedUtmCampaign,
        businessName: req.body.businessName || "",
        door: req.body.door,
        revenueBand,
        revenueRange,
        ownership,
        tierInterest,
        businessConstraint,
        timeline,
        reason,
        scores: submittedScores,
        totalScore: submittedTotalScore,
        maxScore,
        resultBand,
      });
    } catch (sheetsErr) {
      console.error("[Sheets] appendLead failed:", sheetsErr);
    }

    // ── STEP 3: ActiveCampaign — create/update contact + apply tags ───────────
    try {
      console.log("[AC] About to call syncContact...");
      await syncContact({
        name,
        email,
        phone: req.body.phone || undefined,
        tool: tool || "constraint-roadmap",
        summary: summary || {},
        utmSource: resolvedUtmSource,
        utmCampaign: resolvedUtmCampaign,
        revenueBand,
        revenueRange,
        ownership,
        tierInterest,
        businessConstraint,
        timeline,
        reason,
        businessName: req.body.businessName || "",
        door: req.body.door,
      });
      console.log("[AC] syncContact completed");
    } catch (acErr) {
      console.error("[AC] syncContact failed:", acErr.message);
    }

    // Cohort applications get a dedicated notification with the application
    // answers. This branch is intentionally separate from the
    // existing result-email flows below.
    if (tool === "cohort-waitlist") {
      try {
        const { Resend } = require("resend");
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: "Kriczky Virtus <growth@kriczkyvirtus.com>",
          replyTo: "ekriczky@kriczkyvirtus.com",
          to: "ekriczky@kriczkyvirtus.com",
          subject: `New cohort application — ${name}`,
          html: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: Arial, sans-serif; color: #20252d; line-height: 1.5;">
  <h2>New cohort application</h2>
  <p><strong>Name:</strong> ${name}</p>
  <p><strong>Email:</strong> ${email}</p>
  <hr>
  <p><strong>Revenue range:</strong> ${revenueRange || ""}</p>
  <p><strong>Ownership:</strong> ${ownership || ""}</p>
  <p><strong>Tier interest:</strong> ${tierInterest || ""}</p>
  <p><strong>Business constraint:</strong><br>${businessConstraint || ""}</p>
  <p><strong>Timeline:</strong> ${timeline || ""}</p>
  <p><strong>Interest reason:</strong><br>${reason || ""}</p>
</body>
</html>`,
        });
        console.log(`[Email] Sent cohort application notification for ${name} <${email}>`);
      } catch (emailErr) {
        console.error("[Email] Failed to send cohort application notification:", emailErr.message);
      }

      try {
        await sendCohortConfirmationEmail({ name, email });
      } catch (emailErr) {
        console.error("[Email] Failed to send cohort application confirmation:", emailErr.message);
      }
    }

    // For valuation-questionnaire: email answers to Edward only (not for partial/early capture)
    if (tool === "valuation-questionnaire" && !isPartial) {
      try {
        const { Resend } = require("resend");
        const resend = new Resend(process.env.RESEND_API_KEY);

        const answersObj = req.body.answers || {};
        const businessName = req.body.businessName || "Not provided";

        let answersHtml = "";
        const questionOrder = ["q1","q2","q3","q4","q5","q6","q7","q8","q9","q10","q11","q12","q13","q14"];
        for (const qId of questionOrder) {
          const item = answersObj[qId];
          if (item) {
            answersHtml += `
              <tr>
                <td style="padding: 12px 16px; border-bottom: 1px solid rgba(255,255,255,0.06); vertical-align: top;">
                  <div style="font-size: 11px; color: #8B95A5; margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.05em;">Question ${qId.replace("q","")}</div>
                  <div style="font-size: 13px; color: #E8ECF1; font-weight: 600; margin-bottom: 6px;">${item.question}</div>
                  <div style="font-size: 13px; color: #C8A24E; line-height: 1.5;">${item.answer}</div>
                </td>
              </tr>`;
          }
        }

        await resend.emails.send({
          from: "Kriczky Virtus <growth@kriczkyvirtus.com>",
          to: "ekriczky@kriczkyvirtus.com",
          subject: `New Valuation Questionnaire${req.body.door === "workshop" ? " (workshop pre-work)" : ""}: ${name} — ${businessName}`,
          html: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin: 0; padding: 0; background-color: #0A0E14; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #0A0E14; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; width: 100%;">
          <tr>
            <td style="background-color: #111720; border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 32px 24px;">
              <h1 style="font-family: Georgia, serif; font-size: 22px; color: #E8ECF1; margin: 0 0 8px; font-weight: 400;">New Valuation Questionnaire Submitted</h1>
              <table cellpadding="0" cellspacing="0" style="margin: 16px 0 24px;">
                <tr><td style="font-size: 13px; color: #8B95A5; padding: 4px 0;"><strong style="color: #E8ECF1;">Name:</strong> ${name}</td></tr>
                <tr><td style="font-size: 13px; color: #8B95A5; padding: 4px 0;"><strong style="color: #E8ECF1;">Business:</strong> ${businessName}</td></tr>
                <tr><td style="font-size: 13px; color: #8B95A5; padding: 4px 0;"><strong style="color: #E8ECF1;">Email:</strong> <a href="mailto:${email}" style="color: #22D3EE;">${email}</a></td></tr>
              </table>
              <hr style="border: none; border-top: 1px solid rgba(255,255,255,0.08); margin: 0 0 16px;">
              <div style="font-size: 10px; color: #5A6474; text-transform: uppercase; letter-spacing: 0.15em; margin-bottom: 12px;">Answers</div>
              <table width="100%" cellpadding="0" cellspacing="0" style="background: #0A0E14; border-radius: 10px; overflow: hidden;">
                ${answersHtml}
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
        });
        console.log(`[Email] Sent valuation questionnaire notification for ${name} <${email}>`);
      } catch (emailErr) {
        console.error("[Email] Failed to send questionnaire notification:", emailErr.message);
      }
    }

    // Send user-facing Snapshot follow-up email for valuation-questionnaire (full submissions only)
    if (tool === "valuation-questionnaire" && !isPartial) {
      try {
        /* Workshop pre-work (/workshop-rh/snapshot) gets its own email: no call to book. */
        await sendResultsEmail({
          name,
          email,
          tool: req.body.door === "workshop" ? "valuation-questionnaire-workshop" : "valuation-questionnaire",
          resultsUrl: "https://app.iclosed.io/e/kriczkyvirtus/profit-valuation-snapshot",
        });
      } catch (userEmailErr) {
        console.error("[Email] Failed to send user Snapshot email:", userEmailErr.message);
      }
    }

    // Send results email (only if we have a results URL to link to, and not valuation-questionnaire)
    if (roadmapUrl && tool !== "valuation-questionnaire") {
      try {
        await sendResultsEmail({
          name,
          email,
          tool: tool || "constraint-roadmap",
          resultsUrl: roadmapUrl,
        });
      } catch (emailErr) {
        console.error("[Email] sendResultsEmail failed:", emailErr);
      }
    }

    /* Tell Edward about every finished tool that has no alert of its own (deep dives,
       12 C's, blueprint, estimator, roadmap). Cohort and valuation forms already email him. */
    if (!isPartial && !["cohort-waitlist", "valuation-questionnaire"].includes(tool)) {
      const sum = (summary && typeof summary === "object") ? summary : {};
      const total = sum.totalScore ?? req.body.totalScore;
      const max = sum.maxScore ?? req.body.maxScore;
      const pct = sum.pct ?? req.body.scorePercent;
      const band = sum.band || req.body.band || resultBand;
      await sendLeadAlert({
        tool: tool || "constraint-roadmap", toolName: req.body.toolName, door: req.body.door,
        name, company: req.body.businessName || req.body.company, email, phone: req.body.phone,
        headline: [band, total != null && max ? `${total}/${max}` : null].filter(Boolean).join(" - "),
        results: [["Band", band], ["Total", total != null && max ? `${total} / ${max}` : total], ["Percent", pct != null ? `${pct}%` : null],
          ["C's that fit", req.body.fitCount != null ? `${req.body.fitCount} of 12` : null], ["Summary", typeof summary === "string" ? summary : null],
          ["Constraint", constraintId], ["Revenue", revenue]],
        scores: submittedScores || req.body.scores, scoreLabels: req.body.scoreLabels,
        answers: { ...(sheetsAnswers || {}), revenueBand, source: [resolvedUtmSource, resolvedUtmCampaign].filter(Boolean).join(" / ") },
        reportUrl: roadmapUrl,
      });
    }

    return res.status(200).json({
      success: true,
      roadmapUrl,
    });

  } catch (err) {
    console.error("[Lead] Unhandled error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};
