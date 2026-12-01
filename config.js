/* ============================================================
   CONFIGURACIÓ — omple els dos valors buits després de crear
   el projecte a Supabase. Consulta SETUP.md.
   ============================================================ */

export const CONFIG = {
  // Project URL i anon/public key de Supabase (Settings → API)
  SUPABASE_URL: 'https://wscvnzaafhggiljdzlya.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_aeXSrC6P18zbF2h_SexuRQ_r94bUSh9',

  // Correu de l'usuari administrador creat a Supabase → Authentication → Users.
  // Ha de coincidir amb el de les regles de permisos del SQL.
  ADMIN_EMAIL: 'admin2@advent.local',

  // Buckets d'emmagatzematge creats per l'script SQL
  PHOTO_BUCKET: 'advent-photos',
  MUSIC_BUCKET: 'advent-music',

  // Missatge que apareix el dia 24 si encara no l'has personalitzat
  DEFAULT_FINAL_MESSAGE:
    'Han passat 24 dies i encara em sorprèn la sort que tinc de tenir-te. ' +
    'Gràcies per cada rialla, per cada silenci compartit i per fer que qualsevol lloc sigui casa. ' +
    'Aquest Nadal, i tots els que vinguin, els vull passar al teu costat. ' +
    'Et vull molt. ❤️'
};

export function isConfigured() {
  return Boolean(
    CONFIG.SUPABASE_URL &&
    CONFIG.SUPABASE_ANON_KEY &&
    !CONFIG.SUPABASE_URL.includes('YOUR_') &&
    !CONFIG.SUPABASE_ANON_KEY.includes('YOUR_')
  );
}
