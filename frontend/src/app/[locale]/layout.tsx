import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { I18nProvider } from "@/i18n";
import { LOCALES, dictionaries, type Locale } from "@/i18n/dictionaries";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!LOCALES.includes(locale as Locale)) notFound();
  const l = locale as Locale;
  return (
    <I18nProvider locale={l}>
      <Header />
      <main className="min-h-[70vh]">{children}</main>
      <Footer t={dictionaries[l]} locale={l} />
    </I18nProvider>
  );
}
