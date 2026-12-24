// Админка: курсы, уроки (видео, материалы, таймкоды, тест), ученики и доступ.
import { sb, S, esc, toast, reload, fmtT, plural, callFn, REPORT_KINDS } from './app.js?v=1798125716';
import { CONFIG } from './config.js?v=1798125716';
import { joinHtml, pageOf, PAGE_DEFAULTS } from './join.js?v=1798125716';
import { partnerTab, openViewAs } from './admin-partner.js?v=1798125716';
import { libraryTab } from './admin-library.js?v=1798125716';

let tab = 'courses';
// доступ «навсегда» приходит из базы как 'infinity'
const live = (v) => /infinity/i.test(String(v)) || new Date(v).getTime() > Date.now();

export async function viewAdmin({ $app, shell }) {
  const tabs = [['courses', 'Курсы и уроки'], ['library', 'Библиотека'], ['products', 'Продукты'], ['students', 'Ученики и доступ'], ['pay', 'Оплаты'], ['partner', 'Партнёрка'], ['texts', 'Тексты и жалобы'], ['feedback', 'Отзывы'], ['devices', 'Защита'], ['team', 'Команда'], ['settings', 'Подключения']];
  $app.innerHTML = shell('#/admin', `<div class="eyebrow">Управление</div><div class="row" style="justify-content:space-between;align-items:flex-end;flex-wrap:wrap"><h1 class="page">Админка</h1><button class="secondary" id="viewas" style="height:40px;margin-bottom:18px">👁 Глазами ученика</button></div>
    <div class="tabs">${tabs.map(([k, t]) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}">${t}</button>`).join('')}</div><div id="adm"></div>`);
  $app.querySelectorAll('[data-tab]').forEach((b) => b.onclick = () => { tab = b.dataset.tab; viewAdmin({ $app, shell }); });
  document.getElementById('viewas').onclick = () => openViewAs();
  const box = document.getElementById('adm');
  if (tab === 'partner') return partnerTab(box);
  if (tab === 'courses') return coursesTab(box, () => viewAdmin({ $app, shell }));
  if (tab === 'library') return libraryTab(box);
  if (tab === 'settings') return settingsTab(box);
  if (tab === 'texts') return textsTab(box);
  if (tab === 'feedback') return feedbackTab(box);
  if (tab === 'devices') return devicesTab(box);
  if (tab === 'team') return teamTab(box);
  if (tab === 'pay') return payTab(box);
  if (tab === 'products') return productsTab(box);
  return studentsTab(box);
}

// ── курсы ───────────────────────────────────────────────
function coursesTab(box, rerender) {
  const lessonsOf = (cid) => S.lessons.filter((l) => l.course_id === cid).sort((a, b) => a.sort - b.sort);
  box.innerHTML = `<div class="row" style="margin-bottom:16px"><button class="btn sm" id="newc">+ Новый курс</button></div>
    ${S.courses.map((c) => `<div class="panel" style="--c:${esc(c.accent)}">
      <div class="row" style="justify-content:space-between"><div><h3 style="font-family:var(--display)">${esc(c.title)}</h3><div class="muted" style="font-size:13px">${c.published ? 'Опубликован' : 'Черновик'} · ${lessonsOf(c.id).length} уроков</div></div>
        <div class="row"><button class="btn ghost sm" data-ec="${c.id}">Изменить</button><button class="btn sm" data-nl="${c.id}">+ Урок</button></div></div>
      <div class="adm-list" style="margin-top:14px">${lessonsOf(c.id).map((l, i) => `<div class="adm-item"><div><b>${i + 1}. ${esc(l.title)}</b>
        <div class="sub">${l.published ? 'опубликован' : 'черновик'}${l.is_free ? ' · бесплатный' : ''}${l.duration_min ? ' · ' + l.duration_min + ' мин' : ''}</div></div>
        <div class="row"><a class="btn ghost sm" href="#/lesson/${l.id}">Открыть</a><button class="btn ghost sm" data-el="${l.id}">Изменить</button></div></div>`).join('') || '<div class="muted">Уроков нет</div>'}</div></div>`).join('')}`;
  box.querySelector('#newc').onclick = () => courseModal(null, rerender);
  box.querySelectorAll('[data-ec]').forEach((b) => b.onclick = () => courseModal(S.courses.find((c) => c.id === b.dataset.ec), rerender));
  box.querySelectorAll('[data-nl]').forEach((b) => b.onclick = () => lessonModal(null, b.dataset.nl, rerender));
  box.querySelectorAll('[data-el]').forEach((b) => b.onclick = () => { const l = S.lessons.find((x) => x.id === b.dataset.el); lessonModal(l, l.course_id, rerender); });
}

function modal(html) {
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal">${html}</div>`;
  bg.addEventListener('mousedown', (e) => { if (e.target === bg) bg.remove(); });
  document.body.appendChild(bg); return bg;
}

function courseModal(c, rerender) {
  const m = modal(`<h2>${c ? 'Курс' : 'Новый курс'}</h2>
    <div class="field"><label>Название</label><input class="input" id="ct" value="${esc(c?.title || '')}"></div>
    <div class="field"><label>Подзаголовок</label><input class="input" id="cs" value="${esc(c?.subtitle || '')}"></div>
    <div class="field"><label>Чему научится (каждый пункт с новой строки)</label><textarea class="input" id="co">${esc((c?.outcomes || []).join('\n'))}</textarea></div>
    <div class="row"><div class="field"><label>Цвет</label><input type="color" id="cc" value="${esc(c?.accent || '#294cae')}"></div>
      <div class="field"><label>Порядок</label><input class="input" type="number" id="cn" value="${c?.sort ?? S.courses.length + 1}" style="width:100px"></div>
      <label class="check"><input type="checkbox" id="cp" ${c?.published ? 'checked' : ''}> Опубликован</label></div>
    <div class="row" style="justify-content:space-between;margin-top:16px">${c ? '<button class="btn danger sm" id="cdel">Удалить курс</button>' : '<span></span>'}<div class="row"><button class="btn ghost sm" id="cx">Отмена</button><button class="btn sm" id="cok">Сохранить</button></div></div>`);
  m.querySelector('#cx').onclick = () => m.remove();
  m.querySelector('#cok').onclick = async () => {
    const row = { title: m.querySelector('#ct').value.trim(), subtitle: m.querySelector('#cs').value.trim(), outcomes: m.querySelector('#co').value.split('\n').map((s) => s.trim()).filter(Boolean),
      accent: m.querySelector('#cc').value, sort: +m.querySelector('#cn').value || 0, published: m.querySelector('#cp').checked };
    if (!row.title) return toast('Укажи название');
    const { error } = c ? await sb.from('courses').update(row).eq('id', c.id) : await sb.from('courses').insert(row);
    if (error) return toast('Ошибка: ' + error.message);
    m.remove(); toast('Сохранено'); await reload(); rerender();
  };
  m.querySelector('#cdel')?.addEventListener('click', async () => {
    if (!confirm('Удалить курс со всеми уроками и прогрессом учеников? Это нельзя отменить.')) return;
    const { error } = await sb.from('courses').delete().eq('id', c.id);
    if (error) return toast('Ошибка: ' + error.message);
    m.remove(); toast('Курс удалён'); await reload(); rerender();
  });
}

