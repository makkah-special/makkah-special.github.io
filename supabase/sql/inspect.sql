-- قراءة فقط: حالة المخازن والجداول والسياسات (لا يغيّر شيئاً)
select json_build_object(
  'buckets', (select json_agg(json_build_object('id', id, 'public', public)) from storage.buckets),
  'tables', (select json_agg(json_build_object('table', c.relname, 'rls', c.relrowsecurity, 'rows_est', c.reltuples::bigint))
             from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r'),
  'policies', (select json_agg(json_build_object('schema', schemaname, 'table', tablename, 'name', policyname, 'cmd', cmd, 'roles', roles::text, 'using', qual, 'check', with_check))
               from pg_policies where schemaname in ('public', 'storage')),
  'anon_grants', (select json_agg(json_build_object('table', table_name, 'priv', privilege_type)) from information_schema.role_table_grants where grantee = 'anon' and table_schema = 'public')
) as state;
