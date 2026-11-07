-- Bring the repo (and local databases) in line with production's security setup.
--
-- Production's row-level security was applied by hand from
-- supabase/20260318000000_stage2_enable_rls.sql and later edited directly in the
-- dashboard (e.g. the Sept 9 auth.uid() wrapping), so it was never captured as a
-- migration and local databases ran with RLS off. That hid bugs like the wizard
-- stacking duplicate spots (missing slots DELETE policy).
--
-- Generated on 2026-11-07 from scripts/export-prod-security.sql run against
-- production. Production already has all of this, so it does NOT need to be run
-- there; it is safe to re-run (policies are dropped and recreated identically).

-- Row-level security
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nps_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizer_notification_digest ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.signups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.template_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Policies
DROP POLICY IF EXISTS "events_insert_owner_organizer" ON public.events;
CREATE POLICY events_insert_owner_organizer ON public.events AS PERMISSIVE FOR INSERT TO public WITH CHECK ((EXISTS ( SELECT 1
   FROM organization_members om
  WHERE ((om.organization_id = events.organization_id) AND (om.user_id = ( SELECT auth.uid() AS uid)) AND (om.role = ANY (ARRAY['owner'::text, 'organizer'::text]))))));
DROP POLICY IF EXISTS "events_select_member" ON public.events;
CREATE POLICY events_select_member ON public.events AS PERMISSIVE FOR SELECT TO public USING ((EXISTS ( SELECT 1
   FROM organization_members om
  WHERE ((om.organization_id = events.organization_id) AND (om.user_id = ( SELECT auth.uid() AS uid))))));
DROP POLICY IF EXISTS "events_select_published_or_member" ON public.events;
CREATE POLICY events_select_published_or_member ON public.events AS PERMISSIVE FOR SELECT TO anon USING ((published = true));
DROP POLICY IF EXISTS "events_update_owner_organizer" ON public.events;
CREATE POLICY events_update_owner_organizer ON public.events AS PERMISSIVE FOR UPDATE TO public USING ((EXISTS ( SELECT 1
   FROM organization_members om
  WHERE ((om.organization_id = events.organization_id) AND (om.user_id = ( SELECT auth.uid() AS uid)) AND (om.role = ANY (ARRAY['owner'::text, 'organizer'::text])))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM organization_members om
  WHERE ((om.organization_id = events.organization_id) AND (om.user_id = ( SELECT auth.uid() AS uid)) AND (om.role = ANY (ARRAY['owner'::text, 'organizer'::text]))))));
DROP POLICY IF EXISTS "nps_insert_own" ON public.nps_responses;
CREATE POLICY nps_insert_own ON public.nps_responses AS PERMISSIVE FOR INSERT TO public WITH CHECK ((user_id = ( SELECT auth.uid() AS uid)));
DROP POLICY IF EXISTS "nps_select_own" ON public.nps_responses;
CREATE POLICY nps_select_own ON public.nps_responses AS PERMISSIVE FOR SELECT TO public USING ((user_id = ( SELECT auth.uid() AS uid)));
DROP POLICY IF EXISTS "nps_update_own" ON public.nps_responses;
CREATE POLICY nps_update_own ON public.nps_responses AS PERMISSIVE FOR UPDATE TO public USING ((user_id = ( SELECT auth.uid() AS uid))) WITH CHECK ((user_id = ( SELECT auth.uid() AS uid)));
DROP POLICY IF EXISTS "org_members_insert_self" ON public.organization_members;
CREATE POLICY org_members_insert_self ON public.organization_members AS PERMISSIVE FOR INSERT TO public WITH CHECK ((user_id = ( SELECT auth.uid() AS uid)));
DROP POLICY IF EXISTS "org_members_select_own" ON public.organization_members;
CREATE POLICY org_members_select_own ON public.organization_members AS PERMISSIVE FOR SELECT TO public USING ((user_id = ( SELECT auth.uid() AS uid)));
DROP POLICY IF EXISTS "organizations_insert_any_authenticated" ON public.organizations;
CREATE POLICY organizations_insert_any_authenticated ON public.organizations AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "organizations_select_member" ON public.organizations;
CREATE POLICY organizations_select_member ON public.organizations AS PERMISSIVE FOR SELECT TO public USING ((EXISTS ( SELECT 1
   FROM organization_members om
  WHERE ((om.organization_id = organizations.id) AND (om.user_id = ( SELECT auth.uid() AS uid))))));
