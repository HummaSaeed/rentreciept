import type { Metadata } from "next";
import { ReceiptManagerPage } from "@/components/ReceiptManagerPage";

export const metadata: Metadata = {
  title: "Create a Rent Receipt",
  description: "Create and download a free professional rent receipt PDF in your browser.",
  alternates: { canonical: "/rent-receipt-generator" },
};

export default function RentReceiptGeneratorPage() {
  return <ReceiptManagerPage />;
}
