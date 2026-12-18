import type { jsPDF } from 'jspdf';
import type { OrderRecord } from '../store/useShowroomStore';

const COMPANY_DETAILS = {
  documentTitle: 'Purchase Order',
  name: 'Flora Interiors',
  logoTitle: 'FLORA',
  logoSubtitle: 'INTERIORS HUB',
  logoTagline: 'DESIGN. DECOR. DELIVERED.',
  logoLocation: 'Near Loni Toll Pune',
  address: 'Ground Floor G NO- 913 Kadamwak Wasti Pune Solapur Road Loni Kalbhor',
  phone: '8655870090',
  email: 'florainteriorsapp@gmail.com',
  gstin: '27BEGPS1166E2ZG',
  state: '27-Maharashtra',
  terms: 'Thanks for doing business with us!',
  signatoryLabel: 'AUTHORISED SIGNATORY',
};

const BORDER_COLOR: [number, number, number] = [110, 115, 122];
const HEADER_FILL: [number, number, number] = [243, 244, 246];
const INK_DARK: [number, number, number] = [28, 32, 38];
const INK_MUTED: [number, number, number] = [75, 85, 99];

function formatInrNumber(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return safe.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatUnitLabel(supplyUnit?: string): string {
  if (!supplyUnit) return 'Pcs';
  const normalized = supplyUnit.toLowerCase();
  if (normalized.includes('sq. ft') || normalized.includes('sq.ft')) return 'Sq.Ft';
  if (normalized.includes('running ft')) return 'R.Ft';
  if (normalized.includes('bucket')) return 'Bkt';
  if (normalized.includes('box')) return 'Box';
  if (normalized.includes('panel')) return 'Pnl';
  if (normalized.includes('strip')) return 'Strp';
  if (normalized.includes('rail')) return 'Set';
  if (normalized.includes('fixture')) return 'Pcs';
  if (normalized.includes('piece')) return 'Pcs';
  return 'Pcs';
}

export function formatOrderDateAndTime(order: OrderRecord): {
  dateStr: string;
  timeStr: string;
} {
  let dateObj: Date | null = null;
  if (typeof order.createdAtMs === 'number' && Number.isFinite(order.createdAtMs)) {
    dateObj = new Date(order.createdAtMs);
  } else if (order.createdAt) {
    const parsed = new Date(order.createdAt);
    if (!Number.isNaN(parsed.getTime())) {
      dateObj = parsed;
    }
  }
  if (!dateObj || Number.isNaN(dateObj.getTime())) {
    dateObj = new Date();
  }

  const day = String(dateObj.getDate()).padStart(2, '0');
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const year = dateObj.getFullYear();

  let hours = dateObj.getHours();
  const minutes = String(dateObj.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  if (hours === 0) hours = 12;
  const hourStr = String(hours).padStart(2, '0');

  return {
    dateStr: `${day}/${month}/${year}`,
    timeStr: `${hourStr}:${minutes} ${ampm}`,
  };
}

export function numberToIndianWords(amount: number): string {
  const safe = Math.round(Number.isFinite(amount) ? Math.max(0, amount) : 0);
  if (safe === 0) return 'Zero';

  const ones = [
    '',
    'One',
    'Two',
    'Three',
    'Four',
    'Five',
    'Six',
    'Seven',
    'Eight',
    'Nine',
    'Ten',
    'Eleven',
    'Twelve',
    'Thirteen',
    'Fourteen',
    'Fifteen',
    'Sixteen',
    'Seventeen',
    'Eighteen',
    'Nineteen',
  ];
  const tens = [
    '',
    '',
    'Twenty',
    'Thirty',
    'Forty',
    'Fifty',
    'Sixty',
    'Seventy',
    'Eighty',
    'Ninety',
  ];

  const twoDigits = (n: number): string => {
    if (n === 0) return '';
    if (n < 20) return ones[n];
    return `${tens[Math.floor(n / 10)]}${n % 10 ? ` ${ones[n % 10]}` : ''}`;
  };

  const threeDigits = (n: number): string => {
    if (n === 0) return '';
    const h = Math.floor(n / 100);
    const rem = n % 100;
    const parts: string[] = [];
    if (h > 0) parts.push(`${ones[h]} Hundred`);
    if (rem > 0) parts.push(twoDigits(rem));
    return parts.join(' ');
  };

  const crore = Math.floor(safe / 10000000);
  const lakh = Math.floor((safe % 10000000) / 100000);
  const thousand = Math.floor((safe % 100000) / 1000);
  const rest = safe % 1000;

  const segments: string[] = [];
  if (crore > 0) segments.push(`${threeDigits(crore)} Crore`);
  if (lakh > 0) segments.push(`${twoDigits(lakh)} Lakh`);
  if (thousand > 0) segments.push(`${twoDigits(thousand)} Thousand`);
  if (rest > 0) segments.push(threeDigits(rest));

  return `${segments.join(' ')} Rupees Only`;
}

function drawRupeeGlyph(
  doc: jsPDF,
  x: number,
  baselineY: number,
  fontSizePt: number,
  color: [number, number, number] = INK_DARK,
  bold = false
): number {
  const h = fontSizePt * 0.255;
  const w = h * 0.66;
  const topY = baselineY - h;
  const midY = baselineY - h * 0.66;
  const bendY = baselineY - h * 0.36;

  doc.setDrawColor(...color);
  doc.setLineWidth(bold ? 0.32 : 0.24);
  doc.setLineCap('round');
  doc.setLineJoin('round');

  // Top & middle bars
  doc.line(x, topY, x + w, topY);
  doc.line(x, midY, x + w, midY);

  // Curved belly from top bar around middle bar
  doc.line(x + w * 0.38, topY, x + w * 0.68, topY + h * 0.14);
  doc.line(x + w * 0.68, topY + h * 0.14, x + w * 0.72, (topY + bendY) * 0.5);
  doc.line(x + w * 0.72, (topY + bendY) * 0.5, x + w * 0.55, bendY);
  doc.line(x + w * 0.55, bendY, x + w * 0.06, bendY);

  // Diagonal leg
  doc.line(x + w * 0.06, bendY, x + w * 0.78, baselineY);

  doc.setLineWidth(0.25);
  return w;
}

function drawRupeeAmountRight(
  doc: jsPDF,
  amount: number,
  rightX: number,
  baselineY: number,
  fontSizePt: number,
  color: [number, number, number] = INK_DARK,
  bold = false,
  prefix = ''
): void {
  const numStr = formatInrNumber(amount);
  doc.setFont('helvetica', bold ? 'bold' : 'normal');
  doc.setFontSize(fontSizePt);
  doc.setTextColor(...color);

  const numWidth = doc.getTextWidth(numStr);
  const glyphW = fontSizePt * 0.255 * 0.66;
  const gap = 0.85;
  const rupeeX = rightX - numWidth - gap - glyphW;
  doc.text(numStr, rightX, baselineY, { align: 'right' });
  drawRupeeGlyph(doc, rupeeX, baselineY, fontSizePt, color, bold);
  if (prefix) {
    doc.text(prefix, rupeeX - 0.8, baselineY, { align: 'right' });
  }
}

let cachedRealLogoPng: string | null = null;

async function loadRealFloraLogoPng(): Promise<string | null> {
  if (cachedRealLogoPng) return cachedRealLogoPng;
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to load logo'));
      el.src = '/flora-logo.jpg';
    });
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 290;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#FEF8EC';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#D7D0C3';
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

    const pad = 12;
    const maxW = canvas.width - pad * 2;
    const maxH = canvas.height - pad * 2;
    const ratio = Math.min(maxW / (img.naturalWidth || 1), maxH / (img.naturalHeight || 1));
    const drawW = (img.naturalWidth || maxW) * ratio;
    const drawH = (img.naturalHeight || maxH) * ratio;
    ctx.drawImage(img, (canvas.width - drawW) / 2, (canvas.height - drawH) / 2, drawW, drawH);

    cachedRealLogoPng = canvas.toDataURL('image/png');
    return cachedRealLogoPng;
  } catch {
    return null;
  }
}

