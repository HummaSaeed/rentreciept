"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  useForm,
  type FieldPath,
  type UseFormRegister,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { completeOnboarding } from "@/app/actions/onboarding";
import {
  onboardingSchema,
  propertyTypes,
  type OnboardingInput,
} from "@/lib/validation/records";

const steps: { title: string; fields: FieldPath<OnboardingInput>[] }[] = [
  { title: "Your details", fields: ["fullName", "businessName", "phone"] },
  {
    title: "First property",
    fields: [
      "propertyName",
      "propertyType",
      "addressLine1",
      "addressLine2",
      "city",
      "state",
      "zipCode",
      "country",
    ],
  },
  {
    title: "First rental unit",
    fields: ["unitNumber", "bedrooms", "bathrooms", "monthlyRent", "rentDueDay"],
  },
];

const propertyTypeLabels: Record<(typeof propertyTypes)[number], string> = {
  single_family: "Single-family home",
  multi_family: "Multi-family",
  condo: "Condo",
  townhouse: "Townhouse",
  apartment: "Apartment",
  other: "Other",
};

export function OnboardingForm({
  initialName,
}: {
  initialName: string;
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const form = useForm<OnboardingInput>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      fullName: initialName,
      businessName: "",
      phone: "",
      propertyName: "",
      propertyType: "single_family",
      addressLine1: "",
      addressLine2: "",
      city: "",
      state: "",
      zipCode: "",
      country: "United States",
      unitNumber: "1",
      bedrooms: "",
      bathrooms: "",
      monthlyRent: "",
      rentDueDay: "1",
    },
  });

  const error = (name: FieldPath<OnboardingInput>) =>
    form.getFieldState(name).error?.message;

  async function continueStep() {
    setMessage("");
    const valid = await form.trigger(steps[step].fields);
    if (valid) setStep((current) => current + 1);
  }

  function submit(values: OnboardingInput) {
    setMessage("");
    startTransition(async () => {
      const result = await completeOnboarding(values);
      if (!result.success) {
        setMessage(result.message);
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    });
  }

  return (
    <form
      className="space-y-7"
      onSubmit={form.handleSubmit(submit)}
      noValidate
    >
      <div>
        <div className="flex items-center justify-between text-xs font-medium text-slate-500">
          <span>Step {step + 1} of 3</span>
          <span>{steps[step].title}</span>
        </div>
        <div
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={3}
          aria-valuenow={step + 1}
          aria-label="Onboarding progress"
        >
          <div
            className="h-full rounded-full bg-teal-700 transition-[width]"
            style={{ width: `${((step + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>

      {step === 0 && (
        <section className="space-y-4">
          <h1 className="text-xl font-semibold text-slate-950">Let’s set up your account</h1>
          <TextInput label="Full name" name="fullName" register={form.register} error={error("fullName")} autoComplete="name" />
          <TextInput label="Business name" name="businessName" register={form.register} error={error("businessName")} optional />
          <TextInput label="Phone number" name="phone" register={form.register} error={error("phone")} type="tel" autoComplete="tel" optional />
        </section>
      )}

      {step === 1 && (
        <section className="space-y-4">
          <h1 className="text-xl font-semibold text-slate-950">Add your first property</h1>
          <TextInput label="Property name" name="propertyName" register={form.register} error={error("propertyName")} placeholder="e.g. Maple Street House" />
          <div className="space-y-1.5">
            <label htmlFor="propertyType" className="text-sm font-medium text-slate-700">Property type</label>
            <select id="propertyType" {...form.register("propertyType")} className={controlClass}>
              {propertyTypes.map((type) => <option key={type} value={type}>{propertyTypeLabels[type]}</option>)}
            </select>
          </div>
          <TextInput label="Street address" name="addressLine1" register={form.register} error={error("addressLine1")} autoComplete="address-line1" />
          <TextInput label="Address line 2" name="addressLine2" register={form.register} error={error("addressLine2")} autoComplete="address-line2" optional />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput label="City" name="city" register={form.register} error={error("city")} autoComplete="address-level2" />
            <TextInput label="State" name="state" register={form.register} error={error("state")} autoComplete="address-level1" />
            <TextInput label="ZIP code" name="zipCode" register={form.register} error={error("zipCode")} autoComplete="postal-code" />
            <TextInput label="Country" name="country" register={form.register} error={error("country")} autoComplete="country-name" />
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="space-y-4">
          <h1 className="text-xl font-semibold text-slate-950">Add your first rental unit</h1>
          <TextInput label="Unit number" name="unitNumber" register={form.register} error={error("unitNumber")} placeholder="1" />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput label="Bedrooms" name="bedrooms" register={form.register} error={error("bedrooms")} type="number" step="0.5" min="0" optional />
            <TextInput label="Bathrooms" name="bathrooms" register={form.register} error={error("bathrooms")} type="number" step="0.5" min="0" optional />
            <TextInput label="Monthly rent (USD)" name="monthlyRent" register={form.register} error={error("monthlyRent")} type="number" step="0.01" min="0" prefix="$" />
            <TextInput label="Rent due day" name="rentDueDay" register={form.register} error={error("rentDueDay")} type="number" min="1" max="31" />
          </div>
          <p className="text-xs leading-5 text-slate-500">
            You can add or update optional details at any time from your dashboard.
          </p>
        </section>
      )}

      {message && (
        <p role="alert" className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {message}
        </p>
      )}
      <div className="flex items-center justify-between border-t border-slate-100 pt-5">
        <button
          type="button"
          disabled={step === 0 || pending}
          onClick={() => setStep((current) => current - 1)}
          className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:invisible"
        >
          Back
        </button>
        {step < 2 ? (
          <button
            type="button"
            onClick={continueStep}
            className="rounded-lg bg-teal-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-900"
          >
            Continue
          </button>
        ) : (
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-teal-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
          >
            {pending ? "Setting up..." : "Finish setup"}
          </button>
        )}
      </div>
    </form>
  );
}

const controlClass =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15";

function TextInput({
  label,
  name,
  register,
  error,
  optional,
  prefix,
  ...attributes
}: {
  label: string;
  name: FieldPath<OnboardingInput>;
  register: UseFormRegister<OnboardingInput>;
  error?: string;
  optional?: boolean;
  prefix?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name">) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block text-sm font-medium text-slate-700">
        {label}{optional && <span className="font-normal text-slate-400"> · optional</span>}
      </label>
      <div className="relative">
        {prefix && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">{prefix}</span>}
        <input
          id={name}
          {...register(name)}
          {...attributes}
          aria-invalid={Boolean(error)}
          className={`${controlClass} ${prefix ? "pl-7" : ""}`}
        />
      </div>
      {error && <p className="text-sm text-rose-700">{error}</p>}
    </div>
  );
}
