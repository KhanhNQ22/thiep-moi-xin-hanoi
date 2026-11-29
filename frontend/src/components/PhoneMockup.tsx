export default function PhoneMockup({
  children,
  className = "",
  height = 600,
}: {
  children: React.ReactNode;
  className?: string;
  height?: number;
}) {
  return (
    <div
      className={`relative mx-auto w-[300px] shrink-0 rounded-[2.8rem] border-[10px] border-neutral-900 bg-neutral-900 shadow-2xl ${className}`}
      style={{ height }}
    >
      <div className="absolute left-1/2 top-2 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-neutral-900" />
      <div className="no-scrollbar h-full overflow-y-auto overflow-x-hidden rounded-[2.1rem] bg-white">{children}</div>
    </div>
  );
}
