import type { MetadataRoute } from "next";
import { PUBLICADO, SITE_URL } from "@/config/rotas";
export default function robots(): MetadataRoute.Robots {
  return PUBLICADO ? { rules: { userAgent: "*", allow: "/", disallow: "/admin" }, sitemap: `${SITE_URL}/sitemap.xml` } : { rules: { userAgent: "*", disallow: "/" } };
}
