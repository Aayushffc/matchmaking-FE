import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnv() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) {
    throw new Error(".env.local not found in project root.");
  }
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  const env = {};
  for (const line of lines) {
    if (!line || line.trim().startsWith("#") || !line.includes("=")) continue;
    const idx = line.indexOf("=");
    env[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
  }
  return env;
}

const env = loadEnv();
const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  throw new Error(
    "NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env.local",
  );
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const SAMPLE_MEMBERS = [
  {
    id: "11111111-1111-4111-8111-111111111001",
    member_code: "CND-1042",
    full_name: "Elena Rostova",
    email: "elena.rostova@example.com",
    phone: "+1 (212) 555-0148",
    date_of_birth: "1992-04-18",
    gender: "Woman",
    seeking_genders: ["Man"],
    city: "New York",
    state_or_region: "NY",
    country: "United States",
    occupation: "Principal Architect",
    company: "Studio Meridian",
    education: "M.Arch, Columbia University",
    marital_status: "Single, never married",
    has_children: false,
    wants_children: "yes",
    smoking: "non_smoker",
    tier: "bespoke",
    status: "available",
    bio: "Architectural designer leading cultural and residential commissions in Manhattan. Enjoys chamber music, alpine hiking, and unhurried Sunday dinners.",
    interests: [
      "Architecture & Design",
      "Classical Music",
      "Alpine Hiking",
      "Contemporary Art",
      "Culinary Arts",
    ],
    values_tags: [
      "Intellectual Curiosity",
      "Family-Oriented",
      "Integrity",
      "Active Lifestyle",
    ],
    pref_age_min: 32,
    pref_age_max: 44,
    pref_locations: ["New York", "Boston", "Relocation Open"],
    pref_wants_children: "yes",
    pref_smoking_acceptable: false,
    dealbreakers: ["Smoker"],
    photoFile: "member-1.jpg",
    photoCaption: "Natural daylight headshot — cream blazer",
  },
  {
    id: "11111111-1111-4111-8111-111111111002",
    member_code: "CND-1047",
    full_name: "Julian Mercer",
    email: "julian.mercer@example.com",
    phone: "+1 (646) 555-0192",
    date_of_birth: "1988-09-04",
    gender: "Man",
    seeking_genders: ["Woman"],
    city: "New York",
    state_or_region: "NY",
    country: "United States",
    occupation: "Managing Partner",
    company: "Northbridge Ventures",
    education: "MBA, Wharton School",
    marital_status: "Single, never married",
    has_children: false,
    wants_children: "yes",
    smoking: "non_smoker",
    tier: "bespoke",
    status: "available",
    bio: "Climate-tech investor who spends weekends sailing Long Island Sound or exploring modern sculpture galleries. Looking for a grounded partner to build a family with.",
    interests: [
      "Contemporary Art",
      "Sailing",
      "Architecture & Design",
      "Culinary Arts",
      "Endurance Running",
    ],
    values_tags: [
      "Family-Oriented",
      "Intellectual Curiosity",
      "Integrity",
      "Emotional Maturity",
    ],
    pref_age_min: 30,
    pref_age_max: 39,
    pref_locations: ["New York", "Greenwich"],
    pref_wants_children: "yes",
    pref_smoking_acceptable: false,
    dealbreakers: ["Smoker"],
    photoFile: "member-2.jpg",
    photoCaption: "Studio daylight portrait",
  },
  {
    id: "11111111-1111-4111-8111-111111111003",
    member_code: "CND-1051",
    full_name: "Priya Natarajan",
    email: "priya.natarajan@example.com",
    phone: "+1 (415) 555-0133",
    date_of_birth: "1993-02-14",
    gender: "Woman",
    seeking_genders: ["Man"],
    city: "San Francisco",
    state_or_region: "CA",
    country: "United States",
    occupation: "Director of Product Design",
    company: "Helios Robotics",
    education: "MS, Stanford University",
    marital_status: "Single, never married",
    has_children: false,
    wants_children: "open",
    smoking: "non_smoker",
    tier: "premier",
    status: "active",
    bio: "Design leader balancing hardware innovation with weekend ceramics and coastal trail runs in Marin. Appreciates dry humor, curiosity, and kindness.",
    interests: [
      "Ceramics",
      "Trail Running",
      "Architecture & Design",
      "Specialty Coffee",
      "Documentary Film",
    ],
    values_tags: [
      "Intellectual Curiosity",
      "Kindness",
      "Authenticity",
      "Active Lifestyle",
    ],
    pref_age_min: 31,
    pref_age_max: 42,
    pref_locations: ["San Francisco", "New York", "Relocation Open"],
    pref_wants_children: "open",
    pref_smoking_acceptable: false,
    dealbreakers: ["Smoker"],
    photoFile: "member-3.jpg",
    photoCaption: "Indoor daylight portrait",
  },
  {
    id: "11111111-1111-4111-8111-111111111004",
    member_code: "CND-1059",
    full_name: "Sebastian Lindqvist",
    email: "sebastian.lindqvist@example.com",
    phone: "+1 (212) 555-0164",
    date_of_birth: "1987-11-22",
    gender: "Man",
    seeking_genders: ["Woman"],
    city: "New York",
    state_or_region: "NY",
    country: "United States",
    occupation: "Attending Cardiologist",
    company: "Mount Sinai Heart",
    education: "MD, Johns Hopkins University",
    marital_status: "Divorced, no children",
    has_children: false,
    wants_children: "yes",
    smoking: "non_smoker",
    tier: "premier",
    status: "available",
    bio: "Academic physician originally from Stockholm. Plays cello in a chamber quartet, cooks Nordic-Mediterranean fusion, and runs Central Park every morning.",
    interests: [
      "Classical Music",
      "Culinary Arts",
      "Endurance Running",
      "Alpine Hiking",
      "Literature",
    ],
    values_tags: [
      "Family-Oriented",
      "Integrity",
      "Intellectual Curiosity",
      "Service",
    ],
    pref_age_min: 30,
    pref_age_max: 39,
    pref_locations: ["New York", "Boston"],
    pref_wants_children: "yes",
    pref_smoking_acceptable: false,
    dealbreakers: ["Smoker"],
    photoFile: "member-4.jpg",
    photoCaption: "Natural daylight headshot",
  },
  {
    id: "11111111-1111-4111-8111-111111111005",
    member_code: "CND-1064",
    full_name: "Claire Lin",
    email: "claire.lin@example.com",
    phone: "+1 (212) 555-0175",
    date_of_birth: "1991-06-11",
    gender: "Woman",
    seeking_genders: ["Man"],
    city: "New York",
    state_or_region: "NY",
    country: "United States",
    occupation: "Senior Counsel",
    company: "Vanguard Media Group",
    education: "JD, Yale Law School",
    marital_status: "Single, never married",
    has_children: false,
    wants_children: "yes",
    smoking: "non_smoker",
    tier: "bespoke",
    status: "available",
    bio: "Media and IP attorney with a fondness for indie cinema, modern art museums, and weekend tennis matches in Brooklyn.",
    interests: [
      "Contemporary Art",
      "Tennis",
      "Documentary Film",
      "Culinary Arts",
      "Literature",
    ],
    values_tags: [
      "Intellectual Curiosity",
      "Emotional Maturity",
      "Family-Oriented",
      "Humor",
    ],
    pref_age_min: 32,
    pref_age_max: 43,
    pref_locations: ["New York", "Chicago"],
    pref_wants_children: "yes",
    pref_smoking_acceptable: false,
    dealbreakers: ["Smoker"],
    photoFile: "member-5.jpg",
    photoCaption: "Daylight interior portrait",
  },
  {
    id: "11111111-1111-4111-8111-111111111006",
    member_code: "CND-1072",
    full_name: "Daniel Brooks",
    email: "daniel.brooks@example.com",
    phone: "+1 (312) 555-0185",
    date_of_birth: "1989-01-29",
    gender: "Man",
    seeking_genders: ["Woman"],
    city: "Chicago",
    state_or_region: "IL",
    country: "United States",
    occupation: "Founder & CEO",
    company: "Lakefront Logistics",
    education: "BA, Northwestern University",
    marital_status: "Single, never married",
    has_children: false,
    wants_children: "yes",
    smoking: "non_smoker",
    tier: "signature",
    status: "available",
    bio: "Built a supply chain analytics platform over the past eight years. Grounded, family-first, enjoys architectural boat tours, tennis, and live jazz.",
    interests: [
      "Tennis",
      "Jazz",
      "Architecture & Design",
      "Culinary Arts",
      "Golf",
    ],
    values_tags: [
      "Family-Oriented",
      "Reliability",
      "Generosity",
      "Active Lifestyle",
    ],
    pref_age_min: 29,
    pref_age_max: 38,
    pref_locations: ["Chicago", "New York", "Relocation Open"],
    pref_wants_children: "yes",
    pref_smoking_acceptable: false,
    dealbreakers: ["Smoker"],
    photoFile: "member-6.jpg",
    photoCaption: "Natural daylight headshot",
  },
];

