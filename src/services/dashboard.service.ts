import type {
  ActivityLog,
  DashboardMetrics,
  Introduction,
  Member,
} from "@/types/domain";

export function computeDashboardMetrics(
  members: Member[],
  introductions: Introduction[],
): DashboardMetrics {
  const activeMembers = members.filter(
    (m) => m.status === "active" || m.status === "available",
  ).length;
  const inactiveMembers = members.filter(
    (m) => m.status === "inactive" || m.status === "paused",
  ).length;
  const availableMembers = members.filter(
    (m) => m.status === "available",
  ).length;
  const pendingIntroductions = introductions.filter(
    (intro) =>
      intro.status === "pending" ||
      intro.status === "awaiting_first_response" ||
      intro.status === "awaiting_second_response",
  ).length;
  const successfulMatches = introductions.filter(
    (intro) => intro.status === "mutually_accepted",
  ).length;
  const declinedIntroductions = introductions.filter(
    (intro) => intro.status === "declined",
  ).length;

  return {
    totalMembers: members.length,
    activeMembers,
    inactiveMembers,
    availableMembers,
    pendingIntroductions,
    successfulMatches,
    declinedIntroductions,
  };
}

export function getRecentActivity(
  logs: ActivityLog[],
  limit = 10,
): ActivityLog[] {
  return [...logs]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, limit);
}
