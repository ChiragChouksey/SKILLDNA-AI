# Supabase Database Setup

1. Create a new Supabase project at https://supabase.com.
2. Open the SQL Editor in your Supabase dashboard and run the migration scripts in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_and_seed.sql`
3. Copy your Project URL, Anon Key, and Service Role Key into `.env`:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Set `DEMO_MODE=false` in `.env` when using live Supabase Auth and PostgreSQL.
5. Note: Never expose `SUPABASE_SERVICE_ROLE_KEY` in any `VITE_*` variable or frontend source file.
