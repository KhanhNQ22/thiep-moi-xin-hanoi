"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import { api, formatVnd } from "@/lib/api";
import { useI18n } from "@/i18n";
import type { Card, PaymentInstructions } from "@/types";

function Pay() {
  const { id } = useParams<{ id: string }>();
  const { locale, t } = useI18n();
  const [info, setInfo] = useState<PaymentInstructions | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api<Card>(`/cards/${id}`)
      .then((c) => (c.status === "active" ? setStatus("confirmed") : api<PaymentInstructions>(`/cards/${id}/payments`, { method: "POST" }).then((i) => {
            setInfo(i);
            setStatus(i.payment.status);
          })))
      .catch((e) => setError(e.message));
  }, [id]);

  async function paid() {
    if (!info) return;
    try {
      const p = await api<{ status: string }>(`/payments/${info.payment.id}/submit`, { method: "POST" });
      setStatus(p.status);
    } catch (e) {
      setError(e instanceof Error ? e.message : t.err_generic);
    }
  }

  if (error) return <p className="py-16 text-center text-red-500">{error}</p>;
  if (status === "confirmed")
    return (
      <div className="py-16 text-center">
        <p className="text-lg text-green-600">{t.pay_done}</p>
        <Link href={`/${locale}/dashboard`} className="btn mt-4">
          {t.nav_dashboard}
        </Link>
      </div>
    );
  if (!info) return <p className="py-16 text-center">{t.loading}</p>;

  const rows: [string, string][] = [
    [t.pay_amount, formatVnd(info.payment.amount)],
    [t.pay_account, info.bank_account_no],
    [t.pay_holder, info.bank_account_name],
    [t.pay_content, info.transfer_content],
  ];
  return (
    <div className="mx-auto my-12 grid max-w-3xl gap-8 rounded-3xl border border-line bg-surface p-8 shadow-card md:grid-cols-2">
      <div className="text-center">
        <h1 className="mb-3 text-2xl font-bold">{t.pay_title}</h1>
        <p className="mb-3 text-sm text-muted">{t.pay_scan}</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={info.qr_url} alt="VietQR" className="mx-auto w-64 rounded-lg bg-white p-2" />
      </div>
      <div className="space-y-3 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 border-b border-line pb-2 ">
            <span className="text-muted">{k}</span>
            <strong>{v}</strong>
          </div>
        ))}
        <p className="text-xs text-muted">{t.pay_note}</p>
        {status === "submitted" ? (
          <p className="rounded-lg bg-amber-100 p-3 text-amber-800">{t.pay_waiting}</p>
        ) : (
          <button className="btn w-full" onClick={paid}>
            {t.pay_paid}
          </button>
        )}
      </div>
    </div>
  );
}

export default function PayPage() {
  return (
    <RequireAuth>
      <Pay />
    </RequireAuth>
  );
}
