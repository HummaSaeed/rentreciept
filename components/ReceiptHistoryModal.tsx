"use client";

import { useMemo, useState } from "react";
import { Download, Search, Trash2, Upload, X } from "lucide-react";
import { isLocalDataBackup, type LocalDataBackup, type ReceiptHistoryEntry } from "@/lib/receipt-manager";
import { formatCurrency, formatDate } from "@/lib/pdf-generator";

export function ReceiptHistoryModal({
  entries,
  backup,
  onClose,
  onLoad,
  onDelete,
  onRestore,
}: {
  entries: ReceiptHistoryEntry[];
  backup: LocalDataBackup;
  onClose: () => void;
  onLoad: (entry: ReceiptHistoryEntry) => void;
  onDelete: (id: string) => void;
  onRestore: (data: LocalDataBackup) => void;
}) {
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const filteredEntries = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return entries;
    return entries.filter((entry) =>
      [entry.receiptNumber, entry.paymentDate, entry.tenantName, entry.property, entry.paymentMethod]
        .some((value) => value.toLowerCase().includes(search)),
    );
  }, [entries, query]);

  function downloadCsv() {
    const columns = ["Receipt #", "Date", "Tenant Name", "Property", "Rent Due", "Amount Paid", "Balance", "Payment Method"];
    const rows = entries.map((entry) => [
      entry.receiptNumber,
      entry.paymentDate,
      entry.tenantName,
      entry.property,
      entry.rentDue,
      entry.amountPaid,
      entry.balance,
      entry.paymentMethod,
    ]);
    const csv = [columns, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
    downloadFile(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }), "rent-receipt-history.csv");
  }

  function downloadBackup() {
    downloadFile(
      new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" }),
      "rent-receipt-backup.json",
    );
  }

  async function restoreBackup(file: File | undefined) {
    if (!file) return;
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!isLocalDataBackup(parsed)) {
        setMessage("This file is not a valid Rent Receipt backup.");
        return;
      }
      onRestore(parsed);
      setMessage("Your browser data has been restored.");
    } catch (cause) {
      setMessage(cause instanceof Error ? `Could not restore backup: ${cause.message}` : "Could not read the backup file.");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-3 sm:p-6 print:hidden" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section role="dialog" aria-modal="true" aria-labelledby="receipt-history-title" className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <h2 id="receipt-history-title" className="text-lg font-semibold text-slate-950">Receipt History</h2>
            <p className="mt-0.5 text-xs text-slate-500">Saved only in this browser.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close receipt history" className="rounded-md p-2 text-slate-500 hover:bg-slate-100"><X size={18} /></button>
        </header>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <label className="relative min-w-56 flex-1 sm:max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search receipts..." aria-label="Search receipts" className="h-10 w-full rounded-md border border-slate-300 pl-9 pr-3 text-sm outline-none focus:border-sky-700 focus:ring-2 focus:ring-sky-700/15" />
          </label>
          <button type="button" onClick={downloadCsv} disabled={!entries.length} className="inline-flex h-10 items-center gap-2 rounded-md bg-sky-800 px-3 text-sm font-semibold text-white hover:bg-sky-900 disabled:cursor-not-allowed disabled:opacity-50"><Download size={15} /> Export CSV for Taxes</button>
        </div>

        <div className="min-h-32 flex-1 overflow-auto">
          {filteredEntries.length ? (
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="sticky top-0 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>{["Receipt #", "Date", "Tenant", "Property", "Rent Due", "Paid", "Balance", "Method", ""].map((label, index) => <th key={`${label}-${index}`} className="px-4 py-3">{label}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEntries.map((entry) => (
                  <tr key={entry.id} className="text-slate-700">
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">{entry.receiptNumber}</td>
                    <td className="whitespace-nowrap px-4 py-3">{formatDate(entry.paymentDate)}</td>
                    <td className="px-4 py-3">{entry.tenantName}</td>
                    <td className="max-w-56 truncate px-4 py-3" title={entry.property}>{entry.property}</td>
                    <td className="whitespace-nowrap px-4 py-3">{formatCurrency(entry.rentDue)}</td>
                    <td className="whitespace-nowrap px-4 py-3">{formatCurrency(entry.amountPaid)}</td>
                    <td className="whitespace-nowrap px-4 py-3">{formatCurrency(entry.balance)}</td>
                    <td className="whitespace-nowrap px-4 py-3">{entry.paymentMethod}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <button type="button" onClick={() => onLoad(entry)} className="mr-3 font-semibold text-sky-800 hover:text-sky-950">View</button>
                      <button type="button" onClick={() => onDelete(entry.id)} aria-label={`Delete ${entry.receiptNumber}`} className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-700"><Trash2 size={16} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="px-6 py-12 text-center text-sm text-slate-500">{entries.length ? "No receipts match your search." : "Your saved receipts will appear here after you print or download one."}</p>
          )}
        </div>

        <footer className="border-t border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="mr-1 text-sm font-semibold text-slate-700">Backup / Restore Data (JSON)</span>
            <button type="button" onClick={downloadBackup} className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"><Download size={15} /> Download backup</button>
            <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"><Upload size={15} /> Restore backup<input type="file" accept="application/json,.json" className="sr-only" onChange={(event) => {
              void restoreBackup(event.currentTarget.files?.[0]);
              event.currentTarget.value = "";
            }} /></label>
          </div>
          {message && <p role="status" className="mt-2 text-sm text-slate-600">{message}</p>}
        </footer>
      </section>
    </div>
  );
}

function csvCell(value: string) {
  const safeValue = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safeValue.replace(/"/g, '""')}"`;
}

function downloadFile(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