// ── урок ────────────────────────────────────────────────
const BUCKET = 'lesson-files', FILE_MAX_MB = 50;  // лимит = file_size_limit бакета (005_lesson_files.sql)
const ext = (n = '') => (n.match(/\.([a-z0-9]{1,5})$/i)?.[1] || 'file').toUpperCase();
const fmtSize = (b = 0) => b >= 1048576 ? (b / 1048576).toFixed(1) + ' МБ' : Math.max(1, Math.round(b / 1024)) + ' КБ';
// имя в хранилище – латиница (кириллицу Storage не принимает); исходное имя отдаём при скачивании
const TR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };
export const safeName = (n) => n.toLowerCase().split('').map((c) => TR[c] ?? c).join('').replace(/[^a-z0-9._-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(-80) || 'file';
const parseT = (s) => { const p = s.trim().split(':').map(Number); if (p.some(isNaN)) return null; return p.reduce((a, x) => a * 60 + x, 0); };
async function lessonModal(l, courseId, rerender) {
  let content = { video_kind: 'none', video_ref: '', materials: [], body: '' }, quiz = [];
  if (l) {
    const [ct, qz] = await Promise.all([sb.from('lesson_content').select('*').eq('lesson_id', l.id).maybeSingle(), sb.rpc('admin_quiz', { p_lesson: l.id })]);
    if (ct.data) content = ct.data; quiz = qz.data || [];
  }
  const siblings = S.lessons.filter((x) => x.course_id === courseId);
  // файлы урока: id урока нужен заранее – по нему папка в хранилище
  const lid = l?.id || crypto.randomUUID();
  let files = (content.materials || []).filter((x) => x.path).map((x) => ({ ...x }));
  const links = (content.materials || []).filter((x) => !x.path);
  const uploaded = [], toDelete = [];
  const m = modal(`<h2>${l ? 'Урок' : 'Новый урок'}</h2>
    <div class="field"><label>Название</label><input class="input" id="lt" value="${esc(l?.title || '')}"></div>
    <div class="field"><label>Короткое описание</label><textarea class="input" id="ld" style="min-height:60px">${esc(l?.description || '')}</textarea></div>
    <div class="row">
      <div class="field"><label>Видео</label><select class="input" id="vk">${[['none', 'Нет'], ['kinescope', 'Kinescope'], ['youtube', 'YouTube'], ['vk', 'VK Видео (ссылка embed)'], ['url', 'Прямая ссылка']].map(([k, t]) => `<option value="${k}" ${content.video_kind === k ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="field" style="flex:1"><label>ID или ссылка на видео</label><input class="input" id="vr" value="${esc(content.video_ref || '')}" placeholder="например, id из Kinescope"></div></div>
    <div class="row">
      <div class="field"><label>Длительность, мин</label><input class="input" type="number" id="lm" value="${l?.duration_min ?? ''}" style="width:120px"></div>
      <div class="field"><label>Порядок</label><input class="input" type="number" id="ls" value="${l?.sort ?? siblings.length + 1}" style="width:100px"></div>
      <label class="check"><input type="checkbox" id="lp" ${l?.published ?? true ? 'checked' : ''}> Опубликован</label>
      <label class="check"><input type="checkbox" id="lf" ${l?.is_free ? 'checked' : ''}> Бесплатный (без подписки)</label></div>
    <div class="field"><label>Таймкоды – «мм:сс Название», каждый с новой строки. По ним работает умный поиск</label>
      <textarea class="input" id="lc">${esc((l?.chapters || []).map((c) => fmtT(c.t) + ' ' + c.title).join('\n'))}</textarea></div>
    <div class="field"><label>Файлы для учеников – архивы, PDF, шаблоны (до ${FILE_MAX_MB} МБ каждый)</label>
      <div id="lfiles" class="afiles"></div>
      <label class="btn ghost sm" style="display:inline-flex;cursor:pointer">+ Прикрепить файлы<input type="file" id="lfin" multiple hidden></label></div>
    <div class="field"><label>Ссылки – «Название | ссылка», каждая с новой строки</label>
      <textarea class="input" id="lmat" style="min-height:60px">${esc(links.map((x) => x.title + ' | ' + (x.url || '')).join('\n'))}</textarea></div>
    <div class="field"><label>Конспект урока</label><textarea class="input" id="lb">${esc(content.body || '')}</textarea></div>
    <h3 style="margin:20px 0 10px">Тест</h3><div id="qz"></div>
    <div class="row"><button class="btn ghost sm" data-addq="single">+ Один ответ</button><button class="btn ghost sm" data-addq="multi">+ Несколько</button><button class="btn ghost sm" data-addq="order">+ Порядок</button><button class="btn ghost sm" data-addq="number">+ Число</button></div>
    <div class="row" style="justify-content:space-between;margin-top:24px">${l ? '<button class="btn danger sm" id="ldel">Удалить урок</button>' : '<span></span>'}<div class="row"><button class="btn ghost sm" id="lx">Отмена</button><button class="btn sm" id="lok">Сохранить</button></div></div>`);

  // редактор теста: правильный ответ задаётся в тексте
  //  single/multi: варианты строками, правильные помечены «*» в начале
  //  order: варианты строками в ПРАВИЛЬНОМ порядке – ученику покажем перемешанными
  //  number: правильное число
  const qState = quiz.map((q) => ({ id: q.id, kind: q.kind, question: q.question, text: toText(q) }));
  function toText(q) {
    if (q.kind === 'single') return q.options.map((o, k) => (q.answer === k ? '*' : '') + o).join('\n');
    if (q.kind === 'multi') return q.options.map((o, k) => (q.answer.includes(k) ? '*' : '') + o).join('\n');
    if (q.kind === 'order') return q.answer.map((k) => q.options[k]).join('\n');
    return String(q.answer);
  }
  const hints = { single: 'Варианты с новой строки, правильный пометь * в начале', multi: 'Варианты с новой строки, все правильные пометь *', order: 'Шаги в правильном порядке – ученику перемешаем', number: 'Правильное число' };
  const names = { single: 'Один ответ', multi: 'Несколько ответов', order: 'Порядок шагов', number: 'Число' };
  const qz = m.querySelector('#qz');
  const drawQ = () => {
    qz.innerHTML = qState.map((q, i) => `<div class="qedit"><div class="row" style="justify-content:space-between"><span class="tag">${names[q.kind]}</span><button class="linkbtn" data-rmq="${i}">убрать</button></div>
      <div class="field" style="margin-top:8px"><input class="input" data-qq="${i}" placeholder="Вопрос" value="${esc(q.question)}"></div>
      ${q.kind === 'number' ? `<input class="input" data-qt="${i}" value="${esc(q.text)}" placeholder="Ответ" style="width:160px">` : `<textarea class="input" data-qt="${i}" style="min-height:80px">${esc(q.text)}</textarea>`}
      <div class="hint">${hints[q.kind]}</div></div>`).join('');
    qz.querySelectorAll('[data-qq]').forEach((x) => x.oninput = () => qState[x.dataset.qq].question = x.value);
    qz.querySelectorAll('[data-qt]').forEach((x) => x.oninput = () => qState[x.dataset.qt].text = x.value);
    qz.querySelectorAll('[data-rmq]').forEach((x) => x.onclick = () => { qState.splice(+x.dataset.rmq, 1); drawQ(); });
  };
  drawQ();
  m.querySelectorAll('[data-addq]').forEach((b) => b.onclick = () => { qState.push({ kind: b.dataset.addq, question: '', text: '' }); drawQ(); });
  const lf = m.querySelector('#lfiles');
  const drawFiles = () => {
    lf.innerHTML = files.length ? files.map((f, i) => `<div class="afile"><b>${esc(ext(f.name))}</b>
      <input class="input" data-ft="${i}" value="${esc(f.title)}" placeholder="Название для учеников">
      <small>${fmtSize(f.size)}</small><button class="linkbtn" data-frm="${i}">убрать</button></div>`).join('') : '<p class="muted" style="margin:0 0 8px">Файлов пока нет</p>';
    lf.querySelectorAll('[data-ft]').forEach((inp) => inp.oninput = () => { files[+inp.dataset.ft].title = inp.value; });
    lf.querySelectorAll('[data-frm]').forEach((b) => b.onclick = () => {
      const [f] = files.splice(+b.dataset.frm, 1);
      // только что загруженный удаляем сразу, сохранённый – при «Сохранить» (чтобы «Отмена» ничего не ломала)
      if (uploaded.includes(f.path)) { uploaded.splice(uploaded.indexOf(f.path), 1); sb.storage.from(BUCKET).remove([f.path]); } else toDelete.push(f.path);
      drawFiles();
    });
  };
  drawFiles();
  m.querySelector('#lfin').onchange = async (e) => {
    const list = [...e.target.files]; e.target.value = '';
    for (const file of list) {
      if (file.size > FILE_MAX_MB * 1024 * 1024) { toast(`«${file.name}» больше ${FILE_MAX_MB} МБ – сожми или раздели архив`); continue; }
      const path = `${lid}/${crypto.randomUUID().slice(0, 8)}-${safeName(file.name)}`;
      toast(`Загружаю «${file.name}»…`);
      const { error } = await sb.storage.from(BUCKET).upload(path, file, { contentType: file.type || 'application/octet-stream', upsert: false });
      if (error) { toast(`«${file.name}» не загрузился: ${error.message}`); continue; }
      uploaded.push(path);
      files.push({ title: file.name.replace(/\.[^.]+$/, ''), path, name: file.name, size: file.size });
      drawFiles();
    }
  };
  // закрыли без сохранения – убираем загруженное в этом окне
  const discard = () => { if (uploaded.length) sb.storage.from(BUCKET).remove(uploaded.splice(0)); };
  m.addEventListener('mousedown', (e) => { if (e.target === m) discard(); });
  m.querySelector('#lx').onclick = () => { discard(); m.remove(); };

  function buildQuiz() {
    return qState.map((q, i) => {
      if (!q.question.trim()) throw new Error(`Вопрос ${i + 1}: нет текста`);
      const lines = q.text.split('\n').map((s) => s.trim()).filter(Boolean);
      let options = [], answer;
      if (q.kind === 'single' || q.kind === 'multi') {
        options = lines.map((s) => s.replace(/^\*\s*/, ''));
        const right = lines.map((s, k) => s.startsWith('*') ? k : -1).filter((k) => k >= 0);
        if (options.length < 2) throw new Error(`Вопрос ${i + 1}: нужно минимум 2 варианта`);
        if (!right.length || (q.kind === 'single' && right.length > 1)) throw new Error(`Вопрос ${i + 1}: пометь ${q.kind === 'single' ? 'один правильный' : 'правильные'} вариант(ы) звёздочкой *`);
        answer = q.kind === 'single' ? right[0] : right;
      } else if (q.kind === 'order') {
        if (lines.length < 2) throw new Error(`Вопрос ${i + 1}: нужно минимум 2 шага`);
        // перемешиваем так, чтобы порядок не совпал с правильным
        let perm; do { perm = lines.map((_, k) => k).sort(() => Math.random() - 0.5); } while (perm.every((v, k) => v === k));
        options = perm.map((k) => lines[k]);
        answer = lines.map((_, k) => perm.indexOf(k));
      } else {
        answer = Number(q.text.replace(',', '.'));
        if (q.text.trim() === '' || isNaN(answer)) throw new Error(`Вопрос ${i + 1}: ответ должен быть числом`);
      }
      return { kind: q.kind, question: q.question.trim(), options, answer, sort: i + 1 };
    });
  }

  m.querySelector('#lok').onclick = async () => {
    const btn = m.querySelector('#lok');
    try {
      const chapters = m.querySelector('#lc').value.split('\n').map((s) => s.trim()).filter(Boolean).map((s) => {
        const mm = s.match(/^(\d{1,2}(?::\d{1,2}){1,2})\s+(.+)$/); if (!mm) throw new Error('Таймкод «' + s + '» – нужен формат «мм:сс Название»');
        return { t: parseT(mm[1]), title: mm[2] };
      }).sort((a, b) => a.t - b.t);
      const linkMats = m.querySelector('#lmat').value.split('\n').map((s) => s.trim()).filter(Boolean).map((s) => { const [title, url = ''] = s.split('|').map((x) => x.trim()); return { title, url }; });
      for (const x of linkMats) if (x.url && !/^https?:\/\//.test(x.url)) throw new Error('Ссылка материала должна начинаться с https://');
      const materials = [...files.map((f) => ({ title: (f.title || '').trim() || f.name, path: f.path, name: f.name, size: f.size })), ...linkMats];
      const row = { course_id: courseId, title: m.querySelector('#lt').value.trim(), description: m.querySelector('#ld').value.trim(),
        duration_min: +m.querySelector('#lm').value || null, sort: +m.querySelector('#ls').value || 0, published: m.querySelector('#lp').checked, is_free: m.querySelector('#lf').checked, chapters };
      if (!row.title) throw new Error('Укажи название урока');
      const vk = m.querySelector('#vk').value, vr = m.querySelector('#vr').value.trim();
      if (vk !== 'none' && !vr) throw new Error('Укажи id или ссылку на видео');
      if ((vk === 'vk' || vk === 'url') && !/^https:\/\//.test(vr)) throw new Error('Ссылка на видео должна начинаться с https://');
      const qs = buildQuiz();
      btn.disabled = true;
      let id = l?.id;
      if (l) { const { error } = await sb.from('lessons').update(row).eq('id', id); if (error) throw error; }
      else { const { data, error } = await sb.from('lessons').insert({ ...row, id: lid }).select('id').single(); if (error) throw error; id = data.id; }
      const cRow = { lesson_id: id, video_kind: vk, video_ref: vk === 'none' ? null : vr, materials, body: m.querySelector('#lb').value };
      { const { error } = await sb.from('lesson_content').upsert(cRow); if (error) throw error; }
      // тест: сохраняем заново, если менялся
      const changed = JSON.stringify(qState.map((q) => [q.kind, q.question, q.text])) !== JSON.stringify(quiz.map((q) => [q.kind, q.question, toText(q)]));
      if (changed) {
        { const { error } = await sb.from('quiz_questions').delete().eq('lesson_id', id); if (error) throw error; }
        if (qs.length) { const { error } = await sb.from('quiz_questions').insert(qs.map((q) => ({ ...q, lesson_id: id }))); if (error) throw error; }
      }
      uploaded.length = 0;
      if (toDelete.length) await sb.storage.from(BUCKET).remove(toDelete);
      m.remove(); toast('Урок сохранён'); await reload(); rerender();
    } catch (e) { toast(e.message || 'Ошибка сохранения'); btn.disabled = false; }
  };
  m.querySelector('#ldel')?.addEventListener('click', async () => {
    if (!confirm('Удалить урок вместе с тестом и прогрессом учеников по нему? Это нельзя отменить.')) return;
    const { error } = await sb.from('lessons').delete().eq('id', l.id);
    if (error) return toast('Ошибка: ' + error.message);
    const { data: left } = await sb.storage.from(BUCKET).list(l.id, { limit: 1000 });
    const paths = [...(left || []).map((o) => `${l.id}/${o.name}`), ...uploaded];
    if (paths.length) await sb.storage.from(BUCKET).remove(paths);
    m.remove(); toast('Урок удалён'); await reload(); rerender();
  });
}

// ── ученики и доступ ────────────────────────────────────
async function studentsTab(box) {
  box.innerHTML = '<div class="muted">Загрузка…</div>';
  const [p, g, pr, ev] = await Promise.all([
    sb.from('profiles').select('*').order('created_at', { ascending: false }),
    sb.from('product_access').select('*'),
    sb.from('lesson_progress').select('user_id').eq('completed', true),
    sb.from('login_events').select('*').order('created_at', { ascending: false }).limit(2000),
  ]);
  const logins = new Map(); (ev.data || []).forEach((x) => { if (!logins.has(x.user_id)) logins.set(x.user_id, []); logins.get(x.user_id).push(x); });
  if (p.error) { box.innerHTML = '<div class="empty-state">Не удалось загрузить учеников</div>'; return; }
  const { data: prods } = await sb.from('products').select('id,title,active').order('sort');
  const pname = new Map((prods || []).map((x) => [x.id, x.title]));
  const grants = new Map(); (g.data || []).forEach((x) => { if (!grants.has(x.user_id)) grants.set(x.user_id, []); grants.get(x.user_id).push(x); });
  const activeOf = (uid) => (grants.get(uid) || []).filter((x) => live(x.active_until));
  const until = (x) => /infinity/i.test(String(x.active_until)) ? 'навсегда' : 'до ' + new Date(x.active_until).toLocaleDateString('ru-RU');
  const done = new Map(); (pr.data || []).forEach((x) => done.set(x.user_id, (done.get(x.user_id) || 0) + 1));
  const total = S.lessons.filter((l) => l.published).length;
  const now = Date.now();
  const draw = (filter = '') => {
    const list = p.data.filter((u) => !filter || ((u.email || '') + ' ' + (u.name || '') + ' ' + (u.telegram_username || '')).toLowerCase().includes(filter.toLowerCase()));
    box.querySelector('#tb').innerHTML = list.map((u) => {
      const act = activeOf(u.id);
      return `<tr><td><b>${esc(u.name || '')}</b> <button class="linkbtn" data-look="${u.id}" title="Открыть кабинет глазами этого ученика">👁</button><div class="muted" style="font-size:13px">${esc(u.email || '')}${u.telegram_id ? `${u.email ? ' · ' : ''}<span style="color:#2aabee">TG${u.telegram_username ? ' @' + esc(u.telegram_username) : ''}</span>` : ''}</div></td>
        <td>${u.role === 'admin' ? '<span class="tag free">админ – всё открыто</span>' : act.length ? act.map((x) => `<div style="white-space:nowrap"><span style="color:var(--ok)">${esc(pname.get(x.product_id) || 'продукт')}</span> <span class="muted" style="font-size:12px">${until(x)} · ${esc(x.source)}</span> <button class="linkbtn" data-revoke="${u.id}|${x.product_id}" title="Закрыть доступ">✕</button></div>`).join('') : '<span class="muted">нет</span>'}</td>
        <td>${done.get(u.id) || 0} / ${total}</td>
        <td>${(() => { const L = logins.get(u.id); if (!L) return '<span class="muted">–</span>';
          const ips = new Set(L.map((x) => x.ip)).size;
          return `<button class="linkbtn" data-ips="${u.id}" style="text-decoration:none;color:var(--text);text-align:left"><b>${esc(L[0].ip || '?')}</b><div class="muted" style="font-size:12px">${new Date(L[0].created_at).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · ${L[0].method === 'telegram' ? 'TG' : 'пароль'}${ips > 1 ? ` · <span style="color:${ips > 3 ? 'var(--danger)' : 'var(--muted)'}">${ips} IP</span>` : ''}</div></button>`; })()}</td>
        <td>${(prods || []).length ? `<div class="row"><select class="input" data-prod="${u.id}" style="width:auto;padding:6px 10px">${prods.map((x) => `<option value="${x.id}">${esc(x.title)}${x.active ? '' : ' (архив)'}</option>`).join('')}</select>
          <select class="input" data-days="${u.id}" style="width:auto;padding:6px 10px"><option value="1">+1 мес</option><option value="3">+3 мес</option><option value="12">+12 мес</option><option value="0">навсегда</option></select>
          <button class="btn sm" data-grant="${u.id}">Выдать</button></div>` : '<span class="muted" style="font-size:13px">создай продукт</span>'}</td></tr>`;
    }).join('') || '<tr><td colspan="5" class="muted">Никого не нашли</td></tr>';
    box.querySelectorAll('[data-grant]').forEach((b) => b.onclick = async () => {
      const uid = b.dataset.grant; const months = +box.querySelector(`[data-days="${uid}"]`).value; const pid = box.querySelector(`[data-prod="${uid}"]`).value;
      const list = grants.get(uid) || []; const cur = list.find((x) => x.product_id === pid);
      let au; if (months === 0) au = 'infinity'; else { if (cur && /infinity/i.test(String(cur.active_until))) return toast('У ученика уже доступ навсегда'); const d = new Date(Math.max(cur ? new Date(cur.active_until).getTime() : 0, Date.now())); d.setMonth(d.getMonth() + months); au = d.toISOString(); }
      const row = { user_id: uid, product_id: pid, active_until: au, source: 'manual', updated_at: new Date().toISOString() };
      const { data: saved, error } = await sb.from('product_access').upsert(row).select().single(); if (error) return toast('Ошибка: ' + error.message);
      grants.set(uid, [...list.filter((x) => x.product_id !== pid), saved]); toast(`Доступ к «${pname.get(pid)}» выдан ${months ? 'на ' + months + ' мес' : 'навсегда'}`); draw(box.querySelector('#sf').value);
    });
    box.querySelectorAll('[data-look]').forEach((b) => b.onclick = () => openViewAs(p.data.find((x) => x.id === b.dataset.look)));
    box.querySelectorAll('[data-ips]').forEach((b) => b.onclick = () => {
      const L = logins.get(b.dataset.ips) || []; const u = p.data.find((x) => x.id === b.dataset.ips);
      const bg = document.createElement('div'); bg.className = 'modal-bg';
      bg.innerHTML = `<div class="modal"><h2>Входы: ${esc(u?.name || '')}</h2><p class="muted">Разных IP: ${new Set(L.map((x) => x.ip)).size}. Много разных IP за короткое время – повод проверить, не делится ли ученик доступом.</p>
        <div style="overflow:auto;max-height:60vh"><table class="table"><thead><tr><th>Когда</th><th>IP</th><th>Способ</th><th>Устройство</th></tr></thead><tbody>${L.slice(0, 50).map((x) => `<tr><td>${new Date(x.created_at).toLocaleString('ru-RU')}</td><td><b>${esc(x.ip || '?')}</b></td><td>${x.method === 'telegram' ? 'Telegram' : 'пароль'}</td><td class="muted" style="font-size:12px;max-width:260px">${esc((x.user_agent || '').slice(0, 120))}</td></tr>`).join('')}</tbody></table></div>
        <div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn ghost sm">Закрыть</button></div></div>`;
      bg.querySelector('button.btn').onclick = () => bg.remove(); bg.addEventListener('mousedown', (e) => { if (e.target === bg) bg.remove(); });
      document.body.appendChild(bg);
    });
    box.querySelectorAll('[data-revoke]').forEach((b) => b.onclick = async () => {
      const [uid, pid] = b.dataset.revoke.split('|');
      if (!confirm(`Закрыть доступ к «${pname.get(pid)}» сейчас?`)) return;
      const { data: saved, error } = await sb.from('product_access').update({ active_until: new Date().toISOString(), updated_at: new Date().toISOString(), note: 'закрыт вручную' }).eq('user_id', uid).eq('product_id', pid).select().single();
      if (error) return toast('Ошибка: ' + error.message);
      grants.set(uid, [...(grants.get(uid) || []).filter((x) => x.product_id !== pid), saved]); toast('Доступ закрыт'); draw(box.querySelector('#sf').value);
    });
  };
  const activeN = p.data.filter((u) => activeOf(u.id).length).length;
  box.innerHTML = `<div class="stats" style="margin-top:0;margin-bottom:16px"><div class="stat"><b>${p.data.length}</b><span>зарегистрировано</span></div><div class="stat"><b>${activeN}</b><span>с активным доступом</span></div><div class="stat"><b>${total}</b><span>уроков опубликовано</span></div></div>
    <input class="input" id="sf" placeholder="Поиск по почте или имени" style="max-width:360px;margin-bottom:12px">
    <div style="overflow:auto"><table class="table"><thead><tr><th>Ученик</th><th>Доступ</th><th>Пройдено</th><th>Последний вход</th><th></th></tr></thead><tbody id="tb"></tbody></table></div>
    <p class="hint">Доступ выдаётся к продукту и открывает его курсы. Оплаты из Prodamus и GetCourse продлевают доступ сами; здесь – ручная выдача и закрытие (✕).</p>`;
  box.querySelector('#sf').oninput = (e) => draw(e.target.value);
  draw();
}

// ── подключения: Telegram-бот ──────────────────────────
async function settingsTab(box) {
  box.innerHTML = '<div class="muted">Проверяю бота…</div>';
  let st; try { st = await callFn('tg-auth', { action: 'status' }); } catch (e) { box.innerHTML = `<div class="empty-state">${esc(e.message)}</div>`; return; }
  const ok = st.token && st.webhook;
  box.innerHTML = `<div class="panel"><div class="row" style="justify-content:space-between"><h3>Вход через Telegram</h3>
      <span class="tag ${ok ? 'free' : ''}">${ok ? 'работает' : st.token ? 'бот не подключён' : 'нет токена'}</span></div>
    ${st.bot ? `<p class="muted">Бот: <a href="https://t.me/${esc(st.bot)}" target="_blank" rel="noopener" style="text-decoration:underline">@${esc(st.bot)}</a></p>` : ''}
    ${st.last_error ? `<p style="color:var(--danger);font-size:13px">Последняя ошибка Telegram: ${esc(st.last_error)}</p>` : ''}
    ${!st.token ? `<ol class="muted" style="padding-left:18px;line-height:1.8">
      <li>В Telegram открой @BotFather → /newbot, придумай имя и ник бота.</li>
      <li>Скопируй токен бота. В чат и в файлы его не вставляй.</li>
      <li>Supabase → проект platforma-infobiz → Edge Functions → Secrets → добавь <b>TELEGRAM_BOT_TOKEN</b> со значением токена.</li>
      <li>Вернись сюда и нажми «Подключить бота».</li></ol>` : ''}
    ${st.token ? `<p class="muted" style="margin-top:10px">Мини-апп: ${st.miniapp ? '<b>кнопка «Открыть» в чате с ботом включена</b>' : 'кнопка «Открыть» в чате с ботом ещё не включена – нажми кнопку ниже'}</p>` : ''}
    <button class="btn sm" id="tgsetup" ${st.token ? '' : 'disabled'}>${ok && st.miniapp === false ? 'Включить мини-апп' : ok ? 'Переподключить бота' : 'Подключить бота'}</button></div>`;
  box.querySelector('#tgsetup').onclick = async (e) => {
    e.target.disabled = true;
    try { const r = await callFn('tg-auth', { action: 'setup' }); toast(r.ok ? 'Бот и мини-апп подключены' : (r.message || 'Не получилось')); }
    catch (x) { toast(x.message); }
    settingsTab(box);
  };
}

// ── оплаты: ключи, тарифы, журнал платежей ─────────────
const PAY_STATUS = { applied: ['доступ выдан', 'free'], pending: ['ждёт регистрации', ''], unmatched: ['тариф или ученик не найден', 'warn'], ignored: ['не оплачен', ''], underpaid: ['оплачено меньше цены', 'warn'], refunded: ['возврат – доступ снят', 'warn'] };
async function payTab(box) {
  box.innerHTML = '<div class="muted">Загрузка…</div>';
  const [st, tr, pay] = await Promise.all([sb.rpc('pay_settings_status'), sb.from('products').select('id,title'), sb.from('payments').select('*').order('created_at', { ascending: false }).limit(100)]);
  if (st.error || tr.error) { box.innerHTML = '<div class="empty-state">Не удалось загрузить настройки оплат</div>'; return; }
  const hook = CONFIG.supabaseUrl + '/functions/v1/pay-webhook';
  const gcUrl = `${hook}?p=getcourse&token=${st.data.getcourse_token}&id={object.id}&email={object.user.email}&offer={object.positions}&sum={object.cost_money_value}&status={object.status}`;
  const users = new Map(); const ids = [...new Set((pay.data || []).map((x) => x.user_id).filter(Boolean))];
  if (ids.length) { const { data } = await sb.from('profiles').select('id,name,email,telegram_username').in('id', ids); (data || []).forEach((u) => users.set(u.id, u)); }
  const pnames = new Map((tr.data || []).map((x) => [x.id, x.title]));
  box.innerHTML = `
    <div class="panel"><div class="row" style="justify-content:space-between"><h3>Prodamus</h3><span class="tag ${st.data.prodamus_secret ? 'free' : ''}">${st.data.prodamus_secret ? 'ключ сохранён' : 'нет ключа'}</span></div>
      <p class="muted" style="font-size:14px;margin:10px 0">Prodamus → Настройки → «URL для уведомлений» – вставь адрес ниже. Секретный ключ возьми там же и сохрани здесь (в чат его не присылай).</p>
      <div class="row"><input class="input" readonly value="${esc(hook)}?p=prodamus" style="flex:1"><button class="btn ghost sm" data-copy="${esc(hook)}?p=prodamus">Копировать</button></div>
      <div class="row" style="margin-top:10px"><input class="input" id="pdkey" type="password" autocomplete="off" placeholder="${st.data.prodamus_secret ? 'Ключ сохранён – введи новый, чтобы заменить' : 'Секретный ключ Prodamus'}" style="flex:1"><button class="btn sm" id="pdsave">Сохранить ключ</button></div></div>
    <div class="panel"><div class="row" style="justify-content:space-between"><h3>GetCourse</h3><span class="tag free">готово к подключению</span></div>
      <p class="muted" style="font-size:14px;margin:10px 0">GetCourse → Процессы → новый процесс по заказам, условие «Заказ оплачен» → операция «Вызвать URL» → вставь адрес ниже. Ученик получит доступ по почте из заказа (сразу или после регистрации на платформе с этой почтой). Чтобы возвраты снимали доступ сами – сделай второй процесс с условием «Статус заказа: Отменен» (или «Ожидает возврата») и тем же адресом.</p>
      <div class="row"><input class="input" readonly value="${esc(gcUrl)}" style="flex:1;font-size:12px"><button class="btn ghost sm" data-copy="${esc(gcUrl)}">Копировать</button></div>
      <button class="linkbtn" id="gcnew" style="margin-top:10px">Сменить токен (старый адрес перестанет работать)</button></div>
    <div class="panel"><h3>Последние оплаты</h3>
      <div style="overflow:auto;margin-top:10px"><table class="table"><thead><tr><th>Когда</th><th>Касса</th><th>Кто</th><th>Продукт</th><th>Сумма</th><th>Статус</th><th></th></tr></thead><tbody>
      ${(pay.data || []).map((x) => { const u = users.get(x.user_id); const s = PAY_STATUS[x.status] || [x.status, ''];
        return `<tr><td>${new Date(x.created_at).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td><td>${x.provider === 'prodamus' ? 'Prodamus' : 'GetCourse'}</td>
          <td>${u ? `<b>${esc(u.name || '')}</b><div class="muted" style="font-size:12px">${esc(u.email || (u.telegram_username ? '@' + u.telegram_username : ''))}</div>` : esc(x.email || '–')}</td>
          <td>${esc(pnames.get(x.product_id) || x.product || '–')}${x.months != null && x.status !== 'unmatched' ? `<div class="muted" style="font-size:12px">${x.months ? x.months + ' мес' : 'навсегда'}</div>` : ''}</td><td>${x.amount != null ? Number(x.amount).toLocaleString('ru-RU') + ' ₽' : '–'}</td>
          <td><span class="tag ${s[1] === 'free' ? 'free' : ''}" ${s[1] === 'warn' ? 'style="color:var(--danger)"' : ''}>${s[0]}</span></td>
          <td>${['applied', 'pending', 'underpaid'].includes(x.status) ? `<button class="linkbtn" data-refund="${x.id}">Возврат</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="7" class="muted">Оплат пока не было</td></tr>'}
      </tbody></table></div>
      <p class="hint">«Тариф или ученик не найден» – проверь название тарифа в кассе и выдай доступ вручную во вкладке «Ученики и доступ». Возврат через кассу снимает доступ сам; если касса не сообщила – нажми «Возврат» у оплаты.</p></div>`;
  box.querySelectorAll('[data-refund]').forEach((b) => b.onclick = async () => {
    const x = (pay.data || []).find((p) => p.id === b.dataset.refund);
    if (!confirm(`Отметить возврат${x?.months ? ' и забрать у ученика ' + x.months + ' мес доступа' : ''}? Деньги вернуть нужно в самой кассе.`)) return;
    const { data, error } = await sb.rpc('admin_refund_payment', { p_id: b.dataset.refund });
    if (error) return toast('Ошибка: ' + error.message);
    toast(data?.until ? 'Доступ теперь до ' + new Date(data.until).toLocaleDateString('ru-RU') : 'Возврат отмечен'); payTab(box);
  });
  box.querySelectorAll('[data-copy]').forEach((b) => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.copy); toast('Скопировано'); } catch { toast('Не удалось скопировать – выдели и скопируй вручную'); } });
  box.querySelector('#pdsave').onclick = async () => {
    const v = box.querySelector('#pdkey').value.trim(); if (!v) return toast('Вставь ключ');
    const { error } = await sb.rpc('set_pay_setting', { p_key: 'prodamus_secret', p_value: v });
    if (error) return toast('Ошибка: ' + error.message); toast('Ключ сохранён'); payTab(box);
  };
  box.querySelector('#gcnew').onclick = async () => {
    if (!confirm('Сменить токен GetCourse? Адрес в процессе GetCourse придётся заменить.')) return;
    const v = [...crypto.getRandomValues(new Uint8Array(18))].map((b) => b.toString(16).padStart(2, '0')).join('');
    const { error } = await sb.rpc('set_pay_setting', { p_key: 'getcourse_token', p_value: v });
    if (error) return toast('Ошибка: ' + error.message); toast('Токен сменён'); payTab(box);
  };
}

