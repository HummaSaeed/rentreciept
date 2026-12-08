"use server";

import { revalidatePath } from "next/cache";
import { getAuthenticatedUserId, getErrorMessage } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { profileSchema } from "@/lib/validation/records";
import type { ActionResult } from "@/lib/validation/auth";

export async function saveLandlordProfile(input: unknown): Promise<ActionResult> {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Check your information.",
    };
  }

  const userId = await getAuthenticatedUserId();
  if (!userId) return { success: false, message: "Your session expired. Sign in again." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      business_name: parsed.data.businessName || null,
      phone: parsed.data.phone || null,
    })
    .eq("id", userId)
    .select("id")
    .maybeSingle();

  if (error) return { success: false, message: getErrorMessage(error) };
  if (!data) return { success: false, message: "Your profile could not be found." };

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/settings");
  return { success: true, message: "Account details saved." };
}
