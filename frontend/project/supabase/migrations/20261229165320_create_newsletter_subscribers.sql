/*
# Create newsletter_subscribers table

1. Plain-English explanation
The site has a signup form in the footer. Visitors who submit their email address are stored here so the roastery can send them the monthly coffee bulletin. No sign-in exists on this site, so all access happens through the public (anon) role.

2. New Tables
- `newsletter_subscribers`
  - `id` (uuid, primary key, auto-generated)
  - `email` (text, unique, not null) — the subscriber's email address
  - `created_at` (timestamp, defaults to now) — when they signed up

3. Security
- Enable RLS on `newsletter_subscribers`.
- Grant INSERT and SELECT to `anon` and `authenticated` so the public form can save signups.
- Policies: anyone may insert a new subscription; anyone may check whether their own email already exists (used to show a friendly "already subscribed" message). No updates or deletes are exposed.

4. Important notes
- Subscribers can never read other people's emails: the SELECT policy filters on a matching email supplied by the caller.
- The unique constraint on `email` prevents duplicate subscriptions at the database level.
*/

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON newsletter_subscribers TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can subscribe" ON newsletter_subscribers;
CREATE POLICY "Anyone can subscribe"
ON newsletter_subscribers FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can check their own subscription" ON newsletter_subscribers;
CREATE POLICY "Anyone can check their own subscription"
ON newsletter_subscribers FOR SELECT
TO anon, authenticated
USING (email = current_setting('request.headers', true)::json->>'x-supabase-match-email');