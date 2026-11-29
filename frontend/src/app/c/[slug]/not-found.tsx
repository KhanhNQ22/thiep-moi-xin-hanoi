import Link from "next/link";
import { dictionaries } from "@/i18n/dictionaries";

export default function CardNotFound() {
  const t = dictionaries.vi;
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-3xl font-bold">404 · {t.not_found}</h1>
      <p className="text-muted">{t.not_found_d}</p>
      <Link href="/" className="btn mt-2">
        {t.go_home}
      </Link>
    </div>
  );
}
