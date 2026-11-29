"use client";

import { useState } from "react";
import { CalendarPlus, Gift, MapPin, Navigation, Shirt } from "lucide-react";
import { Confetti, DecoFrame, Divider, FloralCorner } from "@/components/Ornaments";
import { assetUrl } from "@/lib/api";
import { formatDate, formatTime, pad2, vnParts, weekdayName, type VnParts } from "@/lib/datetime";
import { normalizeContent } from "@/lib/sample";
import { useI18n } from "@/i18n";
import type { CardContent, Palette, Template } from "@/types";

export interface CardRenderProps {
  template: Pick<Template, "layout" | "config">;
  content: Partial<CardContent>;
  palette?: Palette;
  font?: string;
  children?: React.ReactNode; // e.g. guestbook, rendered inside the card theme
}

export interface Theme {
  primary: string;
  bg: string;
  text: string;
  family: string;
  script: string;
  dark: boolean; // dark background -> light translucent panels
  panel: string; // background for boxes (guestbook, gift accounts)
}

function isDarkColor(hex: string): boolean {
  const m = hex.replace("#", "").match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if (!m) return false;
  const [r, g, b] = m.slice(1).map((x) => parseInt(x, 16));
  return 0.299 * r + 0.587 * g + 0.114 * b < 110;
}

const SCRIPT: Record<string, string> = {
  party: "'Poppins', sans-serif",
  minimal: "'Great Vibes', cursive",
  luxury: "'Great Vibes', cursive",
  modern: "'Great Vibes', cursive",
};

export function resolveTheme(
  template: CardRenderProps["template"],
  palette?: Palette,
  font?: string,
): Theme {
  const base = template.config.palette ?? {};
  const bg = palette?.bg || base.bg || "#fdf6ee";
  const dark = isDarkColor(bg);
  return {
    primary: palette?.primary || base.primary || "#7f1d1d",
    bg,
    text: palette?.text || base.text || "#3b0d0d",
    family: font || template.config.font || "Playfair Display",
    script: SCRIPT[template.layout] ?? "'Dancing Script', cursive",
    dark,
    panel: dark ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.72)",
  };
}

function gcalLink(title: string, iso: string, location: string) {
  const start = new Date(iso);
  const end = new Date(start.getTime() + 3 * 3600 * 1000);
  const f = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const q = new URLSearchParams({ action: "TEMPLATE", text: title, dates: `${f(start)}/${f(end)}`, location });
  return `https://calendar.google.com/calendar/render?${q}`;
}

function SectionTitle({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <h2 className="text-center text-sm font-semibold uppercase tracking-[0.25em]" style={{ color }}>
      {children}
    </h2>
  );
}

function DateBlock({ date, theme, locale }: { date: VnParts; theme: Theme; locale: string }) {
  const weekday = weekdayName(date, locale);
  return (
    <div className="mx-auto flex max-w-xs items-center justify-center gap-4 text-center">
      <div className="flex-1 border-y py-2 text-xs uppercase tracking-widest" style={{ borderColor: theme.primary }}>
        {weekday}
      </div>
      <div>
        <div className="text-5xl font-bold leading-none" style={{ color: theme.primary }}>
          {pad2(date.day)}
        </div>
      </div>
      <div className="flex-1 border-y py-2 text-xs uppercase tracking-widest" style={{ borderColor: theme.primary }}>
        {pad2(date.month)} · {date.year}
      </div>
    </div>
  );
}

