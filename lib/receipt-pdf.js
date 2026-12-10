// lib/receipt-pdf.js
// A plain, one-page PDF built by hand: no packages, no fonts to load.
// Uses the PDF's built-in Helvetica, so text is limited to plain Latin
// characters (curly quotes and dashes are straightened first).
//
//   buildPdf({ title, subtitle, rows: [[label, value], ...], footer }) → Buffer
//
// Used for the check-in confirmation emailed to event attendees.

/* Helvetica and Helvetica-Bold character widths (per 1000 units), ASCII 32-126. */
const W_REG = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,
  1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,
  556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const W_BOLD = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,
  975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,
  556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];

function plain(s) {
  return String(s ?? "")
    .replace(/[‘’ʼ]/g, "'").replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-").replace(/…/g, "...").replace(/ /g, " ").replace(/®/g, "(R)")
    .replace(/[^\x20-\x7E]/g, "");
}

function width(s, size, bold) {
  const t = bold ? W_BOLD : W_REG;
  let w = 0;
  for (const ch of s) w += t[ch.charCodeAt(0) - 32] ?? 556;
  return (w * size) / 1000;
}

/* Greedy word wrap to a width in points; very long words (URLs, browser strings) are broken. */
function wrap(s, size, max, bold) {
  const out = [];
  for (const para of plain(s).split(/\n/)) {
    let line = "";
    for (let word of para.split(" ")) {
      while (width(word, size, bold) > max) {
        let i = word.length;
        while (i > 1 && width((line ? line + " " : "") + word.slice(0, i), size, bold) > max) i--;
        if (i <= 1 && line) { out.push(line); line = ""; continue; }
        out.push((line ? line + " " : "") + word.slice(0, i)); line = ""; word = word.slice(i);
      }
      const next = line ? `${line} ${word}` : word;
      if (width(next, size, bold) <= max) line = next; else { if (line) out.push(line); line = word; }
    }
    out.push(line);
  }
  return out;
}

const esc = (s) => s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");

function buildPdf({ title, kicker, subtitle, rows, footer }) {
  const PAGE_W = 612, PAGE_H = 792, L = 54, R = PAGE_W - 54, LABEL_W = 132, VAL_X = L + LABEL_W, VAL_W = R - VAL_X;
  const ink = "0.039 0.055 0.078", ink2 = "0.243 0.275 0.322", ink3 = "0.478 0.506 0.549", gold = "0.478 0.361 0.118";
  const ops = [];
  const text = (s, x, y, size, bold, color) => ops.push(`BT ${color} rg /${bold ? "F2" : "F1"} ${size} Tf ${x.toFixed(2)} ${y.toFixed(2)} Td (${esc(s)}) Tj ET`);
  const rule = (y, color, w = 0.75) => ops.push(`${color} RG ${w} w ${L} ${y.toFixed(2)} m ${R} ${y.toFixed(2)} l S`);

  let y = PAGE_H - 62;
  if (kicker) { text(plain(kicker), L, y, 9, true, gold); y -= 28; }
  for (const line of wrap(title, 22, R - L, true)) { text(line, L, y, 22, true, ink); y -= 26; }
  if (subtitle) { y += 4; for (const line of wrap(subtitle, 10.5, R - L, false)) { text(line, L, y, 10.5, false, ink2); y -= 15; } }
  y -= 8; rule(y, gold, 1.25); y -= 24;

  for (const [label, value] of rows) {
    const labLines = wrap(String(label).toUpperCase(), 7.5, LABEL_W - 12, true);
    const valLines = wrap(value || "-", 10, VAL_W, false);
    labLines.forEach((ln, i) => text(ln, L, y - i * 11 + 1, 7.5, true, ink3));
    valLines.forEach((ln, i) => text(ln, VAL_X, y - i * 14, 10, false, ink));
    y -= Math.max(labLines.length * 11, valLines.length * 14) + 9;
    rule(y + 3, "0.85 0.83 0.77", 0.5);
    y -= 11;
  }

  if (footer) {
    let fy = 54 + (wrap(footer, 8, R - L, false).length - 1) * 11;
    for (const line of wrap(footer, 8, R - L, false)) { text(line, L, fy, 8, false, ink3); fy -= 11; }
  }

  const stream = ops.join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    `<< /Length ${Buffer.byteLength(stream, "latin1")} >>\nstream\n${stream}\nendstream`,
    `<< /Title (${esc(plain(title))}) /Producer (Kriczky Virtus) >>`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [];
  objects.forEach((o, i) => { offsets.push(Buffer.byteLength(pdf, "latin1")); pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = Buffer.byteLength(pdf, "latin1");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n` + offsets.map(n => `${String(n).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, "latin1");
}

module.exports = { buildPdf, wrap, plain };
