// Админка → «Библиотека»: гайды, материалы и страницы (library_items, 021_library.sql).
import { sb, esc, toast, callFn } from './app.js?v=1798125716';
import { slugify, safeName } from './admin.js?v=1798125716';
import { KINDS, cardHtml, itemHtml, bindItem } from './library.js?v=1798125716';

const site = () => location.origin + location.pathname;
let bot; // ник бота для ссылок вида t.me/<бот>?start=lib_<адрес>
const copy = async (t) => { try { await navigator.clipboard.writeText(t); toast('Скопировано'); } catch { toast('Не удалось скопировать – выдели и скопируй вручную'); } };

export async function libraryTab(box) {
  box.innerHTML = '<div class="muted">Загрузка…</div>';
  const [r, b] = await Promise.all([
    sb.from('library_items').select('id,slug,kind,title,summary,cover_url,file_name,is_open,published,sort,created_at').order('sort').order('created_at', { ascending: false }),
    bot === undefined ? callFn('tg-auth', { action: 'status' }).then((x) => x.bot || '').catch(() => '') : bot,
  ]);
  bot = b;
  if (r.error) { box.innerHTML = `<div class="empty-state">Не удалось загрузить: ${esc(r.error.message)}</div>`; return; }
  const again = () => libraryTab(box);
  box.innerHTML = `<div class="row" style="margin-bottom:16px;justify-content:space-between"><button class="btn sm" id="lnew">+ Материал</button><span class="hint" style="margin:0">Бесплатные гайды, файлы и страницы. Опубликованное видят все ученики в разделе «Библиотека» – на сайте и в Telegram.</span></div>
    <div class="adm-list">${r.data.map((x) => `<div class="adm-item"><div><b>${esc(x.title)}</b><div class="sub">${KINDS[x.kind][0]} · ${x.published ? 'опубликован' : 'черновик'} · ${x.is_open ? 'открыт всем по ссылке' : 'после бесплатной регистрации'}</div></div>
      <div class="row">${bot && x.published ? `<button class="btn ghost sm" data-tgl="${esc(x.slug)}">Ссылка в Telegram</button>` : ''}<button class="btn ghost sm" data-sl="${esc(x.slug)}">Ссылка на сайт</button><button class="btn ghost sm" data-ed="${x.id}">Изменить</button></div></div>`).join('') || '<div class="adm-item muted">Материалов пока нет. Добавь первый – например, гайд, который обещаешь в ролике.</div>'}</div>`;
  box.querySelector('#lnew').onclick = () => editor(box, null, again);
  box.querySelectorAll('[data-tgl]').forEach((b) => b.onclick = () => copy(`https://t.me/${bot}?start=lib_${b.dataset.tgl}`));
  box.querySelectorAll('[data-sl]').forEach((b) => b.onclick = () => copy(site() + '#/library/' + b.dataset.sl));
  box.querySelectorAll('[data-ed]').forEach((b) => b.onclick = async () => {
    b.disabled = true; const { data, error } = await sb.from('library_items').select('*').eq('id', b.dataset.ed).single(); b.disabled = false;
    if (error) return toast('Ошибка: ' + error.message); editor(box, data, again);
  });
}

