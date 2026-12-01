/* ============================================================
   El teu calendari d'advent ❤️
   Lògica: calendari, panell privat, Supabase, música i animacions
   ============================================================ */

import { CONFIG, isConfigured } from './config.js';

/* ---------- Client de Supabase (opcional fins a la configuració) ---------- */
let supabase = null;
if (isConfigured()) {
  try {
    const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
    supabase = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
  } catch (err) {
    console.error('No s\'ha pogut carregar Supabase:', err);
  }
}

/* ---------- Estat ---------- */
const TOTAL_DAYS = 24;
const FALLBACK_MESSAGES = [
  'Avui comença tot. Gràcies per ser la primera cosa que vull explicar cada matí. ❤️',
  'Amb tu, fins i tot les coses petites tenen olor de Nadal.',
  'Hi ha persones que són casa. Tu ets la meva.',
  'No necessito grans regals si al costat tinc la teva mà.',
  'Cada cop que somries, el món es torna una mica més bonic.',
  'T\'estimo en silencis, en rialles i en tot el que no sé dir.',
  'Si hagués de triar un lloc per estar avui, seria al teu costat.',
  'Ets el meu lloc preferit del món, i encara no hem acabat de descobrir-lo.',
  'Gràcies per escoltar-me fins i tot quan jo no sé què dir.',
  'Amb tu, els dies normals es converteixen en records.',
  'Vull guardar aquesta imatge per sempre: la teva felicitat.',
  'Desembre sap a tu: fred fora, calor a dins.',
  'Ets la meva sorpresa preferida, cada dia, des del primer.',
  'Prometo fer-te somriure també els dies que no toqui.',
  'No hi ha res que em faci més il·lusió que veure\'t arribar.',
  'Si la vida és un camí, jo vull caminar-lo amb tu.',
  'T\'estimo més en els detalls que en les grans paraules.',
  'Gràcies per fer que tot pesi una mica menys.',
  'Cada dia et trio a tu, sense dubtar.',
  'Ja quasi és Nadal, però el meu regal favorit ja el tinc al costat.',
  'Hi ha llums que no són del Nadal: són els teus ulls.',
  'Amb tu, fins i tot la neu sap a primavera.',
  'Demà serà el gran dia. Avui ja et celebro a tu.',
  CONFIG.DEFAULT_FINAL_MESSAGE
];

const state = {
  days: {},
  settings: {
    final_message: CONFIG.DEFAULT_FINAL_MESSAGE,
    music_path: '',
    music_enabled: false
  },
  user: null,
  preview: false,
  opened: new Set(readOpened()),
  editingDay: null,
  editorFile: null,
  editorRemovePhoto: false
};

/* ---------- DOM ---------- */
const $ = (id) => document.getElementById(id);
const els = {
  calendar: $('calendar'),
  countdown: $('countdown'),
  calendarHint: $('calendarHint'),
  calendarFootnote: $('calendarFootnote'),
  dayModal: $('dayModal'),
  dayModalContent: $('dayModalContent'),
  celebration: $('celebration'),
  celebrationContent: $('celebrationContent'),
  admin: $('admin'),
  adminLogin: $('adminLogin'),
  adminMain: $('adminMain'),
  setupNotice: $('setupNotice'),
  loginForm: $('loginForm'),
  pinInput: $('pinInput'),
  pinChange: $('pinChange'),
  newPinInput: $('newPinInput'),
  backToCalendarBtn: $('backToCalendarBtn'),
  logoutBtn: $('logoutBtn'),
  adminDays: $('adminDays'),
  stats: $('stats'),
  editor: $('editor'),
  editorForm: $('editorForm'),
  editorTitle: $('editorTitle'),
  photoFile: $('photoFile'),
  editorPreview: $('editorPreview'),
  dropzone: $('dropzone'),
  dropzoneEmpty: $('dropzoneEmpty'),
  photoTitle: $('photoTitle'),
  photoMessage: $('photoMessage'),
  deletePhotoBtn: $('deletePhotoBtn'),
  finalMessage: $('finalMessage'),
  finalSavedHint: $('finalSavedHint'),
  musicFile: $('musicFile'),
  musicStatus: $('musicStatus'),
  musicEnabled: $('musicEnabled'),
  musicBtn: $('musicBtn'),
  music: $('music'),
  toast: $('toast'),
  shareUrl: $('shareUrl'),
  previewBtn: $('previewBtn')
};

