import { createClient } from './vendor/supabase-js-2.49.4.js'; // своя копия: без зависимости от чужого CDN
import { CONFIG } from './config.js?v=1798125716';

export const sb = createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey);
const $app = document.getElementById('app');
document.title = CONFIG.name;

// ── утилиты ─────────────────────────────────────────────
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmtT = (sec) => { sec = Math.max(0, sec | 0); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0'); };
export const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c; };
export function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), 2400); }
const fmtDate = (d) => new Date(d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

const MODE_BTN = '<div class="mode-seg" role="radiogroup" aria-label="Оформление"><button type="button" role="radio" data-mode-set="light">Светлая</button><button type="button" role="radio" data-mode-set="dark">Тёмная</button><button type="button" role="radio" data-mode-set="system">Как в системе</button></div>';
const I = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/></svg>',
  mark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
  markOn: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 9 4.6V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  lock: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2.5 10.5 13.5"/><path d="M21.5 2.5 14.5 21.5l-4-8-8-4 19-7z"/></svg>',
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
  S.expired = !S.grants.length && (g.data || []).length > 0;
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
  S.expired = !S.grants.length && (v.grants || []).length > 0;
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
export async function telegramFlow({ link = false, onLinked, st = null } = {}) {
  const w = st ? null : window.open('', '_blank');
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal" style="max-width:420px;text-align:center"><h2>${link ? 'Привязка Telegram' : 'Вход через Telegram'}</h2>
    <p class="muted" id="tgm">Готовлю ссылку…</p><div id="tga" style="margin:16px 0"></div><button class="btn ghost sm" id="tgx">Отмена</button></div>`;
  document.body.appendChild(bg);
  let stop = false; const close = () => { stop = true; bg.remove(); };
  bg.querySelector('#tgx').onclick = () => { try { w?.close(); } catch {} close(); };
  const msg = (t) => { const el = bg.querySelector('#tgm'); if (el) el.textContent = t; };
  if (!st) try { st = await callFn('tg-auth', { action: 'start', link }); if (st.error) throw new Error(st.message || 'Вход через Telegram пока недоступен'); }
  catch (e) { try { w?.close(); } catch {} msg(e.message); return; }
  if (w && !w.closed) w.location.href = st.url;
  if (st.url) msg('Открой бота и нажми «' + (link ? 'Привязать' : 'Войти') + '». Окно обновится само.');
  if (st.url) bg.querySelector('#tga').innerHTML = `<a class="btn" href="${esc(st.url)}" target="_blank" rel="noopener">Открыть @${esc(st.bot)}</a>`;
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
// ── мини-апп Telegram ───────────────────────────────────
const TGA = window.TGA || null;
// внешняя ссылка (оплата, файл): в мини-аппе открываем в браузере, на сайте – как обычно
let paying = false; // ушли из мини-аппа платить в браузер – по возвращении перечитываем доступы
export const go = (url) => { if (TGA) { if (/^#\/(join|pay)\//.test(location.hash)) paying = true; TGA.open(url); toast('Открываю в браузере'); } else location.href = url; };
const tgUser = () => { try { return JSON.parse(new URLSearchParams(TGA.init).get('user')) || {}; } catch { return {}; } };
const tgFlag = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); if (v) sessionStorage.setItem(k, '1'); else sessionStorage.removeItem(k); } catch { return null; } };
// вход по подписи Telegram: true – вошли (дальше сработает onAuthStateChange), 'new' – аккаунта ещё нет
// Первый вход на устройстве – только по кнопке с именем: иначе чужой бот мог бы открыть приложение со своими
// данными и незаметно посадить человека в свой аккаунт (и оплата ушла бы туда)
const tgKnown = () => { try { return localStorage.getItem('tgOk') === String(tgUser().id); } catch { return false; } };
async function tgEnter(create = false) {
  tgFlag('tgOut', false);
  let r; try { r = await callFn('tg-auth', { action: 'miniapp', init_data: TGA.init, create }); } catch (e) { r = { status: 'error', message: e.message }; }
  if (r.status === 'new') return 'new';
  if (r.status !== 'ok') { toast(r.message || 'Не получилось войти через Telegram'); return false; }
  const { error } = await sb.auth.verifyOtp({ token_hash: r.token_hash, type: 'magiclink' });
  if (error) { toast('Не получилось войти, попробуй ещё раз'); return false; }
  try { localStorage.setItem('tgOk', String(tgUser().id)); } catch {}
  return true;
}
function viewTgWelcome() {
  const u = tgUser(), name = u.first_name || '', nick = u.username ? '@' + u.username : [u.first_name, u.last_name].filter(Boolean).join(' ');
  $app.innerHTML = `<div class="auth"><header><a class="side-brand" href="#/"><i></i>${esc(CONFIG.name)}</a><span></span></header>
    <main><div class="auth-card"><div class="eyebrow">Вход через Telegram</div><h1>Привет${name ? ', ' + esc(name) : ''}!</h1>
      <p class="auth-intro">Бесплатная библиотека, уроки и твой прогресс – прямо в Telegram. Пароль не нужен.</p>
      <button class="auth-go" id="tgnew" type="button">Войти как ${esc(nick || 'я')} →</button>
      <div class="or">уже учишься у нас?</div>
      <button class="auth-tg" id="tgold" type="button">Войти по почте и паролю</button>
      <p class="auth-note">Если ты уже покупал доступ на сайте – входи по почте, чтобы не потерять его. Входя, ты соглашаешься с правилами платформы и политикой конфиденциальности.</p></div></main></div>`;
  document.getElementById('tgnew').onclick = async (e) => { e.target.disabled = true; const r = await tgEnter(true); if (r !== true) e.target.disabled = false; };
  document.getElementById('tgold').onclick = () => { tgFlag('tgLink', true); viewAuth('in'); };
}
const tgAuthBtn = async () => { if (!TGA) return telegramFlow(); if (!tgKnown()) return viewTgWelcome(); if (await tgEnter() === 'new') viewTgWelcome(); };
// привязка Telegram к аккаунту по почте: код приходит от бота в этот же Telegram
async function tgLink(onLinked) {
  let r; try { r = await callFn('tg-auth', { action: 'miniapp_link', init_data: TGA.init }); } catch (e) { r = { status: 'error', message: e.message }; }
  if (r.status !== 'code') return toast(r.message || 'Не получилось привязать Telegram');
  telegramFlow({ link: true, onLinked, st: r });
}
// после входа: сверяем, чей это Telegram, и предлагаем привязку
async function tgAfterLogin() {
  const mine = S.profile?.telegram_id, id = tgUser().id;
  const link = tgFlag('tgLink'); tgFlag('tgLink', false);
  if (!mine) { if (link) tgLink(() => reload()); return; }
  if (id && Number(mine) !== Number(id) && !tgFlag('tgKeep')) {
    const u = tgUser();
    if (confirm(`Сейчас открыт аккаунт ${who()}, а Telegram – ${u.username ? '@' + u.username : u.first_name || 'другой'}. Перейти в аккаунт этого Telegram?`)) {
      await sb.auth.signOut({ scope: 'local' }); tgFlag('tgOut', false);
      if (await tgEnter() === 'new') viewTgWelcome();
    } else tgFlag('tgKeep', true);
  }
}
if (TGA) {
  // цвет шапки Telegram = фон приложения
  window.tgPaint = () => setTimeout(() => {
    const m = getComputedStyle(document.body).backgroundColor.match(/\d+/g); if (!m) return;
    const c = '#' + m.slice(0, 3).map((x) => (+x).toString(16).padStart(2, '0')).join('');
    TGA.post('web_app_set_header_color', { color: c }); TGA.post('web_app_set_background_color', { color: c }); TGA.post('web_app_set_bottom_bar_color', { color: c });
  }, 60);
  if (window.TG_FRAME) TGA.post('iframe_ready', { reload_supported: true });
  TGA.on('reload_iframe', () => { TGA.post('iframe_will_reload'); location.reload(); });
  // вернулись после оплаты: доступ приходит с вебхуком, поэтому проверяем несколько раз
  const paidBack = () => { if (!paying || document.hidden || !S.session) return; paying = false; [500, 6000, 20000].forEach((t) => setTimeout(() => { if (/^#\/(join|pay)\//.test(location.hash) && !document.querySelector('.modal-bg')) reload(); }, t)); };
  document.addEventListener('visibilitychange', paidBack); window.addEventListener('focus', paidBack);
  TGA.post('web_app_ready'); TGA.post('web_app_expand'); TGA.post('web_app_setup_swipe_behavior', { allow_vertical_swipe: false });
  window.addEventListener('load', window.tgPaint); window.tgPaint();
  // кнопка «Назад» в шапке Telegram
  let depth = 0;
  const back = () => TGA.post('web_app_setup_back_button', { is_visible: !/^(#\/?)?$/.test(location.hash) });
  window.addEventListener('hashchange', () => { depth++; back(); }); back();
  TGA.on('back_button_pressed', () => { const m = document.querySelector('.modal-bg'); if (m) return m.remove(); if (depth > 0) { depth -= 2; history.back(); } else location.hash = '#/'; });
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented) return;
    const u = a.href; if (/^https?:/i.test(u) && new URL(u).origin === location.origin) { if (a.target === '_blank') { e.preventDefault(); location.hash = new URL(u).hash || '#/'; } return; }
    if (!/^https:/i.test(u)) return;
    e.preventDefault(); TGA.open(u);
  });
}
const lessonsOf = (cid) => S.lessons.filter((l) => l.course_id === cid).sort((a, b) => a.sort - b.sort);
const isDone = (lid) => !!S.progress.get(lid)?.completed;
// ничего не куплено (или доступ закончился): на «Главной» и в «Моих чатах» – заглушки вместо курсов
const noProducts = () => !isAdmin() && !S.access;
const canOpen = (l) => isAdmin() || l.is_free || hasCourse(l.course_id);
const courseProgress = (cid) => { const ls = lessonsOf(cid); const d = ls.filter((l) => isDone(l.id)).length; return { done: d, total: ls.length, pct: ls.length ? Math.round(d / ls.length * 100) : 0 }; };

// ── каркас (плавающая боковая панель, на телефоне – нижняя) ──
const initials = () => (S.profile?.name || '?').trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
export const httpsUrl = (u) => /^https:\/\/[^\s"'<>]+$/i.test(String(u || '')) ? String(u) : '';
// круглое фото: загруженное (только https) или инициалы
const photo = () => { const u = httpsUrl(S.profile?.avatar_url); return `<span class="side-photo">${u ? `<img src="${esc(u)}" alt="">` : esc(initials())}</span>`; };
function shell(active, inner) {
  const nav = [['#/', 'home', 'Главная страница', 'Главная'], ['#/library', 'book', 'Библиотека'], ['#/chats', 'send', 'Мои чаты и каналы', 'Мои чаты'], ['#/saved', 'mark', 'Сохранённые'], ['#/partner', 'gift', 'Реферальная программа']];
  if (isAdmin()) nav.push(['#/admin', 'gear', 'Админка']);
  const all = S.courses.flatMap((c) => lessonsOf(c.id)); const done = all.filter((l) => isDone(l.id)).length;
  const pct = all.length ? Math.round(done / all.length * 100) : 0;
  const st = isAdmin() ? 'Администратор' : S.access ? 'Продуктов: ' + S.grants.length : 'Без доступа';
  return `<aside class="side">
      <a class="side-brand" href="#/"><i></i>${esc(CONFIG.name)}</a>
      <nav>${nav.map(([h, i, t, sh]) => `<a href="${h}" class="${active === h ? 'chosen' : ''}${h === '#/partner' ? ' nav-ref' : h === '#/saved' ? ' nav-desk' : ''}">${I[i]}<span>${sh ? `<em class="nl-full">${t}</em><em class="nl-short">${sh}</em>` : t}</span></a>`).join('')}
        <a href="#/profile" class="side-mobile-user ${active === '#/profile' ? 'chosen' : ''}">${photo()}</a></nav>
      <button class="announce" data-act="announce">${I.tg}<span>Эфиры / Анонсы</span></button>
      ${MODE_BTN}
      <div class="side-bottom">
        ${noProducts() ? '' : `<div class="side-meter"><div><span>Усвоено материала</span><b>${pct}%</b></div><span class="track"><i style="width:${pct}%"></i></span></div>`}
        <a class="side-user" href="#/profile">${photo()}<span><b>${esc(S.profile?.name || '')}</b><small>${esc(st)}</small></span></a>
      </div>
    </aside>
    <main class="work">${S.viewAs ? `<div class="viewas"><span>👁 Глазами ученика: <b>${esc(S.viewAs.label)}</b> · кнопки, которые что-то меняют, не работают</span><button class="secondary" data-act="stopview">Выйти из просмотра</button></div>` : ''}${inner}</main>`;
}
document.addEventListener('click', async (e) => {
  if (e.target.closest('[data-act="stopview"]')) return stopViewAs();
  if (e.target.closest('[data-act="reload"]')) return location.reload();
  if (e.target.closest('[data-act="logout"]')) { if (TGA) tgFlag('tgOut', true); await sb.auth.signOut(); location.hash = '#/'; }
  { const ms = e.target.closest('[data-mode-set]'); if (ms) return window.setMode && window.setMode(ms.dataset.modeSet); }
  if (e.target.closest('[data-act="announce"]')) { if (CONFIG.supportTelegram) window.open(CONFIG.supportTelegram, '_blank', 'noopener'); else toast('Анонсов пока нет. Здесь будут ссылки на ближайшие эфиры в Telegram.'); }
});

// обложка-градиент с названием
const TINTS = ['', 'tint-silver', 'tint-amber', 'tint-sand'];
export const cover = (title, k = 0, tint = 0) => `<div class="cover v${k % 4} ${TINTS[tint % 4]}"><div class="cover-inner"><span>${esc(title)}</span></div></div>`;
const courseIdx = (cid) => Math.max(0, S.courses.findIndex((c) => c.id === cid));
const lessonCover = (l) => cover(l.title, (l.sort || 0), courseIdx(l.course_id));
const collage = (c) => { const ls = lessonsOf(c.id).slice(0, 4); const ci = courseIdx(c.id);
  return ls.length >= 4 ? `<div class="collage">${ls.map((l, k) => cover(l.title, k, ci)).join('')}</div>` : `<div class="collage one">${cover(c.title, ci, ci)}</div>`; };
const mins = (m) => m ? (m >= 60 ? `${Math.floor(m / 60)} ч ${m % 60} мин` : `${m} мин`) : '';

// ── вход ────────────────────────────────────────────────
export const openAuth = () => TGA ? tgAuthBtn() : viewAuth('up');
function viewAuth(mode = 'in', msg = '') {
  const titles = { in: ['Вход', 'С возвращением', 'Войди, чтобы продолжить обучение с того места, где остановился.'],
    up: ['Регистрация', 'Создай аккаунт', 'Уроки и прогресс – в одном месте.'],
    reset: ['Восстановление', 'Забыли пароль?', 'Пришлём ссылку для смены пароля на почту.'],
    newpass: ['Новый пароль', 'Придумай пароль', 'От 6 символов.'] }[mode];
  const mail = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
  const key = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  const usr = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
  const eye = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path class="eye-off" d="M4 4l16 16"/></svg>';
  $app.innerHTML = `<div class="auth">
    <header><a class="side-brand" href="#/"><i></i>${esc(CONFIG.name)}</a>${CONFIG.supportTelegram ? `<a class="auth-help" href="${esc(CONFIG.supportTelegram)}" target="_blank" rel="noopener">${I.tg}Служба заботы</a>` : mode === 'in' || mode === 'up' ? `<button type="button" id="tgtop">${I.tg}Войти через Telegram</button>` : '<span></span>'}</header>
    <main><form class="auth-card" id="af" novalidate>
      <div class="eyebrow">${titles[0]}</div>
      <h1>${titles[1]}</h1><p class="auth-intro">${titles[2]}</p>
      ${mode === 'up' ? `<div class="auth-field"><label>Имя</label><div>${usr}<input name="name" autocomplete="given-name" placeholder="Как к тебе обращаться"></div></div>` : ''}
      ${mode !== 'newpass' ? `<div class="auth-field"><label>Электронная почта</label><div>${mail}<input type="email" name="email" autocomplete="email" placeholder="you@mail.ru"></div></div>` : ''}
      ${mode !== 'reset' ? `<div class="auth-field"><label>Пароль</label><div>${key}<input type="password" name="password" autocomplete="${mode === 'in' ? 'current-password' : 'new-password'}" placeholder="${mode === 'in' ? 'Твой пароль' : 'От 6 символов'}"><button type="button" class="auth-eye" aria-label="Показать пароль" aria-pressed="false">${eye}</button></div></div>` : ''}
      ${mode === 'in' ? '<div class="forgot"><button type="button" data-m="reset">Забыли пароль?</button></div>' : ''}
      <div class="auth-error" id="aerr">${esc(msg)}</div>
      <button class="auth-go" type="submit">${mode === 'in' ? 'Войти' : mode === 'up' ? 'Создать аккаунт' : mode === 'reset' ? 'Прислать ссылку' : 'Сохранить пароль'} →</button>
      ${mode === 'in' || mode === 'up' ? `<div class="or">или</div><button type="button" class="auth-tg" id="tgin">${I.tg}Войти через Telegram</button>` : ''}
      <div class="auth-swap">${mode === 'in' ? 'Нет аккаунта? <button type="button" data-m="up">Зарегистрироваться</button>' : mode === 'up' ? 'Уже есть аккаунт? <button type="button" data-m="in">Войти</button>' : mode === 'reset' ? '<button type="button" data-m="in">← Ко входу</button>' : ''}</div>
      <p class="auth-note">Входя, ты соглашаешься с правилами платформы и политикой конфиденциальности.</p>
    </form></main></div>`;
  $app.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => viewAuth(b.dataset.m));
  ['tgin', 'tgtop'].forEach((id) => document.getElementById(id)?.addEventListener('click', tgAuthBtn));
  const f = document.getElementById('af'), er = document.getElementById('aerr');
  f.querySelector('.auth-eye')?.addEventListener('click', (e) => { const b = e.currentTarget, show = f.password.type === 'password'; f.password.type = show ? 'text' : 'password'; b.classList.toggle('on', show); b.setAttribute('aria-pressed', show); b.setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль'); });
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
        if (error) throw error; await sb.auth.signOut({ scope: 'others' }).catch(() => {}); recovering = false; toast('Пароль изменён'); location.hash = '#/'; boot(); return;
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
    <a href="#/" class="${tab === 'playlists' ? 'live' : ''}">${I.grid}Мои продукты</a>
    <a href="#/courses" class="${tab === 'lessons' ? 'live' : ''}">${I.play}Уроки</a>
    <div class="finder">${I.search}<input id="q" placeholder="Спроси что угодно – найду урок и нужный момент" autocomplete="off"><label>✦ <span>Умный поиск</span></label><div class="matches" id="res" hidden></div></div>
  </div>`;
}
// заглушка для тех, у кого нет продуктов
function emptyPage(active, icon, title, text) {
  const go = S.expired ? '<a class="primary" href="#/pay">Продлить доступ</a><a class="secondary" href="#/library">Открыть библиотеку</a>' : '<a class="primary" href="#/library">Открыть библиотеку</a>';
  $app.innerHTML = shell(active, `<h1 class="page">${active === '#/' ? 'Главная' : 'Мои чаты и каналы'}</h1>
    <section class="pf-card chats-soon no-prod"><i class="chats-ico">${icon}</i><h3 class="pf-h">${title}</h3><p class="muted">${text}</p><div class="no-prod-go">${go}</div></section>`);
}
function viewHomeEmpty() {
  if (S.expired) return emptyPage('#/', I.play, 'Доступ к курсам закончился', 'Продли доступ – курсы и твой прогресс снова появятся здесь.');
  emptyPage('#/', I.play, 'У тебя пока нет курсов', 'Здесь появятся курсы, когда ты их приобретёшь. Бесплатные материалы ищи в библиотеке.');
}
function viewHome() {
  if (noProducts()) return viewHomeEmpty();
  const name = S.profile?.name || 'друг';
  const next = nextLesson(); const nc = next && S.courses.find((c) => c.id === next.course_id); const cp = nc && courseProgress(nc.id);
  const started = S.progress.size > 0;
  const fresh = [...S.lessons].filter((l) => l.published).sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 10);
  $app.innerHTML = shell('#/', `
    ${next ? `<section class="fresh now-sec"><h2>Смотреть сейчас</h2></section>` : ''}
    <section class="welcome-card">
      ${next ? `<a class="resume" href="#/lesson/${next.id}">
        <div class="thumb">${lessonCover(next)}${next.duration_min ? `<span class="time">${next.duration_min}:00</span>` : ''}<span class="track"><i style="width:${isDone(next.id) ? 100 : 0}%"></i></span></div>
        <div class="resume-txt"><small>${esc(nc.title)} · Урок ${lessonsOf(nc.id).indexOf(next) + 1}</small><h2>${esc(next.title)}</h2>
          <div><span class="track"><i style="width:${cp.pct}%"></i></span><small>${cp.done} из ${cp.total} · ${cp.pct}%</small></div></div></a>
        <div class="resume-btns"><a class="primary" href="#/lesson/${next.id}">${I.playFill}${started ? 'Продолжить' : 'Начать обучение'}</a><a class="secondary" href="#/course/${nc.id}">Открыть плейлист</a></div>`
      : '<p class="salute">Все уроки пройдены 🔥 Новые появятся здесь.</p>'}
    </section>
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
  if (noProducts()) return viewHomeEmpty();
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
  $app.innerHTML = shell('#/', `<div class="crumbs"><a href="#/">Главная</a><span>/</span>${esc(c.title)}</div>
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
let wmTimer = null, playTimer = null;
// ── защита контента ─────────────────────────────────────
// id устройства (браузера): по нему одно воспроизведение на аккаунт и журнал устройств для админа
function deviceId() {
  let d = ''; try { d = localStorage.getItem('lusher-dev') || ''; } catch {}
  if (!/^[\w-]{8,64}$/.test(d)) { d = crypto.getRandomValues(new Uint32Array(4)).join('-').slice(0, 40); try { localStorage.setItem('lusher-dev', d); } catch {} }
  return d;
}
// видео одновременно идёт только на одном устройстве: аккаунт не раздать друзьям
async function guardPlayback(l, content) {
  clearInterval(playTimer);
  if (S.viewAs || !content?.video_ref) return;
  const dev = deviceId();
  const { error } = await sb.rpc('claim_playback', { p_device: dev, p_lesson: l.id, p_ua: navigator.userAgent.slice(0, 300) });
  if (error) return;
  playTimer = setInterval(async () => {
    const pl = document.getElementById('player'); if (!pl) return clearInterval(playTimer);
    const { data: mine, error: e } = await sb.rpc('check_playback', { p_device: dev });
    if (e || mine !== false) return;
    clearInterval(playTimer); clearInterval(wmTimer);
    pl.innerHTML = `<div class="empty">${lessonCover(l)}</div><div class="locked-screen"><span class="lock" style="position:static">${I.lock}</span><h2>Урок открыт на другом устройстве</h2><p>Смотреть уроки можно на одном устройстве одновременно. Если это не ты – смени пароль в профиле.</p><button class="primary" id="play-here">Смотреть здесь</button></div>`;
    document.getElementById('play-here').onclick = () => { pl.innerHTML = playerHtml(l, content, 0, true); startWatermark(); guardPlayback(l, content); };
  }, 20000);
}
// запрет копирования, сохранения и печати материалов урока
document.addEventListener('contextmenu', (e) => { if (e.target.closest?.('.lesson-page') && !e.target.closest('input,textarea')) e.preventDefault(); });
['copy', 'cut', 'dragstart'].forEach((t) => document.addEventListener(t, (e) => { if (e.target.closest?.('.lesson-page') && !e.target.closest?.('input,textarea')) e.preventDefault(); }));
document.addEventListener('keydown', (e) => {
  if (!document.querySelector('.lesson-page')) return;
  const k = (e.key || '').toLowerCase();
  if ((e.ctrlKey || e.metaKey) && (k === 's' || k === 'p' || k === 'u')) { e.preventDefault(); toast('Материалы урока нельзя сохранить или распечатать'); }
});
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
    <header><a class="lp-back" href="#/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg><span>Вернуться на главную страницу</span></a><span>Урок ${idx + 1} из ${ls.length}</span></header>
    <div class="lesson-main">
      <div class="player" id="player">${playerHtml(l, content, t)}</div>
      <div class="lesson-arrows">${prev ? `<a href="#/lesson/${prev.id}">← Предыдущий</a>` : '<span>← Предыдущий</span>'}${next ? `<a href="#/lesson/${next.id}">Следующий →</a>` : '<span>Следующий →</span>'}</div>
      <div class="lesson-title"><div><small>Урок ${idx + 1}${l.duration_min ? ' · ' + l.duration_min + ' мин' : ''}</small><h1>${esc(l.title)}</h1></div>
        <button id="bm" class="${bm ? 'on' : ''}">${bm ? I.markOn : I.mark}<span>${bm ? 'Сохранено' : 'Сохранить'}</span></button></div>
      ${content ? `<div class="lesson-actions">${isDone(id) ? '<span class="done-chip">✓ Урок пройден</span>' : '<button class="secondary" id="done">Отметить пройденным</button>'}</div>` : ''}
      <div id="quiz"></div>
      <div class="lesson-panel files files-main"><h4>${I.file}Материалы урока<span>${mats.length}</span></h4><p>${mats.length ? 'Файлы, шаблоны и ссылки к этому уроку.' : 'К этому уроку пока нет файлов.'}</p><div class="files-grid">${mats.map((m, i) => m.path
        ? `<a href="#" data-dl="${i}"><b>${esc(fileExt(m.name))}</b><strong>${esc(m.title)}</strong><span>${fileSize(m.size)} · Скачать</span></a>`
        : httpsUrl(m.url)
        ? `<a href="${esc(m.url)}" target="_blank" rel="noopener"><b>LINK</b><strong>${esc(m.title)}</strong><span>Открыть</span></a>`
        : `<div class="f"><b>FILE</b><strong>${esc(m.title)}</strong><span>скоро</span></div>`).join('')}</div></div>
      <div class="lesson-panel desc"><h3>Описание</h3><p>${esc(l.description || 'Описание урока появится позже.')}</p></div>
      ${content?.body ? `<div class="lesson-panel"><h3>Конспект</h3><p>${esc(content.body)}</p></div>` : ''}
      ${content ? feedbackHtml() : ''}
    </div>
    <div class="lesson-right">
      ${(l.chapters || []).length ? `<div class="lesson-panel"><h4>${I.clock}Таймкоды<span>${l.chapters.length}</span></h4><div class="chapters">${l.chapters.map((ch) => `<button data-t="${ch.t}"><span class="t">${fmtT(ch.t)}</span><span>${esc(ch.title)}</span></button>`).join('')}</div></div>` : ''}
      <div class="lesson-panel queue"><h4>${I.play}Уроки плейлиста<span>${ls.length}</span></h4>${ls.map((x, i) => `<a href="#/lesson/${x.id}" class="${x.id === id ? 'here' : ''} ${isDone(x.id) ? 'done' : ''}"><i>${isDone(x.id) ? '✓' : i + 1}</i><span><strong>${esc(x.title)}</strong><small>${x.id === id ? 'сейчас' : mins(x.duration_min)}</small></span></a>`).join('')}</div>
    </div></div>`);

  startWatermark();
  if (canOpen(l)) guardPlayback(l, content);
  document.querySelectorAll('[data-t]').forEach((b) => b.onclick = () => { document.getElementById('player').innerHTML = playerHtml(l, content, +b.dataset.t, true); startWatermark(); guardPlayback(l, content); document.getElementById('player').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  document.getElementById('bm').onclick = () => toggleBookmark(id);
  if (content) bindFeedback(id);
  // файлы урока: ссылка на скачивание живёт минуту и выдаётся только тем, кому открыт урок
  document.querySelectorAll('[data-dl]').forEach((a) => a.onclick = async (e) => {
    e.preventDefault();
    const f = mats[+a.dataset.dl];
    const { data, error } = await sb.storage.from('lesson-files').createSignedUrl(f.path, 60, { download: f.name || true });
    if (error || !data?.signedUrl) return toast('Файл недоступен. Обнови страницу или напиши в поддержку.');
    go(data.signedUrl);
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

// ── обратная связь по уроку (таблица lesson_feedback, 015) ──
const FB_LABELS = ['Не понравился', 'Так себе', 'Нормально', 'Хорошо', 'Отлично'];
function feedbackHtml() {
  return `<div class="lesson-panel feedback" id="fb"><h3>Обратная связь по уроку</h3>
    <p class="fb-hint">Оцени урок и напиши, что было полезно, что непонятно или чего не хватило. Ответ видит только команда.</p>
    <div class="fb-stars" role="radiogroup" aria-label="Оценка урока">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-fbr="${n}" role="radio" aria-checked="false" title="${FB_LABELS[n - 1]}">★</button>`).join('')}<span class="fb-lbl"></span></div>
    <textarea class="input fb-text" id="fb-text" maxlength="2000" placeholder="Твой отзыв или вопрос по уроку"></textarea>
    <div class="fb-row"><button class="primary" type="button" id="fb-send">Отправить</button><span class="fb-count">0 / 2000</span></div></div>`;
}
function bindFeedback(lessonId) {
  const box = document.getElementById('fb'); if (!box) return;
  let rating = 0;
  const paint = (n) => {
    box.querySelectorAll('[data-fbr]').forEach((b) => { const on = +b.dataset.fbr <= n; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(+b.dataset.fbr === rating)); });
    box.querySelector('.fb-lbl').textContent = n ? FB_LABELS[n - 1] : '';
  };
  box.querySelectorAll('[data-fbr]').forEach((b) => {
    b.onclick = () => { rating = rating === +b.dataset.fbr ? 0 : +b.dataset.fbr; paint(rating); };
    b.onmouseenter = () => paint(+b.dataset.fbr); b.onmouseleave = () => paint(rating);
  });
  const ta = box.querySelector('#fb-text'), cnt = box.querySelector('.fb-count');
  ta.oninput = () => { cnt.textContent = ta.value.length + ' / 2000'; };
  box.querySelector('#fb-send').onclick = async (e) => {
    if (S.viewAs) return toast('Режим просмотра – отзыв не отправляется');
    const text = ta.value.trim();
    if (!rating && text.length < 2) return toast('Поставь оценку или напиши пару слов');
    e.target.disabled = true;
    const { error } = await sb.from('lesson_feedback').insert({ lesson_id: lessonId, rating: rating || null, text: text.slice(0, 2000) });
    e.target.disabled = false;
    if (error) return toast(/row-level security/i.test(error.message) ? 'Не получилось отправить: возможно, слишком много отзывов подряд – попробуй через час' : 'Не отправилось: ' + error.message);
    box.innerHTML = `<h3>Обратная связь по уроку</h3><p class="fb-done">✓ Спасибо! Отзыв получен – команда его прочитает.</p><button class="secondary" type="button" id="fb-more">Написать ещё</button>`;
    box.querySelector('#fb-more').onclick = () => { box.outerHTML = feedbackHtml(); bindFeedback(lessonId); };
  };
}

