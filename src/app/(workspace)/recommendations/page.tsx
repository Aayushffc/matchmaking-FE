"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeftRight,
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
import { Badge, TierBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { AnimatedStage, PageTransition } from "@/components/ui/motion";
import { getRecommendationsForMember } from "@/lib/matching/engine";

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
    <PageTransition className="space-y-5">
      <PageHeader
        eyebrow="Matchmaking"
        title="Top Pair Recommendation"
        description="Highest-scoring eligible pairing for the selected member based on configured rules and exclusion history."
      />

      {members.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No members available"
          description="Add members in the directory to evaluate compatibility and initiate introductions."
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
        <div className="space-y-5 max-w-5xl">
          <Card className="p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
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
                  className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-900"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.fullName} ({m.age}, {m.city})
                    </option>
                  ))}
                </select>
              </div>
              <span className="text-xs text-slate-500 tabular-nums">
                {eligibleRecommendations.length} eligible candidate
                {eligibleRecommendations.length === 1 ? "" : "s"} remaining
              </span>
            </div>
          </Card>

          {!selectedMember || !topMatch ? (
            <EmptyState
              icon={Sparkles}
              title="No eligible top match"
              description="No candidates currently satisfy all hard filters and exclusion checks for this member."
            />
          ) : (
            <AnimatedStage stageKey={`${selectedMember.id}-${topMatch.candidate.id}`}>
              <div className="space-y-4">
                {/* Side-by-Side Pair Cards */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-11 md:items-stretch">
                  {/* Member 1 Card */}
                  <Card className="overflow-hidden md:col-span-5 flex flex-col">
                    <div className="relative aspect-[4/4] w-full bg-slate-100 border-b border-slate-200">
                      <MemberCoverImage
                        name={selectedMember.fullName}
                        photos={selectedMember.photos}
                      />
                      <span className="absolute top-3 left-3 rounded-md border border-slate-200/90 bg-white/95 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        Selected Member
                      </span>
                      <div className="absolute top-3 right-3">
                        <TierBadge tier={selectedMember.tier} />
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <h2 className="text-base font-semibold text-slate-900">
                            {selectedMember.fullName}
                          </h2>
                          <span className="text-xs font-medium text-slate-500 tabular-nums">
                            {selectedMember.age}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-600">
                          {selectedMember.occupation}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                          <MapPin className="h-3 w-3 text-slate-400" />
                          {selectedMember.city}
                        </p>
                        {selectedMember.bio ? (
                          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                            {selectedMember.bio}
                          </p>
                        ) : null}
                      </div>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                        <span className="font-mono text-[11px] text-slate-400">
                          {selectedMember.memberCode}
                        </span>
                        <Link href={`/members?memberId=${selectedMember.id}`}>
                          <Button variant="outline" size="sm">
                            View Profile
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </Card>

                  {/* Center Pair Score Connector */}
                  <div className="flex flex-col items-center justify-center gap-2 py-2 md:col-span-1">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-xs">
                      <ArrowLeftRight className="h-4 w-4" />
                    </div>
                    <div className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-center">
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">
                        Score
                      </p>
                      <p className="text-base font-semibold tabular-nums text-slate-900">
                        {topMatch.compatibilityScore}%
                      </p>
                    </div>
                  </div>

                  {/* Member 2 (Top Candidate) Card */}
                  <Card className="overflow-hidden md:col-span-5 flex flex-col">
                    <div className="relative aspect-[4/4] w-full bg-slate-100 border-b border-slate-200">
                      <MemberCoverImage
                        name={topMatch.candidate.fullName}
                        photos={topMatch.candidate.photos}
                      />
                      <span className="absolute top-3 left-3 rounded-md border border-slate-200/90 bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-white">
                        Top Match
                      </span>
                      <div className="absolute top-3 right-3">
                        <TierBadge tier={topMatch.candidate.tier} />
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <h2 className="text-base font-semibold text-slate-900">
                            {topMatch.candidate.fullName}
                          </h2>
                          <span className="text-xs font-medium text-slate-500 tabular-nums">
                            {topMatch.candidate.age}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-600">
                          {topMatch.candidate.occupation}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                          <MapPin className="h-3 w-3 text-slate-400" />
                          {topMatch.candidate.city}
                        </p>
                        {topMatch.candidate.bio ? (
                          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                            {topMatch.candidate.bio}
                          </p>
                        ) : null}
                      </div>
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                        <span className="font-mono text-[11px] text-slate-400">
                          {topMatch.candidate.memberCode}
                        </span>
                        <Link href={`/members?memberId=${topMatch.candidate.id}`}>
                          <Button variant="outline" size="sm">
                            View Profile
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </Card>
                </div>

                {/* Compatibility Rationale & Pair Action Bar */}
                <Card className="p-4">
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge tone="neutral">{topMatch.tierCompatibility}</Badge>
                        <span className="font-semibold text-slate-900">
                          Compatibility Breakdown
                        </span>
                      </div>
                      {topMatch.reasons.slice(0, 3).map((reason) => (
                        <p
                          key={reason}
                          className="flex items-center gap-2 text-slate-700"
                        >
                          <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          {reason}
                        </p>
                      ))}
                      {topMatch.incompatibilities.slice(0, 2).map((gap) => (
                        <p
                          key={gap}
                          className="flex items-center gap-2 text-amber-700"
                        >
                          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                          {gap}
                        </p>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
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
                        Skip Pair
                      </Button>

                      {confirmSend ? (
                        <>
                          <Button
                            variant="outline"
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
              </div>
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
