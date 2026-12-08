import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = { title: "Rent Receipt Template", description: "A professional rent receipt template with payment, tenant, landlord, and property details.", alternates: { canonical: "/rent-receipt-template" } };

export default function TemplatePage() {
  return <><Header /><main className="mx-auto max-w-3xl px-4 py-14 sm:px-8"><h1 className="text-3xl font-semibold text-slate-950">Rent Receipt Template</h1><p className="mt-4 leading-7 text-slate-600">A useful rent receipt clearly identifies the landlord, tenant, rental property, payment date, rent period, rent due, amount received, outstanding balance, payment method, and receipt number.</p><div className="mt-8 rounded-lg border border-slate-200 bg-white p-6"><h2 className="text-lg font-semibold">Template details</h2><ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-600"><li>Landlord and tenant names</li><li>Rental property address and unit number</li><li>Payment date and rental period</li><li>Rent due, amount received, and balance</li><li>Payment method and optional reference</li></ul></div></main><Footer /></>;
}
