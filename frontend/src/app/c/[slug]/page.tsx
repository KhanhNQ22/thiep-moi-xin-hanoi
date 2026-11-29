import { notFound } from "next/navigation";
import type { Metadata } from "next";
import GuestView from "@/components/GuestView";
import { I18nProvider } from "@/i18n";
import { SITE_URL, api, assetUrl } from "@/lib/api";
import type { PublicCard } from "@/types";

async function load(slug: string): Promise<PublicCard | null> {
  try {
    return await api<PublicCard>(`/public/cards/${slug}`, { auth: false });
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const card = await load(slug);
  if (!card) return { title: "Not found", robots: { index: false } };
  const c = card.content;
  const description = [c.subtitle, c.message].filter(Boolean).join(" · ").slice(0, 160) || card.title;
  const image = assetUrl(c.cover_image || card.template.preview_image);
  return {
    title: card.title,
    description,
    openGraph: {
      title: card.title,
      description,
      url: `${SITE_URL}/c/${slug}`,
      type: "website",
      images: image ? [{ url: image }] : [],
    },
    twitter: { card: "summary_large_image", title: card.title, description, images: image ? [image] : [] },
  };
}

export default async function GuestCardPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const card = await load(slug);
  if (!card) notFound();
  return (
    <I18nProvider locale="vi">
      <GuestView card={card} />
    </I18nProvider>
  );
}
