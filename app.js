import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';
import { CONFIG } from './config.js';

export const sb = createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey);
const $app = document.getElementById('app');
document.title = CONFIG.name;

// ── утилиты ─────────────────────────────────────────────
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmtT = (sec) => { sec = Math.max(0, sec | 0); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0'); };
export const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c; };
export function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), 2400); }
const fmtDate = (d) => new Date(d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

const I = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/></svg>',
  mark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
  markOn: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 9 4.6V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  lock: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  tg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.9 4.3l-3.2 15.1c-.2 1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.2 13 1.4 11.5c-1-.3-1-1 .2-1.5L20.6 2.7c.9-.3 1.6.2 1.3 1.6z"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/></svg>',
  playFill: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M7 4.5v15l12.5-7.5z"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v7h14v-7M12 8v12M12 8s-1.5-5-4.5-5a2.5 2.5 0 0 0 0 5zM12 8s1.5-5 4.5-5a2.5 2.5 0 0 1 0 5z"/></svg>',
  file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/></svg>',
};

// ── состояние ───────────────────────────────────────────
export const S = { session: null, profile: null, access: false, grants: [], products: [], productCourses: [], courseAccess: new Set(), courses: [], lessons: [], progress: new Map(), bookmarks: new Set(), loaded: false, viewAs: null, full: null };

// ── реферальная ссылка: ?ref=код запоминаем до регистрации ──
(() => { const q = new URLSearchParams(location.search).get('ref') || new URLSearchParams(location.hash.split('?')[1] || '').get('ref');
  if (q && /^[a-z0-9]{4,16}$/i.test(q)) { try { localStorage.setItem('ref', q.toLowerCase()); localStorage.setItem('ref_at', Date.now()); } catch {} } })();
export const pendingRef = () => { try { const r = localStorage.getItem('ref'); const at = +localStorage.getItem('ref_at') || 0; return r && Date.now() - at < 30 * 864e5 ? r : ''; } catch { return ''; } };
export const refLink = (code, slug) => location.origin + location.pathname + '?ref=' + encodeURIComponent(code || '') + (slug ? '#/join/' + slug : '');

// ── таймер окончания доступа ──
const pad2 = (n) => String(n).padStart(2, '0');
export const untilLabel = (v) => /infinity/i.test(String(v)) ? 'доступ навсегда' : 'до ' + new Date(v).toLocaleString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
function leftText(v) {
  if (/infinity/i.test(String(v))) return 'навсегда';
  let s = Math.floor((new Date(v).getTime() - Date.now()) / 1000); if (s <= 0) return 'доступ закончился';
  const d = Math.floor(s / 86400); s %= 86400;
  return (d ? d + ' ' + plural(d, 'день', 'дня', 'дней') + ' ' : '') + pad2(Math.floor(s / 3600)) + ':' + pad2(Math.floor(s % 3600 / 60)) + ':' + pad2(s % 60);
}
export const timerHtml = (v) => `<span class="timer${/infinity/i.test(String(v)) ? ' forever' : (new Date(v) - Date.now() < 3 * 864e5 ? ' soon' : '')}" data-until="${esc(String(v))}">${leftText(v)}</span>`;
setInterval(() => document.querySelectorAll('.timer[data-until]').forEach((el) => { const t = leftText(el.dataset.until); if (el.textContent !== t) el.textContent = t; }), 1000);

