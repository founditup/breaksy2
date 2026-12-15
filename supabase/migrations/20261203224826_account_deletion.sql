-- Keep billing audit records without keeping a link to a deleted profile.
alter table public.qb_payment_transactions
  alter column user_id drop not null,
  drop constraint qb_payment_transactions_user_id_fkey,
  add constraint qb_payment_transactions_user_id_fkey
    foreign key (user_id) references public.qb_profiles(id) on delete set null;

alter table private.qb_content_drafts
  alter column created_by drop not null,
  drop constraint qb_content_drafts_created_by_fkey,
  add constraint qb_content_drafts_created_by_fkey
    foreign key (created_by) references auth.users(id) on delete set null;

create or replace function private.qb_transfer_groups_before_profile_delete()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  owned_group uuid;
  successor uuid;
begin
  for owned_group in
    select id from public.qb_groups where creator_id = old.id order by id for update
  loop
    select user_id into successor
      from public.qb_group_members
     where group_id = owned_group and user_id <> old.id
     order by case role when 'admin' then 0 else 1 end, joined_at, user_id
     limit 1 for update;

    if successor is null then
      delete from public.qb_groups where id = owned_group;
    else
      -- Release the unique owner slot before promoting the next member.
      update public.qb_group_members set role = 'member'
       where group_id = owned_group and role = 'owner';
      update public.qb_groups set creator_id = successor where id = owned_group;
      update public.qb_group_members set role = 'owner'
       where group_id = owned_group and user_id = successor;
    end if;
  end loop;
  return old;
end;
$$;

revoke all on function private.qb_transfer_groups_before_profile_delete() from public, anon, authenticated;

create trigger qb_profiles_transfer_groups_before_delete
before delete on public.qb_profiles
for each row execute function private.qb_transfer_groups_before_profile_delete();

-- Backend preflight prevents partial media removal on an unmigrated database.
create function public.qb_account_deletion_ready()
returns boolean
language sql
security invoker
set search_path = ''
as $$ select true $$;
revoke all on function public.qb_account_deletion_ready() from public, anon, authenticated;
grant execute on function public.qb_account_deletion_ready() to service_role;