function MonthCalendar({ date, theme, weekdays, monthLabel }: { date: VnParts; theme: Theme; weekdays: string[]; monthLabel: string }) {
  const offset = (new Date(Date.UTC(date.year, date.month - 1, 1)).getUTCDay() + 6) % 7; // Monday first
  const days = new Date(Date.UTC(date.year, date.month, 0)).getUTCDate();
  const cells = [...Array(offset).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  return (
    <div className="mx-auto max-w-xs">
      <p className="mb-2 text-center text-sm font-semibold">
        {monthLabel} {pad2(date.month)} / {date.year}
      </p>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {weekdays.map((w) => (
          <div key={w} className="py-1 font-semibold opacity-60">
            {w}
          </div>
        ))}
        {cells.map((d, i) =>
          d === date.day ? (
            <div key={i} className="relative grid aspect-square place-items-center font-bold text-white">
              <svg viewBox="0 0 20 20" className="absolute inset-0 h-full w-full" fill={theme.primary}>
                <path d="M10 18s-7-4.4-7-9.6C3 5.6 5 4 7.1 4c1.3 0 2.3.7 2.9 1.6C10.6 4.7 11.6 4 12.9 4 15 4 17 5.6 17 8.4 17 13.6 10 18 10 18z" />
              </svg>
              <span className="relative">{d}</span>
            </div>
          ) : (
            <div key={i} className="grid aspect-square place-items-center opacity-80">
              {d ?? ""}
            </div>
          ),
        )}
      </div>
    </div>
  );
}

function GiftBox({ content, theme, t }: { content: CardContent; theme: Theme; t: ReturnType<typeof useI18n>["t"] }) {
  const [open, setOpen] = useState(false);
  const gifts = content.gifts.filter((g) => g.account_no);
  if (gifts.length === 0) return null;
  return (
    <section className="px-6 py-8 text-center">
      <SectionTitle color={theme.primary}>{t.c_gift}</SectionTitle>
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="mx-auto mt-5 flex flex-col items-center gap-2 rounded-2xl px-8 py-5 text-white shadow-lg transition hover:scale-105"
          style={{ background: theme.primary }}
        >
          <Gift className="h-10 w-10" />
          <span className="text-sm">{t.c_gift_open}</span>
        </button>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {gifts.map((g) => (
            <div key={g.account_no} className="rounded-xl p-4 text-sm shadow" style={{ background: theme.panel }}>
              <p className="font-semibold" style={{ color: theme.primary }}>
                {g.owner_label}
              </p>
              {g.bank_bin && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  alt="QR"
                  className="mx-auto my-2 w-40"
                  src={`https://img.vietqr.io/image/${g.bank_bin}-${g.account_no}-compact.png?accountName=${encodeURIComponent(g.account_name)}`}
                />
              )}
              <p>{g.bank_name}</p>
              <p className="font-mono font-semibold">{g.account_no}</p>
              <p className="uppercase">{g.account_name}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function CardRenderer({ template, content: raw, palette, font, children }: CardRenderProps) {
  const { locale, t } = useI18n();
  const content = normalizeContent(raw);
  const theme = resolveTheme(template, palette, font);
  const layout = template.layout;
  const event = content.event_datetime ? vnParts(content.event_datetime) : null;
  const ceremony = content.ceremony_datetime ? vnParts(content.ceremony_datetime) : null;
  const floral = layout === "floral" || layout === "minimal" || layout === "classic";
  const hasFamily = content.host_a.name || content.host_b.name;
  const names = content.host_names || "...";
  const [nameA, nameB] = names.includes("&") ? names.split("&").map((s) => s.trim()) : [names, ""];

  return (
    <article
      className="relative w-full overflow-hidden"
      style={{ background: theme.bg, color: theme.text, fontFamily: `'${theme.family}', serif` }}
    >
      {layout === "party" && <Confetti colors={[theme.primary, "#facc15", "#38bdf8", "#a78bfa"]} />}

      {layout === "luxury" && <DecoFrame color={theme.primary} />}

      {/* ---------- Hero ---------- */}
      {layout === "modern" ? (
        <section className="relative">
          {content.cover_image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={assetUrl(content.cover_image)} alt={names} className="aspect-[3/4] w-full object-cover" />
          ) : (
            <div className="aspect-[3/4] w-full" style={{ background: theme.primary }} />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/10" />
          <div className="absolute inset-x-0 bottom-0 px-6 pb-8 text-center text-white">
            <p className="text-[11px] uppercase tracking-[0.4em] opacity-90">{content.subtitle || t.invited}</p>
            <h1 className="mt-2 text-5xl leading-tight drop-shadow" style={{ fontFamily: theme.script }}>
              {names}
            </h1>
            {event && <p className="mt-3 text-sm tracking-[0.35em]">{formatDate(event).replace(/\./g, " · ")}</p>}
          </div>
        </section>
      ) : (
        <>
          <section className="relative">
            {!content.cover_image ? (
              <div className="h-10" />
            ) : layout === "polaroid" ? (
              <div className="px-10 pb-2 pt-10">
                <div className="relative -rotate-3 bg-white p-3 pb-12 shadow-xl">
                  <span className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-2 bg-amber-100/80 shadow-sm" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={assetUrl(content.cover_image)} alt={names} className="aspect-square w-full object-cover" />
                  <p className="absolute inset-x-0 bottom-3 text-center text-xl text-neutral-700" style={{ fontFamily: "'Dancing Script', cursive" }}>
                    {event ? formatDate(event) : names}
                  </p>
                </div>
              </div>
            ) : layout === "luxury" ? (
              <div className="px-10 pt-12">
                <div className="p-1.5" style={{ border: `1px solid ${theme.primary}` }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={assetUrl(content.cover_image)} alt={names} className="aspect-[3/4] w-full object-cover" />
                </div>
              </div>
            ) : (
              <div className={layout === "floral" || layout === "traditional" ? "px-8 pt-10" : ""}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={assetUrl(content.cover_image)}
                  alt={names}
                  className={`w-full object-cover ${
                    layout === "floral" || layout === "traditional" ? "aspect-[3/4] rounded-t-full shadow-lg" : "aspect-[4/5]"
                  }`}
                  style={layout === "traditional" ? { border: `4px solid ${theme.primary}` } : undefined}
                />
              </div>
            )}
            {["classic", "minimal", "party"].includes(layout) && content.cover_image && (
              <div className="absolute inset-x-0 bottom-0 h-1/2" style={{ background: `linear-gradient(to top, ${theme.bg}, transparent)` }} />
            )}
          </section>

          <section className={`relative px-6 pb-8 text-center ${floral ? "pt-12" : "pt-4"}`}>
            {floral && (
              <>
                <FloralCorner color={theme.primary} className="absolute -left-3 -top-4 h-20 w-20" />
                <FloralCorner color={theme.primary} className="absolute -right-3 -top-4 h-20 w-20 -scale-x-100" />
              </>
            )}
            {layout === "traditional" && (
              <div
                className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-full text-3xl text-white shadow"
                style={{ background: theme.primary }}
              >
                囍
              </div>
            )}
            <p className="text-xs uppercase tracking-[0.35em] opacity-75">{content.subtitle || t.invited}</p>
            <h1 className="mt-3 leading-tight" style={{ color: theme.primary, fontFamily: theme.script }}>
              <span className={`block ${layout === "party" ? "text-4xl font-extrabold" : "text-5xl"}`}>{nameA}</span>
              {nameB && (
                <>
                  <span className="block text-2xl opacity-80">&</span>
                  <span className={`block ${layout === "party" ? "text-4xl font-extrabold" : "text-5xl"}`}>{nameB}</span>
                </>
              )}
            </h1>
            {event && layout !== "polaroid" && (
              <p className="mt-4 text-sm tracking-[0.3em]">{formatDate(event).replace(/\./g, " · ")}</p>
            )}
          </section>
        </>
      )}
      <Divider color={theme.primary} />

      {/* ---------- Families + message ---------- */}
      {(hasFamily || content.message) && (
        <section className="px-6 pb-8 text-center">
          {hasFamily && (
            <div className="mb-6 grid grid-cols-2 gap-4 text-xs">
              {[
                { label: t.c_family_a, p: content.host_a },
                { label: t.c_family_b, p: content.host_b },
              ].map(({ label, p }) => (
                <div key={label}>
                  <p className="mb-1 font-semibold uppercase tracking-widest" style={{ color: theme.primary }}>
                    {label}
                  </p>
                  {p.father && <p>{t.c_father} {p.father}</p>}
                  {p.mother && <p>{t.c_mother} {p.mother}</p>}
                  {p.address && <p className="mt-1 opacity-70">{p.address}</p>}
                </div>
              ))}
            </div>
          )}
          {content.message && <p className="whitespace-pre-line text-sm uppercase tracking-wider opacity-90">{content.message}</p>}
          {hasFamily && (
            <div className="mt-5 space-y-1">
              <p className="text-3xl" style={{ color: theme.primary, fontFamily: theme.script }}>
                {content.host_a.name}
              </p>
              {content.host_a.role && <p className="text-xs uppercase tracking-widest opacity-70">{content.host_a.role}</p>}
              <p className="text-xl" style={{ color: theme.primary }}>&</p>
              <p className="text-3xl" style={{ color: theme.primary, fontFamily: theme.script }}>
                {content.host_b.name}
              </p>
              {content.host_b.role && <p className="text-xs uppercase tracking-widest opacity-70">{content.host_b.role}</p>}
            </div>
          )}
        </section>
      )}

      {/* ---------- Ceremony ---------- */}
      {ceremony && (
        <section className="px-6 pb-8 text-center">
          <p className="text-xs uppercase tracking-widest opacity-80">{t.c_ceremony}</p>
          <p className="mb-3 mt-1 font-semibold uppercase" style={{ color: theme.primary }}>
            {content.ceremony_place}
          </p>
          <p className="mb-3 text-xs uppercase tracking-widest">
            {t.c_at} <strong className="text-base">{formatTime(ceremony)}</strong>
          </p>
          <DateBlock date={ceremony} theme={theme} locale={locale} />
          {content.lunar_date && <p className="mt-3 text-xs italic opacity-70">{content.lunar_date}</p>}
        </section>
      )}

      {/* ---------- Album ---------- */}
      {content.images.length > 0 && (
        <section className="px-4 pb-8">
          <h2 className="mb-4 text-center text-4xl" style={{ color: theme.primary, fontFamily: theme.script }}>
            {t.c_album}
          </h2>
          {layout === "polaroid" ? (
            <div className="grid grid-cols-2 gap-4 px-2">
              {content.images.map((src, i) => (
                <div key={src + i} className={`bg-white p-2 pb-6 shadow-lg ${i % 2 ? "rotate-2" : "-rotate-2"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={assetUrl(src)} alt="" className="aspect-square w-full object-cover" />
                </div>
              ))}
            </div>
          ) : (
          <div className="grid grid-cols-2 gap-2">
            {content.images.map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={src + i}
                src={assetUrl(src)}
                alt=""
                className={`w-full rounded-lg object-cover shadow ${i % 3 === 0 ? "col-span-2 aspect-[16/10]" : "aspect-square"}`}
              />
            ))}
          </div>
          )}
        </section>
      )}

      {/* ---------- Party / main event ---------- */}
      {event && (
        <section className="relative px-6 py-8 text-center" style={{ background: `${theme.primary}0f` }}>
          <SectionTitle color={theme.primary}>{t.c_party}</SectionTitle>
          <p className="mb-2 mt-3 text-xs uppercase tracking-widest">{t.c_party_at}</p>
          <p className="mb-4 text-3xl font-bold" style={{ color: theme.primary }}>
            {formatTime(event)}
          </p>
          <DateBlock date={event} theme={theme} locale={locale} />
          {content.lunar_date && !ceremony && <p className="mt-3 text-xs italic opacity-70">{content.lunar_date}</p>}
          <div className="mt-6">
            <MonthCalendar date={event} theme={theme} weekdays={t.c_weekdays.split(",")} monthLabel={t.c_month} />
          </div>
          <a
            href={gcalLink(names, content.event_datetime!, `${content.venue} ${content.address}`)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm"
            style={{ borderColor: theme.primary, color: theme.primary }}
          >
            <CalendarPlus className="h-4 w-4" /> {t.c_add_cal}
          </a>
        </section>
      )}

      {/* ---------- Venue ---------- */}
      {(content.venue || content.address) && (
        <section className="px-6 py-8 text-center">
          <SectionTitle color={theme.primary}>{t.c_rsvp_place}</SectionTitle>
          <MapPin className="mx-auto mt-4 h-6 w-6" style={{ color: theme.primary }} />
          <p className="mt-2 font-semibold">{content.venue}</p>
          <p className="text-sm opacity-80">{content.address}</p>
          {content.maps_url && (
            <a
              href={content.maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm text-white shadow"
              style={{ background: theme.primary }}
            >
              <Navigation className="h-4 w-4" /> {t.c_directions}
            </a>
          )}
        </section>
      )}

      {/* ---------- Schedule & dress code ---------- */}
      {(content.schedule.length > 0 || content.dress_code) && (
        <section className="px-6 py-8">
          {content.schedule.length > 0 && (
            <>
              <SectionTitle color={theme.primary}>{t.c_schedule}</SectionTitle>
              <ol className="relative mx-auto mt-5 max-w-xs space-y-4 border-l pl-6" style={{ borderColor: theme.primary }}>
                {content.schedule.map((s, i) => (
                  <li key={i} className="relative">
                    <span className="absolute -left-[31px] top-1 h-3 w-3 rounded-full" style={{ background: theme.primary }} />
                    <span className="font-bold" style={{ color: theme.primary }}>
                      {s.time}
                    </span>{" "}
                    <span className="text-sm">{s.label}</span>
                  </li>
                ))}
              </ol>
            </>
          )}
          {content.dress_code && (
            <div className="mt-8 text-center">
              <SectionTitle color={theme.primary}>{t.c_dress}</SectionTitle>
              <Shirt className="mx-auto mt-3 h-6 w-6" style={{ color: theme.primary }} />
              <p className="mt-2 text-sm">{content.dress_code}</p>
            </div>
          )}
        </section>
      )}

      {children}

      <GiftBox content={content} theme={theme} t={t} />

      {/* ---------- Closing ---------- */}
      <section className="relative px-6 pb-12 pt-4 text-center">
        <Divider color={theme.primary} />
        <p className="mx-auto max-w-xs text-sm italic opacity-90">{content.closing || t.invited}</p>
        <p className="mt-4 text-3xl" style={{ color: theme.primary, fontFamily: theme.script }}>
          {names}
        </p>
        {floral && (
          <>
            <FloralCorner color={theme.primary} className="absolute -bottom-6 -left-2 h-24 w-24 -scale-y-100" />
            <FloralCorner color={theme.primary} className="absolute -bottom-6 -right-2 h-24 w-24 -scale-100" />
          </>
        )}
      </section>
    </article>
  );
}