async function loadAll() {
  const uid = S.session.user.id;
  const [p, g, prod, c, l, pr, bm, pc] = await Promise.all([
    sb.from('profiles').select('*').eq('id', uid).maybeSingle(),
    sb.from('product_access').select('product_id,active_until').eq('user_id', uid),
    sb.from('products').select('*').order('sort').order('created_at'),
    sb.from('courses').select('*').order('sort'),
    sb.from('lessons').select('*').order('sort'),
    sb.from('lesson_progress').select('*').eq('user_id', uid),
    sb.from('bookmarks').select('lesson_id').eq('user_id', uid),
    sb.from('product_courses').select('*'),
  ]);
  const err = [p, g, prod, c, l, pr, bm, pc].find((r) => r.error);
  if (err) throw err.error;
  S.profile = p.data;
  // доступ – по продуктам: курс открыт, если он входит в продукт с активным доступом
  S.grants = (g.data || []).filter((x) => liveUntil(x.active_until));
  S.products = prod.data || []; S.productCourses = pc.data || [];
  const mine = new Set(S.grants.map((x) => x.product_id));
  S.courseAccess = new Set(S.productCourses.filter((x) => mine.has(x.product_id)).map((x) => x.course_id));
  S.access = S.grants.length > 0;
  const isAdmin = S.profile?.role === 'admin';
  S.courses = (c.data || []).filter((x) => x.published || isAdmin);
  S.lessons = (l.data || []).filter((x) => x.published || isAdmin);
  S.progress = new Map((pr.data || []).map((x) => [x.lesson_id, x]));
  S.bookmarks = new Set((bm.data || []).map((x) => x.lesson_id));
  S.full = { courses: c.data || [], lessons: l.data || [], progress: S.progress, bookmarks: S.bookmarks, grants: S.grants };
  S.loaded = true;
  if (isAdmin) { try { const v = JSON.parse(sessionStorage.getItem('viewAs') || 'null'); if (v) await applyViewAs(v); } catch { sessionStorage.removeItem('viewAs'); } }
  // пригласивший, если человек пришёл по ссылке и вошёл не через страницу оплаты (например, через Telegram)
  const ref = pendingRef();
  if (ref && !S.profile?.referred_by && ref !== S.profile?.ref_code) {
    sb.rpc('claim_referral', { p_code: ref }).then(({ data }) => { if (data && data !== 'auth') try { localStorage.removeItem('ref'); } catch {} });
  } else if (ref) { try { localStorage.removeItem('ref'); } catch {} }
}
// ── «Глазами ученика»: админ смотрит кабинет так, как его видит ученик ──
// v = { label, grants: [{product_id, active_until}], userId? } – по выбранным продуктам или под конкретным учеником (его прогресс)
export async function applyViewAs(v) {
  const F = S.full; S.viewAs = v;
  S.grants = (v.grants || []).filter((x) => liveUntil(x.active_until));
  const mine = new Set(S.grants.map((x) => x.product_id));
  S.courseAccess = new Set(S.productCourses.filter((x) => mine.has(x.product_id)).map((x) => x.course_id));
  S.access = S.grants.length > 0;
  S.courses = F.courses.filter((x) => x.published); S.lessons = F.lessons.filter((x) => x.published);
  S.progress = new Map(); S.bookmarks = new Set();
  if (v.userId) {
    const [pr, bm] = await Promise.all([sb.from('lesson_progress').select('*').eq('user_id', v.userId), sb.from('bookmarks').select('lesson_id').eq('user_id', v.userId)]);
    S.progress = new Map((pr.data || []).map((x) => [x.lesson_id, x])); S.bookmarks = new Set((bm.data || []).map((x) => x.lesson_id));
  }
  sessionStorage.setItem('viewAs', JSON.stringify(v));
}
export async function stopViewAs() { sessionStorage.removeItem('viewAs'); S.viewAs = null; await loadAll(); location.hash = '#/admin'; route(); }
export const reload = async () => { await loadAll(); route(); };
// доступ «навсегда» приходит из базы как 'infinity'
const liveUntil = (v) => /infinity/i.test(String(v)) || new Date(v).getTime() > Date.now();
const untilText = (v) => /infinity/i.test(String(v)) ? 'навсегда' : 'до ' + fmtDate(v);
const hasCourse = (cid) => isAdmin() || S.courseAccess.has(cid);
// продукты, которые открывают курс (сначала продающиеся)
const productsFor = (cid) => S.products.filter((p) => S.productCourses.some((x) => x.product_id === p.id && x.course_id === cid)).sort((a, b) => b.active - a.active);
const isAdmin = () => S.profile?.role === 'admin' && !S.viewAs;
export const realAdmin = () => S.profile?.role === 'admin';
// подпись пользователя: почта, а у вошедших через Telegram – @ник
export const who = () => {
  const e = S.session?.user?.email || '';
  if (e && !e.endsWith('@telegram.invalid')) return e;
  return S.profile?.telegram_username ? '@' + S.profile.telegram_username : 'Telegram';
};
export async function callFn(name, body) {
  const { data } = await sb.auth.getSession();
  const r = await fetch(`${CONFIG.supabaseUrl}/functions/v1/${name}`, { method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: CONFIG.supabaseKey, Authorization: 'Bearer ' + (data.session?.access_token || CONFIG.supabaseKey) },
    body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok && !j.status) throw new Error(j.message || 'Сервер недоступен, попробуй позже');
  return j;
}
// вход или привязка через бота: открываем Telegram, ждём подтверждения
export async function telegramFlow({ link = false, onLinked } = {}) {
  const w = window.open('', '_blank');
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal" style="max-width:420px;text-align:center"><h2>${link ? 'Привязка Telegram' : 'Вход через Telegram'}</h2>
    <p class="muted" id="tgm">Готовлю ссылку…</p><div id="tga" style="margin:16px 0"></div><button class="btn ghost sm" id="tgx">Отмена</button></div>`;
  document.body.appendChild(bg);
  let stop = false; const close = () => { stop = true; bg.remove(); };
  bg.querySelector('#tgx').onclick = () => { try { w?.close(); } catch {} close(); };
  const msg = (t) => { const el = bg.querySelector('#tgm'); if (el) el.textContent = t; };
  let st;
  try { st = await callFn('tg-auth', { action: 'start', link }); if (st.error) throw new Error(st.message || 'Вход через Telegram пока недоступен'); }
  catch (e) { try { w?.close(); } catch {} msg(e.message); return; }
  if (w && !w.closed) w.location.href = st.url;
  msg('Открой бота и нажми «' + (link ? 'Привязать' : 'Войти') + '». Окно обновится само.');
  bg.querySelector('#tga').innerHTML = `<a class="btn" href="${esc(st.url)}" target="_blank" rel="noopener">Открыть @${esc(st.bot)}</a>`;
  const until = Date.now() + 10 * 60e3;
  while (!stop && Date.now() < until) {
    await new Promise((ok) => setTimeout(ok, 2000));
    if (stop) return;
    let r; try { r = await callFn('tg-auth', { action: 'poll', nonce: st.nonce, poll_secret: st.poll_secret }); } catch { continue; }
    if (r.status === 'pending') continue;
    if (r.status === 'code') {
      // подтверждено в боте: бот прислал 6-значный код – вводим его здесь (защита от входа по чужой ссылке)
      msg('Бот прислал код из 6 цифр. Введи его здесь:');
      bg.querySelector('#tga').innerHTML = `<input class="input" id="tgcode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" style="max-width:160px;text-align:center;font-size:22px;letter-spacing:4px;margin:0 auto">
        <button class="btn" id="tgok" style="margin-top:12px">${link ? 'Привязать' : 'Войти'}</button>`;
      const inp = bg.querySelector('#tgcode'), ok = bg.querySelector('#tgok'); inp.focus();
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') ok.click(); });
      ok.onclick = async () => {
        const code = inp.value.replace(/\D/g, ''); if (code.length !== 6) return toast('Код – 6 цифр из бота');
        ok.disabled = true; let x; try { x = await callFn('tg-auth', { action: 'redeem', nonce: st.nonce, poll_secret: st.poll_secret, code }); } catch (e) { x = { status: 'error', message: e.message }; } ok.disabled = false;
        if (x.status === 'ok') {
          msg('Вхожу…'); const { error } = await sb.auth.verifyOtp({ token_hash: x.token_hash, type: 'magiclink' });
          if (error) { msg('Не получилось войти, попробуй ещё раз'); return; } close(); return;
        }
        if (x.status === 'linked') { close(); toast('Telegram привязан'); onLinked?.(); return; }
        if (x.status === 'wrong') { toast(x.message); inp.select(); return; }
        msg(x.message || 'Не получилось. Попробуй ещё раз.'); bg.querySelector('#tga').innerHTML = '';
      };
      return;
    }
    msg(r.status === 'rejected' ? 'Отменено в боте.' : r.status === 'error' ? r.message : 'Ссылка устарела. Попробуй ещё раз.');
    return;
  }
  if (!stop) msg('Время вышло. Попробуй ещё раз.');
}
const lessonsOf = (cid) => S.lessons.filter((l) => l.course_id === cid).sort((a, b) => a.sort - b.sort);
const isDone = (lid) => !!S.progress.get(lid)?.completed;
const canOpen = (l) => isAdmin() || l.is_free || hasCourse(l.course_id);
const courseProgress = (cid) => { const ls = lessonsOf(cid); const d = ls.filter((l) => isDone(l.id)).length; return { done: d, total: ls.length, pct: ls.length ? Math.round(d / ls.length * 100) : 0 }; };

// ── каркас (как в ФАЗЕ: плавающая боковая панель, на телефоне – нижняя) ──
const initials = () => (S.profile?.name || '?').trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
function shell(active, inner) {
  const nav = [['#/', 'home', 'Уроки'], ['#/saved', 'mark', 'Сохранённые']];
  if (isAdmin()) nav.push(['#/admin', 'gear', 'Админка']);
  const all = S.courses.flatMap((c) => lessonsOf(c.id)); const done = all.filter((l) => isDone(l.id)).length;
  const pct = all.length ? Math.round(done / all.length * 100) : 0;
  const st = isAdmin() ? 'Администратор' : S.access ? 'Продуктов: ' + S.grants.length : 'Без доступа';
  return `<aside class="side">
      <a class="side-brand" href="#/"><i></i>${esc(CONFIG.name)}</a>
      <nav>${nav.map(([h, i, t]) => `<a href="${h}" class="${active === h ? 'chosen' : ''}">${I[i]}<span>${t}</span></a>`).join('')}
        <a href="#/profile" class="side-mobile-user ${active === '#/profile' ? 'chosen' : ''}"><span class="side-photo">${esc(initials())}</span></a></nav>
      <button class="announce" data-act="announce">${I.tg}<span>Эфиры / Анонсы</span></button>
      <div class="side-bottom">
        <div class="side-meter"><div><span>Усвоено материала</span><b>${pct}%</b></div><span class="track"><i style="width:${pct}%"></i></span></div>
        <a class="side-user" href="#/profile"><span class="side-photo">${esc(initials())}</span><span><b>${esc(S.profile?.name || '')}</b><small>${esc(st)}</small></span></a>
      </div>
    </aside>
    <main class="work">${S.viewAs ? `<div class="viewas"><span>👁 Глазами ученика: <b>${esc(S.viewAs.label)}</b> · кнопки, которые что-то меняют, не работают</span><button class="secondary" data-act="stopview">Выйти из просмотра</button></div>` : ''}${inner}</main>`;
}
document.addEventListener('click', async (e) => {
  if (e.target.closest('[data-act="stopview"]')) return stopViewAs();
  if (e.target.closest('[data-act="logout"]')) { await sb.auth.signOut(); location.hash = '#/'; }
  if (e.target.closest('[data-act="announce"]')) { if (CONFIG.supportTelegram) window.open(CONFIG.supportTelegram, '_blank', 'noopener'); else toast('Анонсов пока нет. Здесь будут ссылки на ближайшие эфиры в Telegram.'); }
});

// обложка-градиент с названием (как сгенерированные обложки ФАЗЫ)
const TINTS = ['', 'tint-silver', 'tint-amber', 'tint-sand'];
const cover = (title, k = 0, tint = 0) => `<div class="cover v${k % 4} ${TINTS[tint % 4]}"><div class="cover-inner"><span>${esc(title)}</span></div></div>`;
const courseIdx = (cid) => Math.max(0, S.courses.findIndex((c) => c.id === cid));
const lessonCover = (l) => cover(l.title, (l.sort || 0), courseIdx(l.course_id));
const collage = (c) => { const ls = lessonsOf(c.id).slice(0, 4); const ci = courseIdx(c.id);
  return ls.length >= 4 ? `<div class="collage">${ls.map((l, k) => cover(l.title, k, ci)).join('')}</div>` : `<div class="collage one">${cover(c.title, ci, ci)}</div>`; };
const mins = (m) => m ? (m >= 60 ? `${Math.floor(m / 60)} ч ${m % 60} мин` : `${m} мин`) : '';

// ── вход ────────────────────────────────────────────────
function viewAuth(mode = 'in', msg = '') {
  const titles = { in: ['Вход', 'С возвращением', 'Войди, чтобы продолжить обучение с того места, где остановился.'],
    up: ['Регистрация', 'Создай аккаунт', 'Уроки, тесты и прогресс – в одном месте.'],
    reset: ['Восстановление', 'Забыли пароль?', 'Пришлём ссылку для смены пароля на почту.'],
    newpass: ['Новый пароль', 'Придумай пароль', 'От 6 символов.'] }[mode];
  const mail = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
  const key = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  const usr = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
  $app.innerHTML = `<div class="auth">
    <header><a class="side-brand" href="#/"><i></i>${esc(CONFIG.name)}</a>${mode === 'in' || mode === 'up' ? `<button type="button" id="tgtop">${I.tg}Войти через Telegram</button>` : '<span></span>'}</header>
    <main><form class="auth-card" id="af" novalidate>
      <div class="eyebrow">${titles[0]}</div>
      <h1>${titles[1]}</h1><p class="auth-intro">${titles[2]}</p>
      ${mode === 'up' ? `<div class="auth-field"><label>Имя</label><div>${usr}<input name="name" autocomplete="given-name" placeholder="Как к тебе обращаться"></div></div>` : ''}
      ${mode !== 'newpass' ? `<div class="auth-field"><label>Электронная почта</label><div>${mail}<input type="email" name="email" autocomplete="email" placeholder="you@mail.ru"></div></div>` : ''}
      ${mode !== 'reset' ? `<div class="auth-field"><label>Пароль</label><div>${key}<input type="password" name="password" autocomplete="${mode === 'in' ? 'current-password' : 'new-password'}" placeholder="От 6 символов"></div></div>` : ''}
      ${mode === 'in' ? '<div class="forgot"><button type="button" data-m="reset">Забыли пароль?</button></div>' : ''}
      <div class="auth-error" id="aerr">${esc(msg)}</div>
      <button class="auth-go" type="submit">${mode === 'in' ? 'Войти' : mode === 'up' ? 'Создать аккаунт' : mode === 'reset' ? 'Прислать ссылку' : 'Сохранить пароль'} →</button>
      ${mode === 'in' || mode === 'up' ? `<div class="or">или</div><button type="button" class="auth-tg" id="tgin">${I.tg}Войти через Telegram</button>` : ''}
      <div class="auth-swap">${mode === 'in' ? 'Нет аккаунта? <button type="button" data-m="up">Зарегистрироваться</button>' : mode === 'up' ? 'Уже есть аккаунт? <button type="button" data-m="in">Войти</button>' : mode === 'reset' ? '<button type="button" data-m="in">← Ко входу</button>' : ''}</div>
      <p class="auth-note">Входя, ты соглашаешься с правилами платформы и политикой конфиденциальности.</p>
    </form></main></div>`;
  $app.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => viewAuth(b.dataset.m));
  ['tgin', 'tgtop'].forEach((id) => document.getElementById(id)?.addEventListener('click', () => telegramFlow()));
  const f = document.getElementById('af'), er = document.getElementById('aerr');
  f.onsubmit = async (e) => {
    e.preventDefault(); er.textContent = '';
    const d = Object.fromEntries(new FormData(f)); const btn = f.querySelector('[type=submit]'); btn.disabled = true;
    const redirect = location.origin + location.pathname;
    try {
      if (d.email !== undefined && !/^\S+@\S+\.\S+$/.test(d.email)) throw new Error('Укажи корректный e-mail.');
      if (d.password !== undefined && d.password.length < 6) throw new Error('Пароль – от 6 символов.');
      if (mode === 'in') {
        const { error } = await sb.auth.signInWithPassword({ email: d.email, password: d.password });
        if (error) throw new Error(/confirm/i.test(error.message) ? 'Подтверди почту – ссылка в письме.' : 'Неверная почта или пароль.');
        callFn('tg-auth', { action: 'log_login', method: 'password' }).catch(() => {});
      } else if (mode === 'up') {
        if (!d.name?.trim()) throw new Error('Укажи имя.');
        const { data, error } = await sb.auth.signUp({ email: d.email, password: d.password, options: { data: { name: d.name.trim(), ref: pendingRef() || undefined }, emailRedirectTo: redirect } });
        if (error) throw new Error(/registered/i.test(error.message) ? 'Эта почта уже зарегистрирована.' : error.message);
        if (!data.session) { viewAuth('in', ''); toast('Проверь почту – там ссылка для подтверждения'); return; }
      } else if (mode === 'reset') {
        const { error } = await sb.auth.resetPasswordForEmail(d.email, { redirectTo: redirect });
        if (error) throw error; toast('Ссылка отправлена на почту'); viewAuth('in'); return;
      } else if (mode === 'newpass') {
        const { error } = await sb.auth.updateUser({ password: d.password });
        if (error) throw error; recovering = false; toast('Пароль изменён'); location.hash = '#/'; boot(); return;
      }
    } catch (x) { er.textContent = x.message || 'Что-то пошло не так'; }
    btn.disabled = false;
  };
}

// ── главная: приветствие, новые уроки, библиотека ─────────
function nextLesson() {
  const ordered = S.courses.flatMap((c) => lessonsOf(c.id));
  const recent = [...S.progress.values()].sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  return ordered.find((l) => recent[0] && l.id === recent[0].lesson_id && !isDone(l.id)) || ordered.find((l) => !isDone(l.id));
}
function libraryBar(tab) {
  return `<div class="library-bar">
    <a href="#/" class="${tab === 'playlists' ? 'live' : ''}">${I.grid}Плейлисты</a>
    <a href="#/courses" class="${tab === 'lessons' ? 'live' : ''}">${I.play}Уроки</a>
    <div class="finder">${I.search}<input id="q" placeholder="Спроси что угодно – найду урок и нужный момент" autocomplete="off"><label>✦ <span>Умный поиск</span></label><div class="matches" id="res" hidden></div></div>
  </div>`;
}
function viewHome() {
  const name = S.profile?.name || 'друг';
  const next = nextLesson(); const nc = next && S.courses.find((c) => c.id === next.course_id); const cp = nc && courseProgress(nc.id);
  const started = S.progress.size > 0;
  const fresh = [...S.lessons].filter((l) => l.published).sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 10);
  $app.innerHTML = shell('#/', `
    <section class="welcome-card">
      <p class="salute">С возвращением, <strong>${esc(name)}</strong> · ${started ? 'Продолжай с того места, где остановился' : 'Начни с первого урока'}</p>
      ${next ? `<a class="resume" href="#/lesson/${next.id}">
        <div class="thumb">${lessonCover(next)}${next.duration_min ? `<span class="time">${next.duration_min}:00</span>` : ''}<span class="track"><i style="width:${isDone(next.id) ? 100 : 0}%"></i></span></div>
        <div class="resume-txt"><small>${esc(nc.title)} · Урок ${lessonsOf(nc.id).indexOf(next) + 1}</small><h2>${esc(next.title)}</h2>
          <div><span class="track"><i style="width:${cp.pct}%"></i></span><small>${cp.done} из ${cp.total} · ${cp.pct}%</small></div></div></a>
        <div class="resume-btns"><a class="primary" href="#/lesson/${next.id}">${I.playFill}${started ? 'Продолжить' : 'Начать обучение'}</a><a class="secondary" href="#/course/${nc.id}">Открыть плейлист</a></div>`
      : '<p class="salute">Все уроки пройдены 🔥 Новые появятся здесь.</p>'}
    </section>
    ${!isAdmin() && S.grants.length ? `<section class="acc-strip">${S.grants.map((g) => { const p = S.products.find((x) => x.id === g.product_id); return p ? `<a href="#/billing" class="acc-chip"><small>${esc(p.title)}</small><span>${/infinity/i.test(String(g.active_until)) ? 'доступ навсегда' : 'осталось ' + timerHtml(g.active_until)}</span></a>` : ''; }).join('')}</section>` : ''}
    ${fresh.length ? `<section class="fresh"><h2>Новые уроки <span><i></i>СВЕЖЕЕ</span></h2><div class="news-row">${fresh.map(newCard).join('')}</div></section>` : ''}
    ${libraryBar('playlists')}
    ${playlists()}`);
  bindSearch();
}
function newCard(l) {
  const c = S.courses.find((x) => x.id === l.course_id);
  return `<a class="new-card" href="#/lesson/${l.id}"><div class="thumb">${lessonCover(l)}${l.duration_min ? `<span class="time">${l.duration_min}:00</span>` : ''}${!canOpen(l) ? `<span class="lock">${I.lock}</span>` : ''}${isDone(l.id) ? '<span class="track"><i style="width:100%"></i></span>' : ''}</div>
    <small>${esc(c?.title || '')}</small><b>${esc(l.title)}</b><small>${l.is_free && !hasCourse(l.course_id) ? 'Бесплатно' : mins(l.duration_min)}</small></a>`;
}
function playlists() {
  if (!S.courses.length) return '<div class="empty-collection">Плейлистов пока нет.</div>';
  return `<div class="collection">${S.courses.map((c) => {
    const p = courseProgress(c.id); const ls = lessonsOf(c.id); const m = ls.reduce((s, l) => s + (l.duration_min || 0), 0);
    return `<a class="collection-item" href="#/course/${c.id}"><div class="poster">${collage(c)}<span>${I.play}${ls.length} ${plural(ls.length, 'урок', 'урока', 'уроков')}</span></div>
      <h3>${esc(c.title)}${c.published ? '' : ' · черновик'}</h3><p>${esc(c.subtitle || '')}${m ? ' · ' + mins(m) : ''}</p>${p.done ? `<span class="track"><i style="width:${p.pct}%"></i></span>` : ''}</a>`;
  }).join('')}</div>`;
}
function viewCourses() {
  const all = S.courses.flatMap((c) => lessonsOf(c.id));
  $app.innerHTML = shell('#/', `${libraryBar('lessons')}
    ${all.length ? `<div class="collection">${all.map(newCard).join('')}</div>` : '<div class="empty-collection">Уроков пока нет.</div>'}`);
  bindSearch();
}

// умный поиск: по названиям, описаниям и таймкодам видео
function bindSearch() {
  const q = document.getElementById('q'), res = document.getElementById('res');
  const norm = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е');
  q.oninput = () => {
    const words = norm(q.value).split(/\s+/).filter((w) => w.length > 1);
    if (!words.length) { res.hidden = true; res.innerHTML = ''; return; }
    const hits = [];
    for (const l of S.lessons) {
      const c = S.courses.find((x) => x.id === l.course_id);
      let score = words.filter((w) => norm(l.title + ' ' + l.description).includes(w)).length * 2;
      let best = null;
      for (const ch of l.chapters || []) { const s = words.filter((w) => norm(ch.title).includes(w)).length; if (s && (!best || s > best.s)) best = { s, ch }; }
      if (best) score += best.s * 3;
      if (score) hits.push({ l, c, score, ch: best?.ch });
    }
    hits.sort((a, b) => b.score - a.score);
    res.hidden = false;
    res.innerHTML = hits.length ? `<div>✦ Найдено ${hits.length} · нажми – открою на нужном моменте</div>` + hits.slice(0, 8).map((h) =>
      `<a class="hit" href="#/lesson/${h.l.id}${h.ch ? '?t=' + h.ch.t : ''}"><div class="thumb">${lessonCover(h.l)}${h.ch ? `<span class="time">${fmtT(h.ch.t)}</span>` : ''}</div><div><b>${esc(h.l.title)}</b><small>${esc(h.c?.title || '')}${h.ch ? ' · ' + esc(h.ch.title) : ''}</small></div></a>`).join('')
      : '<div>Ничего не найдено. Попробуй другой запрос.</div>';
  };
  q.onblur = () => setTimeout(() => { res.hidden = true; }, 200);
  q.onfocus = () => { if (q.value.trim()) q.oninput(); };
}

// ── плейлист (курс) ─────────────────────────────────────
function viewCourse(id) {
  const c = S.courses.find((x) => x.id === id);
  if (!c) return notFound();
  const ls = lessonsOf(id); const p = courseProgress(id);
  const next = ls.find((l) => !isDone(l.id)) || ls[0]; const m = ls.reduce((s, l) => s + (l.duration_min || 0), 0);
  $app.innerHTML = shell('#/', `<div class="crumbs"><a href="#/">Уроки</a><span>/</span>${esc(c.title)}</div>
    <section class="course">${collage(c)}
      <div class="course-meta"><div class="course-kicker">Плейлист · ${ls.length} ${plural(ls.length, 'урок', 'урока', 'уроков')}${m ? ' · ' + mins(m) : ''}</div>
        <h1>${esc(c.title)}</h1><p>${esc(c.subtitle || '')}</p>
        <div class="course-progress"><div><span>Твой прогресс</span><b>${p.done} из ${p.total} · ${p.pct}%</b></div><span class="track"><i style="width:${p.pct}%"></i></span></div>
        <div class="course-buttons">${next ? `<a class="primary" href="#/lesson/${next.id}">${I.playFill}${p.done ? 'Продолжить · Урок ' + (ls.indexOf(next) + 1) : 'Начать плейлист'}</a>` : ''}</div></div>
    </section>
    ${(c.outcomes || []).length ? `<section class="goals"><h3>Чему научишься</h3><div>${c.outcomes.map((o) => `<p><i>✓</i>${esc(o)}</p>`).join('')}</div></section>` : ''}
    <section class="episode-list"><h3>Уроки плейлиста <span>${ls.length}</span></h3><div>${ls.map((l, i) => episode(l, i, next?.id)).join('') || '<div class="empty-collection">Уроков пока нет.</div>'}</div></section>`);
}
function episode(l, i, nowId) {
  const open = canOpen(l);
  return `<a class="episode ${l.id === nowId ? 'now' : ''} ${isDone(l.id) ? 'done' : ''}" href="#/lesson/${l.id}"><i>${isDone(l.id) ? '✓' : i + 1}</i>
    <div class="thumb">${lessonCover(l)}${!open ? `<span class="lock">${I.lock}</span>` : ''}</div>
    <div><small>Урок ${i + 1}${l.id === nowId ? ' · <em>сейчас</em>' : ''}${!l.published ? ' · черновик' : ''}${l.is_free && !hasCourse(l.course_id) ? ' · <span class="free">бесплатно</span>' : ''}</small><b>${esc(l.title)}</b>${isDone(l.id) ? '<span class="track"><i style="width:100%"></i></span>' : ''}</div>
    <span>${mins(l.duration_min)}</span></a>`;
}

// ── урок ────────────────────────────────────────────────
let wmTimer = null;
async function viewLesson(id, params) {
  const l = S.lessons.find((x) => x.id === id);
  if (!l) return notFound();
  const c = S.courses.find((x) => x.id === l.course_id); const ls = lessonsOf(l.course_id); const idx = ls.indexOf(l);
  const prev = ls[idx - 1], next = ls[idx + 1];
  let content = null, quiz = [];
  if (canOpen(l)) {
    const [ct, qz] = await Promise.all([
      sb.from('lesson_content').select('*').eq('lesson_id', id).maybeSingle(),
      sb.from('quiz_questions').select('id,kind,question,options,sort').eq('lesson_id', id).order('sort'),
    ]);
    content = ct.data; quiz = qz.data || [];
  }
  const t = Number(params.get('t')) || 0;
  const mats = (content?.materials || []).filter((m) => m.title);
  const bm = S.bookmarks.has(id);
  $app.innerHTML = shell('#/', `<div class="lesson-page">
    <header><a href="#/course/${c.id}">← ${esc(c.title)}</a><span>Урок ${idx + 1} из ${ls.length}</span></header>
    <div class="lesson-main">
      <div class="player" id="player">${playerHtml(l, content, t)}</div>
      <div class="lesson-arrows">${prev ? `<a href="#/lesson/${prev.id}">← Предыдущий</a>` : '<span>← Предыдущий</span>'}${next ? `<a href="#/lesson/${next.id}">Следующий →</a>` : '<span>Следующий →</span>'}</div>
      <div class="lesson-title"><div><small>Урок ${idx + 1}${l.duration_min ? ' · ' + l.duration_min + ' мин' : ''}</small><h1>${esc(l.title)}</h1></div>
        <button id="bm" class="${bm ? 'on' : ''}">${bm ? I.markOn : I.mark}<span>${bm ? 'Сохранено' : 'Сохранить'}</span></button></div>
      ${content ? `<div class="lesson-actions">${isDone(id) ? '<span class="done-chip">✓ Урок пройден</span>' : '<button class="secondary" id="done">Отметить пройденным</button>'}${quiz.length ? `<button class="primary" id="qstart">Пройти тест · ${quiz.length} ${plural(quiz.length, 'вопрос', 'вопроса', 'вопросов')}</button>` : ''}</div>` : ''}
      <div id="quiz"></div>
      <div class="lesson-panel desc"><h3>Описание</h3><p>${esc(l.description || 'Описание урока появится позже.')}</p></div>
      ${content?.body ? `<div class="lesson-panel"><h3>Конспект</h3><p>${esc(content.body)}</p></div>` : ''}
    </div>
    <div class="lesson-right">
      ${(l.chapters || []).length ? `<div class="lesson-panel"><h4>${I.clock}Таймкоды<span>${l.chapters.length}</span></h4><div class="chapters">${l.chapters.map((ch) => `<button data-t="${ch.t}"><span class="t">${fmtT(ch.t)}</span><span>${esc(ch.title)}</span></button>`).join('')}</div></div>` : ''}
      ${mats.length ? `<div class="lesson-panel files"><h4>${I.file}Материалы урока<span>${mats.length}</span></h4><p>Файлы, шаблоны и ссылки к этому уроку.</p>${mats.map((m, i) => m.path
        ? `<a href="#" data-dl="${i}"><b>${esc(fileExt(m.name))}</b><strong>${esc(m.title)}</strong><span>${fileSize(m.size)} · Скачать</span></a>`
        : m.url
        ? `<a href="${esc(m.url)}" target="_blank" rel="noopener"><b>LINK</b><strong>${esc(m.title)}</strong><span>Открыть</span></a>`
        : `<div class="f"><b>FILE</b><strong>${esc(m.title)}</strong><span>скоро</span></div>`).join('')}</div>` : ''}
      <div class="lesson-panel queue"><h4>${I.play}Уроки плейлиста<span>${ls.length}</span></h4>${ls.map((x, i) => `<a href="#/lesson/${x.id}" class="${x.id === id ? 'here' : ''} ${isDone(x.id) ? 'done' : ''}"><i>${isDone(x.id) ? '✓' : i + 1}</i><span><strong>${esc(x.title)}</strong><small>${x.id === id ? 'сейчас' : mins(x.duration_min)}</small></span></a>`).join('')}</div>
    </div></div>`);

  startWatermark();
  document.querySelectorAll('[data-t]').forEach((b) => b.onclick = () => { document.getElementById('player').innerHTML = playerHtml(l, content, +b.dataset.t, true); startWatermark(); document.getElementById('player').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  document.getElementById('bm').onclick = () => toggleBookmark(id);
  // файлы урока: ссылка на скачивание живёт минуту и выдаётся только тем, кому открыт урок
  document.querySelectorAll('[data-dl]').forEach((a) => a.onclick = async (e) => {
    e.preventDefault();
    const f = mats[+a.dataset.dl];
    const { data, error } = await sb.storage.from('lesson-files').createSignedUrl(f.path, 60, { download: f.name || true });
    if (error || !data?.signedUrl) return toast('Файл недоступен. Обнови страницу или напиши в поддержку.');
    window.location.href = data.signedUrl;
  });
  document.getElementById('done')?.addEventListener('click', () => markDone(id));
  document.getElementById('qstart')?.addEventListener('click', () => runQuiz(l, quiz));
  // отметка «открыл урок» – для «продолжить с места»
  if (content && !S.viewAs) {
    const row = { ...(S.progress.get(id) || { completed: false }), user_id: S.session.user.id, lesson_id: id, updated_at: new Date().toISOString() };
    sb.from('lesson_progress').upsert(row).then(({ error }) => { if (!error) S.progress.set(id, row); });
  }
}

const fileExt = (n = '') => (n.match(/\.([a-z0-9]{1,5})$/i)?.[1] || 'file').toUpperCase();
const fileSize = (b) => !b ? '' : b >= 1048576 ? (b / 1048576).toFixed(1) + ' МБ' : Math.max(1, Math.round(b / 1024)) + ' КБ';
function videoSrc(kind, ref, t, auto) {
  if (!ref) return null;
  // Kinescope рисует знак внутри плеера: виден и в полноэкранном режиме, и на записи экрана
  // (в шаблоне плеера Kinescope должно быть включено «Enable watermark»)
  if (kind === 'kinescope') { const vid = ref.trim().replace(/^(https?:\/\/)?kinescope\.io\/(embed\/)?/, '').split(/[?#/]/)[0]; return `https://kinescope.io/embed/${encodeURIComponent(vid)}?t=${t}&watermark=${encodeURIComponent(wmLabel())}${auto ? '&autoplay=1' : ''}`; }
  if (kind === 'youtube') { const m = ref.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/); const vid = m ? m[1] : ref; return `https://www.youtube-nocookie.com/embed/${vid}?start=${t}&rel=0${auto ? '&autoplay=1' : ''}`; }
  if (kind === 'vk' || kind === 'url') return ref;
  return null;
}
function playerHtml(l, content, t = 0, auto = false) {
  const wm = '<div class="wm" id="wm"></div>';
  if (!canOpen(l)) return `<div class="empty">${lessonCover(l)}</div><div class="locked-screen"><span class="lock" style="position:static">${I.lock}</span><h2>Урок входит в платный продукт</h2><p>${(() => { const ps = productsFor(l.course_id).filter((p) => p.active); return ps.length ? 'Открой доступ – ' + ps.map((p) => '«' + esc(p.title) + '»').join(' или ') + ' – чтобы смотреть уроки, проходить тесты и забирать материалы.' : 'Сейчас этот курс не продаётся. Напиши в поддержку.'; })()}</p>${(() => { const p = productsFor(l.course_id).find((x) => x.active); return p ? `<a class="primary" href="#/pay/${p.id}">Открыть доступ</a>` : ''; })()}</div>`;
  const src = content && videoSrc(content.video_kind, content.video_ref, t, auto);
  if (!src) return `<div class="empty">${lessonCover(l)}</div><span class="msg">Видео к уроку скоро появится</span>`;
  if (content.video_kind === 'url' && /\.(mp4|webm|m3u8)(\?|$)/i.test(src)) return `<video src="${esc(src)}#t=${t}" controls controlsList="nodownload" playsinline ${auto ? 'autoplay' : ''}></video>${wm}`;
  return `<iframe src="${esc(src)}" allow="autoplay; fullscreen; picture-in-picture; encrypted-media; gyroscope; accelerometer; clipboard-write; screen-wake-lock" allowfullscreen></iframe>${wm}`;
}
// подпись для водяных знаков: по ней находим, чей аккаунт слил видео
function wmLabel() { return who() + ' · ' + S.session.user.id.slice(0, 8); }
// водяной знак: почта/ник ученика гуляет по кадру (базовая защита; основная – динамический знак Kinescope)
function startWatermark() {
  clearInterval(wmTimer);
  const el = document.getElementById('wm'); if (!el) return;
  const label = wmLabel();
  el.innerHTML = `<span>${esc(label)}</span><span>${esc(label)}</span>`;
  const move = () => el.querySelectorAll('span').forEach((s) => { s.style.top = (5 + Math.random() * 85) + '%'; s.style.left = (2 + Math.random() * 60) + '%'; });
  move(); wmTimer = setInterval(move, 7000);
}

