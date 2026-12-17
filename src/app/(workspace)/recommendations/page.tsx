"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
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
        title="Top Recommendation"
        description="Highest-scoring eligible match for the selected member based on configured rules and exclusion history."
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
        <div className="space-y-4 max-w-4xl">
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

          {!topMatch ? (
            <EmptyState
              icon={Sparkles}
              title="No eligible top match"
              description="No candidates currently satisfy all hard filters and exclusion checks for this member."
            />
          ) : (
            <AnimatedStage stageKey={topMatch.candidate.id}>
              <Card className="overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-12">
                  {/* Large Portrait Image Area */}
                  <div className="relative h-72 md:h-auto md:min-h-[340px] md:col-span-5 bg-slate-100 border-b md:border-b-0 md:border-r border-slate-200">
                    <MemberCoverImage
                      name={topMatch.candidate.fullName}
                      photos={topMatch.candidate.photos}
                    />
                    <div className="absolute top-3 left-3 rounded-md border border-slate-200/90 bg-white/95 px-2.5 py-1 text-xs font-semibold tabular-nums text-slate-900 shadow-xs">
                      {topMatch.compatibilityScore}% Match
                    </div>
                  </div>

                  {/* Clean Details & Actions */}
                  <div className="flex flex-col justify-between p-6 md:col-span-7 space-y-5">
                    <div className="space-y-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-xl font-semibold text-slate-900">
                            {topMatch.candidate.fullName}
                          </h2>
                          <TierBadge tier={topMatch.candidate.tier} />
                          <Badge tone="neutral">
                            {topMatch.tierCompatibility}
                          </Badge>
                        </div>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                          <span>{topMatch.candidate.age}</span>
                          <span>&middot;</span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {topMatch.candidate.city}
                          </span>
                          <span>&middot;</span>
                          <span>{topMatch.candidate.occupation}</span>
                        </p>
                      </div>

                      {topMatch.candidate.bio ? (
                        <p className="text-sm leading-relaxed text-slate-600">
                          {topMatch.candidate.bio}
                        </p>
                      ) : null}

                      <div className="space-y-1.5 border-t border-slate-100 pt-3.5 text-xs">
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
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4">
                      <Link href={`/members?memberId=${topMatch.candidate.id}`}>
                        <Button variant="outline" size="sm">
                          View Profile
                        </Button>
                      </Link>

                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            if (!selectedMember) return;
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
                              variant="outline"
                              size="sm"
                              onClick={() => setConfirmSend(false)}
                            >
                              Cancel
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => {
                                if (!selectedMember) return;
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
