"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import GuestbookManager from "@/components/GuestbookManager";
import { api } from "@/lib/api";
import { useI18n } from "@/i18n";
import type { Card } from "@/types";

function Cards() {
  const { locale, t } = useI18n();
  const [cards, setCards] = useState<Card[] | null>(null);
  const [open, setOpen] = useState<number | null>(null);

  const load = useCallback(() => api<Card[]>("/cards/mine").then(setCards), []);
  useEffect(() => {
    load();
  }, [load]);

  async function remove(id: number) {
    if (!confirm(t.confirm_delete)) return;
    await api(`/cards/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t.my_cards}</h1>
        <Link href={`/${locale}/templates`} className="btn">
          {t.new_card}
        </Link>
      </div>
      {cards === null && <p>{t.loading}</p>}
      {cards?.length === 0 && <p className="text-muted">{t.no_cards}</p>}
      <div className="space-y-4">
        {cards?.map((c) => (
          <div key={c.id} className="panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">{c.title}</h2>
                <p className="text-xs text-muted">
                  /c/{c.slug} · {c.view_count} {t.views}
                </p>
                <span
                  className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs ${
                    c.status === "active"
                      ? "bg-green-100 text-green-700"
                      : c.status === "trial"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-red-100 text-red-700"
                  }`}
                >
                  {t[`status_${c.status}` as const]}
                  {c.status === "trial" && c.trial_expires_at
                    ? ` · ${t.trial_until} ${new Date(c.trial_expires_at).toLocaleDateString()}`
                    : ""}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/c/${c.slug}`} className="btn-ghost" target="_blank">
                  {t.view}
                </Link>
                <Link href={`/${locale}/builder?card=${c.id}`} className="btn-ghost">
                  {t.edit}
                </Link>
                <button className="btn-ghost" onClick={() => setOpen(open === c.id ? null : c.id)}>
                  {t.guestbook}
                </button>
                {c.status !== "active" && (
                  <Link href={`/${locale}/pay/${c.id}`} className="btn">
                    {t.pay}
                  </Link>
                )}
                <button className="btn-ghost text-red-500" onClick={() => remove(c.id)}>
                  {t.delete}
                </button>
              </div>
            </div>
            {open === c.id && <GuestbookManager cardId={c.id} />}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  return (
    <RequireAuth>
      <Cards />
    </RequireAuth>
  );
}
