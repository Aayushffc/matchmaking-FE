"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, UserPlus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { usePlatform } from "@/components/providers/platform-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageTransition } from "@/components/ui/motion";
import type { MatchmakingTier, MemberStatus } from "@/types/domain";

export default function NewMemberPage() {
  const router = useRouter();
  const { addMember, currentStaff } = usePlatform();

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
  const [company, setCompany] = useState("");
  const [education, setEducation] = useState("");
  const [wantsChildren, setWantsChildren] = useState<"yes" | "no" | "open">("yes");
  const [smoking, setSmoking] = useState<"non_smoker" | "social" | "smoker">("non_smoker");
  const [tier, setTier] = useState<MatchmakingTier>("signature");
  const [status, setStatus] = useState<MemberStatus>("available");
  const [bio, setBio] = useState("");
  const [interestsRaw, setInterestsRaw] = useState("");
  const [valuesRaw, setValuesRaw] = useState("");
  const [dealbreakersRaw, setDealbreakersRaw] = useState("Smoker");
  const [ageMin, setAgeMin] = useState(28);
  const [ageMax, setAgeMax] = useState(42);
  const [prefLocationsRaw, setPrefLocationsRaw] = useState("");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const parsedLocations = prefLocationsRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const created = addMember({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      dateOfBirth,
      gender,
      seekingGenders: [seekingGender],
      city: city.trim(),
      country: "United States",
      occupation: occupation.trim(),
      company: company.trim() || undefined,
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
        locations: parsedLocations.length > 0 ? parsedLocations : [city.trim()],
        wantsChildren,
        smokingAcceptable: smoking === "smoker",
        dealbreakers: dealbreakersRaw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      },
      assignedMatchmakerName: currentStaff.fullName,
    });

    router.push(`/members?memberId=${created.id}`);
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
          title="Add Member Profile"
          description="Create a member dossier with demographics, matchmaking tier, hard requirements, and soft preferences."
        />
      </div>

      <Card className="max-w-3xl">
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                  Company
                </label>
                <input
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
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
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Preferred Age Min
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
                  Preferred Age Max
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Preferred Locations (comma-separated)
                </label>
                <input
                  value={prefLocationsRaw}
                  onChange={(e) => setPrefLocationsRaw(e.target.value)}
                  placeholder="New York, Boston, Relocation Open"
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
                  placeholder="Architecture, Tennis, Literature"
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
                  placeholder="Integrity, Family-Oriented, Curiosity"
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
              <Button type="submit">
                <UserPlus className="h-4 w-4" />
                Save Member Profile
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageTransition>
  );
}
