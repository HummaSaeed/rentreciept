"use client";

import { useEffect, useState } from "react";
import { useForm, useWatch, type UseFormRegister } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { Copy, Download, Printer, Save, ShieldCheck } from "lucide-react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { receiptSchema, type ReceiptInput } from "@/lib/receipt-validation";
import { defaultReceipt, US_STATES } from "@/lib/receipt";
import { downloadReceiptPdf, formatCurrency, formatDate, getOutstandingBalance } from "@/lib/pdf-generator";
import {
  createHistoryEntry,
  isLocalDataBackup,
  nextReceiptNumber,
  RECEIPT_STORAGE_KEYS,
  receiptSummary,
  type LandlordProfile,
  type ReceiptHistoryEntry,
  type SavedTenant,
} from "@/lib/receipt-manager";
import { ReceiptHistoryModal } from "@/components/ReceiptHistoryModal";

const controlClass = "mt-1.5 h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-sky-700 focus:ring-2 focus:ring-sky-700/15";

export function RentReceiptGenerator({
  historyOpen,
  onHistoryClose,
}: {
  historyOpen: boolean;
  onHistoryClose: () => void;
}) {
  const [submittedMessage, setSubmittedMessage] = useState("");
  const [tenantMessage, setTenantMessage] = useState("");
  const landlordProfile = useLocalStorage<LandlordProfile | null>(RECEIPT_STORAGE_KEYS.landlordProfile, null);
  const savedTenants = useLocalStorage<SavedTenant[]>(RECEIPT_STORAGE_KEYS.savedTenants, []);
  const receiptHistory = useLocalStorage<ReceiptHistoryEntry[]>(RECEIPT_STORAGE_KEYS.receiptHistory, []);
  const form = useForm<ReceiptInput>({
    resolver: zodResolver(receiptSchema),
    mode: "onBlur",
    defaultValues: defaultReceipt,
  });
  useWatch({ control: form.control });
  const values = form.getValues();
  const outstanding = getOutstandingBalance(values);

  useEffect(() => {
    if (!landlordProfile.loaded || !landlordProfile.value) return;
    const profileFields: (keyof LandlordProfile)[] = [
      "landlordName",
      "businessName",
      "landlordPhone",
      "landlordEmail",
      "landlordAddress",
      "landlordLogo",
      "authorizedBy",
    ];
    for (const field of profileFields) {
      if (!form.getValues(field)) {
        form.setValue(field, landlordProfile.value[field]);
      }
    }
  }, [form, landlordProfile.loaded, landlordProfile.value]);

  function recordReceipt(data: ReceiptInput) {
    receiptHistory.setValue((current) => [createHistoryEntry(data), ...current]);
  }

  function download() {
    setSubmittedMessage("");
    form.handleSubmit((data) => {
      downloadReceiptPdf(data);
      recordReceipt(data);
      setSubmittedMessage("Your PDF has been generated.");
    }, () => setSubmittedMessage("Complete the required fields before downloading."))();
  }

  function printReceipt() {
    setSubmittedMessage("");
    form.handleSubmit((data) => {
      recordReceipt(data);
      window.print();
    }, () => setSubmittedMessage("Complete the required fields before printing."))();
  }

  function saveLandlordProfile() {
    landlordProfile.setValue({
      landlordName: values.landlordName,
      businessName: values.businessName,
      landlordPhone: values.landlordPhone,
      landlordEmail: values.landlordEmail,
      landlordAddress: values.landlordAddress,
      landlordLogo: values.landlordLogo,
      authorizedBy: values.authorizedBy,
    });
    setSubmittedMessage("Landlord profile saved in this browser.");
  }

  function saveTenant() {
    const tenantName = values.tenantName.trim();
    const propertyAddress = values.propertyAddress.trim();
    if (!tenantName || !propertyAddress || !values.totalRentDue) {
      setTenantMessage("Enter a tenant name, property address, and monthly rent before saving.");
      return;
    }
    const existing = savedTenants.value.find((tenant) =>
      tenant.tenantName.toLowerCase() === tenantName.toLowerCase()
      && tenant.propertyAddress.toLowerCase() === propertyAddress.toLowerCase()
      && tenant.unitNumber === values.unitNumber,
    );
    const tenant: SavedTenant = {
      id: existing?.id ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      tenantName,
      propertyAddress,
      unitNumber: values.unitNumber,
      city: values.city,
      state: values.state,
      zipCode: values.zipCode,
      totalRentDue: values.totalRentDue,
    };
    savedTenants.setValue((current) => existing
      ? current.map((item) => item.id === existing.id ? tenant : item)
      : [...current, tenant]);
    setTenantMessage("Tenant and property saved in this browser.");
  }

  function selectTenant(id: string) {
    const tenant = savedTenants.value.find((item) => item.id === id);
    if (!tenant) return;
    form.setValue("tenantName", tenant.tenantName);
    form.setValue("propertyAddress", tenant.propertyAddress);
    form.setValue("unitNumber", tenant.unitNumber);
    form.setValue("city", tenant.city);
    form.setValue("state", tenant.state);
    form.setValue("zipCode", tenant.zipCode);
    form.setValue("totalRentDue", tenant.totalRentDue);
    form.setValue("receiptNumber", nextReceiptNumber(form.getValues("receiptNumber")));
    form.setValue("amountReceived", tenant.totalRentDue);
    form.setValue("paymentStatus", "Paid in Full");
    setTenantMessage("");
  }

  function uploadLogo(file: File | undefined) {
    if (!file) return;
    if (!["image/png", "image/jpeg"].includes(file.type)) {
      setSubmittedMessage("Upload a PNG or JPEG logo.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setSubmittedMessage("Logo must be 2 MB or smaller to fit in your browser backup.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const image = new window.Image();
        image.onload = () => {
          try {
            const canvas = document.createElement("canvas");
            const scale = Math.min(1, 320 / image.width, 128 / image.height);
            canvas.width = Math.max(1, Math.round(image.width * scale));
            canvas.height = Math.max(1, Math.round(image.height * scale));
            const context = canvas.getContext("2d");
            if (!context) throw new Error("Could not process this image.");
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            form.setValue("landlordLogo", canvas.toDataURL("image/jpeg", 0.8));
            setSubmittedMessage("Logo added. Save your landlord profile to keep it for next time.");
          } catch (cause) {
            setSubmittedMessage(cause instanceof Error ? cause.message : "Could not process the selected logo.");
          }
        };
        image.onerror = () => setSubmittedMessage("Could not process the selected logo.");
        image.src = reader.result;
      }
    };
    reader.onerror = () => setSubmittedMessage("Could not read the selected logo.");
    reader.readAsDataURL(file);
  }

  async function copySummary() {
    setSubmittedMessage("");
    form.handleSubmit(async (data) => {
      try {
        await navigator.clipboard.writeText(receiptSummary(data));
        setSubmittedMessage("Receipt summary copied to clipboard.");
      } catch (cause) {
        setSubmittedMessage(cause instanceof Error ? `Could not copy summary: ${cause.message}` : "Could not copy summary.");
      }
    }, () => setSubmittedMessage("Complete the required fields before copying a summary."))();
  }

  function loadReceipt(entry: ReceiptHistoryEntry) {
    form.reset(entry.receipt);
    setSubmittedMessage(`Loaded receipt ${entry.receiptNumber} into the preview.`);
    onHistoryClose();
  }

  function restoreData(backup: unknown) {
    if (!isLocalDataBackup(backup)) {
      setSubmittedMessage("This backup file is not valid.");
      return;
    }
    landlordProfile.setValue(backup.landlordProfile);
    savedTenants.setValue(backup.savedTenants);
    receiptHistory.setValue(backup.receiptHistory);
    setSubmittedMessage("Browser data restored from backup.");
  }

  const error = (name: keyof ReceiptInput) => form.formState.errors[name]?.message;

  return (
    <div className="receipt-shell mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(390px,.92fr)] lg:px-8">
      <form className="space-y-5" noValidate>
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <label className="block text-sm font-medium text-slate-700" htmlFor="savedTenant">Saved Tenants &amp; Properties</label>
          <select id="savedTenant" defaultValue="" onChange={(event) => selectTenant(event.target.value)} className={controlClass}>
            <option value="">Select a saved tenant and property</option>
            {savedTenants.value.map((tenant) => <option key={tenant.id} value={tenant.id}>{tenant.tenantName} — {tenant.propertyAddress}{tenant.unitNumber ? `, Unit ${tenant.unitNumber}` : ""}</option>)}
          </select>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SectionHeading number="1" title="Landlord Information" />
            <button type="button" onClick={saveLandlordProfile} className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"><Save size={15} /> Save landlord profile</button>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <TextField label="Landlord full name" name="landlordName" required register={form.register} error={error("landlordName")} />
            <TextField label="Business / management name" name="businessName" register={form.register} optional />
            <TextField label="Phone number" name="landlordPhone" register={form.register} type="tel" optional />
            <TextField label="Email address" name="landlordEmail" register={form.register} type="email" error={error("landlordEmail")} optional />
            <div className="sm:col-span-2"><TextField label="Mailing address" name="landlordAddress" register={form.register} optional /></div>
            <div>
              <label htmlFor="landlordLogoUpload" className="text-sm font-medium text-slate-700">Upload logo <span className="font-normal text-slate-400">· optional, PNG/JPEG up to 2 MB</span></label>
              <input id="landlordLogoUpload" type="file" accept="image/png,image/jpeg" onChange={(event) => {
                uploadLogo(event.currentTarget.files?.[0]);
                event.currentTarget.value = "";
              }} className="mt-1.5 block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border file:border-slate-300 file:bg-white file:px-3 file:py-2 file:text-sm file:font-medium file:text-slate-700" />
            </div>
            <TextField label="Landlord signature / authorized by" name="authorizedBy" register={form.register} optional placeholder="Name to print on the receipt" />
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <SectionHeading number="2" title="Tenant Information" />
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <TextField label="Tenant full name" name="tenantName" required register={form.register} error={error("tenantName")} />
            <TextField label="Additional tenant name" name="additionalTenantName" register={form.register} optional />
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SectionHeading number="3" title="Property Information" />
            <button type="button" onClick={saveTenant} className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"><Save size={15} /> Save tenant &amp; property</button>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><TextField label="Property address" name="propertyAddress" required register={form.register} error={error("propertyAddress")} /></div>
            <TextField label="Apartment / unit number" name="unitNumber" register={form.register} optional />
            <TextField label="City" name="city" required register={form.register} error={error("city")} />
            <div>
              <label className="text-sm font-medium text-slate-700" htmlFor="state">State <span className="text-sky-700">*</span></label>
              <select id="state" {...form.register("state")} className={controlClass}>
                <option value="">Select state</option>
                {US_STATES.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
              </select>
              {error("state") && <p className="mt-1 text-sm text-rose-700">{error("state")}</p>}
            </div>
            <TextField label="ZIP code" name="zipCode" required register={form.register} error={error("zipCode")} />
          </div>
          {tenantMessage && <p role="status" className="mt-3 text-sm text-slate-600">{tenantMessage}</p>}
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <SectionHeading number="4" title="Payment Information" />
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <TextField label="Receipt number" name="receiptNumber" required register={form.register} error={error("receiptNumber")} />
            <TextField label="Payment date" name="paymentDate" required register={form.register} type="date" error={error("paymentDate")} />
            <TextField label="Rent period start" name="rentPeriodStart" required register={form.register} type="date" error={error("rentPeriodStart")} />
            <TextField label="Rent period end" name="rentPeriodEnd" required register={form.register} type="date" error={error("rentPeriodEnd")} />
            <div>
              <label className="text-sm font-medium text-slate-700" htmlFor="paymentStatus">Payment status</label>
              <select id="paymentStatus" {...form.register("paymentStatus")} className={controlClass}>
                <option>Paid in Full</option>
                <option>Partial Payment</option>
              </select>
              {error("paymentStatus") && <p className="mt-1 text-sm text-rose-700">{error("paymentStatus")}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700" htmlFor="paymentMethod">Payment method</label>
              <select id="paymentMethod" {...form.register("paymentMethod")} className={controlClass}>
                {["Cash", "Check", "Bank Transfer", "Money Order", "Online Payment", "Other"].map((method) => <option key={method}>{method}</option>)}
              </select>
            </div>
            <TextField label="Total rent due (USD)" name="totalRentDue" required register={form.register} type="number" min="0" step="0.01" prefix="$" error={error("totalRentDue")} />
            <TextField label="Amount received (USD)" name="amountReceived" required register={form.register} type="number" min="0" step="0.01" prefix="$" error={error("amountReceived") || error("paymentStatus")} />
            <div>
              <label className="block text-sm font-medium text-slate-700">Outstanding balance</label>
              <div className="mt-1.5 flex h-11 items-center rounded-md border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-950">{formatCurrency(String(outstanding))}</div>
            </div>
            <TextField label="Transaction / reference number" name="referenceNumber" register={form.register} optional />
            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-slate-700" htmlFor="notes">Notes <span className="text-slate-400">· optional</span></label>
              <textarea id="notes" {...form.register("notes")} rows={3} className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-sky-700 focus:ring-2 focus:ring-sky-700/15" />
            </div>
          </div>
        </section>
      </form>

      <aside className="lg:sticky lg:top-20 lg:self-start">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Live Preview</h2>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500"><ShieldCheck size={14} /> Processed locally</span>
        </div>
        <ReceiptPreview data={{ ...defaultReceipt, ...values }} outstanding={outstanding} />
        {submittedMessage && <p role="status" className="mt-3 text-sm text-slate-700">{submittedMessage}</p>}
        {[landlordProfile.error, savedTenants.error, receiptHistory.error].filter(Boolean).map((storageError) => <p key={storageError} role="alert" className="mt-2 text-sm text-rose-700">Browser storage error: {storageError}</p>)}
        <div className="mt-4 grid grid-cols-1 gap-3 print:hidden sm:grid-cols-3">
          <button type="button" onClick={download} className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-sky-800 px-4 text-sm font-semibold text-white hover:bg-sky-900"><Download size={17} /> Download PDF</button>
          <button type="button" onClick={printReceipt} className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"><Printer size={17} /> Print Receipt</button>
          <button type="button" onClick={() => void copySummary()} className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"><Copy size={17} /> Copy Summary</button>
        </div>
      </aside>
      {historyOpen && (
        <ReceiptHistoryModal
          entries={receiptHistory.value}
          backup={{
            version: 1,
            landlordProfile: landlordProfile.value,
            savedTenants: savedTenants.value,
            receiptHistory: receiptHistory.value,
          }}
          onClose={onHistoryClose}
          onLoad={loadReceipt}
          onDelete={(id) => receiptHistory.setValue((current) => current.filter((entry) => entry.id !== id))}
          onRestore={restoreData}
        />
      )}
    </div>
  );
}

function SectionHeading({ number, title }: { number: string; title: string }) {
  return <h2 className="flex items-center gap-3 text-base font-semibold text-slate-950"><span className="grid size-7 place-items-center rounded-full bg-sky-50 text-xs text-sky-800">{number}</span>{title}</h2>;
}

function TextField({ label, name, register, error, required, optional, prefix, ...attributes }: {
  label: string;
  name: keyof ReceiptInput;
  register: UseFormRegister<ReceiptInput>;
  error?: string;
  required?: boolean;
  optional?: boolean;
  prefix?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name">) {
  return (
    <div>
      <label className="text-sm font-medium text-slate-700" htmlFor={name}>{label}{required ? <span className="text-sky-700"> *</span> : optional ? <span className="font-normal text-slate-400"> · optional</span> : null}</label>
      <div className="relative">
        {prefix && <span className="absolute left-3 top-1/2 mt-0.5 -translate-y-1/2 text-sm text-slate-500">{prefix}</span>}
        <input id={name} {...register(name)} {...attributes} aria-invalid={Boolean(error)} className={`${controlClass} ${prefix ? "pl-7" : ""}`} />
      </div>
      {error && <p className="mt-1 text-sm text-rose-700">{error}</p>}
    </div>
  );
}

function ReceiptPreview({ data, outstanding }: { data: ReceiptInput; outstanding: number }) {
  return (
    <article className="receipt-preview min-h-[700px] rounded-sm border border-slate-300 bg-white p-7 shadow-lg sm:p-9 print:border-0 print:shadow-none">
      <header className="border-b-2 border-sky-800 pb-5 text-center">
        {data.landlordLogo && <ReceiptLogo src={data.landlordLogo} />}
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sky-800">Payment record</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-950">RENT RECEIPT</h1>
      </header>
      <div className="mt-5 flex justify-between text-xs">
        <div><span className="font-medium text-slate-500">Receipt No:</span> <strong className="text-slate-900">{data.receiptNumber || "—"}</strong></div>
        <div><span className="font-medium text-slate-500">Payment Date:</span> <strong className="text-slate-900">{formatDate(data.paymentDate) || "—"}</strong></div>
      </div>
      <PreviewSection title="Landlord">
        <strong className="block text-sm text-slate-950">{data.landlordName || "Landlord name"}</strong>
        {data.businessName && <p>{data.businessName}</p>}
        {data.landlordAddress && <p>{data.landlordAddress}</p>}
        {(data.landlordPhone || data.landlordEmail) && <p>{[data.landlordPhone, data.landlordEmail].filter(Boolean).join(" · ")}</p>}
      </PreviewSection>
      <PreviewSection title="Received From">
        <strong className="block text-sm text-slate-950">{data.tenantName || "Tenant name"}</strong>
        {data.additionalTenantName && <p>Additional tenant: {data.additionalTenantName}</p>}
      </PreviewSection>
      <PreviewSection title="Rental Property">
        <p>{data.propertyAddress || "Property address"}{data.unitNumber ? `, Unit ${data.unitNumber}` : ""}</p>
        <p>{[data.city, data.state, data.zipCode].filter(Boolean).join(", ")}</p>
      </PreviewSection>
      <section className="mt-5 rounded-md bg-slate-50 p-4">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-sky-800">Payment Details</h3>
        <dl className="mt-3 grid grid-cols-2 gap-x-5 gap-y-4 text-xs">
          <PreviewValue label="Rent Period" value={`${formatDate(data.rentPeriodStart) || "Start"} - ${formatDate(data.rentPeriodEnd) || "End"}`} />
          <PreviewValue label="Total Rent Due" value={formatCurrency(data.totalRentDue)} />
          <PreviewValue label="Amount Received" value={formatCurrency(data.amountReceived)} />
          <PreviewValue label="Outstanding Balance" value={formatCurrency(String(outstanding))} />
          <PreviewValue label="Payment Method" value={data.paymentMethod} />
          <PreviewValue label="Payment Status" value={data.paymentStatus} />
        </dl>
      </section>
      {data.referenceNumber && <PreviewSection title="Reference Number"><p>{data.referenceNumber}</p></PreviewSection>}
      {data.notes && <PreviewSection title="Notes"><p className="whitespace-pre-wrap">{data.notes}</p></PreviewSection>}
      {data.authorizedBy && (
        <div className="mt-10 border-t border-slate-300 pt-3">
          <p className="font-serif text-lg italic text-slate-900">{data.authorizedBy}</p>
          <p className="mt-1 text-[10px] uppercase tracking-wide text-slate-500">Landlord / Authorized By</p>
        </div>
      )}
      <p className="mt-7 border-t border-slate-200 pt-4 text-center text-[10px] text-slate-400">This receipt confirms the payment details shown above.</p>
    </article>
  );
}

function ReceiptLogo({ src }: { src: string }) {
  return (
    <Image src={src} alt="Landlord logo" width={160} height={64} unoptimized className="mx-auto mb-3 h-16 w-40 object-contain" />
  );
}

function PreviewSection({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="mt-5"><h3 className="mb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-sky-800">{title}</h3><div className="text-xs leading-5 text-slate-700">{children}</div></section>;
}

function PreviewValue({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-slate-500">{label}</dt><dd className="mt-1 font-semibold text-slate-950">{value}</dd></div>;
}
