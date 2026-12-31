/*
# Create crop_predictions table (single-tenant, no auth in DB)

1. Plain-English explanation
AgriSense saves every crop prediction the advisor produces (the inputs used, the city if weather was fetched, the top crop, and its match score) so users can review their history in the History tab. The app has a demo login in the browser only; there is no Supabase sign-in, so all access happens through the public (anon) role.

2. New Tables
- `crop_predictions`
  - `id` (uuid, primary key, auto-generated)
  - `created_at` (timestamp, defaults to now) — when the prediction was made
  - `city` (text, nullable) — city name if live weather was fetched
  - `n`, `p`, `k` (real, not null) — soil nitrogen, phosphorus, potassium values
  - `ph` (real, not null) — soil pH
  - `temperature` (real, not null) — temperature in Celsius
  - `humidity` (real, not null) — relative humidity %
  - `rainfall` (real, not null) — rainfall in mm
  - `top_crop` (text, not null) — name of the #1 recommended crop
  - `match_score` (real, not null) — match percentage of the top crop

3. Security
- Enable RLS on `crop_predictions`.
- Grant SELECT, INSERT, DELETE to `anon` and `authenticated` so the app can save, list, and remove predictions.
- Policies: anyone may insert predictions, read all predictions (they are shared demo data within this single-tenant app), and delete predictions.

4. Important notes
- The data is intentionally public/shared for this single-tenant demo app, so USING (true) policies are appropriate here.
*/

CREATE TABLE IF NOT EXISTS crop_predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  city text,
  n real NOT NULL,
  p real NOT NULL,
  k real NOT NULL,
  ph real NOT NULL,
  temperature real NOT NULL,
  humidity real NOT NULL,
  rainfall real NOT NULL,
  top_crop text NOT NULL,
  match_score real NOT NULL
);

ALTER TABLE crop_predictions ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE ON crop_predictions TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can insert predictions" ON crop_predictions;
CREATE POLICY "Anyone can insert predictions"
ON crop_predictions FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can view predictions" ON crop_predictions;
CREATE POLICY "Anyone can view predictions"
ON crop_predictions FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Anyone can delete predictions" ON crop_predictions;
CREATE POLICY "Anyone can delete predictions"
ON crop_predictions FOR DELETE
TO anon, authenticated
USING (true);