import { z } from "zod";

const money = z.string().refine((value) => {
  if (!value) return false;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0;
}, "Enter a valid amount of 0 or more.");

const validDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date.");

export const receiptSchema = z.object({
  landlordName: z.string().trim().min(1, "Enter the landlord's name."),
  businessName: z.string(),
  landlordPhone: z.string(),
  landlordEmail: z.string().trim().refine((value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), "Enter a valid email address."),
  landlordAddress: z.string(),
  landlordLogo: z.string(),
  authorizedBy: z.string(),
  tenantName: z.string().trim().min(1, "Enter the tenant's name."),
  additionalTenantName: z.string(),
  propertyAddress: z.string().trim().min(1, "Enter the property address."),
  unitNumber: z.string(),
  city: z.string().trim().min(1, "Enter the city."),
  state: z.string().trim().min(1, "Select a state."),
  zipCode: z.string().trim().min(1, "Enter the ZIP code."),
  receiptNumber: z.string().trim().min(1, "Enter a receipt number."),
  paymentDate: validDate,
  rentPeriodStart: validDate,
  rentPeriodEnd: validDate,
  paymentStatus: z.enum(["Paid in Full", "Partial Payment"]),
  totalRentDue: money,
  amountReceived: money,
  paymentMethod: z.enum(["Cash", "Check", "Bank Transfer", "Money Order", "Online Payment", "Other"]),
  referenceNumber: z.string(),
  notes: z.string(),
}).superRefine((values, context) => {
  const due = Number(values.totalRentDue);
  const received = Number(values.amountReceived);
  if (received > due) {
    context.addIssue({ code: "custom", path: ["amountReceived"], message: "Amount received cannot exceed rent due." });
  }
  if (values.rentPeriodEnd < values.rentPeriodStart) {
    context.addIssue({ code: "custom", path: ["rentPeriodEnd"], message: "The rent period end cannot be before the start." });
  }
  const isFull = due > 0 && received === due;
  if (values.paymentStatus === "Paid in Full" && !isFull) {
    context.addIssue({ code: "custom", path: ["paymentStatus"], message: "Paid in Full requires the amount received to equal rent due." });
  }
  if (values.paymentStatus === "Partial Payment" && (due <= 0 || received >= due)) {
    context.addIssue({ code: "custom", path: ["paymentStatus"], message: "Partial Payment requires an amount received below rent due." });
  }
});

export type ReceiptInput = z.infer<typeof receiptSchema>;
