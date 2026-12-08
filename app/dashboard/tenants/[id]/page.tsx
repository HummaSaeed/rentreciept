import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText, MapPin } from "lucide-react";
import { ArchiveButton, LeaseForm, TenantForm } from "@/components/forms/record-forms";
import { getAuthenticatedUserId } from "@/lib/auth";
import { getTenantDetails } from "@/lib/data/landlord";

export const metadata = { title: "Tenant details | RentReceipt Pro" };

export default async function TenantDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const userId = await getAuthenticatedUserId();
  if (!userId) return null;
  const details = await getTenantDetails(userId, id);
  if (!details) notFound();
  const { tenant, leases, activeLease, properties, propertyNames, unitNumbers } =
    details;

  return (
    <div className="space-y-7">
      <Link href="/dashboard/tenants" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-950">
        <ArrowLeft size={16} /> Tenants
      </Link>
      <section className="flex flex-col justify-between gap-5 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-start sm:p-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-800">Tenant</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">{tenant.full_name}</h1>
          <p className="mt-2 text-sm text-slate-600">{tenant.email || "No email provided"}{tenant.phone ? ` · ${tenant.phone}` : ""}</p>
          <span className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${tenant.status === "active" ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>
            {tenant.status}
          </span>
        </div>
        <ArchiveButton kind="tenant" id={tenant.id} />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
        <h2 className="mb-5 font-semibold text-slate-950">Tenant details</h2>
        <TenantForm tenant={tenant} />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
        <div className="mb-5 flex items-center gap-2">
          <MapPin size={17} className="text-teal-800" />
          <div>
            <h2 className="font-semibold text-slate-950">Current lease</h2>
            <p className="mt-1 text-sm text-slate-600">
              {activeLease
                ? `${propertyNames.get(activeLease.property_id) ?? "Property"} · Unit ${unitNumbers.get(activeLease.unit_id) ?? "—"}`
                : "No active lease is linked to this tenant."}
            </p>
          </div>
        </div>
        {activeLease && (
          <div className="mb-5 grid gap-3 rounded-lg bg-slate-50 p-4 text-sm sm:grid-cols-3">
            <p><span className="block text-xs text-slate-500">Lease term</span><span className="mt-1 block font-medium text-slate-900">{activeLease.lease_start_date} – {activeLease.lease_end_date ?? "Ongoing"}</span></p>
            <p><span className="block text-xs text-slate-500">Monthly rent</span><span className="mt-1 block font-medium text-slate-900">${Number(activeLease.monthly_rent).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></p>
            <p><span className="block text-xs text-slate-500">Security deposit</span><span className="mt-1 block font-medium text-slate-900">${Number(activeLease.security_deposit).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></p>
          </div>
        )}
        <LeaseForm
          tenantId={tenant.id}
          properties={properties}
          lease={activeLease}
        />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
          <FileText size={17} className="text-teal-800" />
          <h2 className="font-semibold text-slate-950">Lease history</h2>
        </div>
        {leases.length ? (
          <ul className="divide-y divide-slate-100">
            {leases.map((lease) => (
              <li key={lease.id} className="flex flex-col justify-between gap-2 px-5 py-4 text-sm sm:flex-row sm:items-center">
                <div>
                  <p className="font-medium text-slate-900">{propertyNames.get(lease.property_id) ?? "Property"} · Unit {unitNumbers.get(lease.unit_id) ?? "—"}</p>
                  <p className="mt-1 text-xs text-slate-500">{lease.lease_start_date} – {lease.lease_end_date ?? "Ongoing"}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-medium text-slate-700">${Number(lease.monthly_rent).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/mo</span>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${lease.status === "active" ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>{lease.status}</span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-6 text-sm text-slate-500">No lease records yet.</p>
        )}
      </section>
    </div>
  );
}