/* ---------- Utilitats ---------- */
function readOpened() {
  try { return JSON.parse(localStorage.getItem('advent-opened') || '[]'); } catch { return []; }
}
function saveOpened() {
  localStorage.setItem('advent-opened', JSON.stringify([...state.opened]));
}
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}
let toastTimer;
function toast(message) {
  els.toast.textContent = message;
  els.toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('is-visible'), 3200);
}
function updateBodyLock() {
  const anyOpen = !els.dayModal.hidden || !els.celebration.hidden || !els.admin.hidden || !els.editor.hidden;
  document.body.classList.toggle('is-locked', anyOpen);
}
function publicUrl(path) {
  if (!supabase || !path) return '';
  return supabase.storage.from(CONFIG.PHOTO_BUCKET).getPublicUrl(path).data?.publicUrl || '';
}
function pad(n) { return String(n).padStart(2, '0'); }

/* Només fins al dia actual; després del desembre, tot obert; abans, res */
function currentDay() {
  const now = new Date();
  if (now.getMonth() > 11) return TOTAL_DAYS;
  if (now.getMonth() < 11) return 0;
  return now.getDate();
}
function maxUnlockedDay() {
  return state.preview ? TOTAL_DAYS : currentDay();
}
function dayData(day) {
  const data = state.days[day] || {};
  const fallback = day === TOTAL_DAYS
    ? (state.settings.final_message || CONFIG.DEFAULT_FINAL_MESSAGE)
    : (FALLBACK_MESSAGES[day - 1] || '');
  return {
    day,
    title: data.title || '',
    message: data.message || fallback,
    photo_path: data.photo_path || '',
    photoUrl: data.photoUrl || ''
  };
}

/* ---------- Decoracions ---------- */
function buildDecorations() {
  const stars = $('stars');
  let html = '';
  for (let i = 0; i < 70; i++) {
    const size = (Math.random() * 2.2 + 1).toFixed(1);
    html += `<span class="star" style="left:${(Math.random() * 100).toFixed(2)}%;top:${(Math.random() * 85).toFixed(2)}%;width:${size}px;height:${size}px;--dur:${(2.5 + Math.random() * 4).toFixed(1)}s;--delay:-${(Math.random() * 6).toFixed(1)}s"></span>`;
  }
  stars.innerHTML = html;

  const hearts = $('hearts');
  hearts.innerHTML = Array.from({ length: 9 }, (_, i) =>
    `<span class="floating-heart" style="left:${(i * 11.4 + 3).toFixed(1)}%;--size:${(10 + Math.random() * 12).toFixed(0)}px;--dur:${(14 + Math.random() * 10).toFixed(1)}s;--delay:-${(Math.random() * 16).toFixed(1)}s">♥</span>`
  ).join('');

  const points = [];
  for (let x = -20; x <= 1020; x += 20) {
    points.push(`${x},${(32 + 17 * Math.sin((x / 1000) * Math.PI * 2 + 0.4)).toFixed(1)}`);
  }
  const colors = ['#f5dfa8', '#ff9aa8', '#fff6df', '#e8b96a'];
  let bulbs = '';
  for (let x = 10, i = 0; x <= 1000; x += 52, i++) {
    const y = 32 + 17 * Math.sin((x / 1000) * Math.PI * 2 + 0.4);
    const color = colors[i % colors.length];
    bulbs += `<g class="light-bulb" style="color:${color};--dur:${(1.8 + Math.random() * 1.8).toFixed(1)}s;--delay:-${(Math.random() * 2).toFixed(1)}s">
      <line x1="${x}" y1="${y.toFixed(1)}" x2="${x}" y2="${(y + 7).toFixed(1)}" stroke="rgba(245,223,168,.5)" stroke-width="1.5"/>
      <circle cx="${x}" cy="${(y + 11).toFixed(1)}" r="4.6" fill="${color}"/>
      <circle cx="${x}" cy="${(y + 11).toFixed(1)}" r="9" fill="${color}" opacity=".14"/>
    </g>`;
  }
  $('lights').innerHTML = `<svg viewBox="0 0 1000 90" preserveAspectRatio="none" aria-hidden="true">
    <polyline points="${points.join(' ')}" fill="none" stroke="rgba(245,223,168,.42)" stroke-width="2"/>
    ${bulbs}
  </svg>`;
}

