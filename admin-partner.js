// Админка: партнёрка (деньги и награды за приведённых) и «Глазами ученика».
import { sb, S, esc, toast, applyViewAs } from './app.js?v=1797623479';

const rub = (n) => (Number(n) || 0).toLocaleString('ru-RU', { maximumFractionDigits: 2 }) + ' ₽';
const day = (d) => new Date(d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
const safe = (n) => n.toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/-+/g, '-').slice(-60) || 'file';

// ── «Глазами ученика» ─────────────────────────────────────
export async function openViewAs(user) {
  if (user) { // конкретный ученик: его доступы и прогресс
    const { data } = await sb.from('product_access').select('product_id,active_until').eq('user_id', user.id);
    await applyViewAs({ label: (user.name || user.email || 'ученик'), grants: data || [], userId: user.id });
    location.hash = '#/'; return;
  }
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal"><h2>Глазами ученика</h2><p class="muted">Покажу кабинет так, как его видит ученик, купивший выбранные продукты. Ничего не меняется – это только просмотр. Выйти – кнопкой вверху страницы.</p>
    <div class="field"><label>Что «куплено»</label>${S.products.map((p) => `<label class="chk"><input type="checkbox" value="${p.id}" ${p.active ? 'checked' : ''}> ${esc(p.title)}${p.active ? '' : ' <span class="muted">(архив)</span>'}</label>`).join('') || '<p class="muted">Продуктов нет</p>'}</div>
    <div class="field"><label>Сколько осталось доступа</label><select class="input" id="vd"><option value="30">30 дней</option><option value="3">3 дня (видно, как горит таймер)</option><option value="365">год</option><option value="0">навсегда</option></select></div>
    <p class="hint">Без галочек – увидишь кабинет человека, который ещё ничего не купил. Чтобы посмотреть конкретного ученика – кнопка 👁 в «Ученики и доступ».</p>
    <div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn ghost sm" id="vc">Отмена</button><button class="btn sm" id="vg">Смотреть</button></div></div>`;
  document.body.appendChild(bg);
  bg.querySelector('#vc').onclick = () => bg.remove();
  bg.querySelector('#vg').onclick = async () => {
    const ids = [...bg.querySelectorAll('input[type=checkbox]:checked')].map((x) => x.value); const d = +bg.querySelector('#vd').value;
    const until = d ? new Date(Date.now() + d * 864e5).toISOString() : 'infinity';
    const names = ids.map((id) => S.products.find((p) => p.id === id)?.title).filter(Boolean);
    await applyViewAs({ label: names.length ? 'купил ' + names.join(', ') : 'ещё ничего не купил', grants: ids.map((product_id) => ({ product_id, active_until: until })) });
    bg.remove(); location.hash = '#/';
  };
}