function createLogoPngDataUrl(): string | null {
  if (typeof document === 'undefined') return null;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 290;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Warm beige background
    ctx.fillStyle = '#EFECE5';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle inner hairline border
    ctx.strokeStyle = '#D7D0C3';
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

    // "FL" + floral mandala O + "RA"
    ctx.fillStyle = '#5B5146';
    ctx.font = '500 92px Georgia, "Times New Roman", serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText('F', 120, 88);
    ctx.fillText('L', 194, 88);
    ctx.fillText('R', 392, 88);
    ctx.fillText('A', 474, 88);

    // Floral lotus mandala replacing "O"
    const cx = 294;
    const cy = 84;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = '#9D835F';
    ctx.fillStyle = '#B89E79';
    for (let i = 0; i < 12; i += 1) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 6);
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.quadraticCurveTo(9, -24, 0, -40);
      ctx.quadraticCurveTo(-9, -24, 0, -10);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(157, 131, 95, 0.72)' : 'rgba(184, 158, 121, 0.55)';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#EFECE5';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#9D835F';
    ctx.fill();
    ctx.restore();

    // "INTERIORS HUB"
    ctx.fillStyle = '#2B2825';
    ctx.font = '700 44px "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('INTERIORS HUB', canvas.width / 2, 162);

    // Divider line
    ctx.strokeStyle = '#9E9384';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(64, 192);
    ctx.lineTo(canvas.width - 64, 192);
    ctx.stroke();

    // Tagline
    ctx.fillStyle = '#3F3A35';
    ctx.font = '600 22px "Helvetica Neue", Arial, sans-serif';
    ctx.fillText('DESIGN.  DECOR.  DELIVERED.', canvas.width / 2, 222);

    // Bottom info strip
    ctx.fillStyle = '#554F48';
    ctx.font = '500 17px "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`• ${COMPANY_DETAILS.logoLocation}`, 82, 260);
    ctx.textAlign = 'right';
    ctx.fillText(`Tel: ${COMPANY_DETAILS.phone}`, canvas.width - 82, 260);

    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

