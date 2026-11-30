# El teu calendari d'advent ❤️ — Guia de configuració

Un regal digital complet: 24 finestretes, fotos i missatges desats al núvol, panell privat amb PIN, música opcional, neu, llums i una pantalla especial el dia 24.

Té dues parts:

- **Aquesta web** → fitxers estàtics que s'allotgen a **GitHub Pages** (enllaç públic permanent).
- **Supabase** → desa les fotos, els missatges i el PIN (pla gratuït). És necessari perquè GitHub Pages per si sol no pot desar dades ni protegir l'admin.

Temps estimat: **10 minuts**. No cal saber programar.

---

## 1. Crea el projecte a Supabase

1. Entra a [supabase.com](https://supabase.com) i crea un compte gratuït.
2. Fes clic en **New project**. Pos-hi qualsevol nom (p. ex. `advent`), una contrasenya de base de dades i tria la regió més propera (Europe West és bona opció).
3. Espera 1–2 minuts fins que el projecte estigui actiu.

---

## 2. Executa l'script de configuració

1. Tria el teu **PIN de 6 dígits** (serà la contrasenya de l'admin). No el perdis.
2. A Supabase, al menú lateral: **SQL Editor → New query**.
3. Copia **tot el contingut** de `supabase/setup.sql` i enganxa'l a l'editor.
4. Fes clic a **Run**. Ha de sortir `Success. No rows returned` (o similar).

Això crea:
- les 24 finestretes amb missatges de mostra (després els substituiràs),
- la taula d'ajustos amb el missatge final,
- els contenidors de fotos i música,
- les regles de seguretat: tothom pot **llegir**, només l'admin pot **escriure**.

**5. Crea l'usuari administrador al panell de Supabase** (important: no des de SQL, perquè un usuari insertat a mà pot quedar mal format i el login falla):

- **Authentication → Users → Add user**
- **Email:** `admin@advent.local`
- **Password:** el teu PIN de 6 dígits
- Activa **Auto Confirm User**
- Fes clic a **Create user**

---

## 3. Desactiva la confirmació de correu

Com que l'admin entra amb PIN i no amb un enllaç de correu:

1. A Supabase: **Authentication → Sign In / Providers → Email**.
2. Desactiva **Confirm email**.
3. Desa els canvis.

A més, a **Authentication → URL Configuration**, posa com a **Site URL** l'enllaç de GitHub Pages que obtindràs al pas 5 (i afegeix-lo també a Redirect URLs).

---

## 4. Connecta la web amb Supabase

1. A Supabase: **Project Settings → API**.
2. Copia **Project URL** i la clau pública (**Publishable key**, que comença per `sb_publishable_...`; també serveix l'anon clàssica `eyJ...`).
3. Obre `config.js` i substitueix els dos camps buits:

```js
SUPABASE_URL: 'https://xxxxxx.supabase.co',
SUPABASE_ANON_KEY: 'sb_publishable_...',
```

4. Desa el fitxer. **No facis servir** la clau `service_role` / `sb_secret_...`.

> La clau pública és visible al codi per disseny. La seguretat real està a les regles SQL (RLS) i al PIN.

---

## 5. Puja la web a GitHub Pages

1. Crea un repositori nou a GitHub (pot ser privat o públic; per a Pages ha de ser públic si tens compte gratuït).
2. Puja **tots els fitxers** d'aquesta carpeta (`index.html`, `styles.css`, `app.js`, `config.js`, `favicon.svg`, `supabase/setup.sql`, `supabase/fix-admin.sql`, `SETUP.md`).
3. Al repositori: **Settings → Pages**.
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` / **Folder:** `/ (root)`
   - Fes clic a **Save**.
4. En 1–2 minuts tindràs l'enllaç: `https://ELTEU-USUARI.github.io/EL-TEU-REPO/`.

Obre l'enllaç: hauries de veure el calendari. Si encara no surten els missatges de mostra, espera un minut i actualitza amb `Ctrl+F5`.

---

## 6. Personalitza el calendari

1. Obre l'enllaç públic i fes clic a **«Sóc jo ♥»** (baix de la cantonada superior dreta).
2. Introdueix el PIN de 6 dígits.
3. Al panell:
   - **Els 24 dies** → fes clic en un dia, puja la foto, escriu el títol i el missatge, i desa. Pots canviar o eliminar la foto quan vulguis.
   - **Missatge i música** → escriu el missatge final del dia 24, puja un MP3 i activa el botó de música.
   - **Previsualitza-ho tot** → obre tots els dies per comprovar-ho abans de compartir-ho. El mode prova només funciona per a tu (cal haver entrat amb el PIN); la teva nòvia sempre veurà només els dies segons la data real.
   - **Copia l'enllaç** → l'enllaç públic per enviar-li.
4. El comptador `X/24 Dies preparats` del panell et diu quants dies ja has configurat.

---

## 7. Canvia el PIN quan vulguis

Dins del panell: **Missatge i música → Canviar el PIN → Desar**.

Si alguna vegada el perds i ja no pots entrar, canvia'l a Supabase → **Authentication → Users** → clica l'usuari `admin@advent.local` → **Change password** → desa. També pots esborrar l'usuari i tornar-lo a crear amb el PIN nou (pas 2.5).

---

## Comportament de la web per a ella

- Missatge de benvinguda i els 24 dies visibles des del primer moment.
- Només pot obrir **el dia actual i els anteriors**; els futurs apareixen bloquejats amb un cadenat.
- En obrir un dia: animació de finestreta, llampecs daurats, foto i missatge. Es pot tancar i tornar al calendari.
- El **dia 24** obre una pantalla especial amb focs artificials i el missatge final.
- Botó de música opcional (només apareix si has pujat una cançó i l'has activada).
- Disseny adaptable a mòbil, tauleta i ordinador, amb neu de fons i llums de Nadal.
- Abans de desembre no es pot obrir cap dia; després del 24, tots queden oberts per rellegir-los.

---

## Preguntes freqüents

**Les fotos es perden si tanco la pàgina?**
No. Estan desades a Supabase (emmagatzematge al núvol). Els missatges també.

**Qui pot veure les fotos?**
Qualsevol persona amb l'enllaç públic. Els contenidors són públics perquè el navegador pugui mostrar les imatges, però ningú no pot modificar res sense el PIN. No compartis l'enllaç si vols mantenir-ho en privat.

**El PIN em diu que no és correcte, però el meu PIN és el correcte.**
Si a la consola del navegador (F12) surt `Database error querying schema`, l'usuari administrador està mal format. Fes això:
1. Supabase → **Authentication → Users** → esborra `admin@advent.local`.
2. Torna a crear-lo amb **Add user** (correu `admin@advent.local`, PIN, **Auto Confirm User** actiu).
3. Enganxa `supabase/fix-admin.sql` a **SQL Editor → Run**.
4. Actualitza la web amb `Ctrl+F5` i entra amb el PIN.

**Per què no pujo una foto?**
El límit configurat és de 12 MB per foto. Comprimeix-la una mica (1600–2000 px de ample és suficient) o prova amb un altre navegador.

**La web va lenta la primera vegada que s'obre després de molt temps?**
El pla gratuït de Supabase posa en pausa els projectes inactius après d'una setmana. La primera visita els desperta i pot trigar uns segons.

**Vull canviar els textos de benvinguda o els colors.**
- Textos de benvinguda i títol: `index.html` (cerca «hero__title» i «hero__intro»).
- Colors: variables a l'inici de `styles.css` (`--wine-900`, `--gold`, `--blush`...).
- Missatges de mostra: `app.js` (`FALLBACK_MESSAGES`) i l'script SQL.

**He canviat config.js a GitHub però no s'hi veu el canvi.**
GitHub Pages pot tenir cache. Fes `Ctrl+F5` o espera uns minuts. Si el repo és privat, cal GitHub Pro per a Pages.

---

## Fitxers del projecte

| Fitxer | Què fa |
|---|---|
| `index.html` | Estructura de la web, calendari i panell |
| `styles.css` | Disseny, animacions i adaptació a mòbil |
| `app.js` | Lògica: dates, obertura de dies, Supabase, música i focs artificials |
| `config.js` | La teva URL i clau pública de Supabase |
| `supabase/setup.sql` | Crea taules, continguts, contenidors i permisos |
| `supabase/fix-admin.sql` | Repara els permisos si el PIN falla amb error de schema |
| `SETUP.md` | Aquesta guia |

Fet amb amor. ♥
