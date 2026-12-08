import Link from "next/link";
import { FileText, History } from "lucide-react";

export function Header({ onReceiptHistoryClick }: { onReceiptHistoryClick?: () => void }) {
  return (
    <header className="site-header border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
        <Link href="/" className="inline-flex items-center gap-2.5 text-slate-950">
          <span className="grid size-9 place-items-center rounded-md bg-sky-800 text-white"><FileText size={18} /></span>
          <span className="text-sm font-bold sm:text-base">Rent Receipt Generator</span>
        </Link>
        <nav aria-label="Primary navigation" className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
          <Link href="/" className="hover:text-sky-800">Home</Link>
          <Link href="/#how-it-works" className="hover:text-sky-800">How It Works</Link>
          <Link href="/#faq" className="hover:text-sky-800">FAQ</Link>
        </nav>
        <div className="flex items-center gap-2">
          {onReceiptHistoryClick && <button type="button" onClick={onReceiptHistoryClick} className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"><History size={16} /> <span className="hidden sm:inline">Receipt History</span></button>}
          <Link href="/rent-receipt-generator" className="inline-flex h-10 items-center rounded-md bg-sky-800 px-3 text-sm font-semibold text-white hover:bg-sky-900 sm:px-4">Create Receipt</Link>
        </div>
      </div>
    </header>
  );
}
