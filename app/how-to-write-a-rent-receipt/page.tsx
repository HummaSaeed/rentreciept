import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = { title: "How to Write a Rent Receipt", description: "Learn what to include in a clear, professional rent receipt.", alternates: { canonical: "/how-to-write-a-rent-receipt" } };

export default function GuidePage() {
  return <><Header /><main className="mx-auto max-w-3xl px-4 py-14 sm:px-8"><h1 className="text-3xl font-semibold text-slate-950">How to Write a Rent Receipt</h1><ol className="mt-7 space-y-5 text-slate-600">{[ ["Identify the landlord", "Include the landlord's name and optional business or contact information."], ["Identify the tenant and property", "Add the tenant name and complete rental property address."], ["Record the payment", "Enter the payment date, rent period, amount due, amount received, and remaining balance."], ["Include the payment method", "Specify cash, check, bank transfer, money order, online payment, or other."], ["Use a unique receipt number", "A clear receipt number helps both parties keep records consistent."] ].map(([title, text]) => <li key={title}><h2 className="text-lg font-semibold text-slate-950">{title}</h2><p className="mt-1 leading-7">{text}</p></li>)}</ol></main><Footer /></>;
}