DROP POLICY IF EXISTS "organizer_digest_insert_own" ON public.organizer_notification_digest;
CREATE POLICY organizer_digest_insert_own ON public.organizer_notification_digest AS PERMISSIVE FOR INSERT TO public WITH CHECK ((user_id = ( SELECT auth.uid() AS uid)));
DROP POLICY IF EXISTS "organizer_digest_select_own" ON public.organizer_notification_digest;
CREATE POLICY organizer_digest_select_own ON public.organizer_notification_digest AS PERMISSIVE FOR SELECT TO public USING ((user_id = ( SELECT auth.uid() AS uid)));
DROP POLICY IF EXISTS "organizer_digest_update_own" ON public.organizer_notification_digest;
CREATE POLICY organizer_digest_update_own ON public.organizer_notification_digest AS PERMISSIVE FOR UPDATE TO public USING ((user_id = ( SELECT auth.uid() AS uid))) WITH CHECK ((user_id = ( SELECT auth.uid() AS uid)));
DROP POLICY IF EXISTS "signups_insert_owner_organizer" ON public.signups;
CREATE POLICY signups_insert_owner_organizer ON public.signups AS PERMISSIVE FOR INSERT TO public WITH CHECK ((EXISTS ( SELECT 1
   FROM ((slots s
     JOIN events e ON ((e.id = s.event_id)))
     JOIN organization_members om ON ((om.organization_id = e.organization_id)))
  WHERE ((s.id = signups.slot_id) AND (om.user_id = ( SELECT auth.uid() AS uid)) AND (om.role = ANY (ARRAY['owner'::text, 'organizer'::text]))))));
DROP POLICY IF EXISTS "signups_select_member" ON public.signups;
CREATE POLICY signups_select_member ON public.signups AS PERMISSIVE FOR SELECT TO public USING ((EXISTS ( SELECT 1
   FROM ((slots s
     JOIN events e ON ((e.id = s.event_id)))
     JOIN organization_members om ON ((om.organization_id = e.organization_id)))
  WHERE ((s.id = signups.slot_id) AND (om.user_id = ( SELECT auth.uid() AS uid))))));
DROP POLICY IF EXISTS "slots_delete_owner_organizer" ON public.slots;
CREATE POLICY slots_delete_owner_organizer ON public.slots AS PERMISSIVE FOR DELETE TO authenticated USING ((EXISTS ( SELECT 1
   FROM (events e
     JOIN organization_members om ON ((om.organization_id = e.organization_id)))
  WHERE ((e.id = slots.event_id) AND (om.user_id = ( SELECT auth.uid() AS uid)) AND (om.role = ANY (ARRAY['owner'::text, 'organizer'::text]))))));
DROP POLICY IF EXISTS "slots_insert_owner_organizer" ON public.slots;
CREATE POLICY slots_insert_owner_organizer ON public.slots AS PERMISSIVE FOR INSERT TO public WITH CHECK ((EXISTS ( SELECT 1
   FROM (events e
     JOIN organization_members om ON ((om.organization_id = e.organization_id)))
  WHERE ((e.id = slots.event_id) AND (om.user_id = ( SELECT auth.uid() AS uid)) AND (om.role = ANY (ARRAY['owner'::text, 'organizer'::text]))))));
DROP POLICY IF EXISTS "slots_select_member" ON public.slots;
CREATE POLICY slots_select_member ON public.slots AS PERMISSIVE FOR SELECT TO public USING ((EXISTS ( SELECT 1
   FROM (events e
     JOIN organization_members om ON ((om.organization_id = e.organization_id)))
  WHERE ((e.id = slots.event_id) AND (om.user_id = ( SELECT auth.uid() AS uid))))));
DROP POLICY IF EXISTS "slots_select_published" ON public.slots;
CREATE POLICY slots_select_published ON public.slots AS PERMISSIVE FOR SELECT TO anon USING ((EXISTS ( SELECT 1
   FROM events e
  WHERE ((e.id = slots.event_id) AND (e.published = true)))));
DROP POLICY IF EXISTS "slots_update_owner_organizer" ON public.slots;
CREATE POLICY slots_update_owner_organizer ON public.slots AS PERMISSIVE FOR UPDATE TO public USING ((EXISTS ( SELECT 1
   FROM (events e
     JOIN organization_members om ON ((om.organization_id = e.organization_id)))
  WHERE ((e.id = slots.event_id) AND (om.user_id = ( SELECT auth.uid() AS uid)) AND (om.role = ANY (ARRAY['owner'::text, 'organizer'::text])))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM (events e
     JOIN organization_members om ON ((om.organization_id = e.organization_id)))
  WHERE ((e.id = slots.event_id) AND (om.user_id = ( SELECT auth.uid() AS uid)) AND (om.role = ANY (ARRAY['owner'::text, 'organizer'::text]))))));
