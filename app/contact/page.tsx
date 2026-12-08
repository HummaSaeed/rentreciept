import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };
export default function ContactPage() { return <><Header /><main className="mx-auto max-w-3xl px-4 py-14 sm:px-8"><h1 className="text-3xl font-semibold">Contact</h1><p className="mt-5 leading-7 text-slate-600">For questions about the generator or a privacy concern, use the contact details published with the deployed website. The browser tool does not collect or transmit receipt form entries.</p></main><Footer /></>; }
