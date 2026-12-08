import { redirect } from "next/navigation";
import { UserRound } from "lucide-react";
import { LandlordProfileForm } from "@/components/forms/record-forms";
import { getAuthenticatedUserId } from "@/lib/auth";
import { getDashboardProfile } from "@/lib/data/landlord";

export const metadata = { title: "Account settings | RentReceipt Pro" };

export default async function SettingsPage() {
  const userId = await getAuthenticatedUserId();
  if (!userId) redirect("/login");
  const profile = await getDashboardProfile(userId);
  if (!profile) throw new Error("Your landlord account profile could not be found.");

  return (
    <div className="mx-auto max-w-3xl space-y-7">
      <div>
        <p className="text-sm font-medium text-teal-800">Account</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Settings</h1>
        <p className="mt-2 text-sm text-slate-600">Update the landlord and business details used in your workspace.</p>
      </div>
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
        <div className="mb-5 flex items-center gap-2">
          <UserRound size={18} className="text-teal-800" />
          <h2 className="font-semibold text-slate-950">Landlord information</h2>
        </div>
        <LandlordProfileForm profile={profile} />
        <p className="mt-5 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">
          Signed-in email: {profile.email}. Email address changes are managed through authentication settings.
        </p>
      </section>
    </div>
  );
}
