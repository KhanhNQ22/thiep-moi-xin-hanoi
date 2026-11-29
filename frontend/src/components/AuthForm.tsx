"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/i18n";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const { locale, t } = useI18n();
  const { login, register } = useAuth();
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const u = mode === "login" ? await login(email, password) : await register(email, password, name);
      router.push(next || (u.role === "admin" ? "/admin" : `/${locale}/dashboard`));
    } catch (err) {
      setError(err instanceof Error ? err.message : t.err_generic);
    } finally {
      setBusy(false);
    }
  }

  const other = mode === "login" ? "register" : "login";
  return (
    <div className="px-4 py-16">
    <form onSubmit={submit} className="panel mx-auto max-w-sm space-y-4 p-8 shadow-card">
      <h1 className="text-center text-2xl font-bold">{mode === "login" ? t.login_title : t.register_title}</h1>
      {mode === "register" && (
        <input className="input" placeholder={t.full_name} value={name} onChange={(e) => setName(e.target.value)} />
      )}
      <input
        className="input"
        type="email"
        required
        placeholder={t.email}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        className="input"
        type="password"
        required
        minLength={mode === "register" ? 8 : 1}
        placeholder={t.password}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error && <p className="text-sm text-red-500">{error}</p>}
      <button className="btn w-full" disabled={busy}>
        {busy ? t.loading : t.submit}
      </button>
      <p className="text-center text-sm">
        <Link href={`/${locale}/${other}`} className="text-brand">
          {other === "login" ? t.nav_login : t.nav_register}
        </Link>
      </p>
    </form>
    </div>
  );
}
