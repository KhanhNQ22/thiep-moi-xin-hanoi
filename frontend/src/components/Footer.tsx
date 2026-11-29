import Link from "next/link";
import Logo from "@/components/Logo";
import type { Dict, Locale } from "@/i18n/dictionaries";

export default function Footer({ t, locale }: { t: Dict; locale: Locale }) {
  return (
    <footer className="mt-20 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo label={t.brand} />
          <p className="mt-3 max-w-sm text-sm text-muted">{t.footer_tagline}</p>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold">{t.footer_product}</h3>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link className="hover:text-brand" href={`/${locale}/templates`}>{t.nav_templates}</Link></li>
            <li><Link className="hover:text-brand" href="/c/minh-anh-va-linh-2026">{t.view_demo}</Link></li>
            <li><Link className="hover:text-brand" href={`/${locale}/dashboard`}>{t.nav_dashboard}</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold">{t.footer_support}</h3>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link className="hover:text-brand" href={`/${locale}#faq`}>{t.faq_title}</Link></li>
            <li><Link className="hover:text-brand" href={`/${locale}/register`}>{t.nav_register}</Link></li>
          </ul>
        </div>
      </div>
      <p className="border-t border-line py-4 text-center text-xs text-muted">{t.footer}</p>
    </footer>
  );
}
