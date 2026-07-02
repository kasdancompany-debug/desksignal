-- Production seed template for SignalDesk
-- Run in Supabase SQL editor AFTER applying schema.sql
-- Replace placeholder values before running

-- 1. Dealership
INSERT INTO dealerships (id, name, website, timezone, notification_email, hot_lead_threshold, warm_lead_threshold)
VALUES (
  gen_random_uuid(),  -- or a fixed UUID you reference elsewhere
  'Your Dealership Name',
  'https://www.yourdealership.com',
  'America/Chicago',
  'leads@yourdealership.com',
  75,
  45
)
ON CONFLICT DO NOTHING;

-- 2. Tracked site (pixel) — copy the generated pixel_id into NEXT_PUBLIC_PIXEL_SITE_ID
-- Replace :dealership_id with the UUID from step 1
/*
INSERT INTO tracked_sites (dealership_id, domain, pixel_id, name)
VALUES (
  ':dealership_id',
  'yourdealership.com',
  'sd_px_' || encode(gen_random_bytes(8), 'hex'),
  'Main website'
);
*/

-- 3. Auth user link — after creating a user in Supabase Auth, link them to the dealership
/*
INSERT INTO users (id, dealership_id, email, role)
VALUES (
  ':auth_user_uuid',
  ':dealership_id',
  'admin@yourdealership.com',
  'admin'
);
*/

-- No visitor, session, or event seed data — those come from the live pixel.
