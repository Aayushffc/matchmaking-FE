"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_MATCHING_RULES } from "@/lib/matching/engine";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  createIntroductionRecord,
  transitionFirstResponse,
  transitionSecondResponse,
} from "@/services/introductions.service";
import {
  buildNewMember,
  createMemberNote,
  type CreateMemberInput,
} from "@/services/members.service";
import type {
  ActivityLog,
  Introduction,
  MatchingRulesConfig,
  Member,
  MemberNote,
  MemberPhoto,
  MemberResponse,
  PairExclusion,
  StaffProfile,
} from "@/types/domain";

const LOCAL_SESSION_KEY = "concord_workspace_v2";

interface WorkspaceState {
  members: Member[];
  introductions: Introduction[];
  exclusions: PairExclusion[];
  activityLogs: ActivityLog[];
  rules: MatchingRulesConfig;
  schemaReady: boolean;
  isLoading: boolean;
  currentStaff: StaffProfile;
  isAuthenticated: boolean;
}

const DEFAULT_STAFF: StaffProfile = {
  id: "staff-lead",
  email: "admin@concordmatch.com",
  fullName: "Elena Vance",
  role: "admin",
  title: "Platform Administrator",
};

interface PlatformContextValue {
  members: Member[];
  introductions: Introduction[];
  exclusions: PairExclusion[];
  activityLogs: ActivityLog[];
  rules: MatchingRulesConfig;
  schemaReady: boolean;
  isLoading: boolean;
  currentStaff: StaffProfile;
  isAuthenticated: boolean;
  signOut: () => Promise<void>;
  addMember: (input: CreateMemberInput) => Promise<Member>;
  updateMember: (memberId: string, patch: Partial<Member>) => void;
  addMemberNote: (
    memberId: string,
    category: MemberNote["category"],
    content: string,
    isPinned?: boolean,
  ) => void;
  addMemberPhoto: (
    memberId: string,
    photo: Omit<MemberPhoto, "id" | "memberId" | "createdAt">,
  ) => void;
  initiateIntroduction: (
    firstMemberId: string,
    secondMemberId: string,
    compatibilityScore: number,
    compatibilitySummary: string,
  ) => Introduction;
  recordFirstResponse: (
    introductionId: string,
    response: MemberResponse,
  ) => void;
  recordSecondResponse: (
    introductionId: string,
    response: MemberResponse,
  ) => void;
  cancelIntroduction: (introductionId: string) => void;
  excludePair: (
    memberAId: string,
    memberBId: string,
    reason?: PairExclusion["reason"],
  ) => void;
  updateRules: (nextRules: MatchingRulesConfig) => void;
  clearLocalWorkspace: () => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

async function syncAction(action: string, payload: Record<string, unknown>) {
  try {
    await fetch("/api/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, payload }),
    });
  } catch {
    // Network errors are handled gracefully without crashing UI state
  }
}