async function toggleBookmark(id) {
  if (S.viewAs) return toast('Режим просмотра – сохранение выключено');
  const on = S.bookmarks.has(id);
  const { error } = on ? await sb.from('bookmarks').delete().eq('lesson_id', id).eq('user_id', S.session.user.id) : await sb.from('bookmarks').insert({ lesson_id: id });
  if (error) return toast('Не получилось, попробуй ещё раз');
  on ? S.bookmarks.delete(id) : S.bookmarks.add(id);
  const b = document.getElementById('bm'); b.classList.toggle('on', !on); b.innerHTML = (on ? I.mark : I.markOn) + `<span>${on ? 'Сохранить' : 'Сохранено'}</span>`;
  toast(on ? 'Урок убран из сохранённых' : 'Урок сохранён');
}
async function markDone(id, rerender = true) {
  if (S.viewAs) return toast('Режим просмотра – прогресс не сохраняется');
  const row = { user_id: S.session.user.id, lesson_id: id, completed: true, updated_at: new Date().toISOString() };
  const { error } = await sb.from('lesson_progress').upsert(row);
  if (error) return toast('Не получилось сохранить');
  S.progress.set(id, row); toast('Урок пройден'); if (rerender) route();
}

// ── тест ────────────────────────────────────────────────
function runQuiz(lesson, qs) {
  const box = document.getElementById('quiz');
  const ans = {}; let i = 0;
  qs.forEach((q) => { if (q.kind === 'order') ans[q.id] = q.options.map((_, k) => k); if (q.kind === 'multi') ans[q.id] = []; });
  const draw = () => {
    const q = qs[i]; const a = ans[q.id];
    let body = '';
    if (q.kind === 'single' || q.kind === 'multi') body = q.options.map((o, k) => {
      const sel = q.kind === 'single' ? a === k : a.includes(k);
      return `<button class="answer" aria-pressed="${sel}" data-k="${k}">${esc(o)}</button>`; }).join('') + (q.kind === 'multi' ? '<p class="hint">Можно выбрать несколько</p>' : '');
    if (q.kind === 'order') body = a.map((k, pos) => `<div class="answer"><b>${pos + 1}</b>${esc(q.options[k])}<span class="mv"><button data-up="${pos}" ${pos === 0 ? 'disabled' : ''} aria-label="Вверх">↑</button><button data-down="${pos}" ${pos === a.length - 1 ? 'disabled' : ''} aria-label="Вниз">↓</button></span></div>`).join('');
    if (q.kind === 'number') body = `<input class="num" id="num" inputmode="numeric" placeholder="Твой ответ" value="${a ?? ''}">`;
    box.innerHTML = `<div class="lesson-panel quiz"><h3>Тест по уроку <small>Вопрос ${i + 1} из ${qs.length}</small></h3><span class="track"><i style="width:${i / qs.length * 100}%"></i></span>
      <div class="q">${esc(q.question)}</div>${body}
      <footer><button class="secondary" id="qb" ${i === 0 ? 'disabled' : ''}>Назад</button><button class="primary" id="qn">${i === qs.length - 1 ? 'Завершить' : 'Далее'}</button></footer></div>`;
    box.querySelectorAll('[data-k]').forEach((b) => b.onclick = () => { const k = +b.dataset.k; if (q.kind === 'single') ans[q.id] = k; else ans[q.id] = a.includes(k) ? a.filter((x) => x !== k) : [...a, k]; draw(); });
    box.querySelectorAll('[data-up]').forEach((b) => b.onclick = () => { const p = +b.dataset.up; [a[p - 1], a[p]] = [a[p], a[p - 1]]; draw(); });
    box.querySelectorAll('[data-down]').forEach((b) => b.onclick = () => { const p = +b.dataset.down; [a[p + 1], a[p]] = [a[p], a[p + 1]]; draw(); });
    const num = box.querySelector('#num'); if (num) num.oninput = () => { ans[q.id] = num.value.trim() === '' ? undefined : Number(num.value.replace(',', '.')); };
    box.querySelector('#qb').onclick = () => { i--; draw(); };
    box.querySelector('#qn').onclick = async () => {
      if (ans[q.id] === undefined || (q.kind === 'multi' && !ans[q.id].length)) return toast('Выбери ответ');
      if (i < qs.length - 1) { i++; return draw(); }
      box.querySelector('#qn').disabled = true;
      const { data, error } = await sb.rpc('submit_quiz', { p_lesson: lesson.id, p_answers: ans });
      if (error) { toast('Не удалось проверить тест'); box.querySelector('#qn').disabled = false; return; }
      result(data);
    };
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  const result = async (r) => {
    const pct = r.total ? Math.round(r.score / r.total * 100) : 0;
    const items = new Map(r.items.map((x) => [x.id, x]));
    box.innerHTML = `<div class="lesson-panel quiz"><h3>Усвоено материала <small>${r.score} из ${r.total} верно</small></h3><div class="score">${pct}%</div><span class="track"><i style="width:${pct}%"></i></span>
      ${qs.map((q, k) => { const it = items.get(q.id); return `<div class="answer ${it.correct ? 'good' : 'bad'}"><b>${it.correct ? '✓' : '✗'}</b><span>${k + 1}. ${esc(q.question)}${it.correct ? '' : `<br><small>Правильно: ${esc(rightAnswer(q, it.answer))}</small>`}</span></div>`; }).join('')}
      <footer><button class="secondary" id="qr">Пройти ещё раз</button></footer></div>`;
    box.querySelector('#qr').onclick = () => runQuiz(lesson, qs);
    if (pct >= 60 && !isDone(lesson.id)) { await markDone(lesson.id, false); const d = document.getElementById('done'); if (d) d.outerHTML = '<span class="done-chip">✓ Урок пройден</span>'; }
  };
  draw();
}
function rightAnswer(q, a) {
  if (q.kind === 'single') return q.options[a];
  if (q.kind === 'multi') return a.map((k) => q.options[k]).join(', ');
  if (q.kind === 'order') return a.map((k, i) => (i + 1) + '. ' + q.options[k]).join('  ');
  return String(a);
}

// ── сохранённые и профиль ──────────────────────────────
function viewSaved() {
  const ls = S.lessons.filter((l) => S.bookmarks.has(l.id));
  $app.innerHTML = shell('#/saved', `<div class="eyebrow">Закладки</div><h1 class="page">Сохранённые</h1><p class="salute">Уроки, к которым хочешь вернуться.</p>
    ${ls.length ? `<div class="collection">${ls.map(newCard).join('')}</div>` : '<div class="empty-collection">Пока нет сохранённых уроков. Нажми на закладку в уроке, чтобы сохранить.</div>'}`);
}
function viewProfile() {
  const myProds = S.grants.map((g) => ({ g, p: S.products.find((x) => x.id === g.product_id) })).filter((x) => x.p);
  $app.innerHTML = shell('#/profile', `<div class="cm-head"><span class="side-photo">${esc(initials())}</span><div><h1>${esc(S.profile?.name || '')}</h1><small>${esc(who())}</small></div></div>
    <div class="cm-box"><div class="cm-row"><span>Мои продукты</span><span>${isAdmin() ? '<span class="status-ok">Администратор – всё открыто</span>' : myProds.length ? myProds.map(({ g, p }) => `<div class="acc-line"><a href="#/pay/${p.id}" class="status-ok" style="text-decoration:underline">${esc(p.title)}</a> <span class="muted">осталось</span> ${timerHtml(g.active_until)}</div>`).join('') : '<span class="muted">Пока ничего не открыто</span>'}${isAdmin() ? '' : ` <a class="secondary" href="#/pay" style="height:36px;margin-top:8px">Все продукты</a>`}</span></div>
      <div class="cm-row"><span>Почта</span>${emailCell()}</div>
      <div class="cm-row"><span>Telegram</span>${S.profile?.telegram_id ? `<span class="status-ok">Привязан${S.profile.telegram_username ? ' · @' + esc(S.profile.telegram_username) : ''}</span>` : '<button class="secondary" id="tglink">Привязать Telegram</button>'}</div></div>
    <div class="cm-box menu-box"><a href="#/billing"><span>💳</span><b>Подписки и оплаты</b><small>сроки доступа, автопродление, история оплат</small></a><a href="#/partner"><span>🎁</span><b>Партнёрка</b><small>твоя ссылка, деньги и награды за друзей</small></a></div>
    <div class="cm-box"><h3>Редактировать профиль</h3><div class="field"><label>Имя</label><input class="input" id="pn" value="${esc(S.profile?.name || '')}"></div><button class="primary" id="ps">Сохранить</button></div>
    <div class="row">${isAdmin() ? '<a class="secondary" href="#/admin">Админка</a>' : ''}<button class="secondary danger-text" data-act="logout">Выйти из аккаунта</button></div>`);
  document.getElementById('tglink')?.addEventListener('click', () => telegramFlow({ link: true, onLinked: reload }));
  bindEmailLink();
  document.getElementById('ps').onclick = async () => {
    if (S.viewAs) return toast('Режим просмотра');
    const name = document.getElementById('pn').value.trim(); if (!name) return toast('Укажи имя');
    const { error } = await sb.from('profiles').update({ name }).eq('id', S.session.user.id);
    if (error) return toast('Не получилось сохранить'); S.profile.name = name; toast('Профиль сохранён'); route();
  };
}
// ── почта для вошедших через Telegram ──────────────────
// Без настоящей почты оплату из GetCourse не с чем сопоставить. Стандартная смена почты Supabase
// не принимает служебный адрес, поэтому: код на почту (функция link-email) → ввод кода → сервер меняет почту.
const tgOnly = () => (S.session?.user?.email || '').endsWith('@telegram.invalid');
let emailStep = null; // { email } – код отправлен, ждём ввода
function emailCell() {
  const u = S.session.user;
  if (!tgOnly()) return `<span>${esc(u.email)}</span>`;
  if (emailStep) return `<span class="email-link"><span class="muted">Код отправлен на ${esc(emailStep.email)}</span>
    <input class="input" id="em-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6 цифр" style="max-width:110px">
    <button class="secondary" id="em-ok" style="height:36px">Подтвердить</button>
    <button class="secondary" id="em-resend" style="height:36px">Ещё раз</button>
    <button class="secondary" id="em-other" style="height:36px">Другая почта</button></span>`;
  return `<span class="email-link"><input class="input" id="em-new" type="email" autocomplete="email" placeholder="you@mail.ru" style="max-width:240px">
    <button class="secondary" id="em-go" style="height:36px">Прислать код</button></span>`;
}
async function linkEmail(body) {
  try { return await callFn('link-email', body); } catch (e) { return { status: 'error', message: e.message }; }
}
async function sendEmailCode(email, btn) {
  if (!/^\S+@\S+\.\S+$/.test(email) || email.endsWith('@telegram.invalid')) return toast('Укажи корректную почту');
  btn.disabled = true; const r = await linkEmail({ action: 'send', email }); btn.disabled = false;
  if (r.status !== 'sent') return toast(r.message || 'Не получилось отправить код');
  emailStep = { email }; toast('Код отправлен на ' + email); route();
  setTimeout(() => document.getElementById('em-code')?.focus(), 50);
}
function bindEmailLink() {
  const go = document.getElementById('em-go');
  if (go) {
    const inp = document.getElementById('em-new');
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go.click(); });
    go.onclick = () => sendEmailCode(inp.value.trim().toLowerCase(), go);
  }
  document.getElementById('em-other')?.addEventListener('click', () => { emailStep = null; route(); });
  const rs = document.getElementById('em-resend');
  if (rs) rs.onclick = () => sendEmailCode(emailStep.email, rs);
  const ok = document.getElementById('em-ok'); if (!ok) return;
  const code = document.getElementById('em-code');
  code.addEventListener('keydown', (e) => { if (e.key === 'Enter') ok.click(); });
  ok.onclick = async () => {
    const c = code.value.replace(/\D/g, '');
    if (c.length !== 6) return toast('Код – 6 цифр из письма');
    ok.disabled = true; const r = await linkEmail({ action: 'verify', code: c }); ok.disabled = false;
    if (r.status !== 'linked') { if (['expired', 'locked', 'no_code', 'taken'].includes(r.status)) { emailStep = null; route(); } return toast((r.message || 'Не получилось') + (r.left > 0 ? ` Осталось попыток: ${r.left}.` : '')); }
    emailStep = null;
    await sb.auth.refreshSession();
    const { data } = await sb.auth.getSession(); S.session = data.session;
    toast('Почта привязана: ' + r.email); await reload();
  };
}
// ── оформление доступа ─────────────────────────────────
// ссылка на оплату: Prodamus – с id ученика и адресом возврата; GetCourse – как есть
export function prodamusUrl(t, session, back) {
  if (!t.pay_url) return null;
  if (t.provider !== 'prodamus') return t.pay_url;
  const u = new URL(t.pay_url);
  const uid = session.user.id, email = session.user.email || '';
  // подписка с автосписанием – по id подписки Prodamus; разовая – товаром с ценой
  const q = t.billing === 'recurring' && t.prodamus_subscription_id ? { do: 'pay', subscription: t.prodamus_subscription_id, _param_uid: uid, urlSuccess: back + '?paid=1', urlReturn: back }
    : { do: 'pay', 'products[0][name]': t.match_name || t.title, 'products[0][price]': String(t.price || 0), 'products[0][quantity]': '1',
    _param_uid: uid, urlSuccess: back + '?paid=1', urlReturn: back };
  if (email && !email.endsWith('@telegram.invalid')) q.customer_email = email;
  for (const [k, v] of Object.entries(q)) u.searchParams.set(k, v);
  return u.toString();
}
const payLink = (t) => prodamusUrl(t, S.session, location.origin + location.pathname + '#/pay/' + t.product_id);
const termText = (t) => t.billing === 'recurring' ? `${t.months === 1 ? 'каждый месяц' : 'каждые ' + t.months + ' ' + plural(t.months, 'месяц', 'месяца', 'месяцев')} · автопродление` : t.months === 0 ? 'доступ навсегда' : `доступ на ${t.months} ${plural(t.months, 'месяц', 'месяца', 'месяцев')}`;
const myGrant = (pid) => S.grants.find((x) => x.product_id === pid);
// #/pay – витрина продуктов; #/pay/<id> – страница оплаты продукта
async function viewPay(params, pid) {
  if (!pid) {
    const list = S.products.filter((p) => p.active || myGrant(p.id));
    $app.innerHTML = shell('#/pay', `<div class="eyebrow">Продукты</div><h1 class="page">Что можно открыть</h1><p class="salute">${isAdmin() ? 'Ты администратор – всё открыто.' : 'Выбери продукт – откроются его курсы.'}</p>
      ${list.length ? `<div class="collection">${list.map((p) => { const g = myGrant(p.id); const cs = S.productCourses.filter((x) => x.product_id === p.id).map((x) => S.courses.find((c) => c.id === x.course_id)).filter(Boolean);
        return `<a class="lesson-panel" href="#/pay/${p.id}" style="margin:0;display:block">${g ? `<small class="status-ok">Открыт · осталось ${timerHtml(g.active_until)}</small>` : '<small>Продукт</small>'}<h3 style="margin:8px 0 6px;font-size:22px">${esc(p.title)}</h3>
          ${p.description ? `<p class="muted" style="font-size:14px">${esc(p.description)}</p>` : ''}${cs.length ? `<p class="muted" style="font-size:13px;margin-top:8px">Курсы: ${cs.map((c) => esc(c.title)).join(', ')}</p>` : ''}</a>`; }).join('')}</div>`
        : '<div class="empty-collection">Продукты скоро появятся.</div>'}`);
    return;
  }
  const p = S.products.find((x) => x.id === pid);
  if (!p) { $app.innerHTML = shell('#/pay', '<div class="empty-collection">Такого продукта нет или он больше не продаётся. <a href="#/pay" style="text-decoration:underline">Все продукты</a></div>'); return; }
  const { data: tariffs } = p.active ? await sb.from('tariffs').select('*').eq('product_id', pid).eq('active', true).order('sort') : { data: [] };
  const g = myGrant(pid);
  const cs = S.productCourses.filter((x) => x.product_id === pid).map((x) => S.courses.find((c) => c.id === x.course_id)).filter(Boolean);
  const st = isAdmin() ? 'Ты администратор – всё открыто.' : g ? 'Доступ открыт ' + untilText(g.active_until) + (/infinity/i.test(String(g.active_until)) ? '.' : '. Новая оплата продлит его с этой даты.') : 'Сейчас доступа нет.';
  $app.innerHTML = shell('#/pay', `<div class="eyebrow"><a href="#/pay">Продукты</a></div><h1 class="page">${esc(p.title)}</h1><p class="salute">${esc(st)}</p>${g && !isAdmin() ? `<p class="acc-left">До конца доступа: ${timerHtml(g.active_until)}</p>` : ''}
    ${p.description ? `<p style="max-width:680px;margin:0 0 18px">${esc(p.description)}</p>` : ''}
    ${cs.length ? `<p class="muted" style="margin:0 0 20px">Откроет курсы: ${cs.map((c) => `<a href="#/course/${c.id}" style="text-decoration:underline">${esc(c.title)}</a>`).join(', ')}</p>` : ''}
    ${params.get('paid') ? '<div class="lesson-panel"><h3>Спасибо за оплату!</h3><p>Доступ откроется в течение минуты, как только касса пришлёт подтверждение. Обнови страницу.</p><button class="secondary" id="prf" style="margin-top:12px">Обновить</button></div>' : ''}
    ${!p.active ? '<div class="empty-collection">Этот продукт больше не продаётся.</div>' : (tariffs || []).length ? `<div class="collection">${tariffs.map((t) => { const url = payLink(t);
      return `<div class="lesson-panel" style="margin:0"><small>${esc(termText(t))}</small><h3 style="margin:8px 0 6px;font-size:22px">${esc(t.title)}</h3>
        <p style="font-size:28px;font-weight:700;margin:6px 0 16px">${t.price ? t.price.toLocaleString('ru-RU') + ({ USD: ' $', EUR: ' €' }[t.currency] || ' ₽') + (t.billing === 'recurring' ? `<span class="muted" style="font-size:15px;font-weight:400"> / ${t.months === 1 ? 'мес' : t.months + ' мес'}</span>` : '') : ''}</p>
        ${url ? `<a class="primary" href="${esc(url)}" target="_blank" rel="noopener" style="width:100%">${t.billing === 'recurring' ? 'Оформить подписку' : 'Оплатить'}</a>` : '<span class="secondary" style="width:100%;opacity:.5">Скоро</span>'}
        ${t.billing === 'recurring' ? '<p class="hint" style="margin-top:10px">Списание автоматически по окончании периода. Отменить можно в любой момент по ссылке из письма Prodamus.</p>' : ''}
        ${t.provider === 'getcourse' ? `<p class="hint" style="margin-top:10px">${tgOnly() ? 'Сначала <a href="#/profile" style="text-decoration:underline">привяжи почту в профиле</a> – оплата найдёт тебя по ней.' : 'Оплачивай на ту же почту, что в платформе: ' + esc(S.session.user.email) + '.'}</p>` : ''}</div>`; }).join('')}</div>`
      : '<div class="empty-collection">Варианты оплаты скоро появятся. Если хочешь купить сейчас – напиши в поддержку.</div>'}`);
  document.getElementById('prf')?.addEventListener('click', () => { location.hash = '#/pay/' + pid; reload(); });
}
function notFound() { $app.innerHTML = shell('', '<div class="empty-collection">Урок не найден. <a href="#/" style="text-decoration:underline">На главную</a></div>'); }

