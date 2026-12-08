"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  emailSchema,
  loginSchema,
  passwordSchema,
  registerSchema,
  type ActionResult,
} from "@/lib/validation/auth";

function getSiteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
    /\/$/,
    "",
  );
}

export async function registerAccount(
  input: unknown,
): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Check your information." };
  }

  const supabase = await createClient();
  const { error, data } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: `${getSiteUrl()}/auth/callback?next=/onboarding`,
    },
  });

  if (error) {
    return {
      success: false,
      message: error.message.includes("already registered")
        ? "An account with that email may already exist. Try signing in."
        : "We couldn't create your account. Please try again.",
    };
  }

  if (data.session) redirect("/onboarding");
  return {
    success: true,
    message: "Check your email for a verification link to finish creating your account.",
  };
}

export async function loginAccount(
  input: unknown,
  nextPath?: string,
): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Check your information." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) {
    return { success: false, message: "Email or password is incorrect." };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("onboarding_completed_at")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profileError || !profile) {
    return {
      success: false,
      message: "Your account profile could not be loaded. Please contact support.",
    };
  }

  if (!profile.onboarding_completed_at) redirect("/onboarding");

  const requestedUrl =
    nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
      ? new URL(nextPath, "https://rentreceipt-pro.invalid")
      : null;
  const destination =
    requestedUrl?.origin === "https://rentreceipt-pro.invalid" &&
    requestedUrl.pathname !== "/login" &&
    requestedUrl.pathname !== "/register"
      ? `${requestedUrl.pathname}${requestedUrl.search}${requestedUrl.hash}`
      : "/dashboard";
  redirect(destination);
}

export async function requestPasswordReset(
  input: unknown,
): Promise<ActionResult> {
  const parsed = emailSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Enter a valid email." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${getSiteUrl()}/auth/callback?next=/reset-password`,
  });

  if (error) {
    return {
      success: false,
      message: "We couldn't send a reset email right now. Please try again.",
    };
  }

  return {
    success: true,
    message: "If an account exists for that email, a password reset link is on its way.",
  };
}

export async function updatePassword(input: unknown): Promise<ActionResult> {
  const parsed = passwordSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0]?.message ?? "Check your password." };
  }

  const supabase = await createClient();
  const { data: claims, error: claimsError } = await supabase.auth.getClaims();
  if (claimsError || !claims?.claims) {
    return { success: false, message: "Your reset link has expired. Request a new one." };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });
  if (error) {
    return { success: false, message: "Your password could not be updated. Try again." };
  }

  redirect("/dashboard");
}

export async function logout() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(`Could not sign out: ${error.message}`);
  redirect("/login");
}
