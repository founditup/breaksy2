-- Empty disposable local database only; never run against production.
create role anon;
create role authenticated;
create schema auth;
create schema private;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.user_id',true),'')::uuid $$;
create function auth.jwt() returns jsonb language sql stable as $$ select jsonb_build_object('email',current_setting('test.email',true)) $$;
\ir ../migrations/20260912142952_admin_analytics_content.sql
\ir ../migrations/20260912153320_admin_heatmaps_content_governance.sql
\ir ../migrations/20261204234801_editorial_bulk_import.sql
insert into auth.users values
('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002'),('00000000-0000-4000-8000-000000000003');
insert into public.qb_analytics_events(user_id,session_id,event_name,feature,platform,occurred_at) values
('00000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','screen_view','home','web',current_date),
('00000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000002','screen_view','home','android',current_date-6),
('00000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000003','screen_view','home','ios',current_date-29);
select set_config('test.user_id','00000000-0000-4000-8000-000000000001',false);
select set_config('test.email','admin@breaksy.app',false);
do $$
declare result jsonb;
begin
  result := public.qb_admin_dashboard(30);
  if result#>>'{totals,dau}' <> '1' or result#>>'{totals,wau}' <> '2' or result#>>'{totals,mau}' <> '3' then raise exception 'Wrong DAU/WAU/MAU'; end if;
  perform public.qb_admin_import_content('[{"slug":"test-editorial-plan","title":"A real editorial test title","keyword":"quit smoking at work","sections":[],"status":"published","reviewedBy":"fake","quality":{"medical_safety":true}}]');
  perform public.qb_admin_import_content('[{"slug":"test-editorial-plan","title":"An updated editorial test title","keyword":"quit smoking at work","sections":[]}]');
  if (select count(*) from private.qb_content_drafts) <> 1 then raise exception 'Import must be idempotent'; end if;
  if exists(select 1 from private.qb_content_drafts where status <> 'draft' or document->>'status' <> 'draft' or document ? 'reviewedBy' or document#>>'{quality,medical_safety}' <> 'false') then raise exception 'Import must never publish or claim review'; end if;
  update private.qb_content_drafts set status='review';
  result := public.qb_admin_import_content('[{"slug":"test-editorial-plan","title":"Do not overwrite reviewed title","keyword":"quit smoking at work","sections":[]}]');
  if result->>'imported' <> '0' then raise exception 'Reviewed record overwritten'; end if;
  begin
    perform public.qb_admin_import_content('{}'); raise exception 'Object payload accepted';
  exception when sqlstate '22023' then null; end;
end $$;
select set_config('test.email','not-admin@example.invalid',false);
set role authenticated;
do $$ begin
  begin perform public.qb_admin_dashboard(30); raise exception 'Non-admin analytics leak'; exception when insufficient_privilege then null; end;
  begin perform public.qb_admin_import_content('[{}]'); raise exception 'Non-admin content write'; exception when insufficient_privilege then null; end;
  begin perform 1 from private.qb_content_drafts; raise exception 'Private content exposed'; exception when insufficient_privilege then null; end;
end $$;
reset role;
select 'Editorial security, import and DAU/WAU/MAU checks passed' as result;
