"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/i18n";

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const { locale, t } = useI18n();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace(`/${locale}/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, user, router, locale, pathname]);

  if (loading || !user) return <p className="py-16 text-center text-muted">{t.loading}</p>;
  return <>{children}</>;
}
