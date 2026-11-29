-- ============================================================================
-- SkillDNA AI - Migration 002: Row Level Security (RLS) & Policies
-- ============================================================================

-- Helper to verify admin role cleanly from JWT/profile without trusting client headers
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Enable RLS on every table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.career_paths ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.career_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_gaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_roadmaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roadmap_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentorship_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reported_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: users read/update own profile; admins can read all
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id AND role = 'user');

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id AND role = (SELECT role FROM public.profiles WHERE id = auth.uid()));

-- Experiences: strict owner access
CREATE POLICY "experiences_owner_all" ON public.experiences
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Skills catalog: readable by authenticated users, writable by admins
CREATE POLICY "skills_read_authenticated" ON public.skills
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "skills_admin_write" ON public.skills
  FOR ALL USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- User skills: strict owner access
CREATE POLICY "user_skills_owner_all" ON public.user_skills
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Career paths catalog: readable by authenticated users, writable by admins
CREATE POLICY "career_paths_read_authenticated" ON public.career_paths
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "career_paths_admin_write" ON public.career_paths
  FOR ALL USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Career matches: strict owner access
CREATE POLICY "career_matches_owner_all" ON public.career_matches
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Skill gaps: strict owner access
CREATE POLICY "skill_gaps_owner_all" ON public.skill_gaps
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Learning roadmaps & items: strict owner access
CREATE POLICY "learning_roadmaps_owner_all" ON public.learning_roadmaps
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "roadmap_items_owner_all" ON public.roadmap_items
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Resumes: strict owner access
CREATE POLICY "resumes_owner_all" ON public.resumes
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Mentors: authenticated users read, admins manage
CREATE POLICY "mentors_read_authenticated" ON public.mentors
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "mentors_admin_write" ON public.mentors
  FOR ALL USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Mentorship requests: owner read/create/update
CREATE POLICY "mentorship_requests_owner_all" ON public.mentorship_requests
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Opportunities: authenticated users read active, admins manage all
CREATE POLICY "opportunities_read_active" ON public.opportunities
  FOR SELECT TO authenticated USING (is_active = true OR public.is_admin());

CREATE POLICY "opportunities_admin_write" ON public.opportunities
  FOR ALL USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Saved opportunities: strict owner access
CREATE POLICY "saved_opportunities_owner_all" ON public.saved_opportunities
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Notifications: strict owner access
CREATE POLICY "notifications_owner_all" ON public.notifications
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Reported content: users can insert/read own reports; admins manage all
CREATE POLICY "reported_content_insert_own" ON public.reported_content
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "reported_content_select_own_or_admin" ON public.reported_content
  FOR SELECT USING (auth.uid() = reporter_id OR public.is_admin());

CREATE POLICY "reported_content_admin_update" ON public.reported_content
  FOR UPDATE USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Audit logs: admin read only
CREATE POLICY "audit_logs_admin_select" ON public.audit_logs
  FOR SELECT USING (public.is_admin());
