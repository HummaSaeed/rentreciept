import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-slate-950">Rent Receipt Generator</p>
            <p className="mt-1 text-sm text-slate-500">Free, browser-based receipts for US landlords.</p>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
            <Link href="/" className="hover:text-sky-800">Home</Link>
            <Link href="/about" className="hover:text-sky-800">About</Link>
            <Link href="/contact" className="hover:text-sky-800">Contact</Link>
            <Link href="/privacy-policy" className="hover:text-sky-800">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-sky-800">Terms of Use</Link>
            <Link href="/disclaimer" className="hover:text-sky-800">Disclaimer</Link>
          </nav>
        </div>
        <p className="mt-6 text-xs text-slate-400">Receipt profiles, tenants, and history are saved only in your browser when you choose to save or create receipts.</p>
      </div>
    </footer>
  );
}
