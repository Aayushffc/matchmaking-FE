import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { calculateAge } from "@/lib/utils";
import type {
  ActivityLog,
  Introduction,
  IntroductionEvent,
  Member,
  MemberNote,
  MemberPhoto,
  PairExclusion,
} from "@/types/domain";

const BUCKET = "member-photos";

async function requireStaffSession() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function GET() {
  const user = await requireStaffSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ schemaReady: false });
  }

  const { data: membersRows, error: membersErr } = await admin
    .from("members")
    .select("*")
    .order("created_at", { ascending: false });

  if (membersErr) {
    // Table not created yet (e.g., PGRST205 / 42P01)
    return NextResponse.json({ schemaReady: false });
  }

  const [
    { data: photosRows },
    { data: notesRows },
    { data: introRows },
    { data: eventRows },
    { data: exclusionRows },
    { data: activityRows },
  ] = await Promise.all([
    admin.from("member_photos").select("*").order("display_order"),
    admin.from("member_notes").select("*").order("created_at", { ascending: false }),
    admin.from("introductions").select("*").order("created_at", { ascending: false }),
    admin.from("introduction_events").select("*").order("created_at", { ascending: true }),
    admin.from("pair_exclusions").select("*").order("created_at", { ascending: false }),
    admin.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(30),
  ]);

  // Batch generate signed URLs for private member photos
  const storagePaths = (photosRows ?? [])
    .map((p) => p.storage_path as string)
    .filter(Boolean);
  const signedMap = new Map<string, string>();
  if (storagePaths.length > 0) {
    const { data: signedList } = await admin.storage
      .from(BUCKET)
      .createSignedUrls(storagePaths, 60 * 60);
    for (const item of signedList ?? []) {
      if (item.path && item.signedUrl) {
        signedMap.set(item.path, item.signedUrl);
      }
    }
  }

  const photosByMember = new Map<string, MemberPhoto[]>();
  for (const row of photosRows ?? []) {
    const list = photosByMember.get(row.member_id) ?? [];
    list.push({
      id: row.id,
      memberId: row.member_id,
      storagePath: row.storage_path,
      url: signedMap.get(row.storage_path) ?? "",
      isPrimary: row.is_primary,
      displayOrder: row.display_order,
      caption: row.caption ?? undefined,
      createdAt: row.created_at,
    });
    photosByMember.set(row.member_id, list);
  }

  const notesByMember = new Map<string, MemberNote[]>();
  for (const row of notesRows ?? []) {
    const list = notesByMember.get(row.member_id) ?? [];
    list.push({
      id: row.id,
      memberId: row.member_id,
      authorName: row.author_name,
      category: row.category as MemberNote["category"],
      content: row.content,
      isPinned: row.is_pinned,
      createdAt: row.created_at,
    });
    notesByMember.set(row.member_id, list);
  }

  const members: Member[] = (membersRows ?? []).map((row) => ({
    id: row.id,
    memberCode: row.member_code,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone ?? undefined,
    dateOfBirth: row.date_of_birth,
    age: calculateAge(row.date_of_birth),
    gender: row.gender as Member["gender"],
    seekingGenders: (row.seeking_genders ?? []) as Member["seekingGenders"],
    city: row.city,
    stateOrRegion: row.state_or_region ?? undefined,
    country: row.country,
    occupation: row.occupation ?? "",
    company: row.company ?? undefined,
    education: row.education ?? "",
    heightCm: row.height_cm ?? undefined,
    maritalStatus: row.marital_status,
    hasChildren: row.has_children,
    wantsChildren: row.wants_children as Member["wantsChildren"],
    religion: row.religion ?? undefined,
    smoking: row.smoking as Member["smoking"],
    status: row.status,
    bio: row.bio,
    interests: row.interests ?? [],
    valuesTags: row.values_tags ?? [],
    preferences: {
      ageMin: row.pref_age_min,
      ageMax: row.pref_age_max,
      locations: row.pref_locations ?? [],
      educationMin: row.pref_education_min ?? undefined,
      wantsChildren: row.pref_wants_children,
      smokingAcceptable: row.pref_smoking_acceptable,
      dealbreakers: row.dealbreakers ?? [],
    },
    photos: photosByMember.get(row.id) ?? [],
    notes: notesByMember.get(row.id) ?? [],
    assignedMatchmakerName: "Staff Matchmaker",
    lastIntroducedAt: row.last_introduced_at ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));

  const eventsByIntro = new Map<string, IntroductionEvent[]>();
  for (const row of eventRows ?? []) {
    const list = eventsByIntro.get(row.introduction_id) ?? [];
    list.push({
      id: row.id,
      introductionId: row.introduction_id,
      eventType: row.event_type as IntroductionEvent["eventType"],
      actorLabel: row.actor_label,
      description: row.description,
      createdAt: row.created_at,
    });
    eventsByIntro.set(row.introduction_id, list);
  }

  const introductions: Introduction[] = (introRows ?? []).map((row) => ({
    id: row.id,
    referenceCode: row.reference_code,
    firstMemberId: row.first_member_id,
    secondMemberId: row.second_member_id,
    matchmakerName: "Staff Matchmaker",
    compatibilityScore: row.compatibility_score,
    compatibilitySummary: row.compatibility_summary,
    status: row.status,
    firstMemberResponse: row.first_member_response ?? undefined,
    firstMemberRespondedAt: row.first_member_responded_at ?? undefined,
    secondMemberResponse: row.second_member_response ?? undefined,
    secondMemberRespondedAt: row.second_member_responded_at ?? undefined,
    firstMemberNotifiedOfDecline: row.first_member_notified_of_decline,
    matchmakerNotifiedOfAcceptance: row.matchmaker_notified_of_acceptance,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    events: eventsByIntro.get(row.id) ?? [],
  }));

  const exclusions: PairExclusion[] = (exclusionRows ?? []).map((row) => ({
    id: row.id,
    memberAId: row.member_a_id,
    memberBId: row.member_b_id,
    reason: row.reason as PairExclusion["reason"],
    introductionId: row.introduction_id ?? undefined,
    createdAt: row.created_at,
  }));

  const activityLogs: ActivityLog[] = (activityRows ?? []).map((row) => ({
    id: row.id,
    actionType: row.action_type as ActivityLog["actionType"],
    title: row.title,
    description: row.description,
    actorName: row.actor_name,
    memberId: row.member_id ?? undefined,
    introductionId: row.introduction_id ?? undefined,
    createdAt: row.created_at,
  }));

  return NextResponse.json({
    schemaReady: true,
    members,
    introductions,
    exclusions,
    activityLogs,
  });
}