function startSnow() {
  const canvas = $('snow');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  let flakes = [];
  let w = 0, h = 0;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    flakes = Array.from({ length: Math.min(95, Math.round(w / 15)) }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 2.1 + 0.7,
      vy: Math.random() * 0.7 + 0.25,
      vx: (Math.random() - 0.5) * 0.35,
      phase: Math.random() * Math.PI * 2,
      alpha: Math.random() * 0.5 + 0.25
    }));
  }
  resize();
  window.addEventListener('resize', resize);
  function frame(t) {
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.y += f.vy; f.x += f.vx + Math.sin(t / 1400 + f.phase) * 0.22;
      if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
      if (f.x > w + 5) f.x = -5;
      if (f.x < -5) f.x = w + 5;
      ctx.beginPath();
      ctx.fillStyle = `rgba(255,250,240,${f.alpha})`;
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ---------- Calendari públic ---------- */
function renderCountdown() {
  const day = currentDay();
  const date = new Date();
  if (date.getMonth() > 11) {
    els.countdown.textContent = 'Ha arribat Nadal. Gràcies per obrir cada record. ♥';
  } else if (date.getMonth() < 11) {
    els.countdown.textContent = 'Encara falten dies per desembre... però ja t\'espera una sorpresa. ❄';
  } else if (day === 24) {
    els.countdown.textContent = 'Avui és el dia 24 · la sorpresa final t\'espera ♥';
  } else {
    const left = 24 - day;
    els.countdown.textContent = `${left} ${left === 1 ? 'dia' : 'dies'} per Nadal · avui pots obrir el dia ${day} ❄`;
  }
}

function renderCalendar() {
  const max = maxUnlockedDay();
  els.calendar.innerHTML = '';
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const unlocked = d <= max;
    const opened = state.opened.has(d);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'door' + (unlocked ? ' door--ready' : ' door--locked') +
      (opened ? ' door--opened' : '') + (d === 24 ? ' door--special' : '');
    btn.style.setProperty('--delay', `${d * 24}ms`);
    btn.disabled = !unlocked;
    btn.setAttribute('aria-label', `Dia ${d}: ${unlocked ? 'obre la sorpresa' : 'encara tancat'}`);
    btn.innerHTML = `
      <span class="door__state" aria-hidden="true">${unlocked ? (opened ? '♥' : '✦') : '🔒'}</span>
      <span class="door__number">${d}</span>
      <span class="door__word">${d === 24 ? 'Nadal' : 'desembre'}</span>
      <span class="door__icon" aria-hidden="true">${unlocked ? '✧' : '♥'}</span>`;
    if (unlocked) btn.addEventListener('click', () => openDay(d));
    els.calendar.appendChild(btn);
  }
  els.calendarHint.textContent = state.preview
    ? 'Mode previsualització actiu: tots els dies són accessibles.'
    : (currentDay() === 0
      ? 'Les finestretes s\'obriran quan arribi desembre. Mentrestant, ja pots somiar-hi. ✨'
      : 'Cada matí hi ha una nova sorpresa esperant-te.');
  els.calendarFootnote.textContent = state.preview
    ? 'Això és només una prova per a tu. La teva nòvia veurà els dies segons la data real.'
    : '';
}

function dayCardHTML(day, isCelebration = false) {
  const data = dayData(day);
  const title = data.title ? escapeHTML(data.title) : `Un record per al dia ${day}`;
  const message = escapeHTML(data.message || FALLBACK_MESSAGES[day - 1] || '');
  const photo = data.photoUrl
    ? `<div class="day-card__photo"><img src="${escapeHTML(data.photoUrl)}" alt="Record del dia ${day}" loading="lazy"></div>`
    : `<div class="day-card__photo"><div class="day-card__placeholder"><div><span aria-hidden="true">♥</span>Aquesta foto encara està preparant-se per a tu...</div></div></div>`;
  return `
    <div class="day-card">
      <p class="day-card__day">Dia ${day} de desembre</p>
      <h3 class="day-card__title" id="dayModalTitle">${title}</h3>
      ${photo}
      <p class="day-card__message">${message}</p>
      <div class="day-card__signature" aria-hidden="true">per a tu ♥</div>
      ${data.photoUrl ? `<a class="day-card__link" href="${escapeHTML(data.photoUrl)}" target="_blank" rel="noopener">Veure la foto a mida completa ↗</a>` : ''}
      ${isCelebration ? '' : ''}
    </div>`;
}