// ── роутер ──────────────────────────────────────────────
async function route() {
  clearInterval(wmTimer);
  const [path, qs] = (location.hash.slice(1) || '/').split('?');
  const params = new URLSearchParams(qs || ''); const parts = path.split('/').filter(Boolean);
  // страница вступления открыта всем, в том числе без входа
  if (parts[0] === 'join' && parts[1]) { window.scrollTo(0, 0); const m = await import('./join.js'); return m.viewJoin($app, parts[1], params); }
  document.title = CONFIG.name;
  if (!S.session) return viewAuth();
  if (!S.loaded) return;
  window.scrollTo(0, 0);
  try {
    if (!parts.length) return viewHome();
    if (parts[0] === 'courses') return viewCourses();
    if (parts[0] === 'course') return viewCourse(parts[1]);
    if (parts[0] === 'lesson') return await viewLesson(parts[1], params);
    if (parts[0] === 'saved') return viewSaved();
    if (parts[0] === 'profile') return viewProfile();
    if (parts[0] === 'billing') { const m = await import('./cabinet.js'); return m.viewBilling({ $app, shell }); }
    if (parts[0] === 'partner') { const m = await import('./cabinet.js'); return m.viewPartner({ $app, shell }); }
    if (parts[0] === 'pay') return await viewPay(params, parts[1]);
    if (parts[0] === 'admin' && isAdmin()) { const m = await import('./admin.js'); return m.viewAdmin({ $app, shell, parts, params }); }
    notFound();
  } catch (e) { console.error(e); $app.innerHTML = shell('', `<div class="empty-collection">Ошибка загрузки. <button class="btn sm" onclick="location.reload()">Повторить</button></div>`); }
}
window.addEventListener('hashchange', route);

let recovering = false;
async function boot() {
  const { data } = await sb.auth.getSession();
  S.session = data.session;
  if (recovering) return viewAuth('newpass');
  if (!S.session) return route();
  try { await loadAll(); } catch (e) { console.error(e); $app.innerHTML = '<div class="boot">Нет связи с сервером. <button class="btn sm" onclick="location.reload()">Повторить</button></div>'; return; }
  route();
}
sb.auth.onAuthStateChange((ev, session) => {
  if (ev === 'PASSWORD_RECOVERY') { recovering = true; S.session = session; viewAuth('newpass'); return; }
  if (ev === 'SIGNED_IN' && !S.session) { S.session = session; boot(); }
  if (ev === 'SIGNED_OUT') { S.session = null; S.loaded = false; route(); }
  if (ev === 'TOKEN_REFRESHED') S.session = session;
  if (ev === 'USER_UPDATED' && session) { S.session = session; if (S.loaded) route(); }
});
boot();
