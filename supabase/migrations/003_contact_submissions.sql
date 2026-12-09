-- ============================================================================
-- SkillDNA AI - Migration 003: Contact form submissions
-- ============================================================================
-- Private table: only the server (service role) writes/reads these rows.
-- No authenticated or anonymous client policies are granted.

CREATE TABLE IF NOT EXISTS public.contact_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL CHECK (char_length(full_name) BETWEEN 2 AND 120),
  email TEXT NOT NULL CHECK (char_length(email) BETWEEN 5 AND 200),
  subject TEXT NOT NULL CHECK (char_length(subject) BETWEEN 3 AND 160),
  category TEXT NOT NULL CHECK (category IN (
    'veteran', 'employer', 'training_provider', 'mentor', 'organization', 'general'
  )),
  message TEXT NOT NULL CHECK (char_length(message) BETWEEN 10 AND 4000),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied', 'archived')),
  notification_sent BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_contact_submissions_created_at
  ON public.contact_submissions (created_at DESC);

ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;

-- Deny all client access. The Express API uses the service-role key, which
-- bypasses RLS, so submissions remain private to the backend.
CREATE POLICY "contact_submissions_deny_all" ON public.contact_submissions
  FOR ALL USING (false) WITH CHECK (false);
