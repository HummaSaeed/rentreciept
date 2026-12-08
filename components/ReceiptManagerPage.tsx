"use client";

import { useState } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { RentReceiptGenerator } from "@/components/RentReceiptGenerator";

export function ReceiptManagerPage() {
  const [historyOpen, setHistoryOpen] = useState(false);

  return (
    <>
      <Header onReceiptHistoryClick={() => setHistoryOpen(true)} />
      <main className="min-h-screen bg-slate-50">
        <div className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8">
            <h1 className="text-2xl font-semibold text-slate-950">Rent Receipt Manager</h1>
            <p className="mt-1 text-sm text-slate-600">Create receipts, manage recurring tenants, and keep a private ledger in this browser.</p>
          </div>
        </div>
        <RentReceiptGenerator historyOpen={historyOpen} onHistoryClose={() => setHistoryOpen(false)} />
      </main>
      <Footer />
    </>
  );
}
