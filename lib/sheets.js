const { google } = require("googleapis");

let sheetsClient = null;

function getSheets() {
  if (sheetsClient) return sheetsClient;
  const credentials = JSON.parse(process.env.GOOGLE_SHEETS_CREDENTIALS);
  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  sheetsClient = google.sheets({ version: "v4", auth });
  return sheetsClient;
}

const TOOL_TO_TAB = {
  "constraint-roadmap": "Constraint Roadmap",
  "value-range-estimator": "WMBW",
  "business-independence-blueprint": "BIB",
  "structural-capital-deep-dive": "Structural Capital",
  "customer-capital-deep-dive": "Customer Capital",
  "human-capital-deep-dive": "Human Capital",
  // Short slugs sent by the Capital Deep Dive tools via toolSlug prop
  "structural-capital": "Structural Capital",
  "customer-capital": "Customer Capital",
  "human-capital": "Human Capital",
  "valuation-questionnaire": "Valuation Questionnaire",
  "cohort-waitlist": "Cohort Waitlist",
  "reinvest-harvest": "Reinvest or Harvest",
  "value-drivers": "Value Drivers",
  "workshop-registration": "Workshop Registration",
  "recurring-revenue-12cs": "Recurring Revenue",
  "sales-workshop-interest": "Sales Workshop Interest",
  "tax-workshop-interest": "Tax Workshop Interest",
  "roundtable-registration": "Roundtable",
};

const REVENUE_LABELS = {
  "under_500k": "Under $500K",
  "500k_1m": "$500K – $1M",
  "1m_3m": "$1M – $3M",
  "3m_10m": "$3M – $10M",
};

const CONSTRAINT_AGGREGATED_REVENUE_LABELS = {
  "under_500k": "Under $500K",
  "500k_1m": "$500K - $1M",
  "1m_3m": "$1M - $3M",
  "3m_10m": "$3M - $10M",
};

function cleanScores(summary) {
  if (!summary) return {};
  const cleaned = { ...summary };
  if (cleaned.categories && Array.isArray(cleaned.categories)) {
    cleaned.categories = cleaned.categories.map(({ color, ...rest }) => rest);
  }
  return cleaned;
}

function columnLetter(columnNumber) {
  let value = columnNumber;
  let result = "";
  while (value > 0) {
    const remainder = (value - 1) % 26;
    result = String.fromCharCode(65 + remainder) + result;
    value = Math.floor((value - 1) / 26);
  }
  return result;
}

async function ensureAggregatedRevenueBandColumn(sheets, spreadsheetId, { backfillExistingRows = true } = {}) {
  const headerResponse = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: "'Aggregated'!1:1",
  });
  const headers = headerResponse.data.values?.[0] || [];
  const revenueColumnIndex = headers.findIndex(header => String(header).trim().toLowerCase() === "revenue band");
  if (revenueColumnIndex !== -1) {
    return { index: revenueColumnIndex + 1, letter: columnLetter(revenueColumnIndex + 1) };
  }

  // The current Aggregated schema fills A:L. Add the new field after those
  // columns so existing Link and Tools Completed positions remain unchanged.
  const index = Math.max(headers.length, 12) + 1;
  const letter = columnLetter(index);
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `'Aggregated'!${letter}1`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values: [["Revenue Band"]] },
  });

  if (backfillExistingRows) {
    const existingRows = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: "'Aggregated'!A2:A",
    });
    const rowCount = existingRows.data.values?.length || 0;
    if (rowCount > 0) {
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `'Aggregated'!${letter}2:${letter}${rowCount + 1}`,
        valueInputOption: "USER_ENTERED",
        requestBody: { values: Array.from({ length: rowCount }, () => [""]) },
      });
    }
  }

  return { index, letter };
}