const SAMPLE_NOTES = [
  {
    id: "22222222-2222-4222-8222-222222221001",
    member_id: "11111111-1111-4111-8111-111111111001",
    author_name: "Elena Vance",
    category: "intake",
    content:
      "Warm, thoughtful, and articulate. Prefers a partner with established creative or entrepreneurial drive who values both quiet evenings and travel.",
    is_pinned: true,
  },
  {
    id: "22222222-2222-4222-8222-222222221002",
    member_id: "11111111-1111-4111-8111-111111111002",
    author_name: "Elena Vance",
    category: "preference",
    content:
      "Responsive to profiles with strong intellectual curiosity and clear long-term family intentions.",
    is_pinned: true,
  },
];

const SAMPLE_INTRODUCTIONS = [
  {
    id: "33333333-3333-4333-8333-333333331001",
    reference_code: "INT-2041",
    first_member_id: "11111111-1111-4111-8111-111111111001",
    second_member_id: "11111111-1111-4111-8111-111111111002",
    compatibility_score: 94,
    compatibility_summary:
      "Matches age & location filter; exact Bespoke tier alignment; shared interests in Architecture & Design and Contemporary Art.",
    status: "awaiting_first_response",
    first_member_notified_of_decline: false,
    matchmaker_notified_of_acceptance: false,
  },
  {
    id: "33333333-3333-4333-8333-333333331002",
    reference_code: "INT-2038",
    first_member_id: "11111111-1111-4111-8111-111111111005",
    second_member_id: "11111111-1111-4111-8111-111111111004",
    compatibility_score: 89,
    compatibility_summary:
      "Manhattan metro alignment with shared appreciation for literature, culinary arts, and family-oriented goals.",
    status: "awaiting_second_response",
    first_member_response: "yes",
    first_member_responded_at: new Date(Date.now() - 18 * 3600 * 1000).toISOString(),
    first_member_notified_of_decline: false,
    matchmaker_notified_of_acceptance: false,
  },
  {
    id: "33333333-3333-4333-8333-333333331003",
    reference_code: "INT-2031",
    first_member_id: "11111111-1111-4111-8111-111111111003",
    second_member_id: "11111111-1111-4111-8111-111111111004",
    compatibility_score: 86,
    compatibility_summary:
      "Exact Premier tier alignment; strong overlap in active lifestyle and intellectual curiosity.",
    status: "mutually_accepted",
    first_member_response: "yes",
    first_member_responded_at: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
    second_member_response: "yes",
    second_member_responded_at: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
    first_member_notified_of_decline: false,
    matchmaker_notified_of_acceptance: true,
  },
  {
    id: "33333333-3333-4333-8333-333333331004",
    reference_code: "INT-2024",
    first_member_id: "11111111-1111-4111-8111-111111111001",
    second_member_id: "11111111-1111-4111-8111-111111111006",
    compatibility_score: 76,
    compatibility_summary:
      "Cross-city pairing between New York and Chicago with shared architectural interests.",
    status: "declined",
    first_member_response: "no",
    first_member_responded_at: new Date(Date.now() - 120 * 3600 * 1000).toISOString(),
    first_member_notified_of_decline: false,
    matchmaker_notified_of_acceptance: false,
  },
];

