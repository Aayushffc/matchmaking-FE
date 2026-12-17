import type {
  EmailTemplateConfig,
  MatchingRulesConfig,
  MatchRecommendation,
  Member,
  PairExclusion,
  TierCompatibilityMatrix,
} from "@/types/domain";

export const DEFAULT_TIER_MATRIX: TierCompatibilityMatrix = {
  bespoke: {
    bespoke: true,
    premier: true,
    signature: false,
    essential: false,
  },
  premier: {
    bespoke: true,
    premier: true,
    signature: true,
    essential: false,
  },
  signature: {
    bespoke: false,
    premier: true,
    signature: true,
    essential: true,
  },
  essential: {
    bespoke: false,
    premier: false,
    signature: true,
    essential: true,
  },
};

export const DEFAULT_EMAIL_TEMPLATES: EmailTemplateConfig[] = [
  {
    id: "stage_1_intro",
    name: "Stage 1 — First Member Introduction",
    subject: "A curated introduction for you: Meet {{candidate_name}}",
    body: "Hello {{member_name}},\n\nYour matchmaker {{matchmaker_name}} has curated a potential introduction with {{candidate_name}} ({{candidate_age}}, {{candidate_city}}).\n\nHighlights: {{compatibility_summary}}\n\nRespond securely:\nYes, I would like to be introduced: {{yes_link}}\nNo, pass on this introduction: {{no_link}}",
  },
  {
    id: "stage_2_intro",
    name: "Stage 2 — Second Member Introduction",
    subject: "Mutual introduction opportunity with {{first_member_name}}",
    body: "Hello {{second_member_name}},\n\n{{first_member_name}} has expressed interest in meeting you through Concord. Please review their profile summary below.\n\nHighlights: {{compatibility_summary}}\n\nRespond securely:\nYes, accept introduction: {{yes_link}}\nNo, decline respectfully: {{no_link}}",
  },
  {
    id: "decline_update",
    name: "Stage 2 Decline — First Member Courteous Update",
    subject: "Update on your recent introduction ({{reference_code}})",
    body: "Hello {{first_member_name}},\n\nThank you for your openness. On this occasion, the timing or alignment was not mutual on {{reference_code}}. Your matchmaker {{matchmaker_name}} is already reviewing your next best candidates.",
  },
  {
    id: "mutual_match",
    name: "Mutual Acceptance — Matchmaker Coordination Alert",
    subject: "Mutually Accepted: {{first_member_name}} & {{second_member_name}} ({{reference_code}})",
    body: "Both {{first_member_name}} and {{second_member_name}} responded Yes to {{reference_code}}.\n\nNext step: Coordinate contact exchange or schedule their first meeting.",
  },
];

export const DEFAULT_MATCHING_RULES: MatchingRulesConfig = {
  id: "default-rules",
  name: "Standard Matchmaking Criteria",
  weights: {
    age: 20,
    location: 20,
    tier: 20,
    interests: 20,
    values: 20,
  },
  hardFilters: {
    enforceAgeRange: true,
    enforceGenderPreference: true,
    enforceDealbreakers: true,
    enforceTierMatrix: true,
  },
  allowAdjacentTiers: true,
  minimumScoreThreshold: 55,
  tierMatrix: DEFAULT_TIER_MATRIX,
  emailTemplates: DEFAULT_EMAIL_TEMPLATES,
};

export function findPairExclusion(
  memberAId: string,
  memberBId: string,
  exclusions: PairExclusion[],
): PairExclusion | undefined {
  return exclusions.find(
    (ex) =>
      (ex.memberAId === memberAId && ex.memberBId === memberBId) ||
      (ex.memberAId === memberBId && ex.memberBId === memberAId),
  );
}

function checkLocationOverlap(member: Member, candidate: Member): boolean {
  const candidateCity = candidate.city.toLowerCase();
  const memberCity = member.city.toLowerCase();

  if (candidateCity === memberCity) return true;

  const memberAcceptsCandidate = member.preferences.locations.some(
    (loc) =>
      loc.toLowerCase() === candidateCity ||
      loc.toLowerCase() === "relocation open" ||
      loc.toLowerCase() === "anywhere",
  );
  const candidateAcceptsMember = candidate.preferences.locations.some(
    (loc) =>
      loc.toLowerCase() === memberCity ||
      loc.toLowerCase() === "relocation open" ||
      loc.toLowerCase() === "anywhere",
  );

  return memberAcceptsCandidate && candidateAcceptsMember;
}

