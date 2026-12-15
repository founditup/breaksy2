-- Draft bodies stay private; importing cannot publish or overwrite reviewed work.
alter table private.qb_content_drafts add column document jsonb not null default '{}'::jsonb;
alter table private.qb_content_drafts enable row level security;

create function public.qb_admin_import_content(p_documents jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  item jsonb;
  changed integer;
  imported integer := 0;
begin
  if (select auth.uid()) is null or not private.qb_request_is_admin() then
    raise exception 'admin access required' using errcode = '42501';
  end if;
  if jsonb_typeof(p_documents) is distinct from 'array' then
    raise exception 'expected an array' using errcode = '22023';
  end if;
  if jsonb_array_length(p_documents) not between 1 and 50 or octet_length(p_documents::text) > 1000000 then
    raise exception 'expected 1 to 50 bounded documents' using errcode = '22023';
  end if;
  for item in select value from jsonb_array_elements(p_documents) loop
    if jsonb_typeof(item) is distinct from 'object'
       or coalesce(item->>'slug','') !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
       or char_length(coalesce(item->>'slug','')) not between 3 and 120
       or char_length(trim(coalesce(item->>'title',''))) not between 12 and 120
       or char_length(trim(coalesce(item->>'keyword',''))) not between 3 and 120
       or jsonb_typeof(item->'sections') is distinct from 'array' then
      raise exception 'invalid content document' using errcode = '22023';
    end if;
    insert into private.qb_content_drafts (slug,title,primary_query,search_intent,created_by,document)
    values (item->>'slug',item->>'title',item->>'keyword','informational',(select auth.uid()),
      item - 'reviewedBy' - 'reviewedAt' || jsonb_build_object('status','draft','quality',jsonb_build_object('original_value',false,'expert_review',false,'sources_verified',false,'medical_safety',false)))
    on conflict (slug) do update
      set title=excluded.title, primary_query=excluded.primary_query, document=excluded.document, updated_at=now()
      where private.qb_content_drafts.status='draft';
    get diagnostics changed = row_count;
    imported := imported + changed;
  end loop;
  return jsonb_build_object('imported',imported);
end;
$$;
revoke all on function public.qb_admin_import_content(jsonb) from public, anon;
grant execute on function public.qb_admin_import_content(jsonb) to authenticated;

comment on function public.qb_admin_import_content(jsonb) is
  'Admin-only, bounded, idempotent draft import. Does not publish or overwrite reviewed content.';