// ── продукты: курсы, тарифы, страница оплаты, архив ─────
const term = (t) => t.months === 0 ? 'навсегда' : t.months + ' мес';
const billingName = (t) => t.billing === 'recurring' ? `подписка, списание раз в ${t.months} мес` : 'разовая оплата';
async function productsTab(box) {
  box.innerHTML = '<div class="muted">Загрузка…</div>';
  const [pr, pc, tr, pa] = await Promise.all([sb.from('products').select('*').order('sort').order('created_at'), sb.from('product_courses').select('*'),
    sb.from('tariffs').select('*').not('product_id', 'is', null).order('sort'), sb.from('product_access').select('product_id,active_until')]);
  const err = [pr, pc, tr, pa].find((r) => r.error); if (err) { box.innerHTML = `<div class="empty-state">Не удалось загрузить продукты: ${esc(err.error.message)}</div>`; return; }
  const now = Date.now();
  const coursesOf = (id) => pc.data.filter((x) => x.product_id === id).map((x) => S.courses.find((c) => c.id === x.course_id)).filter(Boolean);
  const tariffsOf = (id) => tr.data.filter((t) => t.product_id === id);
  const buyers = (id) => pa.data.filter((a) => a.product_id === id && live(a.active_until)).length;
  const payUrl = (id) => location.origin + location.pathname + '#/pay/' + id;
  const joinUrl = (p) => location.origin + location.pathname + '#/join/' + p.slug;
  const card = (p) => `<div class="panel" ${p.active ? '' : 'style="opacity:.75"'}>
    <div class="row" style="justify-content:space-between;align-items:flex-start"><div><h3 style="font-family:var(--display)">${esc(p.title)}</h3>
      <div class="muted" style="font-size:13px">${p.active ? 'Продаётся' : 'В архиве – не продаётся, купившие сохраняют доступ'} · активных учеников: ${buyers(p.id)}</div></div>
      <div class="row"><button class="btn sm" data-page="${p.id}">${p.slug ? 'Страница' : '+ Страница оплаты'}</button><button class="btn ghost sm" data-ep="${p.id}">Изменить</button><button class="btn ghost sm" data-arch="${p.id}">${p.active ? 'В архив' : 'Вернуть из архива'}</button></div></div>
    ${p.description ? `<p class="muted" style="font-size:14px;margin:10px 0 0">${esc(p.description)}</p>` : ''}
    <div style="margin-top:12px"><span class="muted" style="font-size:13px">Открывает курсы: </span>${coursesOf(p.id).map((c) => `<span class="tag" style="margin:2px">${esc(c.title)}</span>`).join('') || '<span style="color:var(--danger);font-size:13px">курсы не выбраны – покупка ничего не откроет</span>'}</div>
    <div class="adm-list" style="margin-top:12px">${tariffsOf(p.id).map((t) => `<div class="adm-item"><div><b>${esc(t.title)}</b><div class="sub">${t.price ? t.price.toLocaleString('ru-RU') + ' ₽' : 'цена не указана'} · ${term(t)} · ${billingName(t)} · ${t.provider === 'prodamus' ? 'Prodamus' : 'GetCourse'}${t.region === 'ru' ? ' · для России' : t.region === 'world' ? ' · из-за рубежа' : ''}${t.currency && t.currency !== 'RUB' ? ' · ' + t.currency : ''}${t.active ? '' : ' · скрыт'}${t.billing === 'recurring' && t.provider === 'prodamus' && !t.prodamus_subscription_id ? ' · <span style="color:var(--danger)">нет id подписки Prodamus</span>' : ''}</div></div><button class="btn ghost sm" data-et="${t.id}">Изменить</button></div>`).join('') || '<div class="adm-item muted">Тарифов нет – ученик не сможет купить</div>'}</div>
    <div class="row" style="margin-top:12px;flex-wrap:wrap"><button class="btn sm" data-nt="${p.id}">+ Тариф</button>
      ${p.active ? (p.slug ? `<input class="input" readonly value="${esc(joinUrl(p))}" style="flex:1;min-width:220px;font-size:12px"><button class="btn ghost sm" data-copy="${esc(joinUrl(p))}">Копировать ссылку</button><a class="btn ghost sm" href="#/join/${esc(p.slug)}" target="_blank">Открыть</a>`
        : `<input class="input" readonly value="${esc(payUrl(p.id))}" style="flex:1;min-width:220px;font-size:12px"><button class="btn ghost sm" data-copy="${esc(payUrl(p.id))}">Копировать ссылку для учеников</button>`) : ''}</div>
    ${p.active && !p.slug ? '<p class="hint" style="margin:8px 0 0">Сделай страницу оплаты – по её ссылке новый человек сам зарегистрируется и оплатит за один экран.</p>' : ''}</div>`;
  const act = pr.data.filter((p) => p.active), arch = pr.data.filter((p) => !p.active);
  box.innerHTML = `<div class="row" style="margin-bottom:16px;justify-content:space-between"><button class="btn sm" id="newp">+ Продукт</button><span class="hint" style="margin:0">Продукт открывает свои курсы. Тарифы – варианты покупки: разовая (курс) или подписка с автосписанием (клуб).</span></div>
    ${act.map(card).join('') || '<div class="empty-state">Продуктов пока нет. Создай первый – например, курс или клуб по подписке.</div>'}
    ${arch.length ? `<details style="margin-top:20px"><summary class="muted" style="cursor:pointer">Архив (${arch.length})</summary><div style="margin-top:12px">${arch.map(card).join('')}</div></details>` : ''}`;
  const again = () => productsTab(box);
  box.querySelector('#newp').onclick = () => productModal(null, [], again);
  box.querySelectorAll('[data-ep]').forEach((b) => b.onclick = () => productModal(pr.data.find((p) => p.id === b.dataset.ep), coursesOf(b.dataset.ep).map((c) => c.id), again));
  box.querySelectorAll('[data-arch]').forEach((b) => b.onclick = async () => {
    const p = pr.data.find((x) => x.id === b.dataset.arch);
    if (p.active && !confirm(`Убрать «${p.title}» в архив? Продажи остановятся, ссылка на оплату перестанет работать. У купивших доступ сохранится.`)) return;
    const { error } = await sb.from('products').update({ active: !p.active }).eq('id', p.id);
    if (error) return toast('Ошибка: ' + error.message); toast(p.active ? 'Продукт в архиве' : 'Продукт снова продаётся'); again();
  });
  box.querySelectorAll('[data-nt]').forEach((b) => b.onclick = () => tariffModal(null, b.dataset.nt, again));
  box.querySelectorAll('[data-page]').forEach((b) => b.onclick = () => pageBuilder(box, pr.data.find((p) => p.id === b.dataset.page), coursesOf(b.dataset.page), tariffsOf(b.dataset.page).filter((t) => t.active), pr.data, again));
  box.querySelectorAll('[data-et]').forEach((b) => { const t = tr.data.find((x) => x.id === b.dataset.et); b.onclick = () => tariffModal(t, t.product_id, again); });
  box.querySelectorAll('[data-copy]').forEach((b) => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.copy); toast('Скопировано'); } catch { toast('Не удалось скопировать – выдели и скопируй вручную'); } });
}