function spawnSparkles(container) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rect = container.getBoundingClientRect();
  for (let i = 0; i < 22; i++) {
    const s = document.createElement('span');
    s.className = 'sparkle';
    s.style.left = `${6 + Math.random() * 88}%`;
    s.style.top = `${8 + Math.random() * 80}%`;
    s.style.setProperty('--dx', `${(Math.random() - 0.5) * 160}px`);
    s.style.setProperty('--dy', `${(Math.random() - 0.5) * 160}px`);
    s.style.animationDelay = `${Math.random() * 0.25}s`;
    container.appendChild(s);
    setTimeout(() => s.remove(), 1500);
  }
}

function openDay(day) {
  if (day > maxUnlockedDay()) return;
  state.opened.add(day);
  saveOpened();
  renderCalendar();
  if (day === TOTAL_DAYS) {
    els.celebrationContent.innerHTML = dayCardHTML(24, true);
    els.celebration.hidden = false;
    updateBodyLock();
    startFireworks();
    spawnSparkles(els.celebration.querySelector('.celebration__inner'));
    return;
  }
  els.dayModalContent.innerHTML = dayCardHTML(day);
  els.dayModal.hidden = false;
  updateBodyLock();
  spawnSparkles(els.dayModal.querySelector('.modal__panel'));
  els.dayModal.querySelector('.modal__close')?.focus();
}

function closeOverlays() {
  if (!els.celebration.hidden) { els.celebration.hidden = true; stopFireworks(); }
  if (!els.dayModal.hidden) { els.dayModal.hidden = true; els.dayModalContent.innerHTML = ''; }
  updateBodyLock();
}

/* ---------- Focs artificials del dia 24 ---------- */
let fireworksRAF = null, fireworksActive = false;
function startFireworks() {
  const canvas = $('fireworks');
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = window.innerWidth, h = window.innerHeight;
  canvas.width = w * dpr; canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  fireworksActive = true;
  const colors = ['#f5dfa8', '#d9b46a', '#ff9aa8', '#fff6df', '#e8b96a'];
  let particles = [];
  let last = 0;
  function burst() {
    const cx = w * (0.15 + Math.random() * 0.7);
    const cy = h * (0.12 + Math.random() * 0.35);
    const color = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI * 2;
      const speed = 1.4 + Math.random() * 3.4;
      particles.push({ x: cx, y: cy, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: 1, color, r: Math.random() * 1.8 + 1 });
    }
  }
  burst();
  function frame(t) {
    if (!fireworksActive) return;
    ctx.clearRect(0, 0, w, h);
    if (t - last > 950) { burst(); last = t; }
    particles = particles.filter((p) => p.life > 0);
    for (const p of particles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.045; p.vx *= 0.99; p.life -= 0.011;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 10; ctx.shadowColor = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    fireworksRAF = requestAnimationFrame(frame);
  }
  fireworksRAF = requestAnimationFrame(frame);
}
function stopFireworks() {
  fireworksActive = false;
  if (fireworksRAF) cancelAnimationFrame(fireworksRAF);
  const canvas = $('fireworks');
  canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
}

/* ---------- Música ---------- */
function applyMusicSettings() {
  const s = state.settings;
  const url = s.music_path
    ? (s.music_path.startsWith('http') ? s.music_path :
       (supabase ? supabase.storage.from(CONFIG.MUSIC_BUCKET).getPublicUrl(s.music_path).data?.publicUrl || '' : ''))
    : '';
  if (s.music_enabled && url) {
    els.musicBtn.hidden = false;
    if (els.music.getAttribute('src') !== url) els.music.src = url;
  } else {
    els.musicBtn.hidden = true;
    els.music.pause();
    els.musicBtn.classList.remove('is-playing');
    els.musicBtn.setAttribute('aria-pressed', 'false');
  }
  if (supabase) {
    els.musicStatus.textContent = s.music_path
      ? 'Hi ha una cançó pujada. Pots substituir-la quan vulguis.'
      : 'Cap cançó pujada encara.';
    els.musicEnabled.checked = Boolean(s.music_enabled);
  }
}

