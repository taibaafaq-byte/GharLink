/**
 * Supabase-ready wiring. When NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set
 * (and `@supabase/supabase-js` is installed), swap the actions in lib/store.tsx for these tables:
 *   users -> auth.users + profiles, professional_profiles, service_categories, service_requests,
 *   price_offers, bookings, reviews, notifications, verification_applications.
 * Without credentials the app runs fully on seeded demo data persisted in localStorage.
 */
export const supabaseConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export const SCHEMA_SQL = `
create table service_requests (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references auth.users not null,
  category text not null, title text not null, description text,
  city text, area text, address text, scheduled_for timestamptz,
  budget_pkr integer, budget_mode text default 'open',
  status text default 'published', accepted_offer_id uuid, created_at timestamptz default now()
);
create table price_offers (
  id uuid primary key default gen_random_uuid(),
  request_id uuid references service_requests on delete cascade,
  professional_id uuid not null, price_pkr integer not null,
  arrival_minutes integer, completion_hours numeric, message text,
  status text default 'pending', created_at timestamptz default now()
);
`;
