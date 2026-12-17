-- Remove matchmaking tier columns and enum type from the database
drop index if exists public.idx_members_tier;

alter table public.members
  drop column if exists tier;

alter table public.matching_rules
  drop column if exists tier_weight,
  drop column if exists allow_adjacent_tiers;

drop type if exists public.matchmaking_tier;
