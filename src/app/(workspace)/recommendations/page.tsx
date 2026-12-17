"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Ban,
  Check,
  HeartHandshake,
  Send,
  ShieldAlert,
  SkipForward,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { usePlatform } from "@/components/providers/platform-provider";
import { MemberAvatar } from "@/components/ui/avatar";
import { Badge, TierBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  PageTransition,
  StaggerGroup,
  StaggerItem,
} from "@/components/ui/motion";
import { getRecommendationsForMember } from "@/lib/matching/engine";
import { cn } from "@/lib/utils";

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
  const [showIneligible, setShowIneligible] = useState(true);
  const [confirmCandidateId, setConfirmCandidateId] = useState<string | null>(
    null,
  );

  const selectedMember =
    members.find((m) => m.id === selectedMemberId) ?? members[0];

  const recommendations = selectedMember
    ? getRecommendationsForMember(
        selectedMember,
        members,
        rules,
        exclusions,
        showIneligible,
      )
    : [];

  const eligibleCount = recommendations.filter((r) => r.eligible).length;

  return (
    <PageTransition className="space-y-5">
      <PageHeader
        eyebrow="Matchmaking Engine"
        title="Candidate Recommendations"
        description="Deterministic eligibility gates and weighted compatibility scoring with transparent match rationale."
      />

      {members.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No members available for matching"
          description="Add at least two members in the directory to evaluate compatibility and initiate introductions."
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
        <>
          <Card className="p-3.5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <label
                  htmlFor="member-select"
                  className="text-xs font-medium text-slate-500"
                >
                  Evaluating for:
                </label>
                <select
                  id="member-select"
                  value={selectedMember?.id ?? ""}
                  onChange={(e) => {
                    setSelectedMemberId(e.target.value);
                    setConfirmCandidateId(null);
                  }}
                  className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-900"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.fullName} ({m.age}, {m.city} · {m.tier})
                    </option>
                  ))}
                </select>
                <span className="text-xs text-slate-500 tabular-nums">
                  {eligibleCount} eligible &middot;{" "}
                  {recommendations.length - eligibleCount} excluded/ineligible
                </span>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showIneligible}
                  onChange={(e) => setShowIneligible(e.target.checked)}
                  className="h-3.5 w-3.5 accent-slate-900"
                />
                Show excluded &amp; ineligible pairs
              </label>
            </div>
          </Card>

          {recommendations.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title="No candidates found"
              description="No other profiles match the active filters or remain outside the exclusion registry."
            />
          ) : (
            <StaggerGroup className="space-y-3">
              {recommendations.map((rec) => {
                const isConfirming = confirmCandidateId === rec.candidate.id;

                return (
                  <StaggerItem key={rec.candidate.id}>
                    <Card
                      className={cn(
                        "p-4 transition-colors",
                        rec.eligible
                          ? "bg-white hover:border-slate-300"
                          : "bg-slate-50/70 opacity-85",
                      )}
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <MemberAvatar
                            name={rec.candidate.fullName}
                            photos={rec.candidate.photos}
                            size="md"
                          />
                          <div className="space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold text-slate-900">
                                {rec.candidate.fullName}
                              </span>
                              <TierBadge tier={rec.candidate.tier} />
                              <Badge tone="neutral">
                                {rec.tierCompatibility}
                              </Badge>
                              {!rec.eligible && rec.exclusionReason ? (
                                <Badge tone="rose">
                                  <Ban className="h-3 w-3" />
                                  {rec.exclusionReason}
                                </Badge>
                              ) : null}
                            </div>
                            <p className="text-xs text-slate-500">
                              {rec.candidate.age} &middot; {rec.candidate.city}{" "}
                              &middot; {rec.candidate.occupation}
                            </p>

                            <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs">
                              {rec.reasons.slice(0, 3).map((reason) => (
                                <span
                                  key={reason}
                                  className="inline-flex items-center gap-1 text-slate-700"
                                >
                                  <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                                  {reason}
                                </span>
                              ))}
                              {rec.incompatibilities.map((gap) => (
                                <span
                                  key={gap}
                                  className="inline-flex items-center gap-1 text-amber-700"
                                >
                                  <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                                  {gap}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-center mr-1">
                            <p className="text-[10px] uppercase tracking-wider text-slate-500">
                              Score
                            </p>
                            <p className="text-base font-semibold tabular-nums text-slate-900">
                              {rec.compatibilityScore}%
                            </p>
                          </div>

                          <Link href={`/members?memberId=${rec.candidate.id}`}>
                            <Button variant="outline" size="sm">
                              Profile
                            </Button>
                          </Link>

                          {rec.eligible ? (
                            isConfirming ? (
                              <div className="flex items-center gap-1.5">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setConfirmCandidateId(null)}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => {
                                    if (!selectedMember) return;
                                    const created = initiateIntroduction(
                                      selectedMember.id,
                                      rec.candidate.id,
                                      rec.compatibilityScore,
                                      rec.reasons.slice(0, 2).join("; "),
                                    );
                                    setConfirmCandidateId(null);
                                    router.push(
                                      `/introductions?focus=${created.id}`,
                                    );
                                  }}
                                >
                                  <Send className="h-3.5 w-3.5" />
                                  Confirm &amp; Send
                                </Button>
                              </div>
                            ) : (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() =>
                                    selectedMember &&
                                    excludePair(
                                      selectedMember.id,
                                      rec.candidate.id,
                                      "skipped",
                                    )
                                  }
                                >
                                  <SkipForward className="h-3.5 w-3.5" />
                                  Skip
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() =>
                                    setConfirmCandidateId(rec.candidate.id)
                                  }
                                >
                                  <HeartHandshake className="h-3.5 w-3.5" />
                                  Send Intro
                                </Button>
                              </>
                            )
                          ) : null}
                        </div>
                      </div>
                    </Card>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          )}
        </>
      )}
    </PageTransition>
  );
}

export default function RecommendationsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">
          Loading recommendations...
        </div>
      }
    >
      <RecommendationsWorkspace />
    </Suspense>
  );
}
