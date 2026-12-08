import { z } from "zod";

const decimal = /^\d{1,9}(\.\d{1,2})?$/;
const dimension = /^\d{1,3}(\.\d)?$/;
const dueDay = /^(?:[1-9]|[12]\d|3[01])$/;

const optionalText = (max: number) =>
  z.string().trim().max(max).optional().or(z.literal(""));

export const propertyTypes = [
  "single_family",
  "multi_family",
  "condo",
  "townhouse",
  "apartment",
  "other",
] as const;

export const propertySchema = z.object({
  propertyName: z.string().trim().min(1, "Enter a property name.").max(120),
  propertyType: z.enum(propertyTypes),
  addressLine1: z.string().trim().min(1, "Enter the street address.").max(200),
  addressLine2: optionalText(200),
  city: z.string().trim().min(1, "Enter a city.").max(100),
  state: z.string().trim().min(1, "Enter a state.").max(100),
  zipCode: z.string().trim().min(1, "Enter a ZIP code.").max(20),
  country: z.string().trim().min(1, "Enter a country.").max(100),
  notes: optionalText(2000),
});

export const unitSchema = z.object({
  unitNumber: z.string().trim().min(1, "Enter a unit number.").max(40),
  bedrooms: z.union([z.literal(""), z.string().regex(dimension)]),
  bathrooms: z.union([z.literal(""), z.string().regex(dimension)]),
  monthlyRent: z
    .string()
    .regex(decimal, "Enter a rent amount with no more than 2 decimal places."),
  rentDueDay: z.string().regex(dueDay, "Choose a due day from 1 to 31."),
  status: z.enum(["active", "inactive"]),
});

export const tenantSchema = z.object({
  fullName: z.string().trim().min(1, "Enter the tenant's name.").max(120),
  email: z.union([
    z.literal(""),
    z.string().trim().email("Enter a valid email address.").max(320),
  ]),
  phone: optionalText(40),
  status: z.enum(["active", "inactive"]),
  notes: optionalText(2000),
});

const validDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date.")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
  }, "Enter a valid date.");

export const leaseSchema = z
  .object({
    propertyId: z.string().uuid("Choose a property."),
    unitId: z.string().uuid("Choose a unit."),
    leaseStartDate: validDate,
    leaseEndDate: z.union([z.literal(""), validDate]),
    monthlyRent: z.string().regex(decimal, "Enter a valid rent amount."),
    securityDeposit: z.string().regex(decimal, "Enter a valid deposit amount."),
    rentDueDay: z.string().regex(dueDay, "Choose a due day from 1 to 31."),
    status: z.enum(["active", "ended", "terminated"]),
  })
  .refine(
    ({ leaseStartDate, leaseEndDate }) =>
      !leaseEndDate || leaseEndDate >= leaseStartDate,
    {
      path: ["leaseEndDate"],
      message: "The end date must be on or after the start date.",
    },
  );

export const onboardingSchema = z.object({
  fullName: z.string().trim().min(1, "Enter your full name.").max(120),
  businessName: optionalText(160),
  phone: optionalText(40),
  propertyName: z.string().trim().min(1, "Enter a property name.").max(120),
  propertyType: z.enum(propertyTypes),
  addressLine1: z.string().trim().min(1, "Enter the street address.").max(200),
  addressLine2: optionalText(200),
  city: z.string().trim().min(1, "Enter a city.").max(100),
  state: z.string().trim().min(1, "Enter a state.").max(100),
  zipCode: z.string().trim().min(1, "Enter a ZIP code.").max(20),
  country: z.string().trim().min(1, "Enter a country.").max(100),
  unitNumber: z.string().trim().min(1, "Enter a unit number.").max(40),
  bedrooms: z.union([z.literal(""), z.string().regex(dimension)]),
  bathrooms: z.union([z.literal(""), z.string().regex(dimension)]),
  monthlyRent: z
    .string()
    .regex(decimal, "Enter a rent amount with no more than 2 decimal places."),
  rentDueDay: z.string().regex(dueDay, "Choose a due day from 1 to 31."),
});

export const profileSchema = z.object({
  fullName: z.string().trim().min(1, "Enter your full name.").max(120),
  businessName: optionalText(160),
  phone: optionalText(40),
});

export type PropertyInput = z.infer<typeof propertySchema>;
export type UnitInput = z.infer<typeof unitSchema>;
export type TenantInput = z.infer<typeof tenantSchema>;
export type LeaseInput = z.infer<typeof leaseSchema>;
export type OnboardingInput = z.infer<typeof onboardingSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
