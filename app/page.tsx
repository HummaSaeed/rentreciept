import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Free Rent Receipt Generator",
  description: "Create rent receipts, save recurring tenants, track payment history, and export tax-ready CSVs. Free and private in your browser.",
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-[#f7f9f8]">
      <section className="border-b border-slate-200 bg-[#f7fafc]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:py-20">
          <div>
            <p className="inline-flex rounded-full border border-sky-100 bg-white px-3 py-1.5 text-xs font-semibold text-sky-800">Free for landlords and property owners</p>
            <h1 className="mt-5 max-w-2xl text-4xl font-semibold leading-tight text-slate-950 sm:text-5xl">Your Rent Receipt Manager</h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">Create professional rent receipts, save recurring tenants, track payment history, and export tax-ready CSVs—all in one private, browser-based workspace.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/rent-receipt-generator" className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-sky-800 px-5 text-sm font-semibold text-white hover:bg-sky-900">Create Free Rent Receipt <ArrowRight size={17} /></Link>
              <Link href="#how-it-works" className="inline-flex h-12 items-center justify-center rounded-md border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Learn How It Works</Link>
            </div>
          </div>
          <div className="rounded-lg border border-slate-300 bg-white p-6 shadow-[0_20px_50px_-24px_rgba(15,23,42,.35)] sm:p-8">
            <div className="border-b-2 border-sky-800 pb-4 text-center"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-sky-800">Payment Record</p><h2 className="mt-1 text-xl font-bold text-slate-950">RENT RECEIPT</h2></div>
            <div className="mt-5 grid grid-cols-2 gap-4 text-xs"><div><p className="text-slate-500">Tenant</p><p className="mt-1 font-semibold text-slate-900">Alex Morgan</p></div><div><p className="text-slate-500">Payment Date</p><p className="mt-1 font-semibold text-slate-900">Nov 1, 2026</p></div></div>
            <div className="mt-5 grid grid-cols-3 gap-3 rounded-md bg-slate-50 p-4 text-xs"><div><p className="text-slate-500">Rent Due</p><p className="mt-1 font-bold">$1,200</p></div><div><p className="text-slate-500">Received</p><p className="mt-1 font-bold">$1,200</p></div><div><p className="text-slate-500">Balance</p><p className="mt-1 font-bold text-sky-800">$0</p></div></div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <h2 className="text-center text-2xl font-semibold text-slate-950">Everything you need to manage rent receipts</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[ ["Save recurring tenants", "Reuse tenant and property details stored in this browser."], ["Track payment history", "Keep a searchable ledger of saved rent receipts."], ["Export tax-ready CSVs", "Download payment history for your tax records."], ["Instant PDF download", "Save a clear, ready-to-print receipt."], ["Private browser storage", "Your saved receipts and tenants stay on this device."], ["Free to use", "Create and manage receipts without a subscription."] ].map(([title, description]) => <div key={title} className="border-l-2 border-sky-700 pl-4"><h3 className="text-sm font-semibold text-slate-950">{title}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{description}</p></div>)}
        </div>
      </section>
      <section id="how-it-works" className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8"><h2 className="text-2xl font-semibold text-slate-950">How It Works</h2><div className="mt-7 grid gap-6 md:grid-cols-3">{[["1", "Enter receipt information", "Add landlord, tenant, property, and payment information."], ["2", "Preview your rent receipt", "Review amounts and details as they update live."], ["3", "Download or print your PDF", "Save a PDF or print the finished receipt."]].map(([number, title, description]) => <div key={number}><span className="grid size-9 place-items-center rounded-full bg-sky-50 text-sm font-bold text-sky-800">{number}</span><h3 className="mt-4 text-base font-semibold text-slate-950">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{description}</p></div>)}</div></div>
      </section>
      <section id="faq" className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
          <h2 className="text-2xl font-semibold text-slate-950">Frequently Asked Questions</h2>
          <div className="mt-7 divide-y divide-slate-200 border-y border-slate-200">
            {[
              ["Is this rent receipt generator free?", "Yes. You can create and download receipts without payment or account registration."],
              ["Do I need to create an account?", "No. The receipt generator works without a sign-in."],
              ["Can I download receipts as PDFs?", "Yes. The Download PDF button creates a US Letter PDF in your browser."],
              ["Can I generate receipts for partial payments?", "Yes. Enter the amount received and the tool calculates the remaining balance."],
              ["Can I use this for multiple properties?", "Yes. The form can be completed again for each property or rental unit."],
              ["Is my information stored?", "Your saved tenants, landlord profile, and receipt history are stored only in this browser. They are not uploaded to our servers."],
              ["Does this tool work in all US states?", "The generator includes all US states. Requirements can vary by state or local law."],
            ].map(([question, answer]) => (
              <details key={question} className="py-4">
                <summary className="cursor-pointer text-sm font-semibold text-slate-900">{question}</summary>
                <p className="mt-3 text-sm leading-6 text-slate-600">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      </main>
      <Footer />
    </>
  );
}
