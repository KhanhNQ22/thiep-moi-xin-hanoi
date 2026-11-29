"use client";

import { Eye, EyeOff, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useI18n } from "@/i18n";
import type { GuestbookEntry } from "@/types";

export default function GuestbookManager({ cardId }: { cardId: number }) {
  const { t } = useI18n();
  const [items, setItems] = useState<GuestbookEntry[]>([]);
  const load = useCallback(
    () => api<GuestbookEntry[]>(`/cards/${cardId}/guestbook`).then(setItems),
    [cardId],
  );
  useEffect(() => {
    load();
  }, [load]);

  return (
    <ul className="mt-4 divide-y divide-line text-sm">
      {items.length === 0 && <li className="py-2 text-muted">—</li>}
      {items.map((e) => (
        <li key={e.id} className={`flex items-start justify-between gap-3 py-2 ${e.is_hidden ? "opacity-50" : ""}`}>
          <div>
            <strong>{e.guest_name}</strong>{" "}
            <span className="text-xs text-muted">({t[`rsvp_${e.rsvp}` as const]})</span>
            <p>{e.message}</p>
          </div>
          <div className="flex shrink-0 gap-1">
            <button
              aria-label="toggle"
              className="rounded p-1.5 hover:bg-page"
              onClick={async () => {
                await api(`/cards/${cardId}/guestbook/${e.id}`, {
                  method: "PATCH",
                  body: { is_hidden: !e.is_hidden },
                });
                load();
              }}
            >
              {e.is_hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
            <button
              aria-label="delete"
              className="rounded p-1.5 text-red-500 hover:bg-page"
              onClick={async () => {
                await api(`/cards/${cardId}/guestbook/${e.id}`, { method: "DELETE" });
                load();
              }}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
