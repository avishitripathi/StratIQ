import { MarketReport } from '../types';
import { formatCurrency } from '../data/markets';

function sanitizePdfText(text: string): string {
  return text
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

interface TextLine {
  text: string;
  size: number;
  bold: boolean;
  gapAfter: number;
  color?: [number, number, number];
}

function buildReportLines(report: MarketReport): TextLine[] {
  const comps = report.competitorsSnapshot;
  const avg =
    comps.length > 0
      ? comps.reduce((sum, c) => sum + c.priceMonthly, 0) / comps.length
      : 0;
  const sorted = [...comps].sort((a, b) => a.priceMonthly - b.priceMonthly);
  const lowest = sorted[0];
  const highest = sorted[sorted.length - 1];

  const lines: TextLine[] = [
    { text: 'StratIQ Market Research Report', size: 10, bold: true, gapAfter: 8, color: [0.255, 0.412, 0.882] },
    { text: report.title, size: 18, bold: true, gapAfter: 6, color: [0.063, 0.094, 0.157] },
    {
      text: `Industry: ${report.industryName}   |   Date: ${report.date}`,
      size: 10,
      bold: false,
      gapAfter: 14,
      color: [0.263, 0.275, 0.329],
    },
  ];

  for (const wrapped of wrapText(report.summary, 88)) {
    lines.push({ text: wrapped, size: 10, bold: false, gapAfter: 4, color: [0.2, 0.22, 0.27] });
  }
  lines.push({ text: ' ', size: 8, bold: false, gapAfter: 6 });

  lines.push({ text: '1. Pricing Overview', size: 13, bold: true, gapAfter: 6, color: [0.063, 0.094, 0.157] });
  lines.push({
    text: `Competitors Analysed: ${comps.length}   |   Average Price: ${formatCurrency(avg)} / user / mo   |   Benchmark Features: ${report.benchmarkFeatures}`,
    size: 10,
    bold: false,
    gapAfter: 4,
  });
  if (lowest && highest) {
    lines.push({
      text: `Lowest Price: ${formatCurrency(lowest.priceMonthly)} (${lowest.name})   |   Highest Price: ${formatCurrency(highest.priceMonthly)} (${highest.name})`,
      size: 10,
      bold: false,
      gapAfter: 12,
    });
  }

  lines.push({ text: '2. Competitor Comparison', size: 13, bold: true, gapAfter: 6, color: [0.063, 0.094, 0.157] });
  for (const c of comps) {
    lines.push({
      text: `${c.name}  -  ${c.priceLabel}  |  Free Plan: ${c.freePlan}  |  Features: ${c.featuresSupported}/${report.benchmarkFeatures}`,
      size: 9.5,
      bold: true,
      gapAfter: 2,
      color: [0.063, 0.094, 0.157],
    });
    for (const wrapped of wrapText(`Audience: ${c.targetAudience}. Key features: ${c.keyFeatures}.`, 92)) {
      lines.push({ text: wrapped, size: 9, bold: false, gapAfter: 2, color: [0.3, 0.32, 0.38] });
    }
    lines.push({ text: ' ', size: 4, bold: false, gapAfter: 4 });
  }

  lines.push({ text: '3. Feature Gaps & Opportunities', size: 13, bold: true, gapAfter: 6, color: [0.063, 0.094, 0.157] });
  lines.push({ text: 'Commonly Offered:', size: 10, bold: true, gapAfter: 2 });
  for (const item of report.featureGaps.commonlyOffered) {
    lines.push({ text: `- ${item}`, size: 9.5, bold: false, gapAfter: 2 });
  }
  lines.push({ text: 'Missing From Most:', size: 10, bold: true, gapAfter: 2 });
  for (const item of report.featureGaps.missingFromMost) {
    lines.push({ text: `- ${item}`, size: 9.5, bold: false, gapAfter: 2 });
  }
  lines.push({ text: 'Differentiation Opportunities:', size: 10, bold: true, gapAfter: 2 });
  for (const item of report.featureGaps.differentiationOpportunities) {
    lines.push({ text: `- ${item}`, size: 9.5, bold: false, gapAfter: 2 });
  }

  lines.push({ text: ' ', size: 8, bold: false, gapAfter: 6 });
  lines.push({ text: '4. Business Recommendations', size: 13, bold: true, gapAfter: 6, color: [0.063, 0.094, 0.157] });
  for (const rec of report.recommendations) {
    lines.push({
      text: `${rec.title} (${rec.priority})`,
      size: 10,
      bold: true,
      gapAfter: 2,
      color: [0.063, 0.094, 0.157],
    });
    for (const wrapped of wrapText(rec.description, 90)) {
      lines.push({ text: wrapped, size: 9.5, bold: false, gapAfter: 2, color: [0.26, 0.28, 0.33] });
    }
    lines.push({ text: ' ', size: 4, bold: false, gapAfter: 4 });
  }

  return lines;
}

function generatePdfBytes(lines: TextLine[]): Uint8Array {
  const pageHeight = 792;
  const pageWidth = 612;
  const marginX = 48;
  const startY = 744;
  const minY = 54;

  const pages: string[][] = [];
  let currentCommands: string[] = [];
  let y = startY;

  for (const line of lines) {
    const needed = line.size + line.gapAfter;
    if (y - needed < minY && currentCommands.length > 0) {
      pages.push(currentCommands);
      currentCommands = [];
      y = startY;
    }

    const fontRef = line.bold ? '/F2' : '/F1';
    const [r, g, b] = line.color ?? [0.12, 0.15, 0.22];
    const safe = sanitizePdfText(line.text);

    currentCommands.push(
      `BT ${fontRef} ${line.size} Tf ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg 1 0 0 1 ${marginX} ${y.toFixed(1)} Tm (${safe}) Tj ET`
    );
    y -= needed;
  }

  if (currentCommands.length > 0) {
    pages.push(currentCommands);
  }

  const objects: string[] = [];
  const pushObj = (body: string): number => {
    objects.push(body);
    return objects.length;
  };

  const fontRegularId = pushObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const fontBoldId = pushObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
  const pagesNodeId = pushObj(''); // placeholder
  const pageIds: number[] = [];

  for (let i = 0; i < pages.length; i++) {
    const footer = `BT /F1 8 Tf 0.435 0.467 0.545 rg 1 0 0 1 ${marginX} 30 Tm (StratIQ - Market Research & Competitor Intelligence   |   Page ${i + 1} of ${pages.length}) Tj ET`;
    const stream = [...pages[i], footer].join('\n');
    const contentId = pushObj(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    const pageId = pushObj(
      `<< /Type /Page /Parent ${pagesNodeId} 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }

  objects[pagesNodeId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;
  const catalogId = pushObj(`<< /Type /Catalog /Pages ${pagesNodeId} 0 R >>`);

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];

  for (let i = 0; i < objects.length; i++) {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${offsets[i].toString().padStart(10, '0')} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const encoder = new TextEncoder();
  return encoder.encode(pdf);
}

export function downloadReportPdf(report: MarketReport): void {
  const bytes = generatePdfBytes(buildReportLines(report));
  const arrayBuffer = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength
  ) as ArrayBuffer;
  const blob = new Blob([arrayBuffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const filename = `${report.title.replace(/[^a-zA-Z0-9\s-&]/g, '').trim()}.pdf`;
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadReportCsv(report: MarketReport): void {
  const headers = [
    'Company Name',
    'Starting Price (USD/mo)',
    'Price Label',
    'Free Plan',
    'Features Supported',
    'Benchmark Total',
    'Key Features',
    'Target Audience',
  ];

  const escapeCsv = (val: string | number) => {
    const str = String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };

  const rows = report.competitorsSnapshot.map((c) =>
    [
      c.name,
      c.priceMonthly.toFixed(2),
      c.priceLabel,
      c.freePlan,
      c.featuresSupported,
      report.benchmarkFeatures,
      c.keyFeatures,
      c.targetAudience,
    ]
      .map(escapeCsv)
      .join(',')
  );

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${report.title.replace(/[^a-zA-Z0-9\s-&]/g, '').trim()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
