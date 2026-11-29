import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Check, Eye, Sparkles } from "lucide-react";
import CardRenderer from "@/components/CardRenderer";
import PhoneMockup from "@/components/PhoneMockup";
import { api, assetUrl } from "@/lib/api";
import { sampleFor } from "@/lib/sample";
import { dictionaries, type Locale } from "@/i18n/dictionaries";
import type { Template } from "@/types";

async function load(slug: string): Promise<Template | null> {
  try {
    return await api<Template>(`/templates/${slug}`, { auth: false });
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tpl = await load(slug);
  return tpl
    ? { title: tpl.name, description: tpl.description, openGraph: { images: [assetUrl(tpl.preview_image)] } }
    : {};
}

export default async function TemplateDetail({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const t = dictionaries[locale as Locale];
  const tpl = await load(slug);
  if (!tpl) notFound();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <nav className="mb-6 text-sm text-muted">
        <Link href={`/${locale}`} className="hover:text-brand">{t.brand}</Link> /{" "}
        <Link href={`/${locale}/templates`} className="hover:text-brand">{t.nav_templates}</Link> /{" "}
        <span className="text-ink">{tpl.name}</span>
      </nav>
      <div className="grid items-start gap-12 md:grid-cols-[auto_1fr]">
        <PhoneMockup height={640}>
          <CardRenderer template={tpl} content={sampleFor(tpl)} />
        </PhoneMockup>
        <div>
          <div className="mb-3 flex flex-wrap gap-2">
            {tpl.style_tags.map((s) => (
              <span key={s} className="rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand dark:bg-brand/15">
                {s}
              </span>
            ))}
          </div>
          <h1 className="text-3xl font-bold md:text-4xl">{tpl.name}</h1>
          <p className="mt-2 font-medium text-brand">{t.hero_note}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/${locale}/builder?template=${tpl.id}`} className="btn !px-8 !py-3">
              <Sparkles className="h-4 w-4" /> {t.use_template}
            </Link>
            <Link href={`/demo/${tpl.slug}`} className="btn-ghost !py-3">
              <Eye className="h-4 w-4" /> {t.view_demo}
            </Link>
          </div>
          <div className="panel mt-8 p-6">
            <h2 className="mb-3 text-lg font-semibold">{t.highlights}</h2>
            <ul className="space-y-2 text-sm">
              {tpl.highlights.map((h) => (
                <li key={h} className="flex gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" /> {h}
                </li>
              ))}
            </ul>
            <h2 className="mb-2 mt-6 text-lg font-semibold">{t.intro}</h2>
            <p className="text-sm leading-relaxed text-muted">{tpl.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