export function evaluateCompatibility(
  member: Member,
  candidate: Member,
  rules: MatchingRulesConfig = DEFAULT_MATCHING_RULES,
  exclusions: PairExclusion[] = [],
  includeIneligible = false,
): MatchRecommendation | null {
  if (member.id === candidate.id) return null;

  const exclusion = findPairExclusion(member.id, candidate.id, exclusions);
  const reasons: string[] = [];
  const incompatibilities: string[] = [];
  let eligible = true;
  let exclusionReason: string | undefined;

  if (exclusion) {
    eligible = false;
    exclusionReason =
      exclusion.reason === "declined"
        ? "Previously declined"
        : exclusion.reason === "skipped"
          ? "Skipped by matchmaker"
          : "Marked incompatible";
    incompatibilities.push(exclusionReason);
  }

  if (candidate.status !== "available" && candidate.status !== "active") {
    eligible = false;
    const statusLabel = `Candidate status is ${candidate.status}`;
    exclusionReason = exclusionReason ?? statusLabel;
    incompatibilities.push(statusLabel);
  }

  // 1. Mutual Gender Preference
  const memberSeeksCandidate = member.seekingGenders.includes(candidate.gender);
  const candidateSeeksMember = candidate.seekingGenders.includes(member.gender);
  if (!memberSeeksCandidate || !candidateSeeksMember) {
    if (rules.hardFilters.enforceGenderPreference) {
      if (!includeIneligible) return null;
      eligible = false;
      exclusionReason = exclusionReason ?? "Hard filter mismatch: gender preference";
    }
    incompatibilities.push("Gender preferences do not mutually align");
  }

  // 2. Age Range Check
  const candidateInMemberAge =
    candidate.age >= member.preferences.ageMin &&
    candidate.age <= member.preferences.ageMax;
  const memberInCandidateAge =
    member.age >= candidate.preferences.ageMin &&
    member.age <= candidate.preferences.ageMax;

  let ageScore = 0;
  if (candidateInMemberAge && memberInCandidateAge) {
    ageScore = rules.weights.age;
    reasons.push(
      `Matches mutual age preferences (${member.preferences.ageMin}–${member.preferences.ageMax})`,
    );
  } else {
    const distanceOutside = Math.max(
      candidateInMemberAge
        ? 0
        : Math.min(
            Math.abs(candidate.age - member.preferences.ageMin),
            Math.abs(candidate.age - member.preferences.ageMax),
          ),
      memberInCandidateAge
        ? 0
        : Math.min(
            Math.abs(member.age - candidate.preferences.ageMin),
            Math.abs(member.age - candidate.preferences.ageMax),
          ),
    );

    if (rules.hardFilters.enforceAgeRange && distanceOutside > 3) {
      if (!includeIneligible) return null;
      eligible = false;
      exclusionReason = exclusionReason ?? "Hard filter mismatch: age range";
    }
    ageScore = Math.max(0, Math.round(rules.weights.age * 0.4));
    incompatibilities.push(
      `Age (${candidate.age}) outside preferred range (${member.preferences.ageMin}–${member.preferences.ageMax})`,
    );
  }

  // 3. Dealbreakers Check
  if (
    (!member.preferences.smokingAcceptable && candidate.smoking === "smoker") ||
    (!candidate.preferences.smokingAcceptable && member.smoking === "smoker")
  ) {
    if (rules.hardFilters.enforceDealbreakers) {
      if (!includeIneligible) return null;
      eligible = false;
      exclusionReason = exclusionReason ?? "Hard filter mismatch: smoking preference";
    }
    incompatibilities.push("Smoking preference conflict");
  }

  if (
    (member.wantsChildren === "yes" && candidate.wantsChildren === "no") ||
    (member.wantsChildren === "no" && candidate.wantsChildren === "yes")
  ) {
    if (rules.hardFilters.enforceDealbreakers) {
      if (!includeIneligible) return null;
      eligible = false;
      exclusionReason = exclusionReason ?? "Hard filter mismatch: family plans";
    }
    incompatibilities.push("Family & children plans differ");
  } else if (
    member.wantsChildren === candidate.wantsChildren &&
    member.wantsChildren !== "open"
  ) {
    reasons.push("Aligned on family & children goals");
  }

  // 4. Location Score
  let locationScore = 0;
  if (member.city.toLowerCase() === candidate.city.toLowerCase()) {
    locationScore = rules.weights.location;
    reasons.push(`Same metro area (${member.city})`);
  } else if (checkLocationOverlap(member, candidate)) {
    locationScore = Math.round(rules.weights.location * 0.75);
    reasons.push(`Location preferences overlap (${member.city} / ${candidate.city})`);
  } else {
    locationScore = Math.round(rules.weights.location * 0.25);
    incompatibilities.push(`Different cities (${member.city} vs. ${candidate.city})`);
  }

  // 5. Tier Compatibility Matrix
  const tierAllowed = rules.tierMatrix?.[member.tier]?.[candidate.tier] ?? true;
  const tierCompatibility: MatchRecommendation["tierCompatibility"] =
    member.tier === candidate.tier
      ? "Exact Tier Match"
      : tierAllowed
        ? "Compatible Tier"
        : "Restricted Tier";

  let tierScore = 0;
  if (member.tier === candidate.tier) {
    tierScore = rules.weights.tier;
    reasons.push(`Exact ${member.tier} tier alignment`);
  } else if (tierAllowed) {
    tierScore = Math.round(rules.weights.tier * 0.8);
    reasons.push(`Tier compatible (${member.tier} / ${candidate.tier})`);
  } else {
    tierScore = Math.round(rules.weights.tier * 0.2);
    if (rules.hardFilters.enforceTierMatrix) {
      if (!includeIneligible) return null;
      eligible = false;
      exclusionReason = exclusionReason ?? "Hard filter mismatch: tier matrix";
    }
    incompatibilities.push(
      `Restricted tier pairing (${member.tier} & ${candidate.tier})`,
    );
  }

  // 6. Shared Interests & Values
  const candidateInterestSet = new Set(
    candidate.interests.map((i) => i.toLowerCase()),
  );
  const sharedInterests = member.interests.filter((interest) =>
    candidateInterestSet.has(interest.toLowerCase()),
  );
  const interestsScore = Math.round(
    rules.weights.interests * Math.min(1, sharedInterests.length / 3),
  );
  if (sharedInterests.length > 0) {
    reasons.push(
      `Shared interests: ${sharedInterests.slice(0, 3).join(", ")}`,
    );
  }

  const candidateValuesSet = new Set(
    candidate.valuesTags.map((v) => v.toLowerCase()),
  );
  const sharedValues = member.valuesTags.filter((value) =>
    candidateValuesSet.has(value.toLowerCase()),
  );
  const valuesScore = Math.round(
    rules.weights.values * Math.min(1, sharedValues.length / 3),
  );
  if (sharedValues.length > 0) {
    reasons.push(
      `Shared values: ${sharedValues.slice(0, 2).join(", ")}`,
    );
  }

  const totalWeight =
    rules.weights.age +
    rules.weights.location +
    rules.weights.tier +
    rules.weights.interests +
    rules.weights.values;

  const rawScore =
    ageScore + locationScore + tierScore + interestsScore + valuesScore;
  const compatibilityScore =
    totalWeight > 0
      ? Math.min(99, Math.round((rawScore / totalWeight) * 100))
      : 0;

  if (!includeIneligible && !eligible) return null;

  return {
    candidate,
    compatibilityScore,
    tierCompatibility,
    sharedInterests,
    sharedValues,
    reasons,
    incompatibilities,
    eligible: eligible && compatibilityScore >= rules.minimumScoreThreshold,
    exclusionReason,
  };
}

export function getRecommendationsForMember(
  member: Member,
  allMembers: Member[],
  rules: MatchingRulesConfig = DEFAULT_MATCHING_RULES,
  exclusions: PairExclusion[] = [],
  includeIneligible = true,
): MatchRecommendation[] {
  return allMembers
    .map((candidate) =>
      evaluateCompatibility(
        member,
        candidate,
        rules,
        exclusions,
        includeIneligible,
      ),
    )
    .filter((rec): rec is MatchRecommendation => rec !== null)
    .sort((a, b) => {
      if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
      return b.compatibilityScore - a.compatibilityScore;
    });
}
