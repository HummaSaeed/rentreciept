import { redirect } from "next/navigation";
import { getAuthenticatedUserId } from "@/lib/auth";
import { getOnboardingProfile } from "@/lib/data/landlord";
import { OnboardingForm } from "./onboarding-form";

export const instant = false;

export default async function OnboardingPage() {
  const userId = await getAuthenticatedUserId();
  if (!userId) redirect("/login");

  const profile = await getOnboardingProfile(userId);
  if (!profile) throw new Error("Your landlord profile could not be found.");
  if (profile.onboarding_completed_at) redirect("/dashboard");

  return (
    <main className="min-h-screen bg-[#f4f7f6] px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 flex items-center gap-2 text-slate-950">
          <span className="grid size-9 place-items-center rounded-xl bg-teal-800 text-sm font-bold text-white">R</span>
          <span className="font-semibold">RentReceipt Pro</span>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
          <p className="mb-2 text-sm font-medium text-teal-800">Welcome — let’s get started</p>
          <OnboardingForm initialName={profile.full_name} />
        </div>
      </div>
    </main>
  );
}
