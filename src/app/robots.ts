import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/login", "/signup", "/account", "/dashboard", "/vault"],
    },
    sitemap: "https://www.aidisputeengine.com/sitemap.xml",
  };
}
