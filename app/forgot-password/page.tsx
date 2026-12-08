import type { Metadata } from "next";
import { AuthForm } from "@/app/auth-forms";
import { AuthLayout } from "@/app/auth-layout";

export const metadata: Metadata = { title: "Reset password | RentReceipt Pro" };

export default function ForgotPasswordPage() {
  return (
    <AuthLayout
      eyebrow="Account recovery"
      title="Reset your password"
      description="Enter the email address on your account and we’ll send a secure reset link."
    >
      <AuthForm mode="forgot" />
    </AuthLayout>
  );
}
