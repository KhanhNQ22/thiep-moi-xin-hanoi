/** Decorative SVG ornaments drawn in code (no copyrighted artwork). Colors come from the card palette. */

function Flower({ x, y, r, color, center }: { x: number; y: number; r: number; color: string; center: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx={0} cy={-r * 0.9} rx={r * 0.6} ry={r} fill={color} opacity={0.85} transform={`rotate(${a})`} />
      ))}
      <circle r={r * 0.45} fill={center} />
    </g>
  );
}

function Leaf({ x, y, rot, color }: { x: number; y: number; rot: number; color: string }) {
  return <ellipse cx={x} cy={y} rx={4} ry={11} fill={color} opacity={0.55} transform={`rotate(${rot} ${x} ${y})`} />;
}

/** Floral branch for a corner. Mirror it with CSS (scale-x-[-1]) for the other side. */
export function FloralCorner({ color, className = "" }: { color: string; className?: string }) {
  return (
    <svg viewBox="0 0 140 140" className={className} aria-hidden>
      <path d="M2 2 C 40 20, 70 50, 120 130" stroke={color} strokeWidth={1.4} fill="none" opacity={0.6} />
      <path d="M30 18 C 40 40, 30 60, 18 80" stroke={color} strokeWidth={1} fill="none" opacity={0.5} />
      <Leaf x={48} y={30} rot={-40} color={color} />
      <Leaf x={70} y={58} rot={30} color={color} />
      <Leaf x={88} y={86} rot={-25} color={color} />
      <Leaf x={26} y={62} rot={20} color={color} />
      <Flower x={22} y={22} r={11} color={color} center="#f6d58e" />
      <Flower x={60} y={44} r={8} color={color} center="#f6d58e" />
      <Flower x={100} y={104} r={9} color={color} center="#f6d58e" />
      <circle cx={84} cy={70} r={3} fill={color} opacity={0.7} />
      <circle cx={40} cy={74} r={2.5} fill={color} opacity={0.7} />
    </svg>
  );
}

export function Divider({ color }: { color: string }) {
  return (
    <div className="my-4 flex items-center justify-center gap-3" aria-hidden>
      <span className="h-px w-12" style={{ background: color, opacity: 0.5 }} />
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill={color}>
        <path d="M10 17s-6-3.8-6-8.2C4 6.4 5.7 5 7.5 5c1.1 0 2 .6 2.5 1.4C10.5 5.6 11.4 5 12.5 5 14.3 5 16 6.4 16 8.8 16 13.2 10 17 10 17z" />
      </svg>
      <span className="h-px w-12" style={{ background: color, opacity: 0.5 }} />
    </div>
  );
}

/** Art-deco double frame with stepped corners, overlaid on the whole card (luxury layout). */
export function DecoFrame({ color }: { color: string }) {
  const corner = (cls: string) => (
    <svg viewBox="0 0 60 60" className={`absolute h-14 w-14 ${cls}`} fill="none" stroke={color} strokeWidth={1.2} aria-hidden>
      <path d="M2 40 V2 H40" />
      <path d="M8 34 V8 H34" />
      <path d="M14 22 V14 H22" />
      <circle cx={14} cy={14} r={2.5} fill={color} />
    </svg>
  );
  return (
    <div className="pointer-events-none absolute inset-3 z-10" aria-hidden>
      <div className="absolute inset-0" style={{ border: `1px solid ${color}`, opacity: 0.55 }} />
      <div className="absolute inset-1.5" style={{ border: `1px solid ${color}`, opacity: 0.3 }} />
      {corner("-left-1 -top-1")}
      {corner("-right-1 -top-1 -scale-x-100")}
      {corner("-bottom-1 -left-1 -scale-y-100")}
      {corner("-bottom-1 -right-1 -scale-100")}
    </div>
  );
}

export function Confetti({ colors }: { colors: string[] }) {
  const dots = Array.from({ length: 28 }, (_, i) => i);
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      {dots.map((i) => (
        <rect
          key={i}
          x={`${(i * 37) % 100}%`}
          y={`${(i * 53) % 100}%`}
          width={6}
          height={10}
          rx={2}
          fill={colors[i % colors.length]}
          opacity={0.55}
          transform={`rotate(${(i * 47) % 180})`}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        />
      ))}
    </svg>
  );
}
