// Библиотека (#/library): бесплатные гайды, материалы и страницы. Таблица library_items (021_library.sql).
import { sb, S, esc, toast, httpsUrl, cover, go, openAuth } from './app.js?v=1798124438';
import { CONFIG } from './config.js?v=1798124438';

export const KINDS = { guide: ['Гайд', 'Гайды'], material: ['Материал', 'Материалы'], page: ['Страница', 'Страницы'] };
const LIST = 'id,slug,kind,title,summary,cover_url,file_name,is_open,published,sort,created_at';
const ic = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/></svg>',
};
const sizeText = (b) => !b ? '' : b >= 1048576 ? (b / 1048576).toFixed(1) + ' МБ' : Math.max(1, Math.round(b / 1024)) + ' КБ';
const extOf = (n = '') => (n.match(/\.([a-z0-9]{1,5})$/i)?.[1] || 'файл').toUpperCase();

// ── разметка текста ─────────────────────────────────────
// # заголовок, **жирный**, *курсив*, `код`, - список, 1. список, > выделенный блок, ---, ![подпись](ссылка на картинку),
// [текст](ссылка), [[Кнопка]](ссылка); ссылка на YouTube или Kinescope отдельной строкой – видео.
// Весь текст сначала экранируется, ссылки – только https или внутренние (#/…).
const okUrl = (u) => /^#\/[\w\-/?=&;.]*$/.test(u) ? u : /^https:\/\/[^\s"'<>\u0001\u0002]+$/i.test(u) ? u : '';
const ext = (u) => u.startsWith('#') ? '' : ' target="_blank" rel="noopener"';
function inline(raw) {
  const keep = []; const put = (h) => `\u0001${keep.push(h) - 1}\u0002`;
  const style = (t) => t.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>');
  let t = esc(String(raw).replace(/[\u0001\u0002]/g, ''));
  t = t.replace(/`([^`]+)`/g, (_, c) => put(`<code>${c}</code>`));
  t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, a, u) => /^https:/i.test(okUrl(u)) ? put(`<img src="${u}" alt="${a.replace(/[\u0001\u0002]/g, '')}" loading="lazy">`) : m);
  t = t.replace(/\[\[([^\]]+)\]\]\(([^)\s]+)\)/g, (m, a, u) => okUrl(u) ? put(`<a class="primary lib-btn" href="${u}"${ext(u)}>${style(a)}</a>`) : m);
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, a, u) => okUrl(u) ? put(`<a href="${u}"${ext(u)}>${style(a)}</a>`) : m);
  t = style(t);
  for (let i = 0; i < 3 && /\u0001/.test(t); i++) t = t.replace(/\u0001(\d+)\u0002/g, (_, n) => keep[+n] ?? '');
  return t;
}
function video(line) {
  const yt = line.match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:\S*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})\S*$/i);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0`;
  const k = line.match(/^https:\/\/kinescope\.io\/(?:embed\/)?([\w-]{6,64})\/?$/i);
  return k ? `https://kinescope.io/embed/${k[1]}` : '';
}
export function mdHtml(src) {
  const lines = String(src || '').replace(/\r\n?|[\u2028\u2029]/g, '\n').split('\n'); const out = []; let p = [];
  const flush = () => { if (p.length) out.push(`<p>${p.map(inline).join('<br>')}</p>`); p = []; };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i], t = l.trim(); let m;
    if (t.startsWith('```')) { flush(); const c = []; while (++i < lines.length && !lines[i].trim().startsWith('```')) c.push(lines[i]); out.push(`<div class="lib-code"><button type="button" data-copycode>Копировать</button><pre>${esc(c.join('\n'))}</pre></div>`); continue; }
    if (!t) { flush(); continue; }
    if ((m = t.match(/^(#{1,3})\s+(.+)$/))) { flush(); out.push(`<h${m[1].length + 1}>${inline(m[2])}</h${m[1].length + 1}>`); continue; }
    if (/^-{3,}$/.test(t)) { flush(); out.push('<hr>'); continue; }
    const v = video(t); if (v) { flush(); out.push(`<div class="lib-video"><iframe src="${esc(v)}" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen loading="lazy"></iframe></div>`); continue; }
    const grab = (re) => { const r = []; while (i < lines.length && (m = lines[i].trim().match(re))) { r.push(m[1]); i++; } if (r.length) i--; else r.push(lines[i].trim()); return r; };
    if (/^[-•]\s+/.test(t)) { flush(); out.push(`<ul>${grab(/^[-•]\s+(.*)$/).map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`); continue; }
    if ((m = t.match(/^(\d+)[.)]\s+/))) { flush(); const n = +m[1]; out.push(`<ol${n > 1 ? ` start="${n}"` : ''}>${grab(/^\d+[.)]\s+(.*)$/).map((x) => `<li>${inline(x)}</li>`).join('')}</ol>`); continue; }
    if (/^>/.test(t)) { flush(); out.push(`<blockquote>${grab(/^>\s?(.*)$/).map(inline).join('<br>')}</blockquote>`); continue; }
    p.push(l);
  }
  flush(); return out.join('\n');
}

// ── карточка и страница материала (их же показывает превью в админке) ──
export const libCover = (it) => httpsUrl(it.cover_url) ? `<img src="${esc(it.cover_url)}" alt="" loading="lazy">` : cover(it.title || 'Без названия', it.sort || 0, Object.keys(KINDS).indexOf(it.kind));
export const cardHtml = (it) => `<a class="collection-item lib-card" href="#/library/${esc(it.slug)}"><div class="lib-cover">${libCover(it)}<span class="lib-kind">${KINDS[it.kind]?.[0] || ''}${it.file_name ? ' · ' + esc(extOf(it.file_name)) : ''}</span></div>
  <h3>${esc(it.title)}${it.published === false ? ' · черновик' : ''}</h3>${it.summary ? `<p>${esc(it.summary)}</p>` : ''}</a>`;
export const itemHtml = (it) => `<article class="lib-item">
  ${httpsUrl(it.cover_url) ? `<div class="lib-hero"><img src="${esc(it.cover_url)}" alt=""></div>` : ''}
  <div class="lib-head"><span class="lib-tag">${KINDS[it.kind]?.[0] || ''}</span><h1>${esc(it.title)}</h1>${it.summary ? `<p>${esc(it.summary)}</p>` : ''}</div>
  ${it.body?.trim() ? `<div class="lesson-panel lib-body">${mdHtml(it.body)}</div>` : ''}
  ${it.html ? '<div class="lib-html"><iframe id="lib-frame" title="Страница" sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"></iframe></div>' : ''}
  ${it.file_path ? `<button class="lesson-panel lib-file" type="button" data-libfile>${ic.file}<span><b>${esc(it.file_name || 'Файл')}</b><small>${[extOf(it.file_name), sizeText(it.file_size)].filter(Boolean).join(' · ')}</small></span><em>Скачать</em></button>` : ''}
  ${httpsUrl(it.link_url) ? `<a class="primary lib-go" href="${esc(it.link_url)}" target="_blank" rel="noopener">${esc(it.link_label || 'Открыть')}</a>` : ''}
</article>`;
// готовая страница перед показом: vh внутри растущего iframe раздувает его бесконечно – считаем от 800 px;
// ссылки сразу открываем в новом окне (Safari и Telegram на iPhone не дают ловить клики внутри такой страницы)
function frameHtml(html) {
  const d = new DOMParser().parseFromString(String(html).replace(/(\d*\.?\d+)[sld]?vh\b/gi, (_, n) => +(n * 8).toFixed(2) + 'px'), 'text/html');
  d.querySelectorAll('script,base,meta[http-equiv]').forEach((x) => x.remove());
  d.querySelectorAll('a[href]').forEach((a) => { if (!a.getAttribute('href').startsWith('#')) { a.target = '_blank'; a.rel = 'noopener'; } });
  const st = d.createElement('style'); st.textContent = 'html,body{height:auto!important}'; d.body.append(st);
  return '<!DOCTYPE html>' + d.documentElement.outerHTML;
}
// готовая HTML-страница: показываем в iframe без права запускать скрипты; высоту подгоняем под содержимое
export function bindItem(root, it) {
  root.querySelectorAll('[data-copycode]').forEach((b) => b.onclick = async () => { try { await navigator.clipboard.writeText(b.nextElementSibling.textContent); toast('Скопировано'); } catch { toast('Не удалось скопировать – выдели текст вручную'); } });
  root.querySelector('[data-libfile]')?.addEventListener('click', async () => {
    const { data, error } = await sb.storage.from('library-files').createSignedUrl(it.file_path, 300, { download: it.file_name || true });
    if (error || !data?.signedUrl) return toast('Файл недоступен. Обнови страницу.');
    go(data.signedUrl);
  });
  const fr = root.querySelector('#lib-frame'); if (!fr) return;
  fr.onload = () => {
    const d = fr.contentDocument; if (!d?.documentElement) return;
    let n = 0;
    const fit = () => { if (++n > 60) return; const h = d.documentElement.offsetHeight; if (h > 50 && Math.abs(h - fr.offsetHeight) > 2) fr.style.height = Math.min(Math.max(h, d.body?.offsetHeight || 0), 60000) + 'px'; };
    fit(); [300, 1200].forEach((t) => setTimeout(fit, t)); try { new ResizeObserver(fit).observe(d.body); } catch {}
    d.addEventListener('click', (e) => {
      const a = e.target.closest?.('a[href]'); if (!a) return; e.preventDefault();
      const h = a.getAttribute('href');
      if (h.startsWith('#')) { let el = null; try { el = h.length > 1 && d.getElementById(decodeURIComponent(h.slice(1))); } catch {} if (el) window.scrollTo({ top: fr.getBoundingClientRect().top + window.scrollY + el.getBoundingClientRect().top - 20, behavior: 'smooth' }); return; }
      const u = httpsUrl(a.href); if (u) window.open(u, '_blank', 'noopener');
    });
  };
  fr.srcdoc = frameHtml(it.html);
}

// ── раздел ──────────────────────────────────────────────
let kind = '';
export async function viewLibrary({ $app, shell }) {
  const head = '<div class="eyebrow">Бесплатно</div><h1 class="page">Библиотека</h1><p class="salute">Гайды, материалы и страницы, которые можно забрать и сразу применить.</p>';
  $app.innerHTML = shell('#/library', head + '<div class="muted">Загрузка…</div>');
  const { data, error } = await sb.from('library_items').select(LIST).order('sort').order('created_at', { ascending: false });
  if (!/^#\/library\/?(\?|$)/.test(location.hash)) return;
  const items = (data || []).filter((x) => x.published || (S.profile?.role === 'admin' && !S.viewAs));
  const have = Object.keys(KINDS).filter((k) => items.some((x) => x.kind === k)); if (!have.includes(kind)) kind = '';
  const draw = () => {
    const ls = items.filter((x) => !kind || x.kind === kind);
    $app.innerHTML = shell('#/library', head + (have.length > 1 ? `<div class="lib-chips">${[['', 'Всё'], ...have.map((k) => [k, KINDS[k][1]])].map(([k, t]) => `<button type="button" data-k="${k}" class="${kind === k ? 'on' : ''}">${t}</button>`).join('')}</div>` : '')
      + (error ? '<div class="empty-collection">Не удалось загрузить библиотеку. Обнови страницу.</div>' : ls.length ? `<div class="collection">${ls.map(cardHtml).join('')}</div>` : '<div class="empty-collection">Первые материалы скоро появятся здесь.</div>'));
    $app.querySelectorAll('.lib-chips [data-k]').forEach((b) => b.onclick = () => { kind = b.dataset.k; draw(); });
  };
  draw();
}

export async function viewLibraryItem({ $app, shell, slug, guest = false }) {
  const here = location.hash;
  const wrap = guest
    ? (inner) => `<div class="lib-guest"><header><a class="side-brand" href="#/"><i></i>${esc(CONFIG.name)}</a><button class="secondary" type="button" data-libauth>Войти</button></header><main>${inner}</main></div>`
    : (inner) => shell('#/library', `<div class="lib-top"><a class="lp-back" href="#/library">${ic.back}<span>Вся библиотека</span></a></div>${inner}`);
  const show = (inner) => { $app.innerHTML = wrap(inner); $app.querySelectorAll('[data-libauth]').forEach((b) => b.onclick = () => openAuth()); };
  show('<div class="muted">Загрузка…</div>');
  const { data: it, error } = await sb.from('library_items').select('*').eq('slug', slug).maybeSingle();
  if (location.hash !== here) return;
  if (error) return show('<div class="empty-collection">Не удалось загрузить материал. Обнови страницу.</div>');
  if (it && (it.published || !S.viewAs)) {
    document.title = it.title + ' – ' + CONFIG.name;
    show(itemHtml(it) + (guest ? '<div class="lesson-panel lib-gate"><h3>В библиотеке есть ещё материалы</h3><p>Регистрация бесплатная и занимает минуту.</p><button class="primary" type="button" data-libauth>Открыть библиотеку</button></div>' : ''));
    return bindItem($app, it);
  }
  const { data: t } = guest ? await sb.rpc('library_teaser', { p_slug: slug }) : { data: null };
  if (location.hash !== here) return;
  if (!t) return show('<div class="empty-collection">Материал не найден или снят с публикации.</div>');
  document.title = t.title + ' – ' + CONFIG.name;
  show(`<article class="lib-item"><div class="lib-hero">${libCover(t)}</div><div class="lib-head"><span class="lib-tag">${KINDS[t.kind]?.[0] || ''}</span><h1>${esc(t.title)}</h1>${t.summary ? `<p>${esc(t.summary)}</p>` : ''}</div>
    <div class="lesson-panel lib-gate"><h3>Материал бесплатный</h3><p>Войди или зарегистрируйся – откроется сразу.</p><button class="primary" type="button" data-libauth>Открыть бесплатно</button></div></article>`);
}
