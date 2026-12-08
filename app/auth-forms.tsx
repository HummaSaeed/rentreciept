"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  emailSchema,
  loginSchema,
  passwordSchema,
  registerSchema,
  type ActionResult,
  type EmailInput,
  type LoginInput,
  type PasswordInput,
  type RegisterInput,
} from "@/lib/validation/auth";
import {
  loginAccount,
  registerAccount,
  requestPasswordReset,
  updatePassword,
} from "@/app/actions/auth";

type AuthFormProps = {
  mode: "register" | "login" | "forgot" | "reset";
  nextPath?: string;
};

function Message({ result }: { result: ActionResult | null }) {
  if (!result) return null;
  return (
    <p
      role={result.success ? "status" : "alert"}
      className={`rounded-xl px-4 py-3 text-sm ${
        result.success
          ? "bg-emerald-50 text-emerald-800"
          : "bg-rose-50 text-rose-800"
      }`}
    >
      {result.message}
    </p>
  );
}

function TextField({
  label,
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={props.name} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        {...props}
        id={props.name}
        className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${props.name}-error` : undefined}
      />
      {error && (
        <p id={`${props.name}-error`} className="text-sm text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function AuthForm({ mode, nextPath }: AuthFormProps) {
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();

  const registerForm = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: "", email: "", password: "" },
  });
  const loginForm = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const emailForm = useForm<EmailInput>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" },
  });
  const passwordForm = useForm<PasswordInput>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = (
    values: RegisterInput | LoginInput | EmailInput | PasswordInput,
  ) => {
    setResult(null);
    startTransition(async () => {
      let actionResult: ActionResult;
      if (mode === "register") {
        actionResult = await registerAccount(values);
      } else if (mode === "login") {
        actionResult = await loginAccount(values, nextPath);
      } else if (mode === "forgot") {
        actionResult = await requestPasswordReset(values);
      } else {
        actionResult = await updatePassword(values);
      }
      setResult(actionResult);
    });
  };

  const submitButton = (label: string) => (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-teal-800 px-4 text-sm font-semibold text-white transition hover:bg-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Please wait..." : label}
    </button>
  );

  if (mode === "register") {
    return (
      <form className="space-y-4" onSubmit={registerForm.handleSubmit(onSubmit)}>
        <Message result={result} />
        <TextField
          label="Full name"
          autoComplete="name"
          {...registerForm.register("fullName")}
          error={registerForm.formState.errors.fullName?.message}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          {...registerForm.register("email")}
          error={registerForm.formState.errors.email?.message}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="new-password"
          {...registerForm.register("password")}
          error={registerForm.formState.errors.password?.message}
        />
        {submitButton("Create account")}
        <p className="text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link className="font-semibold text-teal-800 hover:underline" href="/login">
            Sign in
          </Link>
        </p>
      </form>
    );
  }

  if (mode === "login") {
    return (
      <form className="space-y-4" onSubmit={loginForm.handleSubmit(onSubmit)}>
        <Message result={result} />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          {...loginForm.register("email")}
          error={loginForm.formState.errors.email?.message}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          {...loginForm.register("password")}
          error={loginForm.formState.errors.password?.message}
        />
        <div className="text-right">
          <Link className="text-sm font-medium text-teal-800 hover:underline" href="/forgot-password">
            Forgot password?
          </Link>
        </div>
        {submitButton("Sign in")}
        <p className="text-center text-sm text-slate-600">
          New to RentReceipt Pro?{" "}
          <Link className="font-semibold text-teal-800 hover:underline" href="/register">
            Create an account
          </Link>
        </p>
      </form>
    );
  }

  if (mode === "forgot") {
    return (
      <form className="space-y-4" onSubmit={emailForm.handleSubmit(onSubmit)}>
        <Message result={result} />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          {...emailForm.register("email")}
          error={emailForm.formState.errors.email?.message}
        />
        {submitButton("Send reset link")}
        <p className="text-center text-sm text-slate-600">
          Remembered your password?{" "}
          <Link className="font-semibold text-teal-800 hover:underline" href="/login">
            Sign in
          </Link>
        </p>
      </form>
    );
  }

  return (
    <form className="space-y-4" onSubmit={passwordForm.handleSubmit(onSubmit)}>
      <Message result={result} />
      <TextField
        label="New password"
        type="password"
        autoComplete="new-password"
        {...passwordForm.register("password")}
        error={passwordForm.formState.errors.password?.message}
      />
      <TextField
        label="Confirm new password"
        type="password"
        autoComplete="new-password"
        {...passwordForm.register("confirmPassword")}
        error={passwordForm.formState.errors.confirmPassword?.message}
      />
      {submitButton("Update password")}
    </form>
  );
}
