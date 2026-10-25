import { cn } from "@/lib/utils";

export function SectionLabel({
  index,
  children,
  className,
}: {
  index: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span className="text-[9px] font-medium tabular-nums tracking-[0.18em] text-[var(--timber)]">
        {index}
      </span>
      <span className="h-px w-7 bg-[var(--line-strong)]" />
      <span className="text-[9px] font-medium uppercase tracking-[0.2em] text-[var(--text-muted)]">
        {children}
      </span>
    </div>
  );
}
