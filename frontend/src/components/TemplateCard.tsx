import Link from "next/link";
import { assetUrl } from "@/lib/api";
import type { Dict } from "@/i18n/dictionaries";
import type { Template } from "@/types";

export default function TemplateCard({
  tpl,
  href,
  t,
  className = "",
}: {
  tpl: Template;
  href: string;
  t: Pick<Dict, "badge_hot" | "badge_new">;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`group relative block aspect-[9/16] overflow-hidden rounded-2xl bg-line shadow-card transition duration-300 hover:-translate-y-1.5 hover:shadow-xl ${className}`}
    >
      {tpl.preview_image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={assetUrl(tpl.preview_image)}
          alt={tpl.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      )}
      <div
        className="absolute inset-x-0 top-0 h-1.5"
        style={{ background: tpl.config.palette?.primary ?? "#ec2f80" }}
      />
      {tpl.badge && (
        <span className="absolute right-2.5 top-3.5 rounded-full bg-brand px-2.5 py-0.5 text-[11px] font-bold uppercase text-white shadow">
          {tpl.badge === "hot" ? t.badge_hot : t.badge_new}
        </span>
      )}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 pt-12 text-white">
        <h3 className="text-sm font-semibold leading-snug">{tpl.name}</h3>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {tpl.style_tags.slice(0, 2).map((s) => (
            <span key={s} className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] backdrop-blur">
              {s}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