const SAMPLE_EVENTS = [
  {
    id: "44444444-4444-4444-8444-444444441001",
    introduction_id: "33333333-3333-4333-8333-333333331001",
    event_type: "initiated",
    actor_label: "Elena Vance",
    description:
      "Selected Julian Mercer (94% compatibility) for Elena Rostova and initiated Stage 1.",
  },
  {
    id: "44444444-4444-4444-8444-444444441002",
    introduction_id: "33333333-3333-4333-8333-333333331001",
    event_type: "first_email_sent",
    actor_label: "Introduction Dispatch",
    description:
      "Delivered Julian Mercer's curated profile email to Elena Rostova.",
  },
  {
    id: "44444444-4444-4444-8444-444444441003",
    introduction_id: "33333333-3333-4333-8333-333333331002",
    event_type: "first_response_yes",
    actor_label: "Claire Lin",
    description: "Claire Lin responded Yes via secure link.",
  },
  {
    id: "44444444-4444-4444-8444-444444441004",
    introduction_id: "33333333-3333-4333-8333-333333331002",
    event_type: "second_email_sent",
    actor_label: "Introduction Dispatch",
    description:
      "Sent Claire Lin's profile dossier to Sebastian Lindqvist for Stage 2 response.",
  },
  {
    id: "44444444-4444-4444-8444-444444441005",
    introduction_id: "33333333-3333-4333-8333-333333331003",
    event_type: "matchmaker_notified_mutual",
    actor_label: "Introduction Dispatch",
    description:
      "Mutual acceptance confirmed between Priya Natarajan and Sebastian Lindqvist.",
  },
  {
    id: "44444444-4444-4444-8444-444444441006",
    introduction_id: "33333333-3333-4333-8333-333333331004",
    event_type: "pair_excluded",
    actor_label: "Exclusion Registry",
    description:
      "Elena Rostova declined Daniel Brooks; pair added to exclusion history.",
  },
];

