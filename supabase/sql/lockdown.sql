-- منصة مَعَاك — قفل البيانات: لا وصول إلا عن طريق الدالة maak (مفتاح الخدمة)
update storage.buckets set public = false where id = 'reports';

do $$
declare r record;
begin
  for r in select policyname from pg_policies
           where schemaname = 'storage' and tablename = 'objects'
             and (coalesce(qual,'') ilike '%reports%' or coalesce(with_check,'') ilike '%reports%' or coalesce(qual,'') = 'true' or coalesce(with_check,'') = 'true')
  loop
    execute format('drop policy if exists %I on storage.objects', r.policyname);
  end loop;
end $$;

do $$
declare t text; r record;
begin
  foreach t in array array['signatures','teacher_portfolios','dumaj_students','yaseer_students','classes'] loop
    if to_regclass('public.' || t) is not null then
      execute format('alter table public.%I enable row level security', t);
      for r in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
        execute format('drop policy if exists %I on public.%I', r.policyname, t);
      end loop;
      execute format('revoke all on table public.%I from anon, authenticated', t);
    end if;
  end loop;
end $$;

select json_build_object(
  'reports_public', (select public from storage.buckets where id = 'reports'),
  'remaining_policies', (select json_agg(schemaname || '.' || tablename || ':' || policyname) from pg_policies
     where (schemaname = 'storage' and tablename = 'objects') or tablename in ('signatures','teacher_portfolios','dumaj_students','yaseer_students','classes')),
  'anon_grants', (select count(*) from information_schema.role_table_grants where grantee in ('anon','authenticated') and table_schema = 'public'
     and table_name in ('signatures','teacher_portfolios','dumaj_students','yaseer_students','classes'))
) as result;
