import "server-only";

import { createClient } from "@/lib/supabase/server";
import type {
  LeaseRow,
  PropertyRow,
  TenantRow,
  UnitRow,
} from "@/lib/supabase/database.types";

function throwQueryError(label: string, error: { message: string } | null) {
  if (error) throw new Error(`${label}: ${error.message}`);
}

function requireRows<T>(
  label: string,
  data: T[] | null,
  error: { message: string } | null,
) {
  throwQueryError(label, error);
  if (!data) throw new Error(`${label}: the database returned no records.`);
  return data;
}

export async function getDashboardProfile(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("full_name, email, business_name, phone, onboarding_completed_at")
    .eq("id", userId)
    .maybeSingle();
  throwQueryError("Could not load your account", error);
  return data;
}

export async function getOnboardingProfile(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("full_name, onboarding_completed_at")
    .eq("id", userId)
    .maybeSingle();
  throwQueryError("Could not load your profile", error);
  return data;
}

export async function getDashboardSummary(userId: string) {
  const supabase = await createClient();
  const [propertiesResult, tenantsResult, leasesResult] = await Promise.all([
    supabase
      .from("properties")
      .select("id, property_name, city, state, created_at")
      .eq("landlord_id", userId)
      .is("archived_at", null)
      .order("created_at", { ascending: false }),
    supabase
      .from("tenants")
      .select("id, full_name, email, created_at")
      .eq("landlord_id", userId)
      .eq("status", "active")
      .is("archived_at", null)
      .order("created_at", { ascending: false }),
    supabase
      .from("leases")
      .select("id", { count: "exact", head: true })
      .eq("landlord_id", userId)
      .eq("status", "active"),
  ]);
  const properties = requireRows(
    "Could not load properties",
    propertiesResult.data,
    propertiesResult.error,
  );
  const tenants = requireRows(
    "Could not load tenants",
    tenantsResult.data,
    tenantsResult.error,
  );
  throwQueryError("Could not load leases", leasesResult.error);

  const propertyIds = properties.map((property) => property.id);
  const unitsResult = propertyIds.length
    ? await supabase
        .from("units")
        .select("id", { count: "exact", head: true })
        .eq("landlord_id", userId)
        .eq("status", "active")
        .in("property_id", propertyIds)
    : { count: 0, error: null };
  throwQueryError("Could not load units", unitsResult.error);

  return {
    properties,
    tenants,
    activeLeaseCount: leasesResult.count ?? 0,
    activeUnitCount: unitsResult.count ?? 0,
  };
}

export async function getPropertyList(userId: string) {
  const supabase = await createClient();
  const { data: properties, error } = await supabase
    .from("properties")
    .select("*")
    .eq("landlord_id", userId)
    .is("archived_at", null)
    .order("created_at", { ascending: false });
  const propertyRows = requireRows("Could not load properties", properties, error);

  const propertyIds = propertyRows.map((property) => property.id);
  const { data: units, error: unitError } = propertyIds.length
    ? await supabase
        .from("units")
        .select("id, property_id")
        .eq("landlord_id", userId)
        .eq("status", "active")
        .in("property_id", propertyIds)
    : { data: [], error: null };
  const unitRows = requireRows("Could not load property units", units, unitError);

  const unitCounts = new Map<string, number>();
  for (const unit of unitRows) {
    unitCounts.set(unit.property_id, (unitCounts.get(unit.property_id) ?? 0) + 1);
  }

  return { properties: propertyRows, unitCounts };
}

export async function getPropertyDetails(userId: string, propertyId: string) {
  const supabase = await createClient();
  const { data: property, error: propertyError } = await supabase
    .from("properties")
    .select("*")
    .eq("id", propertyId)
    .eq("landlord_id", userId)
    .is("archived_at", null)
    .maybeSingle();
  throwQueryError("Could not load property", propertyError);
  if (!property) return null;

  const [unitsResult, leasesResult] = await Promise.all([
    supabase
      .from("units")
      .select("*")
      .eq("property_id", propertyId)
      .eq("landlord_id", userId)
      .order("unit_number"),
    supabase
      .from("leases")
      .select("*")
      .eq("property_id", propertyId)
      .eq("landlord_id", userId)
      .eq("status", "active"),
  ]);
  const units = requireRows("Could not load units", unitsResult.data, unitsResult.error);
  const leases = requireRows(
    "Could not load tenant leases",
    leasesResult.data,
    leasesResult.error,
  );

  const tenantIds = [...new Set(leases.map((lease) => lease.tenant_id))];
  const tenantsResult = tenantIds.length
    ? await supabase
        .from("tenants")
        .select("id, full_name, email, status, archived_at")
        .in("id", tenantIds)
        .eq("landlord_id", userId)
    : { data: [], error: null };
  const tenants = requireRows(
    "Could not load tenants",
    tenantsResult.data,
    tenantsResult.error,
  );

  return {
    property,
    units,
    tenantById: new Map(tenants.map((tenant) => [tenant.id, tenant])),
    leaseByUnitId: new Map(leases.map((lease) => [lease.unit_id, lease])),
  };
}