/* ---------- Dades de Supabase ---------- */
async function loadData() {
  if (!supabase) return;
  const daysResult = await supabase.from('calendar_days').select('day,title,message,photo_path');
  if (daysResult.error) {
    console.error(daysResult.error);
    toast('No s\'han pogut carregar els dies. Revisa la configuració de Supabase.');
  } else {
    for (const row of daysResult.data || []) {
      state.days[row.day] = { ...row, photoUrl: publicUrl(row.photo_path) };
    }
  }
  const settingsResult = await supabase.from('admin_settings').select('*').eq('id', 1).maybeSingle();
  if (settingsResult.data) {
    state.settings = { ...state.settings, ...settingsResult.data };
  }
  applyMusicSettings();
}

async function saveSettings(patch) {
  if (!supabase) { toast('Configura Supabase primer (consulta SETUP.md).'); return false; }
  const { error } = await supabase.from('admin_settings').upsert({ id: 1, ...patch });
  if (error) { toast('No s\'han pogut desar els ajustos.'); console.error(error); return false; }
  state.settings = { ...state.settings, ...patch };
  applyMusicSettings();
  return true;
}

/* ---------- Panell d'administració ---------- */
function showAdmin() {
  els.admin.hidden = false;
  updateBodyLock();
  if (state.user) showAdminMain(); else showAdminLogin();
}
function hideAdmin() {
  els.admin.hidden = true;
  els.editor.hidden = true;
  updateBodyLock();
}
function showAdminLogin() {
  els.adminLogin.hidden = false;
  els.adminMain.hidden = true;
  els.logoutBtn.hidden = true;
  if (!supabase) {
    els.pinInput.disabled = true;
    els.loginForm.querySelector('button').disabled = true;
    els.setupNotice.hidden = false;
    els.setupNotice.textContent = 'Encara no hi ha connexió amb Supabase. Obre config.js, afegeix la Project URL i la clau pública, i segueix la guia SETUP.md. Mentrestant pots veure el calendari amb els missatges de mostra.';
  } else {
    els.pinInput.disabled = false;
    els.loginForm.querySelector('button').disabled = false;
    els.setupNotice.hidden = true;
  }
}
function showAdminMain() {
  els.adminLogin.hidden = true;
  els.adminMain.hidden = false;
  els.logoutBtn.hidden = false;
  renderAdminDays();
  renderStats();
  els.finalMessage.value = state.settings.final_message || CONFIG.DEFAULT_FINAL_MESSAGE;
  els.shareUrl.textContent = location.origin + location.pathname;
  updatePreviewButton();
}

function renderStats() {
  const prepared = Object.values(state.days).filter((d) => d.photo_path || d.message).length;
  const photos = Object.values(state.days).filter((d) => d.photo_path).length;
  els.stats.innerHTML = `
    <div class="stat"><strong>${prepared}/24</strong><span>Dies preparats</span></div>
    <div class="stat"><strong>${photos}/24</strong><span>Fotos pujades</span></div>
    <div class="stat"><strong>${currentDay()}/24</strong><span>Dia actual</span></div>`;
}

function renderAdminDays() {
  els.adminDays.innerHTML = '';
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const data = dayData(d);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'admin-day';
    btn.innerHTML = `
      <span class="admin-day__thumb">${data.photoUrl ? `<img src="${escapeHTML(data.photoUrl)}" alt="">` : escapeHTML(pad(d))}</span>
      <span class="admin-day__body">
        <strong>Dia ${d}</strong>
        <small>${escapeHTML(data.title || (data.message ? data.message : 'Encara sense missatge'))}</small>
      </span>
      <span class="admin-day__check" aria-hidden="true">${data.photo_path ? '♥' : '✎'}</span>`;
    btn.addEventListener('click', () => openEditor(d));
    els.adminDays.appendChild(btn);
  }
}

let objectUrlToRevoke = null;
function clearEditorPreview() {
  if (objectUrlToRevoke) { URL.revokeObjectURL(objectUrlToRevoke); objectUrlToRevoke = null; }
  els.editorPreview.removeAttribute('src');
  els.editorPreview.hidden = true;
  els.dropzoneEmpty.hidden = false;
}

