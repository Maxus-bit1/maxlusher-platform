// Страница вступления #/join/<slug>: регистрация + оплата за один экран.
// Тексты, пункты, картинка и поля берутся из products.page – их правит админ в конструкторе (admin.js → «Страница»).
import { sb, S, esc, toast, callFn, plural, prodamusUrl, telegramFlow, pendingRef, httpsUrl, go, openAuth } from './app.js?v=1798125716';
import { CONFIG } from './config.js?v=1798125716';

export const PAGE_DEFAULTS = {
  eyebrow: 'Вступление', title: 'Создай аккаунт и получи доступ', subtitle: 'Через пару минут после оплаты откроются все уроки',
  card_label: '', features: [], badges: [], image_url: '', button_text: 'Перейти к оплате',
  ask_name: false, ask_instagram: false, offer_url: '', privacy_url: '', consent_url: '', marketing: false, marketing_url: '',
  ask_telegram: false, ru_label: 'Из России', ru_note: 'карта российского банка, СБП', world_label: 'Из другой страны', world_note: 'карта зарубежного банка',
  world_hint: 'Только для карт зарубежных банков. Карта российского банка? Выбирай «Из России», даже если ты сейчас в другой стране.',
  banner_url: '', show_shot: true, shot_label: '',
  vpn_text: 'Включён VPN? Выключи его на минуту оплаты: с ним платёж по СБП или картой может не пройти.',
  vpn_note: true, success_text: 'Доступ откроется в течение пары минут, как только касса подтвердит платёж.',
};
export const pageOf = (p) => ({ ...PAGE_DEFAULTS, ...(p.page || {}) });

