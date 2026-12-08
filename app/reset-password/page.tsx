import type { Metadata } from "next";
import { AuthForm } from "@/app/auth-forms";
import { AuthLayout } from "@/app/auth-layout";

export const metadata: Metadata = { title: "Choose a new password | RentReceipt Pro" };

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      eyebrow="Account recovery"
      title="Choose a new password"
      description="Use at least 8 characters. You’ll be signed in after the update."
    >
      <AuthForm mode="reset" />
    </AuthLayout>
  );
}
