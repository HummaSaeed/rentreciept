import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUserId } from "@/lib/auth";
import { getDashboardProfile } from "@/lib/data/landlord";
import { DashboardHeader } from "./dashboard-header";
import { DesktopNavigation } from "./navigation";

export const instant = false;

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const userId = await getAuthenticatedUserId();
  if (!userId) redirect("/login");

  const profile = await getDashboardProfile(userId);
  if (!profile) throw new Error("Your landlord account profile could not be found.");
  if (!profile.onboarding_completed_at) redirect("/onboarding");

  return (
    <div className="flex min-h-screen bg-[#f7f9f8]">
      <div className="hidden lg:block"><DesktopNavigation /></div>
      <div className="min-w-0 flex-1">
        <DashboardHeader profile={profile} />
        <main className="mx-auto w-full max-w-7xl px-4 py-7 sm:px-7 sm:py-9">
          {children}
        </main>
      </div>
    </div>
  );
}