async function ensureSheetHeaderColumn(sheets, spreadsheetId, tabName, headerName, minimumColumns) {
  const headerResponse = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `'${tabName}'!1:1`,
  });
  const headers = headerResponse.data.values?.[0] || [];
  const currentRange = headers.length > 0 ? `A:${columnLetter(headers.length)}` : "(empty)";
  console.log(
    `[Sheets] "${tabName}" current headers before ensuring "${headerName}": ${JSON.stringify(headers)}; current range: ${currentRange}`,
  );
  const headerIndex = headers.findIndex(header => String(header).trim().toLowerCase() === headerName.toLowerCase());
  if (headerIndex !== -1) {
    return { index: headerIndex + 1, letter: columnLetter(headerIndex + 1) };
  }

  const index = Math.max(headers.length, minimumColumns) + 1;
  const letter = columnLetter(index);
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `'${tabName}'!${letter}1`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values: [[headerName]] },
  });
  return { index, letter };
}

async function ensureSheetWithHeaders(sheets, spreadsheetId, tabName, headers) {
  const spreadsheet = await sheets.spreadsheets.get({
    spreadsheetId,
    fields: "sheets.properties.title",
  });
  const exists = spreadsheet.data.sheets?.some(sheet => sheet.properties?.title === tabName);
  if (!exists) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: { requests: [{ addSheet: { properties: { title: tabName } } }] },
    });
  }
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `'${tabName}'!A1:${columnLetter(headers.length)}1`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values: [headers] },
  });
}

