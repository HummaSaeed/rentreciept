import { jsPDF } from "jspdf";
import type { ReceiptData } from "./receipt";

export function formatCurrency(value: string) {
  const number = Number(value || 0);
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number.isFinite(number) ? number : 0);
}

export function formatDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
    .format(new Date(Date.UTC(year, month - 1, day)));
}

export function getOutstandingBalance(data: ReceiptData) {
  const due = Number(data.totalRentDue || 0);
  const received = Number(data.amountReceived || 0);
  return Math.max(0, due - received);
}

export function downloadReceiptPdf(data: ReceiptData) {
  const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "letter" });
  const pageWidth = 612;
  const left = 48;
  const right = pageWidth - 48;
  let y = 52;

  doc.setFillColor(20, 73, 91);
  doc.rect(0, 0, pageWidth, 34, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("RENT RECEIPT", pageWidth / 2, 22, { align: "center" });

  y = 64;
  if (data.landlordLogo) {
    const format = data.landlordLogo.startsWith("data:image/jpeg") ? "JPEG" : "PNG";
    doc.addImage(data.landlordLogo, format, left, 42, 64, 42);
    y = 100;
  }
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text(`Receipt No: ${data.receiptNumber}`, left, y);
  doc.text(`Payment Date: ${formatDate(data.paymentDate)}`, right, y, { align: "right" });

  y += 28;
  doc.setDrawColor(203, 213, 225);
  doc.line(left, y, right, y);
  y += 24;

  function section(title: string) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(20, 73, 91);
    doc.text(title.toUpperCase(), left, y);
    y += 14;
  }

  section("From");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(data.landlordName, left, y);
  y += 15;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  const landlordDetails = [data.businessName, data.landlordAddress, data.landlordPhone, data.landlordEmail].filter(Boolean);
  for (const detail of landlordDetails) {
    const lines = doc.splitTextToSize(detail, 250);
    doc.text(lines, left, y);
    y += lines.length * 12;
  }

  y += 10;
  section("Received From");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(data.tenantName, left, y);
  y += 15;
  if (data.additionalTenantName) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(`Additional tenant: ${data.additionalTenantName}`, left, y);
    y += 15;
  }

  y += 10;
  section("Rental Property");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const address = [data.propertyAddress, data.unitNumber ? `Unit ${data.unitNumber}` : "", `${data.city}, ${data.state} ${data.zipCode}`].filter(Boolean).join("\n");
  const addressLines = doc.splitTextToSize(address, 500);
  doc.text(addressLines, left, y);
  y += addressLines.length * 13 + 10;

  section("Payment Details");
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(left, y - 8, right - left, 94, 4, 4, "F");

  const col2 = left + 260;
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text("Rent Period", left + 12, y + 12);
  doc.text("Total Rent Due", col2, y + 12);
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.text(`${formatDate(data.rentPeriodStart)} - ${formatDate(data.rentPeriodEnd)}`, left + 12, y + 30);
  doc.text(formatCurrency(data.totalRentDue), col2, y + 30);

  doc.setFont("helvetica", "normal");
  doc.setTextColor(71, 85, 105);
  doc.text("Amount Received", left + 12, y + 54);
  doc.text("Outstanding Balance", col2, y + 54);
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.text(formatCurrency(data.amountReceived), left + 12, y + 72);
  doc.text(formatCurrency(String(getOutstandingBalance(data))), col2, y + 72);
  y += 112;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text("Payment Method", left, y);
  doc.text("Payment Status", 260, y);
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.text(data.paymentMethod, left, y + 16);
  doc.text(data.paymentStatus, 260, y + 16);
  y += 38;

  if (data.referenceNumber) {
    doc.setFont("helvetica", "normal");
    doc.setTextColor(71, 85, 105);
    doc.text("Reference / Transaction Number", left, y);
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.text(data.referenceNumber, left, y + 16);
    y += 38;
  }

  if (data.notes) {
    section("Notes");
    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(9);
    const noteLines = doc.splitTextToSize(data.notes, right - left);
    doc.text(noteLines, left, y);
    y += noteLines.length * 12 + 14;
  }

  if (data.authorizedBy && y < 720) {
    doc.setDrawColor(148, 163, 184);
    doc.line(left, y + 20, left + 190, y + 20);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text(data.authorizedBy, left, y + 14);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text("Landlord / Authorized By", left, y + 34);
  }

  const safeNumber = data.receiptNumber.replace(/[^a-z0-9-_]/gi, "-") || "receipt";
  doc.save(`rent-receipt-${safeNumber}.pdf`);
}
