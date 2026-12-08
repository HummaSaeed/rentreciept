import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TenantForm } from "@/components/forms/record-forms";

export const metadata = { title: "Add a tenant | RentReceipt Pro" };

export default function NewTenantPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/dashboard/tenants" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-950">
        <ArrowLeft size={16} /> Tenants
      </Link>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">Add a tenant</h1>
        <p className="mt-2 text-sm text-slate-600">Add only the contact details you need to manage the rental.</p>
      </div>
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
        <TenantForm />
      </section>
    </div>
  );
}
