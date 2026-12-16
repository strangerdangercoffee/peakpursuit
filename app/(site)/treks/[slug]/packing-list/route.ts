import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { packingFor, providedGearFor } from "@/data/packing";
import { getTrekBySlug, hasTrekPage, trekSlug } from "@/lib/treks";
import { convertText, type UnitSystem } from "@/lib/unitsCore";
import { MOUNTAIN } from "@/components/Logo";

// GET /treks/<slug>/packing-list?units=imperial → printable PDF checklist.
// Branding follows docs/brand/BRAND_GUIDE.md: Simple logo on Denim, Fraunces
// headings, Source Sans 3 body, Denim text (never black), Marigold accents.
// Fonts live in lib/pdf-assets (traced into the build in next.config.mjs).

const hex = (h: string) => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
const DENIM = hex("#1E5C96");
const DARK_DENIM = hex("#10355A");
const SKY = hex("#6CB4EE");
const MARIGOLD = hex("#FFC85C");
const DEEP_MARIGOLD = hex("#8A5200");
const GLACIER = hex("#E5F3FD");
const WHITE = rgb(1, 1, 1);

/** Fonts and logo live in public/pdf-assets. Workers have no filesystem, so read them as static assets. */
async function loadAsset(req: Request, name: string): Promise<ArrayBuffer> {
  const url = new URL(`/pdf-assets/${name}`, req.url);
  const binding = (getCloudflareContext().env as { ASSETS?: { fetch(r: Request): Promise<Response> } }).ASSETS;
  const res = binding ? await binding.fetch(new Request(url)) : await fetch(url);
  if (!res.ok) throw new Error(`PDF asset ${name} not found (${res.status})`);
  return res.arrayBuffer();
}

type DrawOpts = Parameters<PDFPage["drawText"]>[1];

/** The Simple logo (mark + "Peak Pursuit"), drawn as vectors like components/Logo.tsx. */
function drawLogo(page: PDFPage, x: number, top: number, size: number, font: PDFFont) {
  const markW = size * 1.35;
  const s = markW / 104; // mark viewBox is 104 wide
  const ox = x + 2 * s;
  const oy = top - 2 * s;
  const pts = MOUNTAIN.split(" ").map((p) => p.split(",").map(Number));
  const mountain = "M" + pts.map(([a, b]) => `${a} ${b}`).join(" L") + " Z";
  page.drawSvgPath(mountain, { x: ox, y: oy, scale: s, color: SKY, borderColor: SKY, borderWidth: 3 * s, borderLineJoin: 1 } as Parameters<PDFPage["drawSvgPath"]>[1]);
  page.drawSvgPath("M24 51 Q50 61 76 51", { x: ox, y: oy, scale: s, borderColor: WHITE, borderWidth: 1.6 * s });
  const flags: [number, number, string][] = [
    [28.5, 53, "#1E5C96"],
    [37.7, 55.2, "#FFF8EE"],
    [47, 56, "#C8402F"],
    [56.3, 55.2, "#2E7D4F"],
    [65.5, 53, "#F2A922"],
  ];
  for (const [fx, fy, c] of flags) {
    page.drawSvgPath(`M${fx} ${fy} h6 v8.5 h-6 Z`, { x: ox, y: oy, scale: s, color: hex(c) });
  }
  const markH = markW * (92 / 104);
  const textY = top - markH / 2 - size * 0.33;
  page.drawText("Peak Pursuit", { x: x + markW + size * 0.34, y: textY, size, font, color: WHITE, characterSpacing: size * 0.01 } as DrawOpts);
}

const W = 612; // US Letter
const H = 792;
const M = 48;

