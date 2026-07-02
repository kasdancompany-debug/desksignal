-- Add buy_now tier for lead scoring labels (75-100)
alter type public.lead_tier add value if not exists 'buy_now';

-- Optional: store alert priority in metadata (already jsonb-capable via events/alerts context)
-- Alerts created by scoring engine use tier hot (50+) and buy_now (75+)
