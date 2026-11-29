import { Heart } from "lucide-react";

export default function Logo({ label }: { label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-pink-400 to-brand shadow-md shadow-brand/30">
        <Heart className="h-5 w-5 fill-white text-white" />
      </span>
      <span className="font-script text-2xl font-bold text-ink">{label}</span>
    </span>
  );
}
