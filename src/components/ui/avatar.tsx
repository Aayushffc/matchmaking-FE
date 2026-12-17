import { cn, getInitials } from "@/lib/utils";
import type { MemberPhoto } from "@/types/domain";

export function MemberAvatar({
  name,
  photos,
  size = "md",
  className,
}: {
  name: string;
  photos?: MemberPhoto[];
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const primaryPhoto = photos?.find((p) => p.isPrimary) ?? photos?.[0];

  const sizeClass =
    size === "sm"
      ? "h-8 w-8 text-[11px]"
      : size === "md"
        ? "h-10 w-10 text-xs"
        : size === "lg"
          ? "h-12 w-12 text-sm"
          : "h-16 w-16 text-base";

  if (primaryPhoto?.url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={primaryPhoto.url}
        alt={name}
        className={cn(
          "rounded-full object-cover border border-slate-200 shrink-0",
          sizeClass,
          className,
        )}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={cn(
        "rounded-full border border-slate-200 bg-slate-100 text-slate-700 font-medium flex items-center justify-center shrink-0 select-none",
        sizeClass,
        className,
      )}
    >
      {getInitials(name)}
    </div>
  );
}