DROP POLICY IF EXISTS "template_slots_insert_owner_organizer" ON public.template_slots;
CREATE POLICY template_slots_insert_owner_organizer ON public.template_slots AS PERMISSIVE FOR INSERT TO public WITH CHECK ((EXISTS ( SELECT 1
   FROM (templates t
     JOIN organization_members om ON ((om.organization_id = t.organization_id)))
  WHERE ((t.id = template_slots.template_id) AND (om.user_id = ( SELECT auth.uid() AS uid)) AND (om.role = ANY (ARRAY['owner'::text, 'organizer'::text]))))));
DROP POLICY IF EXISTS "template_slots_select_member" ON public.template_slots;
CREATE POLICY template_slots_select_member ON public.template_slots AS PERMISSIVE FOR SELECT TO public USING ((EXISTS ( SELECT 1
   FROM (templates t
     JOIN organization_members om ON ((om.organization_id = t.organization_id)))
  WHERE ((t.id = template_slots.template_id) AND (om.user_id = ( SELECT auth.uid() AS uid))))));
DROP POLICY IF EXISTS "template_slots_update_owner_organizer" ON public.template_slots;
CREATE POLICY template_slots_update_owner_organizer ON public.template_slots AS PERMISSIVE FOR UPDATE TO public USING ((EXISTS ( SELECT 1
   FROM (templates t
     JOIN organization_members om ON ((om.organization_id = t.organization_id)))
  WHERE ((t.id = template_slots.template_id) AND (om.user_id = ( SELECT auth.uid() AS uid)) AND (om.role = ANY (ARRAY['owner'::text, 'organizer'::text])))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM (templates t
     JOIN organization_members om ON ((om.organization_id = t.organization_id)))
  WHERE ((t.id = template_slots.template_id) AND (om.user_id = ( SELECT auth.uid() AS uid)) AND (om.role = ANY (ARRAY['owner'::text, 'organizer'::text]))))));
DROP POLICY IF EXISTS "templates_insert_owner_organizer" ON public.templates;
CREATE POLICY templates_insert_owner_organizer ON public.templates AS PERMISSIVE FOR INSERT TO public WITH CHECK ((EXISTS ( SELECT 1
   FROM organization_members om
  WHERE ((om.organization_id = templates.organization_id) AND (om.user_id = ( SELECT auth.uid() AS uid)) AND (om.role = ANY (ARRAY['owner'::text, 'organizer'::text]))))));
DROP POLICY IF EXISTS "templates_select_member" ON public.templates;
CREATE POLICY templates_select_member ON public.templates AS PERMISSIVE FOR SELECT TO public USING ((EXISTS ( SELECT 1
   FROM organization_members om
  WHERE ((om.organization_id = templates.organization_id) AND (om.user_id = ( SELECT auth.uid() AS uid))))));
DROP POLICY IF EXISTS "templates_update_owner_organizer" ON public.templates;
CREATE POLICY templates_update_owner_organizer ON public.templates AS PERMISSIVE FOR UPDATE TO public USING ((EXISTS ( SELECT 1
   FROM organization_members om
  WHERE ((om.organization_id = templates.organization_id) AND (om.user_id = ( SELECT auth.uid() AS uid)) AND (om.role = ANY (ARRAY['owner'::text, 'organizer'::text])))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM organization_members om
  WHERE ((om.organization_id = templates.organization_id) AND (om.user_id = ( SELECT auth.uid() AS uid)) AND (om.role = ANY (ARRAY['owner'::text, 'organizer'::text]))))));
DROP POLICY IF EXISTS "users_insert_own" ON public.users;
CREATE POLICY users_insert_own ON public.users AS PERMISSIVE FOR INSERT TO public WITH CHECK ((id = ( SELECT auth.uid() AS uid)));
DROP POLICY IF EXISTS "users_select_own" ON public.users;
CREATE POLICY users_select_own ON public.users AS PERMISSIVE FOR SELECT TO public USING ((id = ( SELECT auth.uid() AS uid)));
DROP POLICY IF EXISTS "users_update_own" ON public.users;
CREATE POLICY users_update_own ON public.users AS PERMISSIVE FOR UPDATE TO public USING ((id = ( SELECT auth.uid() AS uid))) WITH CHECK ((id = ( SELECT auth.uid() AS uid)));

-- Indexes present in production but missing from earlier migrations
CREATE INDEX IF NOT EXISTS idx_events_created_by ON public.events USING btree (created_by);
