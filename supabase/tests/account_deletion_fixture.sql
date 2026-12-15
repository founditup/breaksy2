-- Isolated local PostgreSQL fixture only. Never run against a live database.
create role anon;
create role authenticated;
create role service_role;
create schema auth;
create schema private;
create table auth.users (id uuid primary key);
create table public.qb_profiles (id uuid primary key references auth.users(id) on delete cascade);
create table public.qb_groups (
  id uuid primary key,
  creator_id uuid not null references public.qb_profiles(id) on delete restrict
);
create table public.qb_group_members (
  group_id uuid references public.qb_groups(id) on delete cascade,
  user_id uuid references public.qb_profiles(id) on delete cascade,
  role text not null check (role in ('owner', 'admin', 'member')),
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create unique index qb_group_members_one_owner_idx on public.qb_group_members (group_id) where role = 'owner';
create table public.qb_payment_transactions (
  id integer primary key,
  user_id uuid not null references public.qb_profiles(id) on delete restrict
);
create table private.qb_content_drafts (
  id integer primary key,
  created_by uuid not null references auth.users(id) on delete restrict
);
create table public.qb_posts (
  id integer primary key,
  author_id uuid not null references public.qb_profiles(id) on delete cascade
);
\ir ../migrations/20261203224826_account_deletion.sql

insert into auth.users values
  ('00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000002'),
  ('00000000-0000-4000-8000-000000000003');
insert into public.qb_profiles select id from auth.users;
insert into public.qb_groups values
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001'),
  ('10000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000001'),
  ('10000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000001');
insert into public.qb_group_members (group_id, user_id, role) values
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', 'owner'),
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002', 'admin'),
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000003', 'member'),
  ('10000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000001', 'owner'),
  ('10000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000001', 'owner'),
  ('10000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000003', 'member');
insert into public.qb_payment_transactions values (1, '00000000-0000-4000-8000-000000000001');
insert into private.qb_content_drafts values (1, '00000000-0000-4000-8000-000000000001');
insert into public.qb_posts values
  (1, '00000000-0000-4000-8000-000000000001'),
  (2, '00000000-0000-4000-8000-000000000002');

delete from auth.users where id = '00000000-0000-4000-8000-000000000001';
do $$
begin
  if (select count(*) from public.qb_profiles) <> 2 then raise exception 'Other profiles must survive'; end if;
  if exists (select 1 from public.qb_posts where id = 1) then raise exception 'Personal posts must cascade'; end if;
  if not exists (select 1 from public.qb_posts where id = 2) then raise exception 'Other posts must survive'; end if;
  if exists (select 1 from public.qb_payment_transactions where user_id is not null) then raise exception 'Billing link not removed'; end if;
  if exists (select 1 from private.qb_content_drafts where created_by is not null) then raise exception 'Draft link not removed'; end if;
  if exists (select 1 from public.qb_groups where id = '10000000-0000-4000-8000-000000000002') then raise exception 'Empty group must be deleted'; end if;
  if not exists (select 1 from public.qb_groups where id = '10000000-0000-4000-8000-000000000001' and creator_id = '00000000-0000-4000-8000-000000000002') then raise exception 'Admin must become creator'; end if;
  if not exists (select 1 from public.qb_group_members where group_id = '10000000-0000-4000-8000-000000000001' and user_id = '00000000-0000-4000-8000-000000000002' and role = 'owner') then raise exception 'Admin must become owner'; end if;
  if not exists (select 1 from public.qb_group_members where group_id = '10000000-0000-4000-8000-000000000003' and user_id = '00000000-0000-4000-8000-000000000003' and role = 'owner') then raise exception 'Member fallback must work'; end if;
  if has_function_privilege('authenticated', 'public.qb_account_deletion_ready()', 'execute') or has_function_privilege('anon', 'public.qb_account_deletion_ready()', 'execute') then raise exception 'Preflight must be server-only'; end if;
  if not has_function_privilege('service_role', 'public.qb_account_deletion_ready()', 'execute') then raise exception 'Server preflight permission missing'; end if;
end;
$$;
select 'Account deletion SQL checks passed' as result;
