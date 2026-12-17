"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeftRight,
  ArrowUpRight,
  Check,
  HeartHandshake,
  MapPin,
  Send,
  ShieldAlert,
  SkipForward,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { usePlatform } from "@/components/providers/platform-provider";
import { MemberCoverImage } from "@/components/ui/avatar";
import { TierBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { AnimatedStage, PageTransition } from "@/components/ui/motion";
import { getRecommendationsForMember } from "@/lib/matching/engine";
import type { Member } from "@/types/domain";

function PortraitPairCard({
  member,
  roleLabel,
  highlight = false,
}: {
  member: Member;
  roleLabel: string;
  highlight?: boolean;
}) {
  return (
    <div className="group relative h-72 sm:h-80 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
      <MemberCoverImage
        name={member.fullName}
        photos={member.photos}
        className="transition-transform duration-300 group-hover:scale-[1.02]"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-slate-950/25" />

      {/* Top Overlay Badges */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
        <span
          className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
            highlight
              ? "bg-slate-900 text-white"
              : "bg-white/95 text-slate-800"
          }`}
        >
          {roleLabel}
        </span>
        <TierBadge tier={member.tier} />
      </div>

      {/* Bottom Overlay Details */}
      <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2 text-white">
        <div className="min-w-0">
          <p className="truncate text-base font-semibold tracking-tight">
            {member.fullName}{" "}
            <span className="font-normal text-white/80">&middot; {member.age}</span>
          </p>
          <p className="truncate text-xs text-white/85">{member.occupation}</p>
          <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-white/75">
            <MapPin className="h-3 w-3 shrink-0" />
            {member.city}
          </p>
        </div>

        <Link
          href={`/members?memberId=${member.id}`}
          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/25 bg-white/15 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm hover:bg-white/25 transition-colors"
        >
          Profile
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}

function RecommendationsWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    members,
    rules,
    exclusions,
    initiateIntroduction,
    excludePair,
  } = usePlatform();

  const initialMemberId =
    searchParams.get("memberId") ??
    members.find((m) => m.status === "available")?.id ??
    members[0]?.id ??
    "";

  const [selectedMemberId, setSelectedMemberId] = useState(initialMemberId);
  const [confirmSend, setConfirmSend] = useState(false);

  const selectedMember =
    members.find((m) => m.id === selectedMemberId) ?? members[0];

  const eligibleRecommendations = selectedMember
    ? getRecommendationsForMember(
        selectedMember,
        members,
        rules,
        exclusions,
        false,
      ).filter((rec) => rec.eligible)
    : [];

  const topMatch = eligibleRecommendations[0] ?? null;

  return (
    <PageTransition className="space-y-4">
      <PageHeader
        eyebrow="Matchmaking"
        title="Top Recommendation"
        description="Highest-scoring eligible pairing for the selected member."
      />

      {members.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No members available"
          description="Add members in the directory to evaluate compatibility."
          action={
            <Link href="/members/new">
              <Button size="sm">
                <UserPlus className="h-4 w-4" />
                Add Member
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="max-w-4xl space-y-3.5">
          {/* Compact Selector Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-2.5">
            <div className="flex items-center gap-2.5">
              <label
                htmlFor="member-select"
                className="text-xs font-medium text-slate-500"
              >
                Member
              </label>
              <select
                id="member-select"
                value={selectedMember?.id ?? ""}
                onChange={(e) => {
                  setSelectedMemberId(e.target.value);
                  setConfirmSend(false);
                }}
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-900"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.fullName} ({m.age}, {m.city})
                  </option>
                ))}
              </select>
            </div>
            <span className="text-xs text-slate-500 tabular-nums">
              {eligibleRecommendations.length} eligible remaining
            </span>
          </div>

          {!selectedMember || !topMatch ? (
            <EmptyState
              icon={Sparkles}
              title="No eligible top match"
              description="No candidates currently satisfy all hard filters and exclusion checks."
            />
          ) : (
            <AnimatedStage
              stageKey={`${selectedMember.id}-${topMatch.candidate.id}`}
              className="space-y-3.5"
            >
              {/* Primary Portrait Pair */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_1fr] md:items-center">
                <PortraitPairCard
                  member={selectedMember}
                  roleLabel="Selected Member"
                />

                <div className="flex md:flex-col items-center justify-center gap-1.5 px-1 py-1">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-xs">
                    <ArrowLeftRight className="h-4 w-4" />
                  </div>
                  <div className="rounded-md bg-slate-900 px-2.5 py-1 text-center text-white">
                    <p className="text-sm font-semibold tabular-nums leading-none">
                      {topMatch.compatibilityScore}%
                    </p>
                  </div>
                </div>

                <PortraitPairCard
                  member={topMatch.candidate}
                  roleLabel="Top Match"
                  highlight
                />
              </div>

              {/* Compact Rationale & Actions */}
              <Card className="px-4 py-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                    {topMatch.reasons.slice(0, 3).map((reason) => (
                      <span
                        key={reason}
                        className="inline-flex items-center gap-1.5 text-slate-700"
                      >
                        <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        {reason}
                      </span>
                    ))}
                    {topMatch.incompatibilities.slice(0, 1).map((gap) => (
                      <span
                        key={gap}
                        className="inline-flex items-center gap-1.5 text-amber-700"
                      >
                        <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                        {gap}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setConfirmSend(false);
                        excludePair(
                          selectedMember.id,
                          topMatch.candidate.id,
                          "skipped",
                        );
                      }}
                    >
                      <SkipForward className="h-3.5 w-3.5" />
                      Skip
                    </Button>

                    {confirmSend ? (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setConfirmSend(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => {
                            const created = initiateIntroduction(
                              selectedMember.id,
                              topMatch.candidate.id,
                              topMatch.compatibilityScore,
                              topMatch.reasons.slice(0, 2).join("; "),
                            );
                            setConfirmSend(false);
                            router.push(`/introductions?focus=${created.id}`);
                          }}
                        >
                          <Send className="h-3.5 w-3.5" />
                          Confirm &amp; Send
                        </Button>
                      </>
                    ) : (
                      <Button size="sm" onClick={() => setConfirmSend(true)}>
                        <HeartHandshake className="h-3.5 w-3.5" />
                        Send Intro
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            </AnimatedStage>
          )}
        </div>
      )}
    </PageTransition>
  );
}

export default function RecommendationsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">
          Loading recommendation...
        </div>
      }
    >
      <RecommendationsWorkspace />
    </Suspense>
  );
}
