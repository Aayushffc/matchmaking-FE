"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  GitBranch,
  Mail,
  ShieldAlert,
  Sparkles,
  XCircle,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { usePlatform } from "@/components/providers/platform-provider";
import { MemberAvatar } from "@/components/ui/avatar";
import { IntroductionStatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SlideOverDrawer } from "@/components/ui/drawer";
import { EmptyState } from "@/components/ui/empty-state";
import { AnimatedStage, PageTransition } from "@/components/ui/motion";
import { cn, formatDate, formatDateTime } from "@/lib/utils";
import type { IntroductionStatus } from "@/types/domain";

const STATUS_TABS: Array<{
  key: IntroductionStatus | "all" | "pending_group";
  label: string;
}> = [
  { key: "all", label: "All" },
  { key: "pending_group", label: "Pending" },
  { key: "awaiting_first_response", label: "Awaiting 1st Response" },
  { key: "awaiting_second_response", label: "Awaiting 2nd Response" },
  { key: "mutually_accepted", label: "Mutually Accepted" },
  { key: "declined", label: "Declined" },
  { key: "expired", label: "Expired" },
  { key: "cancelled", label: "Cancelled" },
];

function IntroductionsWorkspace() {
  const searchParams = useSearchParams();
  const focusParam = searchParams.get("focus");
  const statusParam = searchParams.get("status");

  const {
    members,
    introductions,
    recordFirstResponse,
    recordSecondResponse,
    cancelIntroduction,
  } = usePlatform();

  const [activeStatus, setActiveStatus] = useState<
    IntroductionStatus | "all" | "pending_group"
  >(
    statusParam === "pending"
      ? "pending_group"
      : (statusParam as IntroductionStatus | null) ?? "all",
  );
  const [selectedIntroId, setSelectedIntroId] = useState<string | null>(
    focusParam,
  );
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const memberById = new Map(members.map((m) => [m.id, m]));

  const filtered = introductions.filter((intro) => {
    if (activeStatus === "all") return true;
    if (activeStatus === "pending_group") {
      return (
        intro.status === "pending" ||
        intro.status === "awaiting_first_response" ||
        intro.status === "awaiting_second_response"
      );
    }
    return intro.status === activeStatus;
  });

  const selectedIntro =
    introductions.find((i) => i.id === selectedIntroId) ?? null;
  const selectedFirst = selectedIntro
    ? memberById.get(selectedIntro.firstMemberId)
    : undefined;
  const selectedSecond = selectedIntro
    ? memberById.get(selectedIntro.secondMemberId)
    : undefined;

  return (
    <PageTransition className="space-y-5">
      <PageHeader
        eyebrow="Workflow"
        title="Introductions Pipeline"
        description="Monitor two-stage email introductions, record Yes/No responses, and coordinate mutual acceptances."
        actions={
          <Link href="/recommendations">
            <Button>
              <Sparkles className="h-4 w-4" />
              New Introduction
            </Button>
          </Link>
        }
      />

      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 pb-3">
        {STATUS_TABS.map((tab) => {
          const count =
            tab.key === "all"
              ? introductions.length
              : tab.key === "pending_group"
                ? introductions.filter(
                    (i) =>
                      i.status === "pending" ||
                      i.status === "awaiting_first_response" ||
                      i.status === "awaiting_second_response",
                  ).length
                : introductions.filter((i) => i.status === tab.key).length;

          const active = activeStatus === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveStatus(tab.key)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                active
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "rounded px-1 text-[10px] tabular-nums",
                  active
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-500",
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Actionable Table Rows */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={GitBranch}
          title={
            introductions.length === 0
              ? "No introductions initiated yet"
              : "No introductions in this state"
          }
          description={
            introductions.length === 0
              ? "Select a member on Candidate Recommendations to dispatch a Stage 1 introduction email."
              : "Switch status tabs above to view other introductions."
          }
          action={
            introductions.length === 0 ? (
              <Link href="/recommendations">
                <Button size="sm">Find Matches</Button>
              </Link>
            ) : undefined
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Ref</th>
                  <th className="px-4 py-3">Pair (Member 1 &rarr; Member 2)</th>
                  <th className="px-4 py-3">Current State</th>
                  <th className="px-4 py-3">Timestamps / Expiration</th>
                  <th className="px-4 py-3 text-right">Next Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filtered.map((intro) => {
                  const first = memberById.get(intro.firstMemberId);
                  const second = memberById.get(intro.secondMemberId);
                  const isActiveState =
                    intro.status === "awaiting_first_response" ||
                    intro.status === "awaiting_second_response";

                  return (
                    <tr
                      key={intro.id}
                      onClick={() => setSelectedIntroId(intro.id)}
                      className="cursor-pointer hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">
                        <div>{intro.referenceCode}</div>
                        <div className="text-[11px] text-slate-400">
                          {intro.compatibilityScore}% match
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">
                          {first?.fullName ?? "Member"} &rarr;{" "}
                          {second?.fullName ?? "Candidate"}
                        </p>
                        <p className="text-xs text-slate-500 truncate max-w-md">
                          {intro.compatibilitySummary}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <IntroductionStatusBadge status={intro.status} />
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        <div>Sent {formatDate(intro.createdAt)}</div>
                        <div className="text-[11px] text-slate-400">
                          Expires {formatDate(intro.expiresAt)}
                        </div>
                      </td>
                      <td
                        className="px-4 py-3 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            variant={isActiveState ? "primary" : "outline"}
                            size="sm"
                            onClick={() => setSelectedIntroId(intro.id)}
                          >
                            {intro.status === "awaiting_first_response"
                              ? "Stage 1 Response"
                              : intro.status === "awaiting_second_response"
                                ? "Stage 2 Response"
                                : "Inspect"}
                          </Button>
                          {isActiveState ? (
                            confirmCancelId === intro.id ? (
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => {
                                  cancelIntroduction(intro.id);
                                  setConfirmCancelId(null);
                                }}
                              >
                                Confirm Cancel
                              </Button>
                            ) : (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setConfirmCancelId(intro.id)}
                              >
                                Cancel
                              </Button>
                            )
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Slide-Over Interactive Two-Stage Workflow Drawer */}
      <SlideOverDrawer
        open={Boolean(selectedIntro && selectedFirst && selectedSecond)}
        onClose={() => setSelectedIntroId(null)}
        title={
          selectedIntro && selectedFirst && selectedSecond
            ? `${selectedIntro.referenceCode}: ${selectedFirst.fullName} → ${selectedSecond.fullName}`
            : ""
        }
        subtitle={
          selectedIntro
            ? `${selectedIntro.compatibilityScore}% compatibility · Managed by ${selectedIntro.matchmakerName}`
            : undefined
        }
      >
        {selectedIntro && selectedFirst && selectedSecond ? (
          <AnimatedStage
            stageKey={`${selectedIntro.id}-${selectedIntro.status}`}
            className="space-y-5"
          >
            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <IntroductionStatusBadge status={selectedIntro.status} />
                <span className="text-xs text-slate-500">
                  Link expires {formatDate(selectedIntro.expiresAt)}
                </span>
              </div>
              <span className="font-mono text-xs text-slate-500">
                {selectedIntro.referenceCode}
              </span>
            </div>

            {/* Stage 1 Panel */}
            <div className="rounded-lg border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Stage 1 &middot; First Member Email
                </span>
                <Mail className="h-4 w-4 text-slate-400" />
              </div>
              <div className="flex items-center gap-3">
                <MemberAvatar
                  name={selectedFirst.fullName}
                  photos={selectedFirst.photos}
                  size="md"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {selectedFirst.fullName}
                  </p>
                  <p className="text-xs text-slate-500">
                    Reviewing profile of {selectedSecond.fullName} (
                    {selectedSecond.age}, {selectedSecond.city})
                  </p>
                </div>
              </div>

              {selectedIntro.status === "awaiting_first_response" ? (
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                  <span className="text-xs text-slate-500 mr-auto">
                    Simulated secure email link response:
                  </span>
                  <Button
                    size="sm"
                    onClick={() =>
                      recordFirstResponse(selectedIntro.id, "yes")
                    }
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Member 1: Yes
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => recordFirstResponse(selectedIntro.id, "no")}
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Member 1: No
                  </Button>
                </div>
              ) : (
                <p className="text-xs text-slate-600">
                  Response:{" "}
                  <strong className="uppercase">
                    {selectedIntro.firstMemberResponse ?? "Pending"}
                  </strong>
                  {selectedIntro.firstMemberRespondedAt
                    ? ` · ${formatDateTime(selectedIntro.firstMemberRespondedAt)}`
                    : ""}
                </p>
              )}
            </div>

            {/* Stage 2 Panel */}
            <div className="rounded-lg border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Stage 2 &middot; Second Member Email
                </span>
                <Mail className="h-4 w-4 text-slate-400" />
              </div>
              <div className="flex items-center gap-3">
                <MemberAvatar
                  name={selectedSecond.fullName}
                  photos={selectedSecond.photos}
                  size="md"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {selectedSecond.fullName}
                  </p>
                  <p className="text-xs text-slate-500">
                    Reviewing profile of {selectedFirst.fullName} (
                    {selectedFirst.age}, {selectedFirst.city})
                  </p>
                </div>
              </div>

              {selectedIntro.status === "awaiting_second_response" ? (
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                  <span className="text-xs text-slate-500 mr-auto">
                    Simulated secure email link response:
                  </span>
                  <Button
                    size="sm"
                    onClick={() =>
                      recordSecondResponse(selectedIntro.id, "yes")
                    }
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Member 2: Yes
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() =>
                      recordSecondResponse(selectedIntro.id, "no")
                    }
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Member 2: No
                  </Button>
                </div>
              ) : (
                <p className="text-xs text-slate-600">
                  {selectedIntro.status === "awaiting_first_response"
                    ? "Waiting for Stage 1 Yes before dispatching Stage 2 email."
                    : `Response: ${(selectedIntro.secondMemberResponse ?? "N/A").toUpperCase()}`}
                </p>
              )}
            </div>

            {/* Outcome Notices */}
            {selectedIntro.status === "mutually_accepted" ? (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
                <p className="font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                  Mutually Accepted — Matchmaker Notified
                </p>
                <p className="mt-1">
                  Both members selected Yes. Coordinate contact exchange or
                  schedule their introduction meeting.
                </p>
              </div>
            ) : null}

            {selectedIntro.status === "declined" ? (
              <div className="flex items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900">
                <div className="space-y-0.5">
                  <p className="font-semibold flex items-center gap-1.5">
                    <ShieldAlert className="h-4 w-4 text-rose-700" />
                    Declined &amp; Excluded
                  </p>
                  <p>
                    Pair recorded in exclusion history.
                    {selectedIntro.firstMemberNotifiedOfDecline
                      ? ` ${selectedFirst.fullName} received courteous non-acceptance update.`
                      : ` Ready to select next eligible candidate for ${selectedFirst.fullName}.`}
                  </p>
                </div>
                <Link href={`/recommendations?memberId=${selectedFirst.id}`}>
                  <Button variant="outline" size="sm">
                    Next Candidate
                  </Button>
                </Link>
              </div>
            ) : null}

            {/* Audit Trail */}
            <div className="space-y-2 border-t border-slate-200 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                State Transition Audit Log
              </p>
              <div className="space-y-2">
                {selectedIntro.events.map((evt) => (
                  <div
                    key={evt.id}
                    className="flex items-baseline justify-between gap-3 text-xs"
                  >
                    <p className="text-slate-700">
                      <span className="font-medium text-slate-900">
                        {evt.actorLabel}:
                      </span>{" "}
                      {evt.description}
                    </p>
                    <span className="shrink-0 text-[11px] text-slate-400">
                      {formatDateTime(evt.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </AnimatedStage>
        ) : null}
      </SlideOverDrawer>
    </PageTransition>
  );
}

export default function IntroductionsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">
          Loading introductions pipeline...
        </div>
      }
    >
      <IntroductionsWorkspace />
    </Suspense>
  );
}
