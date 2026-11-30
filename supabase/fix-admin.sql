-- ============================================================
-- REPARACIÓ DE L'USUARI ADMINISTRADOR ❤️
-- Fes servir aquest fitxer si el login et dona
-- "Database error querying schema" o el PIN no funciona.
--
-- ORDRE:
-- 1) Supabase → Authentication → Users → troba admin@advent.local → Delete.
-- 2) Authentication → Users → Add user:
--      Email: admin@advent.local
--      Password: el teu PIN de 6 dígits (p. ex. 123456)
--      Auto Confirm User: ACTIVAT
--    → Create user.
-- 3) Enganxa aquest SQL a SQL Editor → New query → Run.
-- 4) Torna a obrir la web i entra amb el PIN.
-- ============================================================

-- Permisos d'escriptura: només l'usuari amb aquest correu.
-- Així no depenem d'un ID d'usuari creat a mà.

drop policy if exists "Escritura nomes administrador" on public.calendar_days;
create policy "Escritura nomes administrador"
  on public.calendar_days for all to authenticated
  using (auth.jwt() ->> 'email' = 'admin@advent.local')
  with check (auth.jwt() ->> 'email' = 'admin@advent.local');

drop policy if exists "Escritura ajustos nomes administrador" on public.admin_settings;
create policy "Escritura ajustos nomes administrador"
  on public.admin_settings for all to authenticated
  using (auth.jwt() ->> 'email' = 'admin@advent.local')
  with check (auth.jwt() ->> 'email' = 'admin@advent.local');

drop policy if exists "Admin puja i esborra fotos" on storage.objects;
create policy "Admin puja i esborra fotos"
  on storage.objects for all to authenticated
  using (bucket_id = 'advent-photos' and auth.jwt() ->> 'email' = 'admin@advent.local')
  with check (bucket_id = 'advent-photos' and auth.jwt() ->> 'email' = 'admin@advent.local');

drop policy if exists "Admin puja i esborra musica" on storage.objects;
create policy "Admin puja i esborra musica"
  on storage.objects for all to authenticated
  using (bucket_id = 'advent-music' and auth.jwt() ->> 'email' = 'admin@advent.local')
  with check (bucket_id = 'advent-music' and auth.jwt() ->> 'email' = 'admin@advent.local');

-- Si encara tens la funció auxiliar del script anterior, la retirem.
drop function if exists public.advent_hash(text);