const SAMPLE_EXCLUSION = {
  id: "55555555-5555-4555-8555-555555551001",
  member_a_id: "11111111-1111-4111-8111-111111111001",
  member_b_id: "11111111-1111-4111-8111-111111111006",
  reason: "declined",
  introduction_id: "33333333-3333-4333-8333-333333331004",
};

const SAMPLE_ACTIVITY = [
  {
    id: "66666666-6666-4666-8666-666666661001",
    action_type: "introduction_started",
    title: "Introduction INT-2041 dispatched",
    description:
      "Sent Julian Mercer's profile to Elena Rostova (94% compatibility).",
    actor_name: "Elena Vance",
    member_id: "11111111-1111-4111-8111-111111111001",
    introduction_id: "33333333-3333-4333-8333-333333331001",
  },
  {
    id: "66666666-6666-4666-8666-666666661002",
    action_type: "response_recorded",
    title: "Stage 1 accepted on INT-2038",
    description:
      "Claire Lin accepted; profile dispatched to Sebastian Lindqvist.",
    actor_name: "Claire Lin",
    member_id: "11111111-1111-4111-8111-111111111005",
    introduction_id: "33333333-3333-4333-8333-333333331002",
  },
  {
    id: "66666666-6666-4666-8666-666666661003",
    action_type: "mutual_match",
    title: "Mutual acceptance on INT-2031",
    description:
      "Priya Natarajan and Sebastian Lindqvist both responded Yes.",
    actor_name: "Introduction Dispatch",
    member_id: "11111111-1111-4111-8111-111111111003",
    introduction_id: "33333333-3333-4333-8333-333333331003",
  },
  {
    id: "66666666-6666-4666-8666-666666661004",
    action_type: "pair_excluded",
    title: "Pair excluded after decline on INT-2024",
    description:
      "Elena Rostova declined Daniel Brooks; pair added to exclusion history.",
    actor_name: "Exclusion Registry",
    member_id: "11111111-1111-4111-8111-111111111001",
    introduction_id: "33333333-3333-4333-8333-333333331004",
  },
];

async function run() {
  console.log("Seeding sample members and uploading portrait photos...");

  for (const m of SAMPLE_MEMBERS) {
    const { photoFile, photoCaption, ...memberRow } = m;
    const { error: memberErr } = await supabase
      .from("members")
      .upsert(memberRow, { onConflict: "id" });

    if (memberErr) {
      throw new Error(`Failed upserting member ${m.full_name}: ${memberErr.message}`);
    }

    const imgPath = path.resolve(
      process.cwd(),
      "public",
      "images",
      "members",
      photoFile,
    );
    const buffer = fs.readFileSync(imgPath);
    const storagePath = `seed/${m.id}/${photoFile}`;

    const { error: uploadErr } = await supabase.storage
      .from("member-photos")
      .upload(storagePath, buffer, {
        contentType: "image/jpeg",
        upsert: true,
      });

    if (uploadErr) {
      throw new Error(`Failed uploading photo for ${m.full_name}: ${uploadErr.message}`);
    }

    const photoId = `77777777-7777-4777-8777-${m.id.slice(-12)}`;
    const { error: photoRowErr } = await supabase
      .from("member_photos")
      .upsert(
        {
          id: photoId,
          member_id: m.id,
          storage_path: storagePath,
          is_primary: true,
          display_order: 0,
          caption: photoCaption,
        },
        { onConflict: "id" },
      );

    if (photoRowErr) {
      throw new Error(`Failed upserting photo row for ${m.full_name}: ${photoRowErr.message}`);
    }
  }

  const { error: notesErr } = await supabase
    .from("member_notes")
    .upsert(SAMPLE_NOTES, { onConflict: "id" });
  if (notesErr) throw new Error(`Notes error: ${notesErr.message}`);

  const { error: introErr } = await supabase
    .from("introductions")
    .upsert(SAMPLE_INTRODUCTIONS, { onConflict: "id" });
  if (introErr) throw new Error(`Introductions error: ${introErr.message}`);

  const { error: evtErr } = await supabase
    .from("introduction_events")
    .upsert(SAMPLE_EVENTS, { onConflict: "id" });
  if (evtErr) throw new Error(`Events error: ${evtErr.message}`);

  const { error: exclErr } = await supabase
    .from("pair_exclusions")
    .upsert(SAMPLE_EXCLUSION, { onConflict: "member_a_id,member_b_id" });
  if (exclErr) throw new Error(`Exclusion error: ${exclErr.message}`);

  const { error: actErr } = await supabase
    .from("activity_logs")
    .upsert(SAMPLE_ACTIVITY, { onConflict: "id" });
  if (actErr) throw new Error(`Activity error: ${actErr.message}`);

  console.log("Seeded 6 members with private Storage photos, 4 introductions, notes, exclusion, and activity logs.");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
