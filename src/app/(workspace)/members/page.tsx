"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpDown,
  Search,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { MemberDetailDrawer } from "@/components/members/member-detail-drawer";
import { usePlatform } from "@/components/providers/platform-provider";
import { MemberAvatar } from "@/components/ui/avatar";
import {
  IntroductionStatusBadge,
  MemberStatusBadge,
  TierBadge,
} from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageTransition } from "@/components/ui/motion";
import { filterMembers } from "@/services/members.service";
import type { MatchmakingTier, MemberStatus } from "@/types/domain";

type SortKey = "name" | "tier" | "status" | "age";

function MembersDirectoryWorkspace() {
  const searchParams = useSearchParams();
  const initialStatus = (searchParams.get("status") as MemberStatus | null) ?? "all";
  const initialMemberId = searchParams.get("memberId");

  const { members, introductions, isLoading } = usePlatform();
  const [search, setSearch] = useState("");
  const [tier, setTier] = useState<MatchmakingTier | "all">("all");
  const [status, setStatus] = useState<MemberStatus | "all">(initialStatus);
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortAsc, setSortAsc] = useState(true);
  const [drawerMemberId, setDrawerMemberId] = useState<string | null>(
    initialMemberId,
  );

  const filtered = useMemo(() => {
    const list = filterMembers(members, { search, tier, status });
    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name") cmp = a.fullName.localeCompare(b.fullName);
      if (sortKey === "tier") cmp = a.tier.localeCompare(b.tier);
      if (sortKey === "status") cmp = a.status.localeCompare(b.status);
      if (sortKey === "age") cmp = a.age - b.age;
      return sortAsc ? cmp : -cmp;
    });
  }, [members, search, tier, status, sortKey, sortAsc]);

  const activeMember =
    members.find((m) => m.id === drawerMemberId) ?? null;

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  }

  return (
    <PageTransition className="space-y-5">
      <PageHeader
        eyebrow="Directory"
        title="Members"
        description="Filterable member table with slide-over dossier inspection, private photos, and match review."
        actions={
          <Link href="/members/new">
            <Button>
              <UserPlus className="h-4 w-4" />
              Add Member
            </Button>
          </Link>
        }
      />

      {/* Compact Filter Bar + Saved Filters */}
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
            <span className="text-slate-400 mr-1">Quick views:</span>
            <button
              type="button"
              onClick={() => {
                setStatus("available");
                setTier("all");
              }}
              className={`rounded-md border px-2.5 py-1 font-medium cursor-pointer transition-colors ${
                status === "available"
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              Available + Ready to Match
            </button>
            <button
              type="button"
              onClick={() => {
                setStatus("all");
                setTier("bespoke");
              }}
              className={`rounded-md border px-2.5 py-1 font-medium cursor-pointer transition-colors ${
                tier === "bespoke"
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              Bespoke Tier
            </button>
            {(status !== "all" || tier !== "all" || search !== "") ? (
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

      {/* Dense Sortable Table */}
      {isLoading ? (
        <Card className="p-8 text-center text-sm text-slate-500">
          Loading member directory...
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
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort("name")}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      Member
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort("tier")}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      Tier
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort("status")}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      Availability
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Active / Last Intro</th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort("age")}
                      className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                    >
                      Key Summary
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filtered.map((member) => {
                  const latestIntro = introductions.find(
                    (i) =>
                      i.firstMemberId === member.id ||
                      i.secondMemberId === member.id,
                  );

                  return (
                    <tr
                      key={member.id}
                      onClick={() => setDrawerMemberId(member.id)}
                      className="cursor-pointer hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <MemberAvatar
                            name={member.fullName}
                            photos={member.photos}
                            size="sm"
                          />
                          <div>
                            <p className="font-medium text-slate-900">
                              {member.fullName}
                            </p>
                            <p className="font-mono text-[11px] text-slate-400">
                              {member.memberCode}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <TierBadge tier={member.tier} />
                      </td>
                      <td className="px-4 py-3">
                        <MemberStatusBadge status={member.status} />
                      </td>
                      <td className="px-4 py-3">
                        {latestIntro ? (
                          <IntroductionStatusBadge status={latestIntro.status} />
                        ) : (
                          <span className="text-xs text-slate-400">
                            No intros yet
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {member.age} &middot; {member.gender} &middot;{" "}
                        {member.city} &middot; {member.occupation}
                      </td>
                      <td
                        className="px-4 py-3 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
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
                              Matches
                            </Button>
                          </Link>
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
          Loading member directory...
        </div>
      }
    >
      <MembersDirectoryWorkspace />
    </Suspense>
  );
}
