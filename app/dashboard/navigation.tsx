"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Building2,
  ChevronRight,
  Home,
  Menu,
  Settings,
  Users,
  X,
} from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: Home, exact: true },
  { href: "/dashboard/properties", label: "Properties", icon: Building2 },
  { href: "/dashboard/tenants", label: "Tenants", icon: Users },
  { href: "/dashboard/leases", label: "Leases", icon: ChevronRight },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function DashboardNavigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="grid size-10 place-items-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden"
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
      {open && (
        <div className="absolute inset-x-0 top-[65px] z-30 border-b border-slate-200 bg-white px-4 py-4 shadow-lg lg:hidden">
          <NavigationLinks pathname={pathname} onNavigate={() => setOpen(false)} />
        </div>
      )}
    </>
  );
}

export function DesktopNavigation() {
  const pathname = usePathname();
  return (
    <aside className="w-64 shrink-0 border-r border-slate-200 bg-white px-4 py-6">
      <Brand />
      <div className="mt-9">
        <NavigationLinks pathname={pathname} />
      </div>
    </aside>
  );
}

function NavigationLinks({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Main navigation" className="space-y-1">
      {links.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            href={href}
            key={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition ${
              active
                ? "bg-teal-50 text-teal-900"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
            }`}
          >
            <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Brand() {
  return (
    <Link href="/dashboard" className="inline-flex items-center gap-2.5 text-slate-950">
      <span className="grid size-9 place-items-center rounded-xl bg-teal-800 text-sm font-bold text-white">
        R
      </span>
      <span className="text-[15px] font-semibold tracking-tight">RentReceipt Pro</span>
    </Link>
  );
}