function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (font.widthOfTextAtSize(next, size) > width && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const trek = getTrekBySlug((await params).slug);
  if (!trek || !hasTrekPage(trek)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const search = new URL(req.url).searchParams;
  const units: UnitSystem = search.get("units") === "imperial" ? "imperial" : "metric";
  const disposition = search.get("view") === "1" ? "inline" : "attachment";
  const groups = packingFor(trek);

  const pdf = await PDFDocument.create();
  pdf.setTitle(`Packing list: ${trek.title} | Peak Pursuit`);
  pdf.setAuthor("Peak Pursuit Trekking");
  pdf.registerFontkit(fontkit);
  const [frauncesBytes, regularBytes, boldBytes] = await Promise.all([
    loadAsset(req, "Fraunces-Bold.ttf"),
    loadAsset(req, "SourceSans3-Regular.ttf"),
    loadAsset(req, "SourceSans3-Bold.ttf"),
  ]);
  const display = await pdf.embedFont(frauncesBytes, { subset: true });
  const regular = await pdf.embedFont(regularBytes, { subset: true });
  const bold = await pdf.embedFont(boldBytes, { subset: true });

  let page: PDFPage = pdf.addPage([W, H]);
  const colW = (W - M * 2 - 24) / 2;

  // Header band: Simple logo on Denim.
  const bandH = 118;
  page.drawRectangle({ x: 0, y: H - bandH, width: W, height: bandH, color: DENIM });
  page.drawRectangle({ x: 0, y: H - bandH - 4, width: W, height: 4, color: MARIGOLD });
  drawLogo(page, M, H - 22, 19, display);
  const eyebrow = "PACKING LIST";
  page.drawText(eyebrow, { x: W - M - bold.widthOfTextAtSize(eyebrow, 9) - 9 * 0.25 * (eyebrow.length - 1), y: H - 40, size: 9, font: bold, color: MARIGOLD, characterSpacing: 9 * 0.25 } as DrawOpts);
  page.drawText(trek.title, { x: M, y: H - 84, size: 24, font: display, color: WHITE });
  page.drawText(`${trek.days} days · tick items off as you pack`, { x: M, y: H - 103, size: 10.5, font: regular, color: GLACIER });

  // Provided gear box
  let y = H - bandH - 22;
  const gear = providedGearFor(trek);
  if (gear.length > 0) {
  const provided = `${gear.map((g, i) => (i ? g.charAt(0).toLowerCase() + g.slice(1) : g)).join(", ")}. Leave these at home.`;
  const pLines = wrap(provided, regular, 10.5, W - M * 2 - 32);
  const boxH = 34 + pLines.length * 14;
  page.drawRectangle({ x: M, y: y - boxH, width: W - M * 2, height: boxH, color: GLACIER });
  page.drawRectangle({ x: M, y: y - boxH, width: 4, height: boxH, color: SKY });
  page.drawText("WE PROVIDE THESE, FREE", { x: M + 18, y: y - 18, size: 8.5, font: bold, color: DEEP_MARIGOLD, characterSpacing: 1.2 } as DrawOpts);
  pLines.forEach((l, i) => page.drawText(l, { x: M + 18, y: y - 34 - i * 14, size: 10.5, font: regular, color: DENIM }));
  y -= boxH + 22;
  }

  // Each group goes in whichever column has more room left, and stays in one piece.
  const colX = [M, M + colW + 24];
  const bottom = 58;
  const LINE = 12.5;
  const GAP = 4.5;
  let colY = [y, y];
  for (const g of groups) {
    const itemLines = g.items.map((it) => wrap(convertText(it.text, units), regular, 10, colW - 22));
    const noteLines = g.note ? wrap(`${g.note} Add it as an upgrade when you book.`, regular, 9.5, colW) : [];
    const needed = 32 + noteLines.length * 12 + (noteLines.length ? 6 : 0) + itemLines.reduce((n, l) => n + l.length * LINE + GAP, 0);
    let col = colY[0] >= colY[1] ? 0 : 1;
    if (colY[col] - needed < bottom) {
      page = pdf.addPage([W, H]);
      colY = [H - M, H - M];
      col = 0;
    }
    const x = colX[col];
    let cy = colY[col];
    page.drawText(g.title, { x, y: cy - 14, size: 13.5, font: display, color: DENIM });
    page.drawLine({ start: { x, y: cy - 20 }, end: { x: x + colW, y: cy - 20 }, thickness: 1, color: MARIGOLD });
    cy -= 34;
    if (noteLines.length) {
      noteLines.forEach((l, i) => page.drawText(l, { x, y: cy - i * 12, size: 9.5, font: regular, color: DENIM }));
      cy -= noteLines.length * 12 + 6;
    }
    for (const lines of itemLines) {
      page.drawRectangle({ x, y: cy - 2, width: 10, height: 10, borderColor: SKY, borderWidth: 1.2 });
      lines.forEach((l, i) => page.drawText(l, { x: x + 18, y: cy - i * LINE, size: 10, font: regular, color: DARK_DENIM }));
      cy -= lines.length * LINE + GAP;
    }
    colY[col] = cy - 14;
  }

  // Footer on every page
  const pages = pdf.getPages();
  pages.forEach((p, i) => {
    p.drawLine({ start: { x: M, y: 40 }, end: { x: W - M, y: 40 }, thickness: 0.6, color: SKY });
    p.drawText("Peak Pursuit Trekking · Kathmandu, Nepal · Questions? Ask us on WhatsApp", { x: M, y: 26, size: 8.5, font: regular, color: DENIM });
    if (pages.length > 1) {
      const n = `${i + 1} / ${pages.length}`;
      p.drawText(n, { x: W - M - regular.widthOfTextAtSize(n, 8.5), y: 26, size: 8.5, font: regular, color: DENIM });
    }
  });

  const bytes = await pdf.save();
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${disposition}; filename="peak-pursuit-${trekSlug(trek)}-packing-list.pdf"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
