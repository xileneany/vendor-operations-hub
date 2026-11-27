# Supabase setup

The setup script creates one `vendors` table for the current Vendor Directory and Portfolio Intelligence screens, then inserts the 44 real companies from `src/data/vendors.ts`.

## Run the SQL in Supabase

1. Sign in to the Supabase dashboard and open the project whose URL starts with `https://qkeztjhalcuawaxyxgqw.supabase.co`.
2. In the left navigation, open **SQL Editor**.
3. Choose **New query**.
4. Open `supabase/setup.sql` in this project, select all of its contents, and copy them.
5. Paste the SQL into the editor and press **Run**.
6. Wait for the success message. Then open **Table Editor** and select the `vendors` table. It should contain 44 rows.

The SQL can be run again safely: existing rows are left as they are, so public status changes will not be reset. The script enables row-level security, allows visitors to read the directory, and grants them permission to update only `evaluation_status` and `operational_status`. It grants no permission to insert or delete records, or to edit company facts. Contract, integration, and commercial relationship statuses begin as `Unknown` and remain separate from the two editable statuses.

## Connect the web app

The project root `.env.local` file already contains the Supabase URL and publishable key you provided. That publishable key is intended for browser use. Keep row-level security enabled and never put a `service_role` or secret key in this file.

After running the SQL, restart the development server so Next.js reads `.env.local`, then open `http://localhost:3000`. The header should show **Supabase · shared**. Changing a vendor's evaluation status saves it to the shared database, so other visitors see it too. No login or registration is required.
