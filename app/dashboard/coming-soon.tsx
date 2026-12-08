import { ArrowLeft, Clock3 } from "lucide-react";
import Link from "next/link";

export function ComingSoon({ name }: { name: string }) {
  return (
    <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center sm:px-10">
      <span className="mx-auto grid size-12 place-items-center rounded-xl bg-teal-50 text-teal-800">
        <Clock3 size={22} aria-hidden="true" />
      </span>
      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-teal-800">Coming soon</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">{name}</h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        We’re building this part of RentReceipt Pro. Your existing property and tenant records are available now.
      </p>
      <Link href="/dashboard" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-teal-800 hover:underline">
        <ArrowLeft size={16} /> Back to dashboard
      </Link>
    </section>
  );
}
