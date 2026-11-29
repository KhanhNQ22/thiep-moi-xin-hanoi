"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import TemplateCard from "@/components/TemplateCard";
import { api } from "@/lib/api";
import { useI18n } from "@/i18n";
import type { Category, Template } from "@/types";

const CATS: Category[] = ["wedding", "birthday", "event", "anniversary", "invitation"];

export default function TemplateGallery() {
  const { locale, t } = useI18n();
  const [items, setItems] = useState<Template[] | null>(null);
  const [cat, setCat] = useState<Category | "all">("all");
  const [q, setQ] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api<Template[]>("/templates", { auth: false })
      .then(setItems)
      .catch(() => setError(t.err_generic));
  }, [t.err_generic]);

  const shown = useMemo(
    () =>
      (items ?? []).filter(
        (i) => (cat === "all" || i.category === cat) && i.name.toLowerCase().includes(q.toLowerCase()),
      ),
    [items, cat, q],
  );

  return (
    <div>
      <div className="mb-8 flex flex-col items-center gap-4">
        <div className="no-scrollbar flex max-w-full gap-2 overflow-x-auto pb-1">
          {(["all", ...CATS] as const).map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`shrink-0 ${cat === c ? "chip-active" : "chip"}`}>
              {c === "all" ? t.all : t[`cat_${c}` as const]}
            </button>
          ))}
        </div>
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input className="input !rounded-full !pl-9" placeholder={t.search} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      {error && <p className="text-center text-red-500">{error}</p>}
      {items === null && !error && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} className="aspect-[9/16] animate-pulse rounded-2xl bg-line" />
          ))}
        </div>
      )}
      {items && shown.length === 0 && <p className="text-center text-muted">{t.no_results}</p>}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {shown.map((tpl) => (
          <TemplateCard key={tpl.id} tpl={tpl} t={t} href={`/${locale}/templates/${tpl.slug}`} />
        ))}
      </div>
    </div>
  );
}
