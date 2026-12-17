import { calculateAge } from "@/lib/utils";
import type {
  MatchmakingTier,
  Member,
  MemberNote,
  MemberStatus,
} from "@/types/domain";

export interface MemberFilterOptions {
  search?: string;
  tier?: MatchmakingTier | "all";
  status?: MemberStatus | "all";
  gender?: string | "all";
}

export function filterMembers(
  members: Member[],
  filters: MemberFilterOptions,
): Member[] {
  const query = filters.search?.trim().toLowerCase() ?? "";

  return members.filter((member) => {
    if (filters.tier && filters.tier !== "all" && member.tier !== filters.tier) {
      return false;
    }
    if (
      filters.status &&
      filters.status !== "all" &&
      member.status !== filters.status
    ) {
      return false;
    }
    if (
      filters.gender &&
      filters.gender !== "all" &&
      member.gender !== filters.gender
    ) {
      return false;
    }
    if (!query) return true;

    return (
      member.fullName.toLowerCase().includes(query) ||
      member.memberCode.toLowerCase().includes(query) ||
      member.city.toLowerCase().includes(query) ||
      member.occupation.toLowerCase().includes(query) ||
      member.interests.some((i) => i.toLowerCase().includes(query))
    );
  });
}

export type CreateMemberInput = Omit<
  Member,
  "id" | "memberCode" | "age" | "photos" | "notes" | "createdAt" | "updatedAt"
>;

export function buildNewMember(
  input: CreateMemberInput,
  existingCount: number,
): Member {
  const now = new Date().toISOString();
  const codeNumber = 1001 + existingCount;

  return {
    ...input,
    id: `mem-${crypto.randomUUID().slice(0, 8)}`,
    memberCode: `CND-${codeNumber}`,
    age: calculateAge(input.dateOfBirth),
    photos: [],
    notes: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function createMemberNote(
  memberId: string,
  authorName: string,
  category: MemberNote["category"],
  content: string,
  isPinned = false,
): MemberNote {
  return {
    id: `note-${crypto.randomUUID().slice(0, 8)}`,
    memberId,
    authorName,
    category,
    content: content.trim(),
    isPinned,
    createdAt: new Date().toISOString(),
  };
}