function openEditor(day) {
  state.editingDay = day;
  state.editorFile = null;
  state.editorRemovePhoto = false;
  const data = dayData(day);
  els.editorTitle.textContent = `Dia ${day}`;
  els.photoTitle.value = data.title || '';
  els.photoMessage.value = data.message || '';
  els.photoFile.value = '';
  clearEditorPreview();
  if (data.photoUrl) {
    els.editorPreview.src = data.photoUrl;
    els.editorPreview.hidden = false;
    els.dropzoneEmpty.hidden = true;
  }
  els.deletePhotoBtn.hidden = !data.photo_path;
  els.editor.hidden = false;
  updateBodyLock();
  setTimeout(() => els.photoTitle.focus(), 100);
}
function closeEditor() {
  els.editor.hidden = true;
  clearEditorPreview();
  updateBodyLock();
}
function setEditorFile(file) {
  if (!file || !file.type.startsWith('image/')) { toast('Tria un fitxer d\'imatge.'); return; }
  if (file.size > 12 * 1024 * 1024) { toast('La foto és massa gran (màxim 12 MB).'); return; }
  state.editorFile = file;
  state.editorRemovePhoto = false;
  if (objectUrlToRevoke) URL.revokeObjectURL(objectUrlToRevoke);
  objectUrlToRevoke = URL.createObjectURL(file);
  els.editorPreview.src = objectUrlToRevoke;
  els.editorPreview.hidden = false;
  els.dropzoneEmpty.hidden = true;
}