function createSignaturePngDataUrl(): string | null {
  if (typeof document === 'undefined') return null;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 420;
    canvas.height = 130;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#EAE6DF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Stylized clean signatory flourish
    ctx.beginPath();
    ctx.moveTo(148, 80);
    ctx.bezierCurveTo(162, 50, 178, 34, 190, 32);
    ctx.bezierCurveTo(195, 31, 186, 62, 176, 86);
    ctx.bezierCurveTo(188, 72, 200, 62, 206, 68);
    ctx.bezierCurveTo(211, 74, 205, 84, 214, 78);
    ctx.bezierCurveTo(224, 71, 228, 66, 236, 74);
    ctx.bezierCurveTo(244, 82, 256, 70, 268, 76);
    ctx.stroke();

    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(154, 92);
    ctx.quadraticCurveTo(212, 84, 274, 88);
    ctx.stroke();

    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

function drawVectorLogoFallback(doc: jsPDF, x: number, y: number, w: number, h: number): void {
  doc.setFillColor(239, 236, 229);
  doc.setDrawColor(215, 208, 195);
  doc.rect(x, y, w, h, 'FD');

  // "FL" + floral mandala "O" + "RA"
  const topY = y + 7.4;
  const cx = x + w * 0.455;
  const cy = y + 6.1;

  doc.setTextColor(88, 79, 69);
  doc.setFont('times', 'normal');
  doc.setFontSize(13.5);
  doc.text('F L', cx - 4.2, topY, { align: 'right' });
  doc.text('R A', cx + 4.2, topY, { align: 'left' });

  // Floral sunburst O
  doc.setDrawColor(157, 131, 95);
  doc.setFillColor(184, 158, 121);
  doc.setLineWidth(0.2);
  for (let i = 0; i < 12; i += 1) {
    const angle = (i * Math.PI) / 6;
    const x1 = cx + Math.cos(angle) * 0.9;
    const y1 = cy + Math.sin(angle) * 0.9;
    const x2 = cx + Math.cos(angle) * 3.1;
    const y2 = cy + Math.sin(angle) * 3.1;
    doc.line(x1, y1, x2, y2);
  }
  doc.setFillColor(239, 236, 229);
  doc.circle(cx, cy, 1.15, 'FD');
  doc.setFillColor(157, 131, 95);
  doc.circle(cx, cy, 0.45, 'F');

  doc.setTextColor(43, 40, 37);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.text('INTERIORS HUB', x + w / 2, y + 12.1, { align: 'center' });

  doc.setDrawColor(165, 155, 140);
  doc.setLineWidth(0.18);
  doc.line(x + 4.5, y + 13.6, x + w - 4.5, y + 13.6);

  doc.setTextColor(63, 58, 53);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(4.4);
  doc.text(COMPANY_DETAILS.logoTagline, x + w / 2, y + 16.0, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(3.6);
  doc.setTextColor(85, 79, 72);
  doc.text(COMPANY_DETAILS.logoLocation, x + 4.5, y + 18.8);
  doc.text(COMPANY_DETAILS.phone, x + w - 4.5, y + 18.8, { align: 'right' });
  doc.setDrawColor(...BORDER_COLOR);
  doc.setLineWidth(0.26);
}

function drawVectorSignature(doc: jsPDF, x: number, y: number, w: number, h: number): void {
  doc.setFillColor(234, 230, 223);
  doc.rect(x, y, w, h, 'F');
  doc.setDrawColor(51, 65, 85);
  doc.setLineWidth(0.38);
  doc.setLineCap('round');
  doc.setLineJoin('round');

  const sx = x + w * 0.34;
  const sy = y + h * 0.62;
  doc.lines(
    [
      [1.8, -3.5, 3.2, -5.0, 4.4, -4.6],
      [0.8, 0.4, -1.2, 3.4, -2.0, 5.2],
      [1.4, -1.6, 2.5, -2.6, 3.3, -1.8],
      [0.6, 0.6, -0.1, 1.8, 1.0, 1.2],
      [1.0, -0.6, 1.8, -1.2, 2.6, -0.4],
      [0.9, 0.7, 2.0, -0.5, 3.2, 0.2],
    ],
    sx,
    sy,
    [1, 1],
    'S',
    false
  );
  doc.setLineWidth(0.24);
  doc.line(sx + 0.6, sy + 1.5, sx + 12.2, sy + 1.1);
  doc.setDrawColor(...BORDER_COLOR);
  doc.setLineWidth(0.26);
}

export async function generateOrderBillPdf(order: OrderRecord): Promise<jsPDF> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 10;
  const contentWidth = pageWidth - marginX * 2; // 190mm
  const bottomLimit = pageHeight - 12;

  const { dateStr, timeStr } = formatOrderDateAndTime(order);

  // Pre-compute totals
  let computedSubtotal = 0;
  let totalQuantity = 0;
  for (const entry of order.items) {
    const qty = Number(entry.quantity) || 0;
    const unitPrice = Number(entry.product.pricePlaceholderValue) || 0;
    totalQuantity += qty;
    computedSubtotal += unitPrice * qty;
  }

  const subtotalValue =
    typeof order.subtotalValue === 'number' && order.subtotalValue > 0
      ? order.subtotalValue
      : computedSubtotal;
  const discountValue = Number(order.discountValue) || 0;
  const totalPayable =
    typeof order.totalValue === 'number'
      ? Math.max(0, order.totalValue)
      : Math.max(0, subtotalValue - discountValue);

  const isPaidOnline =
    order.paymentProvider === 'razorpay' ||
    order.status === 'Payment Verified';
  const advanceAmount = isPaidOnline ? totalPayable : 0;
  const balanceAmount = Math.max(0, totalPayable - advanceAmount);

  // Top centered title ("Purchase Order")
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.setTextColor(45, 50, 56);
  doc.text(COMPANY_DETAILS.documentTitle, pageWidth / 2, 13.5, { align: 'center' });

  let cursorY = 17.5;
  doc.setDrawColor(...BORDER_COLOR);
  doc.setLineWidth(0.26);

  // 1. Brand Header Box
  const headerH = 25;
  doc.rect(marginX, cursorY, contentWidth, headerH);

  const logoX = marginX + 2;
  const logoY = cursorY + 2;
  const logoW = 46;
  const logoH = 21;
  const logoPng = (await loadRealFloraLogoPng()) || createLogoPngDataUrl();
  if (logoPng) {
    doc.addImage(logoPng, 'PNG', logoX, logoY, logoW, logoH);
  } else {
    drawVectorLogoFallback(doc, logoX, logoY, logoW, logoH);
  }

  const infoX = logoX + logoW + 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14.5);
  doc.setTextColor(...INK_DARK);
  doc.text(COMPANY_DETAILS.name, infoX, cursorY + 7.2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...INK_MUTED);
  doc.text(COMPANY_DETAILS.address, infoX, cursorY + 12.2, {
    maxWidth: contentWidth - (infoX - marginX) - 3,
  });

  // 2-column company metadata
  const metaY1 = cursorY + 17.5;
  const metaY2 = cursorY + 22;
  const metaCol2X = infoX + 68;

  const drawLabelValue = (
    label: string,
    value: string,
    x: number,
    y: number,
    fontSize = 8
  ) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(...INK_MUTED);
    doc.text(label, x, y);
    const labelW = doc.getTextWidth(label);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...INK_DARK);
    doc.text(value, x + labelW + 1.2, y);
  };

  drawLabelValue('Phone:', COMPANY_DETAILS.phone, infoX, metaY1, 8);
  drawLabelValue('GSTIN:', COMPANY_DETAILS.gstin, infoX, metaY2, 8);
  drawLabelValue('Email:', COMPANY_DETAILS.email, metaCol2X, metaY1, 8);
  drawLabelValue('State:', COMPANY_DETAILS.state, metaCol2X, metaY2, 8);

  cursorY += headerH;

  // 2. Order To & Order Details Split Box
  const halfW = contentWidth / 2;
  const splitX = marginX + halfW;
  const subHeaderH = 5.6;

  // Prepare wrapped left column text to compute dynamic height
  const customerName = (order.customerName || 'Valued Customer').trim();
  const addressParts = [
    order.deliveryAddress?.trim(),
    [order.deliveryCity?.trim(), order.deliveryPincode?.trim()]
      .filter(Boolean)
      .join(' - '),
  ].filter(Boolean);
  const fullAddress = addressParts.join(', ');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const wrappedAddress = fullAddress
    ? doc.splitTextToSize(fullAddress, halfW - 6)
    : [];

  const leftLineCount =
    1 + // Name
    wrappedAddress.length +
    1 + // Contact No
    (order.customerEmail ? 1 : 0) +
    1; // State
  const rightLineCount = 5; // Order No, Date, Time, Due Date, Place Of Supply
  const bodyH = Math.max(24, Math.max(leftLineCount, rightLineCount) * 4.5 + 4);

  // Outer rect for Order To / Order Details
  doc.rect(marginX, cursorY, contentWidth, subHeaderH + bodyH);
  doc.line(splitX, cursorY, splitX, cursorY + subHeaderH + bodyH);
  doc.line(marginX, cursorY + subHeaderH, marginX + contentWidth, cursorY + subHeaderH);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...INK_DARK);
  doc.text('Order To:', marginX + 2.5, cursorY + 3.9);
  doc.text('Order Details:', splitX + 2.5, cursorY + 3.9);

  // Left body: Order To
  let ly = cursorY + subHeaderH + 4.8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...INK_DARK);
  doc.text(customerName.toUpperCase(), marginX + 2.5, ly, {
    maxWidth: halfW - 5,
  });
  ly += 4.5;

  if (wrappedAddress.length > 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...INK_MUTED);
    doc.text(wrappedAddress, marginX + 2.5, ly);
    ly += wrappedAddress.length * 4.1;
  }

  drawLabelValue('Contact No:', order.customerPhone || '-', marginX + 2.5, ly, 7.8);
  ly += 4.3;

  if (order.customerEmail) {
    drawLabelValue('Email:', order.customerEmail, marginX + 2.5, ly, 7.8);
    ly += 4.3;
  }

  drawLabelValue('State:', COMPANY_DETAILS.state, marginX + 2.5, ly, 7.8);

  // Right body: Order Details
  let ry = cursorY + subHeaderH + 4.8;
  const orderIdFontSize = order.id.length > 26 ? 6.8 : 7.8;
  drawLabelValue('Order No.:', order.id, splitX + 2.5, ry, orderIdFontSize);
  ry += 4.5;
  drawLabelValue('Date:', dateStr, splitX + 2.5, ry, 7.8);
  ry += 4.5;
  drawLabelValue('Time:', timeStr, splitX + 2.5, ry, 7.8);
  ry += 4.5;
  drawLabelValue('Due Date:', dateStr, splitX + 2.5, ry, 7.8);
  ry += 4.5;
  drawLabelValue('Place Of Supply:', COMPANY_DETAILS.state, splitX + 2.5, ry, 7.8);

  cursorY += subHeaderH + bodyH + 2;

  // 3. Transportation Details Box
  const transportBodyH = 10.5;
  doc.rect(marginX, cursorY, contentWidth, subHeaderH + transportBodyH);
  doc.line(marginX, cursorY + subHeaderH, marginX + contentWidth, cursorY + subHeaderH);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...INK_DARK);
  doc.text('Transportation Details:', marginX + 2.5, cursorY + 3.9);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...INK_MUTED);
  doc.text('Transport Name:', marginX + 2.5, cursorY + subHeaderH + 4.3);
  doc.text('Vehicle Number:', marginX + 2.5, cursorY + subHeaderH + 8.6);

  cursorY += subHeaderH + transportBodyH + 2;

  // 4. Items Table
  const cols = [
    { key: 'idx', label: '#', width: 9, align: 'left' as const },
    { key: 'name', label: 'Item name', width: 72, align: 'left' as const },
    { key: 'hsn', label: 'HSN/ SAC', width: 22, align: 'left' as const },
    { key: 'qty', label: 'Quantity', width: 19, align: 'right' as const },
    { key: 'unit', label: 'Unit', width: 16, align: 'right' as const },
    { key: 'rate', label: 'Price/ Unit(', width: 26, align: 'right' as const, hasRupee: true },
    { key: 'amount', label: 'Amount(', width: 26, align: 'right' as const, hasRupee: true },
  ];

  const colStarts: number[] = [];
  let accX = marginX;
  for (const col of cols) {
    colStarts.push(accX);
    accX += col.width;
  }

  const drawTableHeader = (y: number): number => {
    const h = 7;
    doc.setFillColor(...HEADER_FILL);
    doc.rect(marginX, y, contentWidth, h, 'FD');

    for (let i = 1; i < colStarts.length; i += 1) {
      doc.line(colStarts[i], y, colStarts[i], y + h);
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...INK_DARK);

    cols.forEach((col, i) => {
      const cellLeft = colStarts[i];
      const cellRight = cellLeft + col.width;
      const textY = y + 4.7;

      if (col.hasRupee) {
        const closeParenW = doc.getTextWidth(')');
        const glyphW = 8 * 0.255 * 0.66;
        const rightPad = cellRight - 2;
        const rupeeX = rightPad - closeParenW - glyphW - 0.55;
        doc.text(')', rightPad, textY, { align: 'right' });
        drawRupeeGlyph(doc, rupeeX, textY, 8, INK_DARK, true);
        doc.text(col.label, rupeeX - 0.45, textY, { align: 'right' });
      } else if (col.align === 'right') {
        doc.text(col.label, cellRight - 2, textY, { align: 'right' });
      } else {
        doc.text(col.label, cellLeft + 2, textY);
      }
    });

    return y + h;
  };

  cursorY = drawTableHeader(cursorY);

  for (let index = 0; index < order.items.length; index += 1) {
    const entry = order.items[index];
    const qty = Number(entry.quantity) || 0;
    const unitPrice = Number(entry.product.pricePlaceholderValue) || 0;
    const lineAmount = unitPrice * qty;
    const unitLabel = formatUnitLabel(entry.product.supplyUnit);
    const hsnCode = (entry.product as { hsnCode?: string }).hsnCode || '';

    const itemColW = cols[1].width - 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    const titleLines = doc.splitTextToSize(entry.product.name, itemColW);

    const subParts: string[] = [];
    if (
      entry.product.sku &&
      !entry.product.name.toLowerCase().includes(entry.product.sku.toLowerCase())
    ) {
      subParts.push(entry.product.sku);
    }
    if (entry.product.material) subParts.push(entry.product.material);
    if (entry.product.dimensions) subParts.push(entry.product.dimensions);
    const subText = subParts.join(' • ');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.6);
    const subLines = subText ? doc.splitTextToSize(`(${subText})`, itemColW) : [];

    const rowH = Math.max(
      10,
      3.5 + titleLines.length * 3.6 + (subLines.length > 0 ? subLines.length * 3.1 + 0.8 : 0) + 1.8
    );

    if (cursorY + rowH > bottomLimit - 18) {
      doc.addPage();
      cursorY = 14;
      cursorY = drawTableHeader(cursorY);
    }

    doc.setDrawColor(...BORDER_COLOR);
    doc.rect(marginX, cursorY, contentWidth, rowH);
    for (let i = 1; i < colStarts.length; i += 1) {
      doc.line(colStarts[i], cursorY, colStarts[i], cursorY + rowH);
    }

    const rowCenterTextY = cursorY + 4.8;

    // #
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...INK_MUTED);
    doc.text(String(index + 1), colStarts[0] + 2, rowCenterTextY);

    // Item name + subtitle
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...INK_DARK);
    doc.text(titleLines, colStarts[1] + 2, cursorY + 4.3);

    if (subLines.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.6);
      doc.setTextColor(...INK_MUTED);
      doc.text(subLines, colStarts[1] + 2, cursorY + 4.3 + titleLines.length * 3.6);
    }

    // HSN/SAC
    if (hsnCode) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(...INK_MUTED);
      doc.text(hsnCode, colStarts[2] + 2, rowCenterTextY);
    }

    // Quantity
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...INK_DARK);
    doc.text(String(qty), colStarts[3] + cols[3].width - 2, rowCenterTextY, {
      align: 'right',
    });

    // Unit
    doc.text(unitLabel, colStarts[4] + cols[4].width - 2, rowCenterTextY, {
      align: 'right',
    });

    // Price / Unit
    drawRupeeAmountRight(
      doc,
      unitPrice,
      colStarts[5] + cols[5].width - 2,
      rowCenterTextY,
      8,
      INK_DARK,
      false
    );

    // Amount
    drawRupeeAmountRight(
      doc,
      lineAmount,
      colStarts[6] + cols[6].width - 2,
      rowCenterTextY,
      8,
      INK_DARK,
      false
    );

    cursorY += rowH;
  }

  // Total Row in Table
  const totalRowH = 6.8;
  if (cursorY + totalRowH > bottomLimit - 68) {
    doc.addPage();
    cursorY = 14;
    cursorY = drawTableHeader(cursorY);
  }

  doc.setDrawColor(...BORDER_COLOR);
  doc.rect(marginX, cursorY, contentWidth, totalRowH);
  for (let i = 1; i < colStarts.length; i += 1) {
    doc.line(colStarts[i], cursorY, colStarts[i], cursorY + totalRowH);
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...INK_DARK);
  doc.text('Total', colStarts[1] + 2, cursorY + 4.7);
  doc.text(String(totalQuantity), colStarts[3] + cols[3].width - 2, cursorY + 4.7, {
    align: 'right',
  });
  drawRupeeAmountRight(
    doc,
    subtotalValue,
    colStarts[6] + cols[6].width - 2,
    cursorY + 4.7,
    8.2,
    INK_DARK,
    true
  );

  cursorY += totalRowH + 1.8;

  // Ensure space for bottom summary + terms + signatory (~70mm)
  if (cursorY + 68 > bottomLimit) {
    doc.addPage();
    cursorY = 14;
  }

  // 5. Payment Mode & Totals Split Section
  const leftSummaryW = 112;
  const rightSummaryW = contentWidth - leftSummaryW; // 78mm
  const rightSummaryX = marginX + leftSummaryW;

  const wordsText = numberToIndianWords(totalPayable);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  const wrappedWords = doc.splitTextToSize(wordsText, rightSummaryW - 5);

  const hasDiscount = discountValue > 0;
  const topTotalBlockH = hasDiscount ? 16.5 : 7.5;
  const wordsHeaderH = 5.5;
  const wordsBodyH = Math.max(7.5, wrappedWords.length * 3.8 + 3);
  const advanceBlockH = 11;
  const summaryTotalH = topTotalBlockH + wordsHeaderH + wordsBodyH + advanceBlockH;

  // Left Payment Mode Box
  doc.setDrawColor(...BORDER_COLOR);
  doc.rect(marginX, cursorY, leftSummaryW, summaryTotalH);
  doc.line(marginX, cursorY + subHeaderH, marginX + leftSummaryW, cursorY + subHeaderH);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...INK_DARK);
  doc.text('Payment Mode:', marginX + 2.5, cursorY + 3.9);

  const paymentLabel =
    order.paymentProvider === 'cod'
      ? 'Cash on Delivery'
      : order.paymentProvider === 'razorpay'
      ? 'Online Payment (Razorpay)'
      : 'Credit';

  let payY = cursorY + subHeaderH + 4.8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...INK_MUTED);
  doc.text(paymentLabel, marginX + 2.5, payY);
  payY += 4.5;

  if (order.paymentId) {
    doc.setFontSize(7.4);
    doc.text(`Payment Ref: ${order.paymentId}`, marginX + 2.5, payY);
    payY += 4.2;
  }
  if (order.couponCode) {
    doc.setFontSize(7.4);
    doc.text(`Coupon Applied: ${order.couponCode}`, marginX + 2.5, payY);
  }

  // Right Totals & Amount in Words Box
  doc.rect(rightSummaryX, cursorY, rightSummaryW, summaryTotalH);
  const labelColX = rightSummaryX + 2.5;
  const colonColX = rightSummaryX + 27;
  const amountRightX = rightSummaryX + rightSummaryW - 2.5;

  let rySum = cursorY + 4.8;
  if (hasDiscount) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...INK_MUTED);
    doc.text('Subtotal', labelColX, rySum);
    doc.text(':', colonColX, rySum);
    drawRupeeAmountRight(doc, subtotalValue, amountRightX, rySum, 7.8, INK_DARK, false);
    rySum += 4.3;

    doc.text('Discount', labelColX, rySum);
    doc.text(':', colonColX, rySum);
    drawRupeeAmountRight(doc, discountValue, amountRightX, rySum, 7.8, INK_MUTED, false, '-');
    rySum += 4.8;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...INK_DARK);
  doc.text('Total', labelColX, rySum);
  doc.text(':', colonColX, rySum);
  drawRupeeAmountRight(doc, totalPayable, amountRightX, rySum, 8.2, INK_DARK, true);

  const wordsHeaderY = cursorY + topTotalBlockH;
  doc.line(rightSummaryX, wordsHeaderY, rightSummaryX + rightSummaryW, wordsHeaderY);
  doc.line(
    rightSummaryX,
    wordsHeaderY + wordsHeaderH,
    rightSummaryX + rightSummaryW,
    wordsHeaderY + wordsHeaderH
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...INK_DARK);
  doc.text('Order Amount in Words:', labelColX, wordsHeaderY + 3.9);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...INK_MUTED);
  doc.text(wrappedWords, labelColX, wordsHeaderY + wordsHeaderH + 4.3);

  const advanceTopY = wordsHeaderY + wordsHeaderH + wordsBodyH;
  doc.line(rightSummaryX, advanceTopY, rightSummaryX + rightSummaryW, advanceTopY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...INK_MUTED);
  doc.text('Advance', labelColX, advanceTopY + 4.4);
  doc.text(':', colonColX, advanceTopY + 4.4);
  drawRupeeAmountRight(
    doc,
    advanceAmount,
    amountRightX,
    advanceTopY + 4.4,
    7.8,
    INK_DARK,
    false
  );

  doc.text('Balance', labelColX, advanceTopY + 9);
  doc.text(':', colonColX, advanceTopY + 9);
  drawRupeeAmountRight(
    doc,
    balanceAmount,
    amountRightX,
    advanceTopY + 9,
    7.8,
    INK_DARK,
    false
  );

  cursorY += summaryTotalH + 2;

  // 6. Terms & Conditions Box
  const termsBodyH = 8;
  doc.rect(marginX, cursorY, contentWidth, subHeaderH + termsBodyH);
  doc.line(marginX, cursorY + subHeaderH, marginX + contentWidth, cursorY + subHeaderH);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...INK_DARK);
  doc.text('Terms & Conditions:', marginX + 2.5, cursorY + 3.9);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...INK_MUTED);
  doc.text(COMPANY_DETAILS.terms, marginX + 2.5, cursorY + subHeaderH + 5);

  cursorY += subHeaderH + termsBodyH + 2;

  // 7. For Flora Interiors Signature Box (Right Half)
  const sigBoxX = marginX + halfW - 2;
  const sigBoxW = halfW + 2;
  const sigBodyH = 22;

  doc.rect(sigBoxX, cursorY, sigBoxW, subHeaderH + sigBodyH);
  doc.line(sigBoxX, cursorY + subHeaderH, sigBoxX + sigBoxW, cursorY + subHeaderH);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...INK_DARK);
  doc.text(`For ${COMPANY_DETAILS.name}:`, sigBoxX + 2.5, cursorY + 3.9);

  const sigPng = createSignaturePngDataUrl();
  const sigImgW = 36;
  const sigImgH = 11.2;
  const sigImgX = sigBoxX + (sigBoxW - sigImgW) / 2;
  const sigImgY = cursorY + subHeaderH + 2.5;
  if (sigPng) {
    doc.addImage(sigPng, 'PNG', sigImgX, sigImgY, sigImgW, sigImgH);
  } else {
    drawVectorSignature(doc, sigImgX, sigImgY, sigImgW, sigImgH);
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(...INK_DARK);
  doc.text(
    COMPANY_DETAILS.signatoryLabel,
    sigBoxX + sigBoxW / 2,
    cursorY + subHeaderH + sigBodyH - 3,
    { align: 'center' }
  );

  return doc;
}

export async function downloadOrderBill(order: OrderRecord): Promise<void> {
  const doc = await generateOrderBillPdf(order);
  doc.save(`Flora-Interiors-Order-${order.id}.pdf`);
}
