import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type {
  IntroductionStatus,
  MatchmakingTier,
  MemberStatus,
} from "@/types/domain";

type BadgeTone =
  | "neutral"
  | "emerald"
  | "amber"
  | "rose"
  | "blue"
  | "violet";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  rose: "bg-rose-50 text-rose-700 border-rose-200",
  blue: "bg-blue-50 text-blue-700 border-blue-200",
  violet: "bg-violet-50 text-violet-700 border-violet-200",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const MEMBER_STATUS_MAP: Record<
  MemberStatus,
  { label: string; tone: BadgeTone }
> = {
  available: { label: "Available", tone: "emerald" },
  active: { label: "Active", tone: "blue" },
  paused: { label: "Paused", tone: "amber" },
  matched: { label: "Matched", tone: "violet" },
  inactive: { label: "Inactive", tone: "neutral" },
};

export function MemberStatusBadge({ status }: { status: MemberStatus }) {
  const cfg = MEMBER_STATUS_MAP[status];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

const TIER_MAP: Record<MatchmakingTier, { label: string; tone: BadgeTone }> = {
  bespoke: { label: "Bespoke", tone: "violet" },
  premier: { label: "Premier", tone: "blue" },
  signature: { label: "Signature", tone: "neutral" },
  essential: { label: "Essential", tone: "neutral" },
};

export function TierBadge({ tier }: { tier: MatchmakingTier }) {
  const cfg = TIER_MAP[tier];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

const INTRO_STATUS_MAP: Record<
  IntroductionStatus,
  { label: string; tone: BadgeTone }
> = {
  pending: { label: "Pending", tone: "neutral" },
  awaiting_first_response: { label: "Awaiting 1st Response", tone: "amber" },
  awaiting_second_response: { label: "Awaiting 2nd Response", tone: "blue" },
  mutually_accepted: { label: "Mutually Accepted", tone: "emerald" },
  declined: { label: "Declined", tone: "rose" },
  expired: { label: "Expired", tone: "neutral" },
  cancelled: { label: "Cancelled", tone: "neutral" },
};

export function IntroductionStatusBadge({
  status,
}: {
  status: IntroductionStatus;
}) {
  const cfg = INTRO_STATUS_MAP[status];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}
