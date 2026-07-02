# SignalDesk Go-Live Checklist

Your app is **deployed** at [https://desksignal.vercel.app](https://desksignal.vercel.app) but still runs on **demo data** for most of the dashboard. The pixel can write real events to Supabase when configured — everything else needs wiring.

Use this as your launch runbook.

---

## Current state (honest summary)

| Area | Status |
|------|--------|
| UI / UX | Ready — simplified "Today" dashboard, all feature pages |
| Vercel hosting | Live |
| GitHub | [kasdancompany-debug/desksignal](https://github.com/kasdancompany-debug/desksignal) |
| Pixel + `/api/track` | Can ingest to Supabase **if** env + DB seed exist |
| Dashboard data | **Demo** — Lone Star Motors placeholder numbers |
| Login / auth | **Not real** — `/dashboard` is publicly accessible |
| Chrome extension | Works against API, but VIN intel is still mock data |
| CRM push | API exists; UI button not mounted on dashboard |

**Temporary data removed (this commit):**
- Fake pixel debugger seed events (no pre-loaded Lone Star events)
- Fake login stat numbers (1,563 VIN views, etc.)
- Extension "Demo key: sd_ext_demo_key" hint
- Demo extension API key fallback in **production** (requires `SIGNALDESK_EXTENSION_API_KEY` on Vercel)

---

## Phase 1 — Must do before real customers (critical)

### 1. Supabase project
- [ ] Create a Supabase project
- [ ] Run `supabase/schema.sql` in the SQL editor
- [ ] Run `supabase/migrations/20260615000000_add_buy_now_tier.sql`
- [ ] Run `supabase/seed.sql` (fill in your dealership name, domain, pixel ID)

### 2. Vercel environment variables
Set these in **Vercel → Project → Settings → Environment Variables**:

| Variable | Required | Notes |
|----------|----------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | From Supabase dashboard |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | For auth (when wired) |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Tracking, scoring, CRM logs — **keep secret** |
| `NEXT_PUBLIC_APP_URL` | Yes | `https://desksignal.vercel.app` (or custom domain) |
| `NEXT_PUBLIC_PIXEL_SITE_ID` | Yes | Must match `tracked_sites.pixel_id` in DB |
| `SIGNALDESK_EXTENSION_API_KEY` | Yes | Generate: `openssl rand -hex 32` — not `sd_ext_demo_key` |
| `NEXT_PUBLIC_DEMO_MODE` | Yes | Set to **`false`** when using live data |
| `CRM_WEBHOOK_URL` | If using CRM | Your ADF/webhook endpoint |
| `CRM_WEBHOOK_SECRET` | If using CRM | Shared secret header |
| `OPENAI_API_KEY` | Optional | Only if `INSIGHT_PROVIDER=openai` |

### 3. Authentication (currently missing)
- [ ] Wire Supabase Auth on `/login` (email/password or magic link)
- [ ] Add `middleware.ts` to protect `/dashboard/*` routes
- [ ] Create `public.users` row linked to `dealerships` on signup
- [ ] **Until this is done:** anyone with the URL can view your dashboard

### 4. Install the pixel on the dealer website
- [ ] Copy snippet from **Pixel Install** page (after `PIXEL_SITE_ID` is set)
- [ ] Add to dealer site `<head>` or via GTM
- [ ] Confirm **Pixel Install → Test** shows live events (not seeded demo)
- [ ] Verify events in Supabase `events` table

### 5. Turn off demo mode
- [ ] Set `NEXT_PUBLIC_DEMO_MODE=false` on Vercel
- [ ] Redeploy
- [ ] Accept that dashboard will show **empty/zero** until Phase 2 wiring is done

---

## Phase 2 — Wire dashboard to real data (core product)

The ingestion pipeline exists (`/api/track` → `ingest.ts` → `scoring` → DB). The UI still reads `placeholder-data.ts`. You need to connect them.

### Replace mock reads with Supabase queries
- [ ] **Opportunity Feed** — query `visitors` + `sessions` + `lead_scores` by intent
- [ ] **Lost Opportunity** — detect from `events` (form_start without submit, finance clicks)
- [ ] **Alerts** — read/acknowledge from `alerts` table (scores already write here)
- [ ] **Vehicles** — read from `vehicles` table (populated by VIN views)
- [ ] **Sessions** — read from `sessions` + `events`
- [ ] **Today dashboard** — hot shoppers, lost opps, buy-now from live queries
- [ ] **Settings** — read/write `dealerships` (thresholds, notification email)

### Multi-tenant scoping
- [ ] Every query filtered by logged-in user's `dealership_id`
- [ ] Extension VIN API (`vin-lookup.ts`) queries real `vehicles` + `events`

### Files still using demo data (grep `placeholder-data`)
`src/lib/placeholder-data.ts`, `mock-profiles.ts`, `marketing-attribution/index.ts`, `salesperson-intelligence/metrics.ts`, `morning-briefing/index.ts`, and ~20 more imports — retire these as each page goes live.

---

## Phase 3 — Sales team rollout

### Chrome extension
- [ ] Set `SIGNALDESK_EXTENSION_API_KEY` on Vercel
- [ ] Rebuild extension: `cd extension && npm run build`
- [ ] Load `extension/dist` in Chrome (or publish to Chrome Web Store)
- [ ] Extension URL: `https://desksignal.vercel.app`
- [ ] Distribute API key securely to sales team (not in email/chat)

### BDC workflow
- [ ] Train team on **Today** → Call hot shoppers → Lost Opportunity → BDC Assistant
- [ ] Set response-time SLA (5 min for buy-now leads)
- [ ] Use **Salesperson Intelligence** for coaching (currently hardcoded rep stats until wired)

### CRM
- [ ] Configure `CRM_WEBHOOK_URL` for your CRM (VinSolutions, Elead, etc.)
- [ ] Mount **Push to CRM** on dashboard or opportunity feed
- [ ] Test CSV / ADF export with real hot leads

---

## Phase 4 — Nice to have (improves value, not blocking)

- [ ] **OpenAI insights** — implement `src/lib/insights/providers/openai.ts` (currently mock)
- [ ] **Marketing attribution** — integrate Google/Meta APIs (currently hardcoded campaigns)
- [ ] **Morning briefing email** — cron + SendGrid/Resend at 7 AM
- [ ] **Custom domain** — `app.yourdealership.com` on Vercel
- [ ] **Salesperson stats** — wire to CRM or manual entry instead of `SALESPERSON_STATS`
- [ ] **Manager report email** — automate `/api/reports/daily-manager`

---

## What will make this BETTER

| Investment | Why it helps |
|------------|--------------|
| **5-minute lead response SLA** | Biggest driver of 3–5 extra deals/month — product surfaces who to call; team must act |
| **Real auth + one dealership per account** | Security and trust; required before multiple stores |
| **Pixel on every VDP** | Without it, the app is a static demo |
| **Wire Opportunity Feed to live scores** | Turns the simplified Today page into real money |
| **BDC Assistant in daily workflow** | Low effort — copy/paste SMS/email for hot shoppers |
| **Custom domain + SSL** | Professional; extension and pixel URLs look legitimate |
| **Strong extension API key** | Prevents strangers from pulling your shopper data |

---

## What will make this WORSE

| Mistake | Risk |
|---------|------|
| **Leaving dashboard public** | Competitors or bots see your shopper intelligence |
| **Keeping `sd_ext_demo_key` in production** | Anyone can call your extension API |
| **Skipping pixel install** | Dashboard stays fake forever |
| **Adding more dashboard widgets** | Overwhelms the team again — keep "Today" focused |
| **Marketing modules with fake ad data** | Managers make budget decisions on fiction — hide or wire real APIs |
| **Broad extension permissions (`<all_urls>`)** | Chrome Web Store rejection; security concern |
| **`SUPABASE_SERVICE_ROLE_KEY` in client code** | Never expose — server only |
| **Promising AI consultant numbers as gospel** | Rule-based on demo data until wired — label as estimates |

---

## Quick verification after each deploy

```text
1. Visit /pixel — snippet shows your real PIXEL_SITE_ID
2. Trigger test event — appears in debugger (not pre-seeded)
3. Check Supabase events table — new rows
4. Extension verify — works with production key, fails with demo key
5. /dashboard — shows real counts (after Phase 2) or honest empty state
6. /login — cannot reach /dashboard without auth (after Phase 1 auth)
```

---

## Recommended launch order

1. Supabase + env vars + pixel on dealer site (start collecting data)
2. Auth + middleware (lock the dashboard)
3. Wire Opportunity Feed + Today dashboard to live data
4. Extension to sales team with production API key
5. CRM webhook for hot leads
6. Everything else (reports, marketing, AI) as Phase 2+

---

## Need help prioritizing?

**Minimum viable go-live:** Phase 1 + pixel collecting data + auth.

**Minimum viable sales tool:** Above + Opportunity Feed wired to `lead_scores`.

The UI is ahead of the data layer. You're not rebuilding the product — you're **connecting the pipes that already exist** from the pixel to the database.
