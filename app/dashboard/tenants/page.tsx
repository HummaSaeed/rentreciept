import Link from "next/link";
import { ArrowRight, Plus, UserRound } from "lucide-react";
import { getAuthenticatedUserId } from "@/lib/auth";
import { getTenantList } from "@/lib/data/landlord";

export const metadata = { title: "Tenants | RentReceipt Pro" };

export default async function TenantsPage() {
  const userId = await getAuthenticatedUserId();
  if (!userId) return null;
  const tenants = await getTenantList(userId);

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-teal-800">People</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Tenants</h1>
          <p className="mt-2 text-sm text-slate-600">Keep tenant contact details and current lease information together.</p>
        </div>
        <Link href="/dashboard/tenants/new" className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900">
          <Plus size={16} /> Add tenant
        </Link>
      </div>

      {tenants.length ? (
        <section aria-label="Your tenants" className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="hidden grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] gap-4 border-b border-slate-100 bg-slate-50 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 sm:grid">
            <span>Tenant</span><span>Property / unit</span><span>Status</span>
          </div>
          <ul className="divide-y divide-slate-100">
            {tenants.map(({ tenant, propertyName, unitNumber }) => {
              const location = propertyName
                ? `${propertyName} · Unit ${unitNumber ?? "—"}`
                : "No current lease";
              return (
                <li key={tenant.id}>
                  <Link href={`/dashboard/tenants/${tenant.id}`} className="grid gap-3 px-5 py-4 transition hover:bg-slate-50 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] sm:items-center sm:gap-4">
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-600"><UserRound size={17} /></span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-slate-950">{tenant.full_name}</span>
                        <span className="mt-1 block truncate text-xs text-slate-500">{tenant.email || tenant.phone || "No contact details"}</span>
                      </span>
                    </span>
                    <span className="text-sm text-slate-600">{location}</span>
                    <span className="flex items-center justify-between gap-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${tenant.status === "active" ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>{tenant.status}</span>
                      <ArrowRight size={16} className="text-slate-400" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-xl bg-teal-50 text-teal-800"><UserRound size={22} /></span>
          <h2 className="mt-4 text-lg font-semibold text-slate-950">No tenants yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">Add a tenant profile and link their property and unit with a lease.</p>
          <Link href="/dashboard/tenants/new" className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-teal-800 px-4 text-sm font-semibold text-white hover:bg-teal-900">
            <Plus size={16} /> Add your first tenant
          </Link>
        </section>
      )}
    </div>
  );
}
