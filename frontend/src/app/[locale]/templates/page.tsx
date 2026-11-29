import TemplateGallery from "@/components/TemplateGallery";
import { dictionaries, type Locale } from "@/i18n/dictionaries";

export default async function TemplatesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = dictionaries[locale as Locale];
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold md:text-4xl">{t.gallery_title}</h1>
        <p className="mt-2 font-medium text-brand">{t.hero_note}</p>
        <p className="mt-1 text-sm text-muted">{t.gallery_sub}</p>
      </div>
      <TemplateGallery />
    </div>
  );
}