function productModal(p, courseIds, done) {
  const m = modal(`<h2>${p ? 'Продукт' : 'Новый продукт'}</h2>
    <div class="field"><label>Название</label><input class="input" id="pt" value="${esc(p?.title || '')}" placeholder="Например, Клуб «LUSHER» или Курс «Агенты для YouTube»"></div>
    <div class="field"><label>Описание для страницы оплаты</label><textarea class="input" id="pd" rows="3" placeholder="Что получит ученик">${esc(p?.description || '')}</textarea></div>
    <div class="field"><label>Какие курсы открывает</label><div style="display:grid;gap:8px">${S.courses.map((c) => `<label class="check"><input type="checkbox" data-pc="${c.id}" ${courseIds.includes(c.id) ? 'checked' : ''}> ${esc(c.title)}${c.published ? '' : ' <span class="muted">(черновик)</span>'}</label>`).join('') || '<span class="muted">Курсов пока нет</span>'}</div></div>
    <div class="row"><div class="field"><label>Порядок</label><input class="input" type="number" id="ps" value="${p?.sort ?? 0}" style="width:90px"></div>
      <label class="check" style="margin-top:18px"><input type="checkbox" id="pa" ${p?.active ?? true ? 'checked' : ''}> Продаётся (выключи – уйдёт в архив)</label></div>
    <div class="row" style="justify-content:space-between;margin-top:16px">${p ? '<button class="btn danger sm" id="pdel">Удалить</button>' : '<span></span>'}<div class="row"><button class="btn ghost sm" id="px">Отмена</button><button class="btn sm" id="pok">Сохранить</button></div></div>`);
  m.querySelector('#px').onclick = () => m.remove();
  m.querySelector('#pok').onclick = async () => {
    const row = { title: m.querySelector('#pt').value.trim(), description: m.querySelector('#pd').value.trim() || null, sort: +m.querySelector('#ps').value || 0, active: m.querySelector('#pa').checked };
    if (!row.title) return toast('Укажи название');
    const res = p ? await sb.from('products').update(row).eq('id', p.id).select('id').single() : await sb.from('products').insert(row).select('id').single();
    if (res.error) return toast('Ошибка: ' + res.error.message);
    const id = res.data.id; const want = [...m.querySelectorAll('[data-pc]')].filter((x) => x.checked).map((x) => x.dataset.pc);
    const del = courseIds.filter((c) => !want.includes(c)), add = want.filter((c) => !courseIds.includes(c));
    if (del.length) { const { error } = await sb.from('product_courses').delete().eq('product_id', id).in('course_id', del); if (error) return toast('Ошибка: ' + error.message); }
    if (add.length) { const { error } = await sb.from('product_courses').insert(add.map((c) => ({ product_id: id, course_id: c }))); if (error) return toast('Ошибка: ' + error.message); }
    m.remove(); toast('Продукт сохранён'); done();
  };
  m.querySelector('#pdel')?.addEventListener('click', async () => {
    if (!confirm('Удалить продукт вместе с его тарифами? Если продукт уже покупали – удалить нельзя, убери его в архив.')) return;
    const { error } = await sb.from('products').delete().eq('id', p.id);
    if (error) return toast(/foreign key|violates/i.test(error.message) ? 'У продукта есть покупатели – убери его в архив' : 'Ошибка: ' + error.message);
    m.remove(); toast('Продукт удалён'); done();
  });
}