const ic = {
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m5 12 5 5L20 7"/></svg>',
  tg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.9 4.3l-3.2 15.1c-.2 1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.2 13 1.4 11.5c-1-.3-1-1 .2-1.5L20.6 2.7c.9-.3 1.6.2 1.3 1.6z"/></svg>',
};
const CUR = { RUB: ' ₽', USD: ' $', EUR: ' €' };
const rub = (n, c = 'RUB') => (Number(n) || 0).toLocaleString('ru-RU') + (CUR[c] || ' ₽');
const money = (t) => rub(t.price, t.currency);
// какие тарифы показывать: если есть и «для России», и «для зарубежа» – появляется выбор «Откуда оплачиваешь»
export function visibleTariffs(prod, opts = {}) {
  const all = prod.tariffs || []; const rg = new Set(all.map((x) => x.region || 'any'));
  const split = rg.has('ru') && rg.has('world');
  const region = split ? (opts.region === 'world' ? 'world' : 'ru') : 'any';
  const vis = split ? all.filter((x) => (x.region || 'any') === 'any' || x.region === region) : all;
  const sel = Math.min(opts.tariff ?? 0, Math.max(0, vis.length - 1));
  return { vis, t: vis[sel], sel, split, region };
}
const period = (t) => t.billing === 'recurring' ? (t.months === 1 ? 'в месяц' : `за ${t.months} ${plural(t.months, 'месяц', 'месяца', 'месяцев')}, автопродление`) : t.months === 0 ? 'доступ навсегда' : `доступ на ${t.months} ${plural(t.months, 'месяц', 'месяца', 'месяцев')}`;
const link = (url, text) => httpsUrl(url) ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>` : esc(text);
const signedIn = () => !!S.session;
const myEmail = () => { const e = S.session?.user?.email || ''; return e.endsWith('@telegram.invalid') ? '' : e; };

// HTML страницы. opts.preview – для конструктора: ничего не отправляет.
export function joinHtml(prod, opts = {}) {
  const pg = pageOf(prod); const { vis: tariffs, t, sel, split, region } = visibleTariffs(prod, opts);
  const mode = opts.mode || 'signup'; const foreign = region === 'world';
  const me = !opts.preview && signedIn();
  const paid = opts.paid;
  // opts.edit – правка прямо на превью в конструкторе: текст становится редактируемым, у списков – «+ пункт» и «×»
  const ed = !!opts.edit;
  const E = (k, text, ph = '', tag = 'span') => ed ? `<${tag} class="pe" data-e="${k}" data-ph="${esc(ph)}" contenteditable="plaintext-only" spellcheck="false">${esc(text)}</${tag}>` : esc(text);
  const listEd = (key, items, cls) => items.map((x, i) => cls === 'feat'
      ? `<li><span>${ic.ok}</span>${ed ? E(key + ':' + i, x, 'Пункт', 'div') : esc(x)}${ed ? `<button type="button" class="pe-del" data-del="${key}:${i}" title="Убрать">×</button>` : ''}</li>`
      : `<span>${E(key + ':' + i, x, 'Плашка', 'em')}${ed ? `<button type="button" class="pe-del" data-del="${key}:${i}" title="Убрать">×</button>` : ''}</span>`).join('');
  const field = (name, label, icon, attrs) => `<div class="auth-field"><label>${label}</label><div>${icon}<input name="${name}" ${attrs}>${attrs.includes('password') ? `<button type="button" class="j-eye" aria-label="Показать пароль">${ic.eye}</button>` : ''}</div></div>`;
  const form = paid ? `<div class="j-done"><div class="j-done-ic">${ic.ok}</div><h1>Спасибо за оплату!</h1><p class="auth-intro">${esc(pg.success_text)}</p>
      <a class="auth-go" href="#/">Перейти к урокам →</a></div>`
    : `<div class="eyebrow">${E('eyebrow', pg.eyebrow, 'Надзаголовок')}</div><h1>${E('title', pg.title, 'Заголовок')}</h1>${pg.subtitle || ed ? `<p class="auth-intro">${E('subtitle', pg.subtitle, 'Подзаголовок')}</p>` : ''}
    ${me ? `<div class="j-me">Ты вошёл как <b>${esc(myEmail() || (S.profile?.telegram_username ? '@' + S.profile.telegram_username : 'Telegram'))}</b> · <button type="button" id="jout">Другой аккаунт</button></div>${(() => { const g = (S.grants || []).find((x) => x.product_id === prod.id);
        return g ? `<div class="j-note">У тебя уже есть доступ ${/infinity/i.test(String(g.active_until)) ? 'навсегда' : 'до ' + new Date(g.active_until).toLocaleDateString('ru-RU')}. Новая оплата продлит его. <a href="#/" style="text-decoration:underline">К урокам</a></div>` : ''; })()}`
      : `${mode === 'login' ? '<div class="j-note">Эта почта уже зарегистрирована. Введи пароль от аккаунта – и сразу к оплате.</div>' : ''}
      ${field('email', 'Почта', ic.mail, `type="email" autocomplete="email" placeholder="name@mail.ru" value="${esc(opts.email || '')}"`)}
      ${mode === 'signup' && pg.ask_name ? field('name', 'Имя', ic.user, 'autocomplete="given-name" placeholder="Как к тебе обращаться"') : ''}
      ${mode === 'signup' && pg.ask_telegram ? field('tg', 'Ник в Telegram', ic.tg, 'autocomplete="off" placeholder="@username"') : ''}
      ${mode === 'signup' && pg.ask_instagram ? field('instagram', 'Ник в Instagram', ic.ig, 'autocomplete="off" placeholder="@username"') : ''}
      ${mode === 'signup' ? `<div class="j-two">${field('password', 'Пароль', ic.key, 'type="password" autocomplete="new-password" placeholder="От 6 символов"')}${field('password2', 'Повтори пароль', ic.key, 'type="password" autocomplete="new-password" placeholder="Ещё раз"')}</div>`
        : field('password', 'Пароль', ic.key, 'type="password" autocomplete="current-password" placeholder="Пароль от аккаунта"')}`}
    ${split ? `<div class="j-label">Откуда оплачиваешь</div><div class="j-opts two">
      <${ed ? 'div' : 'button type="button"'} class="j-opt j-reg ${foreign ? '' : 'on'}" data-region="ru"><span class="j-flag">🇷🇺</span><span class="j-ot"><b>${E('ru_label', pg.ru_label, 'Кнопка России')}</b><small>${E('ru_note', pg.ru_note, 'Подпись')}</small></span><i></i></${ed ? 'div' : 'button'}>
      <${ed ? 'div' : 'button type="button"'} class="j-opt j-reg ${foreign ? 'on' : ''}" data-region="world"><span class="j-flag">🌍</span><span class="j-ot"><b>${E('world_label', pg.world_label, 'Кнопка зарубежа')}</b><small>${E('world_note', pg.world_note, 'Подпись')}</small></span><i></i></${ed ? 'div' : 'button'}></div>
      ${foreign && (pg.world_hint || ed) ? `<p class="j-hint">${E('world_hint', pg.world_hint, 'Подсказка для зарубежа')}</p>` : ''}` : ''}
    ${tariffs.length > 1 ? `<div class="j-label">Вариант</div><div class="j-opts">${tariffs.map((x, i) => `<button type="button" class="j-opt ${i === sel ? 'on' : ''}" data-tariff="${i}"><b>${esc(x.title)}</b><small>${money(x)} · ${esc(period(x))}</small><i></i></button>`).join('')}</div>` : ''}
    ${t?.provider === 'getcourse' ? `<p class="j-hint">Оплата пройдёт на странице GetCourse. <b>Укажи там ту же почту${myEmail() ? ' – ' + esc(myEmail()) : ''}</b>: по ней откроется доступ.</p>` : ''}
    ${pg.vpn_note && !foreign ? `<p class="j-hint">${E('vpn_text', pg.vpn_text || PAGE_DEFAULTS.vpn_text, 'Подсказка про VPN')}</p>` : ''}
    <div class="auth-error" id="jerr"></div>
    ${ed ? `<div class="auth-go pe-btn">${E('button_text', pg.button_text, 'Текст кнопки')}${t ? ' · ' + money(t) : ''} →</div>`
      : `<button class="auth-go" type="submit" ${t ? '' : 'disabled'}>${t ? `${esc(pg.button_text)} · ${money(t)}` : 'Оплата скоро откроется'} →</button>`}
    <div class="j-legal">
      ${pg.offer_url ? `<p>Нажимая кнопку, я принимаю условия ${link(pg.offer_url, 'публичной оферты')}</p>` : ''}
      ${pg.privacy_url || pg.consent_url ? `<p>Нажимая кнопку, я даю согласие на обработку персональных данных в соответствии с ${link(pg.privacy_url, 'политикой обработки персональных данных')}${pg.consent_url ? ' и ' + link(pg.consent_url, 'согласием на обработку') : ''}</p>` : ''}
      ${pg.marketing ? `<label class="j-check"><input type="checkbox" name="marketing"> Даю согласие на получение информационных и рекламных сообщений${pg.marketing_url ? ' (' + link(pg.marketing_url, 'условия') + ')' : ''}</label>` : ''}
    </div>
    ${me ? '' : mode === 'signup' ? `<div class="auth-swap j-swap"><span>Уже есть аккаунт?</span> <button type="button" data-jm="login">Войти</button><span class="j-dot">·</span><button type="button" id="jtg" class="j-tg">${ic.tg}<span>Войти через Telegram</span></button></div>`
      : '<div class="auth-swap j-swap"><button type="button" data-jm="signup">← Новый аккаунт</button><span class="j-dot">·</span><button type="button" id="jtg" class="j-tg">' + ic.tg + '<span>Войти через Telegram</span></button></div>'}`;
  const card = `<aside class="j-card">
    ${pg.card_label || ed ? `<div class="eyebrow">${E('card_label', pg.card_label, 'Подпись над ценой')}</div>` : ''}
    ${t ? `<div class="j-pricebox"><span class="j-price">${ed ? `<span class="pe" data-e="price" data-tid="${t.id}" contenteditable="plaintext-only" spellcheck="false">${(Number(t.price) || 0).toLocaleString('ru-RU')}</span>${CUR[t.currency] || ' ₽'}` : money(t)}</span><span class="j-per">${esc(period(t))}</span></div>` : '<div class="j-per">Цена появится, когда добавишь тариф</div>'}
    ${pg.show_shot !== false ? `<div class="j-shot ${ed ? 'pe-img' : ''}" ${ed ? 'data-act="img" data-size="1600 × 1000 px (16:10)"' : ''}><span class="j-shot-tag"><i></i>${E('shot_label', pg.shot_label || `Так выглядит ${CONFIG.name} внутри`, 'Подпись над картинкой')}</span>
      ${httpsUrl(pg.image_url) ? `<img src="${esc(pg.image_url)}" alt="Платформа ${esc(CONFIG.name)} внутри" loading="lazy">`
        : `<div class="j-shot-ph" aria-hidden="true"><div class="ph-side"><b></b><b></b><b></b><b></b><b class="on"></b></div><div class="ph-main"><div class="ph-hero"></div><div class="ph-row"><b></b><b></b><b></b><b></b></div><div class="ph-row"><b></b><b></b><b></b></div></div><span class="ph-note">Здесь будет скриншот или гифка платформы</span></div>`}
    </div>` : ''}
    ${pg.features.length ? `<ul class="j-feat">${listEd('features', pg.features, 'feat')}</ul>` : ''}
    ${(prod.courses || []).length && !pg.features.length ? `<ul class="j-feat">${prod.courses.map((c) => `<li><span>${ic.ok}</span>Курс «${esc(c)}»</li>`).join('')}</ul>` : ''}
    ${ed ? `<button type="button" class="pe-add" data-add="features">+ пункт в «что входит»</button>` : ''}
    ${pg.badges.length ? `<div class="j-badges">${listEd('badges', pg.badges, 'badge')}</div>` : ''}
    ${ed ? `<button type="button" class="pe-add" data-add="badges">+ плашка</button>` : ''}
  </aside>`;
  return `<div class="auth join ${opts.preview ? 'preview' : ''}">
    <header><a class="side-brand" href="${opts.preview ? 'javascript:void 0' : '#/'}"><i></i>${esc(CONFIG.name)}</a>${CONFIG.supportTelegram ? `<a class="j-support" href="${esc(CONFIG.supportTelegram)}" target="_blank" rel="noopener">${ic.tg}Поддержка</a>` : '<span></span>'}</header>
    ${httpsUrl(pg.banner_url) ? `<div class="j-banner ${ed ? 'pe-img' : ''}" ${ed ? 'data-act="banner" data-size="2400 × 600 px (4:1)"' : ''}><img src="${esc(pg.banner_url)}" alt=""></div>`
      : ed ? `<div class="j-banner ph pe-img" data-act="banner" data-size="2400 × 600 px (4:1)"><span>Баннер (необязательно) · 2400 × 600 px, 4:1 · нажми, чтобы загрузить</span></div>` : ''}
    <main class="${paid ? '' : 'j-grid'}"><form class="auth-card" id="jf" novalidate>${form}</form>${paid ? '' : card}</main></div>`;
}

// публичная страница
export async function viewJoin($app, slug, params) {
  const { data, error } = await sb.rpc('join_page', { p_slug: slug });
  if (error || !data) {
    $app.innerHTML = `<div class="auth"><header><a class="side-brand" href="#/"><i></i>${esc(CONFIG.name)}</a><span></span></header><main><div class="auth-card"><h1>Страница не найдена</h1><p class="auth-intro">Возможно, продукт больше не продаётся.</p><a class="auth-go" href="#/">На главную →</a></div></main></div>`;
    return;
  }
  document.title = data.title + ' – ' + CONFIG.name;
  const st = { tariff: 0, region: 'ru', mode: 'signup', email: '', paid: !!params.get('paid') };
  const draw = () => { $app.innerHTML = joinHtml(data, st); bind(); };
  const keep = () => { const f = document.getElementById('jf'); if (f?.email) st.email = f.email.value; };
  function bind() {
    const f = document.getElementById('jf'); const er = document.getElementById('jerr');
    f.querySelectorAll('[data-tariff]').forEach((b) => b.onclick = () => { keep(); st.tariff = +b.dataset.tariff; draw(); });
    f.querySelectorAll('[data-region]').forEach((b) => b.onclick = () => { keep(); st.region = b.dataset.region; st.tariff = 0; draw(); });
    f.querySelectorAll('[data-jm]').forEach((b) => b.onclick = () => { keep(); st.mode = b.dataset.jm; draw(); });
    f.querySelectorAll('.j-eye').forEach((b) => b.onclick = () => { const i = b.previousElementSibling; i.type = i.type === 'password' ? 'text' : 'password'; });
    f.querySelector('#jtg')?.addEventListener('click', () => window.TGA ? openAuth() : telegramFlow());
    f.querySelector('#jout')?.addEventListener('click', async () => { await sb.auth.signOut({ scope: 'local' }); });
    if (!f.onsubmit) f.onsubmit = async (e) => {
      e.preventDefault(); if (!er) return; er.textContent = '';
      const { t } = visibleTariffs(data, st); if (!t) return;
      const d = Object.fromEntries(new FormData(f)); const btn = f.querySelector('[type=submit]'); btn.disabled = true;
      try {
        if (!signedIn()) {
          const email = String(d.email || '').trim().toLowerCase();
          if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Укажи корректную почту.');
          if (String(d.password || '').length < 6) throw new Error('Пароль – от 6 символов.');
          if (st.mode === 'signup') {
            if (d.password !== d.password2) throw new Error('Пароли не совпадают.');
            const r = await callFn('join', { action: 'signup', email, password: d.password, name: d.name || '', instagram: d.instagram || '', tg: d.tg || '', slug: data.slug, ref: pendingRef() });
            if (r.status === 'exists') { st.mode = 'login'; st.email = email; draw(); return; }
            if (r.status !== 'created') throw new Error(r.message || 'Не получилось создать аккаунт.');
          }
          const { error: le } = await sb.auth.signInWithPassword({ email, password: d.password });
          if (le) throw new Error(st.mode === 'login' ? 'Неверный пароль. Забыл? Восстанови его на странице входа.' : 'Аккаунт создан, но войти не получилось. Попробуй ещё раз.');
          callFn('tg-auth', { action: 'log_login', method: 'join' }).catch(() => {});
        }
        const { data: s } = await sb.auth.getSession();
        const back = location.origin + location.pathname + '#/join/' + data.slug;
        const url = prodamusUrl(t, s.session, back);
        if (!url) throw new Error('Оплата пока не настроена. Напиши в поддержку.');
        go(url); if (window.TGA) { btn.disabled = false; er.textContent = 'Оплата открылась в браузере. Оплати там и вернись сюда – доступ откроется сам.'; }
      } catch (x) { er.textContent = x.message || 'Что-то пошло не так'; btn.disabled = false; }
    };
  }
  draw();
}
