import jsPDF from 'jspdf';
import { AppSettings, Estimate, FinancialTransaction, Project } from '../types';

function formatPdfCurrency(val: number): string {
  return `Rs. ${Math.round(val || 0).toLocaleString('en-IN')}`;
}

export function generateQuotationPDF(estimate: Estimate, settings: AppSettings): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Navy Banner
  doc.setFillColor(11, 31, 58); // #0B1F3A
  doc.rect(0, 0, pageWidth, 96, 'F');

  // Gold accent bar
  doc.setFillColor(212, 175, 55); // #D4AF37
  doc.rect(0, 96, pageWidth, 4, 'F');

  // Company Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text(settings.companyName || 'SM CONSTRUCTION', 40, 42);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(226, 232, 240);
  doc.text(settings.companyAddress, 40, 60);
  doc.text(
    `Phone: ${settings.companyPhone}  |  Email: ${settings.companyEmail}${
      settings.gstNumber ? `  |  GSTIN: ${settings.gstNumber}` : ''
    }`,
    40,
    75
  );

  // Quotation badge on right
  doc.setTextColor(229, 193, 88);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('ESTIMATE & QUOTATION', pageWidth - 40, 42, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text(`Quote #: ${estimate.quoteNumber}`, pageWidth - 40, 60, { align: 'right' });
  doc.text(`Date: ${estimate.createdAt}`, pageWidth - 40, 75, { align: 'right' });

  // Client Details Box
  let y = 128;
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(40, y, pageWidth - 80, 76, 4, 4, 'FD');

  doc.setTextColor(11, 31, 58);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('PREPARED FOR:', 54, y + 20);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(30, 41, 59);
  doc.text(`${estimate.customerName}  (${estimate.customerPhone})`, 54, y + 36);
  doc.text(`Site Address: ${estimate.siteAddress || 'N/A'}`, 54, y + 52);
  doc.text(`Work Scope: ${estimate.projectType}`, 54, y + 67);

  // Mode summary on right
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(11, 31, 58);
  doc.text('MEASUREMENT BASIS:', pageWidth - 54, y + 20, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  if (estimate.calculationMode === 'sqft') {
    doc.text(
      `Area: ${estimate.areaSqFt.toLocaleString('en-IN')} Sq.Ft @ ${formatPdfCurrency(estimate.ratePerSqFt)}/Sq.Ft`,
      pageWidth - 54,
      y + 38,
      { align: 'right' }
    );
  } else if (estimate.calculationMode === 'rft') {
    doc.text(
      `Length: ${estimate.runningFeet.toLocaleString('en-IN')} RFT @ ${formatPdfCurrency(estimate.ratePerRft)}/RFT`,
      pageWidth - 54,
      y + 38,
      { align: 'right' }
    );
  } else {
    doc.text('Detailed Itemized BOQ', pageWidth - 54, y + 38, { align: 'right' });
  }

  y += 102;

  // Table Header
  doc.setFillColor(11, 31, 58);
  doc.rect(40, y, pageWidth - 80, 24, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('Item / Description', 50, y + 16);
  doc.text('Qty & Unit', 295, y + 16);
  doc.text('Rate', 395, y + 16, { align: 'right' });
  doc.text('Amount', pageWidth - 50, y + 16, { align: 'right' });

  y += 24;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(30, 41, 59);

  const rows: Array<{ desc: string; qty: string; rate: string; total: number }> = [];

  if (estimate.calculationMode === 'sqft' && estimate.areaSqFt > 0) {
    rows.push({
      desc: `${estimate.projectType} (Built-up Sq.Ft Package)`,
      qty: `${estimate.areaSqFt.toLocaleString('en-IN')} Sq.Ft`,
      rate: formatPdfCurrency(estimate.ratePerSqFt),
      total: estimate.areaSqFt * estimate.ratePerSqFt,
    });
  } else if (estimate.calculationMode === 'rft' && estimate.runningFeet > 0) {
    rows.push({
      desc: `${estimate.projectType} (Running Feet Rate)`,
      qty: `${estimate.runningFeet.toLocaleString('en-IN')} RFT`,
      rate: formatPdfCurrency(estimate.ratePerRft),
      total: estimate.runningFeet * estimate.ratePerRft,
    });
  }

  estimate.materials.forEach((m) => {
    if (m.quantity > 0) {
      rows.push({
        desc: m.name,
        qty: `${m.quantity.toLocaleString('en-IN')} ${m.unit}`,
        rate: formatPdfCurrency(m.rate),
        total: Math.round(m.quantity * m.rate),
      });
    }
  });

  if (estimate.labourCost > 0) {
    rows.push({
      desc: 'Construction Labour & Contractor Charges',
      qty: 'Lump Sum',
      rate: '-',
      total: estimate.labourCost,
    });
  }

  if (estimate.otherCharges > 0) {
    rows.push({
      desc: 'Supervision, Shuttering & Misc. Site Charges',
      qty: 'Lump Sum',
      rate: '-',
      total: estimate.otherCharges,
    });
  }

  rows.forEach((row, index) => {
    if (y > 720) {
      doc.addPage();
      y = 50;
    }
    if (index % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(40, y, pageWidth - 80, 22, 'F');
    }
    doc.setDrawColor(226, 232, 240);
    doc.line(40, y + 22, pageWidth - 40, y + 22);

    doc.text(row.desc.slice(0, 44), 50, y + 15);
    doc.text(row.qty, 295, y + 15);
    doc.text(row.rate, 395, y + 15, { align: 'right' });
    doc.text(formatPdfCurrency(row.total), pageWidth - 50, y + 15, { align: 'right' });
    y += 22;
  });

  y += 16;

  // Totals Box
  const summaryX = pageWidth - 250;
  if (estimate.discount > 0) {
    doc.setFontSize(10);
    doc.text('Discount:', summaryX, y);
    doc.text(`- ${formatPdfCurrency(estimate.discount)}`, pageWidth - 50, y, { align: 'right' });
    y += 18;
  }

  doc.setFillColor(11, 31, 58);
  doc.roundedRect(summaryX - 10, y - 4, 220, 30, 4, 4, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('ESTIMATED TOTAL:', summaryX, y + 15);
  doc.setTextColor(229, 193, 88);
  doc.text(formatPdfCurrency(estimate.totalAmount), pageWidth - 50, y + 15, { align: 'right' });

  y += 48;

  // Notes & Terms
  doc.setTextColor(11, 31, 58);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Notes & Terms:', 40, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  const notesLines = doc.splitTextToSize(
    estimate.notes ||
      '1. Quotation valid for 15 days from date of issue.\n2. Material prices subject to market variation.\n3. Water and electricity at site to be arranged by client.',
    pageWidth - 80
  );
  doc.text(notesLines, 40, y + 16);

  // Signature Footer
  const footerY = 775;
  doc.setDrawColor(203, 213, 225);
  doc.line(40, footerY, 200, footerY);
  doc.line(pageWidth - 200, footerY, pageWidth - 40, footerY);
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text('Client Acceptance Signature', 40, footerY + 14);
  doc.text(`For ${settings.companyName}`, pageWidth - 40, footerY + 14, { align: 'right' });

  doc.save(`${estimate.quoteNumber}_${estimate.customerName.replace(/\s+/g, '_')}.pdf`);
}

export function generateMonthlyReportPDF(
  monthLabel: string,
  transactions: FinancialTransaction[],
  projects: Project[],
  settings: AppSettings
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(11, 31, 58);
  doc.rect(0, 0, pageWidth, 82, 'F');
  doc.setFillColor(212, 175, 55);
  doc.rect(0, 82, pageWidth, 4, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(settings.companyName, 40, 38);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(229, 193, 88);
  doc.text(`MONTHLY FINANCIAL STATEMENT — ${monthLabel}`, 40, 58);

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0);
  const netProfit = totalIncome - totalExpense;

  let y = 112;
  doc.setTextColor(11, 31, 58);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`Total Income: ${formatPdfCurrency(totalIncome)}`, 40, y);
  doc.text(`Total Expenses: ${formatPdfCurrency(totalExpense)}`, 230, y);
  doc.text(`Net P&L: ${formatPdfCurrency(netProfit)}`, 420, y);

  y += 28;
  doc.setFillColor(11, 31, 58);
  doc.rect(40, y, pageWidth - 80, 22, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.text('Date', 48, y + 15);
  doc.text('Category', 115, y + 15);
  doc.text('Project / Description', 220, y + 15);
  doc.text('Amount', pageWidth - 48, y + 15, { align: 'right' });

  y += 22;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(30, 41, 59);

  transactions.forEach((tx, idx) => {
    if (y > 750) {
      doc.addPage();
      y = 48;
    }
    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(40, y, pageWidth - 80, 20, 'F');
    }
    const projName = projects.find((p) => p.id === tx.projectId)?.name || 'General';
    doc.text(tx.date, 48, y + 14);
    doc.text(tx.category, 115, y + 14);
    doc.text(`${projName} · ${tx.description}`.slice(0, 46), 220, y + 14);
    doc.setTextColor(tx.type === 'income' ? 22 : 185, tx.type === 'income' ? 163 : 28, tx.type === 'income' ? 74 : 28);
    doc.text(`${tx.type === 'income' ? '+' : '-'}${formatPdfCurrency(tx.amount)}`, pageWidth - 48, y + 14, {
      align: 'right',
    });
    doc.setTextColor(30, 41, 59);
    y += 20;
  });

  doc.save(`SM_Construction_Report_${monthLabel.replace(/\s+/g, '_')}.pdf`);
}
