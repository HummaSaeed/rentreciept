import Link from "next/link";
import type { ReactNode } from "react";

export function AuthLayout({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f7f6] px-4 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 inline-flex items-center gap-2 text-slate-950">
          <span className="grid size-9 place-items-center rounded-xl bg-teal-800 text-sm font-bold text-white">
            R
          </span>
          <span className="text-lg font-semibold tracking-tight">RentReceipt Pro</span>
        </Link>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-800">
            {eyebrow}
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
            {title}
          </h1>
          <p className="mt-2 mb-6 text-sm leading-6 text-slate-600">{description}</p>
          {children}
        </div>
        <p className="mt-6 text-center text-xs text-slate-500">
          Simple, organized rental records for independent landlords.
        </p>
      </div>
    </main>
  );
}
