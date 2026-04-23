-- ============================================
-- LifeOS — Acesso temporário sem autenticação
-- Execute DEPOIS do schema principal
-- REMOVA quando implementar login/signup
-- ============================================

-- Dropar policies antigas que exigem auth.uid()
do $$
declare
  t text;
  p record;
begin
  for t in select unnest(array['habits','goals','daily_logs','workouts','study_sessions','social_logs','relapses','diary_entries'])
  loop
    for p in select policyname from pg_policies where tablename = t
    loop
      execute format('drop policy if exists %I on %I', p.policyname, t);
    end loop;
  end loop;
end $$;

-- Policies abertas (anon + authenticated podem tudo)
create policy "Allow all on habits" on habits for all using (true) with check (true);
create policy "Allow all on goals" on goals for all using (true) with check (true);
create policy "Allow all on daily_logs" on daily_logs for all using (true) with check (true);
create policy "Allow all on workouts" on workouts for all using (true) with check (true);
create policy "Allow all on study_sessions" on study_sessions for all using (true) with check (true);
create policy "Allow all on social_logs" on social_logs for all using (true) with check (true);
create policy "Allow all on relapses" on relapses for all using (true) with check (true);
create policy "Allow all on diary_entries" on diary_entries for all using (true) with check (true);

-- Tornar user_id opcional (sem auth por enquanto)
alter table habits alter column user_id drop not null;
alter table goals alter column user_id drop not null;
alter table daily_logs alter column user_id drop not null;
alter table workouts alter column user_id drop not null;
alter table study_sessions alter column user_id drop not null;
alter table social_logs alter column user_id drop not null;
alter table relapses alter column user_id drop not null;
alter table diary_entries alter column user_id drop not null;
