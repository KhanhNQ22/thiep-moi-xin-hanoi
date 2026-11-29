"use client";

import { useCallback, useEffect, useState } from "react";
import { Heart, Send } from "lucide-react";
import CardRenderer, { resolveTheme } from "@/components/CardRenderer";
import { FloralCorner } from "@/components/Ornaments";
import { api } from "@/lib/api";
import { formatDate, vnParts, weekdayName } from "@/lib/datetime";
import { useI18n } from "@/i18n";
import type { GuestbookEntry, PublicCard, Rsvp } from "@/types";

const RSVPS: Rsvp[] = ["attending", "busy", "maybe"];

function Petals({ color }: { color: string }) {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
      {Array.from({ length: 14 }, (_, i) => (
        <Heart
          key={i}
          className="petal h-3 w-3"
          style={{
            left: `${(i * 71) % 100}%`,
            color,
            fill: color,
            opacity: 0.5,
            animationDuration: `${9 + (i % 5) * 2}s`,
            animationDelay: `${(i * 1.3) % 9}s`,
          }}
        />
      ))}
    </div>
  );
}

export default function GuestView({ card, demo = false }: { card: PublicCard; demo?: boolean }) {
  const { t, locale } = useI18n();
  const theme = resolveTheme(card.template, card.palette, card.font);
  const [stage, setStage] = useState<"intro" | "leaving" | "open">("intro");
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [rsvp, setRsvp] = useState<Rsvp>("attending");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(
    () => api<GuestbookEntry[]>(`/public/cards/${card.slug}/guestbook`, { auth: false }).then(setEntries),
    [card.slug],
  );
  useEffect(() => {
    if (!demo) load().catch(() => {});
  }, [load, demo]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (demo) {
      setSent(true);
      return;
    }
    try {
      await api(`/public/cards/${card.slug}/guestbook`, {
        method: "POST",
        auth: false,
        body: { guest_name: name.trim(), message: message.trim(), rsvp },
      });
      setSent(true);
      setName("");
      setMessage("");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.err_generic);
    }
  }

  const event = card.content.event_datetime ? vnParts(card.content.event_datetime) : null;
  const bgGradient = `radial-gradient(circle at 50% 20%, ${theme.primary}cc, ${theme.primary} 60%, #1a0a10)`;

  if (stage !== "open") {
    return (
      <div className="relative flex min-h-screen items-center justify-center p-6" style={{ background: bgGradient }}>
        <Petals color="#ffffff" />
        <div
          className={`relative w-full max-w-md overflow-hidden rounded-2xl px-8 py-12 text-center shadow-2xl ${
            stage === "leaving" ? "animate-intro-out" : "animate-open-card"
          }`}
          style={{ background: theme.bg, color: theme.text, fontFamily: `'${theme.family}', serif` }}
        >
          <FloralCorner color={theme.primary} className="absolute -left-3 -top-3 h-32 w-32" />
          <FloralCorner color={theme.primary} className="absolute -right-3 -top-3 h-32 w-32 -scale-x-100" />
          <div
            className="relative mx-auto grid h-14 w-14 place-items-center rounded-full shadow-lg"
            style={{ background: theme.primary }}
          >
            <Heart className="h-6 w-6 fill-white text-white" />
          </div>
          <h1 className="relative mt-5 text-4xl leading-tight" style={{ color: theme.primary, fontFamily: theme.script }}>
            {card.content.host_names || card.title}
          </h1>
          {event && (
            <p className="mt-3 text-sm tracking-widest opacity-80">
              {weekdayName(event, locale)} · {formatDate(event)}
            </p>
          )}
          <p className="mt-3 text-sm italic opacity-70">{t.invited}</p>
          <button
            className="mt-6 rounded-full px-8 py-3 font-semibold text-white shadow-lg transition hover:scale-105"
            style={{ background: theme.primary }}
            onClick={() => {
              setStage("leaving");
              setTimeout(() => setStage("open"), 650);
            }}
          >
            {t.open_card}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen md:py-8" style={{ background: bgGradient }}>
      <Petals color={theme.primary} />
      <div className="animate-open-card relative mx-auto max-w-md overflow-hidden shadow-2xl md:rounded-2xl">
        <CardRenderer template={card.template} content={card.content} palette={card.palette} font={card.font}>
          <section className="px-6 py-8">
            <h2 className="mb-5 text-center text-4xl" style={{ color: theme.primary, fontFamily: theme.script }}>
              {t.gb_title}
            </h2>
            {sent ? (
              <p className="rounded-xl p-4 text-center text-sm" style={{ color: theme.primary, background: theme.panel }}>
                {t.gb_thanks}
              </p>
            ) : (
              <form onSubmit={submit} className="space-y-3 rounded-2xl p-4 shadow-sm" style={{ background: theme.panel }}>
                <input
                  className="w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none"
                  style={{ borderColor: `${theme.primary}55`, color: "#222" }}
                  required
                  maxLength={80}
                  placeholder={t.gb_name}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <textarea
                  className="w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none"
                  style={{ borderColor: `${theme.primary}55`, color: "#222" }}
                  required
                  maxLength={1000}
                  rows={3}
                  placeholder={t.gb_msg}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
                <div className="flex flex-wrap justify-center gap-2">
                  {RSVPS.map((r) => (
                    <button
                      type="button"
                      key={r}
                      onClick={() => setRsvp(r)}
                      className="rounded-full border px-3 py-1 text-xs transition"
                      style={
                        rsvp === r
                          ? { background: theme.primary, color: "#fff", borderColor: theme.primary }
                          : { borderColor: `${theme.primary}66` }
                      }
                    >
                      {t[`rsvp_${r}` as const]}
                    </button>
                  ))}
                </div>
                {error && <p className="text-sm text-red-600">{error}</p>}
                <button
                  className="flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold text-white shadow"
                  style={{ background: theme.primary }}
                >
                  <Send className="h-4 w-4" /> {t.gb_send}
                </button>
              </form>
            )}
            <ul className="mt-5 max-h-96 space-y-3 overflow-y-auto pr-1">
              {entries.map((e) => (
                <li key={e.id} className="rounded-xl p-3 text-sm shadow-sm" style={{ background: theme.panel }}>
                  <div className="flex items-center justify-between gap-2">
                    <strong style={{ color: theme.primary }}>{e.guest_name}</strong>
                    <span className="text-[11px] opacity-60">
                      {t[`rsvp_${e.rsvp}` as const]} · {new Date(e.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="mt-1 whitespace-pre-line">{e.message}</p>
                </li>
              ))}
            </ul>
          </section>
        </CardRenderer>
      </div>
    </div>
  );
}
