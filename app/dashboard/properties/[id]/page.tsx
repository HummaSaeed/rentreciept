import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Pencil, Plus } from "lucide-react";
import { ArchiveButton, PropertyForm, UnitForm } from "@/components/forms/record-forms";
import { getAuthenticatedUserId } from "@/lib/auth";
import { getPropertyDetails } from "@/lib/data/landlord";

export const metadata = { title: "Property details | RentReceipt Pro" };

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const userId = await getAuthenticatedUserId();
  if (!userId) return null;
  const details = await getPropertyDetails(userId, id);
  if (!details) notFound();
  const { property, units, tenantById, leaseByUnitId } = details;

  return (
    <div className="space-y-7">
      <Link href="/dashboard/properties" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-950">
        <ArrowLeft size={16} /> Properties
      </Link>
      <section className="flex flex-col justify-between gap-5 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-start sm:p-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-800">Property</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">{property.property_name}</h1>
          <p className="mt-2 flex items-start gap-2 text-sm text-slate-600">
            <MapPin size={16} className="mt-0.5 shrink-0" />
            <span>{property.address_line_1}{property.address_line_2 ? `, ${property.address_line_2}` : ""}, {property.city}, {property.state} {property.zip_code}, {property.country}</span>
          </p>
          <p className="mt-3 text-sm text-slate-500">{propertyTypeLabel[property.property_type] ?? "Property"} · {units.length} {units.length === 1 ? "unit" : "units"}</p>
        </div>
        <ArchiveButton kind="property" id={property.id} />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
        <div className="mb-5 flex items-center gap-2">
          <Pencil size={17} className="text-teal-800" />
          <h2 className="font-semibold text-slate-950">Property details</h2>
        </div>
        <PropertyForm property={property} />
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-950">Units and tenants</h2>
            <p className="mt-1 text-sm text-slate-600">Manage rent details and see current occupants.</p>
          </div>
        </div>
        {units.length ? (
          <div className="space-y-4">
            {units.map((unit) => {
              const lease = leaseByUnitId.get(unit.id);
              const tenant = lease ? tenantById.get(lease.tenant_id) : undefined;
              return (
                <article key={unit.id} className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row">
                    <div>
                      <h3 className="font-semibold text-slate-950">Unit {unit.unit_number}</h3>
                      <p className="mt-1 text-sm text-slate-600">
                        {unit.bedrooms ?? "—"} bed · {unit.bathrooms ?? "—"} bath · ${Number(unit.monthly_rent).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/month
                      </p>
                      <p className="mt-1 text-xs text-slate-500 capitalize">{unit.status} unit</p>
                    </div>
                    <div className="text-sm sm:text-right">
                      <p className="font-medium text-slate-700">{tenant?.full_name ?? "No current tenant"}</p>
                      {tenant?.email && <p className="mt-1 text-xs text-slate-500">{tenant.email}</p>}
                      {tenant && (
                        <Link href={`/dashboard/tenants/${tenant.id}`} className="mt-1 inline-block text-xs font-medium text-teal-800 hover:underline">
                          View tenant
                        </Link>
                      )}
                    </div>
                  </div>
                  <details className="mt-5 border-t border-slate-100 pt-4">
                    <summary className="cursor-pointer text-sm font-medium text-teal-800">Edit unit details</summary>
                    <div className="mt-4">
                      <UnitForm propertyId={property.id} unit={unit} />
                    </div>
                  </details>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-8 text-center">
            <h3 className="font-medium text-slate-900">No units added</h3>
            <p className="mt-1 text-sm text-slate-600">Add a unit to record its rent and due day.</p>
          </div>
        )}
        <details className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <summary className="flex cursor-pointer list-none items-center gap-2 font-semibold text-teal-800">
            <Plus size={17} /> Add a unit
          </summary>
          <div className="mt-5 border-t border-slate-100 pt-5">
            <UnitForm propertyId={property.id} />
          </div>
        </details>
      </section>
    </div>
  );
}

const propertyTypeLabel: Record<string, string> = {
  single_family: "Single-family home",
  multi_family: "Multi-family",
  condo: "Condo",
  townhouse: "Townhouse",
  apartment: "Apartment",
  other: "Other",
};
