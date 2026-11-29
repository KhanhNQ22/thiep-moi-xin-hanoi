import Link from "next/link";
import { ChevronDown, Eye, LayoutTemplate, Link2, MessageCircleHeart, PenLine, Share2 } from "lucide-react";
import CardRenderer from "@/components/CardRenderer";
import PhoneMockup from "@/components/PhoneMockup";
import TemplateCarousel from "@/components/TemplateCarousel";
import { api, assetUrl } from "@/lib/api";
import { sampleFor } from "@/lib/sample";
import { dictionaries, type Locale } from "@/i18n/dictionaries";
import type { Template } from "@/types";

export const dynamic = "force-dynamic";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = dictionaries[locale as Locale];
  const templates = await api<Template[]>("/templates", { auth: false }).catch(() => [] as Template[]);
  const heroTpl = templates.find((x) => x.layout === "traditional") ?? templates[0];
  const stepTpl = templates.find((x) => x.layout === "floral") ?? templates[1] ?? heroTpl;

  // Featured row: templates marked hot/new first, then one of each other layout for variety.
  const featured = [
    ...templates.filter((x) => x.badge),
    ...templates.filter((x) => !x.badge),
  ].slice(0, 14);

  const features = [
    { icon: Eye, t: t.f1_t, d: t.f1_d },
    { icon: MessageCircleHeart, t: t.f2_t, d: t.f2_d },
    { icon: Link2, t: t.f3_t, d: t.f3_d },
  ];
  const steps = [
    { icon: LayoutTemplate, t: t.s1_t, d: t.s1_d },
    { icon: PenLine, t: t.s2_t, d: t.s2_d },
    { icon: Share2, t: t.s3_t, d: t.s3_d },
  ];
  const faqs = t.faq.split("||").map((qa) => qa.split("|") as [string, string]);

  return (
    <div>
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid grid-cols-3 gap-3 p-3 opacity-25 md:grid-cols-6" aria-hidden>
          {[...templates, ...templates].slice(0, 12).map((tpl, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={assetUrl(tpl.preview_image)} alt="" className="h-72 w-full rounded-xl object-cover" />
          ))}
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-page via-page/90 to-page/40" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-[1fr_auto] md:py-20">
          <div>
            <p className="font-script text-4xl font-bold text-brand md:text-5xl">
              {t.brand}
              <span className="font-sans text-2xl font-semibold text-ink">.vn</span>
            </p>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight md:text-6xl">{t.hero_title}</h1>
            <p className="mt-5 text-lg italic text-muted">{t.hero_quote}</p>
            <p className="mt-2 max-w-xl text-muted">{t.hero_desc}</p>
            <p className="mt-5 text-sm font-medium text-brand">{t.hero_note}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/${locale}/templates`} className="btn !px-8 !py-3.5 text-base">
                {t.hero_cta}
              </Link>
              <Link href="/c/minh-anh-va-linh-2026" className="btn-ghost !px-6 !py-3.5">
                {t.view_demo}
              </Link>
            </div>
          </div>
          {heroTpl && (
            <PhoneMockup className="animate-float hidden rotate-3 md:block">
              <CardRenderer template={heroTpl} content={sampleFor(heroTpl)} />
            </PhoneMockup>
          )}
        </div>
      </section>

      {/* ---------- Template carousel ---------- */}
      <section className="py-14">
        <div className="mx-auto mb-6 max-w-6xl px-4 text-center">
          <h2 className="text-3xl font-bold">{t.carousel_title}</h2>
          <p className="mt-2 text-muted">{t.carousel_sub}</p>
        </div>
        <TemplateCarousel templates={featured} />
        <div className="text-center">
          <Link href={`/${locale}/templates`} className="btn-ghost">
            {t.more} →
          </Link>
        </div>
      </section>

      {/* ---------- 3 steps ---------- */}
      <section className="bg-surface py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold">{t.steps_title}</h2>
            <p className="mt-2 text-muted">{t.steps_sub}</p>
            <ol className="relative mt-10 space-y-10 border-l-2 border-brand/30 pl-10">
              {steps.map(({ icon: Icon, t: title, d }, i) => (
                <li key={title} className="relative">
                  <span className="absolute -left-[62px] grid h-11 w-11 place-items-center rounded-full bg-brand text-white shadow-lg shadow-brand/30">
                    <Icon className="h-5 w-5" />
                  </span>
                  <p className="text-xs font-semibold text-brand">
                    {t.step} {i + 1}
                  </p>
                  <h3 className="text-lg font-bold">{title}</h3>
                  <p className="text-sm text-muted">{d}</p>
                </li>
              ))}
            </ol>
            <Link href={`/${locale}/templates`} className="btn mt-10 !px-8 !py-3">
              {t.start_now}
            </Link>
          </div>
          {stepTpl && (
            <PhoneMockup height={560} className="-rotate-2">
              <CardRenderer template={stepTpl} content={sampleFor(stepTpl)} />
            </PhoneMockup>
          )}
        </div>
      </section>

      {/* ---------- Features ---------- */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="mb-8 text-center text-3xl font-bold">{t.features_title}</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {features.map(({ icon: Icon, t: title, d }) => (
            <div key={title} className="panel p-6 transition hover:-translate-y-1 hover:shadow-card">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-brand dark:bg-brand/15">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section id="faq" className="mx-auto max-w-3xl px-4 py-8">
        <h2 className="mb-6 text-center text-3xl font-bold">{t.faq_title}</h2>
        <div className="space-y-3">
          {faqs.map(([q, a]) => (
            <details key={q} className="panel group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
                {q}
                <ChevronDown className="h-5 w-5 text-brand transition group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm text-muted">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="mx-auto mt-12 max-w-6xl px-4">
        <div className="rounded-3xl bg-gradient-to-r from-pink-500 to-brand-dark px-8 py-12 text-center text-white shadow-xl shadow-brand/30">
          <h2 className="text-3xl font-bold">{t.cta_title}</h2>
          <p className="mt-2 opacity-90">{t.hero_note}</p>
          <Link
            href={`/${locale}/templates`}
            className="mt-6 inline-flex rounded-full bg-white px-8 py-3 font-semibold text-brand shadow transition hover:-translate-y-0.5"
          >
            {t.hero_cta}
          </Link>
        </div>
      </section>
    </div>
  );
}
