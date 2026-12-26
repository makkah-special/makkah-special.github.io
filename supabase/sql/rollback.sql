-- منصة مَعَاك — رجوع للنظام القديم (للطوارئ فقط)
-- قبله: من بوابة الموظفين نفّذ «استرجاع الرموز القديمة» ثم ارفع ملف الموقع القديم على GitHub
update storage.buckets set public = true where id = 'reports';

create policy "maak_rollback_read"   on storage.objects for select to anon using (bucket_id = 'reports');
create policy "maak_rollback_insert" on storage.objects for insert to anon with check (bucket_id = 'reports');
create policy "maak_rollback_update" on storage.objects for update to anon using (bucket_id = 'reports');
create policy "maak_rollback_delete" on storage.objects for delete to anon using (bucket_id = 'reports');

do $$
declare t text;
begin
  foreach t in array array['signatures','teacher_portfolios','dumaj_students','yaseer_students','classes'] loop
    if to_regclass('public.' || t) is not null then
      execute format('grant select, insert, update, delete on table public.%I to anon', t);
      execute format('drop policy if exists maak_rollback_all on public.%I', t);
      execute format('create policy maak_rollback_all on public.%I for all to anon using (true) with check (true)', t);
    end if;
  end loop;
end $$;
