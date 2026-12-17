"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { MapPin, Search, Sparkles, UserPlus, Users } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { MemberDetailDrawer } from "@/components/members/member-detail-drawer";
import { usePlatform } from "@/components/providers/platform-provider";
import { MemberCoverImage } from "@/components/ui/avatar";
import { MemberStatusBadge, TierBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  PageTransition,
  StaggerGroup,
  StaggerItem,
} from "@/components/ui/motion";
import { filterMembers } from "@/services/members.service";
import type { MatchmakingTier, MemberStatus } from "@/types/domain";

function MembersDirectoryWorkspace() {
  const searchParams = useSearchParams();
  const initialStatus =
    (searchParams.get("status") as MemberStatus | null) ?? "all";
  const initialMemberId = searchParams.get("memberId");

  const { members, isLoading } = usePlatform();
  const [search, setSearch] = useState("");
  const [tier, setTier] = useState<MatchmakingTier | "all">("all");
  const [status, setStatus] = useState<MemberStatus | "all">(initialStatus);
  const [drawerMemberId, setDrawerMemberId] = useState<string | null>(
    initialMemberId,
  );

  const filtered = useMemo(
    () => filterMembers(members, { search, tier, status }),
    [members, search, tier, status],
  );

  const activeMember = members.find((m) => m.id === drawerMemberId) ?? null;

  return (
    <PageTransition className="space-y-5">
      <PageHeader
        eyebrow="Directory"
        title="Members"
        description="Browse member profiles, review preferences, and inspect candidate compatibility."
        actions={
          <Link href="/members/new">
            <Button>
              <UserPlus className="h-4 w-4" />
              Add Member
            </Button>
          </Link>
        }
      />

      {/* Compact Filter Bar */}
      <Card className="p-3.5 space-y-3">
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, member ID, city, or interest..."
              className="w-full rounded-md border border-slate-200 bg-white pl-9 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as MemberStatus | "all")
              }
              aria-label="Filter by availability status"
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm"
            >
              <option value="all">All Statuses</option>
              <option value="available">Available</option>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="matched">Matched</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              value={tier}
              onChange={(e) =>
                setTier(e.target.value as MatchmakingTier | "all")
              }
              aria-label="Filter by tier"
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm"
            >
              <option value="all">All Tiers</option>
              <option value="bespoke">Bespoke</option>
              <option value="premier">Premier</option>
              <option value="signature">Signature</option>
              <option value="essential">Essential</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setStatus(status === "available" ? "all" : "available");
              }}
              className={`rounded-md border px-2.5 py-1 font-medium cursor-pointer transition-colors ${
                status === "available"
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              Available + Ready to Match
            </button>
            {status !== "all" || tier !== "all" || search !== "" ? (
              <button
                type="button"
                onClick={() => {
                  setStatus("all");
                  setTier("all");
                  setSearch("");
                }}
                className="px-2 py-1 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                Reset
              </button>
            ) : null}
          </div>
          <span className="text-slate-500 tabular-nums">
            {filtered.length} of {members.length} members
          </span>
        </div>
      </Card>

      {/* Portrait-First Member Cards */}
      {isLoading ? (
        <Card className="p-8 text-center text-sm text-slate-500">
          Loading member profiles...
        </Card>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title={
            members.length === 0
              ? "No members in directory yet"
              : "No matching members"
          }
          description={
            members.length === 0
              ? "Add your first member profile to begin evaluating compatibility and managing introductions."
              : "Adjust your search query or clear status and tier filters."
          }
          action={
            members.length === 0 ? (
              <Link href="/members/new">
                <Button size="sm">
                  <UserPlus className="h-4 w-4" />
                  Add First Member
                </Button>
              </Link>
            ) : undefined
          }
        />
      ) : (
        <StaggerGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((member) => (
            <StaggerItem key={member.id}>
              <Card
                onClick={() => setDrawerMemberId(member.id)}
                className="group cursor-pointer overflow-hidden transition-all duration-200 hover:border-slate-300 hover:shadow-sm flex flex-col h-full"
              >
                {/* Large Portrait Image Area */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 border-b border-slate-200">
                  <MemberCoverImage
                    name={member.fullName}
                    photos={member.photos}
                    className="transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                    <MemberStatusBadge status={member.status} />
                  </div>
                  <div className="absolute top-2.5 right-2.5">
                    <TierBadge tier={member.tier} />
                  </div>
                </div>

                {/* Concise Card Body */}
                <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="truncate text-sm font-semibold text-slate-900">
                        {member.fullName}
                      </h3>
                      <span className="shrink-0 text-xs font-medium text-slate-500 tabular-nums">
                        {member.age}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-600">
                      {member.occupation}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                      <span className="truncate">{member.city}</span>
                    </p>
                  </div>

                  <div
                    className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="font-mono text-[11px] text-slate-400">
                      {member.memberCode}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDrawerMemberId(member.id)}
                      >
                        View
                      </Button>
                      <Link href={`/recommendations?memberId=${member.id}`}>
                        <Button variant="ghost" size="sm">
                          <Sparkles className="h-3.5 w-3.5" />
                          Match
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </Card>
            </StaggerItem>
          ))}
        </StaggerGroup>
      )}

      <MemberDetailDrawer
        member={activeMember}
        open={Boolean(activeMember)}
        onClose={() => setDrawerMemberId(null)}
      />
    </PageTransition>
  );
}

export default function MembersPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-slate-500">
          Loading member profiles...
        </div>
      }
    >
      <MembersDirectoryWorkspace />
    </Suspense>
  );
}
