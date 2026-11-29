"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import TemplateCard from "@/components/TemplateCard";
import { useI18n } from "@/i18n";
import type { Template } from "@/types";

export default function TemplateCarousel({ templates }: { templates: Template[] }) {
  const { locale, t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * 260, behavior: "smooth" });

  return (
    <div className="relative">
      <div ref={ref} className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-6 pt-2 md:px-[calc((100vw-72rem)/2+1rem)]">
        {templates.map((tpl) => (
          <TemplateCard
            key={tpl.id}
            tpl={tpl}
            t={t}
            href={`/${locale}/templates/${tpl.slug}`}
            className="w-52 shrink-0 snap-center md:w-60"
          />
        ))}
      </div>
      {[-1, 1].map((d) => (
        <button
          key={d}
          aria-label={d < 0 ? "Previous" : "Next"}
          onClick={() => scroll(d as 1 | -1)}
          className={`absolute top-1/2 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-surface shadow-lg transition hover:text-brand md:grid ${
            d < 0 ? "left-4" : "right-4"
          }`}
        >
          {d < 0 ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
        </button>
      ))}
    </div>
  );
}
