import Link from "next/link";
import { ArrowRight, Building2, MapPin, Plus } from "lucide-react";
import { getAuthenticatedUserId } from "@/lib/auth";
import { getPropertyList } from "@/lib/data/landlord";

export const metadata = { title: "Properties | RentReceipt Pro" };

export default async function PropertiesPage() {
  const userId = await getAuthenticatedUserId();
  if (!userId) return null;
  const { properties, unitCounts } = await getPropertyList(userId);

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-teal-800">Portfolio</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Properties</h1>
          <p className="mt-2 text-sm text-slate-600">Manage rental addresses and the units within them.</p>
        </div>
        <Link href="/dashboard/properties/new" className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900">
          <Plus size={16} /> Add property
        </Link>
      </div>

      {properties.length ? (
        <section aria-label="Your properties" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {properties.map((property) => (
            <Link
              key={property.id}
              href={`/dashboard/properties/${property.id}`}
              className="group rounded-xl border border-slate-200 bg-white p-5 transition hover:border-teal-200 hover:shadow-sm"
            >
              <div className="flex items-start justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-teal-50 text-teal-800">
                  <Building2 size={19} />
                </span>
                <ArrowRight size={17} className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-teal-800" />
              </div>
              <h2 className="mt-4 font-semibold text-slate-950">{property.property_name}</h2>
              <p className="mt-1 flex items-start gap-1.5 text-sm text-slate-600">
                <MapPin size={15} className="mt-0.5 shrink-0" />
                <span>{property.address_line_1}, {property.city}, {property.state} {property.zip_code}</span>
              </p>
              <p className="mt-4 text-xs font-medium text-slate-500">
                {unitCounts.get(property.id) ?? 0} active {(unitCounts.get(property.id) ?? 0) === 1 ? "unit" : "units"}
              </p>
            </Link>
          ))}
        </section>
      ) : (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-xl bg-teal-50 text-teal-800"><Building2 size={22} /></span>
          <h2 className="mt-4 text-lg font-semibold text-slate-950">No properties yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">Add a rental property to keep its address and units organized.</p>
          <Link href="/dashboard/properties/new" className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900">
            <Plus size={16} /> Add your first property
          </Link>
        </section>
      )}
    </div>
  );
}
