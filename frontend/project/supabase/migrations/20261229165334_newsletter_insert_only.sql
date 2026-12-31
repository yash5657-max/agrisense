/*
# Tighten newsletter_subscribers to insert-only

1. Plain-English explanation
The signup form only needs to save an email. Duplicate signups are detected by the database's unique rule (the form shows a friendly "already subscribed" message when that happens), so reading rows back is unnecessary. This change removes read access entirely.

2. Modified Tables
- `newsletter_subscribers`: no schema change; only privileges and policies change.

3. Security
- Revoke SELECT from `anon` and `authenticated`.
- Drop the read policy, leaving only the insert policy.
*/

REVOKE SELECT ON newsletter_subscribers FROM anon, authenticated;

DROP POLICY IF EXISTS "Anyone can check their own subscription" ON newsletter_subscribers;