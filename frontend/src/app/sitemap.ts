import type { MetadataRoute } from "next";
import { SITE_URL, api } from "@/lib/api";
import type { Template } from "@/types";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const templates = await api<Template[]>("/templates", { auth: false }).catch(() => []);
  const pages = ["", "/templates"].flatMap((p) => ["vi", "en"].map((l) => ({ url: `${SITE_URL}/${l}${p}` })));
  const tpls = templates.flatMap((t) =>
    ["vi", "en"].map((l) => ({ url: `${SITE_URL}/${l}/templates/${t.slug}` })),
  );
  return [...pages, ...tpls];
}
