-- Operational Hub expansion for the public portfolio demo.
-- Run after setup.sql. Demo client/deployment records below are fictional.
-- Public visitors can read; changes in the UI are isolated to their own browser.

begin;

-- Correct the original public directory policy: visitors must not edit shared rows.
alter table public.vendors enable row level security;
revoke all privileges on table public.vendors from public, anon, authenticated;
grant select on table public.vendors to anon, authenticated;
drop policy if exists "Anyone can change vendor evaluation status" on public.vendors;
drop policy if exists "Anyone can read vendor directory" on public.vendors;
drop policy if exists "Public can read vendor directory" on public.vendors;
create policy "Public can read vendor directory" on public.vendors for select to anon, authenticated using (true);

create table if not exists public.clients (
  id text primary key,
  name text not null,
  segment text not null,
  owner text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.deployments (
  id text primary key,
  client_id text not null references public.clients(id) on delete restrict,
  name text not null,
  owner text not null,
  target_date date not null,
  status text not null check(status in ('Planning','In progress','At risk','Ready for launch','Live','Paused')),
  next_action text not null,
  next_action_owner text not null,
  next_action_due date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.vendor_contracts (
  id text primary key,
  vendor_id text not null references public.vendors(id) on delete restrict,
  product text not null,
  status text not null check(status in ('Draft','Under review','Pending signature','Signed','Renewal due','Expired')),
  renewal_date date not null,
  coverage text not null,
  commitment text not null default 'Not disclosed',
  created_at timestamptz not null default now()
);
alter table public.vendors add column if not exists documentation_status text not null default 'Not yet researched'
  check(documentation_status in ('Verified','Public documentation available','Access required','Not found','Not yet researched'));
alter table public.vendors add column if not exists documentation_verified_at date;
update public.vendors set documentation_status='Public documentation available'
where docs_url is not null and documentation_status='Not yet researched';
update public.vendors set docs_url='https://www.prove.com/'
where id='prove' and docs_url is null;
update public.vendors set documentation_status='Public documentation available'
where id='prove' and documentation_status='Not yet researched';
update public.vendors set documentation_status='Verified'
where id in ('fis','fiserv','jack-henry','temenos','experian','equifax','socure','persona','alloy');
update public.vendors set documentation_status='Access required'
where id='feedzai';
update public.vendors set docs_url=case id
  when 'fis' then 'https://codeconnect.fisglobal.com/developerToolkit/009CD2187D424EF89CFEADC54912E2E7'
  when 'jack-henry' then 'https://jackhenry.dev/digital-core-api-docs/'
  when 'feedzai' then 'https://support.feedzai.com/hc/en-us/articles/13293005655955-How-do-I-request-access-to-the-Feedzai-documentation-portal'
  when 'socure' then 'https://developer.socure.com/login'
  when 'persona' then 'https://docs.withpersona.com/getting-started'
  when 'alloy' then 'https://developer.alloy.com/public/docs/introduction'
  else docs_url end,
  api_status=case when id in ('socure','alloy') and api_status='Unknown' then 'Verified' else api_status end
where id in ('fis','jack-henry','feedzai','socure','persona','alloy');
update public.vendors set documentation_verified_at='2026-11-27'
where id in ('fis','fiserv','jack-henry','temenos','experian','equifax','socure','persona','alloy','feedzai');
update public.vendors set api_status='Verified' where id='jack-henry' and api_status='Unknown';

create table if not exists public.deployment_vendors (
  id text primary key,
  deployment_id text not null references public.deployments(id) on delete cascade,
  vendor_id text not null references public.vendors(id) on delete restrict,
  product text not null,
  contract_readiness text not null check(contract_readiness in ('Not started','In progress','Ready','Blocked')),
  documentation_readiness text not null check(documentation_readiness in ('Not started','In progress','Ready','Blocked')),
  credentials_readiness text not null check(credentials_readiness in ('Not started','In progress','Ready','Blocked')),
  technical_readiness text not null check(technical_readiness in ('Not started','In progress','Ready','Blocked')),
  blocker text not null default '',
  dependency_order integer not null default 1,
  unique(deployment_id,vendor_id,product)
);

create table if not exists public.vendor_requests (
  id text primary key,
  vendor_id text not null references public.vendors(id) on delete restrict,
  client_id text references public.clients(id) on delete restrict,
  deployment_id text references public.deployments(id) on delete restrict,
  category text not null check(category in ('API documentation','API credentials','Static IP configuration','IP restrictions','Key rotation','Security questionnaire','Compliance documentation','Certificate renewal','Product activation','Technical clarification','Vendor incident','Contract amendment')),
  title text not null,
  priority text not null check(priority in ('Low','Medium','High','Critical')),
  status text not null check(status in ('Open','In progress','Waiting on vendor','Resolved','Closed')),
  owner text not null,
  due_date date not null,
  next_follow_up date,
  resolution_notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.ops_tasks (
  id text primary key,
  title text not null,
  vendor_id text not null references public.vendors(id) on delete restrict,
  client_id text not null references public.clients(id) on delete restrict,
  deployment_id text not null references public.deployments(id) on delete restrict,
  request_id text references public.vendor_requests(id) on delete set null,
  owner text not null,
  priority text not null check(priority in ('Low','Medium','High','Critical')),
  due_date date not null,
  status text not null check(status in ('Open','In progress','Waiting on vendor','Completed')),
  next_action text not null,
  notes text not null default '',
  category text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.ops_tasks add column if not exists request_id text references public.vendor_requests(id) on delete set null;

create table if not exists public.vendor_onboarding (
  vendor_id text primary key references public.vendors(id) on delete restrict,
  stage text not null check(stage in ('Vendor requested','Initial assessment','NDA requested','NDA signed','Agreement under review','Commercial terms agreed','Contract signed','API documentation received','Credentials received','Implementation contact assigned','Technical requirements completed','Ready for integration','Integration completed','Operational / Live')),
  updated_at date not null default current_date,
  next_action text not null,
  owner text not null,
  stage_history jsonb not null default '[]'::jsonb
);
alter table public.vendor_onboarding add column if not exists stage_history jsonb not null default '[]'::jsonb;

create table if not exists public.client_vendor_products (
  id text primary key,
  client_id text not null references public.clients(id) on delete restrict,
  vendor_id text not null references public.vendors(id) on delete restrict,
  product text not null,
  version text not null default 'Not recorded',
  configuration text not null default '',
  contract_id text references public.vendor_contracts(id) on delete restrict,
  integration_status text not null check(integration_status in ('Not started','In progress','Ready','Blocked')),
  operational_status text not null check(operational_status in ('Not started','In progress','Ready','Blocked')),
  activation_date text not null default 'Not activated',
  unique(client_id,vendor_id,product)
);

create table if not exists public.activity_log (
  id bigint generated always as identity primary key,
  entity_type text not null,
  entity_id text not null,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  actor_label text not null default 'Demo user',
  created_at timestamptz not null default now()
);

insert into public.clients(id,name,segment,owner) values
 ('client-northstar','Northstar Lending','Consumer lending','Jordan Lee'),
 ('client-harbor','Harborline Credit','Credit union','Morgan Chen'),
 ('client-pioneer','Pioneer Business Finance','Small business lending','Taylor Brooks')
on conflict(id) do nothing;

insert into public.deployments(id,client_id,name,owner,target_date,status,next_action,next_action_owner,next_action_due) values
 ('dep-northstar','client-northstar','Digital loan origination','Jordan Lee','2026-12-18','At risk','Confirm identity API credentials','Casey Rivera','2026-12-02'),
 ('dep-harbor','client-harbor','Member lending modernization','Morgan Chen','2027-01-22','In progress','Complete document workflow review','Morgan Chen','2026-12-08'),
 ('dep-pioneer','client-pioneer','Business loan payments','Taylor Brooks','2027-02-12','Planning','Schedule banking API discovery','Taylor Brooks','2026-12-12')
on conflict(id) do nothing;

insert into public.vendor_contracts(id,vendor_id,product,status,renewal_date,coverage,commitment) values
 ('contract-socure-demo','socure','Socure Verify','Signed','2027-08-31','Northstar Lending · Identity verification','Not disclosed'),
 ('contract-plaid-demo','plaid','Auth and Transactions','Under review','2027-12-31','Northstar Lending · Account connectivity','Not disclosed'),
 ('contract-blend-demo','blend','Blend Platform','Signed','2027-01-15','Harborline Credit · Lending workflow','Not disclosed'),
 ('contract-modern-treasury-demo','modern-treasury','Payments and reconciliation','Draft','2027-12-31','Pioneer Business Finance · Payments','Not disclosed')
on conflict(id) do nothing;

insert into public.deployment_vendors(id,deployment_id,vendor_id,product,contract_readiness,documentation_readiness,credentials_readiness,technical_readiness,blocker,dependency_order) values
 ('dep-v-northstar-socure','dep-northstar','socure','Socure Verify','Ready','Ready','Blocked','In progress','Demo blocker: sandbox credential handoff is not recorded.',1),
 ('dep-v-northstar-plaid','dep-northstar','plaid','Auth and Transactions','In progress','Ready','In progress','Not started','Demo blocker: contract coverage needs confirmation.',2),
 ('dep-v-harbor-blend','dep-harbor','blend','Blend Platform','Ready','In progress','Ready','In progress','Demo blocker: document workflow review remains open.',1),
 ('dep-v-pioneer-modern-treasury','dep-pioneer','modern-treasury','Payments and reconciliation','Not started','Ready','Not started','Not started','Demo blocker: discovery is pending.',1)
on conflict(id) do nothing;

insert into public.vendor_requests(id,vendor_id,client_id,deployment_id,category,title,priority,status,owner,due_date,next_follow_up,resolution_notes) values
 ('request-socure-credentials','socure','client-northstar','dep-northstar','API credentials','Confirm sandbox credential delivery','Critical','Waiting on vendor','Casey Rivera','2026-12-02','2026-12-02','Demo request; no actual keys or secrets are recorded.'),
 ('request-plaid-contract','plaid','client-northstar','dep-northstar','Contract amendment','Clarify product coverage for account data','High','In progress','Jordan Lee','2026-12-04','2026-12-03','Demo request; commercial terms are not represented as real.')
on conflict(id) do nothing;

insert into public.ops_tasks(id,title,vendor_id,client_id,deployment_id,request_id,owner,priority,due_date,status,next_action,notes,category) values
 ('task-credentials','Confirm sandbox credentials and secure delivery path','socure','client-northstar','dep-northstar','request-socure-credentials','Casey Rivera','Critical','2026-12-02','Waiting on vendor','Follow up with vendor implementation contact','Demo item. No actual credentials are stored here.','API credentials'),
 ('task-contract','Confirm contract coverage for account data products','plaid','client-northstar','dep-northstar','request-plaid-contract','Jordan Lee','High','2026-12-04','Open','Review product coverage with legal','Demo item; no real Fuse agreement is represented.','Contract coverage'),
 ('task-docs','Review borrower document workflow requirements','blend','client-harbor','dep-harbor',null,'Morgan Chen','Medium','2026-12-08','In progress','Record required document types','Demo item.','Documentation'),
 ('task-discovery','Schedule payments implementation discovery','modern-treasury','client-pioneer','dep-pioneer',null,'Taylor Brooks','Medium','2026-12-12','Open','Coordinate availability','Demo item.','Technical clarification')
on conflict(id) do nothing;

insert into public.vendor_onboarding(vendor_id,stage,updated_at,next_action,owner,stage_history) values
 ('socure','Credentials received','2026-11-27','Validate the sandbox access handoff','Casey Rivera','[]'::jsonb),
 ('plaid','Agreement under review','2026-11-27','Confirm product coverage in agreement','Jordan Lee','[]'::jsonb),
 ('blend','API documentation received','2026-11-27','Complete document workflow review','Morgan Chen','[]'::jsonb),
 ('modern-treasury','Initial assessment','2026-11-27','Hold technical discovery','Taylor Brooks','[]'::jsonb)
on conflict(vendor_id) do nothing;

insert into public.client_vendor_products(id,client_id,vendor_id,product,version,configuration,contract_id,integration_status,operational_status,activation_date) values
 ('rel-northstar-socure','client-northstar','socure','Socure Verify','Not recorded','Identity verification workflow · demo only','contract-socure-demo','In progress','In progress','Not activated'),
 ('rel-northstar-plaid','client-northstar','plaid','Auth and Transactions','Not recorded','Account connectivity · demo only','contract-plaid-demo','Not started','Not started','Not activated'),
 ('rel-harbor-blend','client-harbor','blend','Blend Platform','Not recorded','Loan origination · demo only','contract-blend-demo','In progress','In progress','Not activated'),
 ('rel-pioneer-modern','client-pioneer','modern-treasury','Payments and reconciliation','Not recorded','Payment operations · demo only','contract-modern-treasury-demo','Not started','Not started','Not activated')
on conflict(id) do nothing;

-- All demo records are public read-only. The app stores demo edits in local browser storage.
do $$ declare t text; begin
  foreach t in array array['clients','deployments','vendor_contracts','deployment_vendors','vendor_requests','ops_tasks','vendor_onboarding','client_vendor_products','activity_log'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all privileges on table public.%I from public, anon, authenticated',t);
    execute format('grant select on table public.%I to anon, authenticated',t);
    execute format('drop policy if exists "Public can read demo %s" on public.%I',t,t);
    execute format('create policy "Public can read demo %s" on public.%I for select to anon, authenticated using (true)',t,t);
  end loop;
end $$;

commit;