function tariffModal(t, productId, done) {
  const m = modal(`<h2>${t ? 'Тариф' : 'Новый тариф'}</h2>
    <div class="field"><label>Название для ученика</label><input class="input" id="tt" value="${esc(t?.title || '')}" placeholder="Например, Месяц в клубе или Курс навсегда"></div>
    <div class="row"><div class="field"><label>Оплата</label><select class="input" id="tb">${[['once', 'Разовая'], ['recurring', 'Подписка с автосписанием']].map(([k, n]) => `<option value="${k}" ${(t?.billing || 'once') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="field"><label id="tml">Доступ, мес</label><input class="input" type="number" min="0" id="tm" value="${t?.months ?? 1}" style="width:110px"></div>
      <label class="check" id="tfw" style="margin-top:18px"><input type="checkbox" id="tf" ${t?.months === 0 ? 'checked' : ''}> Навсегда</label></div>
    <div class="row"><div class="field"><label>Цена, ₽</label><input class="input" type="number" min="0" id="tp" value="${t?.price ?? ''}" style="width:140px"></div>
      <div class="field"><label>Касса</label><select class="input" id="tv">${[['prodamus', 'Prodamus'], ['getcourse', 'GetCourse']].map(([k, n]) => `<option value="${k}" ${t?.provider === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="field"><label>Порядок</label><input class="input" type="number" id="ts" value="${t?.sort ?? 0}" style="width:90px"></div></div>
    <div class="row"><div class="field"><label>Для кого</label><select class="input" id="tr">${[['any', 'Для всех'], ['ru', 'Оплата из России'], ['world', 'Оплата из-за рубежа']].map(([k, n]) => `<option value="${k}" ${(t?.region || 'any') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="field" id="tcw"><label>Валюта</label><select class="input" id="tc">${[['RUB', '₽ рубли'], ['USD', '$ доллары'], ['EUR', '€ евро']].map(([k, n]) => `<option value="${k}" ${(t?.currency || 'RUB') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>
    <div class="hint" style="margin:-6px 0 12px">Есть тарифы и для России, и для зарубежа – на странице оплаты появится выбор «Откуда оплачиваешь». Prodamus – только в рублях; доллары и евро – для GetCourse.</div>
    <div class="field" id="tsubw"><label>ID подписки в Prodamus</label><input class="input" id="tsub" value="${esc(t?.prodamus_subscription_id || '')}" placeholder="Prodamus → Подписки → создай подписку с той же ценой и периодом → её номер">
      <span class="hint">Автосписания Prodamus делает сам по своей подписке; платформа продлевает доступ на каждое списание.</span></div>
    <div class="field"><label>Ссылка на оплату</label><input class="input" id="tu" value="${esc(t?.pay_url || '')}" placeholder="Prodamus: https://maxlusher.payform.ru/ · GetCourse: ссылка на страницу оффера"></div>
    <div class="field" id="tnw"><label>Как называется в кассе</label><input class="input" id="tn" value="${esc(t?.match_name || '')}" placeholder="Название товара в Prodamus или название оффера в GetCourse"><span class="hint">Для Prodamus можно оставить пустым – ссылка с платформы сама передаст название тарифа.</span></div>
    <label class="check"><input type="checkbox" id="ta" ${t?.active ?? true ? 'checked' : ''}> Показывать ученикам</label>
    <div class="row" style="justify-content:space-between;margin-top:16px">${t ? '<button class="btn danger sm" id="tdel">Удалить</button>' : '<span></span>'}<div class="row"><button class="btn ghost sm" id="tx">Отмена</button><button class="btn sm" id="tok">Сохранить</button></div></div>`);
  const sync = () => {
    const rec = m.querySelector('#tb').value === 'recurring', pd = m.querySelector('#tv').value === 'prodamus';
    if (rec) m.querySelector('#tf').checked = false;
    m.querySelector('#tfw').style.display = rec ? 'none' : '';
    m.querySelector('#tml').textContent = rec ? 'Списание раз в, мес' : 'Доступ, мес';
    m.querySelector('#tm').disabled = m.querySelector('#tf').checked;
    m.querySelector('#tsubw').style.display = rec && pd ? '' : 'none';
    if (pd) m.querySelector('#tc').value = 'RUB';
    m.querySelector('#tcw').style.display = pd ? 'none' : '';
  };
  ['#tb', '#tv', '#tf'].forEach((q) => m.querySelector(q).onchange = sync); sync();
  if (!t) m.querySelector('#tu').value = 'https://maxlusher.payform.ru/';
  m.querySelector('#tx').onclick = () => m.remove();
  m.querySelector('#tok').onclick = async () => {
    const billing = m.querySelector('#tb').value, forever = billing === 'once' && m.querySelector('#tf').checked;
    const row = { product_id: productId, title: m.querySelector('#tt').value.trim(), billing, months: forever ? 0 : (+m.querySelector('#tm').value || 0), price: +m.querySelector('#tp').value || 0,
      provider: m.querySelector('#tv').value, prodamus_subscription_id: billing === 'recurring' ? (m.querySelector('#tsub').value.trim() || null) : null,
      pay_url: m.querySelector('#tu').value.trim() || null, match_name: m.querySelector('#tn').value.trim() || null, sort: +m.querySelector('#ts').value || 0, region: m.querySelector('#tr').value, currency: m.querySelector('#tc').value, active: m.querySelector('#ta').checked };
    if (!row.title) return toast('Укажи название'); if (!forever && row.months < 1) return toast('Срок – от 1 месяца');
    if (row.pay_url && !/^https:\/\//.test(row.pay_url)) return toast('Ссылка должна начинаться с https://');
    if (billing === 'recurring' && row.provider === 'prodamus' && !row.prodamus_subscription_id) return toast('Для подписки укажи ID подписки в Prodamus');
    const { error } = t ? await sb.from('tariffs').update(row).eq('id', t.id) : await sb.from('tariffs').insert(row);
    if (error) return toast('Ошибка: ' + error.message); m.remove(); toast('Тариф сохранён'); done();
  };
  m.querySelector('#tdel')?.addEventListener('click', async () => {
    if (!confirm('Удалить тариф? Прошлые оплаты останутся в журнале.')) return;
    const { error } = await sb.from('tariffs').delete().eq('id', t.id);
    if (error) return toast('Ошибка: ' + error.message); m.remove(); toast('Тариф удалён'); done();
  });
}

// ── конструктор страницы оплаты продукта ─────────────────
export const slugify = (t) => String(t || '').toLowerCase().split('').map((c) => TR[c] ?? c).join('').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'product';
export function pageBuilder(box, p, courses, tariffs, all, back) {
  const pg = pageOf(p); let slug = p.slug || slugify(p.title);
  const tl = tariffs.map((t) => ({ ...t })); // рабочая копия: цены и названия правятся прямо здесь
  const st = { tariff: 0, region: 'ru', mode: 'signup', preview: true, edit: true, phone: false };
  const inp = (k, label, ph = '', hint = '') => `<label class="lbl">${label}</label><input class="input" data-k="${k}" value="${esc(pg[k])}" placeholder="${esc(ph)}">${hint ? `<div class="hint">${hint}</div>` : ''}`;
  const area = (k, label, ph, hint = '') => `<label class="lbl">${label}</label><textarea class="input" data-k="${k}" rows="5" placeholder="${esc(ph)}">${esc((pg[k] || []).join('\n'))}</textarea>${hint ? `<div class="hint">${hint}</div>` : ''}`;
  const upl = (k, id) => `<div class="row" style="gap:6px"><input class="input" data-k="${k}" value="${esc(pg[k])}" placeholder="https://… или загрузи файл"><label class="btn ghost sm" style="cursor:pointer">Загрузить<input type="file" id="${id}" accept="image/png,image/jpeg,image/webp,image/gif" hidden></label>${pg[k] ? '' : ''}<button type="button" class="btn ghost sm" data-clear="${k}" title="Убрать">×</button></div>`;
  const chk = (k, label) => `<label class="row" style="gap:8px;margin:6px 0"><input type="checkbox" data-k="${k}" ${pg[k] ? 'checked' : ''}> ${label}</label>`;
  box.innerHTML = `<div class="row" style="justify-content:space-between;margin-bottom:14px;flex-wrap:wrap;gap:10px"><div><button class="btn ghost sm" id="pbback">← Продукты</button>
      <b style="margin-left:10px;font-size:18px">Страница оплаты: ${esc(p.title)}</b>
      <div class="hint" style="margin:6px 0 0">Править можно прямо на превью: кликни по тексту, цене или картинке. Слева – то же самое полями.</div></div>
      <div class="row"><button class="btn ghost sm" id="pbphone">Телефон</button><button class="btn sm" id="pbsave">Сохранить</button></div></div>
    ${tariffs.length ? '' : '<div class="empty-state" style="margin-bottom:14px">У продукта нет активных тарифов – кнопка оплаты будет неактивна. Добавь тариф в карточке продукта.</div>'}
    ${p.active ? '' : '<div class="empty-state" style="margin-bottom:14px">Продукт в архиве – страница не откроется, пока не вернёшь его из архива.</div>'}
    <div class="pb"><div class="pb-form">
      <h4>Адрес</h4><label class="lbl">Ссылка на страницу</label>
      <div class="row" style="gap:6px"><span class="muted" style="font-size:12px;white-space:nowrap">…#/join/</span><input class="input" id="pbslug" value="${esc(slug)}" placeholder="club"></div>
      <div class="hint">Латиница, цифры и дефис. Её ставишь в посты и рассылки.</div>
      <h4>Баннер сверху</h4>
      <div class="hint" style="margin:0 0 6px">Необязательно. Лучший размер – <b>2400 × 600 px</b> (4:1), JPG/PNG/WebP или GIF до 15 МБ. Важное держи по центру: на телефоне края обрежутся.</div>
      ${upl('banner_url', 'pbban')}
      <h4>Слева – форма</h4>
      ${inp('eyebrow', 'Надзаголовок', 'Вступление в клуб')}${inp('title', 'Заголовок', 'Создай аккаунт и вступай в клуб')}${inp('subtitle', 'Подзаголовок', 'Через пару минут после оплаты откроются все уроки')}
      ${inp('button_text', 'Текст кнопки', 'Перейти к оплате', 'Цена подставится сама: «Перейти к оплате · 2 990 ₽».')}
      ${chk('ask_name', 'Спрашивать имя')}${chk('ask_telegram', 'Спрашивать ник в Telegram')}${chk('ask_instagram', 'Спрашивать ник в Instagram')}${chk('vpn_note', 'Подсказка «выключи VPN на время оплаты»')}${inp('vpn_text', 'Текст подсказки про VPN')}
      <h4>Цены</h4>
      ${tl.length ? tl.map((t) => `<div class="pb-tar"><div class="pb-tname"><input class="input" data-tt="${t.id}" value="${esc(t.title)}" placeholder="Название тарифа"><small>${t.region === 'ru' ? 'оплата из России' : t.region === 'world' ? 'оплата из-за рубежа' : 'для всех'} · ${t.billing === 'recurring' ? 'подписка' : t.months === 0 ? 'навсегда' : t.months + ' мес'}</small></div>
        <div class="pb-price"><input class="input" type="number" min="0" step="1" data-tp="${t.id}" value="${t.price ?? ''}"><span>${t.currency === 'USD' ? '$' : t.currency === 'EUR' ? '€' : '₽'}</span></div>
        <button type="button" class="btn ghost sm" data-tset="${t.id}" title="Срок, касса, ссылка на оплату">⚙</button></div>`).join('')
        : '<div class="hint">Тарифов нет. Добавь их в карточке продукта.</div>'}
      <div class="hint">Цена и название меняются сразу на странице. Срок, касса и ссылка на оплату – кнопка ⚙. У подписки Prodamus поменяй цену и в самой подписке в Prodamus, иначе касса спишет старую сумму.</div>
      <h4>Справа – карточка</h4>
      ${inp('card_label', 'Подпись над ценой', 'Подписка на клуб')}
      ${area('features', 'Что входит – по пункту на строку', 'Блоки уроков: ИИ, Instagram, деньги с блога\nТесты после уроков\nЗакрытый чат', 'Пусто – покажем список курсов продукта.')}
      ${area('badges', 'Плашки внизу – по одной на строку', 'Отменить можно в любой день\nОплата из любой страны')}
      <h4>Картинка в карточке</h4>
      ${chk('show_shot', 'Показывать блок с картинкой')}
      ${inp('shot_label', 'Подпись над картинкой', 'Так выглядит ' + CONFIG.name + ' внутри')}
      <div class="hint" style="margin:6px 0">Скриншот или гифка платформы. Лучший размер – <b>1600 × 1000 px</b> (16:10), JPG/PNG/WebP или GIF до 15 МБ. Гифку лучше до 5 МБ, чтобы страница быстро грузилась.</div>
      ${upl('image_url', 'pbimg')}
      <h4>Откуда оплачивают</h4>
      <div class="hint" style="margin:0 0 4px">Выбор «Из России / Из другой страны» появится сам, если у продукта есть тарифы для России и для зарубежа (поле «Для кого» в тарифе). Каждый тариф – со своей кассой: Prodamus или GetCourse.</div>
      ${inp('ru_label', 'Кнопка России')}${inp('ru_note', 'Подпись под ней')}${inp('world_label', 'Кнопка зарубежа')}${inp('world_note', 'Подпись под ней')}${inp('world_hint', 'Подсказка при выборе зарубежа')}
      <h4>Документы</h4>
      ${inp('offer_url', 'Публичная оферта – ссылка', 'https://…')}${inp('privacy_url', 'Политика обработки персональных данных', 'https://…')}${inp('consent_url', 'Согласие на обработку данных', 'https://…')}
      ${chk('marketing', 'Галочка согласия на рассылку')}${inp('marketing_url', 'Условия рассылки – ссылка', 'https://…')}
      <h4>После оплаты</h4>${inp('success_text', 'Текст «спасибо за оплату»')}
      <div style="height:20px"></div></div>
    <div class="pb-prev" id="pbprev"></div></div>`;
  const read = () => {
    const out = { ...pg };
    box.querySelectorAll('[data-k]').forEach((el) => { const k = el.dataset.k;
      out[k] = el.type === 'checkbox' ? el.checked : el.tagName === 'TEXTAREA' ? el.value.split('\n').map((x) => x.trim()).filter(Boolean) : el.value.trim(); });
    return out;
  };
  const prev = box.querySelector('#pbprev');
  const draw = () => {
    const data = { ...p, slug, page: read(), tariffs: tl.filter((t) => t.title), courses: courses.map((c) => c.title) };
    prev.innerHTML = `<div class="pb-frame ${st.phone ? 'phone' : ''}">${joinHtml(data, st)}</div>`;
    prev.querySelectorAll('[data-tariff]').forEach((b) => b.onclick = () => { st.tariff = +b.dataset.tariff; draw(); });
    prev.querySelectorAll('[data-region]').forEach((b) => b.onclick = () => { st.region = b.dataset.region; st.tariff = 0; draw(); });
    prev.querySelectorAll('[data-jm]').forEach((b) => b.onclick = () => { st.mode = b.dataset.jm; draw(); });
    prev.querySelector('form').onsubmit = (e) => { e.preventDefault(); toast('Это превью – на настоящей странице кнопка ведёт на оплату'); };
    prev.querySelectorAll('a').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
    bindInline();
  };
  // ── правка прямо на превью: текст → в поле формы слева, цена → в тариф ──
  const fieldOf = (k) => box.querySelector(`.pb-form [data-k="${k}"]`);
  const listOf = (k) => (fieldOf(k)?.value || '').split('\n').map((x) => x.trim()).filter(Boolean);
  const setList = (k, arr) => { const el = fieldOf(k); if (el) el.value = arr.join('\n'); };
  const fromPreview = (el) => {
    const k = el.dataset.e, v = el.textContent.replace(/\s+/g, ' ').trim();
    if (k === 'price') {
      const t = tl.find((x) => x.id === el.dataset.tid); if (!t) return;
      t.price = Math.max(0, parseInt(v.replace(/\D/g, ''), 10) || 0);
      const inp = box.querySelector(`[data-tp="${t.id}"]`); if (inp) inp.value = t.price; return;
    }
    const [key, i] = k.split(':');
    if (i !== undefined) { const arr = listOf(key); arr[+i] = v; setList(key, arr.filter(Boolean)); return; }
    const inp = fieldOf(key); if (inp) inp.value = v;
  };
  function bindInline() {
    prev.querySelectorAll('[data-e]').forEach((el) => {
      el.addEventListener('input', () => fromPreview(el));
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); el.blur(); } });
      // перерисовываем, когда фокус ушёл из текста превью (иначе клик по соседнему тексту терял бы курсор)
      el.addEventListener('blur', () => { fromPreview(el); setTimeout(() => { if (!document.activeElement?.classList?.contains('pe')) draw(); }, 0); });
      el.addEventListener('click', (e) => e.stopPropagation());
    });
    prev.querySelectorAll('[data-del]').forEach((b) => b.onclick = (e) => { e.stopPropagation();
      const [key, i] = b.dataset.del.split(':'); const arr = listOf(key); arr.splice(+i, 1); setList(key, arr); draw(); });
    prev.querySelectorAll('[data-add]').forEach((b) => b.onclick = () => {
      const key = b.dataset.add; const arr = listOf(key); arr.push(key === 'features' ? 'Новый пункт' : 'Новая плашка'); setList(key, arr); draw();
      const last = [...prev.querySelectorAll(`[data-e^="${key}:"]`)].pop();
      if (last) { last.focus(); document.getSelection().selectAllChildren(last); }
    });
    prev.querySelector('[data-act="img"]')?.addEventListener('click', () => box.querySelector('#pbimg').click());
    prev.querySelector('[data-act="banner"]')?.addEventListener('click', () => box.querySelector('#pbban').click());
  }
  let tm; box.querySelector('.pb-form').addEventListener('input', (e) => {
    const t = tl.find((x) => x.id === (e.target.dataset.tt || e.target.dataset.tp));
    if (t && e.target.dataset.tt) t.title = e.target.value.trim();
    if (t && e.target.dataset.tp) t.price = Math.max(0, Math.round(+e.target.value || 0));
    clearTimeout(tm); tm = setTimeout(draw, 150);
  });
  box.querySelectorAll('[data-tset]').forEach((b) => b.onclick = () => tariffModal(tariffs.find((t) => t.id === b.dataset.tset), p.id, back));
  box.querySelector('#pbslug').addEventListener('input', (e) => { slug = e.target.value.trim().toLowerCase(); });
  box.querySelector('#pbphone').onclick = (e) => { st.phone = !st.phone; e.target.textContent = st.phone ? 'Компьютер' : 'Телефон'; draw(); };
  box.querySelector('#pbback').onclick = back;
  const upload = (inputId, k) => { box.querySelector('#' + inputId).onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    if (f.size > 15 * 1024 * 1024) return toast('Файл больше 15 МБ – сожми его');
    const path = `${p.id}/${Date.now()}-${f.name.replace(/[^\w.-]+/g, '_')}`;
    toast('Загружаю…');
    const { error } = await sb.storage.from('page-images').upload(path, f, { contentType: f.type, upsert: false });
    if (error) return toast('Не загрузилось: ' + error.message);
    box.querySelector(`[data-k="${k}"]`).value = sb.storage.from('page-images').getPublicUrl(path).data.publicUrl; draw(); toast('Загружено. Не забудь «Сохранить»');
  }; };
  upload('pbimg', 'image_url'); upload('pbban', 'banner_url');
  box.querySelectorAll('[data-clear]').forEach((b) => b.onclick = () => { box.querySelector(`[data-k="${b.dataset.clear}"]`).value = ''; draw(); });
  box.querySelector('#pbsave').onclick = async () => {
    if (!/^[a-z0-9][a-z0-9-]{1,40}$/.test(slug)) return toast('Адрес: латиница, цифры и дефис, от 2 символов');
    if (all.some((x) => x.id !== p.id && (x.slug || '').toLowerCase() === slug)) return toast('Такой адрес уже занят другим продуктом');
    const page = read(); for (const k of Object.keys(page)) if (!(k in PAGE_DEFAULTS)) delete page[k];
    const changed = tl.filter((t) => { const o = tariffs.find((x) => x.id === t.id); return o && (o.title !== t.title || +o.price !== +t.price); });
    if (changed.some((t) => !t.title)) return toast('У тарифа пустое название');
    const { error } = await sb.from('products').update({ slug, page }).eq('id', p.id);
    if (error) return toast('Ошибка: ' + error.message);
    for (const t of changed) {
      const { error: te } = await sb.from('tariffs').update({ title: t.title, price: t.price }).eq('id', t.id);
      if (te) return toast('Тариф «' + t.title + '»: ' + te.message);
      const o = tariffs.find((x) => x.id === t.id); o.title = t.title; o.price = t.price;
    }
    p.slug = slug; p.page = page; toast('Страница сохранена');
  };
  draw();
}

// ── тексты меню профиля (site_settings 'pages') и жалобы учеников ──
const isHttps = (u) => /^https:\/\/[^\s"'<>]+$/i.test(String(u || ''));
async function textsTab(box) {
  box.innerHTML = '<div class="muted">Загрузка…</div>';
  const [s, r] = await Promise.all([sb.from('site_settings').select('value').eq('key', 'pages').maybeSingle(),
    sb.from('reports').select('*').order('created_at', { ascending: false }).limit(200)]);
  if (s.error) { box.innerHTML = `<div class="empty-state">${esc(s.error.message)}</div>`; return; }
  const pg = s.data?.value || {};
  const st = { rules: pg.rules || '', support_url: pg.support_url || '', faq: (pg.faq || []).map((x) => ({ q: x.q || '', a: x.a || '' })), legal: (pg.legal || []).map((x) => ({ title: x.title || '', url: x.url || '' })) };
  const reports = r.data || [];
  const ids = [...new Set(reports.map((x) => x.user_id))];
  const { data: people } = ids.length ? await sb.from('profiles').select('id,name,email,telegram_username').in('id', ids) : { data: [] };
  const whoIs = (id) => { const p = (people || []).find((x) => x.id === id); return p ? (p.name || '') + (p.email ? ' · ' + p.email : p.telegram_username ? ' · @' + p.telegram_username : '') : id.slice(0, 8); };
  let onlyNew = true;
  const collect = () => {
    st.rules = box.querySelector('#tx-rules').value; st.support_url = box.querySelector('#tx-sup').value.trim();
    st.faq = [...box.querySelectorAll('[data-faq]')].map((el) => ({ q: el.querySelector('.fq').value.trim(), a: el.querySelector('.fa').value.trim() }));
    st.legal = [...box.querySelectorAll('[data-legal]')].map((el) => ({ title: el.querySelector('.lt').value.trim(), url: el.querySelector('.lu').value.trim() }));
  };
  const render = () => {
    const list = reports.filter((x) => !onlyNew || x.status === 'new');
    box.innerHTML = `<div class="panel"><h3>Тексты меню профиля</h3><p class="muted" style="font-size:13px;margin:6px 0 16px">Ученик видит их в профиле: «Правила сообщества», «Вопрос-ответ», «Оферта и политики», «Служба заботы».</p>
      <div class="field"><label>Правила сообщества</label><textarea class="input" id="tx-rules" style="min-height:180px">${esc(st.rules)}</textarea></div>
      <div class="field"><label>Вопрос-ответ</label>${st.faq.map((x, i) => `<div data-faq="${i}" class="tx-row"><input class="input fq" placeholder="Вопрос" value="${esc(x.q)}" maxlength="300"><textarea class="input fa" placeholder="Ответ" maxlength="3000">${esc(x.a)}</textarea><button class="btn ghost sm" type="button" data-delfaq="${i}">Убрать</button></div>`).join('')}
        <div><button class="btn ghost sm" type="button" id="tx-addfaq">+ Вопрос</button></div></div>
      <div class="field"><label>Документы (оферта, политики) – ссылки только https://, пустая ссылка = «скоро»</label>${st.legal.map((x, i) => `<div data-legal="${i}" class="tx-row two"><input class="input lt" placeholder="Название" value="${esc(x.title)}" maxlength="200"><input class="input lu" placeholder="https://…" value="${esc(x.url)}" maxlength="500"><button class="btn ghost sm" type="button" data-dellegal="${i}">Убрать</button></div>`).join('')}
        <div><button class="btn ghost sm" type="button" id="tx-addlegal">+ Документ</button></div></div>
      <div class="field"><label>Ссылка «Служба заботы» (https://t.me/… или другая https-ссылка; пусто – «скоро»)</label><input class="input" id="tx-sup" value="${esc(st.support_url)}" placeholder="https://t.me/…" maxlength="500"></div>
      <button class="btn" type="button" id="tx-save">Сохранить тексты</button></div>
    <div class="panel"><div class="row" style="justify-content:space-between"><h3>Жалобы учеников</h3><label class="row" style="gap:6px;font-size:13px"><input type="checkbox" id="tx-new" ${onlyNew ? 'checked' : ''}> только новые</label></div>
      ${list.length ? `<div class="adm-list" style="margin-top:14px">${list.map((x) => `<div class="adm-item"><div style="min-width:0"><b>${esc(REPORT_KINDS[x.kind] || x.kind)}</b> <span class="tag ${x.status === 'done' ? 'free' : 'warn'}">${x.status === 'done' ? 'рассмотрено' : 'новая'}</span>
        <div class="sub">${new Date(x.created_at).toLocaleString('ru-RU')} · ${esc(whoIs(x.user_id))}</div>
        <p style="margin:8px 0 0;white-space:pre-wrap;overflow-wrap:anywhere">${esc(x.text)}</p>
        ${x.link ? `<div class="sub" style="overflow-wrap:anywhere">${isHttps(x.link) ? `<a href="${esc(x.link)}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline">${esc(x.link)}</a>` : esc(x.link)}</div>` : ''}</div>
        <button class="btn ghost sm" type="button" data-rs="${esc(x.id)}|${x.status === 'done' ? 'new' : 'done'}">${x.status === 'done' ? 'Вернуть в новые' : 'Рассмотрено'}</button></div>`).join('')}</div>` : `<p class="muted" style="margin-top:12px">${onlyNew ? 'Новых жалоб нет.' : 'Жалоб пока нет.'}</p>`}
      ${r.error ? `<p style="color:var(--danger);font-size:13px">${esc(r.error.message)}</p>` : ''}</div>`;
    box.querySelector('#tx-addfaq').addEventListener('click', () => { collect(); st.faq.push({ q: '', a: '' }); render(); });
    box.querySelector('#tx-addlegal').addEventListener('click', () => { collect(); st.legal.push({ title: '', url: '' }); render(); });
    box.querySelectorAll('[data-delfaq]').forEach((b) => b.addEventListener('click', () => { collect(); st.faq.splice(+b.dataset.delfaq, 1); render(); }));
    box.querySelectorAll('[data-dellegal]').forEach((b) => b.addEventListener('click', () => { collect(); st.legal.splice(+b.dataset.dellegal, 1); render(); }));
    box.querySelector('#tx-new').addEventListener('change', (e) => { collect(); onlyNew = e.target.checked; render(); });
    box.querySelector('#tx-save').addEventListener('click', async (e) => {
      collect();
      const legal = st.legal.filter((x) => x.title);
      if (legal.some((x) => x.url && !isHttps(x.url))) return toast('Ссылки на документы – только https://');
      if (st.support_url && !isHttps(st.support_url)) return toast('Ссылка поддержки – только https://');
      const value = { rules: st.rules.trim(), faq: st.faq.filter((x) => x.q), legal, support_url: st.support_url };
      e.target.disabled = true;
      const { error } = await sb.from('site_settings').upsert({ key: 'pages', value, updated_at: new Date().toISOString() }, { onConflict: 'key' });
      e.target.disabled = false;
      toast(error ? 'Не сохранилось: ' + error.message : 'Тексты сохранены');
    });
    box.querySelectorAll('[data-rs]').forEach((b) => b.addEventListener('click', async () => {
      const [id, status] = b.dataset.rs.split('|'); collect();
      b.disabled = true; const { error } = await sb.from('reports').update({ status }).eq('id', id); b.disabled = false;
      if (error) return toast('Не получилось: ' + error.message);
      const x = reports.find((y) => y.id === id); if (x) x.status = status; render();
    }));
  };
  render();
}

// ── обратная связь по урокам (lesson_feedback, 015) ──
// ── защита: аккаунты, с которых уроки смотрят с многих устройств (признак передачи доступа) ──
async function devicesTab(box) {
  box.innerHTML = '<div class="muted">Загрузка…</div>';
  const { data, error } = await sb.rpc('admin_playback_devices');
  if (error) { box.innerHTML = '<div class="muted">Не получилось загрузить</div>'; return; }
  box.innerHTML = `<div class="card"><h3>Подозрительные аккаунты</h3><p class="muted">Ученики, которые за 7 дней смотрели уроки с 3 и более устройств. Видео одновременно играет только на одном устройстве, но частая смена устройств – признак, что доступ передали. Водяной знак в видео (имя · ID) показывает, чей аккаунт слил запись.</p>
    ${(data || []).length ? `<table class="table"><tr><th>Ученик</th><th>Почта</th><th>Устройств</th><th>Последний просмотр</th></tr>${data.map((r) => `<tr><td>${esc(r.name || '–')}<br><small class="muted">${esc(String(r.user_id).slice(0, 8))}</small></td><td>${esc(r.email || '–')}</td><td><b>${r.devices}</b></td><td>${new Date(r.last_at).toLocaleString('ru-RU')}</td></tr>`).join('')}</table>` : '<p>Пока подозрительных аккаунтов нет.</p>'}</div>`;
}

async function feedbackTab(box) {
  box.innerHTML = '<div class="muted">Загрузка…</div>';
  const r = await sb.from('lesson_feedback').select('*').order('created_at', { ascending: false }).limit(300);
  if (r.error) { box.innerHTML = `<div class="empty-state">${esc(r.error.message)}</div>`; return; }
  const rows = r.data || [];
  const ids = [...new Set(rows.map((x) => x.user_id))];
  const { data: people } = ids.length ? await sb.from('profiles').select('id,name,email,telegram_username').in('id', ids) : { data: [] };
  const whoIs = (id) => { const p = (people || []).find((x) => x.id === id); return p ? (p.name || '') + (p.email ? ' · ' + p.email : p.telegram_username ? ' · @' + p.telegram_username : '') : String(id).slice(0, 8); };
  const lessonOf = (id) => { const l = S.lessons.find((x) => x.id === id); const c = l && S.courses.find((x) => x.id === l.course_id); return l ? (c ? c.title + ' · ' : '') + l.title : 'Урок удалён'; };
  const stars = (n) => n ? '<span class="fb-adm-stars">' + '★'.repeat(n) + '<i>' + '★'.repeat(5 - n) + '</i></span>' : '<span class="muted">без оценки</span>';
  let onlyNew = true, lessonF = '';
  const render = () => {
    const list = rows.filter((x) => (!onlyNew || x.status === 'new') && (!lessonF || x.lesson_id === lessonF));
    const rated = rows.filter((x) => x.rating && (!lessonF || x.lesson_id === lessonF));
    const avg = rated.length ? (rated.reduce((a, x) => a + x.rating, 0) / rated.length).toFixed(1) : '–';
    const lessonIds = [...new Set(rows.map((x) => x.lesson_id))];
    box.innerHTML = `<div class="panel"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:10px"><h3>Отзывы учеников по урокам</h3>
        <div class="row" style="gap:12px;flex-wrap:wrap"><select class="input" id="fb-lesson" style="height:36px;max-width:320px"><option value="">Все уроки</option>${lessonIds.map((id) => `<option value="${esc(id)}" ${lessonF === id ? 'selected' : ''}>${esc(lessonOf(id))}</option>`).join('')}</select>
        <label class="row" style="gap:6px;font-size:13px"><input type="checkbox" id="fb-new" ${onlyNew ? 'checked' : ''}> только новые</label></div></div>
      <p class="muted" style="font-size:13px;margin:8px 0 0">Всего: ${rows.filter((x) => !lessonF || x.lesson_id === lessonF).length} · новых: ${rows.filter((x) => x.status === 'new' && (!lessonF || x.lesson_id === lessonF)).length} · средняя оценка: ${avg}</p>
      ${list.length ? `<div class="adm-list" style="margin-top:14px">${list.map((x) => `<div class="adm-item"><div style="min-width:0"><b>${esc(lessonOf(x.lesson_id))}</b> <span class="tag ${x.status === 'done' ? 'free' : 'warn'}">${x.status === 'done' ? 'рассмотрено' : 'новый'}</span>
        <div class="sub">${stars(x.rating)} · ${new Date(x.created_at).toLocaleString('ru-RU')} · ${esc(whoIs(x.user_id))}</div>
        ${x.text ? `<p style="margin:8px 0 0;white-space:pre-wrap;overflow-wrap:anywhere">${esc(x.text)}</p>` : ''}</div>
        <button class="btn ghost sm" type="button" data-fs="${esc(x.id)}|${x.status === 'done' ? 'new' : 'done'}">${x.status === 'done' ? 'Вернуть в новые' : 'Рассмотрено'}</button></div>`).join('')}</div>`
        : `<p class="muted" style="margin:14px 0 0">${onlyNew ? 'Новых отзывов нет.' : 'Отзывов пока нет.'}</p>`}</div>`;
    box.querySelector('#fb-new').onchange = (e) => { onlyNew = e.target.checked; render(); };
    box.querySelector('#fb-lesson').onchange = (e) => { lessonF = e.target.value; render(); };
    box.querySelectorAll('[data-fs]').forEach((b) => b.onclick = async () => {
      const [id, status] = b.dataset.fs.split('|');
      b.disabled = true; const { error } = await sb.from('lesson_feedback').update({ status }).eq('id', id); b.disabled = false;
      if (error) return toast('Не получилось: ' + error.message);
      const x = rows.find((y) => y.id === id); if (x) x.status = status; render();
    });
  };
  render();
}

// ── команда: админы и приглашения по Telegram-нику ──
const INV_ST = { pending: ['ждёт ответа', 'var(--muted)'], accepted: ['принял, ждём входа на сайт', 'var(--ok)'], done: ['стал админом', 'var(--ok)'],
  declined: ['отказался', 'var(--danger)'], revoked: ['отозвано', 'var(--muted)'], expired: ['истекло', 'var(--muted)'] };
const LOG_T = { invite_created: 'пригласил', invite_revoked: 'отозвал приглашение', invite_declined: 'отказ от приглашения', admin_granted: 'выдал права', admin_removed: 'снял права' };
async function teamTab(box) {
  box.innerHTML = '<div class="muted">Загрузка…</div>';
  const { data: t, error } = await sb.rpc('team_list');
  if (error) { box.innerHTML = `<div class="empty-state">${esc(error.message)}</div>`; return; }
  const dt = (v) => new Date(v).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  box.innerHTML = `
    ${t.can_manage ? `<div class="card"><h3>Пригласить администратора</h3>
      <p class="muted">Впиши ник в Telegram. Если человек уже заходил на платформу через Telegram, бот сам пришлёт ему приглашение. Если нет – появится ссылка: перешли её ему. Ссылка работает только для этого ника, 3 дня и один раз. Права появятся после того, как он нажмёт «Принять» в боте.</p>
      <div class="row" style="gap:10px;flex-wrap:wrap"><input class="input" id="tnick" placeholder="@nickname" style="max-width:280px" autocomplete="off"><button class="btn" id="tinv">Пригласить</button></div>
      <div id="tres" style="margin-top:14px"></div></div>` : '<div class="card"><p class="muted">Приглашать и снимать администраторов может только владелец платформы.</p></div>'}
    <div class="card"><h3>Администраторы · ${t.admins.length}</h3>
      <table class="table"><tr><th>Кто</th><th>Telegram</th><th>Роль</th><th></th></tr>
      ${t.admins.map((a) => `<tr><td><b>${esc(a.name || '–')}</b>${a.id === t.me ? ' <span class="muted">(ты)</span>' : ''}<div class="muted" style="font-size:12px">${esc(a.email || '')}</div></td>
        <td>${a.tg ? `<a href="https://t.me/${esc(a.tg)}" target="_blank" rel="noopener">@${esc(a.tg)}</a>` : '<span class="muted">–</span>'}</td>
        <td>${a.owner ? '<span class="tag">владелец</span>' : 'админ'}</td>
        <td>${t.can_manage && !a.owner ? `<button class="linkbtn" data-rm="${a.id}" style="color:var(--danger)">Снять права</button>` : ''}</td></tr>`).join('')}</table></div>
    ${t.can_manage ? `<div class="card"><h3>Приглашения</h3>
      ${t.invites.length ? `<table class="table"><tr><th>Ник</th><th>Статус</th><th>Отправлено</th><th></th></tr>
      ${t.invites.map((i) => { const [txt, col] = INV_ST[i.status] || [i.status, 'var(--muted)']; return `<tr><td><b>@${esc(i.tg)}</b>${i.accepted_name ? `<div class="muted" style="font-size:12px">${esc(i.accepted_name)}</div>` : ''}</td>
        <td><span style="color:${col}">${txt}</span></td><td class="muted" style="font-size:13px">${dt(i.created_at)}${i.sent ? ' · бот прислал сам' : ' · по ссылке'}</td>
        <td>${['pending', 'accepted'].includes(i.status) ? `<button class="linkbtn" data-rv="${i.id}">Отозвать</button>` : ''}</td></tr>`; }).join('')}</table>` : '<p class="muted">Приглашений пока не было.</p>'}</div>
    ${t.log.length ? `<div class="card"><h3>Журнал</h3>${t.log.map((l) => `<div style="font-size:14px;padding:4px 0"><span class="muted">${dt(l.at)}</span> · ${esc(l.actor || 'бот')} – ${LOG_T[l.action] || esc(l.action)} ${esc(l.target || '')}</div>`).join('')}</div>` : ''}` : ''}`;
  const res = box.querySelector('#tres');
  box.querySelector('#tinv')?.addEventListener('click', async (e) => {
    const nick = box.querySelector('#tnick').value.trim();
    if (!nick) return toast('Впиши ник');
    e.target.disabled = true;
    try {
      const r = await callFn('tg-auth', { action: 'team_invite', nick });
      if (r.error) throw new Error(r.message || r.error);
      const share = 'https://t.me/share/url?url=' + encodeURIComponent(r.link) + '&text=' + encodeURIComponent('Приглашаю тебя в администраторы платформы ' + CONFIG.name + ' – открой ссылку и нажми «Принять»');
      res.innerHTML = r.sent
        ? `<div style="color:var(--ok)">✓ Бот отправил приглашение @${esc(r.nick)}. Права появятся, когда он нажмёт «Принять».</div>
           <p class="muted" style="margin-top:8px">Если сообщение не дошло – перешли ссылку: <code style="word-break:break-all">${esc(r.link)}</code></p>`
        : `<div>Бот не может написать @${esc(r.nick)} первым – он ещё не заходил через Telegram. Перешли ему ссылку:</div>
           <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><input class="input" readonly value="${esc(r.link)}" style="max-width:420px" id="tlink">
           <button class="btn" id="tcopy">Копировать</button><a class="btn ghost" href="${esc(share)}" target="_blank" rel="noopener">Отправить в Telegram</a></div>`;
      res.querySelector('#tcopy')?.addEventListener('click', () => { navigator.clipboard.writeText(r.link).then(() => toast('Ссылка скопирована')); });
      box.querySelector('#tnick').value = '';
      setTimeout(() => teamTab(box).then(() => { const n = box.querySelector('#tres'); if (n) n.replaceWith(res); }), 50);
    } catch (err) { toast(err.message); }
    e.target.disabled = false;
  });
  box.querySelectorAll('[data-rv]').forEach((b) => b.onclick = async () => {
    const { error } = await sb.rpc('team_revoke_invite', { p_id: b.dataset.rv });
    if (error) return toast(error.message); toast('Приглашение отозвано'); teamTab(box);
  });
  box.querySelectorAll('[data-rm]').forEach((b) => b.onclick = async () => {
    if (!confirm('Снять права администратора? Человек сразу потеряет доступ к админке.')) return;
    const { error } = await sb.rpc('team_remove_admin', { p_user: b.dataset.rm });
    if (error) return toast(error.message); toast('Права сняты'); teamTab(box);
  });
}
