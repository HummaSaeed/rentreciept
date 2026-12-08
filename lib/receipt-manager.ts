import type { ReceiptData } from "@/lib/receipt";
import { getOutstandingBalance } from "@/lib/pdf-generator";
import { receiptSchema } from "@/lib/receipt-validation";

export type LandlordProfile = Pick<
  ReceiptData,
  "landlordName" | "businessName" | "landlordPhone" | "landlordEmail" | "landlordAddress" | "landlordLogo" | "authorizedBy"
>;

export type SavedTenant = Pick<
  ReceiptData,
  "tenantName" | "propertyAddress" | "unitNumber" | "city" | "state" | "zipCode" | "totalRentDue"
> & { id: string };

export type ReceiptHistoryEntry = {
  id: string;
  receiptNumber: string;
  paymentDate: string;
  tenantName: string;
  property: string;
  rentDue: string;
  amountPaid: string;
  balance: string;
  paymentMethod: string;
  receipt: ReceiptData;
};

export type LocalDataBackup = {
  version: 1;
  landlordProfile: LandlordProfile | null;
  savedTenants: SavedTenant[];
  receiptHistory: ReceiptHistoryEntry[];
};

export const RECEIPT_STORAGE_KEYS = {
  landlordProfile: "rentReceipt.landlordProfile",
  savedTenants: "rentReceipt.savedTenants",
  receiptHistory: "receiptHistory",
} as const;

export function createHistoryEntry(receipt: ReceiptData): ReceiptHistoryEntry {
  const property = [
    receipt.propertyAddress,
    receipt.unitNumber ? `Unit ${receipt.unitNumber}` : "",
    [receipt.city, receipt.state, receipt.zipCode].filter(Boolean).join(", "),
  ].filter(Boolean).join(", ");

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    receiptNumber: receipt.receiptNumber,
    paymentDate: receipt.paymentDate,
    tenantName: receipt.tenantName,
    property,
    rentDue: receipt.totalRentDue,
    amountPaid: receipt.amountReceived,
    balance: String(getOutstandingBalance(receipt)),
    paymentMethod: receipt.paymentMethod,
    receipt,
  };
}

export function isLocalDataBackup(value: unknown): value is LocalDataBackup {
  if (!value || typeof value !== "object") return false;
  const backup = value as Partial<LocalDataBackup>;
  const profileFields = [
    "landlordName",
    "businessName",
    "landlordPhone",
    "landlordEmail",
    "landlordAddress",
    "landlordLogo",
    "authorizedBy",
  ] as const;
  const tenantFields = [
    "tenantName",
    "propertyAddress",
    "unitNumber",
    "city",
    "state",
    "zipCode",
    "totalRentDue",
  ] as const;
  return backup.version === 1
    && (backup.landlordProfile === null || isLandlordProfile(backup.landlordProfile, profileFields))
    && Array.isArray(backup.savedTenants)
    && Array.isArray(backup.receiptHistory)
    && backup.savedTenants.every((tenant) =>
      tenant && typeof tenant === "object"
      && typeof tenant.id === "string"
      && tenantFields.every((field) => typeof tenant[field] === "string"),
    )
    && backup.receiptHistory.every((entry) =>
      entry && typeof entry === "object"
      && typeof entry.id === "string"
      && typeof entry.receiptNumber === "string"
      && typeof entry.paymentDate === "string"
      && typeof entry.tenantName === "string"
      && typeof entry.property === "string"
      && typeof entry.rentDue === "string"
      && typeof entry.amountPaid === "string"
      && typeof entry.balance === "string"
      && typeof entry.paymentMethod === "string"
      && receiptSchema.safeParse(entry.receipt).success,
    );
}

function isLandlordProfile(value: unknown, fields: readonly (keyof LandlordProfile)[]): value is LandlordProfile {
  if (!value || typeof value !== "object") return false;
  const profile = value as Record<string, unknown>;
  return fields.every((field) => typeof profile[field] === "string");
}

export function nextReceiptNumber(current: string) {
  const match = current.match(/^(.*?)(\d+)$/);
  if (!match) return "RR-0001";
  const [, prefix, digits] = match;
  return `${prefix}${String(Number(digits) + 1).padStart(digits.length, "0")}`;
}

export function receiptSummary(receipt: ReceiptData) {
  return `Rent Receipt #${receipt.receiptNumber} | Tenant: ${receipt.tenantName} | Paid: ${formatCurrency(receipt.amountReceived)} | Balance: ${formatCurrency(String(getOutstandingBalance(receipt)))} | Date: ${receipt.paymentDate}`;
}

function formatCurrency(value: string) {
  const amount = Number(value || 0);
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number.isFinite(amount) ? amount : 0);
}
