import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";

const root = process.cwd();
const source = fs.readFileSync(path.join(root, "src/data/vendors.ts"), "utf8");
const compiled = ts.transpile(source, { module: ts.ModuleKind.CommonJS });
const loadedModule = { exports: {} };
vm.runInNewContext(compiled, { module: loadedModule, exports: loadedModule.exports });
const vendors = loadedModule.exports.vendors;

const quote = value => value == null ? "NULL" : `'${String(value).replaceAll("'", "''")}'`;
const textArray = values => `ARRAY[${values.map(quote).join(", ")}]::text[]`;
const rows = vendors.map(vendor => `  (${[
  quote(vendor.id),
  quote(vendor.name),
  quote(vendor.website),
  textArray(vendor.categories),
  quote(vendor.description),
  textArray(vendor.products),
  quote(vendor.useCase),
  textArray(vendor.integrations),
  quote(vendor.docs ?? null),
  quote(vendor.api),
  quote(vendor.market),
  quote(vendor.contact ?? null),
  quote(vendor.website),
  quote(vendor.verified),
  quote("Not evaluated"),
  quote("Unknown"),
  quote("Unknown"),
  quote("Unknown"),
  quote("Unknown"),
].join(", ")})`).join(",\n");

const sql = `-- Vendor Operations Hub: public fintech vendor directory
-- Re-runnable: existing vendor records and evaluation statuses are preserved.
-- Anonymous visitors may read records and update evaluation_status only.

create table if not exists public.vendors (
  id text primary key,
  name text not null,
  website text not null,
  categories text[] not null default '{}',
  description text not null,
  products text[] not null default '{}',
  lending_use_case text not null,
  integrations text[] not null default '{}',
  docs_url text,
  api_status text not null default 'Unknown'
    check (api_status in ('Verified', 'Not verified', 'Unknown')),
  market text not null default 'Unknown',
  contact text,
  source_url text not null,
  last_verified date,
  evaluation_status text not null default 'Not evaluated'
    check (evaluation_status in ('Not evaluated', 'Evaluated', 'Approved', 'Onboarding', 'Active', 'Paused', 'Rejected')),
  operational_status text not null default 'Unknown'
    check (operational_status in ('Unknown', 'Not connected', 'Ready', 'In progress', 'Blocked', 'Live', 'Paused', 'Rejected')),
  contract_status text not null default 'Unknown',
  integration_status text not null default 'Unknown',
  commercial_relationship_status text not null default 'Unknown',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.vendors (
  id, name, website, categories, description, products, lending_use_case,
  integrations, docs_url, api_status, market, contact, source_url, last_verified,
  evaluation_status, operational_status, contract_status, integration_status,
  commercial_relationship_status
) values
${rows}
on conflict (id) do nothing;

create or replace function public.set_vendor_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists vendors_set_updated_at on public.vendors;
create trigger vendors_set_updated_at
  before update on public.vendors
  for each row execute function public.set_vendor_updated_at();

alter table public.vendors enable row level security;

-- Remove any broad default table permissions before granting the minimum access.
revoke all privileges on table public.vendors from public, anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on table public.vendors to anon, authenticated;
grant update (evaluation_status, operational_status) on table public.vendors to anon, authenticated;

drop policy if exists "Anyone can read vendor directory" on public.vendors;
create policy "Anyone can read vendor directory"
  on public.vendors for select to anon, authenticated
  using (true);

drop policy if exists "Anyone can change vendor evaluation status" on public.vendors;
create policy "Anyone can change vendor evaluation status"
  on public.vendors for update to anon, authenticated
  using (true)
  with check (true);

-- No INSERT, DELETE, TRUNCATE, or edits to vendor facts are granted to visitors.
`;

const output = path.join(root, "supabase/setup.sql");
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, sql, "utf8");
console.log(`Created ${output} with ${vendors.length} vendor records.`);
