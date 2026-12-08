import Link from "next/link";
import { ArrowRight, Building2, Home, Users } from "lucide-react";
import { getAuthenticatedUserId } from "@/lib/auth";
import { getDashboardSummary } from "@/lib/data/landlord";

export const metadata = { title: "Dashboard | RentReceipt Pro" };

function StatCard({
  label,
  count,
  icon: Icon,
  href,
}: {
  label: string;
  count: number;
  icon: typeof Home;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-xl border border-slate-200 bg-white p-5 transition hover:border-teal-200 hover:shadow-sm"
    >
      <div className="flex items-start justify-between">
        <span className="text-sm font-medium text-slate-600">{label}</span>
        <span className="grid size-9 place-items-center rounded-lg bg-teal-50 text-teal-800">
          <Icon size={18} aria-hidden="true" />
        </span>
      </div>
      <div className="mt-4 flex items-end justify-between">
        <span className="text-3xl font-semibold tracking-tight text-slate-950">{count}</span>
        <ArrowRight size={17} className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-teal-800" />
      </div>
    </Link>
  );
}

export default async function DashboardPage() {
  const userId = await getAuthenticatedUserId();
  if (!userId) return null;
  const { properties, tenants, activeUnitCount, activeLeaseCount } =
    await getDashboardSummary(userId);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-teal-800">Overview</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Your rentals, at a glance</h1>
          <p className="mt-2 text-sm text-slate-600">A clear view of your properties, tenants, and leases.</p>
        </div>
        <Link href="/dashboard/properties/new" className="inline-flex h-10 items-center justify-center rounded-lg bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900">
          Add a property
        </Link>
      </div>

      <section aria-label="Account totals" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Properties" count={properties.length} icon={Building2} href="/dashboard/properties" />
        <StatCard label="Active units" count={activeUnitCount} icon={Home} href="/dashboard/properties" />
        <StatCard label="Active tenants" count={tenants.length} icon={Users} href="/dashboard/tenants" />
        <StatCard label="Active leases" count={activeLeaseCount} icon={Home} href="/dashboard/leases" />
      </section>

      {!properties.length && !tenants.length ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-xl bg-teal-50 text-teal-800"><Building2 size={22} /></span>
          <h2 className="mt-4 text-lg font-semibold text-slate-950">Your workspace is ready</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">Add a property to start keeping your rental details organized in one place.</p>
          <Link href="/dashboard/properties/new" className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900">
            Add your first property <ArrowRight size={16} />
          </Link>
        </section>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <RecentList
            title="Recent properties"
            empty="No properties yet."
            href="/dashboard/properties"
            items={properties.slice(0, 5).map((property) => ({
              id: property.id,
              title: property.property_name,
              detail: `${property.city}, ${property.state}`,
              href: `/dashboard/properties/${property.id}`,
            }))}
          />
          <RecentList
            title="Recent tenants"
            empty="No active tenants yet."
            href="/dashboard/tenants"
            items={tenants.slice(0, 5).map((tenant) => ({
              id: tenant.id,
              title: tenant.full_name,
              detail: tenant.email || "Tenant profile",
              href: `/dashboard/tenants/${tenant.id}`,
            }))}
          />
        </div>
      )}
    </div>
  );
}

function RecentList({
  title,
  empty,
  href,
  items,
}: {
  title: string;
  empty: string;
  href: string;
  items: { id: string; title: string; detail: string; href: string }[];
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h2 className="font-semibold text-slate-950">{title}</h2>
        <Link href={href} className="text-sm font-medium text-teal-800 hover:underline">View all</Link>
      </div>
      {items.length ? (
        <ul className="divide-y divide-slate-100">
          {items.map((item) => (
            <li key={item.id}>
              <Link href={item.href} className="flex items-center justify-between px-5 py-4 hover:bg-slate-50">
                <span>
                  <span className="block text-sm font-medium text-slate-900">{item.title}</span>
                  <span className="mt-1 block text-xs text-slate-500">{item.detail}</span>
                </span>
                <ArrowRight size={16} className="text-slate-400" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-5 py-8 text-sm text-slate-500">{empty}</p>
      )}
    </section>
  );
}
