-- ============================================================================
-- Public Website — Direct Supabase access for content_posts / sb_schedules
-- Sangguniang Bayan ng Balilihan — Legislative Records Management System
--
-- Run this once in the Supabase SQL Editor (or via `supabase db push`).
-- It is idempotent — safe to re-run.
--
-- Why this exists:
--   The public website's Home page (announcements/activities/schedules) was
--   previously calling the SB Office management backend's own HTTP API
--   (GET /api/content-posts/public, GET /api/schedules) instead of querying
--   Supabase directly, because the anon/publishable key has no grant at all
--   on content_posts / sb_schedules (confirmed: "permission denied for
--   table content_posts").
--
--   That made the public site's homepage go dark any time the management
--   backend wasn't running — defeating the point of a public-facing site
--   backed by its own read-only Supabase access. This migration grants the
--   anon key narrow, published-only SELECT access to these two tables
--   directly, matching the same pattern already used for
--   ordinances/resolutions/session_minutes (see 001_public_website_schema_and_rls.sql).
--
--   content_posts/sb_schedules also embed an author (users.name, users.photo)
--   for the byline shown on the public site. The `users` table holds
--   sensitive columns (email, username, password, role) and currently has
--   NO anon grant at all (confirmed). Rather than opening the whole table,
--   this grants anon SELECT on exactly the three columns needed for a public
--   byline (id, name, photo) — nothing else is or can be exposed.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. content_posts — published-only public read
-- ----------------------------------------------------------------------------
ALTER TABLE public.content_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS public_read_content_posts ON public.content_posts;
CREATE POLICY public_read_content_posts ON public.content_posts
  FOR SELECT TO anon
  USING (published = true);

GRANT SELECT ON public.content_posts TO anon;
REVOKE INSERT, UPDATE, DELETE ON public.content_posts FROM anon;

-- ----------------------------------------------------------------------------
-- 2. sb_schedules — published-only public read
-- ----------------------------------------------------------------------------
ALTER TABLE public.sb_schedules ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS public_read_sb_schedules ON public.sb_schedules;
CREATE POLICY public_read_sb_schedules ON public.sb_schedules
  FOR SELECT TO anon
  USING (published = true);

GRANT SELECT ON public.sb_schedules TO anon;
REVOKE INSERT, UPDATE, DELETE ON public.sb_schedules FROM anon;

-- ----------------------------------------------------------------------------
-- 3. users — minimal public byline fields ONLY (id, name, photo).
--    Every other column (email, username, password, role, position, ...)
--    stays inaccessible to anon regardless of this policy, because Postgres
--    column-level GRANTs restrict which columns a SELECT may even name.
-- ----------------------------------------------------------------------------
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS public_read_users_byline_fields ON public.users;
CREATE POLICY public_read_users_byline_fields ON public.users
  FOR SELECT TO anon
  USING (true);

GRANT SELECT (id, name, photo) ON public.users TO anon;
REVOKE INSERT, UPDATE, DELETE ON public.users FROM anon;
