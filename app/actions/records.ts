"use server";

import { revalidatePath } from "next/cache";
import { getAuthenticatedUserId, getErrorMessage } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import {
  leaseSchema,
  propertySchema,
  tenantSchema,
  unitSchema,
} from "@/lib/validation/records";
import type { ActionResult } from "@/lib/validation/auth";

function firstIssue(error: { issues: { message: string }[] }): ActionResult {
  return {
    success: false,
    message: error.issues[0]?.message ?? "Check the information and try again.",
  };
}

export async function saveProperty(
  input: unknown,
  propertyId?: string,
): Promise<ActionResult> {
  const parsed = propertySchema.safeParse(input);
  if (!parsed.success) return firstIssue(parsed.error);
  const landlordId = await getAuthenticatedUserId();
  if (!landlordId) return { success: false, message: "Your session expired. Sign in again." };

  const supabase = await createClient();
  const values = parsed.data;
  const record = {
    property_name: values.propertyName,
    property_type: values.propertyType,
    address_line_1: values.addressLine1,
    address_line_2: values.addressLine2 || null,
    city: values.city,
    state: values.state,
    zip_code: values.zipCode,
    country: values.country,
    notes: values.notes || null,
  };

  if (propertyId) {
    const { data, error } = await supabase
      .from("properties")
      .update(record)
      .eq("id", propertyId)
      .eq("landlord_id", landlordId)
      .is("archived_at", null)
      .select("id")
      .maybeSingle();
    if (error) return { success: false, message: getErrorMessage(error) };
    if (!data) return { success: false, message: "Property not found." };
  } else {
    const { data, error } = await supabase
      .from("properties")
      .insert({ landlord_id: landlordId, ...record })
      .select("id")
      .single();
    if (error) return { success: false, message: getErrorMessage(error) };
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/properties");
    return { success: true, message: "Property saved.", id: data.id };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/properties");
  return { success: true, message: "Property saved." };
}

export async function saveUnit(
  input: unknown,
  propertyId: string,
  unitId?: string,
): Promise<ActionResult> {
  const parsed = unitSchema.safeParse(input);
  if (!parsed.success) return firstIssue(parsed.error);
  const landlordId = await getAuthenticatedUserId();
  if (!landlordId) return { success: false, message: "Your session expired. Sign in again." };

  const supabase = await createClient();
  const values = parsed.data;
  const record = {
    unit_number: values.unitNumber,
    bedrooms: values.bedrooms ? Number(values.bedrooms) : null,
    bathrooms: values.bathrooms ? Number(values.bathrooms) : null,
    monthly_rent: Number(values.monthlyRent),
    rent_due_day: Number(values.rentDueDay),
    status: values.status,
  };

  const { data: property, error: propertyError } = await supabase
    .from("properties")
    .select("id")
    .eq("id", propertyId)
    .eq("landlord_id", landlordId)
    .is("archived_at", null)
    .maybeSingle();
  if (propertyError) return { success: false, message: getErrorMessage(propertyError) };
  if (!property) return { success: false, message: "Property not found." };

  if (unitId) {
    const { data, error } = await supabase
      .from("units")
      .update(record)
      .eq("id", unitId)
      .eq("property_id", propertyId)
      .eq("landlord_id", landlordId)
      .select("id")
      .maybeSingle();
    if (error) return { success: false, message: getErrorMessage(error) };
    if (!data) return { success: false, message: "Unit not found." };
  } else {
    const { error } = await supabase.from("units").insert({
      landlord_id: landlordId,
      property_id: propertyId,
      ...record,
    });
    if (error) return { success: false, message: getErrorMessage(error) };
  }

  revalidatePath(`/dashboard/properties/${propertyId}`);
  revalidatePath("/dashboard/properties");
  revalidatePath("/dashboard");
  return { success: true, message: "Unit saved." };
}

export async function archiveProperty(propertyId: string): Promise<ActionResult> {
  const landlordId = await getAuthenticatedUserId();
  if (!landlordId) return { success: false, message: "Your session expired. Sign in again." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("properties")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", propertyId)
    .eq("landlord_id", landlordId)
    .is("archived_at", null)
    .select("id")
    .maybeSingle();
  if (error) return { success: false, message: getErrorMessage(error) };
  if (!data) return { success: false, message: "Property not found." };

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/properties");
  return { success: true, message: "Property archived." };
}

export async function saveTenant(
  input: unknown,
  tenantId?: string,
): Promise<ActionResult> {
  const parsed = tenantSchema.safeParse(input);
  if (!parsed.success) return firstIssue(parsed.error);
  const landlordId = await getAuthenticatedUserId();
  if (!landlordId) return { success: false, message: "Your session expired. Sign in again." };

  const supabase = await createClient();
  const values = parsed.data;
  const record = {
    full_name: values.fullName,
    email: values.email || null,
    phone: values.phone || null,
    status: values.status,
    notes: values.notes || null,
  };

  if (tenantId) {
    const { data, error } = await supabase
      .from("tenants")
      .update(record)
      .eq("id", tenantId)
      .eq("landlord_id", landlordId)
      .is("archived_at", null)
      .select("id")
      .maybeSingle();
    if (error) return { success: false, message: getErrorMessage(error) };
    if (!data) return { success: false, message: "Tenant not found." };
  } else {
    const { data, error } = await supabase
      .from("tenants")
      .insert({ landlord_id: landlordId, ...record })
      .select("id")
      .single();
    if (error) return { success: false, message: getErrorMessage(error) };
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/tenants");
    return { success: true, message: "Tenant saved.", id: data.id };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/tenants");
  return { success: true, message: "Tenant saved." };
}

export async function archiveTenant(tenantId: string): Promise<ActionResult> {
  const landlordId = await getAuthenticatedUserId();
  if (!landlordId) return { success: false, message: "Your session expired. Sign in again." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tenants")
    .update({ status: "archived", archived_at: new Date().toISOString() })
    .eq("id", tenantId)
    .eq("landlord_id", landlordId)
    .is("archived_at", null)
    .select("id")
    .maybeSingle();
  if (error) return { success: false, message: getErrorMessage(error) };
  if (!data) return { success: false, message: "Tenant not found." };

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/tenants");
  return { success: true, message: "Tenant archived." };
}

export async function saveLease(
  input: unknown,
  tenantId: string,
  leaseId?: string,
): Promise<ActionResult> {
  const parsed = leaseSchema.safeParse(input);
  if (!parsed.success) return firstIssue(parsed.error);
  const landlordId = await getAuthenticatedUserId();
  if (!landlordId) return { success: false, message: "Your session expired. Sign in again." };

  const supabase = await createClient();
  const { data: tenant, error: tenantError } = await supabase
    .from("tenants")
    .select("id")
    .eq("id", tenantId)
    .eq("landlord_id", landlordId)
    .is("archived_at", null)
    .maybeSingle();
  if (tenantError) return { success: false, message: getErrorMessage(tenantError) };
  if (!tenant) return { success: false, message: "Tenant not found." };

  const values = parsed.data;
  const record = {
    property_id: values.propertyId,
    unit_id: values.unitId,
    lease_start_date: values.leaseStartDate,
    lease_end_date: values.leaseEndDate || null,
    monthly_rent: Number(values.monthlyRent),
    security_deposit: Number(values.securityDeposit),
    rent_due_day: Number(values.rentDueDay),
    status: values.status,
  };

  if (leaseId) {
    const { data, error } = await supabase
      .from("leases")
      .update(record)
      .eq("id", leaseId)
      .eq("tenant_id", tenantId)
      .eq("landlord_id", landlordId)
      .select("id")
      .maybeSingle();
    if (error) return { success: false, message: getErrorMessage(error) };
    if (!data) return { success: false, message: "Lease not found." };
  } else {
    const { error } = await supabase.from("leases").insert({
      landlord_id: landlordId,
      tenant_id: tenantId,
      ...record,
    });
    if (error) return { success: false, message: getErrorMessage(error) };
  }

  revalidatePath(`/dashboard/tenants/${tenantId}`);
  revalidatePath("/dashboard");
  return { success: true, message: "Lease saved." };
}
