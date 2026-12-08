import { LogOut, UserRound } from "lucide-react";
import { logout } from "@/app/actions/auth";
import { DashboardNavigation } from "./navigation";

export function DashboardHeader({
  profile,
}: {
  profile: { full_name: string; email: string };
}) {
  return (
    <header className="relative flex h-[65px] items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-7">
      <div className="flex items-center gap-3">
        <DashboardNavigation />
        <span className="text-sm font-medium text-slate-700 lg:hidden">RentReceipt Pro</span>
      </div>
      <div className="flex items-center gap-3">
        <details className="group relative">
          <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg p-1.5 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-teal-800">
            <span className="hidden max-w-40 truncate text-sm font-medium text-slate-800 sm:block">
              {profile.full_name || "Account"}
            </span>
            <span className="grid size-9 place-items-center rounded-full bg-slate-100 text-slate-600" aria-hidden="true">
              <UserRound size={17} />
            </span>
            <span className="sr-only">Open account menu</span>
          </summary>
          <div className="absolute right-0 top-full z-40 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
            <div className="border-b border-slate-100 px-3 py-2">
              <p className="truncate text-sm font-semibold text-slate-900">{profile.full_name || "Landlord"}</p>
              <p className="mt-1 truncate text-xs text-slate-500">{profile.email}</p>
            </div>
            <form action={logout}>
              <button
                type="submit"
                className="mt-1 flex h-10 w-full items-center gap-2 rounded-lg px-3 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <LogOut size={16} aria-hidden="true" /> Log out
              </button>
            </form>
          </div>
        </details>
      </div>
    </header>
  );
}
