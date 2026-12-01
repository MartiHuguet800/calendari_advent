-- ============================================================
-- CONFIGURACIÓ INICIAL — Calendari d'advent ❤️ (AMB PIN)
-- Copia aquest fitxer sencer a Supabase → SQL Editor → New query → Run
--
-- DESPRÉS D'EXECUTAR AQUEST SQL cal crear l'usuari administrador
-- des del panell de Supabase (NO des de SQL, perquè un usuari
-- insertat a mà pot quedar mal format i el login falla):
--
--   Authentication → Users → Add user
--   Email:    admin2@advent.local
--   Password: el teu PIN de 6 dígits
--   ✅ Auto Confirm User
--   → Create user
--
-- També és recomanable desactivar "Confirm email" a
-- Authentication → Sign In / Providers → Email.
--
-- El PIN es pot canviar després al panell → Missatge i música.
-- ============================================================

-- ------------------------------------------------------------
-- 1. Taula dels 24 dies
-- ------------------------------------------------------------
create table if not exists public.calendar_days (
  day integer primary key check (day between 1 and 24),
  title text,
  message text,
  photo_path text,
  updated_at timestamptz default now()
);

alter table public.calendar_days enable row level security;

grant select on public.calendar_days to anon, authenticated;
grant insert, update, delete on public.calendar_days to authenticated;
revoke insert, update, delete on public.calendar_days from anon;

-- Treure qualsevol regla antiga (inclou les de la versió sense PIN)
do $$
declare p record;
begin
  for p in select policyname from pg_policies
           where schemaname = 'public' and tablename = 'calendar_days'
  loop
    execute format('drop policy if exists %I on public.calendar_days', p.policyname);
  end loop;
end $$;

create policy "Lectura publica dels dies"
  on public.calendar_days for select to anon, authenticated
  using (true);

create policy "Escritura nomes administrador"
  on public.calendar_days for all to authenticated
  using (auth.jwt() ->> 'email' = 'admin2@advent.local')
  with check (auth.jwt() ->> 'email' = 'admin2@advent.local');

-- ------------------------------------------------------------
-- 2. Ajustos (missatge final i música)
-- ------------------------------------------------------------
create table if not exists public.admin_settings (
  id integer primary key check (id = 1),
  final_message text,
  music_path text,
  music_enabled boolean default false,
  updated_at timestamptz default now()
);

insert into public.admin_settings (id, final_message, music_path, music_enabled)
values (1,
  'Han passat 24 dies i encara em sorprèn la sort que tinc de tenir-te. Gràcies per cada rialla, per cada silenci compartit i per fer que qualsevol lloc sigui casa. Aquest Nadal, i tots els que vinguin, els vull passar al teu costat. Et vull molt. ❤️',
  null, false
) on conflict (id) do nothing;

alter table public.admin_settings enable row level security;

grant select on public.admin_settings to anon, authenticated;
grant insert, update, delete on public.admin_settings to authenticated;
revoke insert, update, delete on public.admin_settings from anon;

do $$
declare p record;
begin
  for p in select policyname from pg_policies
           where schemaname = 'public' and tablename = 'admin_settings'
  loop
    execute format('drop policy if exists %I on public.admin_settings', p.policyname);
  end loop;
end $$;

create policy "Lectura publica dels ajustos"
  on public.admin_settings for select to anon, authenticated
  using (true);

create policy "Escritura ajustos nomes administrador"
  on public.admin_settings for all to authenticated
  using (auth.jwt() ->> 'email' = 'admin2@advent.local')
  with check (auth.jwt() ->> 'email' = 'admin2@advent.local');

-- ------------------------------------------------------------
-- 3. Emmagatzematge de fotos i música
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('advent-photos', 'advent-photos', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('advent-music', 'advent-music', true)
on conflict (id) do nothing;

-- Treure les regles de la versió sense PIN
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
          'Musica publica', 'Admin puja i esborra musica'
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

-- ------------------------------------------------------------
-- 4. Dades inicials opcionals (un missatge de mostra per dia)
-- ------------------------------------------------------------
insert into public.calendar_days (day, title, message) values
  (1, 'Comença el compte enrere', 'Avui comença tot. Gràcies per ser la primera cosa que vull explicar cada matí. ❤️'),
  (2, 'Petites coses', 'Amb tu, fins i tot les coses petites tenen olor de Nadal.'),
  (3, 'Casa', 'Hi ha persones que són casa. Tu ets la meva.'),
  (4, 'El millor regal', 'No necessito grans regals si al costat tinc la teva mà.'),
  (5, 'El teu somriure', 'Cada cop que somries, el món es torna una mica més bonic.'),
  (6, 'En silenci', 'T''estimo en silencis, en rialles i en tot el que no sé dir.'),
  (7, 'On seré', 'Si hagués de triar un lloc per estar avui, seria al teu costat.'),
  (8, 'El meu lloc preferit', 'Ets el meu lloc preferit del món, i encara no hem acabat de descobrir-lo.'),
  (9, 'Gràcies', 'Gràcies per escoltar-me fins i tot quan jo no sé què dir.'),
  (10, 'Records', 'Amb tu, els dies normals es converteixen en records.'),
  (11, 'Aquesta imatge', 'Vull guardar aquesta imatge per sempre: la teva felicitat.'),
  (12, 'Desembre', 'Desembre sap a tu: fred fora, calor a dins.'),
  (13, 'Sorpresa', 'Ets la meva sorpresa preferida, cada dia, des del primer.'),
  (14, 'Promesa', 'Prometo fer-te somriure també els dies que no toqui.'),
  (15, 'Il·lusió', 'No hi ha res que em faci més il·lusió que veure''t arribar.'),
  (16, 'El camí', 'Si la vida és un camí, jo vull caminar-lo amb tu.'),
  (17, 'Detalls', 'T''estimo més en els detalls que en les grans paraules.'),
  (18, 'Lleugeresa', 'Gràcies per fer que tot pesi una mica menys.'),
  (19, 'Et trio', 'Cada dia et trio a tu, sense dubtar.'),
  (20, 'Ja quasi', 'Ja quasi és Nadal, però el meu regal favorit ja el tinc al costat.'),
  (21, 'Llums', 'Hi ha llums que no són del Nadal: són els teus ulls.'),
  (22, 'Primavera', 'Amb tu, fins i tot la neu sap a primavera.'),
  (23, 'Demà', 'Demà serà el gran dia. Avui ja et celebro a tu.'),
  (24, 'Nadal', 'Feliz Nadal, estimada. Aquest és el meu últim record d''aquest advent, però no serà l''últim de la nostra història. ❤️')
on conflict (day) do nothing;

-- ============================================================
-- Fi de la configuració
-- ============================================================
