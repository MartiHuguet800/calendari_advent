# El teu calendari d'advent ❤️ — Guia de configuració

24 finestretes, fotos i missatges desats al núvol, panell d'edició protegit amb PIN, música opcional, neu, llums i una pantalla especial el dia 24.

Té dues parts:

- **Aquesta web** → fitxers estàtics a **GitHub Pages** (enllaç públic permanent).
- **Supabase** → desa fotos, missatges i ajustos, i controla qui pot escriure (pla gratuït).

Temps estimat: **10 minuts**.

---

## 1. Crea el projecte a Supabase

1. Entra a [supabase.com](https://supabase.com) i crea un compte gratuït.
2. **New project**: nom (p. ex. `advent`), contrasenya de base de dades i regió propera (Europe West).
3. Espera 1–2 minuts fins que estigui actiu.

---

## 2. Executa l'script de configuració

1. Supabase → **SQL Editor → New query**.
2. Copia **tot** el contingut de `supabase/setup.sql` i enganxa'l.
3. **Run**. Ha de sortir `Success. No rows returned`.

Això crea les 24 finestretes amb missatges de mostra, la taula d'ajustos, els contenidors de fotos i música i les regles de permisos: tothom pot **llegir**, només l'admin pot **escriure**.

---

## 3. Crea l'usuari administrador (el PIN)

**Important:** l'usuari s'ha de crear des del panell de Supabase, **no des de SQL**. Si el crearàs a mà amb un `insert`, Supabase pot respondre `Database error querying schema` i el login no funcionarà mai.

1. Supabase → **Authentication → Users**.
2. **Add user** (no cal eliminar cap usuari antic):
   - **Email:** `admin2@advent.local`
   - **Password:** el teu **PIN de 6 dígits**
   - ✅ **Auto Confirm User**
   - Fes clic en **Create user**.
   
   > Si encara hi ha l'usuari antic `admin@advent.local`, **deixa'l**: no el fem servir i no interfereix. Si qualsevol dia el podeu eliminar, millor, però no cal.
3. **Authentication → Sign In / Providers → Email** → desactiva **Confirm email** i desa.

### Si ja tenies la versió sense contrasenya

Abans de crear l'usuari, obre `supabase/fix-admin.sql` i segueix les instruccions del principi: crea l'usuari nou i executa el fitxer sencer a **SQL Editor → Run**. Això torna a bloquejar les escriptures per a qui no hagi entrat amb el PIN. L'usuari antic es pot deixar.

---

## 4. Connecta la web amb Supabase

1. Supabase → **Project Settings → API**.
2. Copia **Project URL** i la clau pública (**Publishable key**, `sb_publishable_...`; també serveix l'anon clàssica `eyJ...`).
3. Obre `config.js` i omple:

```js
SUPABASE_URL: 'https://xxxxxx.supabase.co',
SUPABASE_ANON_KEY: 'sb_publishable_...',
```

4. Desa. **No facis servir** mai la clau `service_role` / `sb_secret_...`.

---

## 5. Puja la web a GitHub Pages

1. Puja **tots els fitxers** de la carpeta: `index.html`, `styles.css`, `app.js`, `config.js`, `favicon.svg`, `SETUP.md` i la carpeta `supabase/`.
2. Al repositori: **Settings → Pages → Source: Deploy from a branch → main / (root) → Save**.
3. En 1–2 minuts tindràs l'enllaç: `https://ELTEU-USUARI.github.io/EL-TEU-REPO/`.

L'enllaç **no canvia** en actualitzar els fitxers: qui el té obert només ha de recarregar la pàgina (`Ctrl+F5` o tancar i obrir).

---

## 6. Personalitza el calendari

1. Obre l'enllaç i fes clic a **«Sóc jo ♥»**.
2. Escriu el PIN de 6 dígits i **Entrar**.
3. Al panell:
   - **Els 24 dies** → clica un dia, puja la foto, escriu títol i missatge, i desa. Pots canviar o eliminar la foto.
   - **Missatge i música** → missatge final del dia 24, MP3 opcional i botó de música. També pots **Canviar el PIN**.
   - **Previsualitza-ho tot** → obre tots els dies per comprovar-ho. Només funciona després d'entrar amb PIN.
   - **Copia l'enllaç** → l'enllaç públic per enviar-li.
4. `X/24 Dies preparats` et diu quants dies ja has configurat.

---

## 7. Seguretat i privacitat

- El PIN és la contrasenya de l'usuari `admin2@advent.local` a Supabase Auth. Sense sessió, **ningú pot escriure** a la base de dades ni pujar fotos.
- Les fotos són públiques de lectura perquè el navegador les pugui mostrar al calendari. No les comparteixis fora del calendari.
- Si perds el PIN: Supabase → **Authentication → Users** → clica `admin2@advent.local` → **Change password**.
- No reexecutis `setup.sql` després de personalitzar els dies si no cal (les files existents no es toquen, però millor no jugar-hi).

---

## Preguntes freqüents

**A la meva nòvia li surt el PIN?**
Només si ha fet clic a «Sóc jo ♥». El calendari i els dies oberts són públics, sense PIN. Ella no ha de fer res diferent.

**El PIN diu que no és correcte.**
1. Comprova que a **Authentication → Users** existeix `admin2@advent.local` i que està confirmat.
2. Si abans havies creat l'usuari des de SQL, esborra'l i torna a crear-lo amb **Add user** (pas 3).
3. Executa `supabase/fix-admin.sql` sencer.
4. Obre F12 → Console i mira l'error exacte; és molt més concret que el missatge de la pantalla.

**El panell obre però no desa.**
Executa `supabase/fix-admin.sql` sencer a **SQL Editor → Run**. Això arregla els permisos de taules i de fotos.

**Les fotos es perden si tanco la pàgina?**
No. Estan a Supabase (núvol), igual que els missatges.

**Vull canviar textos o colors.**
- Textos: `index.html` (cerca `hero__title` i `hero__intro`).
- Colors: variables de `styles.css` (`--wine-900`, `--gold`, `--blush`...).
- Missatges de mostra: `app.js` (`FALLBACK_MESSAGES`) i `supabase/setup.sql`.

---

## Fitxers del projecte

| Fitxer | Què fa |
|---|---|
| `index.html` | Estructura de la web, calendari, login i panell |
| `styles.css` | Disseny, animacions, fotos senceres i adaptació a mòbil |
| `app.js` | Lògica: dates, login, Supabase, música i focs artificials |
| `config.js` | URL, clau pública i correu admin de Supabase |
| `supabase/setup.sql` | Crea taules, continguts, contenidors i permisos amb PIN |
| `supabase/fix-admin.sql` | Repara els permisos i torna a posar el PIN |
| `SETUP.md` | Aquesta guia |

Fet amb amor. ♥
