"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Ban,
  Check,
  HeartHandshake,
  ImagePlus,
  Send,
  ShieldAlert,
  Sparkles,
  Upload,
} from "lucide-react";
import { usePlatform } from "@/components/providers/platform-provider";
import { MemberAvatar, MemberCoverImage } from "@/components/ui/avatar";
import {
  Badge,
  IntroductionStatusBadge,
  MemberStatusBadge,
  TierBadge,
} from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SlideOverDrawer } from "@/components/ui/drawer";
import { getRecommendationsForMember } from "@/lib/matching/engine";
import { cn, formatDate, formatDateTime } from "@/lib/utils";
import type {
  MatchmakingTier,
  Member,
  MemberNote,
  MemberStatus,
} from "@/types/domain";

type DrawerTab = "overview" | "matches" | "history";

export function MemberDetailDrawer({
  member,
  open,
  onClose,
}: {
  member: Member | null;
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const {
    members,
    introductions,
    exclusions,
    rules,
    updateMember,
    addMemberNote,
    addMemberPhoto,
    initiateIntroduction,
  } = usePlatform();

  const [activeTab, setActiveTab] = useState<DrawerTab>("overview");
  const [noteContent, setNoteContent] = useState("");
  const [noteCategory, setNoteCategory] =
    useState<MemberNote["category"]>("general");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [confirmIntroTargetId, setConfirmIntroTargetId] = useState<
    string | null
  >(null);

  if (!member) {
    return (
      <SlideOverDrawer open={false} onClose={onClose} title="">
        <div />
      </SlideOverDrawer>
    );
  }

  const memberById = new Map(members.map((m) => [m.id, m]));
  const history = introductions.filter(
    (intro) =>
      intro.firstMemberId === member.id || intro.secondMemberId === member.id,
  );
  const recommendations = getRecommendationsForMember(
    member,
    members,
    rules,
    exclusions,
    true,
  );

  async function handlePhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !member) return;
    setPhotoError(null);
    setUploadingPhoto(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("memberId", member.id);

      const res = await fetch("/api/photos/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (res.ok && data.signedUrl) {
        addMemberPhoto(member.id, {
          url: data.signedUrl,
          storagePath: data.storagePath,
          isPrimary: member.photos.length === 0,
          displayOrder: member.photos.length,
          caption: file.name,
        });
      } else {
        // Fallback local preview if storage bucket unavailable
        const objectUrl = URL.createObjectURL(file);
        addMemberPhoto(member.id, {
          url: objectUrl,
          isPrimary: member.photos.length === 0,
          displayOrder: member.photos.length,
          caption: file.name,
        });
      }
    } catch {
      setPhotoError("Unable to upload photograph right now.");
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  }

  function handleNoteSubmit(e: FormEvent) {
    e.preventDefault();
    if (!member || !noteContent.trim()) return;
    addMemberNote(member.id, noteCategory, noteContent);
    setNoteContent("");
  }

  return (
    <SlideOverDrawer
      open={open}
      onClose={onClose}
      title={member.fullName}
      subtitle={`${member.memberCode} · ${member.age} · ${member.city} · ${member.occupation}`}
    >
      <div className="space-y-5">
        {/* Scannable Decision Anchors with Full Portrait */}
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50/70">
          <div className="flex flex-col sm:flex-row">
            <div className="relative aspect-[4/5] w-full sm:w-48 shrink-0 bg-slate-100 border-b sm:border-b-0 sm:border-r border-slate-200">
              <MemberCoverImage name={member.fullName} photos={member.photos} />
            </div>

            <div className="flex flex-1 flex-col justify-between gap-4 p-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <MemberStatusBadge status={member.status} />
                  <TierBadge tier={member.tier} />
                </div>
                <div>
                  <p className="text-base font-semibold text-slate-900">
                    {member.fullName} &middot; {member.age}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {member.occupation} &middot; {member.city}
                  </p>
                </div>
                <p className="text-xs text-slate-500">
                  {member.email} {member.phone ? `· ${member.phone}` : ""}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/80">
                <select
                  aria-label="Update member status"
                  value={member.status}
                  onChange={(e) =>
                    updateMember(member.id, {
                      status: e.target.value as MemberStatus,
                    })
                  }
                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
                >
                  <option value="available">Available</option>
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="matched">Matched</option>
                  <option value="inactive">Inactive</option>
                </select>
                <select
                  aria-label="Update member tier"
                  value={member.tier}
                  onChange={(e) =>
                    updateMember(member.id, {
                      tier: e.target.value as MatchmakingTier,
                    })
                  }
                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
                >
                  <option value="bespoke">Bespoke</option>
                  <option value="premier">Premier</option>
                  <option value="signature">Signature</option>
                  <option value="essential">Essential</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Drawer Tabs */}
        <div className="flex items-center gap-1 border-b border-slate-200">
          {(
            [
              ["overview", "Overview & Preferences"],
              ["matches", `Candidate Matches (${recommendations.filter((r) => r.eligible).length})`],
              ["history", `Intro History & Notes (${history.length})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={cn(
                "border-b-2 px-3 py-2 text-xs font-medium transition-colors cursor-pointer",
                activeTab === key
                  ? "border-slate-900 text-slate-900"
                  : "border-transparent text-slate-500 hover:text-slate-800",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tab 1: Overview & Preferences */}
        {activeTab === "overview" ? (
          <div className="space-y-6">
            {/* Additional Gallery Photos (avoids duplicating primary header portrait) */}
            {(() => {
              const additionalPhotos = member.photos.filter((p) => !p.isPrimary);
              return (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Gallery Photographs
                    </h3>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                      <Upload className="h-3.5 w-3.5" />
                      {uploadingPhoto ? "Uploading..." : "Add Photo"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handlePhotoUpload}
                        disabled={uploadingPhoto}
                        className="hidden"
                      />
                    </label>
                  </div>
                  {photoError ? (
                    <p className="text-xs text-rose-600">{photoError}</p>
                  ) : null}

                  {additionalPhotos.length > 0 ? (
                    <div className="grid grid-cols-3 gap-3">
                      {additionalPhotos.map((photo) => (
                        <div
                          key={photo.id}
                          className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photo.url}
                            alt={photo.caption ?? member.fullName}
                            className="aspect-[4/5] w-full object-cover object-[50%_20%]"
                          />
                        </div>
                      ))}
                    </div>
                  ) : member.photos.length === 0 ? (
                    <div className="flex items-center gap-3 rounded-lg border border-dashed border-slate-200 bg-slate-50/50 p-3.5 text-xs text-slate-500">
                      <ImagePlus className="h-4 w-4 text-slate-400" />
                      No photographs uploaded for this profile yet.
                    </div>
                  ) : null}
                </div>
              );
            })()}

            {/* Personal Details */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Personal Summary
              </h3>
              <p className="text-sm leading-relaxed text-slate-700">
                {member.bio || "No biographical summary provided."}
              </p>
              <dl className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 p-3.5 text-xs">
                <div>
                  <dt className="text-slate-500">Education</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">
                    {member.education || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Marital Status</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">
                    {member.maritalStatus}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Family Plans</dt>
                  <dd className="mt-0.5 font-medium capitalize text-slate-900">
                    Wants children: {member.wantsChildren}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Smoking</dt>
                  <dd className="mt-0.5 font-medium capitalize text-slate-900">
                    {member.smoking.replace("_", " ")}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Hard Requirements vs Soft Preferences */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 p-3.5 space-y-2">
                <p className="text-xs font-semibold text-slate-900">
                  Hard Requirements
                </p>
                <p className="text-xs text-slate-600">
                  Seeking: {member.seekingGenders.join(", ")} · Ages{" "}
                  {member.preferences.ageMin}&ndash;{member.preferences.ageMax}
                </p>
                <div className="flex flex-wrap gap-1">
                  {member.preferences.dealbreakers.map((item) => (
                    <Badge key={item} tone="rose">
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3.5 space-y-2">
                <p className="text-xs font-semibold text-slate-900">
                  Soft Preferences &amp; Interests
                </p>
                <p className="text-xs text-slate-600">
                  Locations: {member.preferences.locations.join(", ") || "Any"}
                </p>
                <div className="flex flex-wrap gap-1">
                  {member.interests.map((item) => (
                    <Badge key={item} tone="neutral">
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* Tab 2: Candidate Matches */}
        {activeTab === "matches" ? (
          <div className="space-y-3">
            {recommendations.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                Add more members to evaluate candidate compatibility.
              </div>
            ) : (
              recommendations.map((rec) => {
                const isConfirming = confirmIntroTargetId === rec.candidate.id;
                return (
                  <div
                    key={rec.candidate.id}
                    className={cn(
                      "rounded-lg border p-4 space-y-3",
                      rec.eligible
                        ? "border-slate-200 bg-white"
                        : "border-slate-200 bg-slate-50/80 opacity-80",
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <MemberAvatar
                          name={rec.candidate.fullName}
                          photos={rec.candidate.photos}
                          size="md"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="text-sm font-semibold text-slate-900">
                              {rec.candidate.fullName}
                            </p>
                            <TierBadge tier={rec.candidate.tier} />
                            {!rec.eligible && rec.exclusionReason ? (
                              <Badge tone="rose">
                                <Ban className="h-3 w-3" />
                                {rec.exclusionReason}
                              </Badge>
                            ) : null}
                          </div>
                          <p className="text-xs text-slate-500">
                            {rec.candidate.age} &middot; {rec.candidate.city} &middot;{" "}
                            {rec.candidate.occupation}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold tabular-nums text-slate-900">
                        {rec.compatibilityScore}%
                      </span>
                    </div>

                    <div className="space-y-1 text-xs">
                      {rec.reasons.slice(0, 3).map((reason) => (
                        <p
                          key={reason}
                          className="flex items-center gap-1.5 text-slate-700"
                        >
                          <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          {reason}
                        </p>
                      ))}
                      {rec.incompatibilities.map((gap) => (
                        <p
                          key={gap}
                          className="flex items-center gap-1.5 text-amber-700"
                        >
                          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                          {gap}
                        </p>
                      ))}
                    </div>

                    {rec.eligible ? (
                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                        {isConfirming ? (
                          <>
                            <span className="text-xs text-slate-600 mr-auto">
                              Send Stage 1 intro email to {member.fullName}?
                            </span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setConfirmIntroTargetId(null)}
                            >
                              Cancel
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => {
                                const created = initiateIntroduction(
                                  member.id,
                                  rec.candidate.id,
                                  rec.compatibilityScore,
                                  rec.reasons.slice(0, 2).join("; "),
                                );
                                setConfirmIntroTargetId(null);
                                onClose();
                                router.push(
                                  `/introductions?focus=${created.id}`,
                                );
                              }}
                            >
                              <Send className="h-3.5 w-3.5" />
                              Confirm &amp; Send
                            </Button>
                          </>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() =>
                              setConfirmIntroTargetId(rec.candidate.id)
                            }
                          >
                            <HeartHandshake className="h-3.5 w-3.5" />
                            Initiate Introduction
                          </Button>
                        )}
                      </div>
                    ) : null}
                  </div>
                );
              })
            )}
            <div className="pt-1 text-right">
              <Link
                href={`/recommendations?memberId=${member.id}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:underline"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Open Full Matchmaking View
              </Link>
            </div>
          </div>
        ) : null}

        {/* Tab 3: Intro History & Notes */}
        {activeTab === "history" ? (
          <div className="space-y-6">
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Introduction History
              </h3>
              {history.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No introductions recorded for this member yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-200 rounded-lg border border-slate-200">
                  {history.map((intro) => {
                    const otherId =
                      intro.firstMemberId === member.id
                        ? intro.secondMemberId
                        : intro.firstMemberId;
                    const other = memberById.get(otherId);
                    return (
                      <div
                        key={intro.id}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-medium text-slate-900">
                            {other?.fullName ?? "Member"}{" "}
                            <span className="font-mono text-slate-400">
                              ({intro.referenceCode})
                            </span>
                          </p>
                          <p className="text-slate-500">
                            Sent {formatDateTime(intro.createdAt)}
                            {intro.firstMemberRespondedAt
                              ? ` · 1st: ${intro.firstMemberResponse?.toUpperCase()}`
                              : ""}
                            {intro.secondMemberRespondedAt
                              ? ` · 2nd: ${intro.secondMemberResponse?.toUpperCase()}`
                              : ""}
                          </p>
                        </div>
                        <IntroductionStatusBadge status={intro.status} />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Internal Matchmaker Notes
              </h3>
              <form onSubmit={handleNoteSubmit} className="space-y-2">
                <div className="flex gap-2">
                  <select
                    value={noteCategory}
                    onChange={(e) =>
                      setNoteCategory(e.target.value as MemberNote["category"])
                    }
                    aria-label="Note category"
                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="general">General</option>
                    <option value="intake">Intake</option>
                    <option value="preference">Preference</option>
                    <option value="feedback">Feedback</option>
                  </select>
                  <input
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    placeholder="Add internal note for matchmakers..."
                    className="flex-1 rounded-md border border-slate-200 px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                  />
                  <Button type="submit" size="sm">
                    Save
                  </Button>
                </div>
              </form>

              {member.notes.length === 0 ? (
                <p className="text-xs text-slate-500">No notes yet.</p>
              ) : (
                <div className="space-y-2">
                  {member.notes.map((note) => (
                    <div
                      key={note.id}
                      className="rounded-md border border-slate-200 bg-slate-50/60 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between text-slate-500 mb-1">
                        <span className="font-medium text-slate-700 capitalize">
                          {note.authorName} &middot; {note.category}
                        </span>
                        <span>{formatDate(note.createdAt)}</span>
                      </div>
                      <p className="text-slate-700">{note.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </SlideOverDrawer>
  );
}
