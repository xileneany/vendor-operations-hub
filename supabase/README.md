# Supabase setup

This project uses two SQL scripts: `setup.sql` creates the real fintech vendor directory; `operational_hub.sql` adds fictional, read-only portfolio scenarios for deployments, action items, onboarding, contracts, and client/vendor/product relationships. The operational examples do not represent Fuse clients or agreements.

## Run the SQL in Supabase

1. Sign in to the Supabase dashboard and open the project whose URL starts with `https://qkeztjhalcuawaxyxgqw.supabase.co`.
2. In the left navigation, open **SQL Editor**.
3. Choose **New query**.
4. Open `supabase/setup.sql`, copy all of it into the SQL Editor, and press **Run**.
5. Open a second **New query**. Copy all of `supabase/operational_hub.sql` into the editor and press **Run**.
6. Open **Table Editor**. Confirm that `vendors` contains 44 companies and that the operational tables such as `deployments`, `ops_tasks`, and `vendor_contracts` exist.

Both scripts can be run again. If you already ran an earlier copy of `operational_hub.sql`, run the latest copy again after updating the project; it adds the documentation research fields and links request records to tasks. It removes public update permissions from the vendor directory and applies read-only access to all demo tables. Visitors cannot create, update, or delete shared records. The application saves interaction changes in browser storage on that visitor's device. Supabase changes are not shared. Do not put a service-role key in the web application.

## Connect the web app

The project root `.env.local` file already contains the Supabase URL and publishable key you provided. That publishable key is intended for browser use. Keep row-level security enabled and never put a `service_role` or secret key in this file.

After running both SQL scripts, restart the development server so Next.js reads `.env.local`, then open `http://localhost:3000`. The header should show **Supabase · read only**. Try changing a task status or vendor demo status, then refresh the page: the change should remain in that browser. Use **Reset demo changes** in the sidebar to restore the original sample values.

## Vendor documentation status

The directory records documentation state separately from API availability and integration readiness. The statuses are `Verified`, `Public documentation available`, `Access required`, `Not found`, and `Not yet researched`. The current research pass marks nine official developer portals as verified and Feedzai's documentation as access-required; other companies retain the available or not-yet-researched state. Recheck official sources before making procurement or integration decisions.

## Operations Assistant

The Operations Assistant uses deterministic rules over current deployments, dependencies, tasks, requests, contracts, and vendor documentation records. It can explain readiness risk, prioritize follow-ups, summarize requests, draft an unsent vendor email, and prepare a weekly summary. No external generative AI is connected. Email drafts are never sent, and the assistant cannot approve vendors or alter critical records.

## Security and scope

The publishable key is visible in the browser by design, so Row Level Security and SQL grants limit it to reading these portfolio records. The tables are suitable for this public portfolio demo, not for real customer, contract, credential, or production implementation data. Persistent team editing, activity history visible across devices, and real client deployments require authenticated users and server-side authorization, which are not included in this public demo.
