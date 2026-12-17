import type {
  IntroductionStatus,
  MatchmakingTier,
  MemberResponse,
  MemberStatus,
  StaffRole,
} from "./domain";

export interface Database {
  public: {
    Tables: {
      staff_profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          role: StaffRole;
          title: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name: string;
          role?: StaffRole;
          title?: string | null;
        };
        Update: {
          email?: string;
          full_name?: string;
          role?: StaffRole;
          title?: string | null;
        };
      };
      members: {
        Row: {
          id: string;
          member_code: string;
          full_name: string;
          email: string;
          phone: string | null;
          date_of_birth: string;
          gender: string;
          seeking_genders: string[];
          city: string;
          state_or_region: string | null;
          country: string;
          occupation: string | null;
          company: string | null;
          education: string | null;
          height_cm: number | null;
          marital_status: string;
          has_children: boolean;
          wants_children: string;
          religion: string | null;
          smoking: string;
          tier: MatchmakingTier;
          status: MemberStatus;
          bio: string;
          interests: string[];
          values_tags: string[];
          pref_age_min: number;
          pref_age_max: number;
          pref_locations: string[];
          pref_education_min: string | null;
          pref_wants_children: string;
          pref_smoking_acceptable: boolean;
          dealbreakers: string[];
          assigned_matchmaker_id: string | null;
          last_introduced_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Record<string, unknown>;
        Update: Record<string, unknown>;
      };
      member_photos: {
        Row: {
          id: string;
          member_id: string;
          storage_path: string;
          is_primary: boolean;
          display_order: number;
          caption: string | null;
          uploaded_by: string | null;
          created_at: string;
        };
        Insert: Record<string, unknown>;
        Update: Record<string, unknown>;
      };
      member_notes: {
        Row: {
          id: string;
          member_id: string;
          author_id: string | null;
          author_name: string;
          category: string;
          content: string;
          is_pinned: boolean;
          created_at: string;
        };
        Insert: Record<string, unknown>;
        Update: Record<string, unknown>;
      };
      introductions: {
        Row: {
          id: string;
          reference_code: string;
          first_member_id: string;
          second_member_id: string;
          matchmaker_id: string | null;
          compatibility_score: number;
          compatibility_summary: string;
          status: IntroductionStatus;
          first_member_response: MemberResponse | null;
          first_member_responded_at: string | null;
          second_member_response: MemberResponse | null;
          second_member_responded_at: string | null;
          first_member_notified_of_decline: boolean;
          matchmaker_notified_of_acceptance: boolean;
          first_response_token: string;
          second_response_token: string;
          expires_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Record<string, unknown>;
        Update: Record<string, unknown>;
      };
      introduction_events: {
        Row: {
          id: string;
          introduction_id: string;
          event_type: string;
          actor_label: string;
          description: string;
          metadata: Record<string, unknown>;
          created_at: string;
        };
        Insert: Record<string, unknown>;
        Update: Record<string, unknown>;
      };
      pair_exclusions: {
        Row: {
          id: string;
          member_a_id: string;
          member_b_id: string;
          reason: string;
          introduction_id: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: Record<string, unknown>;
        Update: Record<string, unknown>;
      };
      activity_logs: {
        Row: {
          id: string;
          action_type: string;
          title: string;
          description: string;
          actor_name: string;
          member_id: string | null;
          introduction_id: string | null;
          created_at: string;
        };
        Insert: Record<string, unknown>;
        Update: Record<string, unknown>;
      };
    };
  };
}
