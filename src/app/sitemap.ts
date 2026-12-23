import type { MetadataRoute } from "next";
import { profile } from "@/data/profile";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", ...profile.projects.map((p) => `/projects/${p.slug}`)].map((path) => ({
    url: profile.siteUrl + path,
  }));
}
