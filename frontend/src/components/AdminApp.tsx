"use client";

import { useCallback, useEffect, useState } from "react";
import { api, formatVnd } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { AdminStats, Card, GuestbookEntry, Payment, Template } from "@/types";

type Tab = "stats" | "templates" | "cards" | "guestbook" | "payments";
const TABS: Tab[] = ["stats", "templates", "cards", "guestbook", "payments"];

function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  return (
    <form
      className="mx-auto mt-24 max-w-sm space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        try {
          await login(email, password);
        } catch (err) {
          setError(err instanceof Error ? err.message : "Error");
        }
      }}
    >
      <h1 className="text-2xl font-bold">Admin login</h1>
      <input className="input" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className="input" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
      {error && <p className="text-sm text-red-500">{error}</p>}
      <button className="btn w-full">Log in</button>
    </form>
  );
}

function Stats() {
  const [s, setS] = useState<AdminStats | null>(null);
  useEffect(() => {
    api<AdminStats>("/admin/stats").then(setS);
  }, []);
  if (!s) return <p>Loading...</p>;
  const items: [string, string | number][] = [
    ["Cards", s.total_cards],
    ["Users", s.total_users],
    ["Guestbook entries", s.total_entries],
    ["Active templates", s.active_templates],
    ["RSVP attending rate", `${Math.round(s.attending_rate * 100)}%`],
    ["Attending / Busy / Maybe", `${s.rsvp_attending} / ${s.rsvp_busy} / ${s.rsvp_maybe}`],
    ["Payments awaiting review", s.pending_payments],
    ["Revenue", formatVnd(s.revenue_vnd)],
  ];
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {items.map(([k, v]) => (
        <div key={k} className="panel p-5">
          <p className="text-xs text-muted">{k}</p>
          <p className="mt-1 text-2xl font-bold">{v}</p>
        </div>
      ))}
    </div>
  );
}

const emptyTpl = {
  name: "",
  category: "wedding",
  layout: "classic",
  badge: "",
  style_tags: "",
  highlights: "",
  description: "",
  preview_image: "",
  primary: "#7f1d1d",
  is_active: true,
};

