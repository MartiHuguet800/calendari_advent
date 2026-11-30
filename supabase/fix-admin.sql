-- ============================================================
-- PERMISOS DEFINITIUS — Calendari d'advent ❤️
--
-- Executa AQUEST fitxer sencer si al desar un dia surt:
--   "No s'ha pogut desar el dia. Comprova la connexió i els permisos."
--
-- Què fa:
--   1. Treu el bloqueig (RLS) de les taules dels dies i dels ajustos.
--   2. Dona permís de lectura i escriptura a la clau pública.
--   3. Refà les regles de pujada de fotos i música.
--
-- ORDRE: Supabase → SQL Editor → New query → enganxa-ho tot → Run.
-- Ha de sortir "Success. No rows returned".
--
-- ⚠️ Això vol dir que qualsevol persona amb l'enllaç pot editar.
-- No comparteixis la zona d'edició.
-- ============================================================

-- ------------------------------------------------------------
-- 1. Taules: treure el bloqueig i donar permisos
-- ------------------------------------------------------------
alter table public.calendar_days disable row level security;
alter table public.admin_settings disable row level security;

grant select, insert, update, delete on public.calendar_days to anon, authenticated;
grant select, insert, update, delete on public.admin_settings to anon, authenticated;

-- ------------------------------------------------------------
-- 2. Els contenidors de fotos i música, públics
-- ------------------------------------------------------------
update storage.buckets set public = true
where id in ('advent-photos', 'advent-music');

-- ------------------------------------------------------------
-- 3. Storage: esborrar qualsevol regla antiga d'aquests buckets
-- ------------------------------------------------------------
do $$
declare p record;
begin
  for p in
    select policyname
    from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and (
        coalesce(qual, '') like '%advent-photos%'
        or coalesce(qual, '') like '%advent-music%'
        or coalesce(with_check, '') like '%advent-photos%'
        or coalesce(with_check, '') like '%advent-music%'
        or policyname in (
          'Fotos publiques',
          'Admin puja i esborra fotos',
          'Musica publica',
          'Admin puja i esborra musica',
          'advent fotos publiques',
          'advent fotos escriptura',
          'advent fotos update',
          'advent fotos delete',
          'advent musica publiques',
          'advent musica escriptura',
          'advent musica update',
          'advent musica delete'
        )
      )
  loop
    execute format('drop policy if exists %I on storage.objects', p.policyname);
  end loop;
end $$;

-- ------------------------------------------------------------
-- 4. Regles noves de fotos
-- ------------------------------------------------------------
create policy "advent fotos publiques"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'advent-photos');

create policy "advent fotos escriptura"
  on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'advent-photos');

create policy "advent fotos update"
  on storage.objects for update to anon, authenticated
  using (bucket_id = 'advent-photos')
  with check (bucket_id = 'advent-photos');

create policy "advent fotos delete"
  on storage.objects for delete to anon, authenticated
  using (bucket_id = 'advent-photos');

-- ------------------------------------------------------------
-- 5. Regles noves de música
-- ------------------------------------------------------------
create policy "advent musica publiques"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'advent-music');

create policy "advent musica escriptura"
  on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'advent-music');

create policy "advent musica update"
  on storage.objects for update to anon, authenticated
  using (bucket_id = 'advent-music')
  with check (bucket_id = 'advent-music');

create policy "advent musica delete"
  on storage.objects for delete to anon, authenticated
  using (bucket_id = 'advent-music');

-- Ja no cal la funció de xifrat del PIN.
drop function if exists public.advent_hash(text);
