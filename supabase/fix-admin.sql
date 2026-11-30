-- ============================================================
-- MODE SENSE CONTRASENYA ❤️
-- Executa aquest fitxer si ja havies executat el setup.sql anterior
-- amb PIN i vols que l'edició funcioni només amb l'avís de la web.
--
-- ⚠️ ATENCIÓ: això permet escriure a qualsevol persona que tingui
-- l'enllaç i la clau pública. No comparteixis la zona d'edició.
--
-- ORDRE: SQL Editor → New query → enganxa tot això → Run.
-- ============================================================

grant insert, update, delete on public.calendar_days to anon, authenticated;
grant insert, update, delete on public.admin_settings to anon, authenticated;

drop policy if exists "Escritura nomes administrador" on public.calendar_days;
create policy "Escritura nomes administrador"
  on public.calendar_days for all to anon, authenticated
  using (true) with check (true);

drop policy if exists "Escritura ajustos nomes administrador" on public.admin_settings;
create policy "Escritura ajustos nomes administrador"
  on public.admin_settings for all to anon, authenticated
  using (true) with check (true);

drop policy if exists "Admin puja i esborra fotos" on storage.objects;
create policy "Admin puja i esborra fotos"
  on storage.objects for all to anon, authenticated
  using (bucket_id = 'advent-photos')
  with check (bucket_id = 'advent-photos');

drop policy if exists "Admin puja i esborra musica" on storage.objects;
create policy "Admin puja i esborra musica"
  on storage.objects for all to anon, authenticated
  using (bucket_id = 'advent-music')
  with check (bucket_id = 'advent-music');

-- Ja no cal la funció de xifrat del PIN.
drop function if exists public.advent_hash(text);
