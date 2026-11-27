# Vendor Operations Hub

A fintech Vendor Operations workspace for exploring real financial technology providers and reviewing fictional client implementation scenarios.

## Features

- Directory of 44 real vendors across eight financial technology categories.
- Deployment Control Center with go-live dates, vendor dependencies, blockers, progress, and next actions.
- Daily action queue with due dates, priorities, status updates, owners, and notes.
- Vendor onboarding pipeline with 14 lifecycle stages and local stage-change history.
- Contract tracker and client-vendor-product relationship map.
- Rules-based Operations Assistant that explains risk, prioritizes work, summarizes requests, drafts unsent emails, and produces weekly reports from application records.
- Search, category filters, vendor profiles, and side-by-side comparison.
- Vendor profiles with official websites, products, lending use cases, integration methods, sources, documentation research states, and verification dates.
- Separate directory evaluation, contract, integration, and operational readiness fields.
- Public visitors can read Supabase records without logging in. Demo changes stay in their own browser.

## Tech stack

- Next.js 16, React 19, TypeScript, and Tailwind CSS 4.
- Supabase PostgREST with Row Level Security and a public publishable key.

The Operations Assistant is deterministic decision support, not a connected generative AI service. It uses no paid AI API and does not send messages or make approvals.

## Run locally

Requirements: Node.js 20.9 or newer and npm.

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local` and add your Supabase project URL and publishable key.
3. Run `supabase/setup.sql`, then the latest `supabase/operational_hub.sql` in your Supabase project's SQL Editor. After an app update, rerun the operational script to add any new read-only fields.
4. Start the app: `npm run dev`
5. Open `http://localhost:3000`.

The initial SQL creates the 44-vendor directory. The operational migration adds read-only demo clients, deployments, tasks, onboarding, agreements, and client-product links. Both scripts can be run again safely. See [the Supabase setup guide](supabase/README.md) for detailed steps.

## Data integrity

The directory uses public company information. Listing a vendor does not imply Fuse evaluated, approved, contracted with, or integrated it. Client names, deployments, contract entries, and operational statuses shown in the portfolio workspace are fictional sample data. The public database key can read records only after the migration; no service-role key is used. Changes to demo records and vendor statuses are isolated to the visitor's browser and are not shared with other visitors.
