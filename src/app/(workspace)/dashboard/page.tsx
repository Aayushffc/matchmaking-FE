"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  GitBranch,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { usePlatform } from "@/components/providers/platform-provider";
import { IntroductionStatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  PageTransition,
  StaggerGroup,
  StaggerItem,
} from "@/components/ui/motion";
import { StatCard } from "@/components/ui/stat-card";
import { formatDateTime } from "@/lib/utils";
import {
  computeDashboardMetrics,
  getRecentActivity,
} from "@/services/dashboard.service";

export default function DashboardPage() {
  const router = useRouter();
  const { members, introductions, activityLogs, schemaReady, isLoading } =
    usePlatform();

  const metrics = computeDashboardMetrics(members, introductions);
  const recentActivity = getRecentActivity(activityLogs, 8);
  const memberById = new Map(members.map((m) => [m.id, m]));

  const pendingIntroductions = introductions.filter(
    (intro) =>
      intro.status === "pending" ||
      intro.status === "awaiting_first_response" ||
      intro.status === "awaiting_second_response",
  );

  return (
    <PageTransition className="space-y-6">
      <PageHeader
        eyebrow="Operations"
        title="Matchmaking Dashboard"
        description="30-second check-in across member availability, active introductions, and recent activity."
        actions={
          <>
            <Link href="/members?action=new">
              <Button variant="outline">
                <UserPlus className="h-4 w-4" />
                Add Member
              </Button>
            </Link>
            <Link href="/recommendations">
              <Button>
                <Sparkles className="h-4 w-4" />
                Find Matches
              </Button>
            </Link>
          </>
        }
      />

      {!isLoading && !schemaReady ? (
        <div className="flex flex-col gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" />
            <span>
              Supabase schema tables are not applied yet. Run{" "}
              <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
                supabase/migrations/0001_initial_schema.sql
              </code>{" "}
              in your Supabase SQL Editor for PostgreSQL persistence.
            </span>
          </div>
          <Link href="/settings/matching" className="shrink-0">
            <Button variant="outline" size="sm">
              View Setup Status
            </Button>
          </Link>
        </div>
      ) : null}

      {/* Top KPI Strip (5 clickable compact stat cards) */}
      <StaggerGroup className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <StaggerItem>
          <StatCard
            label="Total Members"
            value={metrics.totalMembers}
            sublabel="Click to view all"
            icon={Users}
            onClick={() => router.push("/members")}
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Active / Inactive"
            value={`${metrics.activeMembers} / ${metrics.inactiveMembers}`}
            sublabel="Engaged vs. paused"
            icon={UserCheck}
            tone="blue"
            onClick={() => router.push("/members?status=active")}
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Available for Match"
            value={metrics.availableMembers}
            sublabel="Ready for introductions"
            icon={Sparkles}
            tone="emerald"
            onClick={() => router.push("/members?status=available")}
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Pending Introductions"
            value={metrics.pendingIntroductions}
            sublabel="Awaiting Stage 1 or 2"
            icon={Clock}
            tone="amber"
            onClick={() => router.push("/introductions?status=pending")}
          />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label="Mutually Accepted"
            value={metrics.successfulMatches}
            sublabel={`${metrics.declinedIntroductions} declined`}
            icon={CheckCircle2}
            tone="emerald"
            onClick={() =>
              router.push("/introductions?status=mutually_accepted")
            }
          />
        </StaggerItem>
      </StaggerGroup>

      {/* Main Split: Activity Feed + Pending Introductions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Recent Matchmaking Activity
              </h2>
              <p className="text-xs text-slate-500">
                Chronological feed of introductions, responses, and member
                updates
              </p>
            </div>
            <Link
              href="/introductions"
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              Pipeline
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {recentActivity.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={GitBranch}
                  title="No activity recorded yet"
                  description="Add members in the directory and initiate introductions to see live operational events here."
                  action={
                    <Link href="/members?action=new">
                      <Button size="sm">Add First Member</Button>
                    </Link>
                  }
                />
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {recentActivity.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-4 px-5 py-3.5 text-sm hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900">{item.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {item.description}
                      </p>
                      <div className="mt-1.5 flex items-center gap-3 text-[11px]">
                        {item.memberId ? (
                          <Link
                            href={`/members?memberId=${item.memberId}`}
                            className="font-medium text-slate-700 hover:underline"
                          >
                            View Member &rarr;
                          </Link>
                        ) : null}
                        {item.introductionId ? (
                          <Link
                            href={`/introductions?focus=${item.introductionId}`}
                            className="font-medium text-slate-700 hover:underline"
                          >
                            Inspect Intro &rarr;
                          </Link>
                        ) : null}
                      </div>
                    </div>
                    <span className="shrink-0 text-[11px] text-slate-400">
                      {formatDateTime(item.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Active Introductions
              </h2>
              <p className="text-xs text-slate-500">
                Awaiting member email responses
              </p>
            </div>
            <Link
              href="/introductions"
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {pendingIntroductions.length === 0 ? (
              <div className="p-6 text-xs text-slate-500">
                No active introductions awaiting response.
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {pendingIntroductions.slice(0, 6).map((intro) => {
                  const first = memberById.get(intro.firstMemberId);
                  const second = memberById.get(intro.secondMemberId);
                  return (
                    <Link
                      key={intro.id}
                      href={`/introductions?focus=${intro.id}`}
                      className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-[11px] text-slate-400">
                          {intro.referenceCode} &middot; {intro.compatibilityScore}%
                        </p>
                        <p className="truncate text-sm font-medium text-slate-900">
                          {first?.fullName ?? "Member"} &rarr;{" "}
                          {second?.fullName ?? "Candidate"}
                        </p>
                      </div>
                      <IntroductionStatusBadge status={intro.status} />
                    </Link>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}
