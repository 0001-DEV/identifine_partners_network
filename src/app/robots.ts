import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://partners.identifine.com.ng";
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/how-it-works",
          "/pricing",
          "/faq",
          "/guide",
          "/products/xtremecardz",
          "/products/cr8",
        ],
        disallow: ["/admin", "/dashboard", "/api/", "/portal", "/login", "/register", "/invoice/", "/r/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
