import type { Metadata } from "next";
import { GoogleTagManager } from "@next/third-parties/google";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://rentreceiptgenerator.com"),
  title: {
    default: "Free Rent Receipt Generator | Rent Receipt Generator",
    template: "%s | Rent Receipt Generator",
  },
  description:
    "Create, preview, and download a professional US rent receipt as a PDF. Free, private, and no account required.",
  keywords: [
    "rent receipt generator",
    "free rent receipt generator",
    "rent receipt template",
    "rental payment receipt",
  ],
  openGraph: {
    type: "website",
    title: "Free Rent Receipt Generator",
    description:
      "Create and download a professional rent receipt in seconds. No account required.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      {process.env.NEXT_PUBLIC_GTM_ID && (
        <GoogleTagManager gtmId={process.env.NEXT_PUBLIC_GTM_ID} />
      )}
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
