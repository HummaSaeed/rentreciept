import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/app/auth-forms";
import { AuthLayout } from "@/app/auth-layout";

export const metadata: Metadata = { title: "Sign in | RentReceipt Pro" };
export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const { error, next } = await searchParams;
  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Sign in to your account"
      description="Your rental records are right where you left them."
    >
      {error === "verification" && (
        <p role="alert" className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
          That verification or password reset link is invalid or has expired. Request a new one to continue.
        </p>
      )}
      <AuthForm mode="login" nextPath={next} />
      <p className="mt-4 text-center text-xs text-slate-500">
        Need help? <Link href="/forgot-password" className="underline">Reset your password</Link>
      </p>
    </AuthLayout>
  );
}
