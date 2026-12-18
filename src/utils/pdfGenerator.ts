import { depositTerms, refundTerms } from "../deposit";
import { jsPDF } from 'jspdf';
import { WHATSAPP_NUMBER_DISPLAY } from '../data/toursData';

export interface PdfDetailRow {
  label: string;
  value: string;
}

export interface PdfPriceLine {
  label: string;
  amount: string;
}

export interface PdfSectionItem {
  title: string;
  detail?: string;
  checked?: boolean;
}

export interface PdfSection {
  title: string;
  items: PdfSectionItem[];
}

export interface TripPdfDocumentData {
  kind: 'excursion' | 'booking' | 'combo';
  filename: string;
  documentTitle: string;
  referenceCode?: string;
  statusLabel?: string;
  headline: string;
  subheadline: string;
  generatedDate: string;
  details: PdfDetailRow[];
  pricing: {
    label: string;
    totalLabel: string;
    breakdownLines: PdfPriceLine[];
    note?: string;
  };
  sections: PdfSection[];
  whatsappSummary: string;
}

/**
 * Normalize characters that jsPDF's built-in Helvetica WinAnsi encoding
 * cannot render cleanly so the exported PDF never shows garbled glyphs.
 */
export const sanitizePdfText = (input: string): string =>
  input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022|\u00B7/g, ' ')
    .replace(/\u2192/g, '->')
    .replace(/\u2248/g, '~')
    .replace(/\u2713|\u2714/g, '[x]')
    .replace(/\u00E9/g, 'e')
    .replace(/[^\x20-\x7E\xA0-\xFF\n]/g, '')
    .trim();

export const slugifyFilename = (raw: string): string =>
  raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'trip-plan';

