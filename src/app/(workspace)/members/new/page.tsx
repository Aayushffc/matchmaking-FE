"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ImagePlus, Star, Trash2, UserPlus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { usePlatform } from "@/components/providers/platform-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageTransition } from "@/components/ui/motion";
import type { MatchmakingTier, MemberStatus } from "@/types/domain";

interface StagedPhoto {
  id: string;
  file: File;
  previewUrl: string;
  isPrimary: boolean;
}

export default function NewMemberPage() {
  const router = useRouter();
  const { addMember, addMemberPhoto, currentStaff } = usePlatform();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("1991-06-15");
  const [gender, setGender] = useState<"Woman" | "Man" | "Non-binary">("Woman");
  const [seekingGender, setSeekingGender] = useState<
    "Woman" | "Man" | "Non-binary"
  >("Man");
  const [city, setCity] = useState("New York");
  const [occupation, setOccupation] = useState("");
  const [education, setEducation] = useState("");
  const [wantsChildren, setWantsChildren] = useState<"yes" | "no" | "open">(
    "yes",
  );
  const [smoking, setSmoking] = useState<"non_smoker" | "social" | "smoker">(
    "non_smoker",
  );
  const [tier, setTier] = useState<MatchmakingTier>("signature");
  const [status, setStatus] = useState<MemberStatus>("available");
  const [bio, setBio] = useState("");
  const [interestsRaw, setInterestsRaw] = useState("");
  const [valuesRaw, setValuesRaw] = useState("");
  const [dealbreakersRaw, setDealbreakersRaw] = useState("Smoker");
  const [ageMin, setAgeMin] = useState(28);
  const [ageMax, setAgeMax] = useState(42);
  const [prefLocationsRaw, setPrefLocationsRaw] = useState("");
  const [stagedPhotos, setStagedPhotos] = useState<StagedPhoto[]>([]);
  const [submitting, setSubmitting] = useState(false);

  function handleSelectPhotos(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setStagedPhotos((prev) => {
      const hasPrimary = prev.some((p) => p.isPrimary);
      const next = files.map((file, idx) => ({
        id: crypto.randomUUID(),
        file,
        previewUrl: URL.createObjectURL(file),
        isPrimary: !hasPrimary && idx === 0,
      }));
      return [...prev, ...next];
    });
    e.target.value = "";
  }

  function setPrimaryPhoto(id: string) {
    setStagedPhotos((prev) =>
      prev.map((p) => ({ ...p, isPrimary: p.id === id })),
    );
  }

  function removePhoto(id: string) {
    setStagedPhotos((prev) => {
      const remaining = prev.filter((p) => p.id !== id);
      if (remaining.length > 0 && !remaining.some((p) => p.isPrimary)) {
        remaining[0] = { ...remaining[0], isPrimary: true };
      }
      return remaining;
    });
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);

    try {
      const parsedLocations = prefLocationsRaw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const created = await addMember({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        dateOfBirth,
        gender,
        seekingGenders: [seekingGender],
        city: city.trim(),
        country: "United States",
        occupation: occupation.trim(),
        education: education.trim(),
        maritalStatus: "Single, never married",
        hasChildren: false,
        wantsChildren,
        smoking,
        tier,
        status,
        bio: bio.trim(),
        interests: interestsRaw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        valuesTags: valuesRaw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        preferences: {
          ageMin,
          ageMax,
          locations:
            parsedLocations.length > 0 ? parsedLocations : [city.trim()],
          wantsChildren,
          smokingAcceptable: smoking === "smoker",
          dealbreakers: dealbreakersRaw
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        },
        assignedMatchmakerName: currentStaff.fullName,
      });

      for (let i = 0; i < stagedPhotos.length; i++) {
        const item = stagedPhotos[i];
        try {
          const formData = new FormData();
          formData.append("file", item.file);
          formData.append("memberId", created.id);

          const res = await fetch("/api/photos/upload", {
            method: "POST",
            body: formData,
          });
          const data = await res.json();

          if (res.ok && data.signedUrl) {
            addMemberPhoto(created.id, {
              url: data.signedUrl,
              storagePath: data.storagePath,
              isPrimary: item.isPrimary,
              displayOrder: i,
              caption: item.file.name,
            });
          } else {
            addMemberPhoto(created.id, {
              url: item.previewUrl,
              isPrimary: item.isPrimary,
              displayOrder: i,
              caption: item.file.name,
            });
          }
        } catch {
          addMemberPhoto(created.id, {
            url: item.previewUrl,
            isPrimary: item.isPrimary,
            displayOrder: i,
            caption: item.file.name,
          });
        }
      }

      router.push(`/members?memberId=${created.id}`);
    } finally {
      setSubmitting(false);
    }
  }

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
          eyebrow="Onboarding"
          title="Add Member"
          description="Create a member dossier, upload profile photographs, and set matching criteria."
        />
      </div>

      <Card className="max-w-3xl">
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Profile Photographs */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Profile Photographs
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                  <ImagePlus className="h-3.5 w-3.5" />
                  Select Photos
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleSelectPhotos}
                    className="hidden"
                  />
                </label>
              </div>

              {stagedPhotos.length === 0 ? (
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-4 py-6 text-center hover:bg-slate-50 transition-colors">
                  <ImagePlus className="h-5 w-5 text-slate-400" />
                  <p className="mt-1.5 text-xs font-medium text-slate-700">
                    Click to attach profile photographs
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    JPEG, PNG, or WebP · Stored privately in Supabase Storage
                  </p>
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleSelectPhotos}
                    className="hidden"
                  />
                </label>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {stagedPhotos.map((photo) => (
                    <div
                      key={photo.id}
                      className="overflow-hidden rounded-lg border border-slate-200 bg-white"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.previewUrl}
                        alt={photo.file.name}
                        className="h-28 w-full object-cover"
                      />
                      <div className="flex items-center justify-between px-2 py-1.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => setPrimaryPhoto(photo.id)}
                          className={`inline-flex items-center gap-1 cursor-pointer font-medium ${
                            photo.isPrimary
                              ? "text-slate-900"
                              : "text-slate-400 hover:text-slate-700"
                          }`}
                        >
                          <Star
                            className={`h-3 w-3 ${
                              photo.isPrimary ? "fill-slate-900" : ""
                            }`}
                          />
                          {photo.isPrimary ? "Primary" : "Set Primary"}
                        </button>
                        <button
                          type="button"
                          onClick={() => removePhoto(photo.id)}
                          aria-label="Remove photo"
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Core Identity & Status */}
            <div className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Full Name *
                </label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Phone
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Date of Birth *
                </label>
                <input
                  type="date"
                  required
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Gender
                </label>
                <select
                  value={gender}
                  onChange={(e) =>
                    setGender(e.target.value as "Woman" | "Man" | "Non-binary")
                  }
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="Woman">Woman</option>
                  <option value="Man">Man</option>
                  <option value="Non-binary">Non-binary</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Seeking
                </label>
                <select
                  value={seekingGender}
                  onChange={(e) =>
                    setSeekingGender(
                      e.target.value as "Woman" | "Man" | "Non-binary",
                    )
                  }
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="Man">Man</option>
                  <option value="Woman">Woman</option>
                  <option value="Non-binary">Non-binary</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  City *
                </label>
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Occupation *
                </label>
                <input
                  required
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Education
                </label>
                <input
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Matchmaking Tier
                </label>
                <select
                  value={tier}
                  onChange={(e) => setTier(e.target.value as MatchmakingTier)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="bespoke">Bespoke</option>
                  <option value="premier">Premier</option>
                  <option value="signature">Signature</option>
                  <option value="essential">Essential</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Availability Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as MemberStatus)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="available">Available</option>
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Wants Children
                </label>
                <select
                  value={wantsChildren}
                  onChange={(e) =>
                    setWantsChildren(e.target.value as "yes" | "no" | "open")
                  }
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                  <option value="open">Open</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Smoking
                </label>
                <select
                  value={smoking}
                  onChange={(e) =>
                    setSmoking(
                      e.target.value as "non_smoker" | "social" | "smoker",
                    )
                  }
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="non_smoker">Non-smoker</option>
                  <option value="social">Social</option>
                  <option value="smoker">Smoker</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Pref Age Min
                  </label>
                  <input
                    type="number"
                    min={21}
                    max={80}
                    value={ageMin}
                    onChange={(e) => setAgeMin(Number(e.target.value))}
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Pref Age Max
                  </label>
                  <input
                    type="number"
                    min={21}
                    max={85}
                    value={ageMax}
                    onChange={(e) => setAgeMax(Number(e.target.value))}
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Preferences & Summary */}
            <div className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Preferred Locations (comma-separated)
                </label>
                <input
                  value={prefLocationsRaw}
                  onChange={(e) => setPrefLocationsRaw(e.target.value)}
                  placeholder="New York, Boston"
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Dealbreakers (comma-separated)
                </label>
                <input
                  value={dealbreakersRaw}
                  onChange={(e) => setDealbreakersRaw(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Interests (comma-separated)
                </label>
                <input
                  value={interestsRaw}
                  onChange={(e) => setInterestsRaw(e.target.value)}
                  placeholder="Architecture, Tennis, Travel"
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Core Values (comma-separated)
                </label>
                <input
                  value={valuesRaw}
                  onChange={(e) => setValuesRaw(e.target.value)}
                  placeholder="Integrity, Family-Oriented"
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Profile Summary
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Link href="/members">
                <Button variant="outline">Cancel</Button>
              </Link>
              <Button type="submit" disabled={submitting}>
                <UserPlus className="h-4 w-4" />
                {submitting ? "Saving..." : "Save Member Profile"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageTransition>
  );
}
