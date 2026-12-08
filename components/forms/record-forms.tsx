"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  useForm,
  useWatch,
  type FieldPath,
  type UseFormRegister,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  archiveProperty,
  archiveTenant,
  saveLease,
  saveProperty,
  saveTenant,
  saveUnit,
} from "@/app/actions/records";
import { saveLandlordProfile } from "@/app/actions/profile";
import type { ActionResult } from "@/lib/validation/auth";
import {
  leaseSchema,
  propertySchema,
  propertyTypes,
  profileSchema,
  tenantSchema,
  unitSchema,
  type LeaseInput,
  type PropertyInput,
  type ProfileInput,
  type TenantInput,
  type UnitInput,
} from "@/lib/validation/records";
import type {
  LeaseRow,
  PropertyRow,
  TenantRow,
  UnitRow,
} from "@/lib/supabase/database.types";

const control =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15";
const primaryButton =
  "inline-flex h-11 items-center justify-center rounded-lg bg-teal-800 px-5 text-sm font-semibold text-white hover:bg-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 disabled:cursor-not-allowed disabled:opacity-60";

function ResultMessage({ result }: { result: ActionResult | null }) {
  if (!result) return null;
  return (
    <p
      role={result.success ? "status" : "alert"}
      className={`rounded-lg px-4 py-3 text-sm ${
        result.success ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"
      }`}
    >
      {result.message}
    </p>
  );
}

