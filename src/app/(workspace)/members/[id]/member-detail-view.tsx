"use client";

import Link from "next/link";
import { ArrowLeft, MapPin, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { usePlatform } from "@/components/providers/platform-provider";
import { MemberAvatar } from "@/components/ui/avatar";
import {
  Badge,
  IntroductionStatusBadge,
  MemberStatusBadge,
  TierBadge,
} from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { PageTransition } from "@/components/ui/motion";
import { formatDate } from "@/lib/utils";

export function MemberDetailView({ memberId }: { memberId: string }) {
  const { members, introductions } = usePlatform();
  const member = members.find((m) => m.id === memberId);

  if (!member) {
    return (
      <PageTransition className="space-y-4">
        <Link
          href="/members"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Directory
        </Link>
        <Card className="p-8 text-center">
          <h2 className="text-base font-semibold text-slate-900">
            Member not found
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            The requested member record could not be located.
          </p>
        </Card>
      </PageTransition>
    );
  }

  const memberById = new Map(members.map((m) => [m.id, m]));
  const history = introductions.filter(
    (intro) =>
      intro.firstMemberId === member.id || intro.secondMemberId === member.id,
  );

  return (
    <PageTransition className="space-y-5">
      <div>
        <Link
          href="/members"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Members
        </Link>
        <PageHeader
          eyebrow={member.memberCode}
          title={member.fullName}
          description={`${member.age} · ${member.gender} · ${member.occupation}${member.company ? ` at ${member.company}` : ""}`}
          actions={
            <Link href={`/recommendations?memberId=${member.id}`}>
              <Button>
                <Sparkles className="h-4 w-4" />
                Find Matches
              </Button>
            </Link>
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-4">
          <Card className="p-5">
            <div className="flex items-center gap-3.5">
              <MemberAvatar
                name={member.fullName}
                photos={member.photos}
                size="xl"
              />
              <div className="space-y-1.5">
                <div className="flex flex-wrap gap-1.5">
                  <TierBadge tier={member.tier} />
                  <MemberStatusBadge status={member.status} />
                </div>
                <p className="flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5" />
                  {member.city}, {member.country}
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-700">
              {member.bio || "No summary recorded."}
            </p>

            <dl className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Education</dt>
                <dd className="font-medium text-right">
                  {member.education || "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Marital Status</dt>
                <dd className="font-medium text-right">
                  {member.maritalStatus}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Family Plans</dt>
                <dd className="font-medium capitalize text-right">
                  Wants children: {member.wantsChildren}
                </dd>
              </div>
            </dl>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-8">
          <Card>
            <CardHeader>
              <h2 className="text-sm font-semibold text-slate-900">
                Requirements &amp; Preferences
              </h2>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
              <div>
                <p className="font-medium text-slate-500 uppercase tracking-wider">
                  Seeking
                </p>
                <p className="mt-1 text-sm font-medium text-slate-900">
                  {member.seekingGenders.join(", ")}, Ages{" "}
                  {member.preferences.ageMin}&ndash;{member.preferences.ageMax}
                </p>
              </div>
              <div>
                <p className="font-medium text-slate-500 uppercase tracking-wider">
                  Preferred Locations
                </p>
                <p className="mt-1 text-sm font-medium text-slate-900">
                  {member.preferences.locations.join(", ") || "Any"}
                </p>
              </div>
              <div>
                <p className="font-medium text-slate-500 uppercase tracking-wider">
                  Interests
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {member.interests.map((item) => (
                    <Badge key={item}>{item}</Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="font-medium text-slate-500 uppercase tracking-wider">
                  Dealbreakers
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {member.preferences.dealbreakers.map((item) => (
                    <Badge key={item} tone="rose">
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-sm font-semibold text-slate-900">
                Introduction History
              </h2>
            </CardHeader>
            <CardContent className="divide-y divide-slate-200 p-0">
              {history.length === 0 ? (
                <p className="p-5 text-xs text-slate-500">
                  No introductions recorded yet.
                </p>
              ) : (
                history.map((intro) => {
                  const otherId =
                    intro.firstMemberId === member.id
                      ? intro.secondMemberId
                      : intro.firstMemberId;
                  const other = memberById.get(otherId);
                  return (
                    <div
                      key={intro.id}
                      className="flex items-center justify-between gap-4 px-5 py-3 text-xs"
                    >
                      <div>
                        <p className="font-medium text-slate-900">
                          {other?.fullName ?? "Member"}{" "}
                          <span className="font-mono text-slate-400">
                            ({intro.referenceCode})
                          </span>
                        </p>
                        <p className="text-slate-500">
                          {intro.compatibilityScore}% compatibility &middot;{" "}
                          {formatDate(intro.createdAt)}
                        </p>
                      </div>
                      <IntroductionStatusBadge status={intro.status} />
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageTransition>
  );
}
