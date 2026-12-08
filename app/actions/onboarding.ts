"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAuthenticatedUserId, getErrorMessage } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { onboardingSchema } from "@/lib/validation/records";
import type { ActionResult } from "@/lib/validation/auth";

export async function completeOnboarding(input: unknown): Promise<ActionResult> {
  const parsed = onboardingSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Check your information.",
    };
  }

  const userId = await getAuthenticatedUserId();
  if (!userId) return { success: false, message: "Your session expired. Sign in again." };

  const supabase = await createClient();
  const values = parsed.data;
  const { error } = await supabase.rpc("complete_landlord_onboarding", {
    p_full_name: values.fullName,
    p_business_name: values.businessName || null,
    p_phone: values.phone || null,
    p_property_name: values.propertyName,
    p_property_type: values.propertyType,
    p_address_line_1: values.addressLine1,
    p_address_line_2: values.addressLine2 || null,
    p_city: values.city,
    p_state: values.state,
    p_zip_code: values.zipCode,
    p_country: values.country,
    p_unit_number: values.unitNumber,
    p_bedrooms: values.bedrooms ? Number(values.bedrooms) : null,
    p_bathrooms: values.bathrooms ? Number(values.bathrooms) : null,
    p_monthly_rent: Number(values.monthlyRent),
    p_rent_due_day: Number(values.rentDueDay),
  });

  if (error) {
    return { success: false, message: getErrorMessage(error) };
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}
