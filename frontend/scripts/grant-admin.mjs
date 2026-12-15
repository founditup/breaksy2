import {execFileSync} from 'node:child_process';

const [email,projectRef]=process.argv.slice(2);
if(!email || !/^[a-zA-Z0-9._+%-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email) || !/^[a-z]{20}$/.test(projectRef || '')) {
  console.error('Usage: DATABASE_URL=... node scripts/grant-admin.mjs APP_LOGIN_EMAIL SUPABASE_PROJECT_REF'); process.exit(1);
}
if(!process.env.DATABASE_URL) { console.error('DATABASE_URL must be supplied through the environment, never in source.'); process.exit(1); }
const url=new URL(process.env.DATABASE_URL);
if(!url.hostname.includes(projectRef) && !url.username.includes(projectRef)) {
  console.error('Database connection does not match the explicitly selected Supabase project.');process.exit(1);
}
const normalized=email.toLowerCase();
const sql=`begin;
do $$ begin
  if not exists (select 1 from auth.users where lower(email)='${normalized}' and email_confirmed_at is not null) then
    raise exception 'No verified Breaksy app login matches this email. No admin granted.';
  end if;
end $$;
insert into private.qb_admin_allowlist(email) values ('${normalized}') on conflict(email) do nothing;
commit;`;
const env={...process.env,PGHOST:url.hostname,PGPORT:url.port || '5432',PGUSER:decodeURIComponent(url.username),PGPASSWORD:decodeURIComponent(url.password),PGDATABASE:url.pathname.slice(1),PGSSLMODE:'verify-full'};
execFileSync('psql',['-v','ON_ERROR_STOP=1','-q'],{input:sql,env,stdio:['pipe','inherit','inherit']});
console.log('Super-admin allowlist updated for the specified verified app login.');
