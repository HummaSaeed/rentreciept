import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://rentreceiptgenerator.com";
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/onboarding", "/login", "/register"] },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
