"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useState } from "react";
import { Globe, LogOut, Menu, Moon, Sun, X } from "lucide-react";
import Logo from "@/components/Logo";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/i18n";

export default function Header() {
  const { locale, t } = useI18n();
  const { user, logout } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const other = locale === "vi" ? "en" : "vi";
  const switchHref = pathname.replace(/^\/(vi|en)/, `/${other}`);

  const links = [
    { href: `/${locale}/templates`, label: t.nav_templates, show: true },
    { href: `/${locale}/dashboard`, label: t.nav_dashboard, show: !!user },
    { href: "/admin", label: "Admin", show: user?.role === "admin" },
  ].filter((l) => l.show);

  const linkCls = (href: string) =>
    `rounded-full px-4 py-2 text-sm font-medium transition hover:text-brand ${
      pathname.startsWith(href) ? "text-brand" : ""
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-page/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href={`/${locale}`} aria-label={t.brand}>
          <Logo label={t.brand} />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={linkCls(l.href)}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Link
            href={switchHref}
            className="flex items-center gap-1 rounded-full px-3 py-2 text-xs font-semibold uppercase text-muted hover:text-brand"
            aria-label={t.language}
          >
            <Globe className="h-4 w-4" /> {other}
          </Link>
          <button
            className="rounded-full p-2 text-muted hover:bg-brand-soft hover:text-brand dark:hover:bg-surface"
            aria-label="Toggle theme"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          >
            <Sun className="hidden h-5 w-5 dark:block" />
            <Moon className="h-5 w-5 dark:hidden" />
          </button>
          {user ? (
            <button
              className="hidden rounded-full p-2 text-muted hover:text-brand md:block"
              aria-label={t.nav_logout}
              title={t.nav_logout}
              onClick={() => {
                logout();
                router.push(`/${locale}`);
              }}
            >
              <LogOut className="h-5 w-5" />
            </button>
          ) : (
            <Link href={`/${locale}/login`} className="btn ml-1 hidden md:inline-flex">
              {t.nav_login}
            </Link>
          )}
          <button className="rounded-full p-2 md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-line bg-page px-4 pb-4 md:hidden">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block py-3 font-medium">
              {l.label}
            </Link>
          ))}
          {user ? (
            <button
              className="btn-ghost mt-2 w-full"
              onClick={() => {
                logout();
                setOpen(false);
                router.push(`/${locale}`);
              }}
            >
              {t.nav_logout}
            </button>
          ) : (
            <Link href={`/${locale}/login`} onClick={() => setOpen(false)} className="btn mt-2 w-full">
              {t.nav_login}
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