export function PlatformProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WorkspaceState>({
    members: [],
    introductions: [],
    exclusions: [],
    activityLogs: [],
    rules: DEFAULT_MATCHING_RULES,
    schemaReady: false,
    isLoading: true,
    currentStaff: DEFAULT_STAFF,
    isAuthenticated: false,
  });

  useEffect(() => {
    let active = true;
    const supabase = createSupabaseBrowserClient();

    async function load() {
      let resolvedStaff = DEFAULT_STAFF;
      let isAuthed = false;

      if (supabase) {
        const { data: userData } = await supabase.auth.getUser();
        if (userData?.user) {
          isAuthed = true;
          const meta = userData.user.user_metadata ?? {};
          resolvedStaff = {
            id: userData.user.id,
            email: userData.user.email ?? DEFAULT_STAFF.email,
            fullName:
              (meta.full_name as string | undefined) ??
              userData.user.email ??
              DEFAULT_STAFF.fullName,
            role: (meta.role as StaffProfile["role"] | undefined) ?? "admin",
            title:
              (meta.title as string | undefined) ?? "Platform Administrator",
          };
        }
      }

      if (!isAuthed) {
        if (!active) return;
        setState((prev) => ({
          ...prev,
          members: [],
          introductions: [],
          exclusions: [],
          activityLogs: [],
          isLoading: false,
          currentStaff: DEFAULT_STAFF,
          isAuthenticated: false,
        }));
        return;
      }

      try {
        const res = await fetch("/api/workspace", { cache: "no-store" });
        const data = await res.json();
        if (!active) return;

        if (res.ok && data.schemaReady) {
          setState((prev) => ({
            ...prev,
            members: data.members ?? [],
            introductions: data.introductions ?? [],
            exclusions: data.exclusions ?? [],
            activityLogs: data.activityLogs ?? [],
            schemaReady: true,
            isLoading: false,
            currentStaff: resolvedStaff,
            isAuthenticated: isAuthed,
          }));
          return;
        }
      } catch {
        // Fallback to clean empty/local state if API unavailable
      }

      if (!active) return;
      try {
        const raw = window.localStorage.getItem(LOCAL_SESSION_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
          setState((prev) => ({
            ...prev,
            members: parsed.members ?? [],
            introductions: parsed.introductions ?? [],
            exclusions: parsed.exclusions ?? [],
            activityLogs: parsed.activityLogs ?? [],
            rules: parsed.rules ?? DEFAULT_MATCHING_RULES,
            schemaReady: false,
            isLoading: false,
            currentStaff: resolvedStaff,
            isAuthenticated: isAuthed,
          }));
          return;
        }
      } catch {
        // Ignore storage errors
      }

      setState((prev) => ({
        ...prev,
        isLoading: false,
        currentStaff: resolvedStaff,
        isAuthenticated: isAuthed,
      }));
    }

    load();

    const subscription = supabase?.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "TOKEN_REFRESHED") {
        void load();
      }
    }).data.subscription;

    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (state.isLoading || state.schemaReady) return;
    try {
      window.localStorage.setItem(
        LOCAL_SESSION_KEY,
        JSON.stringify({
          members: state.members,
          introductions: state.introductions,
          exclusions: state.exclusions,
          activityLogs: state.activityLogs,
          rules: state.rules,
        }),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const addMember = useCallback(
    async (input: CreateMemberInput) => {
      const created: Member = {
        ...buildNewMember(input, state.members.length),
        id: crypto.randomUUID(),
      };
      const activity: ActivityLog = {
        id: crypto.randomUUID(),
        actionType: "member_added",
        title: `Member added: ${created.fullName}`,
        description: `Created profile in ${created.city}.`,
        actorName: DEFAULT_STAFF.fullName,
        memberId: created.id,
        createdAt: created.createdAt,
      };

      setState((prev) => ({
        ...prev,
        members: [created, ...prev.members],
        activityLogs: [activity, ...prev.activityLogs],
      }));

      await syncAction("add_member", { member: created, activity });
      return created;
    },
    [state.members.length],
  );

  const updateMember = useCallback(
    (memberId: string, patch: Partial<Member>) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const target = prev.members.find((m) => m.id === memberId);
        if (!target) return prev;
        const activity: ActivityLog = {
          id: crypto.randomUUID(),
          actionType: "member_updated",
          title: `Profile updated: ${target.fullName}`,
          description: `Updated member record details.`,
          actorName: DEFAULT_STAFF.fullName,
          memberId,
          createdAt: now,
        };
        return {
          ...prev,
          members: prev.members.map((m) =>
            m.id === memberId ? { ...m, ...patch, updatedAt: now } : m,
          ),
          activityLogs: [activity, ...prev.activityLogs],
        };
      });
      void syncAction("update_member", { memberId, patch });
    },
    [],
  );

  const addMemberNote = useCallback(
    (
      memberId: string,
      category: MemberNote["category"],
      content: string,
      isPinned = false,
    ) => {
      const note: MemberNote = {
        ...createMemberNote(
          memberId,
          DEFAULT_STAFF.fullName,
          category,
          content,
          isPinned,
        ),
        id: crypto.randomUUID(),
      };
      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) =>
          m.id === memberId
            ? { ...m, notes: [note, ...m.notes], updatedAt: note.createdAt }
            : m,
        ),
      }));
      void syncAction("add_note", { note });
    },
    [],
  );

  const addMemberPhoto = useCallback(
    (
      memberId: string,
      photo: Omit<MemberPhoto, "id" | "memberId" | "createdAt">,
    ) => {
      const now = new Date().toISOString();
      const createdPhoto: MemberPhoto = {
        ...photo,
        id: crypto.randomUUID(),
        memberId,
        createdAt: now,
      };
      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) => {
          if (m.id !== memberId) return m;
          const existing = photo.isPrimary
            ? m.photos.map((p) => ({ ...p, isPrimary: false }))
            : m.photos;
          return {
            ...m,
            photos: [...existing, createdPhoto],
            updatedAt: now,
          };
        }),
      }));
      void syncAction("add_photo", { photo: createdPhoto });
    },
    [],
  );

  const initiateIntroduction = useCallback(
    (
      firstMemberId: string,
      secondMemberId: string,
      compatibilityScore: number,
      compatibilitySummary: string,
    ) => {
      const firstMember = state.members.find((m) => m.id === firstMemberId);
      const secondMember = state.members.find((m) => m.id === secondMemberId);
      if (!firstMember || !secondMember) {
        throw new Error("Both members must exist to initiate an introduction.");
      }

      const introId = crypto.randomUUID();
      const { introduction, activity } = createIntroductionRecord({
        firstMember,
        secondMember,
        matchmakerName: DEFAULT_STAFF.fullName,
        compatibilityScore,
        compatibilitySummary,
        existingCount: state.introductions.length,
      });

      const normalizedIntro: Introduction = {
        ...introduction,
        id: introId,
        events: introduction.events.map((evt) => ({
          ...evt,
          id: crypto.randomUUID(),
          introductionId: introId,
        })),
      };

      const normalizedActivity: ActivityLog = {
        ...activity,
        id: crypto.randomUUID(),
        introductionId: introId,
      };

      setState((prev) => ({
        ...prev,
        introductions: [normalizedIntro, ...prev.introductions],
        activityLogs: [normalizedActivity, ...prev.activityLogs],
      }));

      void syncAction("initiate_introduction", {
        introduction: normalizedIntro,
        activity: normalizedActivity,
      });

      return normalizedIntro;
    },
    [state.members, state.introductions.length],
  );

  const recordFirstResponse = useCallback(
    (introductionId: string, response: MemberResponse) => {
      setState((prev) => {
        const intro = prev.introductions.find((i) => i.id === introductionId);
        if (!intro) return prev;
        const firstMember = prev.members.find(
          (m) => m.id === intro.firstMemberId,
        );
        const secondMember = prev.members.find(
          (m) => m.id === intro.secondMemberId,
        );
        if (!firstMember || !secondMember) return prev;

        const { updatedIntroduction, newExclusion, activity } =
          transitionFirstResponse(intro, firstMember, secondMember, response);

        const newEvents = updatedIntroduction.events.slice(intro.events.length);
        void syncAction("update_introduction", {
          introduction: updatedIntroduction,
          newEvents,
          exclusion: newExclusion,
          activity,
        });

        return {
          ...prev,
          introductions: prev.introductions.map((i) =>
            i.id === introductionId ? updatedIntroduction : i,
          ),
          exclusions: newExclusion
            ? [newExclusion, ...prev.exclusions]
            : prev.exclusions,
          activityLogs: [activity, ...prev.activityLogs],
        };
      });
    },
    [],
  );

  const recordSecondResponse = useCallback(
    (introductionId: string, response: MemberResponse) => {
      setState((prev) => {
        const intro = prev.introductions.find((i) => i.id === introductionId);
        if (!intro) return prev;
        const firstMember = prev.members.find(
          (m) => m.id === intro.firstMemberId,
        );
        const secondMember = prev.members.find(
          (m) => m.id === intro.secondMemberId,
        );
        if (!firstMember || !secondMember) return prev;

        const { updatedIntroduction, newExclusion, activity } =
          transitionSecondResponse(intro, firstMember, secondMember, response);

        const newEvents = updatedIntroduction.events.slice(intro.events.length);
        void syncAction("update_introduction", {
          introduction: updatedIntroduction,
          newEvents,
          exclusion: newExclusion,
          activity,
        });

        return {
          ...prev,
          introductions: prev.introductions.map((i) =>
            i.id === introductionId ? updatedIntroduction : i,
          ),
          exclusions: newExclusion
            ? [newExclusion, ...prev.exclusions]
            : prev.exclusions,
          activityLogs: [activity, ...prev.activityLogs],
        };
      });
    },
    [],
  );

  const cancelIntroduction = useCallback((introductionId: string) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const intro = prev.introductions.find((i) => i.id === introductionId);
      if (!intro) return prev;

      const cancelEvent = {
        id: crypto.randomUUID(),
        introductionId,
        eventType: "cancelled" as const,
        actorLabel: DEFAULT_STAFF.fullName,
        description: "Introduction manually cancelled by matchmaker.",
        createdAt: now,
      };
      const updatedIntro: Introduction = {
        ...intro,
        status: "cancelled",
        updatedAt: now,
        events: [...intro.events, cancelEvent],
      };

      void syncAction("update_introduction", {
        introduction: updatedIntro,
        newEvents: [cancelEvent],
      });

      return {
        ...prev,
        introductions: prev.introductions.map((i) =>
          i.id === introductionId ? updatedIntro : i,
        ),
      };
    });
  }, []);

  const excludePair = useCallback(
    (
      memberAId: string,
      memberBId: string,
      reason: PairExclusion["reason"] = "skipped",
    ) => {
      const now = new Date().toISOString();
      const exclusion: PairExclusion = {
        id: crypto.randomUUID(),
        memberAId,
        memberBId,
        reason,
        createdAt: now,
      };

      setState((prev) => {
        const already = prev.exclusions.some(
          (ex) =>
            (ex.memberAId === memberAId && ex.memberBId === memberBId) ||
            (ex.memberAId === memberBId && ex.memberBId === memberAId),
        );
        if (already) return prev;
        return {
          ...prev,
          exclusions: [exclusion, ...prev.exclusions],
        };
      });

      void syncAction("exclude_pair", { exclusion });
    },
    [],
  );

  const updateRules = useCallback((nextRules: MatchingRulesConfig) => {
    setState((prev) => ({
      ...prev,
      rules: nextRules,
    }));
  }, []);

  const clearLocalWorkspace = useCallback(() => {
    setState((prev) => ({
      ...prev,
      members: [],
      introductions: [],
      exclusions: [],
      activityLogs: [],
      rules: DEFAULT_MATCHING_RULES,
    }));
    try {
      window.localStorage.removeItem(LOCAL_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const signOut = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setState((prev) => ({
      ...prev,
      members: [],
      introductions: [],
      exclusions: [],
      activityLogs: [],
      currentStaff: DEFAULT_STAFF,
      isAuthenticated: false,
    }));
  }, []);

  const value = useMemo<PlatformContextValue>(
    () => ({
      ...state,
      signOut,
      addMember,
      updateMember,
      addMemberNote,
      addMemberPhoto,
      initiateIntroduction,
      recordFirstResponse,
      recordSecondResponse,
      cancelIntroduction,
      excludePair,
      updateRules,
      clearLocalWorkspace,
    }),
    [
      state,
      signOut,
      addMember,
      updateMember,
      addMemberNote,
      addMemberPhoto,
      initiateIntroduction,
      recordFirstResponse,
      recordSecondResponse,
      cancelIntroduction,
      excludePair,
      updateRules,
      clearLocalWorkspace,
    ],
  );

  return (
    <PlatformContext.Provider value={value}>
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  const context = useContext(PlatformContext);
  if (!context) {
    throw new Error("usePlatform must be used within a PlatformProvider");
  }
  return context;
}
