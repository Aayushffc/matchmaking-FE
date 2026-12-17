import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  sublabel,
  icon: Icon,
  tone = "default",
  active = false,
  onClick,
}: {
  label: string;
  value: number | string;
  sublabel?: string;
  icon: LucideIcon;
  tone?: "default" | "emerald" | "amber" | "blue" | "rose";
  active?: boolean;
  onClick?: () => void;
}) {
  const dotColor =
    tone === "emerald"
      ? "text-emerald-600"
      : tone === "amber"
        ? "text-amber-600"
        : tone === "blue"
          ? "text-blue-600"
          : tone === "rose"
            ? "text-rose-600"
            : "text-slate-500";

  const Wrapper = onClick ? "button" : "div";

  return (
    <Wrapper
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "w-full text-left rounded-lg border bg-white p-4 transition-colors",
        onClick ? "cursor-pointer hover:border-slate-300 hover:bg-slate-50/60" : "",
        active ? "border-slate-900 ring-1 ring-slate-900/10" : "border-slate-200",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        <Icon className={cn("h-4 w-4", dotColor)} />
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
        {value}
      </p>
      {sublabel ? (
        <p className="mt-1 text-xs text-slate-500">{sublabel}</p>
      ) : null}
    </Wrapper>
  );
}