export async function POST(request: NextRequest) {
  const user = await requireStaffSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ persisted: false });
  }

  const body = (await request.json()) as {
    action: string;
    payload: Record<string, unknown>;
  };

  try {
    if (body.action === "add_member") {
      const m = body.payload.member as Member;
      const { error } = await admin.from("members").insert({
        id: m.id,
        member_code: m.memberCode,
        full_name: m.fullName,
        email: m.email,
        phone: m.phone ?? null,
        date_of_birth: m.dateOfBirth,
        gender: m.gender,
        seeking_genders: m.seekingGenders,
        city: m.city,
        state_or_region: m.stateOrRegion ?? null,
        country: m.country,
        occupation: m.occupation,
        company: m.company ?? null,
        education: m.education,
        marital_status: m.maritalStatus,
        has_children: m.hasChildren,
        wants_children: m.wantsChildren,
        smoking: m.smoking,
        status: m.status,
        bio: m.bio,
        interests: m.interests,
        values_tags: m.valuesTags,
        pref_age_min: m.preferences.ageMin,
        pref_age_max: m.preferences.ageMax,
        pref_locations: m.preferences.locations,
        pref_wants_children: m.preferences.wantsChildren,
        pref_smoking_acceptable: m.preferences.smokingAcceptable,
        dealbreakers: m.preferences.dealbreakers,
      });
      if (error) {
        return NextResponse.json({ persisted: false, error: error.message });
      }
      const activity = body.payload.activity as ActivityLog | undefined;
      if (activity) {
        await admin.from("activity_logs").insert({
          id: activity.id,
          action_type: activity.actionType,
          title: activity.title,
          description: activity.description,
          actor_name: activity.actorName,
          member_id: m.id,
        });
      }
      return NextResponse.json({ persisted: true });
    }

    if (body.action === "update_member") {
      const { memberId, patch } = body.payload as {
        memberId: string;
        patch: Partial<Member>;
      };
      const dbPatch: Record<string, unknown> = {};
      if (patch.fullName !== undefined) dbPatch.full_name = patch.fullName;
      if (patch.status !== undefined) dbPatch.status = patch.status;
      if (patch.city !== undefined) dbPatch.city = patch.city;
      if (patch.occupation !== undefined) dbPatch.occupation = patch.occupation;
      if (patch.bio !== undefined) dbPatch.bio = patch.bio;
      if (patch.preferences !== undefined) {
        dbPatch.pref_age_min = patch.preferences.ageMin;
        dbPatch.pref_age_max = patch.preferences.ageMax;
        dbPatch.pref_locations = patch.preferences.locations;
        dbPatch.dealbreakers = patch.preferences.dealbreakers;
      }
      const { error } = await admin
        .from("members")
        .update(dbPatch)
        .eq("id", memberId);
      return NextResponse.json({ persisted: !error, error: error?.message });
    }

    if (body.action === "add_note") {
      const note = body.payload.note as MemberNote;
      const { error } = await admin.from("member_notes").insert({
        id: note.id,
        member_id: note.memberId,
        author_name: note.authorName,
        category: note.category,
        content: note.content,
        is_pinned: note.isPinned,
      });
      return NextResponse.json({ persisted: !error, error: error?.message });
    }

    if (body.action === "add_photo") {
      const photo = body.payload.photo as MemberPhoto;
      if (photo.isPrimary) {
        await admin
          .from("member_photos")
          .update({ is_primary: false })
          .eq("member_id", photo.memberId);
      }
      const { error } = await admin.from("member_photos").insert({
        id: photo.id,
        member_id: photo.memberId,
        storage_path: photo.storagePath ?? "",
        is_primary: photo.isPrimary,
        display_order: photo.displayOrder,
        caption: photo.caption ?? null,
      });
      return NextResponse.json({ persisted: !error, error: error?.message });
    }

    if (body.action === "initiate_introduction") {
      const intro = body.payload.introduction as Introduction;
      const activity = body.payload.activity as ActivityLog | undefined;
      const { error } = await admin.from("introductions").insert({
        id: intro.id,
        reference_code: intro.referenceCode,
        first_member_id: intro.firstMemberId,
        second_member_id: intro.secondMemberId,
        compatibility_score: intro.compatibilityScore,
        compatibility_summary: intro.compatibilitySummary,
        status: intro.status,
        expires_at: intro.expiresAt,
      });
      if (!error && intro.events.length > 0) {
        await admin.from("introduction_events").insert(
          intro.events.map((evt) => ({
            id: evt.id,
            introduction_id: intro.id,
            event_type: evt.eventType,
            actor_label: evt.actorLabel,
            description: evt.description,
          })),
        );
      }
      if (!error && activity) {
        await admin.from("activity_logs").insert({
          id: activity.id,
          action_type: activity.actionType,
          title: activity.title,
          description: activity.description,
          actor_name: activity.actorName,
          member_id: activity.memberId ?? null,
          introduction_id: intro.id,
        });
      }
      return NextResponse.json({ persisted: !error, error: error?.message });
    }

    if (body.action === "update_introduction") {
      const intro = body.payload.introduction as Introduction;
      const newEvents = (body.payload.newEvents as IntroductionEvent[]) ?? [];
      const newExclusion = body.payload.exclusion as PairExclusion | undefined;
      const activity = body.payload.activity as ActivityLog | undefined;

      const { error } = await admin
        .from("introductions")
        .update({
          status: intro.status,
          first_member_response: intro.firstMemberResponse ?? null,
          first_member_responded_at: intro.firstMemberRespondedAt ?? null,
          second_member_response: intro.secondMemberResponse ?? null,
          second_member_responded_at: intro.secondMemberRespondedAt ?? null,
          first_member_notified_of_decline: intro.firstMemberNotifiedOfDecline,
          matchmaker_notified_of_acceptance:
            intro.matchmakerNotifiedOfAcceptance,
        })
        .eq("id", intro.id);

      if (!error && newEvents.length > 0) {
        await admin.from("introduction_events").insert(
          newEvents.map((evt) => ({
            id: evt.id,
            introduction_id: intro.id,
            event_type: evt.eventType,
            actor_label: evt.actorLabel,
            description: evt.description,
          })),
        );
      }

      if (!error && newExclusion) {
        const [a, b] =
          newExclusion.memberAId < newExclusion.memberBId
            ? [newExclusion.memberAId, newExclusion.memberBId]
            : [newExclusion.memberBId, newExclusion.memberAId];
        await admin.from("pair_exclusions").upsert(
          {
            id: newExclusion.id,
            member_a_id: a,
            member_b_id: b,
            reason: newExclusion.reason,
            introduction_id: newExclusion.introductionId ?? null,
          },
          { onConflict: "member_a_id,member_b_id" },
        );
      }

      if (!error && activity) {
        await admin.from("activity_logs").insert({
          id: activity.id,
          action_type: activity.actionType,
          title: activity.title,
          description: activity.description,
          actor_name: activity.actorName,
          member_id: activity.memberId ?? null,
          introduction_id: intro.id,
        });
      }

      return NextResponse.json({ persisted: !error, error: error?.message });
    }

    if (body.action === "exclude_pair") {
      const ex = body.payload.exclusion as PairExclusion;
      const [a, b] =
        ex.memberAId < ex.memberBId
          ? [ex.memberAId, ex.memberBId]
          : [ex.memberBId, ex.memberAId];
      const { error } = await admin.from("pair_exclusions").upsert(
        {
          id: ex.id,
          member_a_id: a,
          member_b_id: b,
          reason: ex.reason,
        },
        { onConflict: "member_a_id,member_b_id" },
      );
      return NextResponse.json({ persisted: !error, error: error?.message });
    }

    return NextResponse.json({ persisted: false, error: "Unknown action" });
  } catch (err) {
    return NextResponse.json(
      {
        persisted: false,
        error: err instanceof Error ? err.message : "Database request failed",
      },
      { status: 500 },
    );
  }
}