const fileSize = (b) => !b ? '' : b >= 1048576 ? (b / 1048576).toFixed(1) + ' МБ' : Math.max(1, Math.round(b / 1024)) + ' КБ';
function videoSrc(kind, ref, t, auto) {
  if (!ref) return null;
  // Kinescope рисует знак внутри плеера: виден и в полноэкранном режиме, и на записи экрана
  // (в шаблоне плеера Kinescope должно быть включено «Enable watermark»)
  if (kind === 'kinescope') { const vid = ref.trim().replace(/^(https?:\/\/)?kinescope\.io\/(embed\/)?/, '').split(/[?#/]/)[0]; return `https://kinescope.io/embed/${encodeURIComponent(vid)}?t=${t}&watermark=${encodeURIComponent(wmLabel())}${auto ? '&autoplay=1' : ''}`; }
  if (kind === 'youtube') { const m = ref.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/); const vid = m ? m[1] : ref; return `https://www.youtube-nocookie.com/embed/${vid}?start=${t}&rel=0${auto ? '&autoplay=1' : ''}`; }
  if (kind === 'vk' || kind === 'url') return httpsUrl(ref.trim()) || null; // только https – javascript: в iframe = XSS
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
  const day = new Date().toLocaleDateString('ru-RU');
  el.innerHTML = `<div class="wm-grid">${Array.from({ length: 24 }, () => `<i>${esc(label)}</i>`).join('')}</div><span>${esc(label)}</span><span>${esc(label)} · ${day}</span><span>${esc(label)}</span>`;
  const move = () => el.querySelectorAll(':scope > span').forEach((s) => { s.style.top = (4 + Math.random() * 86) + '%'; s.style.left = (2 + Math.random() * 62) + '%'; });
  move(); wmTimer = setInterval(move, 4000);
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
// «Мои чаты и каналы» – пока заглушка. Дальше: чаты по продуктам, к которым есть доступ, с учётом потока
function viewChats() {
  if (noProducts()) return S.expired
    ? emptyPage('#/chats', I.send, 'Чаты сейчас закрыты', 'Доступ к продукту закончился. Продли его – и чаты снова появятся здесь.')
    : emptyPage('#/chats', I.send, 'Чатов пока нет', 'Закрытые чаты и каналы открываются вместе с платными продуктами, а у тебя их пока нет.');
  const items = isAdmin() ? S.products || [] : S.grants.map((g) => (S.products || []).find((p) => p.id === g.product_id)).filter(Boolean);
  $app.innerHTML = shell('#/chats', `<div class="eyebrow">Сообщество</div><h1 class="page">Мои чаты и каналы</h1>
    <section class="pf-card chats-soon"><i class="chats-ico">${I.send}</i>
      <h3 class="pf-h">Скоро здесь появятся твои чаты</h3>
      <p class="muted">Закрытые Telegram-чаты и каналы твоих продуктов и потоков. Ссылки откроются автоматически, как только у тебя есть доступ.</p>
      ${items.length ? `<div class="chats-list">${items.map((p) => `<div class="chats-row"><span class="chats-av">${I.send}</span><span class="chats-t"><b>${esc(p.title)}</b><small>Чат потока – скоро</small></span><span class="chats-lock">🔒</span></div>`).join('')}</div>` : ''}
    </section>`);
}
function viewSaved() {
  const ls = S.lessons.filter((l) => S.bookmarks.has(l.id));
  $app.innerHTML = shell('#/saved', `<div class="eyebrow">Закладки</div><h1 class="page">Сохранённые</h1><p class="salute">Уроки, к которым хочешь вернуться.</p>
    ${ls.length ? `<div class="collection">${ls.map(newCard).join('')}</div>` : '<div class="empty-collection">Пока нет сохранённых уроков. Нажми на закладку в уроке, чтобы сохранить.</div>'}`);
}
// ── профиль ────────────────────────────────
const AVA_MAX = 2 * 1024 * 1024, AVA_TYPES = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };
const dmy = (v) => new Date(v).toLocaleDateString('ru-RU');
const rubs = (n) => (Number(n) || 0).toLocaleString('ru-RU', { maximumFractionDigits: 2 }) + ' ₽';
const igNick = (v) => String(v || '').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/[/?#].*$/, '');
const tgNick = (v) => String(v || '').trim().replace(/^https?:\/\/t\.me\//i, '').replace(/^@/, '').replace(/[/?#].*$/, '');
const roView = (what = 'сохранение') => { if (!S.viewAs) return false; toast('Режим просмотра – ' + what + ' выключено'); return true; };
// самая поздняя дата активного доступа: зелёная пилюля «Подписка активна» или серая «Подписки нет»
function subPill() {
  const gs = S.grants.filter((g) => liveUntil(g.active_until));
  if (!gs.length) return isAdmin() ? '<span class="pill on">● Администратор – всё открыто</span>' : '<a class="pill off" href="#/pay">Подписки нет · оформить ›</a>';
  if (gs.some((g) => /infinity/i.test(String(g.active_until)))) return '<a class="pill on" href="#/billing">● Подписка активна</a><span class="pill-date">навсегда</span>';
  const last = gs.reduce((a, g) => new Date(g.active_until) > new Date(a) ? g.active_until : a, gs[0].active_until);
  return `<a class="pill on" href="#/billing">● Подписка активна</a><span class="pill-date">до ${dmy(last)}</span>`;
}
const PROFILE_MENU = () => {
  const u = S.session.user;
  const m = [['#/profile/edit', 'Редактировать профиль'], ['#/profile/email', tgOnly() ? 'Привязать e-mail' : u.app_metadata?.email_unverified === true ? 'Подтвердить или изменить e-mail' : 'Изменить e-mail'],
    ['#/profile/password', 'Изменить пароль'], ['#/profile/rules', 'Правила сообщества'], ['#/profile/support', 'Служба заботы'], ['#/profile/faq', 'Вопрос-ответ'],
    ['#/profile/report', 'Сообщить о нарушении'], ['#/profile/legal', 'Оферта и политики'], ['#/billing', 'Управление подпиской'], ['#/saved', 'Сохранённые', 'pf-mob'], ['#/partner', 'Реферальная программа']];
  if (isAdmin()) m.push(['#/admin', 'Админка']);
  return m;
};
const PROFILE_SUBS = { edit: () => viewProfileEdit(), email: () => viewProfileEmail(), password: () => viewProfilePassword(), report: () => viewProfileReport(),
  rules: () => viewProfileText('rules'), faq: () => viewProfileText('faq'), legal: () => viewProfileText('legal'), support: () => viewProfileText('support') };
const avaFile = '<input type="file" id="pf-file" accept="image/png,image/jpeg,image/webp" hidden>';
const avaBtn = () => `<button class="pf-ava" id="pf-ava" type="button" aria-label="Загрузить фото">${photo()}<span class="pf-ava-edit">Фото</span></button>`;

// таймеры доступа (клуб и др.): показываются в профиле
const accStrip = () => !isAdmin() && S.grants.length ? `<section class="acc-strip">${S.grants.map((g) => { const p = S.products.find((x) => x.id === g.product_id); if (!p) return ''; const inf = /infinity/i.test(String(g.active_until));
  return `<a href="#/billing" class="pf-card acc-card"><div><h3 class="pf-h">${esc(p.title)}</h3><p class="muted">${inf ? 'Доступ навсегда' : 'Доступ активен · управление подпиской'}</p></div>
    <div class="acc-ctl"><i class="acc-ico">${I.clock}</i>${inf ? '<span class="acc-left"><b>∞</b></span>' : `<span class="acc-left"><small>осталось</small>${timerHtml(g.active_until)}</span>`}<i class="acc-go">›</i></div></a>`; }).join('')}</section>` : '';
async function viewProfile(sub) {
  if (sub) return Object.hasOwn(PROFILE_SUBS, sub) ? await PROFILE_SUBS[sub]() : (location.hash = '#/profile');
  const p = S.profile || {}, ig = igNick(p.instagram);
  $app.innerHTML = shell('#/profile', `<section class="pf-card pf-top">
      ${avaBtn()}${avaFile}
      <div class="pf-main"><h1>${esc(p.name || who())}</h1>
        ${p.city || p.profession ? `<div class="pf-chips">${p.city ? `<span class="pf-chip">📍 ${esc(p.city)}</span>` : ''}${p.profession ? `<span class="pf-chip">💼 ${esc(p.profession)}</span>` : ''}</div>` : ''}
        <div class="pf-sub">${subPill()}</div></div>
      <div class="pf-ig">${ig ? `<small>Instagram</small><a href="https://instagram.com/${encodeURIComponent(ig)}" target="_blank" rel="noopener">@${esc(ig)}</a><span>Скоро здесь появится рост подписчиков.</span>`
        : '<p>Укажи свой Instagram <a href="#/profile/edit">в профиле</a> – здесь появится рост подписчиков.</p>'}</div>
    </section>
    <div class="pf-duo">
    ${accStrip()}
    <section class="pf-card pf-mode"><div><h3 class="pf-h">Оформление</h3><p class="muted">Светлая, тёмная или как настроено на устройстве</p></div>${MODE_BTN}</section>
    </div>
    <nav class="pf-card pf-menu">${PROFILE_MENU().map(([h, t, c]) => `<a href="${h}"${c ? ` class="${c}"` : ''}><span>${esc(t)}</span><i>›</i></a>`).join('')}</nav>
    <button class="pf-card pf-logout" data-act="logout" type="button">Выйти из аккаунта</button>`);
  bindAvatar();
}
// раздел «Твоя реферальная ссылка» в профиле: счётчик, ссылка, первый уровень наград
const LINK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>';
async function loadRefSection() {
  const box = document.getElementById('pf-ref'); if (!box) return;
  const [m, rw] = await Promise.all([sb.rpc('my_partner'), sb.from('referral_rewards').select('*').eq('active', true).order('threshold').order('sort')]);
  if (!document.body.contains(box)) return;
  if (m.error || !m.data) { box.innerHTML = `<h3 class="pf-h">Твоя реферальная ссылка</h3><p class="muted">Не удалось загрузить. <a href="#/partner">Открыть программу ›</a></p>`; return; }
  const d = m.data, cfg = d.settings || {}, invited = d.invited || 0, paid = d.paid_count || 0, rewards = rw.data || [];
  const link = refLink(d.code, d.target_slug);
  const money = !cfg.enabled ? '' : cfg.mode === 'fixed' ? `${rubs(cfg.fixed)} за каждого оплатившего` : `${esc(cfg.percent)}% с ${cfg.scope === 'first' ? 'первой оплаты' : 'каждой оплаты'} приведённых`;
  const t1 = rewards.length ? rewards[0].threshold : 0, open = t1 && paid >= t1, list = rewards.filter((r) => r.threshold === t1);
  const friends = (n) => n + ' ' + plural(n, 'друга', 'друзей', 'друзей');
  const card = (r) => `<a class="rx-card" href="#/partner"><div class="rx-img">${httpsUrl(r.image_url) ? `<img src="${esc(r.image_url)}" alt="" loading="lazy">` : '<span>🎁</span>'}</div>
    <div class="rx-body"><b>${esc(r.title)}</b><span class="rx-pill">${open ? (r.file_path ? '↓ Скачать' : r.manual ? 'Свяжемся с тобой' : 'Открыть') : 'За ' + friends(t1)}</span></div></a>`;
  box.innerHTML = `<div class="rx-head"><i class="rx-ico">${LINK_SVG}</i><h3 class="pf-h">Твоя реферальная ссылка</h3><a class="rx-all" href="#/partner">Вся программа ›</a></div>
    <div class="rx-count"><b>${invited}</b><span>${plural(invited, 'человек', 'человека', 'человек')} по ссылке${paid ? ` · ${paid} ${plural(paid, 'оплатил', 'оплатили', 'оплатили')}` : ''}</span>${money ? `<em class="rx-money">💸 ${money}</em>` : ''}</div>
    <div class="rx-link"><div class="rx-input">${LINK_SVG}<span>${esc(link.replace(/^https?:\/\//, ''))}</span></div><button class="primary" id="rx-copy" type="button">Скопировать</button></div>
    ${t1 ? `<div class="rx-tier"><div class="rx-tier-h"><span class="rx-num">${t1}</span><b>За ${t1 === 1 ? 'одного приведённого' : t1 + ' ' + plural(t1, 'приведённого', 'приведённых', 'приведённых')}</b>
      <span class="rx-need">${open ? '✓ открыто' : '🔒 нужно ещё ' + (t1 - paid) + ' ' + plural(t1 - paid, 'человек', 'человека', 'человек')}</span></div>
      <div class="rx-grid">${list.map(card).join('')}</div>
      <a class="rx-more" href="#/partner">${rewards.length > list.length ? `Подробнее о ${rewards.length} ${plural(rewards.length, 'награде', 'наградах', 'наградах')} ›` : 'Подробнее о наградах ›'}</a></div>`
      : '<p class="muted rx-soon">🎁 Скоро здесь появятся подарки за приведённых друзей.</p>'}`;
  box.querySelector('#rx-copy').onclick = async () => { try { await navigator.clipboard.writeText(link); toast('Ссылка скопирована'); } catch { toast('Выдели ссылку и скопируй вручную'); } };
}
// фото профиля: бакет avatars, папка <uid>/
function bindAvatar() {
  const b = document.getElementById('pf-ava'), f = document.getElementById('pf-file'); if (!b || !f) return;
  b.addEventListener('click', () => { if (roView('смена фото')) return; f.click(); });
  f.addEventListener('change', async () => {
    const file = f.files?.[0]; f.value = ''; if (!file) return;
    const ext = AVA_TYPES[file.type]; if (!ext) return toast('Подойдёт фото PNG, JPG или WEBP');
    if (file.size > AVA_MAX) return toast('Фото больше 2 МБ – сожми и попробуй снова');
    const uid = S.session.user.id, path = `${uid}/avatar-${Date.now()}.${ext}`;
    b.disabled = true; toast('Загружаю фото…');
    const up = await sb.storage.from('avatars').upload(path, file, { contentType: file.type, cacheControl: '3600', upsert: false });
    if (up.error) { b.disabled = false; return toast('Не получилось загрузить фото'); }
    const url = sb.storage.from('avatars').getPublicUrl(path).data?.publicUrl || '';
    if (!httpsUrl(url)) { b.disabled = false; return toast('Не получилось загрузить фото'); }
    const { error } = await sb.from('profiles').update({ avatar_url: url }).eq('id', uid);
    b.disabled = false;
    if (error) return toast('Не получилось сохранить фото');
    S.profile.avatar_url = url; toast('Фото обновлено');
    // перерисовка не должна терять то, что ученик уже вписал, но не сохранил
    const keep = [...document.querySelectorAll('main input[id]:not([type=file]), main textarea[id]')].map((i) => [i.id, i.value]);
    await route();
    for (const [id, v] of keep) { const el = document.getElementById(id); if (el && !el.readOnly) el.value = v; }
  });
}
const subPage = (title, inner) => { $app.innerHTML = shell('#/profile', `<a class="pf-back" href="#/profile">‹ Назад</a><h1 class="page">${esc(title)}</h1>${inner}`); };
const stillOn = (hash) => location.hash === hash;

// ── редактировать профиль ──
function viewProfileEdit() {
  const p = S.profile || {};
  const f = (id, label, val, attrs = '') => `<div class="field"><label for="${id}">${label}</label><input class="input" id="${id}" value="${esc(val || '')}" ${attrs}></div>`;
  subPage('Редактировать профиль', `<div class="pf-card pf-form">
    <div class="pf-ava-row">${avaBtn()}${avaFile}<div><b>Фото профиля</b><small class="muted">PNG, JPG или WEBP до 2 МБ. Нажми на фото, чтобы заменить.</small></div></div>
    ${f('pf-name', 'Имя', p.name, 'maxlength="80" autocomplete="name"')}
    <div class="pf-two">${f('pf-city', 'Город', p.city, 'maxlength="60" placeholder="Москва"')}${f('pf-prof', 'Профессия', p.profession, 'maxlength="80" placeholder="Эксперт, продюсер…"')}</div>
    <div class="pf-two">${f('pf-ig', 'Instagram', p.instagram ? '@' + igNick(p.instagram) : '', 'maxlength="64" placeholder="@username" autocomplete="off"')}${f('pf-tg', 'Ник в Telegram', p.tg_nick ? '@' + tgNick(p.tg_nick) : '', 'maxlength="64" placeholder="@username" autocomplete="off"')}</div>
    <div class="field"><label>Вход через Telegram</label>${p.telegram_id ? `<span class="status-ok">Привязан${p.telegram_username ? ' · @' + esc(p.telegram_username) : ''}</span>` : '<div><button class="secondary" id="tglink" type="button">Привязать Telegram</button></div>'}</div>
    <button class="primary" id="pf-save" type="button">Сохранить</button></div>`);
  bindAvatar();
  document.getElementById('tglink')?.addEventListener('click', () => { if (roView('привязка')) return; if (TGA) return tgLink(reload); telegramFlow({ link: true, onLinked: reload }); });
  document.getElementById('pf-save').addEventListener('click', async (e) => {
    if (roView()) return;
    const v = (id) => document.getElementById(id).value.trim();
    const name = v('pf-name'); if (!name) return toast('Укажи имя');
    const ig = igNick(v('pf-ig')); if (ig && !/^[a-z0-9._]{1,30}$/i.test(ig)) return toast('Проверь ник Instagram: латиница, цифры, точка и _');
    const tg = tgNick(v('pf-tg')); if (tg && !/^[a-z0-9_]{3,32}$/i.test(tg)) return toast('Проверь ник Telegram: латиница, цифры и _');
    const row = { name, city: v('pf-city').slice(0, 60) || null, profession: v('pf-prof').slice(0, 80) || null, instagram: ig || null, tg_nick: tg || null };
    e.target.disabled = true; const { error } = await sb.from('profiles').update(row).eq('id', S.session.user.id); e.target.disabled = false;
    if (error) return toast('Не получилось сохранить');
    Object.assign(S.profile, row); toast('Профиль сохранён'); location.hash = '#/profile';
  });
}

// ── почта: привязка (вход через Telegram), подтверждение своей, смена настоящей ──
// Стандартная смена почты Supabase не принимает служебный адрес, поэтому: код на почту (функция link-email) → ввод кода → сервер меняет почту.
const tgOnly = () => (S.session?.user?.email || '').endsWith('@telegram.invalid');
let emailStep = null; // { email, needPw } – код отправлен, ждём ввода
// шаг «ввести код» переживает перезагрузку страницы: храним в sessionStorage на 15 минут (столько живёт код), только для этого аккаунта
const EM_KEY = 'emailStep';
function setEmailStep(v) {
  emailStep = v;
  try { v ? sessionStorage.setItem(EM_KEY, JSON.stringify({ ...v, uid: S.session?.user?.id, until: Date.now() + 15 * 60_000 })) : sessionStorage.removeItem(EM_KEY); } catch { /* приватный режим */ }
}
function loadEmailStep() {
  if (emailStep) return;
  try {
    const v = JSON.parse(sessionStorage.getItem(EM_KEY) || 'null');
    if (v && v.uid === S.session?.user?.id && v.until > Date.now() && typeof v.email === 'string') emailStep = { email: v.email, needPw: !!v.needPw };
    else sessionStorage.removeItem(EM_KEY);
  } catch { /* пусто */ }
}
function viewProfileEmail() {
  loadEmailStep();
  const u = S.session.user, unver = u.app_metadata?.email_unverified === true;
  let inner;
  if (emailStep) inner = `<p class="muted">Код отправлен на <b style="color:#fff">${esc(emailStep.email)}</b>. Введи 6 цифр из письма.</p>
    <div class="row" style="margin-top:12px"><input class="input" id="em-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" style="max-width:160px">
    <button class="primary" id="em-ok" type="button">Подтвердить</button></div>
    <div class="row" style="margin-top:12px">${emailStep.needPw ? '' : '<button class="secondary" id="em-resend" type="button">Прислать ещё раз</button>'}<button class="secondary" id="em-other" type="button">Другая почта</button></div>`;
  else if (tgOnly()) inner = `<p class="muted">Ты входишь через Telegram. Привяжи почту – на неё придут чеки, и по ней найдётся оплата.</p>
    <div class="field" style="margin-top:14px"><label for="em-new">Почта</label><input class="input" id="em-new" type="email" autocomplete="email" placeholder="you@mail.ru"></div>
    <button class="primary" id="em-go" type="button">Прислать код</button>`;
  else inner = `<div class="cm-row" style="padding-top:0"><span class="muted">Текущая почта</span><span><b>${esc(u.email)}</b>${unver ? ' <span class="chip warn">не подтверждена</span>' : ''}</span></div>
    ${unver ? `<p class="muted" style="margin:6px 0 12px">Подтверди почту – без этого оплаты по почте к аккаунту не привязываются.</p><button class="secondary" id="em-self" type="button">Подтвердить эту почту</button>` : ''}
    <h3 style="margin-top:22px">Сменить почту</h3>
    <div class="field"><label for="em-new">Новая почта</label><input class="input" id="em-new" type="email" autocomplete="email" placeholder="you@mail.ru"></div>
    <div class="field"><label for="em-pw">Текущий пароль</label><input class="input" id="em-pw" type="password" autocomplete="current-password"></div>
    <button class="primary" id="em-go" type="button">Прислать код на новую почту</button>`;
  subPage(tgOnly() ? 'Привязать e-mail' : 'Изменить e-mail', `<div class="pf-card pf-form">${inner}</div>`);
  bindEmailLink();
}
async function linkEmail(body) {
  try { return await callFn('link-email', body); } catch (e) { return { status: 'error', message: e.message }; }
}
async function sendEmailCode(email, btn, password) {
  if (roView('смена почты')) return;
  if (!/^\S+@\S+\.\S+$/.test(email) || email.endsWith('@telegram.invalid')) return toast('Укажи корректную почту');
  const body = { action: 'send', email }; if (password) body.password = password;
  btn.disabled = true; const r = await linkEmail(body); btn.disabled = false;
  if (r.status !== 'sent') return toast(r.message || 'Не получилось отправить код');
  setEmailStep({ email, needPw: !!password }); toast('Код отправлен на ' + email); route();
  setTimeout(() => document.getElementById('em-code')?.focus(), 50);
}
function bindEmailLink() {
  const u = S.session.user, go = document.getElementById('em-go');
  if (go) {
    const inp = document.getElementById('em-new'), pw = document.getElementById('em-pw');
    [inp, pw].forEach((x) => x?.addEventListener('keydown', (e) => { if (e.key === 'Enter') go.click(); }));
    go.addEventListener('click', () => {
      const email = inp.value.trim().toLowerCase();
      if (!tgOnly() && email === (u.email || '').toLowerCase()) return toast('Это и так твоя почта');
      if (pw && !pw.value) return toast('Введи текущий пароль');
      sendEmailCode(email, go, pw ? pw.value : '');
    });
  }
  const self = document.getElementById('em-self');
  self?.addEventListener('click', () => sendEmailCode((u.email || '').toLowerCase(), self));
  document.getElementById('em-other')?.addEventListener('click', () => { setEmailStep(null); route(); });
  const rs = document.getElementById('em-resend');
  rs?.addEventListener('click', () => sendEmailCode(emailStep.email, rs));
  const ok = document.getElementById('em-ok'); if (!ok) return;
  const code = document.getElementById('em-code');
  code.addEventListener('keydown', (e) => { if (e.key === 'Enter') ok.click(); });
  ok.addEventListener('click', async () => {
    if (roView('смена почты')) return;
    const c = code.value.replace(/\D/g, '');
    if (c.length !== 6) return toast('Код – 6 цифр из письма');
    ok.disabled = true; const r = await linkEmail({ action: 'verify', code: c }); ok.disabled = false;
    if (r.status !== 'linked') { if (['expired', 'locked', 'no_code', 'taken'].includes(r.status)) { setEmailStep(null); route(); } return toast((r.message || 'Не получилось') + (r.left > 0 ? ` Осталось попыток: ${r.left}.` : '')); }
    setEmailStep(null);
    await sb.auth.refreshSession();
    const { data } = await sb.auth.getSession(); S.session = data.session;
    toast('Почта привязана: ' + r.email); location.hash = '#/profile'; await reload();
  });
}

// ── пароль: проверяем текущий входом на текущую почту, потом меняем ──
function viewProfilePassword() {
  if (tgOnly()) return subPage('Изменить пароль', `<div class="pf-card pf-form"><p class="muted">Ты входишь через Telegram – пароля у аккаунта нет. Сначала <a href="#/profile/email" style="text-decoration:underline">привяжи почту</a>, потом задай пароль через «Забыли пароль?» на экране входа.</p></div>`);
  subPage('Изменить пароль', `<div class="pf-card pf-form">
    <div class="field"><label for="pw-cur">Текущий пароль</label><input class="input" id="pw-cur" type="password" autocomplete="current-password"></div>
    <div class="field"><label for="pw-new">Новый пароль</label><input class="input" id="pw-new" type="password" autocomplete="new-password" minlength="8"><span class="hint">Минимум 8 символов</span></div>
    <div class="field"><label for="pw-new2">Повтори новый пароль</label><input class="input" id="pw-new2" type="password" autocomplete="new-password" minlength="8"></div>
    <button class="primary" id="pw-save" type="button">Сменить пароль</button>
    <p class="hint" style="margin-top:12px">Забыл текущий? Выйди из аккаунта и нажми «Забыли пароль?» на экране входа.</p></div>`);
  document.getElementById('pw-save').addEventListener('click', async (e) => {
    if (roView('смена пароля')) return;
    const cur = document.getElementById('pw-cur').value, n = document.getElementById('pw-new').value, n2 = document.getElementById('pw-new2').value;
    if (!cur) return toast('Введи текущий пароль');
    if (n.length < 8) return toast('Новый пароль – минимум 8 символов');
    if (n !== n2) return toast('Пароли не совпадают');
    if (n === cur) return toast('Новый пароль совпадает с текущим');
    const u = S.session.user; e.target.disabled = true;
    const { data: si, error: se } = await sb.auth.signInWithPassword({ email: u.email, password: cur });
    if (se || si?.user?.id !== u.id) { e.target.disabled = false; return toast('Неверный текущий пароль'); }
    const { error } = await sb.auth.updateUser({ password: n });
    e.target.disabled = false;
    if (error) return toast('Не получилось: ' + error.message);
    await sb.auth.signOut({ scope: 'others' }).catch(() => {}); // выкинуть все остальные устройства
    toast('Пароль изменён, другие устройства вышли из аккаунта'); location.hash = '#/profile';
  });
}

// ── правила, вопрос-ответ, документы, служба заботы – из site_settings 'pages' ──
const TEXT_PAGES = { rules: 'Правила сообщества', faq: 'Вопрос-ответ', legal: 'Оферта и политики', support: 'Служба заботы' };
async function viewProfileText(kind) {
  const hash = location.hash, title = TEXT_PAGES[kind];
  subPage(title, '<div class="muted">Загрузка…</div>');
  const { data, error } = await sb.from('site_settings').select('value').eq('key', 'pages').maybeSingle();
  if (!stillOn(hash)) return;
  if (error) return subPage(title, `<div class="empty-collection">Не удалось загрузить: ${esc(error.message)}</div>`);
  const pg = data?.value || {};
  let inner;
  if (kind === 'rules') inner = pg.rules ? `<div class="pf-card pf-text">${esc(pg.rules)}</div>` : '<div class="empty-collection">Правила скоро появятся.</div>';
  else if (kind === 'faq') inner = (pg.faq || []).filter((x) => x?.q).length ? `<div class="pf-card pf-faq">${pg.faq.filter((x) => x?.q).map((x) => `<details><summary>${esc(x.q)}</summary><p>${esc(x.a || '')}</p></details>`).join('')}</div>` : '<div class="empty-collection">Ответы скоро появятся.</div>';
  else if (kind === 'legal') inner = (pg.legal || []).filter((x) => x?.title).length ? `<nav class="pf-card pf-menu">${pg.legal.filter((x) => x?.title).map((x) => httpsUrl(x.url)
    ? `<a href="${esc(x.url)}" target="_blank" rel="noopener"><span>${esc(x.title)}</span><i>↗</i></a>` : `<div class="pf-menu-off"><span>${esc(x.title)}</span><small>скоро</small></div>`).join('')}</nav>` : '<div class="empty-collection">Документы скоро появятся.</div>';
  else { const url = httpsUrl(pg.support_url) || httpsUrl(CONFIG.supportTelegram);
    inner = `<div class="pf-card pf-form"><p class="muted">Вопрос по доступу, оплате или урокам – напиши нам, поможем.</p>
      ${url ? `<a class="primary" href="${esc(url)}" target="_blank" rel="noopener" style="margin-top:14px">Написать в службу заботы</a>` : '<p style="margin-top:12px">Связь со службой заботы появится здесь скоро.</p>'}
      <p class="hint" style="margin-top:14px">Нарушение в сообществе? <a href="#/profile/report" style="text-decoration:underline">Сообщи о нём</a>. Частые вопросы – в разделе <a href="#/profile/faq" style="text-decoration:underline">«Вопрос-ответ»</a>.</p></div>`; }
  subPage(title, inner);
}

// ── сообщить о нарушении ──
export const REPORT_KINDS = { spam: 'Спам или реклама', abuse: 'Оскорбления, травля', leak: 'Слив материалов', fraud: 'Мошенничество', other: 'Другое' };
async function viewProfileReport() {
  const hash = location.hash;
  const { data: mine } = S.viewAs ? { data: [] } : await sb.from('reports').select('id,kind,text,status,created_at').order('created_at', { ascending: false }).limit(20);
  if (!stillOn(hash)) return;
  subPage('Сообщить о нарушении', `<div class="pf-card pf-form">
    <p class="muted" style="margin-bottom:14px">Опиши, что случилось. Жалобу увидит только администратор.</p>
    <div class="field"><label for="rp-kind">Что случилось</label><select class="input" id="rp-kind">${Object.entries(REPORT_KINDS).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></div>
    <div class="field"><label for="rp-text">Подробности</label><textarea class="input" id="rp-text" maxlength="2000" placeholder="Кто, где и что сделал"></textarea></div>
    <div class="field"><label for="rp-link">Ссылка (необязательно)</label><input class="input" id="rp-link" maxlength="500" placeholder="https://…"></div>
    <button class="primary" id="rp-go" type="button">Отправить</button></div>
    ${(mine || []).length ? `<div class="pf-card"><h3 class="pf-h">Твои обращения</h3><div class="tbl-wrap"><table class="table"><thead><tr><th>Дата</th><th>Тема</th><th>Текст</th><th>Статус</th></tr></thead><tbody>
      ${mine.map((r) => `<tr><td>${dmy(r.created_at)}</td><td>${esc(REPORT_KINDS[r.kind] || r.kind)}</td><td class="muted">${esc(r.text.length > 80 ? r.text.slice(0, 80) + '…' : r.text)}</td><td>${r.status === 'done' ? '<span class="chip ok">рассмотрено</span>' : '<span class="chip">на рассмотрении</span>'}</td></tr>`).join('')}</tbody></table></div></div>` : ''}`);
  document.getElementById('rp-go').addEventListener('click', async (e) => {
    if (roView('отправка')) return;
    const kind = document.getElementById('rp-kind').value, text = document.getElementById('rp-text').value.trim(), link = document.getElementById('rp-link').value.trim();
    if (text.length < 5) return toast('Опиши подробнее – хотя бы пару слов');
    if (link && !/^https:\/\/\S+$/i.test(link)) return toast('Ссылка должна начинаться с https://');
    e.target.disabled = true;
    const { error } = await sb.from('reports').insert({ kind, text: text.slice(0, 2000), link: link || null });
    e.target.disabled = false;
    if (error) return toast(error.code === '42501' ? 'Слишком много обращений за час – попробуй позже' : 'Не получилось отправить');
    toast('Спасибо! Жалоба отправлена'); viewProfileReport();
  });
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
        ${t.provider === 'getcourse' ? `<p class="hint" style="margin-top:10px">${tgOnly() ? 'Сначала <a href="#/profile/email" style="text-decoration:underline">привяжи почту в профиле</a> – оплата найдёт тебя по ней.' : 'Оплачивай на ту же почту, что в платформе: ' + esc(S.session.user.email) + '.'}</p>` : ''}</div>`; }).join('')}</div>`
      : '<div class="empty-collection">Варианты оплаты скоро появятся. Если хочешь купить сейчас – напиши в поддержку.</div>'}`);
  document.getElementById('prf')?.addEventListener('click', () => { location.hash = '#/pay/' + pid; reload(); });
}
function notFound() { $app.innerHTML = shell('', '<div class="empty-collection">Урок не найден. <a href="#/" style="text-decoration:underline">На главную</a></div>'); }

// ── роутер ──────────────────────────────────────────────
async function route() {
  clearInterval(wmTimer); clearInterval(playTimer);
  const [path, qs] = (location.hash.slice(1) || '/').split('?');
  const params = new URLSearchParams(qs || ''); const parts = path.split('/').filter(Boolean);
  // страница вступления открыта всем, в том числе без входа
  if (parts[0] === 'join' && parts[1]) { window.scrollTo(0, 0); const m = await import('./join.js?v=1798125716'); return m.viewJoin($app, parts[1], params); }
  document.title = CONFIG.name;
  // материал библиотеки открывается и без входа: открытый – целиком, закрытый – анонс с кнопкой входа
  if (!S.session && parts[0] === 'library' && parts[1]) { window.scrollTo(0, 0); const m = await import('./library.js?v=1798125716'); return m.viewLibraryItem({ $app, slug: parts[1], guest: true }); }
  if (!S.session) return viewAuth();
  if (!S.loaded) return;
  window.scrollTo(0, 0);
  try {
    if (!parts.length) return viewHome();
    if (parts[0] === 'courses') return viewCourses();
    if (parts[0] === 'course') return viewCourse(parts[1]);
    if (parts[0] === 'lesson') return await viewLesson(parts[1], params);
    if (parts[0] === 'library') { const m = await import('./library.js?v=1798125716'); return parts[1] ? await m.viewLibraryItem({ $app, shell, slug: parts[1] }) : await m.viewLibrary({ $app, shell, params }); }
    if (parts[0] === 'saved') return viewSaved();
    if (parts[0] === 'chats') return viewChats();
    if (parts[0] === 'profile') return await viewProfile(parts[1]);
    if (parts[0] === 'billing') { const m = await import('./cabinet.js?v=1798125716'); return m.viewBilling({ $app, shell }); }
    if (parts[0] === 'partner') { const m = await import('./cabinet.js?v=1798125716'); return m.viewPartner({ $app, shell }); }
    if (parts[0] === 'pay') return await viewPay(params, parts[1]);
    if (parts[0] === 'admin' && isAdmin()) { const m = await import('./admin.js?v=1798125716'); return m.viewAdmin({ $app, shell, parts, params }); }
    notFound();
  } catch (e) { console.error(e); $app.innerHTML = shell('', `<div class="empty-collection">Ошибка загрузки. <button class="btn sm" data-act="reload" type="button">Повторить</button></div>`); }
}
window.addEventListener('hashchange', route);

let recovering = false;
async function boot() {
  const { data } = await sb.auth.getSession();
  S.session = data.session;
  if (recovering) return viewAuth('newpass');
  if (!S.session) {
    // мини-апп: входим сами по подписи Telegram (кроме случая, когда человек нажал «Выйти»)
    if (TGA && !tgFlag('tgOut')) { const r = tgKnown() ? await tgEnter() : 'new'; if (r === true) return; if (r === 'new' && !/^#\/(join|library)\/./.test(location.hash)) return viewTgWelcome(); }
    return route();
  }
  try { await loadAll(); } catch (e) { console.error(e); $app.innerHTML = '<div class="boot">Нет связи с сервером. <button class="btn sm" data-act="reload" type="button">Повторить</button></div>'; return; }
  route();
  if (TGA) tgAfterLogin();
}
sb.auth.onAuthStateChange((ev, session) => {
  if (ev === 'PASSWORD_RECOVERY') { recovering = true; S.session = session; viewAuth('newpass'); return; }
  if (ev === 'SIGNED_IN' && !S.session) { S.session = session; boot(); }
  if (ev === 'SIGNED_OUT') { S.session = null; S.loaded = false; route(); }
  if (ev === 'TOKEN_REFRESHED') S.session = session;
  if (ev === 'USER_UPDATED' && session) { S.session = session; if (S.loaded) route(); }
});
boot();
