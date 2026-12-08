"use client";

import { useEffect } from "react";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[50vh] items-center justify-center">
      <section className="max-w-md rounded-xl border border-slate-200 bg-white p-7 text-center">
        <h1 className="text-lg font-semibold text-slate-950">We couldn’t load this page</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Your records are unchanged. Check your connection and try again.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-5 rounded-lg bg-teal-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-900"
        >
          Try again
        </button>
      </section>
    </main>
  );
}
