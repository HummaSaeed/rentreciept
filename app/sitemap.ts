import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://rentreceiptgenerator.com";
  const routes = ["", "/rent-receipt-generator", "/rent-receipt-template", "/how-to-write-a-rent-receipt", "/about", "/contact", "/privacy-policy", "/terms", "/disclaimer"];
  return routes.map((route) => ({ url: `${baseUrl}${route}`, changeFrequency: route === "" || route === "/rent-receipt-generator" ? "weekly" : "monthly", priority: route === "" ? 1 : route === "/rent-receipt-generator" ? 0.9 : 0.6 }));
}
