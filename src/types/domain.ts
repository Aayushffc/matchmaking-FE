export type StaffRole = "admin" | "matchmaker";

export type MemberStatus =
  | "available"
  | "active"
  | "paused"
  | "matched"
  | "inactive";

export type MatchmakingTier =
  | "bespoke"
  | "premier"
  | "signature"
  | "essential";

export type IntroductionStatus =
  | "pending"
  | "awaiting_first_response"
  | "awaiting_second_response"
  | "mutually_accepted"
  | "declined"
  | "expired"
  | "cancelled";

export type MemberResponse = "yes" | "no";

export interface StaffProfile {
  id: string;
  email: string;
  fullName: string;
  role: StaffRole;
  title?: string;
}

export interface MemberPhoto {
  id: string;
  memberId: string;
  url: string;
  storagePath?: string;
  isPrimary: boolean;
  displayOrder: number;
  caption?: string;
  tierAnalysis?: string;
  createdAt: string;
}

export interface MemberNote {
  id: string;
  memberId: string;
  authorName: string;
  category: "general" | "intake" | "preference" | "feedback";
  content: string;
  isPinned: boolean;
  createdAt: string;
}

export interface MemberPreferences {
  ageMin: number;
  ageMax: number;
  locations: string[];
  educationMin?: string;
  wantsChildren: "yes" | "no" | "open" | "any";
  smokingAcceptable: boolean;
  dealbreakers: string[];
}

export interface Member {
  id: string;
  memberCode: string;
  fullName: string;
  email: string;
  phone?: string;
  dateOfBirth: string;
  age: number;
  gender: "Woman" | "Man" | "Non-binary";
  seekingGenders: ("Woman" | "Man" | "Non-binary")[];
  city: string;
  stateOrRegion?: string;
  country: string;
  occupation: string;
  company?: string;
  education: string;
  heightCm?: number;
  maritalStatus: string;
  hasChildren: boolean;
  wantsChildren: "yes" | "no" | "open";
  religion?: string;
  smoking: "non_smoker" | "social" | "smoker";
  tier: MatchmakingTier;
  status: MemberStatus;
  bio: string;
  interests: string[];
  valuesTags: string[];
  preferences: MemberPreferences;
  photos: MemberPhoto[];
  notes: MemberNote[];
  assignedMatchmakerName: string;
  lastIntroducedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EmailTemplateConfig {
  id: "stage_1_intro" | "stage_2_intro" | "decline_update" | "mutual_match";
  name: string;
  subject: string;
  body: string;
}

export type TierCompatibilityMatrix = Record<
  MatchmakingTier,
  Record<MatchmakingTier, boolean>
>;

export interface MatchingRulesConfig {
  id: string;
  name: string;
  weights: {
    age: number;
    location: number;
    tier: number;
    interests: number;
    values: number;
  };
  hardFilters: {
    enforceAgeRange: boolean;
    enforceGenderPreference: boolean;
    enforceDealbreakers: boolean;
    enforceTierMatrix: boolean;
  };
  allowAdjacentTiers: boolean;
  minimumScoreThreshold: number;
  tierMatrix: TierCompatibilityMatrix;
  emailTemplates: EmailTemplateConfig[];
}

export interface MatchRecommendation {
  candidate: Member;
  compatibilityScore: number;
  tierCompatibility: "Exact Tier Match" | "Compatible Tier" | "Restricted Tier";
  sharedInterests: string[];
  sharedValues: string[];
  reasons: string[];
  incompatibilities: string[];
  eligible: boolean;
  exclusionReason?: string;
}

export interface IntroductionEvent {
  id: string;
  introductionId: string;
  eventType:
    | "initiated"
    | "first_email_sent"
    | "first_response_yes"
    | "first_response_no"
    | "second_email_sent"
    | "second_response_yes"
    | "second_response_no"
    | "first_member_notified_decline"
    | "matchmaker_notified_mutual"
    | "pair_excluded"
    | "cancelled";
  actorLabel: string;
  description: string;
  createdAt: string;
}

export interface Introduction {
  id: string;
  referenceCode: string;
  firstMemberId: string;
  secondMemberId: string;
  matchmakerName: string;
  compatibilityScore: number;
  compatibilitySummary: string;
  status: IntroductionStatus;
  firstMemberResponse?: MemberResponse;
  firstMemberRespondedAt?: string;
  secondMemberResponse?: MemberResponse;
  secondMemberRespondedAt?: string;
  firstMemberNotifiedOfDecline: boolean;
  matchmakerNotifiedOfAcceptance: boolean;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
  events: IntroductionEvent[];
}

export interface PairExclusion {
  id: string;
  memberAId: string;
  memberBId: string;
  reason: "declined" | "skipped" | "incompatible";
  introductionId?: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  actionType:
    | "introduction_started"
    | "response_recorded"
    | "mutual_match"
    | "pair_excluded"
    | "member_added"
    | "member_updated";
  title: string;
  description: string;
  actorName: string;
  memberId?: string;
  introductionId?: string;
  createdAt: string;
}

export interface DashboardMetrics {
  totalMembers: number;
  activeMembers: number;
  inactiveMembers: number;
  availableMembers: number;
  pendingIntroductions: number;
  successfulMatches: number;
  declinedIntroductions: number;
}
