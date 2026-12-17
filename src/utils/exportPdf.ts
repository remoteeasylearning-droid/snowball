import {jsPDF} from 'jspdf';
import {COVER_THEMES, DEFAULT_AUTHOR_NAME, DEFAULT_STORY_TITLE, HERO_SNOWGLOBE_IMAGE} from '../data/stops';
import {CoverThemeId} from '../types/story';

interface ExportBookOptions {
  title: string;
  author: string;
  paragraphs: string[];
  coverThemeId: CoverThemeId;
}

interface FontCache {
  serifNormal: string;
  serifBold: string;
  sansNormal: string;
  sansBold: string;
  snowglobeDataUrl: string | null;
}

let cachedAssets: FontCache | null = null;

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

async function fetchBase64(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Не вдалося завантажити ресурс: ${url}`);
  }
  const buffer = await res.arrayBuffer();
  return arrayBufferToBase64(buffer);
}

async function fetchImageDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Image read error'));
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

async function loadPdfAssets(): Promise<FontCache> {
  if (cachedAssets) return cachedAssets;

  const baseUrl = import.meta.env.BASE_URL;
  const [serifNormal, serifBold, sansNormal, sansBold, snowglobeDataUrl] = await Promise.all([
    fetchBase64(`${baseUrl}fonts/DejaVuSerif.ttf`),
    fetchBase64(`${baseUrl}fonts/DejaVuSerif-Bold.ttf`),
    fetchBase64(`${baseUrl}fonts/DejaVuSans.ttf`),
    fetchBase64(`${baseUrl}fonts/DejaVuSans-Bold.ttf`),
    fetchImageDataUrl(HERO_SNOWGLOBE_IMAGE),
  ]);

  cachedAssets = {serifNormal, serifBold, sansNormal, sansBold, snowglobeDataUrl};
  return cachedAssets;
}

function drawSnowflakeVector(doc: jsPDF, cx: number, cy: number, radius: number, colorHex: string) {
  doc.setDrawColor(colorHex);
  doc.setLineWidth(0.35);
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i;
    const x2 = cx + Math.cos(angle) * radius;
    const y2 = cy + Math.sin(angle) * radius;
    doc.line(cx, cy, x2, y2);

    const branchDist = radius * 0.6;
    const bx = cx + Math.cos(angle) * branchDist;
    const by = cy + Math.sin(angle) * branchDist;
    const bLen = radius * 0.28;
    doc.line(bx, by, bx + Math.cos(angle + 0.6) * bLen, by + Math.sin(angle + 0.6) * bLen);
    doc.line(bx, by, bx + Math.cos(angle - 0.6) * bLen, by + Math.sin(angle - 0.6) * bLen);
  }
}

export function sanitizeFilename(name: string, fallback: string): string {
  const cleaned = name
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '')
    .replace(/\s+/g, '_');
  return cleaned.length > 0 ? cleaned.slice(0, 60) : fallback;
}

export async function exportStoryToPdf(options: ExportBookOptions): Promise<void> {
  const assets = await loadPdfAssets();
  const theme = COVER_THEMES.find((t) => t.id === options.coverThemeId) ?? COVER_THEMES[0];
  const title = options.title.trim() || DEFAULT_STORY_TITLE;
  const author = options.author.trim() || DEFAULT_AUTHOR_NAME;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  // Register full Cyrillic TTF fonts
  doc.addFileToVFS('DejaVuSerif.ttf', assets.serifNormal);
  doc.addFont('DejaVuSerif.ttf', 'DejaVuSerif', 'normal');
  doc.addFileToVFS('DejaVuSerif-Bold.ttf', assets.serifBold);
  doc.addFont('DejaVuSerif-Bold.ttf', 'DejaVuSerif', 'bold');
  doc.addFileToVFS('DejaVuSans.ttf', assets.sansNormal);
  doc.addFont('DejaVuSans.ttf', 'DejaVuSans', 'normal');
  doc.addFileToVFS('DejaVuSans-Bold.ttf', assets.sansBold);
  doc.addFont('DejaVuSans-Bold.ttf', 'DejaVuSans', 'bold');

  const pageWidth = 210;
  const pageHeight = 297;

  // --- PAGE 1: WINTER BOOK COVER ---
  doc.setFillColor(theme.pdfBgHex);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Outer and inner decorative winter frame
  doc.setDrawColor(theme.pdfBorderHex);
  doc.setLineWidth(1.2);
  doc.roundedRect(14, 14, pageWidth - 28, pageHeight - 28, 6, 6, 'S');
  doc.setLineWidth(0.35);
  doc.roundedRect(18, 18, pageWidth - 36, pageHeight - 36, 4, 4, 'S');

  // Corner vector snowflakes
  drawSnowflakeVector(doc, 27, 27, 4.5, theme.pdfAccentHex);
  drawSnowflakeVector(doc, pageWidth - 27, 27, 4.5, theme.pdfAccentHex);
  drawSnowflakeVector(doc, 27, pageHeight - 27, 4.5, theme.pdfAccentHex);
  drawSnowflakeVector(doc, pageWidth - 27, pageHeight - 27, 4.5, theme.pdfAccentHex);

  // Kicker label
  doc.setFont('DejaVuSans', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(theme.pdfAccentHex);
  doc.text('Зимова казка з чарівної снігової кулі', pageWidth / 2, 38, {align: 'center'});

  // Cover Illustration
  if (assets.snowglobeDataUrl) {
    const imgSize = 96;
    const imgX = (pageWidth - imgSize) / 2;
    const imgY = 50;
    doc.setDrawColor(theme.pdfBorderHex);
    doc.setLineWidth(0.7);
    doc.roundedRect(imgX - 2, imgY - 2, imgSize + 4, imgSize + 4, 5, 5, 'S');
    doc.addImage(assets.snowglobeDataUrl, 'JPEG', imgX, imgY, imgSize, imgSize);
  }

  // Cover Title
  doc.setFont('DejaVuSerif', 'bold');
  doc.setFontSize(23);
  doc.setTextColor(theme.pdfTextHex);
  const titleLines = doc.splitTextToSize(title, 148);
  const titleStartY = 172;
  doc.text(titleLines, pageWidth / 2, titleStartY, {align: 'center', lineHeightFactor: 1.35});

  // Divider line
  const dividerY = titleStartY + titleLines.length * 11 + 8;
  doc.setDrawColor(theme.pdfAccentHex);
  doc.setLineWidth(0.5);
  doc.line(70, dividerY, pageWidth - 70, dividerY);

  // Author Attribution
  doc.setFont('DejaVuSans', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(theme.pdfTextHex);
  doc.text(`Автор: ${author}`, pageWidth / 2, dividerY + 14, {align: 'center'});

  // Bottom emblem note
  doc.setFont('DejaVuSans', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(theme.pdfAccentHex);
  doc.text('Таємниці снігової кулі', pageWidth / 2, pageHeight - 28, {align: 'center'});

  // --- PAGE 2+: STORY PAGES ---
  const marginX = 24;
  const maxTextWidth = pageWidth - marginX * 2;
  const topStartY = 40;
  const bottomLimitY = pageHeight - 26;

  const drawStoryPageChrome = (pageNum: number) => {
    doc.setFillColor('#FFFFFF');
    doc.rect(0, 0, pageWidth, pageHeight, 'F');

    doc.setDrawColor('#C8D9EC');
    doc.setLineWidth(0.5);
    doc.roundedRect(14, 14, pageWidth - 28, pageHeight - 28, 4, 4, 'S');

    drawSnowflakeVector(doc, 22, 22, 3.2, '#7EA4CA');
    drawSnowflakeVector(doc, pageWidth - 22, 22, 3.2, '#7EA4CA');

    doc.setFont('DejaVuSans', 'normal');
    doc.setFontSize(9);
    doc.setTextColor('#5E738D');
    doc.text(title, pageWidth / 2, 23, {align: 'center'});
    doc.text(`Сторінка ${pageNum}`, pageWidth / 2, pageHeight - 19, {align: 'center'});
  };

  doc.addPage();
  let pageNumber = 2;
  drawStoryPageChrome(pageNumber);

  // Story Title & Author on first content page
  let cursorY = topStartY;
  doc.setFont('DejaVuSerif', 'bold');
  doc.setFontSize(18);
  doc.setTextColor('#1E2A3B');
  const pageTitleLines = doc.splitTextToSize(title, maxTextWidth);
  doc.text(pageTitleLines, pageWidth / 2, cursorY, {align: 'center', lineHeightFactor: 1.3});
  cursorY += pageTitleLines.length * 8.5 + 4;

  doc.setFont('DejaVuSans', 'normal');
  doc.setFontSize(11);
  doc.setTextColor('#4B5D75');
  doc.text(`Автор: ${author}`, pageWidth / 2, cursorY, {align: 'center'});
  cursorY += 10;

  doc.setDrawColor('#D5E3F1');
  doc.setLineWidth(0.4);
  doc.line(marginX + 20, cursorY, pageWidth - marginX - 20, cursorY);
  cursorY += 12;

  // Story Paragraphs
  doc.setFont('DejaVuSerif', 'normal');
  doc.setFontSize(12.5);
  doc.setTextColor('#1E2A3B');

  const lineHeightMm = 7.4;

  for (const paragraph of options.paragraphs) {
    const lines = doc.splitTextToSize(paragraph, maxTextWidth);
    for (const line of lines) {
      if (cursorY + lineHeightMm > bottomLimitY) {
        doc.addPage();
        pageNumber += 1;
        drawStoryPageChrome(pageNumber);
        cursorY = topStartY;
        doc.setFont('DejaVuSerif', 'normal');
        doc.setFontSize(12.5);
        doc.setTextColor('#1E2A3B');
      }
      doc.text(line, marginX, cursorY);
      cursorY += lineHeightMm;
    }
    cursorY += 5.5;
  }

  // Gentle closing snowflake
  if (cursorY + 12 <= bottomLimitY) {
    drawSnowflakeVector(doc, pageWidth / 2, cursorY + 4, 4, '#6F9AC7');
  }

  const filename = `${sanitizeFilename(title, 'зимова_історія')}.pdf`;
  doc.save(filename);
}
