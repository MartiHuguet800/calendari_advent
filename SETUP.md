# El teu calendari d'advent ❤️ — Guia de configuració

Un regal digital complet: 24 finestretes, fotos i missatges desats al núvol, panell d'edició, música opcional, neu, llums i una pantalla especial el dia 24.

Té dues parts:

- **Aquesta web** → fitxers estàtics que s'allotgen a **GitHub Pages** (enllaç públic permanent).
- **Supabase** → desa les fotos, els missatges i els ajustos (pla gratuït). És necessari perquè GitHub Pages per si sol no pot desar dades.

Temps estimat: **10 minuts**. No cal saber programar.

> ⚠️ **Sobre la protecció:** aquesta versió **no demana contrasenya**. En entrar a l'edició surt un avís, però qualsevol persona que tingui l'enllaç podria modificar les dades. No comparteixis la zona d'edició ni l'enllaç amb ningú que no sigui de confiança. Si més endavant vols tornar a protegir-ho amb PIN, es pot recuperar.

---

## 1. Crea el projecte a Supabase

1. Entra a [supabase.com](https://supabase.com) i crea un compte gratuït.
2. Fes clic en **New project**. Pos-hi qualsevol nom (p. ex. `advent`), una contrasenya de base de dades i tria la regió més propera (Europe West és bona opció).
3. Espera 1–2 minuts fins que el projecte estigui actiu.

---

## 2. Executa l'script de configuració

1. A Supabase, al menú lateral: **SQL Editor → New query**.
2. Copia **tot el contingut** de `supabase/setup.sql` i enganxa'l a l'editor.
3. Fes clic a **Run**. Ha de sortir `Success. No rows returned` (o similar).

Això crea:
- les 24 finestretes amb missatges de mostra (després els substituiràs),
- la taula d'ajustos amb el missatge final,
- els contenidors de fotos i música,
- les regles de lectura pública i escriptura per a l'edició.

**Si al desar un dia surt un error de permisos** (`No s'ha pogut desar...`, `row-level security` o `permission denied`), executa també `supabase/fix-admin.sql` sencer a **SQL Editor → Run**. Corregeix els permisos de les taules i de les fotos.

---

## 3. Connecta la web amb Supabase

1. A Supabase: **Project Settings → API**.
2. Copia **Project URL** i la clau pública (**Publishable key**, que comença per `sb_publishable_...`; també serveix l'anon clàssica `eyJ...`).
3. Obre `config.js` i substitueix els dos camps:

```js
SUPABASE_URL: 'https://xxxxxx.supabase.co',
SUPABASE_ANON_KEY: 'sb_publishable_...',
```

4. Desa el fitxer. **No facis servir** la clau `service_role` / `sb_secret_...`.

> La clau pública és visible al codi per disseny; la seguretat de les dades dependrà de com compartim l'enllaç.

---

## 4. Puja la web a GitHub Pages

1. Crea un repositori nou a GitHub (públic si tens compte gratuït).
2. Puja **tots els fitxers** de la carpeta: `index.html`, `styles.css`, `app.js`, `config.js`, `favicon.svg`, `SETUP.md` i la carpeta `supabase/`.
3. Al repositori: **Settings → Pages**.
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` / **Folder:** `/ (root)`
   - **Save**.
4. En 1–2 minuts tindràs l'enllaç: `https://ELTEU-USUARI.github.io/EL-TEU-REPO/`.

Obre'l: hauries de veure el calendari. Si no surten els missatges, espera un minut i actualitza amb `Ctrl+F5`.

---

## 5. Personalitza el calendari

1. Obre l'enllaç i fes clic a **«Sóc jo ♥»**.
2. Sortirà l'avís: llegeix-lo i fes clic a **«Sóc jo, vull editar»**.
3. Al panell:
   - **Els 24 dies** → clica un dia, puja la foto, escriu el títol i el missatge, i desa. Pots canviar o eliminar la foto quan vulguis.
   - **Missatge i música** → escriu el missatge final del dia 24, puja un MP3 i activa el botó de música.
   - **Previsualitza-ho tot** → obre tots els dies per comprovar-ho abans de compartir-ho. La teva nòvia sempre veurà els dies segons la data real.
   - **Copia l'enllaç** → l'enllaç públic per enviar-li.
4. El comptador `X/24 Dies preparats` et diu quants dies ja has configurat.

---

## 6. Seguretat i privacitat

- **No hi ha contrasenya.** L'accés a l'edició es protegeix només amb un avís. És còmode, però qualsevol persona que conegui l'enllaç i obri el codi podria escriure a la base de dades.
- Les fotos són públiques perquè el navegador les pugui mostrar; no les comparteixis fora del calendari.
- Si vols recuperar el PIN, demana-ho i et torno a posar l'autenticació amb Supabase Auth.
- No reexecutis `setup.sql` després de personalitzar els dies si no vols arriscar-te a sobreescriure contingut (les files existents no es toquen, però és millor no jugar-hi).

---

## Preguntes freqüents

**Les fotos es perden si tanco la pàgina?**
No. Estan desades a Supabase (núvol). Els missatges també.

**El panell no desa res.**
Executa `supabase/fix-admin.sql` sencer a **SQL Editor → Run** (treu els bloquejos de permisos) i comprova que `config.js` té la URL i la clau públiques correctes. Si continua, mira la consola del navegador (F12) i envia'm el missatge vermell.

**La web va lenta la primera vegada després de molt temps.**
El pla gratuït de Supabase posa en pausa els projectes inactius després d'una setmana. La primera visita els desperta i pot trigar uns segons.

**Vull canviar els textos de benvinguda o els colors.**
- Textos: `index.html` (cerca `hero__title` i `hero__intro`).
- Colors: variables de `styles.css` (`--wine-900`, `--gold`, `--blush`...).
- Missatges de mostra: `app.js` (`FALLBACK_MESSAGES`) i `supabase/setup.sql`.

**He canviat `config.js` a GitHub però no s'hi veu.**
GitHub Pages pot tenir cache. Fes `Ctrl+F5` o espera uns minuts.

---

## Fitxers del projecte

| Fitxer | Què fa |
|---|---|
| `index.html` | Estructura de la web, calendari i panell |
| `styles.css` | Disseny, animacions i adaptació a mòbil |
| `app.js` | Lògica: dates, obertura de dies, Supabase, música i focs artificials |
| `config.js` | La teva URL i clau pública de Supabase |
| `supabase/setup.sql` | Crea taules, continguts, contenidors i permisos |
| `supabase/fix-admin.sql` | Repara els permisos si no es pot desar res |
| `SETUP.md` | Aquesta guia |

Fet amb amor. ♥
