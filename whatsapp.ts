import { Estimate } from '../types';
import { formatINR } from '../i18n';

export function normalizeIndianPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function getWhatsAppUrl(phone: string, message: string): string {
  const cleanPhone = normalizeIndianPhone(phone);
  const encoded = encodeURIComponent(message);
  return cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}

export function triggerExternalLink(url: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function openWhatsAppChat(phone: string, message: string): void {
  triggerExternalLink(getWhatsAppUrl(phone, message));
}

export function getQuotationWhatsAppUrl(estimate: Estimate, companyName: string): string {
  const lines = [
    `*${companyName} — Construction Quotation*`,
    `Quote #: ${estimate.quoteNumber}`,
    `Client: ${estimate.customerName}`,
    `Work Scope: ${estimate.projectType}`,
    estimate.siteAddress ? `Site: ${estimate.siteAddress}` : '',
    '',
    estimate.calculationMode === 'sqft'
      ? `Area: ${estimate.areaSqFt} Sq.Ft @ ${formatINR(estimate.ratePerSqFt)}/Sq.Ft`
      : estimate.calculationMode === 'rft'
      ? `Length: ${estimate.runningFeet} RFT @ ${formatINR(estimate.ratePerRft)}/RFT`
      : 'Detailed Material & Labour Estimate',
    ...estimate.materials
      .filter((m) => m.quantity > 0)
      .map((m) => `• ${m.name}: ${m.quantity} ${m.unit} = ${formatINR(m.quantity * m.rate)}`),
    estimate.labourCost > 0 ? `• Labour Cost: ${formatINR(estimate.labourCost)}` : '',
    estimate.otherCharges > 0 ? `• Other Charges: ${formatINR(estimate.otherCharges)}` : '',
    estimate.discount > 0 ? `• Discount: -${formatINR(estimate.discount)}` : '',
    '',
    `*Estimated Total: ${formatINR(estimate.totalAmount)}*`,
    '',
    estimate.notes ? `Note: ${estimate.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return getWhatsAppUrl(estimate.customerPhone, lines);
}

export function shareQuotationOnWhatsApp(estimate: Estimate, companyName: string): void {
  triggerExternalLink(getQuotationWhatsAppUrl(estimate, companyName));
}