// ── Партнёрка ─────────────────────────────────────────────
export async function partnerTab(box) {
  box.innerHTML = '<div class="muted">Загрузка…</div>';
  const [st, pt, po, rw, rl, pr] = await Promise.all([
    sb.from('site_settings').select('value').eq('key', 'referral').maybeSingle(),
    sb.rpc('admin_partners'),
    sb.from('referral_payouts').select('*').order('created_at', { ascending: false }).limit(200),
    sb.from('referral_rewards').select('*').order('threshold').order('sort'),
    sb.from('referral_reward_links').select('*'),
    sb.from('profiles').select('id,name,email'),
  ]);
  const err = [st, pt, po, rw, rl, pr].find((r) => r.error); if (err) { box.innerHTML = `<div class="empty-state">Ошибка: ${esc(err.error.message)}</div>`; return; }
  const cfg = { enabled: true, mode: 'percent', percent: 20, fixed: 500, scope: 'all', hold_days: 14, min_payout: 1000, target_slug: '', ...(st.data?.value || {}) };
  const who = new Map((pr.data || []).map((x) => [x.id, x]));
  const links = new Map((rl.data || []).map((x) => [x.reward_id, x.link_url]));
  const open = (po.data || []).filter((x) => x.status === 'requested');
  const slugs = S.products.filter((p) => p.slug && p.active);
  box.innerHTML = `
    <div class="cm-box"><h3>Деньги за приведённых</h3>
      <label class="chk"><input type="checkbox" id="ren" ${cfg.enabled ? 'checked' : ''}> Платить партнёрам</label>
      <div class="pgrid">
        <div class="field"><label>Как считать</label><select class="input" id="rmode"><option value="percent" ${cfg.mode !== 'fixed' ? 'selected' : ''}>% от оплаты</option><option value="fixed" ${cfg.mode === 'fixed' ? 'selected' : ''}>Фиксированная сумма за человека</option></select></div>
        <div class="field" data-m="percent"><label>Процент</label><input class="input" id="rpct" type="number" min="0" max="90" value="${esc(cfg.percent)}"></div>
        <div class="field" data-m="percent"><label>С каких оплат</label><select class="input" id="rscope"><option value="all" ${cfg.scope !== 'first' ? 'selected' : ''}>Со всех, включая продления</option><option value="first" ${cfg.scope === 'first' ? 'selected' : ''}>Только с первой</option></select></div>
        <div class="field" data-m="fixed"><label>Сумма за приведённого, ₽</label><input class="input" id="rfix" type="number" min="0" value="${esc(cfg.fixed)}"></div>
        <div class="field"><label>Холд, дней (окно возврата)</label><input class="input" id="rhold" type="number" min="0" max="90" value="${esc(cfg.hold_days)}"></div>
        <div class="field"><label>Минимальный вывод, ₽</label><input class="input" id="rmin" type="number" min="0" value="${esc(cfg.min_payout)}"></div>
        <div class="field"><label>Куда ведёт ссылка партнёра</label><select class="input" id="rslug"><option value="">На вход в платформу</option>${slugs.map((p) => `<option value="${esc(p.slug)}" ${cfg.target_slug === p.slug ? 'selected' : ''}>Страница оплаты «${esc(p.title)}»</option>`).join('')}</select></div>
      </div>
      <button class="btn sm" id="rsave">Сохранить</button>
      <p class="hint">Начисление появляется, когда приведённый оплатил (статус «доступ выдан»). При возврате оплаты начисление отменяется. Выплаты делаешь сам – переводом по реквизитам из заявки, потом жмёшь «Выплачено».</p></div>
    <div class="cm-box"><h3>Заявки на выплату ${open.length ? `<span class="tag warn">${open.length}</span>` : ''}</h3>
      ${(po.data || []).length ? `<div style="overflow:auto"><table class="table"><thead><tr><th>Дата</th><th>Партнёр</th><th>Сумма</th><th>Куда</th><th>Статус</th><th></th></tr></thead><tbody>${po.data.map((o) => { const u = who.get(o.user_id) || {};
        return `<tr><td>${day(o.created_at)}</td><td><b>${esc(u.name || '')}</b><div class="muted" style="font-size:12px">${esc(u.email || '')}</div></td><td><b>${rub(o.amount)}</b></td><td style="max-width:260px">${esc(o.details)}</td>
          <td>${o.status === 'paid' ? '<span class="tag free">выплачено</span>' : o.status === 'rejected' ? '<span class="tag">отклонено</span>' : '<span class="tag warn">ждёт</span>'}${o.admin_note ? `<div class="muted" style="font-size:12px">${esc(o.admin_note)}</div>` : ''}</td>
          <td>${o.status === 'requested' ? `<div class="row"><button class="btn sm" data-paid="${o.id}">Выплачено</button><button class="btn ghost sm" data-rej="${o.id}">Отклонить</button></div>` : ''}</td></tr>`; }).join('')}</tbody></table></div>` : '<p class="muted">Заявок пока нет.</p>'}</div>
    <div class="cm-box"><h3>Партнёры</h3>
      ${(pt.data || []).length ? `<div style="overflow:auto"><table class="table"><thead><tr><th>Партнёр</th><th>Код</th><th>По ссылке</th><th>Оплатили</th><th>Заработал</th><th>На холде</th><th>К выводу</th><th>Выплачено</th></tr></thead><tbody>${pt.data.map((x) => `<tr><td><b>${esc(x.name || '')}</b><div class="muted" style="font-size:12px">${esc(x.email || '')}</div></td><td><code>${esc(x.ref_code || '')}</code></td><td>${x.invited}</td><td><b>${x.paid_count}</b></td><td>${rub(x.balance.earned)}</td><td>${rub(x.balance.hold)}</td><td><b style="color:var(--ok)">${rub(x.balance.available)}</b></td><td>${rub(x.balance.paid)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Пока никто никого не привёл.</p>'}</div>
    <div class="cm-box"><h3>Награды за друзей (как у ФАЗЫ)</h3><p class="muted" style="margin-top:0">Ступени: за 1, 3, 30 оплативших друзей – что угодно. Файл или ссылка откроются сами, «ручные» (созвон, разбор) выполняешь ты – смотри таблицу партнёров.</p>
      <div id="rwl">${(rw.data || []).map((r) => `<div class="rw-row"><span class="ref-num">${r.threshold}</span><div style="flex:1"><b>${esc(r.title)}</b>${r.active ? '' : ' <span class="tag">скрыта</span>'}<div class="muted" style="font-size:13px">${r.file_path ? '📎 файл' + (r.file_label ? ' · ' + esc(r.file_label) : '') : links.get(r.id) ? '🔗 ссылка' : r.manual ? '🤝 вручную' : ''}${r.description ? ' · ' + esc(r.description.slice(0, 80)) : ''}</div></div><button class="btn ghost sm" data-rw="${r.id}">Изменить</button></div>`).join('') || '<p class="muted">Наград пока нет.</p>'}</div>
      <button class="btn sm" data-rw="">+ Награда</button></div>`;
  const syncMode = () => { const m = box.querySelector('#rmode').value; box.querySelectorAll('[data-m]').forEach((el) => el.style.display = el.dataset.m === m ? '' : 'none'); };
  box.querySelector('#rmode').onchange = syncMode; syncMode();
  box.querySelector('#rsave').onclick = async () => {
    const v = { enabled: box.querySelector('#ren').checked, mode: box.querySelector('#rmode').value, percent: Math.min(90, Math.max(0, +box.querySelector('#rpct').value || 0)), fixed: Math.max(0, +box.querySelector('#rfix').value || 0),
      scope: box.querySelector('#rscope').value, hold_days: Math.min(90, Math.max(0, +box.querySelector('#rhold').value | 0)), min_payout: Math.max(0, +box.querySelector('#rmin').value || 0), target_slug: box.querySelector('#rslug').value };
    const { error } = await sb.from('site_settings').upsert({ key: 'referral', value: v, updated_at: new Date().toISOString() });
    toast(error ? 'Ошибка: ' + error.message : 'Сохранено');
  };
  const setPayout = async (id, status) => {
    const note = status === 'rejected' ? prompt('Причина отказа (увидит партнёр):', '') : prompt('Комментарий для партнёра (необязательно):', 'Переведено');
    if (note === null) return;
    const { data, error } = await sb.rpc('admin_set_payout', { p_id: id, p_status: status, p_note: note || null });
    if (error || data?.status !== 'ok') return toast('Не получилось'); toast('Готово'); partnerTab(box);
  };
  box.querySelectorAll('[data-paid]').forEach((b) => b.onclick = () => setPayout(b.dataset.paid, 'paid'));
  box.querySelectorAll('[data-rej]').forEach((b) => b.onclick = () => setPayout(b.dataset.rej, 'rejected'));
  box.querySelectorAll('[data-rw]').forEach((b) => b.onclick = () => rewardModal((rw.data || []).find((r) => r.id === b.dataset.rw), links, () => partnerTab(box)));
}

function rewardModal(r, links, done) {
  r = r || { threshold: 1, title: '', description: '', image_url: '', file_path: '', file_label: '', manual: false, sort: 0, active: true };
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal"><h2>${r.id ? 'Награда' : 'Новая награда'}</h2>
    <div class="row"><div class="field" style="width:140px"><label>За скольких друзей</label><input class="input" id="wt" type="number" min="1" value="${r.threshold}"></div><div class="field" style="flex:1"><label>Название</label><input class="input" id="wn" value="${esc(r.title)}" placeholder="Авторский пак пресетов"></div></div>
    <div class="field"><label>Описание</label><textarea class="input" id="wd" rows="3">${esc(r.description || '')}</textarea></div>
    <div class="field"><label>Картинка</label><div class="row"><input class="input" id="wi" value="${esc(r.image_url || '')}" placeholder="https://… или загрузи"><input type="file" id="wif" accept="image/*" style="max-width:200px"></div></div>
    <div class="field"><label>Что получает</label><select class="input" id="wk"><option value="file" ${r.file_path ? 'selected' : ''}>Файл (скачать)</option><option value="link" ${links.get(r.id) ? 'selected' : ''}>Ссылка (облако, закрытый канал)</option><option value="manual" ${r.manual && !r.file_path ? 'selected' : ''}>Делаю вручную (созвон, разбор, репост)</option></select></div>
    <div class="field" data-k="file"><label>Файл до 50 МБ ${r.file_path ? '<span class="muted">· загружен: ' + esc(r.file_path.split('/').pop()) + '</span>' : ''}</label><input type="file" id="wf"><input class="input" id="wl" value="${esc(r.file_label || '')}" placeholder="Подпись: «118 МБ», «архив»" style="margin-top:8px"></div>
    <div class="field" data-k="link"><label>Ссылка (видна только тем, кто дошёл до порога)</label><input class="input" id="wu" value="${esc(links.get(r.id) || '')}" placeholder="https://disk.yandex.ru/…"></div>
    <label class="chk"><input type="checkbox" id="wa" ${r.active ? 'checked' : ''}> Показывать ученикам</label>
    <div class="row" style="justify-content:space-between;margin-top:16px">${r.id ? '<button class="btn ghost sm danger-text" id="wx">Удалить</button>' : '<span></span>'}<div class="row"><button class="btn ghost sm" id="wc">Отмена</button><button class="btn sm" id="ws">Сохранить</button></div></div></div>`;
  document.body.appendChild(bg);
  const $ = (s) => bg.querySelector(s);
  const sync = () => bg.querySelectorAll('[data-k]').forEach((el) => el.style.display = el.dataset.k === $('#wk').value ? '' : 'none'); $('#wk').onchange = sync; sync();
  $('#wc').onclick = () => bg.remove();
  $('#wx')?.addEventListener('click', async () => {
    if (!confirm('Удалить награду «' + r.title + '»? Файл тоже удалится.')) return;
    if (r.file_path) await sb.storage.from('reward-files').remove([r.file_path]);
    const { error } = await sb.from('referral_rewards').delete().eq('id', r.id); if (error) return toast('Ошибка: ' + error.message); bg.remove(); done();
  });
  $('#ws').onclick = async () => {
    const title = $('#wn').value.trim(); if (!title) return toast('Назови награду');
    $('#ws').disabled = true; $('#ws').textContent = 'Сохраняю…';
    try {
      const kind = $('#wk').value; let image_url = $('#wi').value.trim(), file_path = kind === 'file' ? r.file_path || null : null;
      const img = $('#wif').files[0];
      if (img) { const p = 'rewards/' + Date.now() + '-' + safe(img.name); const { error } = await sb.storage.from('page-images').upload(p, img, { upsert: false }); if (error) throw error; image_url = sb.storage.from('page-images').getPublicUrl(p).data.publicUrl; }
      const f = $('#wf').files[0];
      if (kind === 'file' && f) { if (f.size > 50 * 1048576) throw new Error('файл больше 50 МБ – залей в облако и выбери «Ссылка»'); const p = Date.now() + '-' + safe(f.name); const { error } = await sb.storage.from('reward-files').upload(p, f); if (error) throw error; if (r.file_path) await sb.storage.from('reward-files').remove([r.file_path]); file_path = p; }
      if (kind === 'file' && !file_path) throw new Error('выбери файл');
      if (kind !== 'file' && r.file_path) await sb.storage.from('reward-files').remove([r.file_path]);
      const row = { threshold: Math.max(1, +$('#wt').value | 0), title, description: $('#wd').value.trim() || null, image_url: image_url || null, file_path, file_label: kind === 'file' ? $('#wl').value.trim() || null : null, manual: kind === 'manual', active: $('#wa').checked };
      const q = r.id ? sb.from('referral_rewards').update(row).eq('id', r.id).select().single() : sb.from('referral_rewards').insert(row).select().single();
      const { data: saved, error } = await q; if (error) throw error;
      const url = $('#wu').value.trim();
      if (kind === 'link') { if (!/^https:\/\/[^\s"'<>]+$/i.test(url)) throw new Error('ссылка должна начинаться с https://'); const { error: e2 } = await sb.from('referral_reward_links').upsert({ reward_id: saved.id, link_url: url }); if (e2) throw e2; }
      else await sb.from('referral_reward_links').delete().eq('reward_id', saved.id);
      toast('Награда сохранена'); bg.remove(); done();
    } catch (e) { toast('Ошибка: ' + (e.message || e)); $('#ws').disabled = false; $('#ws').textContent = 'Сохранить'; }
  };
}
