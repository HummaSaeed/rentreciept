import type { Metadata } from "next";
import { AuthForm } from "@/app/auth-forms";
import { AuthLayout } from "@/app/auth-layout";

export const metadata: Metadata = { title: "Create an account | RentReceipt Pro" };

export default function RegisterPage() {
  return (
    <AuthLayout
      eyebrow="Get started"
      title="Create your account"
      description="Start organizing your rental properties and tenant records."
    >
      <AuthForm mode="register" />
    </AuthLayout>
  );
}