const TOOLS = [['h', 'Заголовок'], ['b', 'Жирный'], ['l', 'Список'], ['q', 'Выделить блок'], ['a', 'Ссылка'], ['btn', 'Кнопка'], ['v', 'Видео'], ['c', 'Код / промпт']];
export function editor(box, src, back) {
  const it = src ? { ...src } : { kind: 'guide', slug: '', title: '', summary: '', cover_url: null, body: '', html: null, file_path: null, file_name: null, file_size: null, link_url: null, link_label: null, is_open: false, published: false, sort: 0 };
  let slugTouched = !!src, phone = false, dirty = false;
  const trash = []; // старые файлы удаляем только после сохранения
  box.innerHTML = `<div class="row" style="justify-content:space-between;margin-bottom:14px"><button class="btn ghost sm" id="lback">← Все материалы</button><div class="row"><button class="btn ghost sm" id="lphone">Телефон</button><button class="btn sm" id="lsave">Сохранить</button></div></div>
  <div class="pb lib-ed"><div class="pb-form">
    <h4>Что это</h4>
    <div class="field"><label>Тип</label><select class="input" data-f="kind">${Object.entries(KINDS).map(([k, t]) => `<option value="${k}" ${it.kind === k ? 'selected' : ''}>${t[0]}</option>`).join('')}</select></div>
    <div class="field"><label>Название</label><input class="input" data-f="title" maxlength="200" value="${esc(it.title)}"></div>
    <div class="field"><label>Коротко: что человек получит</label><textarea class="input" data-f="summary" rows="2" maxlength="600">${esc(it.summary)}</textarea></div>
    <div class="field"><label>Адрес страницы</label><input class="input" data-f="slug" maxlength="48" value="${esc(it.slug)}" placeholder="gaid-po-agentam"><p class="hint" id="lurl"></p></div>
    <h4>Обложка</h4>
    <div class="row"><label class="btn ghost sm">Загрузить<input type="file" id="lcov" accept="image/png,image/jpeg,image/webp,image/gif" hidden></label><button class="btn ghost sm" id="lcovx" type="button">Убрать</button></div>
    <p class="hint">Лучший размер – 1600 × 900 px (16:9), до 15 МБ. Без обложки покажем название на градиенте.</p>
    <h4>Текст</h4>
    <div class="lib-tools">${TOOLS.map(([k, t]) => `<button type="button" class="btn ghost sm" data-tool="${k}">${t}</button>`).join('')}<label class="btn ghost sm">Картинка<input type="file" id="limg" accept="image/png,image/jpeg,image/webp,image/gif" hidden></label></div>
    <div class="field"><textarea class="input" data-f="body" rows="14" maxlength="200000" placeholder="Пиши текст как в заметках. Кнопки выше добавляют заголовки, списки, ссылки, картинки и видео.">${esc(it.body)}</textarea></div>
    <h4>Готовая страница (HTML)</h4>
    <div class="row"><label class="btn ghost sm">Загрузить .html<input type="file" id="lhtml" accept=".html,.htm,text/html" hidden></label><button class="btn ghost sm" id="lhtmlx" type="button">Убрать</button><span class="hint" id="lhtmls" style="margin:0"></span></div>
    <p class="hint">Для страниц, которые уже свёрстаны одним файлом, до 1,5 МБ. Скрипты внутри не работают: вкладки, анимации и формы на них будут неактивны.</p>
    <h4>Файл для скачивания</h4>
    <div class="row"><label class="btn ghost sm">Загрузить<input type="file" id="lfile" hidden></label><button class="btn ghost sm" id="lfilex" type="button">Убрать</button><span class="hint" id="lfiles" style="margin:0"></span></div>
    <p class="hint">PDF, таблица, архив – до 50 МБ.</p>
    <h4>Кнопка-ссылка внизу</h4>
    <div class="field"><label>Ссылка</label><input class="input" data-f="link_url" value="${esc(it.link_url || '')}" placeholder="https://…"></div>
    <div class="field"><label>Текст кнопки</label><input class="input" data-f="link_label" maxlength="80" value="${esc(it.link_label || '')}" placeholder="Открыть"></div>
    <h4>Доступ</h4>
    <label class="check"><input type="checkbox" data-f="published" ${it.published ? 'checked' : ''}> Опубликован</label>
    <label class="check"><input type="checkbox" data-f="is_open" ${it.is_open ? 'checked' : ''}> Читать по ссылке без регистрации</label>
    <p class="hint">Выключено – гость видит обложку и описание, а сам материал после бесплатной регистрации.</p>
    <div class="field"><label>Порядок (меньше – выше)</label><input class="input" type="number" data-f="sort" value="${it.sort}" style="width:110px"></div>
    ${src ? '<div><button class="btn danger sm" id="ldel" type="button">Удалить материал</button></div>' : ''}
  </div><div class="pb-prev lib-prev" id="lprev"></div></div>`;
  const $ = (q) => box.querySelector(q), f = (k) => $(`[data-f="${k}"]`), prev = $('#lprev');
  const read = () => { it.kind = f('kind').value; for (const k of ['title', 'summary', 'slug']) it[k] = f(k).value.trim(); it.body = f('body').value; it.link_url = f('link_url').value.trim() || null; it.link_label = f('link_label').value.trim() || null;
    it.published = f('published').checked; it.is_open = f('is_open').checked; it.sort = parseInt(f('sort').value, 10) || 0; };
  const draw = () => {
    read();
    $('#lurl').textContent = it.slug ? site() + '#/library/' + it.slug : 'Заполнится из названия';
    $('#lhtmls').textContent = it.html ? 'Загружена, ' + Math.max(1, Math.round(it.html.length / 1024)) + ' КБ' : 'Не загружена'; $('#lfiles').textContent = it.file_name || 'Не загружен';
    prev.innerHTML = `<div class="pb-frame ${phone ? 'phone' : ''}"><div class="lib-pv"><small class="muted">Карточка в библиотеке</small><div class="lib-pv-card">${cardHtml(it)}</div><small class="muted">Сам материал</small>${itemHtml({ ...it, title: it.title || 'Название' })}</div></div>`;
    prev.querySelectorAll('a.lib-card').forEach((a) => a.onclick = (e) => e.preventDefault());
    bindItem(prev, it);
  };
  let tm; const later = () => { dirty = true; clearTimeout(tm); tm = setTimeout(draw, 250); };
  $('.pb-form').addEventListener('input', (e) => {
    if (e.target.type === 'file') return;
    if (e.target.dataset.f === 'slug') slugTouched = true;
    if (e.target.dataset.f === 'title' && !slugTouched) f('slug').value = slugify(e.target.value);
    later();
  });
  const put = (a, b, ph) => { const t = f('body'), s = t.selectionStart, sel = t.value.slice(s, t.selectionEnd) || ph; t.setRangeText(a + sel + b, s, t.selectionEnd, 'end'); t.focus(); t.setSelectionRange(s + a.length, s + a.length + sel.length); later(); };
  const line = () => { const t = f('body'); return t.selectionStart === 0 || t.value[t.selectionStart - 1] === '\n' ? '' : '\n'; };
  box.querySelectorAll('[data-tool]').forEach((b) => b.onclick = () => ({ h: () => put(line() + '## ', '\n', 'Заголовок'), b: () => put('**', '**', 'жирный'), l: () => put(line() + '- ', '\n', 'пункт'), q: () => put(line() + '> ', '\n', 'важная мысль'),
    a: () => put('[', '](https://)', 'текст ссылки'), btn: () => put(line() + '[[', ']](https://)\n', 'Текст кнопки'), v: () => put(line(), '\n', 'https://youtu.be/…'), c: () => put(line() + '```\n', '\n```\n', 'текст, который можно скопировать') })[b.dataset.tool]());
  const image = (id, done) => { $(id).onchange = async (e) => {
    const file = e.target.files[0]; e.target.value = ''; if (!file) return; if (file.size > 15 * 1024 * 1024) return toast('Файл больше 15 МБ – сожми его');
    const path = `library/${Date.now()}-${safeName(file.name)}`; toast('Загружаю…');
    const { error } = await sb.storage.from('page-images').upload(path, file, { contentType: file.type }); if (error) return toast('Не загрузилось: ' + error.message);
    done(sb.storage.from('page-images').getPublicUrl(path).data.publicUrl); dirty = true; toast('Загружено. Не забудь «Сохранить»');
  }; };
  image('#lcov', (u) => { it.cover_url = u; draw(); });
  image('#limg', (u) => put(line() + '![', `](${u})\n`, 'подпись'));
  $('#lcovx').onclick = () => { it.cover_url = null; dirty = true; draw(); };
  $('#lhtml').onchange = async (e) => { const file = e.target.files[0]; e.target.value = ''; if (!file) return; const t = await file.text(); if (t.length > 1500000) return toast('Страница больше 1,5 МБ – вынеси картинки или залей её файлом'); it.html = t; dirty = true; draw(); };
  $('#lhtmlx').onclick = () => { it.html = null; dirty = true; draw(); };
  $('#lfile').onchange = async (e) => {
    const file = e.target.files[0]; e.target.value = ''; if (!file) return; if (file.size > 50 * 1024 * 1024) return toast('Файл больше 50 МБ');
    const path = `${Date.now()}-${safeName(file.name)}`; toast('Загружаю…');
    const { error } = await sb.storage.from('library-files').upload(path, file, { contentType: file.type || 'application/octet-stream' }); if (error) return toast('Не загрузилось: ' + error.message);
    if (it.file_path) trash.push(it.file_path); Object.assign(it, { file_path: path, file_name: file.name.slice(0, 200), file_size: file.size }); dirty = true; draw(); toast('Загружено. Не забудь «Сохранить»');
  };
  $('#lfilex').onclick = () => { if (it.file_path) trash.push(it.file_path); Object.assign(it, { file_path: null, file_name: null, file_size: null }); dirty = true; draw(); };
  $('#lphone').onclick = (e) => { phone = !phone; e.target.textContent = phone ? 'Компьютер' : 'Телефон'; draw(); };
  $('#lback').onclick = () => { if (dirty && !confirm('Выйти без сохранения?')) return; back(); };
  $('#lsave').onclick = async (e) => {
    clearTimeout(tm); draw();
    if (!it.title) return toast('Укажи название');
    if (!/^[a-z0-9][a-z0-9-]{1,47}$/.test(it.slug)) return toast('Адрес: латиница в нижнем регистре, цифры и дефис, от 2 до 48 символов');
    if (it.link_url && !/^https:\/\/[^\s"'<>]+$/i.test(it.link_url)) return toast('Ссылка должна начинаться с https://');
    if (it.published && !it.body.trim() && !it.html && !it.file_path && !it.link_url) return toast('Добавь текст, страницу, файл или ссылку – материал пустой');
    const row = { updated_at: new Date().toISOString() }; for (const k of ['slug', 'kind', 'title', 'summary', 'cover_url', 'body', 'html', 'file_path', 'file_name', 'file_size', 'link_url', 'link_label', 'is_open', 'published', 'sort']) row[k] = it[k];
    e.target.disabled = true;
    const { data, error } = it.id ? await sb.from('library_items').update(row).eq('id', it.id).select('id').single() : await sb.from('library_items').insert(row).select('id').single();
    e.target.disabled = false;
    if (error) return toast(/library_items_slug_key|duplicate/i.test(error.message) ? 'Такой адрес уже занят' : 'Ошибка: ' + error.message);
    it.id = data.id; dirty = false; if (trash.length) sb.storage.from('library-files').remove(trash.splice(0));
    toast(it.published ? 'Сохранено и опубликовано' : 'Черновик сохранён');
  };
  $('#ldel')?.addEventListener('click', async () => {
    if (!confirm('Удалить материал? Ссылки на него перестанут работать. Это нельзя отменить.')) return;
    const { error } = await sb.from('library_items').delete().eq('id', it.id); if (error) return toast('Ошибка: ' + error.message);
    const files = [...trash, src.file_path, it.file_path].filter(Boolean); if (files.length) sb.storage.from('library-files').remove([...new Set(files)]);
    toast('Удалено'); back();
  });
  draw();
}
