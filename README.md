# Vendor Operations Hub

A lightweight fintech vendor intelligence directory built as a portfolio project. It helps teams discover real financial technology providers, compare capabilities, and track vendor evaluation and operational readiness.

## Features

- Directory of 44 real vendors across eight financial technology categories.
- Search, category and API documentation filters, and side-by-side comparison.
- Vendor profiles with official websites, products, lending use cases, integration methods, sources, and verification dates.
- Separate evaluation, operational, contract, integration, and commercial relationship statuses.
- Shared status updates stored in Supabase. No user login is required.
- Public visitors can update evaluation and operational statuses; they cannot change company facts or delete records.

## Tech stack

- Next.js 16, React 19, TypeScript, and Tailwind CSS 4.
- Supabase PostgREST with Row Level Security and a public publishable key.

## Run locally

Requirements: Node.js 20.9 or newer and npm.

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local` and add your Supabase project URL and publishable key.
3. Run `supabase/setup.sql` in your Supabase project's SQL Editor.
4. Start the app: `npm run dev`
5. Open `http://localhost:3000`.

The SQL setup inserts the initial 44 vendor records. It can be run again without overwriting existing vendor records or resetting their statuses. See [the Supabase setup guide](supabase/README.md) for detailed steps.

## Data integrity

The directory is based on public company information. An API is marked verified only when public developer documentation is linked. Listing a company does not imply that Fuse has evaluated, approved, contracted with, or integrated that company. Contract, integration, operational, and commercial relationship statuses are tracked independently.