export async function getTenantList(userId: string) {
  const supabase = await createClient();
  const { data: tenants, error } = await supabase
    .from("tenants")
    .select("*")
    .eq("landlord_id", userId)
    .is("archived_at", null)
    .order("created_at", { ascending: false });
  const tenantRows = requireRows("Could not load tenants", tenants, error);

  const tenantIds = tenantRows.map((tenant) => tenant.id);
  const { data: leases, error: leaseError } = tenantIds.length
    ? await supabase
        .from("leases")
        .select("id, tenant_id, property_id, unit_id")
        .eq("landlord_id", userId)
        .eq("status", "active")
        .in("tenant_id", tenantIds)
    : { data: [], error: null };
  const leaseRows = requireRows("Could not load leases", leases, leaseError);

  const propertyIds = [...new Set(leaseRows.map((lease) => lease.property_id))];
  const unitIds = [...new Set(leaseRows.map((lease) => lease.unit_id))];
  const [propertiesResult, unitsResult] = await Promise.all([
    propertyIds.length
      ? supabase.from("properties").select("id, property_name").in("id", propertyIds)
      : { data: [], error: null },
    unitIds.length
      ? supabase.from("units").select("id, unit_number").in("id", unitIds)
      : { data: [], error: null },
  ]);
  const propertyRows = requireRows(
    "Could not load tenant properties",
    propertiesResult.data,
    propertiesResult.error,
  );
  const unitRows = requireRows(
    "Could not load tenant units",
    unitsResult.data,
    unitsResult.error,
  );

  const propertyById = new Map(
    propertyRows.map((property) => [property.id, property.property_name]),
  );
  const unitById = new Map(unitRows.map((unit) => [unit.id, unit.unit_number]));
  const leaseByTenantId = new Map(leaseRows.map((lease) => [lease.tenant_id, lease]));

  return tenantRows.map((tenant) => {
    const lease = leaseByTenantId.get(tenant.id);
    return {
      tenant,
      propertyName: lease ? propertyById.get(lease.property_id) ?? "Property" : null,
      unitNumber: lease ? unitById.get(lease.unit_id) ?? "—" : null,
    };
  });
}

export async function getTenantDetails(userId: string, tenantId: string) {
  const supabase = await createClient();
  const { data: tenant, error: tenantError } = await supabase
    .from("tenants")
    .select("*")
    .eq("id", tenantId)
    .eq("landlord_id", userId)
    .is("archived_at", null)
    .maybeSingle();
  throwQueryError("Could not load tenant", tenantError);
  if (!tenant) return null;

  const [leasesResult, propertiesResult] = await Promise.all([
    supabase
      .from("leases")
      .select("*")
      .eq("tenant_id", tenantId)
      .eq("landlord_id", userId)
      .order("lease_start_date", { ascending: false }),
    supabase
      .from("properties")
      .select("id, property_name")
      .eq("landlord_id", userId)
      .is("archived_at", null)
      .order("property_name"),
  ]);
  const leases = requireRows(
    "Could not load tenant leases",
    leasesResult.data,
    leasesResult.error,
  );
  const activeProperties = requireRows(
    "Could not load properties",
    propertiesResult.data,
    propertiesResult.error,
  );

  const [unitsResult, historyPropertiesResult] = await Promise.all([
    activeProperties.length
      ? supabase
          .from("units")
          .select("*")
          .eq("landlord_id", userId)
          .eq("status", "active")
          .in("property_id", activeProperties.map((property) => property.id))
      : { data: [], error: null },
    leases.length
      ? supabase
          .from("properties")
          .select("id, property_name")
          .eq("landlord_id", userId)
          .in("id", [...new Set(leases.map((lease) => lease.property_id))])
      : { data: [], error: null },
  ]);
  const units = requireRows("Could not load available units", unitsResult.data, unitsResult.error);
  const historyProperties = requireRows(
    "Could not load lease properties",
    historyPropertiesResult.data,
    historyPropertiesResult.error,
  );

  const historyUnitIds = [...new Set(leases.map((lease) => lease.unit_id))];
  const historyUnitsResult = historyUnitIds.length
    ? await supabase
        .from("units")
        .select("id, unit_number")
        .in("id", historyUnitIds)
    : { data: [], error: null };
  const historyUnits = requireRows(
    "Could not load lease units",
    historyUnitsResult.data,
    historyUnitsResult.error,
  );

  const properties = activeProperties.map((property) => ({
    ...property,
    units: units.filter((unit) => unit.property_id === property.id),
  }));
  const propertyNames = new Map(
    historyProperties.map((property) => [property.id, property.property_name]),
  );
  const unitNumbers = new Map(historyUnits.map((unit) => [unit.id, unit.unit_number]));

  return {
    tenant,
    leases,
    activeLease: leases.find((lease) => lease.status === "active"),
    properties,
    propertyNames,
    unitNumbers,
  };
}

export type PropertyRecord = PropertyRow;
export type TenantRecord = TenantRow;
export type UnitRecord = UnitRow;
export type LeaseRecord = LeaseRow;
