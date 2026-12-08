import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function getAuthenticatedUserId() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) return null;
  return data.claims.sub;
}

export async function requireAuthenticatedUserId() {
  const userId = await getAuthenticatedUserId();
  if (!userId) redirect("/login");
  return userId;
}

export function getErrorMessage(error: { message: string }) {
  if (error.message.includes("leases_one_active_per_unit")) {
    return "This unit already has an active lease. End the current lease before adding another.";
  }
  if (error.message.includes("foreign key")) {
    return "One of the selected records is no longer available. Refresh and try again.";
  }
  return "We couldn't save that change. Please review the information and try again.";
}