async function appendLead({ name, email, tool, summary, answers, timestamp, blobUrl, utmSource, utmCampaign, businessName, revenueBand, revenueRange, ownership, tierInterest, businessConstraint, timeline, reason, firstName, lastName, phone, industry, ownerTier, timing, guess, scores, trackIntent, notes, totalScore, maxScore, resultBand, printName, outcome, appetite, door, kind, workshopId, utmMedium, ref, role }) {
  const sheets = getSheets();
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  const tabName = TOOL_TO_TAB[tool] || tool;
  console.log(`[Sheets] appendLead called: tool="${tool}" → tab="${tabName}"`);

  // Build a clean, sortable timestamp in Eastern Time.
  // toLocaleString output format varies between Node versions and Vercel
  // runtimes; formatToParts gives stable named parts we can assemble ourselves.
  const _now = new Date();
  const _parts = {};
  for (const { type, value } of new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
    hour12: true,
  }).formatToParts(_now)) { _parts[type] = value; }
  const estTimestamp = `${_parts.year}-${_parts.month}-${_parts.day} ${_parts.hour}:${_parts.minute}:${_parts.second} ${_parts.dayPeriod} ET`;

  let percentage = "";
  let band = "";
  if (summary?.totalScore != null) {
    percentage = summary.totalScore;
    if (percentage >= 70) band = "Green Zone";
    else if (percentage >= 50) band = "Market";
    else if (percentage >= 30) band = "Discount";
    else band = "Not Sellable";
  }

  const cleanedSummary = cleanScores(summary);
  const summaryStr = tool === "cohort-waitlist" ? "" : JSON.stringify(cleanedSummary);
  const answersStr = JSON.stringify(answers || {});
  const link = blobUrl || "";
  const normalizedRevenueBand = revenueBand || REVENUE_LABELS[summary?.revenue] || summary?.revenue || "";

  /* Workshop pre-work (the /workshop-rh/... doors) arrives from the workshop emails, not the website. */
  const source = utmSource || (door === "workshop" ? "Email - Workshop Pre-work" : "website");
  const campaign = utmCampaign || "";

  let toolRow, toolRange;
  if (tool === "constraint-roadmap") {
    toolRow = [estTimestamp, name, email, tabName, revenueBand, summaryStr, answersStr, percentage, band, link, source, campaign];
    toolRange = `'${tabName}'!A:L`;
  } else if (tool === "valuation-questionnaire") {
    const a = answers || {};
    toolRow = [
      estTimestamp, name, email,
      businessName || "",
      a.q1?.answer || a.q1 || "",
      a.q2?.answer || a.q2 || "",
      a.q3?.answer || a.q3 || "",
      a.q4?.answer || a.q4 || "",
      a.q5?.answer || a.q5 || "",
      a.q6?.answer || a.q6 || "",
      a.q7?.answer || a.q7 || "",
      a.q8?.answer || a.q8 || "",
      a.q9?.answer || a.q9 || "",
      a.q10?.answer || a.q10 || "",
      a.q11?.answer || a.q11 || "",
      a.q12?.answer || a.q12 || "",
      a.q13?.answer || a.q13 || "",
      a.q14?.answer || a.q14 || "",
      source, campaign,
    ];
    toolRange = `'${tabName}'!A:T`;
  } else if (tool === "cohort-waitlist") {
    let ownershipColumn = { index: 12, letter: "L" };
    let tierInterestColumn = { index: 13, letter: "M" };
    let revenueBandColumn = { index: 14, letter: "N" };
    try {
      ownershipColumn = await ensureSheetHeaderColumn(sheets, spreadsheetId, tabName, "Ownership", 11);
      tierInterestColumn = await ensureSheetHeaderColumn(sheets, spreadsheetId, tabName, "Tier Interest", 11);
      revenueBandColumn = await ensureSheetHeaderColumn(sheets, spreadsheetId, tabName, "Revenue Band", 13);
    } catch (err) {
      console.error(`[Sheets] Failed to ensure Cohort Waitlist columns:`, err.message);
    }
    const cohortLastColumn = Math.max(ownershipColumn.index, tierInterestColumn.index, revenueBandColumn.index);
    toolRow = [estTimestamp, name, email, tabName, summaryStr, answersStr, percentage, band, link, source, campaign];
    while (toolRow.length < cohortLastColumn) toolRow.push("");
    toolRow[ownershipColumn.index - 1] = ownership || "";
    toolRow[tierInterestColumn.index - 1] = tierInterest || "";
    toolRow[revenueBandColumn.index - 1] = revenueRange || "";
    toolRange = `'${tabName}'!A:${columnLetter(cohortLastColumn)}`;
  } else if (tool === "workshop-registration") {
    const headers = [
      "Timestamp (EST)", "First Name", "Last Name", "Company", "Email",
      "Phone", "Print Name", "Revenue Band", "Outcome", "Appetite",
      "Kind", "Workshop", "Source", "Medium", "Campaign", "Referred By",
    ];
    await ensureSheetWithHeaders(sheets, spreadsheetId, tabName, headers);
    toolRow = [
      estTimestamp, firstName, lastName, businessName, email, phone,
      printName, revenueBand, outcome, appetite, kind || "seat", workshopId || "",
      source, utmMedium || "", campaign, ref || "",
    ];
    toolRange = `'${tabName}'!A:P`;
  } else if (tool === "reinvest-harvest") {
    const headers = ["Timestamp (EST)", "First Name", "Last Name", "Company", "Email", "Phone", "Revenue Band", "Owner Tier", "Industry", "Timing", "Guess", "Biz Score", "Personal Score", "Total", "Quadrant", "Track Intent", "Source", "Campaign", "Link", "Notes"];
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `'${tabName}'!A1:T1`,
      valueInputOption: "USER_ENTERED",
      requestBody: { values: [headers] },
    });
    toolRow = [
      estTimestamp, firstName || "", lastName || "", businessName || "", email,
      phone || "", normalizedRevenueBand, ownerTier || "", industry || "",
      timing || "", guess || "", summary?.bizScore ?? "", summary?.persScore ?? "",
      summary?.totalScore ?? "", summary?.quadrant || "", trackIntent || summary?.trackIntent || "",
      source, campaign, link, notes || "",
    ];
    toolRange = `'${tabName}'!A:T`;
  } else if (tool === "value-drivers") {
    const driverKeys = [
      "marketPosition", "revenueQuality", "financialPerformance", "customerConcentration", "managementTeam",
      "documentation", "contingency", "financialInfra", "revPredictability", "succession",
    ];
    const headers = [
      "Timestamp (EST)", "Door", "First Name", "Last Name", "Company", "Email", "Phone",
      "Revenue Band", "Owner Tier", "Industry", "Timing",
      "Attractiveness", "Readiness", "Total", "Zone",
      "Market Position", "Revenue Quality", "Financial Performance", "Customer Concentration", "Operational Independence",
      "Documentation", "Contingency", "Financial Reporting", "Revenue Predictability", "Leadership Depth",
      "Source", "Campaign", "Link", "Notes",
    ];
    await ensureSheetWithHeaders(sheets, spreadsheetId, tabName, headers);
    toolRow = [
      estTimestamp, door || "site", firstName || "", lastName || "", businessName || "", email,
      phone || "", normalizedRevenueBand, ownerTier || "", industry || "", timing || "",
      summary?.attractScore ?? "", summary?.readyScore ?? "", summary?.totalScore ?? "", summary?.zone || "",
      ...driverKeys.map(key => scores?.[key] ?? ""),
      source, campaign, link, notes || "",
    ];
    toolRange = `'${tabName}'!A:AC`;
  } else if (tool === "recurring-revenue-12cs") {
    const headers = [
      "Timestamp (EST)", "Name", "Email", "Total Score", "Band",
      "Consumption", "Collateral", "Cost of Switching", "Choice", "Control of Payments",
      "Customization", "Compounding Value", "Coordination", "Cadence", "Cause",
      "Community", "Contracts", "Source", "Campaign", "Link", "Notes",
    ];
    await ensureSheetWithHeaders(sheets, spreadsheetId, tabName, headers);
    const scoreKeys = [
      "consumption", "collateral", "switching", "choice", "control", "customization",
      "compounding", "coordination", "cadence", "cause", "community", "contracts",
    ];
    toolRow = [
      estTimestamp, name, email, totalScore ?? "", resultBand || "",
      ...scoreKeys.map(key => scores?.[key] ?? ""),
      source, campaign, link, notes || "",
    ];
    toolRange = `'${tabName}'!A:U`;
  } else if (tool === "sales-workshop-interest" || tool === "tax-workshop-interest") {
    const headers = ["Timestamp (EST)", "First Name", "Last Name", "Company", "Email", "Phone", "Role", "Revenue Band", "What They Want Help With", "Source", "Campaign"];
    await ensureSheetWithHeaders(sheets, spreadsheetId, tabName, headers);
    toolRow = [estTimestamp, firstName || "", lastName || "", businessName || "", email, phone || "", role || "", revenueBand || "", notes || "", source, campaign];
    toolRange = `'${tabName}'!A:K`;
  } else if (tool === "roundtable-registration") {
    const headers = ["Timestamp (EST)", "First Name", "Last Name", "Company", "Email", "Phone", "Revenue Band", "What's Holding Back Growth", "Type", "Roundtable", "Source", "Medium", "Campaign", "Referred By"];
    await ensureSheetWithHeaders(sheets, spreadsheetId, tabName, headers);
    toolRow = [estTimestamp, firstName || "", lastName || "", businessName || "", email, phone || "", revenueBand || "", notes || "", kind || "", workshopId || "", source, utmMedium || "", campaign, ref || ""];
    toolRange = `'${tabName}'!A:N`;
  } else {
    toolRow = [estTimestamp, name, email, tabName, summaryStr, answersStr, percentage, band, link, source, campaign];
    toolRange = `'${tabName}'!A:K`;
  }

  const baseAggregatedRow = [estTimestamp, name, email, tabName, summaryStr, answersStr, percentage, band, link, tabName, source, campaign];

  try {
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: toolRange,
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: { values: [toolRow] },
    });
    console.log(`[Sheets] Wrote to "${tabName}" tab for ${name} <${email}>`);
  } catch (err) {
    console.error(`[Sheets] Failed to write to "${tabName}":`, err.message, err.response?.data?.error?.message || "");
    if (tool === "workshop-registration" || tool === "roundtable-registration") throw err;
  }

  let aggregatedRow = baseAggregatedRow;
  let aggregatedRange = "'Aggregated'!A:L";
  if (tool === "cohort-waitlist") {
    let ownershipColumn = { index: 14, letter: "N" };
    let tierInterestColumn = { index: 15, letter: "O" };
    let revenueBandColumn = { index: 13, letter: "M" };
    try {
      revenueBandColumn = await ensureAggregatedRevenueBandColumn(sheets, spreadsheetId, {
        // Cohort submissions must not write blank values into historical rows.
        backfillExistingRows: false,
      });
      ownershipColumn = await ensureSheetHeaderColumn(sheets, spreadsheetId, "Aggregated", "Ownership", 13);
      tierInterestColumn = await ensureSheetHeaderColumn(sheets, spreadsheetId, "Aggregated", "Tier Interest", 13);
    } catch (err) {
      console.error(`[Sheets] Failed to ensure Aggregated Cohort columns:`, err.message);
    }
    const aggregatedLastColumn = Math.max(ownershipColumn.index, tierInterestColumn.index, revenueBandColumn.index);
    aggregatedRow = [...baseAggregatedRow];
    while (aggregatedRow.length < aggregatedLastColumn) aggregatedRow.push("");
    aggregatedRow[revenueBandColumn.index - 1] = revenueRange || "";
    aggregatedRow[ownershipColumn.index - 1] = ownership || "";
    aggregatedRow[tierInterestColumn.index - 1] = tierInterest || "";
    aggregatedRange = `'Aggregated'!A:${columnLetter(aggregatedLastColumn)}`;
  } else if (tool === "workshop-registration") {
    const columns = {};
    for (const header of ["Revenue Band", "Outcome", "Appetite"]) {
      columns[header] = await ensureSheetHeaderColumn(sheets, spreadsheetId, "Aggregated", header, 12);
    }
    const last = Math.max(...Object.values(columns).map(col => col.index));
    aggregatedRow = [...baseAggregatedRow];
    while (aggregatedRow.length < last) aggregatedRow.push("");
    aggregatedRow[columns["Revenue Band"].index - 1] = revenueBand;
    aggregatedRow[columns.Outcome.index - 1] = outcome;
    aggregatedRow[columns.Appetite.index - 1] = appetite;
    aggregatedRange = `'Aggregated'!A:${columnLetter(last)}`;
  } else if (tool === "reinvest-harvest") {
    if (notes === "PARTIAL") {
      aggregatedRow = [
        estTimestamp, name, email, tabName, "", "", "", "", "",
        tabName, source, campaign, "", "", "PARTIAL",
      ];
      aggregatedRange = "'Aggregated'!A:O";
    } else {
    const total = Number(summary?.totalScore || 0);
    const scoreBand = total <= 22 ? "Money On Autopilot"
      : total <= 35 ? "Split Focus"
      : total <= 48 ? "Deliberate Allocator"
      : "Compounding Owner";
    const scoreSummary = `Biz ${summary?.bizScore ?? ""}/30 · Personal ${summary?.persScore ?? ""}/30 · ${summary?.quadrant || ""}`;
    const answerSummary = ["b1","b2","b3","b4","b5","p1","p2","p3","p4","p5"]
      .map(key => `${key}:${scores?.[key] ?? ""}`).join(" ");
    aggregatedRow = [
      estTimestamp, name, email, tabName, scoreSummary, answerSummary,
      Math.round((total / 60) * 100), scoreBand, link, tabName, source, campaign,
      normalizedRevenueBand, ownership || "", "",
    ];
    aggregatedRange = "'Aggregated'!A:O";
    }
  } else if (tool === "value-drivers") {
    const label = door === "workshop" ? "Value Drivers (workshop pre-work)" : tabName;
    if (notes === "PARTIAL") {
      aggregatedRow = [
        estTimestamp, name, email, label, "", "", "", "", "",
        tabName, source, campaign, "", "", "PARTIAL",
      ];
    } else {
      const total = Number(summary?.totalScore || 0);
      aggregatedRow = [
        estTimestamp, name, email, label,
        `Attractiveness ${summary?.attractScore ?? ""}/30 · Readiness ${summary?.readyScore ?? ""}/30 · ${summary?.zone || ""}`,
        Object.entries(scores || {}).map(([key, value]) => `${key}:${value}`).join(" "),
        Math.round((total / 60) * 100), summary?.zone || "", link, tabName, source, campaign,
        normalizedRevenueBand, ownership || "", "",
      ];
    }
    aggregatedRange = "'Aggregated'!A:O";
  } else if (tool === "constraint-roadmap") {
    try {
      const revenueColumn = await ensureAggregatedRevenueBandColumn(sheets, spreadsheetId, {
        // Constraint Roadmap must not backfill historical Aggregated rows.
        backfillExistingRows: tool === "reinvest-harvest",
      });
      aggregatedRow = [...baseAggregatedRow];
      while (aggregatedRow.length < revenueColumn.index) aggregatedRow.push("");
      aggregatedRow[revenueColumn.index - 1] = tool === "constraint-roadmap"
        ? (CONSTRAINT_AGGREGATED_REVENUE_LABELS[summary?.revenue] || summary?.revenue || "")
        : normalizedRevenueBand;
      aggregatedRange = `'Aggregated'!A:${revenueColumn.letter}`;
    } catch (err) {
      console.error("[Sheets] Failed to ensure Aggregated Revenue Band column:", err.message);
      aggregatedRow = [...baseAggregatedRow, tool === "constraint-roadmap"
        ? (CONSTRAINT_AGGREGATED_REVENUE_LABELS[summary?.revenue] || summary?.revenue || "")
        : normalizedRevenueBand];
      aggregatedRange = "'Aggregated'!A:M";
    }
  } else if (tool === "recurring-revenue-12cs") {
    const scoreKeys = [
      "consumption", "collateral", "switching", "choice", "control", "customization",
      "compounding", "coordination", "cadence", "cause", "community", "contracts",
    ];
    const scoreSummary = scoreKeys.map(key => `${key}:${scores?.[key] ?? ""}`).join(" ");
    const scorePercentage = maxScore ? Math.round((Number(totalScore || 0) / Number(maxScore)) * 100) : "";
    aggregatedRow = [
      estTimestamp, name, email, "The 12 Cs of Recurring Revenue",
      typeof summary === "string" ? summary : `${totalScore ?? ""}/${maxScore ?? 72} — ${resultBand || ""}`,
      scoreSummary, scorePercentage, resultBand || "", link, tabName, source, campaign, "", "", "",
    ];
    aggregatedRange = "'Aggregated'!A:O";
  }

  if (tool === "sales-workshop-interest" || tool === "tax-workshop-interest") {
    aggregatedRow = [
      estTimestamp, name, email, tabName, [businessName, role].filter(Boolean).join(" · "), notes || "",
      "", "Interest list", "", tabName, source, campaign, revenueBand || "", "", "",
    ];
    aggregatedRange = "'Aggregated'!A:O";
  }

  if (tool === "roundtable-registration") {
    aggregatedRow = [
      estTimestamp, name, email, tabName, businessName || "", notes || "",
      "", kind || "", "", tabName, source, campaign, revenueBand || "", "", "",
    ];
    aggregatedRange = "'Aggregated'!A:O";
  }

  console.log(`[Sheets] About to write to Aggregated tab. Row data:`, JSON.stringify(aggregatedRow));
  try {
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: aggregatedRange,
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: { values: [aggregatedRow] },
    });
    console.log(`[Sheets] Wrote to "Aggregated" tab for ${name} <${email}>`);
  } catch (err) {
    console.error(`[Sheets] Failed to write to "Aggregated":`, err.message, err.response?.data?.error?.message || "");
    if (tool === "workshop-registration") throw err;
  }
}

module.exports = { appendLead, getSheets, ensureSheetWithHeaders };