function Templates() {
  const [items, setItems] = useState<Template[]>([]);
  const [form, setForm] = useState(emptyTpl);
  const [editId, setEditId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(() => api<Template[]>("/admin/templates").then(setItems), []);
  useEffect(() => {
    load();
  }, [load]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const body = {
      name: form.name,
      category: form.category,
      layout: form.layout,
      badge: form.badge || null,
      style_tags: form.style_tags.split(",").map((s) => s.trim()).filter(Boolean),
      highlights: form.highlights.split("\n").map((s) => s.trim()).filter(Boolean),
      description: form.description,
      preview_image: form.preview_image,
      config: { palette: { primary: form.primary } },
      is_active: form.is_active,
    };
    try {
      if (editId) await api(`/admin/templates/${editId}`, { method: "PATCH", body });
      else await api("/admin/templates", { method: "POST", body });
      setForm(emptyTpl);
      setEditId(null);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    }
  }

  const f = (k: keyof typeof emptyTpl) => ({
    value: String(form[k]),
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm({ ...form, [k]: e.target.value }),
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <form onSubmit={save} className="space-y-2 text-sm">
        <h2 className="font-semibold">{editId ? "Edit template" : "New template"}</h2>
        <input className="input" required placeholder="Name" {...f("name")} />
        <select className="input" {...f("category")}>
          {["wedding", "birthday", "event", "anniversary", "invitation"].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select className="input" {...f("layout")}>
          {["classic", "minimal", "traditional", "floral", "party", "modern", "luxury", "polaroid"].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select className="input" {...f("badge")}>
          <option value="">No badge</option>
          <option value="hot">hot</option>
          <option value="new">new</option>
        </select>
        <input className="input" placeholder="Tags (comma separated)" {...f("style_tags")} />
        <textarea className="input" rows={3} placeholder="Highlights (one per line)" {...f("highlights")} />
        <textarea className="input" rows={3} placeholder="Description" {...f("description")} />
        <input className="input" placeholder="Preview image URL" {...f("preview_image")} />
        <label className="flex items-center gap-2">
          Primary color <input type="color" {...f("primary")} />
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
          Active
        </label>
        {error && <p className="text-red-500">{error}</p>}
        <div className="flex gap-2">
          <button className="btn">{editId ? "Update" : "Create"}</button>
          {editId && (
            <button type="button" className="btn-ghost" onClick={() => { setEditId(null); setForm(emptyTpl); }}>
              Cancel
            </button>
          )}
        </div>
      </form>
      <table className="w-full text-left text-sm">
        <thead className="text-xs text-muted">
          <tr><th>Name</th><th>Category</th><th>Status</th><th /></tr>
        </thead>
        <tbody>
          {items.map((t) => (
            <tr key={t.id} className="border-t border-line">
              <td className="py-2">{t.name}</td>
              <td>{t.category}</td>
              <td>{t.is_active ? "Active" : "Hidden"}</td>
              <td className="space-x-2 text-right">
                <button
                  className="text-brand"
                  onClick={() => {
                    setEditId(t.id);
                    setForm({
                      name: t.name,
                      category: t.category,
                      layout: t.layout,
                      badge: t.badge ?? "",
                      style_tags: t.style_tags.join(", "),
                      highlights: t.highlights.join("\n"),
                      description: t.description,
                      preview_image: t.preview_image,
                      primary: t.config.palette?.primary ?? "#7f1d1d",
                      is_active: t.is_active,
                    });
                  }}
                >
                  Edit
                </button>
                <button
                  onClick={async () => {
                    await api(`/admin/templates/${t.id}`, { method: "PATCH", body: { is_active: !t.is_active } });
                    load();
                  }}
                >
                  {t.is_active ? "Hide" : "Show"}
                </button>
                <button
                  className="text-red-500"
                  onClick={async () => {
                    try {
                      await api(`/admin/templates/${t.id}`, { method: "DELETE" });
                      load();
                    } catch (err) {
                      alert(err instanceof Error ? err.message : "Error");
                    }
                  }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Cards() {
  const [items, setItems] = useState<Card[]>([]);
  const [q, setQ] = useState("");
  const load = useCallback(
    () => api<Card[]>(`/admin/cards${q ? `?q=${encodeURIComponent(q)}` : ""}`).then(setItems),
    [q],
  );
  useEffect(() => {
    load();
  }, [load]);
  return (
    <div className="space-y-3">
      <input className="input max-w-sm" placeholder="Search title or slug" value={q} onChange={(e) => setQ(e.target.value)} />
      <table className="w-full text-left text-sm">
        <thead className="text-xs text-muted">
          <tr><th>Title</th><th>Slug</th><th>Status</th><th>Public</th><th>Views</th><th /></tr>
        </thead>
        <tbody>
          {items.map((c) => (
            <tr key={c.id} className="border-t border-line">
              <td className="py-2">{c.title}</td>
              <td><a className="text-brand" href={`/c/${c.slug}`} target="_blank">/c/{c.slug}</a></td>
              <td>{c.status}</td>
              <td>{c.is_public ? "Yes" : "Hidden"}</td>
              <td>{c.view_count}</td>
              <td className="space-x-2 text-right">
                <button
                  onClick={async () => {
                    await api(`/admin/cards/${c.id}/visibility?is_public=${!c.is_public}`, { method: "PATCH" });
                    load();
                  }}
                >
                  {c.is_public ? "Hide" : "Show"}
                </button>
                <button
                  className="text-red-500"
                  onClick={async () => {
                    if (!confirm("Delete this card permanently?")) return;
                    await api(`/admin/cards/${c.id}`, { method: "DELETE" });
                    load();
                  }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Guestbook() {
  const [items, setItems] = useState<GuestbookEntry[]>([]);
  const [cardId, setCardId] = useState("");
  const load = useCallback(
    () => api<GuestbookEntry[]>(`/admin/guestbook${cardId ? `?card_id=${cardId}` : ""}`).then(setItems),
    [cardId],
  );
  useEffect(() => {
    load();
  }, [load]);
  return (
    <div className="space-y-3">
      <input className="input max-w-xs" placeholder="Filter by card id" value={cardId} onChange={(e) => setCardId(e.target.value.replace(/\D/g, ""))} />
      <ul className="divide-y divide-line text-sm">
        {items.map((e) => (
          <li key={e.id} className={`flex justify-between gap-3 py-2 ${e.is_hidden ? "opacity-50" : ""}`}>
            <div>
              <strong>{e.guest_name}</strong> <span className="text-xs text-muted">({e.rsvp})</span>
              <p>{e.message}</p>
            </div>
            <div className="space-x-2">
              <button
                onClick={async () => {
                  await api(`/admin/guestbook/${e.id}`, { method: "PATCH", body: { is_hidden: !e.is_hidden } });
                  load();
                }}
              >
                {e.is_hidden ? "Approve" : "Hide"}
              </button>
              <button
                className="text-red-500"
                onClick={async () => {
                  await api(`/admin/guestbook/${e.id}`, { method: "DELETE" });
                  load();
                }}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Payments() {
  const [items, setItems] = useState<Payment[]>([]);
  const load = useCallback(() => api<Payment[]>("/admin/payments").then(setItems), []);
  useEffect(() => {
    load();
  }, [load]);
  const act = async (id: number, action: "confirm" | "reject") => {
    await api(`/admin/payments/${id}/${action}`, { method: "POST" });
    load();
  };
  return (
    <table className="w-full text-left text-sm">
      <thead className="text-xs text-muted">
        <tr><th>Code</th><th>Card</th><th>Amount</th><th>Status</th><th /></tr>
      </thead>
      <tbody>
        {items.map((p) => (
          <tr key={p.id} className="border-t border-line">
            <td className="py-2 font-mono">{p.transfer_code}</td>
            <td>#{p.card_id}</td>
            <td>{formatVnd(p.amount)}</td>
            <td>{p.status}</td>
            <td className="space-x-2 text-right">
              {p.status !== "confirmed" && (
                <>
                  <button className="text-green-600" onClick={() => act(p.id, "confirm")}>Confirm</button>
                  <button className="text-red-500" onClick={() => act(p.id, "reject")}>Reject</button>
                </>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function AdminApp() {
  const { user, loading, logout } = useAuth();
  const [tab, setTab] = useState<Tab>("stats");
  if (loading) return <p className="p-6">Loading...</p>;
  if (!user) return <Login />;
  if (user.role !== "admin")
    return (
      <div className="p-6">
        <p className="text-red-500">403 – Admin only.</p>
        <button className="btn-ghost mt-3" onClick={logout}>Log out</button>
      </div>
    );
  return (
    <div className="min-h-screen bg-page"><div className="mx-auto max-w-6xl p-4">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Admin dashboard</h1>
        <button className="btn-ghost" onClick={logout}>Log out</button>
      </div>
      <div className="mb-6 flex gap-2">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-full px-4 py-1.5 text-sm capitalize ${tab === t ? "bg-brand text-white" : "border border-line"}`}>
            {t}
          </button>
        ))}
      </div>
      {tab === "stats" && <Stats />}
      {tab === "templates" && <Templates />}
      {tab === "cards" && <Cards />}
      {tab === "guestbook" && <Guestbook />}
      {tab === "payments" && <Payments />}
    </div>
    </div>
  );
}