async function saveDay(day) {
  if (!supabase) { toast('Configura Supabase primer (consulta SETUP.md).'); return; }
  const submit = els.editorForm.querySelector('button[type="submit"]');
  submit.disabled = true;
  submit.textContent = 'Desant...';
  try {
    const old = state.days[day]?.photo_path || null;
    let photoPath = old;
    if (state.editorFile) {
      const ext = (state.editorFile.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
      const newPath = `day-${pad(day)}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from(CONFIG.PHOTO_BUCKET)
        .upload(newPath, state.editorFile, { contentType: state.editorFile.type, upsert: true });
      if (uploadError) throw uploadError;
      if (old && old !== newPath) await supabase.storage.from(CONFIG.PHOTO_BUCKET).remove([old]);
      photoPath = newPath;
    } else if (state.editorRemovePhoto && old) {
      const { error: removeError } = await supabase.storage.from(CONFIG.PHOTO_BUCKET).remove([old]);
      if (removeError) console.warn(removeError);
      photoPath = null;
    }
    const row = {
      day,
      title: els.photoTitle.value.trim(),
      message: els.photoMessage.value.trim(),
      photo_path: photoPath,
      updated_at: new Date().toISOString()
    };
    const { error } = await supabase.from('calendar_days').upsert(row);
    if (error) throw error;
    state.days[day] = { ...row, photoUrl: publicUrl(photoPath) };
    if (day === TOTAL_DAYS && row.message) await saveSettings({ final_message: row.message });
    renderCalendar();
    renderAdminDays();
    renderStats();
    closeEditor();
    toast(`Dia ${day} desat amb molt d'amor ♥`);
  } catch (err) {
    console.error('Error en desar el dia:', err);
    const detail = err?.message || err?.error_description || '';
    toast(detail
      ? 'No s\'ha pogut desar: ' + detail
      : 'No s\'ha pogut desar el dia. Comprova la connexió i els permisos.');
  } finally {
    submit.disabled = false;
    submit.textContent = 'Desa el dia';
  }
}

async function saveFinalMessage() {
  const text = els.finalMessage.value.trim() || CONFIG.DEFAULT_FINAL_MESSAGE;
  const ok = await saveSettings({ final_message: text });
  if (!ok) return false;
  if (supabase) {
    const { error } = await supabase.from('calendar_days').upsert({
      day: TOTAL_DAYS, message: text, updated_at: new Date().toISOString()
    });
    if (error) console.warn(error);
  }
  state.days[TOTAL_DAYS] = { ...(state.days[TOTAL_DAYS] || {}), day: TOTAL_DAYS, message: text };
  renderCalendar();
  renderAdminDays();
  return true;
}

async function deletePhotoOnly() {
  const day = state.editingDay;
  const old = state.days[day]?.photo_path;
  if (!old) return;
  state.editorRemovePhoto = true;
  state.editorFile = null;
  els.photoFile.value = '';
  clearEditorPreview();
  els.deletePhotoBtn.hidden = true;
  if (!supabase) { toast('Elimina la foto desant el dia.'); return; }
  const { error: removeError } = await supabase.storage.from(CONFIG.PHOTO_BUCKET).remove([old]);
  if (removeError) { console.error(removeError); toast('No s\'ha pogut eliminar la foto.'); return; }
  const { error } = await supabase.from('calendar_days').upsert({ day, photo_path: null, updated_at: new Date().toISOString() });
  if (error) { console.error(error); toast('No s\'ha pogut actualitzar el dia.'); return; }
  state.days[day] = { ...(state.days[day] || {}), day, photo_path: null, photoUrl: '' };
  state.editorRemovePhoto = false;
  renderCalendar();
  renderAdminDays();
  renderStats();
  toast('Foto eliminada. Pots desar el missatge quan vulguis.');
}

function updatePreviewButton() {
  els.previewBtn.textContent = state.preview ? '✕ Desactiva la previsualització' : '👁 Previsualitza-ho tot';
  els.previewBtn.setAttribute('aria-pressed', String(state.preview));
}
function setPreviewMode(active) {
  if (active && !state.user) { toast('Entra al panell per poder previsualitzar-ho tot.'); return; }
  state.preview = active;
  const url = new URL(location.href);
  if (active) url.searchParams.set('preview', '1'); else url.searchParams.delete('preview');
  history.replaceState(null, '', url);
  updatePreviewButton();
  renderCalendar();
}

async function copyPublicLink() {
  const link = location.origin + location.pathname;
  try {
    await navigator.clipboard.writeText(link);
    toast('Enllaç copiat! Envia-lo a qui vulguis. ♥');
  } catch {
    const ta = document.createElement('textarea');
    ta.value = link; document.body.appendChild(ta); ta.select();
    document.execCommand('copy'); ta.remove();
    toast('Enllaç copiat!');
  }
}

/* ---------- Esdeveniments ---------- */
function bindEvents() {
  document.querySelectorAll('[data-close-day]').forEach((el) => el.addEventListener('click', closeOverlays));

  $('adminBtn').addEventListener('click', showAdmin);
  $('closeAdminBtn').addEventListener('click', hideAdmin);

  els.loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!supabase) { toast('Supabase encara no està configurat.'); return; }
    const pin = els.pinInput.value.trim();
    if (!/^\d{6}$/.test(pin)) { toast('El PIN ha de tenir 6 dígits.'); return; }
    const btn = els.loginForm.querySelector('button');
    btn.disabled = true; btn.textContent = 'Entrant...';
    const { data, error } = await supabase.auth.signInWithPassword({
      email: CONFIG.ADMIN_EMAIL,
      password: pin
    });
    btn.disabled = false; btn.textContent = 'Entrar';
    if (error || !data.session) {
      console.error('Error en iniciar sessió a Supabase:', error);
      const msg = error?.message || '';
      if (/email not confirmed/i.test(msg)) {
        toast('El correu de l\'admin no està confirmat. Marca "Auto Confirm User" a Supabase.');
      } else if (/invalid login credentials|invalid password|user not found/i.test(msg)) {
        toast('Aquest PIN no és correcte. Comprova que has creat l\'usuari admin a Supabase.');
      } else {
        toast('No s\'ha pogut entrar: ' + (msg || 'PIN incorrecte.'));
      }
      return;
    }
    state.user = data.user;
    els.pinInput.value = '';
    showAdminMain();
    renderCalendar();
    toast('Benvingut al teu racó secret ♥');
  });
  els.backToCalendarBtn.addEventListener('click', hideAdmin);

  els.logoutBtn.addEventListener('click', async () => {
    if (supabase) await supabase.auth.signOut();
    state.user = null;
    if (state.preview) setPreviewMode(false);
    showAdminLogin();
    renderCalendar();
  });

  document.querySelectorAll('.tab').forEach((tab) => tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((t) => {
      t.classList.toggle('is-active', t === tab);
      t.setAttribute('aria-selected', String(t === tab));
    });
    $('tabDays').hidden = tab.dataset.tab !== 'days';
    $('tabSettings').hidden = tab.dataset.tab !== 'settings';
  }));

  els.dropzone.addEventListener('click', () => els.photoFile.click());
  els.photoFile.addEventListener('change', (e) => { if (e.target.files[0]) setEditorFile(e.target.files[0]); });
  ['dragenter', 'dragover'].forEach((evt) => els.dropzone.addEventListener(evt, (e) => {
    e.preventDefault(); els.dropzone.classList.add('is-dragover');
  }));
  ['dragleave', 'drop'].forEach((evt) => els.dropzone.addEventListener(evt, (e) => {
    e.preventDefault(); els.dropzone.classList.remove('is-dragover');
  }));
  els.dropzone.addEventListener('drop', (e) => { if (e.dataTransfer.files[0]) setEditorFile(e.dataTransfer.files[0]); });
  els.deletePhotoBtn.addEventListener('click', deletePhotoOnly);
  $('closeEditorBtn').addEventListener('click', closeEditor);
  $('cancelEditorBtn').addEventListener('click', closeEditor);
  els.editorForm.addEventListener('submit', (e) => { e.preventDefault(); saveDay(state.editingDay); });

  $('saveFinalBtn').addEventListener('click', async () => {
    const ok = await saveFinalMessage();
    if (ok) {
      els.finalSavedHint.textContent = 'Desat ♥';
      els.finalSavedHint.classList.add('is-visible');
      setTimeout(() => els.finalSavedHint.classList.remove('is-visible'), 2200);
    }
  });

  els.musicEnabled.addEventListener('change', () => saveSettings({ music_enabled: els.musicEnabled.checked }));
  els.musicFile.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file || !supabase) return;
    const ext = (file.name.split('.').pop() || 'mp3').toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp3';
    const path = `nadalenca.${ext}`;
    const { error } = await supabase.storage.from(CONFIG.MUSIC_BUCKET).upload(path, file, { contentType: file.type || 'audio/mpeg', upsert: true });
    if (error) { toast('No s\'ha pogut pujar la música.'); console.error(error); return; }
    await saveSettings({ music_path: path, music_enabled: true });
    toast('Música pujada. Ja pots activar-la des del botó ♫');
  });

  els.musicBtn.addEventListener('click', async () => {
    if (!els.music.getAttribute('src')) { toast('Puja una cançó des del panell primer.'); return; }
    if (els.music.paused) {
      try {
        await els.music.play();
        els.musicBtn.classList.add('is-playing');
        els.musicBtn.setAttribute('aria-pressed', 'true');
        els.musicBtn.setAttribute('aria-label', 'Desactivar música');
      } catch { toast('El navegador no ha permès reproduir la música.'); }
    } else {
      els.music.pause();
      els.musicBtn.classList.remove('is-playing');
      els.musicBtn.setAttribute('aria-pressed', 'false');
      els.musicBtn.setAttribute('aria-label', 'Activar música');
    }
  });

  document.querySelectorAll('[data-copy-link]').forEach((b) => b.addEventListener('click', copyPublicLink));
  els.previewBtn.addEventListener('click', () => setPreviewMode(!state.preview));

  $('changePinBtn').addEventListener('click', () => {
    els.pinChange.hidden = false;
    els.newPinInput.focus();
  });
  $('cancelPinBtn').addEventListener('click', () => { els.pinChange.hidden = true; els.newPinInput.value = ''; });
  $('savePinBtn').addEventListener('click', async () => {
    const pin = els.newPinInput.value.trim();
    if (!/^\d{6}$/.test(pin)) { toast('El PIN ha de tenir 6 dígits.'); return; }
    if (!supabase) { toast('Supabase encara no està configurat.'); return; }
    const { error } = await supabase.auth.updateUser({ password: pin });
    if (error) { toast('No s\'ha pogut canviar el PIN.'); console.error(error); return; }
    els.pinChange.hidden = true;
    els.newPinInput.value = '';
    toast('PIN actualitzat ♥');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!els.editor.hidden) closeEditor();
    else if (!els.dayModal.hidden || !els.celebration.hidden) closeOverlays();
    else if (!els.admin.hidden) hideAdmin();
  });
}

/* ---------- Inici ---------- */
async function init() {
  buildDecorations();
  startSnow();
  bindEvents();
  applyMusicSettings();
  renderCountdown();
  renderCalendar();
  updateBodyLock();

  if (new URLSearchParams(location.search).get('preview') === '1') state.preview = true;

  if (supabase) {
    const { data } = await supabase.auth.getSession();
    state.user = data?.session?.user || null;
  }
  if (state.preview && !state.user) state.preview = false;

  await loadData();
  renderCalendar();
  if (!els.admin.hidden) showAdminMain();
}

init();
