import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = { title: "Terms of Use", alternates: { canonical: "/terms" } };
export default function TermsPage() { return <><Header /><main className="mx-auto max-w-3xl px-4 py-14 sm:px-8"><h1 className="text-3xl font-semibold">Terms of Use</h1><div className="mt-6 space-y-5 text-sm leading-7 text-slate-600"><p>This tool is provided for general receipt creation assistance. You are responsible for reviewing and accurately completing every receipt.</p><p>The generated document does not replace legal advice or guarantee compliance with a lease, state law, or local law.</p><p>You remain responsible for maintaining or storing downloaded receipts as required for your records.</p></div></main><Footer /></>; }
