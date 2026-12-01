-- ============================================================
-- TORNA A POSAR EL PIN ❤️
-- Fes servir aquest fitxer per passar de la versió sense contrasenya
-- a la versió protegida amb PIN, o si el login dona errors.
--
-- ORDRE IMPORTANT:
-- 1) Supabase → Authentication → Users → Add user:
--      Email:    admin2@advent.local
--      Password: el teu PIN de 6 dígits
--      ✅ Auto Confirm User
--    → Create user
--    (Deixa l'usuari antic admin@advent.local on és: no cal esborrar-lo.)
-- 2) Authentication → Sign In / Providers → Email:
--    desactiva "Confirm email" i desa.
-- 3) Enganxa tot aquest fitxer a SQL Editor → New query → Run.
-- 4) Puja els fitxers web actualitzats a GitHub i actualitza
--    la pàgina amb Ctrl+F5.
--
-- ⚠️ No creis l'usuari des de SQL: un usuari insertat a mà pot
-- quedar mal format i Supabase respon "Database error querying schema".
-- ============================================================

-- ------------------------------------------------------------
-- 1. Taules: només pot escriure l'usuari autenticat admin
-- ------------------------------------------------------------
alter table public.calendar_days enable row level security;
alter table public.admin_settings enable row level security;

grant select on public.calendar_days to anon, authenticated;
grant select on public.admin_settings to anon, authenticated;
grant insert, update, delete on public.calendar_days to authenticated;
grant insert, update, delete on public.admin_settings to authenticated;

-- Treu totes les regles antigues (incloses les de "sense PIN")
do $$
declare p record;
begin
  for p in select policyname from pg_policies
           where schemaname = 'public' and tablename = 'calendar_days'
  loop
    execute format('drop policy if exists %I on public.calendar_days', p.policyname);
  end loop;
  for p in select policyname from pg_policies
           where schemaname = 'public' and tablename = 'admin_settings'
  loop
    execute format('drop policy if exists %I on public.admin_settings', p.policyname);
  end loop;
end $$;

create policy "Lectura publica dels dies"
  on public.calendar_days for select to anon, authenticated
  using (true);

create policy "Escritura nomes administrador"
  on public.calendar_days for all to authenticated
  using (auth.jwt() ->> 'email' = 'admin2@advent.local')
  with check (auth.jwt() ->> 'email' = 'admin2@advent.local');

create policy "Lectura publica dels ajustos"
  on public.admin_settings for select to anon, authenticated
  using (true);

create policy "Escritura ajustos nomes administrador"
  on public.admin_settings for all to authenticated
  using (auth.jwt() ->> 'email' = 'admin2@advent.local')
  with check (auth.jwt() ->> 'email' = 'admin2@advent.local');

-- ------------------------------------------------------------
-- 2. Emmagatzematge: tothom pot veure, només l'admin pot pujar
-- ------------------------------------------------------------
update storage.buckets set public = true
where id in ('advent-photos', 'advent-music');

do $$
declare p record;
begin
  for p in
    select policyname from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and (
        coalesce(qual, '') like '%advent-photos%'
        or coalesce(qual, '') like '%advent-music%'
        or coalesce(with_check, '') like '%advent-photos%'
        or coalesce(with_check, '') like '%advent-music%'
        or policyname in (
          'Fotos publiques', 'Admin puja i esborra fotos',
          'Musica publica', 'Admin puja i esborra musica',
          'advent fotos publiques', 'advent fotos escriptura',
          'advent fotos update', 'advent fotos delete',
          'advent musica publiques', 'advent musica escriptura',
          'advent musica update', 'advent musica delete'
        )
      )
  loop
    execute format('drop policy if exists %I on storage.objects', p.policyname);
  end loop;
end $$;

create policy "Fotos publiques"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'advent-photos');

create policy "Admin puja i esborra fotos"
  on storage.objects for all to authenticated
  using (bucket_id = 'advent-photos' and auth.jwt() ->> 'email' = 'admin2@advent.local')
  with check (bucket_id = 'advent-photos' and auth.jwt() ->> 'email' = 'admin2@advent.local');

create policy "Musica publica"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'advent-music');

create policy "Admin puja i esborra musica"
  on storage.objects for all to authenticated
  using (bucket_id = 'advent-music' and auth.jwt() ->> 'email' = 'admin2@advent.local')
  with check (bucket_id = 'advent-music' and auth.jwt() ->> 'email' = 'admin2@advent.local');

-- Ja no cal la funció de xifrat del PIN.
drop function if exists public.advent_hash(text);
