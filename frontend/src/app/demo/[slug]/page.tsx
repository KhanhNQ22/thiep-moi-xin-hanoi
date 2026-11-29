import { notFound } from "next/navigation";
import GuestView from "@/components/GuestView";
import { I18nProvider } from "@/i18n";
import { api } from "@/lib/api";
import { sampleFor } from "@/lib/sample";
import type { Template } from "@/types";

export default async function Demo({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tpl = await api<Template>(`/templates/${slug}`, { auth: false }).catch(() => null);
  if (!tpl) notFound();
  return (
    <I18nProvider locale="vi">
    <GuestView
      demo
      card={{
        slug: "",
        title: tpl.name,
        content: sampleFor(tpl),
        palette: {},
        font: "",
        template: tpl,
      }}
    />
    </I18nProvider>
  );
}