function Field<T extends Record<string, unknown>>({
  label,
  name,
  register,
  error,
  optional,
  ...attributes
}: {
  label: string;
  name: FieldPath<T>;
  register: UseFormRegister<T>;
  error?: string;
  optional?: boolean;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name">) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={String(name)} className="block text-sm font-medium text-slate-700">
        {label}{optional && <span className="font-normal text-slate-400"> · optional</span>}
      </label>
      <input
        id={String(name)}
        {...register(name)}
        {...attributes}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${String(name)}-error` : undefined}
        className={control}
      />
      {error && <p id={`${String(name)}-error`} className="text-sm text-rose-700">{error}</p>}
    </div>
  );
}

function SelectField<T extends Record<string, unknown>>({
  label,
  name,
  register,
  error,
  children,
  onChange,
  ...attributes
}: {
  label: string;
  name: FieldPath<T>;
  register: UseFormRegister<T>;
  error?: string;
  children: React.ReactNode;
} & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "name">) {
  const registration = register(name);
  return (
    <div className="space-y-1.5">
      <label htmlFor={String(name)} className="block text-sm font-medium text-slate-700">{label}</label>
      <select
        id={String(name)}
        {...registration}
        {...attributes}
        onChange={(event) => {
          void registration.onChange(event);
          onChange?.(event);
        }}
        className={control}
        aria-invalid={Boolean(error)}
      >
        {children}
      </select>
      {error && <p className="text-sm text-rose-700">{error}</p>}
    </div>
  );
}

function useSaveResult() {
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();
  return { result, setResult, pending, startTransition };
}

export function PropertyForm({ property }: { property?: PropertyRow }) {
  const router = useRouter();
  const { result, setResult, pending, startTransition } = useSaveResult();
  const form = useForm<PropertyInput>({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      propertyName: property?.property_name ?? "",
      propertyType: (property?.property_type as PropertyInput["propertyType"]) ?? "single_family",
      addressLine1: property?.address_line_1 ?? "",
      addressLine2: property?.address_line_2 ?? "",
      city: property?.city ?? "",
      state: property?.state ?? "",
      zipCode: property?.zip_code ?? "",
      country: property?.country ?? "United States",
      notes: property?.notes ?? "",
    },
  });
  const error = (name: FieldPath<PropertyInput>) => form.getFieldState(name).error?.message;

  function submit(values: PropertyInput) {
    setResult(null);
    startTransition(async () => {
      const saved = await saveProperty(values, property?.id);
      setResult(saved);
      if (saved.success && saved.id) router.push(`/dashboard/properties/${saved.id}`);
      if (saved.success && property) router.refresh();
    });
  }

  return (
    <form className="space-y-5" noValidate onSubmit={form.handleSubmit(submit)}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Property name" name="propertyName" register={form.register} error={error("propertyName")} />
        <SelectField label="Property type" name="propertyType" register={form.register}>
          {propertyTypes.map((type) => <option value={type} key={type}>{propertyTypeLabel[type]}</option>)}
        </SelectField>
        <div className="sm:col-span-2">
          <Field label="Street address" name="addressLine1" register={form.register} error={error("addressLine1")} autoComplete="address-line1" />
        </div>
        <div className="sm:col-span-2">
          <Field label="Address line 2" name="addressLine2" register={form.register} error={error("addressLine2")} optional autoComplete="address-line2" />
        </div>
        <Field label="City" name="city" register={form.register} error={error("city")} autoComplete="address-level2" />
        <Field label="State" name="state" register={form.register} error={error("state")} autoComplete="address-level1" />
        <Field label="ZIP code" name="zipCode" register={form.register} error={error("zipCode")} autoComplete="postal-code" />
        <Field label="Country" name="country" register={form.register} error={error("country")} autoComplete="country-name" />
      </div>
      <Field label="Notes" name="notes" register={form.register} error={error("notes")} optional />
      <ResultMessage result={result} />
      <button className={primaryButton} type="submit" disabled={pending}>
        {pending ? "Saving..." : property ? "Save property" : "Add property"}
      </button>
    </form>
  );
}

const propertyTypeLabel: Record<(typeof propertyTypes)[number], string> = {
  single_family: "Single-family home",
  multi_family: "Multi-family",
  condo: "Condo",
  townhouse: "Townhouse",
  apartment: "Apartment",
  other: "Other",
};

export function UnitForm({
  propertyId,
  unit,
}: {
  propertyId: string;
  unit?: UnitRow;
}) {
  const router = useRouter();
  const { result, setResult, pending, startTransition } = useSaveResult();
  const form = useForm<UnitInput>({
    resolver: zodResolver(unitSchema),
    defaultValues: {
      unitNumber: unit?.unit_number ?? "",
      bedrooms: unit?.bedrooms == null ? "" : String(unit.bedrooms),
      bathrooms: unit?.bathrooms == null ? "" : String(unit.bathrooms),
      monthlyRent: unit ? Number(unit.monthly_rent).toFixed(2) : "",
      rentDueDay: String(unit?.rent_due_day ?? 1),
      status: (unit?.status as UnitInput["status"]) ?? "active",
    },
  });
  const error = (name: FieldPath<UnitInput>) => form.getFieldState(name).error?.message;

  function submit(values: UnitInput) {
    setResult(null);
    startTransition(async () => {
      const saved = await saveUnit(values, propertyId, unit?.id);
      setResult(saved);
      if (saved.success) router.refresh();
    });
  }

  return (
    <form className="space-y-4" noValidate onSubmit={form.handleSubmit(submit)}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Unit number" name="unitNumber" register={form.register} error={error("unitNumber")} />
        <Field label="Monthly rent (USD)" name="monthlyRent" register={form.register} error={error("monthlyRent")} inputMode="decimal" />
        <Field label="Bedrooms" name="bedrooms" register={form.register} error={error("bedrooms")} optional inputMode="decimal" />
        <Field label="Bathrooms" name="bathrooms" register={form.register} error={error("bathrooms")} optional inputMode="decimal" />
        <Field label="Rent due day" name="rentDueDay" register={form.register} error={error("rentDueDay")} inputMode="numeric" />
        <SelectField label="Unit status" name="status" register={form.register}>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </SelectField>
      </div>
      <ResultMessage result={result} />
      <button className={primaryButton} type="submit" disabled={pending}>
        {pending ? "Saving..." : unit ? "Save unit" : "Add unit"}
      </button>
    </form>
  );
}

export function TenantForm({ tenant }: { tenant?: TenantRow }) {
  const router = useRouter();
  const { result, setResult, pending, startTransition } = useSaveResult();
  const form = useForm<TenantInput>({
    resolver: zodResolver(tenantSchema),
    defaultValues: {
      fullName: tenant?.full_name ?? "",
      email: tenant?.email ?? "",
      phone: tenant?.phone ?? "",
      status: (tenant?.status === "inactive" ? "inactive" : "active") as TenantInput["status"],
      notes: tenant?.notes ?? "",
    },
  });
  const error = (name: FieldPath<TenantInput>) => form.getFieldState(name).error?.message;

  function submit(values: TenantInput) {
    setResult(null);
    startTransition(async () => {
      const saved = await saveTenant(values, tenant?.id);
      setResult(saved);
      if (saved.success && saved.id) router.push(`/dashboard/tenants/${saved.id}`);
      if (saved.success && tenant) router.refresh();
    });
  }

  return (
    <form className="space-y-5" noValidate onSubmit={form.handleSubmit(submit)}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" name="fullName" register={form.register} error={error("fullName")} autoComplete="name" />
        <Field label="Email" name="email" register={form.register} error={error("email")} type="email" autoComplete="email" optional />
        <Field label="Phone number" name="phone" register={form.register} error={error("phone")} type="tel" autoComplete="tel" optional />
        <SelectField label="Tenant status" name="status" register={form.register}>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </SelectField>
      </div>
      <Field label="Notes" name="notes" register={form.register} error={error("notes")} optional />
      <ResultMessage result={result} />
      <button className={primaryButton} type="submit" disabled={pending}>
        {pending ? "Saving..." : tenant ? "Save tenant" : "Add tenant"}
      </button>
    </form>
  );
}

export function LeaseForm({
  tenantId,
  properties,
  lease,
}: {
  tenantId: string;
  properties: { id: string; property_name: string; units: UnitRow[] }[];
  lease?: LeaseRow;
}) {
  const router = useRouter();
  const { result, setResult, pending, startTransition } = useSaveResult();
  const form = useForm<LeaseInput>({
    resolver: zodResolver(leaseSchema),
    defaultValues: {
      propertyId: lease?.property_id ?? properties[0]?.id ?? "",
      unitId: lease?.unit_id ?? properties[0]?.units[0]?.id ?? "",
      leaseStartDate: lease?.lease_start_date ?? "",
      leaseEndDate: lease?.lease_end_date ?? "",
      monthlyRent: lease ? Number(lease.monthly_rent).toFixed(2) : "",
      securityDeposit: lease ? Number(lease.security_deposit).toFixed(2) : "0.00",
      rentDueDay: String(lease?.rent_due_day ?? 1),
      status: (lease?.status as LeaseInput["status"]) ?? "active",
    },
  });
  const selectedPropertyId = useWatch({ control: form.control, name: "propertyId" });
  const selectedUnits =
    properties.find((property) => property.id === selectedPropertyId)?.units ?? [];
  const error = (name: FieldPath<LeaseInput>) => form.getFieldState(name).error?.message;

  function submit(values: LeaseInput) {
    setResult(null);
    startTransition(async () => {
      const saved = await saveLease(values, tenantId, lease?.id);
      setResult(saved);
      if (saved.success) router.refresh();
    });
  }

  if (!properties.length) {
    return (
      <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
        Add an active property and unit before creating a lease.
      </p>
    );
  }

  return (
    <form className="space-y-4" noValidate onSubmit={form.handleSubmit(submit)}>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Property"
          name="propertyId"
          register={form.register}
          error={error("propertyId")}
          onChange={() => form.setValue("unitId", "")}
        >
          {properties.map((property) => <option key={property.id} value={property.id}>{property.property_name}</option>)}
        </SelectField>
        <SelectField
          label="Unit"
          name="unitId"
          register={form.register}
          error={error("unitId")}
        >
          <option value="">Select a unit</option>
          {selectedUnits.map((unit) => <option key={unit.id} value={unit.id}>{unit.unit_number}</option>)}
        </SelectField>
        <Field label="Lease start date" name="leaseStartDate" register={form.register} error={error("leaseStartDate")} type="date" />
        <Field label="Lease end date" name="leaseEndDate" register={form.register} error={error("leaseEndDate")} type="date" optional />
        <Field label="Monthly rent (USD)" name="monthlyRent" register={form.register} error={error("monthlyRent")} inputMode="decimal" />
        <Field label="Security deposit (USD)" name="securityDeposit" register={form.register} error={error("securityDeposit")} inputMode="decimal" />
        <Field label="Rent due day" name="rentDueDay" register={form.register} error={error("rentDueDay")} inputMode="numeric" />
        <SelectField label="Lease status" name="status" register={form.register}>
          <option value="active">Active</option>
          <option value="ended">Ended</option>
          <option value="terminated">Terminated</option>
        </SelectField>
      </div>
      <ResultMessage result={result} />
      <button className={primaryButton} type="submit" disabled={pending || !selectedUnits.length}>
        {pending ? "Saving..." : lease ? "Save lease" : "Add lease"}
      </button>
    </form>
  );
}

export function LandlordProfileForm({
  profile,
}: {
  profile: { full_name: string; business_name: string | null; phone: string | null };
}) {
  const router = useRouter();
  const { result, setResult, pending, startTransition } = useSaveResult();
  const form = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: profile.full_name,
      businessName: profile.business_name ?? "",
      phone: profile.phone ?? "",
    },
  });
  const error = (name: FieldPath<ProfileInput>) => form.getFieldState(name).error?.message;

  function submit(values: ProfileInput) {
    setResult(null);
    startTransition(async () => {
      const saved = await saveLandlordProfile(values);
      setResult(saved);
      if (saved.success) router.refresh();
    });
  }

  return (
    <form className="space-y-5" noValidate onSubmit={form.handleSubmit(submit)}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" name="fullName" register={form.register} error={error("fullName")} autoComplete="name" />
        <Field label="Business name" name="businessName" register={form.register} error={error("businessName")} optional />
        <Field label="Phone number" name="phone" register={form.register} error={error("phone")} type="tel" autoComplete="tel" optional />
      </div>
      <ResultMessage result={result} />
      <button className={primaryButton} type="submit" disabled={pending}>
        {pending ? "Saving..." : "Save account details"}
      </button>
    </form>
  );
}

export function ArchiveButton({
  kind,
  id,
}: {
  kind: "property" | "tenant";
  id: string;
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function archive() {
    const label = kind === "property" ? "property and hide it from active lists" : "tenant while keeping their history";
    if (!window.confirm(`Archive this ${label}? This action can’t be undone here.`)) return;
    startTransition(async () => {
      const result =
        kind === "property" ? await archiveProperty(id) : await archiveTenant(id);
      if (!result.success) {
        setMessage(result.message);
        return;
      }
      router.push(`/dashboard/${kind === "property" ? "properties" : "tenants"}`);
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={archive}
        disabled={pending}
        className="rounded-lg border border-rose-200 px-4 py-2.5 text-sm font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-60"
      >
        {pending ? "Archiving..." : `Archive ${kind}`}
      </button>
      {message && <p role="alert" className="text-sm text-rose-700">{message}</p>}
    </div>
  );
}

export function getLeaseLabel(lease: LeaseRow | undefined) {
  if (!lease) return "No current lease";
  return lease.status === "active" ? "Active lease" : `${lease.status} lease`;
}

export type PropertyWithUnits = PropertyRow & { units: UnitRow[] };
export type TenantWithLease = TenantRow & { lease?: LeaseRow };
