"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Check, ChevronDown, Copy, ExternalLink, ImagePlus, Monitor, Plus, Smartphone, Trash2, X } from "lucide-react";
import CardRenderer from "@/components/CardRenderer";
import PhoneMockup from "@/components/PhoneMockup";
import { SITE_URL, api, assetUrl, uploadImage } from "@/lib/api";
import { fromInputValue, toInputValue } from "@/lib/datetime";
import { FONTS } from "@/lib/fonts";
import { EMPTY_CONTENT, normalizeContent, sampleFor } from "@/lib/sample";
import { useI18n } from "@/i18n";
import type { Card, CardContent, GiftAccount, Person, Template } from "@/types";

const EMPTY_GIFT: GiftAccount = { owner_label: "", bank_name: "", bank_bin: "", account_no: "", account_name: "" };

function Section({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="panel group">
      <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 font-semibold">
        {title}
        <ChevronDown className="h-5 w-5 text-brand transition group-open:rotate-180" />
      </summary>
      <div className="space-y-3 border-t border-line px-5 py-4">{children}</div>
    </details>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

export default function Builder() {
  const { locale, t } = useI18n();
  const router = useRouter();
  const params = useSearchParams();
  const cardId = params.get("card");
  const tplParam = params.get("template");

  const [templates, setTemplates] = useState<Template[]>([]);
  const [templateId, setTemplateId] = useState<number | null>(tplParam ? Number(tplParam) : null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState<CardContent>(EMPTY_CONTENT);
  const [primary, setPrimary] = useState("");
  const [font, setFont] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [saved, setSaved] = useState<Card | null>(null);
  const [view, setView] = useState<"mobile" | "desktop">("mobile");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api<Template[]>("/templates", { auth: false }).then((list) => {
      setTemplates(list);
      const id = tplParam ? Number(tplParam) : list[0]?.id;
      setTemplateId((cur) => cur ?? id ?? null);
      // New card: start from sample content so the preview looks complete; the user edits it.
      if (!cardId) {
        const tpl = list.find((x) => x.id === id);
        if (tpl) setContent(sampleFor(tpl));
      }
    });
  }, [cardId, tplParam]);

  useEffect(() => {
    if (!cardId) return;
    api<Card>(`/cards/${cardId}`).then((c) => {
      setSaved(c);
      setTemplateId(c.template_id);
      setTitle(c.title);
      setContent(normalizeContent(c.content));
      setPrimary(c.palette.primary ?? "");
      setFont(c.font);
      setIsPublic(c.is_public);
    });
  }, [cardId]);

  const template = templates.find((x) => x.id === templateId);
  const set = <K extends keyof CardContent>(k: K, v: CardContent[K]) => setContent((c) => ({ ...c, [k]: v }));
  const setPerson = (k: "host_a" | "host_b", f: keyof Person, v: string) =>
    setContent((c) => ({ ...c, [k]: { ...c[k], [f]: v } }));
  const bind = (k: "host_names" | "subtitle" | "message" | "lunar_date" | "ceremony_place" | "venue" | "address" | "dress_code" | "closing") => ({
    value: content[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, e.target.value),
  });

  async function onUpload(file: File | undefined, target: "cover" | "gallery") {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      if (target === "cover") set("cover_image", url);
      else set("images", [...content.images, url].slice(0, 12));
    } catch (e) {
      setError(e instanceof Error ? e.message : t.err_generic);
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    setError("");
    if (title.trim().length < 2) return setError(`${t.b_title}: min 2`);
    if (content.maps_url && !/^https?:\/\//.test(content.maps_url)) return setError(`${t.b_maps}: http(s)://`);
    if (!templateId) return;
    setBusy(true);
    const payload = {
      template_id: templateId,
      title,
      content: {
        ...content,
        maps_url: content.maps_url || null,
        schedule: content.schedule.filter((s) => s.time && s.label),
        gifts: content.gifts.filter((g) => g.account_no),
      },
      palette: primary ? { primary } : {},
      font,
    };
    try {
      const c = saved
        ? await api<Card>(`/cards/${saved.id}`, { method: "PATCH", body: { ...payload, is_public: isPublic } })
        : await api<Card>("/cards", { method: "POST", body: payload });
      setSaved(c);
      if (!saved) router.replace(`/${locale}/builder?card=${c.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : t.err_generic);
    } finally {
      setBusy(false);
    }
  }

  const link = saved ? `${SITE_URL}/c/${saved.slug}` : "";
  const preview = template && (
    <CardRenderer template={template} content={content} palette={primary ? { primary } : undefined} font={font} />
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="grid gap-8 lg:grid-cols-[440px_1fr]">
        {/* ---------- Form ---------- */}
        <div className="space-y-3">
          <h1 className="mb-2 text-2xl font-bold">{t.builder_title}</h1>

          <Section title={t.b_section_style} open>
            <span className="label">{t.b_template}</span>
            <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {templates.map((x) => (
                <button
                  key={x.id}
                  onClick={() => setTemplateId(x.id)}
                  className={`relative h-28 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                    x.id === templateId ? "border-brand ring-2 ring-brand/30" : "border-transparent opacity-80 hover:opacity-100"
                  }`}
                  title={x.name}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={assetUrl(x.preview_image)} alt={x.name} className="h-full w-full object-cover" />
                  <span className="absolute inset-x-0 bottom-0 h-1.5" style={{ background: x.config.palette?.primary }} />
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t.b_color}>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    className="h-10 w-12 cursor-pointer rounded-lg border border-line"
                    value={primary || template?.config.palette?.primary || "#7f1d1d"}
                    onChange={(e) => setPrimary(e.target.value)}
                  />
                  {primary && (
                    <button className="text-xs text-muted hover:text-brand" onClick={() => setPrimary("")}>
                      Reset
                    </button>
                  )}
                </div>
              </Field>
              <Field label={t.b_font}>
                <select className="input" value={font} onChange={(e) => setFont(e.target.value)}>
                  <option value="">Default</option>
                  {FONTS.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </Field>
            </div>
          </Section>

          <Section title={t.b_section_basic} open>
            <Field label={t.b_title}>
              <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} />
              {!saved && <span className="mt-1 block text-xs text-muted">{t.b_slug_hint}</span>}
            </Field>
            <Field label={t.b_hosts}>
              <input className="input" {...bind("host_names")} />
            </Field>
            <Field label={t.b_subtitle}>
              <input className="input" placeholder="Save the date" {...bind("subtitle")} />
            </Field>
            <Field label={t.b_message}>
              <textarea className="input" rows={3} {...bind("message")} />
            </Field>
          </Section>

          <Section title={t.b_section_media}>
            <span className="label">{t.b_cover}</span>
            <div className="flex items-center gap-3">
              {content.cover_image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={assetUrl(content.cover_image)} alt="" className="h-20 w-16 rounded-lg object-cover" />
              )}
              <label className="btn-ghost cursor-pointer">
                <ImagePlus className="h-4 w-4" /> {uploading ? t.loading : t.b_upload}
                <input type="file" accept="image/*" hidden onChange={(e) => onUpload(e.target.files?.[0], "cover")} />
              </label>
            </div>
            <span className="label !mt-4">{t.b_gallery}</span>
            <div className="flex flex-wrap items-center gap-2">
              {content.images.map((src, i) => (
                <div key={src + i} className="group relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={assetUrl(src)} alt="" className="h-16 w-16 rounded-lg object-cover" />
                  <button
                    aria-label="remove"
                    onClick={() => set("images", content.images.filter((_, j) => j !== i))}
                    className="absolute -right-1.5 -top-1.5 hidden rounded-full bg-brand p-0.5 text-white group-hover:block"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              <label className="grid h-16 w-16 cursor-pointer place-items-center rounded-lg border-2 border-dashed border-line text-muted hover:border-brand hover:text-brand">
                <Plus className="h-5 w-5" />
                <input type="file" accept="image/*" hidden onChange={(e) => onUpload(e.target.files?.[0], "gallery")} />
              </label>
            </div>
          </Section>

          <Section title={t.b_section_family}>
            {(["host_a", "host_b"] as const).map((k) => (
              <div key={k} className="space-y-2 rounded-xl bg-page p-3">
                <p className="text-sm font-semibold text-brand">{k === "host_a" ? t.c_family_a : t.c_family_b}</p>
                <div className="grid grid-cols-2 gap-2">
                  <input className="input" placeholder={t.b_name} value={content[k].name} onChange={(e) => setPerson(k, "name", e.target.value)} />
                  <input className="input" placeholder={t.b_role} value={content[k].role} onChange={(e) => setPerson(k, "role", e.target.value)} />
                  <input className="input" placeholder={t.b_father} value={content[k].father} onChange={(e) => setPerson(k, "father", e.target.value)} />
                  <input className="input" placeholder={t.b_mother} value={content[k].mother} onChange={(e) => setPerson(k, "mother", e.target.value)} />
                </div>
                <input className="input" placeholder={t.b_address} value={content[k].address} onChange={(e) => setPerson(k, "address", e.target.value)} />
              </div>
            ))}
          </Section>

          <Section title={t.b_section_time}>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t.b_ceremony_time}>
                <input
                  className="input"
                  type="datetime-local"
                  value={toInputValue(content.ceremony_datetime)}
                  onChange={(e) => set("ceremony_datetime", fromInputValue(e.target.value))}
                />
              </Field>
              <Field label={t.b_ceremony_place}>
                <input className="input" {...bind("ceremony_place")} />
              </Field>
            </div>
            <Field label={`${t.b_datetime} (${t.c_party.toLowerCase()})`}>
              <input
                className="input"
                type="datetime-local"
                value={toInputValue(content.event_datetime)}
                onChange={(e) => set("event_datetime", fromInputValue(e.target.value))}
              />
            </Field>
            <Field label={t.b_lunar}>
              <input className="input" placeholder="(Tức ngày 15 tháng Chạp năm Bính Ngọ)" {...bind("lunar_date")} />
            </Field>
            <Field label={t.b_venue}>
              <input className="input" {...bind("venue")} />
            </Field>
            <Field label={t.b_address}>
              <input className="input" {...bind("address")} />
            </Field>
            <Field label={t.b_maps}>
              <input
                className="input"
                placeholder="https://maps.google.com/..."
                value={content.maps_url ?? ""}
                onChange={(e) => set("maps_url", e.target.value || null)}
              />
            </Field>
          </Section>

          <Section title={t.b_section_extra}>
            <span className="label">{t.c_schedule}</span>
            {content.schedule.map((s, i) => (
              <div key={i} className="flex gap-2">
                <input
                  className="input !w-24"
                  type="time"
                  value={s.time}
                  onChange={(e) => set("schedule", content.schedule.map((x, j) => (j === i ? { ...x, time: e.target.value } : x)))}
                />
                <input
                  className="input"
                  value={s.label}
                  onChange={(e) => set("schedule", content.schedule.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))}
                />
                <button aria-label="remove" className="text-muted hover:text-red-500" onClick={() => set("schedule", content.schedule.filter((_, j) => j !== i))}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            {content.schedule.length < 10 && (
              <button className="btn-ghost !py-1.5 text-xs" onClick={() => set("schedule", [...content.schedule, { time: "", label: "" }])}>
                <Plus className="h-3.5 w-3.5" /> {t.b_add_row}
              </button>
            )}
            <Field label={t.c_dress}>
              <input className="input" {...bind("dress_code")} />
            </Field>
            <Field label={t.b_closing}>
              <input className="input" {...bind("closing")} />
            </Field>
          </Section>

          <Section title={t.b_section_gift}>
            {content.gifts.map((g, i) => {
              const upd = (f: keyof GiftAccount, v: string) =>
                set("gifts", content.gifts.map((x, j) => (j === i ? { ...x, [f]: v } : x)));
              return (
                <div key={i} className="space-y-2 rounded-xl bg-page p-3">
                  <div className="flex items-center gap-2">
                    <input className="input" placeholder={t.b_owner} value={g.owner_label} onChange={(e) => upd("owner_label", e.target.value)} />
                    <button aria-label="remove" className="text-muted hover:text-red-500" onClick={() => set("gifts", content.gifts.filter((_, j) => j !== i))}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input className="input" placeholder={t.b_bank_name} value={g.bank_name} onChange={(e) => upd("bank_name", e.target.value)} />
                    <input className="input" inputMode="numeric" placeholder={t.b_bank_bin} value={g.bank_bin} onChange={(e) => upd("bank_bin", e.target.value.replace(/\D/g, ""))} />
                    <input className="input" inputMode="numeric" placeholder={t.b_account_no} value={g.account_no} onChange={(e) => upd("account_no", e.target.value.replace(/\D/g, ""))} />
                    <input className="input" placeholder={t.b_account_name} value={g.account_name} onChange={(e) => upd("account_name", e.target.value.toUpperCase())} />
                  </div>
                </div>
              );
            })}
            {content.gifts.length < 2 && (
              <button className="btn-ghost !py-1.5 text-xs" onClick={() => set("gifts", [...content.gifts, EMPTY_GIFT])}>
                <Plus className="h-3.5 w-3.5" /> {t.b_add_row}
              </button>
            )}
          </Section>

          {/* ---------- Save bar ---------- */}
          <div className="sticky bottom-3 z-10 space-y-3 rounded-2xl border border-line bg-surface/95 p-4 shadow-card backdrop-blur">
            {saved && (
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="accent-brand" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
                {t.b_public}
              </label>
            )}
            {error && <p className="text-sm text-red-500">{error}</p>}
            <button className="btn w-full !py-3" onClick={save} disabled={busy}>
              {busy ? t.loading : t.b_save}
            </button>
            {saved && (
              <div className="space-y-2 text-sm">
                <p className="flex items-center gap-1 text-green-600">
                  <Check className="h-4 w-4" /> {t.b_saved}
                </p>
                <div className="flex items-center gap-2 rounded-xl bg-page p-2">
                  <code className="flex-1 truncate text-xs">{link}</code>
                  <button
                    className="btn-ghost !px-3 !py-1.5 text-xs"
                    onClick={() => {
                      navigator.clipboard.writeText(link);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1500);
                    }}
                  >
                    <Copy className="h-3.5 w-3.5" /> {copied ? t.b_copied : t.b_copy}
                  </button>
                </div>
                <div className="flex gap-2">
                  <Link href={`/c/${saved.slug}`} target="_blank" className="btn-ghost flex-1">
                    <ExternalLink className="h-4 w-4" /> {t.view}
                  </Link>
                  {saved.status !== "active" && (
                    <Link href={`/${locale}/pay/${saved.id}`} className="btn flex-1">
                      {t.pay}
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ---------- Live preview ---------- */}
        <div className="lg:sticky lg:top-20 lg:h-[calc(100vh-6rem)]">
          <div className="mb-4 flex justify-center">
            <div className="inline-flex rounded-full border border-line bg-surface p-1">
              {(["mobile", "desktop"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm ${view === v ? "bg-brand text-white" : "text-muted"}`}
                >
                  {v === "mobile" ? <Smartphone className="h-4 w-4" /> : <Monitor className="h-4 w-4" />}
                  {v === "mobile" ? t.b_mobile : t.b_desktop}
                </button>
              ))}
            </div>
          </div>
          {view === "mobile" ? (
            <PhoneMockup height={680}>{preview}</PhoneMockup>
          ) : (
            <div className="mx-auto h-[680px] max-w-3xl overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
              <div className="flex items-center gap-1.5 border-b border-line px-4 py-2.5">
                <span className="h-3 w-3 rounded-full bg-red-400" />
                <span className="h-3 w-3 rounded-full bg-yellow-400" />
                <span className="h-3 w-3 rounded-full bg-green-400" />
                <span className="ml-3 truncate text-xs text-muted">{link || `${SITE_URL}/c/...`}</span>
              </div>
              <div className="no-scrollbar h-[calc(100%-41px)] overflow-y-auto" style={{ background: template?.config.palette?.primary ?? "#eee" }}>
                <div className="mx-auto max-w-md shadow-2xl">{preview}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
