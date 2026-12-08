import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = { title: "About", description: "About the free browser-based Rent Receipt Generator.", alternates: { canonical: "/about" } };
export default function AboutPage() { return <><Header /><main className="mx-auto max-w-3xl px-4 py-14 sm:px-8"><h1 className="text-3xl font-semibold">About Rent Receipt Generator</h1><p className="mt-5 leading-7 text-slate-600">Rent Receipt Generator is a straightforward document utility for landlords and property owners. It is designed to make rent payment information clear and easy to download or print without requiring an account.</p></main><Footer /></>; }
