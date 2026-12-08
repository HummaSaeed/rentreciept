import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = { title: "Disclaimer", alternates: { canonical: "/disclaimer" } };
export default function DisclaimerPage() { return <><Header /><main className="mx-auto max-w-3xl px-4 py-14 sm:px-8"><h1 className="text-3xl font-semibold">Disclaimer</h1><div className="mt-6 space-y-5 text-sm leading-7 text-slate-600"><p>Receipt requirements, payment documentation practices, and recordkeeping rules vary by state and local jurisdiction.</p><p>This website provides a general document format and should not be interpreted as legal advice. Consult a qualified professional or applicable public agency when needed.</p></div></main><Footer /></>; }