export const generatePrezziPdfBlob = (
  data: TripPdfDocumentData
): { blob: Blob; filename: string } => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  const bottomLimit = pageHeight - 20;

  let y = 0;

  const drawTopHeader = () => {
    // Deep Jamaican Emerald header band
    doc.setFillColor(0, 64, 37);
    doc.rect(0, 0, pageWidth, 28, 'F');

    // Gold accent stripe
    doc.setFillColor(255, 184, 0);
    doc.rect(0, 28, pageWidth, 1.8, 'F');

    // Brand Title
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('PREZZI TOURS JAMAICA', margin, 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(209, 250, 229);
    doc.text('Your Journey, Our Priority!  |  Licensed Island Excursions & Transfers', margin, 20);

    // Right side WhatsApp dispatch contact
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(255, 184, 0);
    doc.text(`WhatsApp: ${WHATSAPP_NUMBER_DISPLAY}`, pageWidth - margin, 13, {
      align: 'right',
    });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(255, 255, 255);
    doc.text(sanitizePdfText(data.generatedDate), pageWidth - margin, 20, {
      align: 'right',
    });

    y = 39;
  };

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > bottomLimit) {
      doc.addPage();
      y = 18;
    }
  };

  drawTopHeader();

  // Document Type / Reference Line
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(0, 90, 54);
  const metaParts = [sanitizePdfText(data.documentTitle.toUpperCase())];
  if (data.referenceCode) metaParts.push(`REF: ${sanitizePdfText(data.referenceCode)}`);
  if (data.statusLabel) metaParts.push(sanitizePdfText(data.statusLabel.toUpperCase()));
  doc.text(metaParts.join('   |   '), margin, y);
  y += 7;

  // Main Headline
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.setTextColor(17, 24, 39);
  const headlineLines = doc.splitTextToSize(sanitizePdfText(data.headline), contentWidth);
  doc.text(headlineLines, margin, y);
  y += headlineLines.length * 7.5 + 1;

  // Subheadline
  if (data.subheadline) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(63, 73, 66);
    const subLines = doc.splitTextToSize(sanitizePdfText(data.subheadline), contentWidth);
    doc.text(subLines, margin, y);
    y += subLines.length * 5 + 4;
  }

  // Details Two-Column Box
  if (data.details.length > 0) {
    const colWidth = (contentWidth - 8) / 2;
    const rows = Math.ceil(data.details.length / 2);
    const boxHeight = rows * 12 + 8;
    ensureSpace(boxHeight + 4);

    doc.setFillColor(243, 244, 240);
    doc.setDrawColor(215, 224, 218);
    doc.roundedRect(margin, y, contentWidth, boxHeight, 2.5, 2.5, 'FD');

    const boxTop = y + 7;
    data.details.forEach((row, idx) => {
      const col = idx % 2;
      const rIdx = Math.floor(idx / 2);
      const rx = margin + 4 + col * (colWidth + 4);
      const ry = boxTop + rIdx * 12;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(75, 85, 99);
      doc.text(sanitizePdfText(row.label.toUpperCase()), rx, ry);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(17, 24, 39);
      const valLines = doc.splitTextToSize(sanitizePdfText(row.value), colWidth - 2);
      doc.text(valLines[0] || '', rx, ry + 4.5);
    });

    y += boxHeight + 6;
  }

  // Pricing Summary Card
  {
    const breakdownCount = data.pricing.breakdownLines.length;
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    const noteLines = doc.splitTextToSize(
      sanitizePdfText([depositTerms, refundTerms, data.pricing.note].filter(Boolean).join(' ')),
      contentWidth - 10
    );
    const pricingHeight = 18 + breakdownCount * 5.5 + (noteLines.length > 0 ? noteLines.length * 4.5 + 3 : 0);

    ensureSpace(pricingHeight + 4);
    doc.setFillColor(230, 245, 238);
    doc.setDrawColor(0, 90, 54);
    doc.roundedRect(margin, y, contentWidth, pricingHeight, 2.5, 2.5, 'FD');

    let py = y + 7;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(0, 64, 37);
    doc.text(sanitizePdfText(data.pricing.label), margin + 5, py);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(0, 90, 54);
    doc.text(sanitizePdfText(data.pricing.totalLabel), pageWidth - margin - 5, py, {
      align: 'right',
    });
    py += 6.5;

    data.pricing.breakdownLines.forEach((line) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(63, 73, 66);
      doc.text(sanitizePdfText(line.label), margin + 5, py);
      doc.setFont('helvetica', 'bold');
      doc.text(sanitizePdfText(line.amount), pageWidth - margin - 5, py, {
        align: 'right',
      });
      py += 5.5;
    });

    if (noteLines.length > 0) {
      py += 1;
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.setTextColor(124, 88, 0);
      doc.text(noteLines, margin + 5, py);
    }

    y += pricingHeight + 8;
  }

  // Content Sections (Itinerary, Included, Packing Checklist, etc.)
  data.sections.forEach((section) => {
    if (section.items.length === 0) return;

    ensureSpace(16);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(0, 64, 37);
    doc.text(sanitizePdfText(section.title), margin, y);

    doc.setDrawColor(215, 224, 218);
    doc.line(margin, y + 2, pageWidth - margin, y + 2);
    y += 7;

    section.items.forEach((item) => {
      const hasCheckbox = typeof item.checked === 'boolean';
      const indent = hasCheckbox ? 7 : 4;
      const textWidth = contentWidth - indent;

      const titleLines = doc.splitTextToSize(sanitizePdfText(item.title), textWidth);
      const detailLines = item.detail
        ? doc.splitTextToSize(sanitizePdfText(item.detail), textWidth)
        : [];

      const itemHeight = titleLines.length * 4.8 + detailLines.length * 4.2 + 3;
      ensureSpace(itemHeight);

      if (hasCheckbox) {
        if (item.checked) {
          doc.setFillColor(0, 90, 54);
          doc.setDrawColor(0, 90, 54);
          doc.rect(margin, y - 3.3, 3.6, 3.6, 'FD');
          doc.setDrawColor(255, 255, 255);
          doc.setLineWidth(0.5);
          doc.line(margin + 0.8, y - 1.5, margin + 1.6, y - 0.6);
          doc.line(margin + 1.6, y - 0.6, margin + 2.9, y - 2.6);
          doc.setLineWidth(0.2);
        } else {
          doc.setDrawColor(107, 114, 128);
          doc.rect(margin, y - 3.3, 3.6, 3.6, 'S');
        }
      } else {
        doc.setFillColor(0, 90, 54);
        doc.circle(margin + 1.3, y - 1.3, 0.9, 'F');
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.8);
      if (hasCheckbox && item.checked) {
        doc.setTextColor(75, 85, 99);
      } else {
        doc.setTextColor(17, 24, 39);
      }
      doc.text(titleLines, margin + indent, y);
      y += titleLines.length * 4.8;

      if (detailLines.length > 0) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.8);
        doc.setTextColor(75, 85, 99);
        doc.text(detailLines, margin + indent, y);
        y += detailLines.length * 4.2;
      }

      y += 2.2;
    });

    y += 4;
  });

  // Add page footers across all generated pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(229, 231, 235);
    doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(107, 114, 128);
    doc.text(
      `Prezzi Tours Jamaica  |  Montego Bay - Ocho Rios - Falmouth - Negril  |  WhatsApp ${WHATSAPP_NUMBER_DISPLAY}`,
      margin,
      pageHeight - 8
    );
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 8, {
      align: 'right',
    });
  }

  return {
    blob: doc.output('blob'),
    filename: data.filename.endsWith('.pdf') ? data.filename : `${data.filename}.pdf`,
  };
};
