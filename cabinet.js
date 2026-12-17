// Кабинет ученика: «Подписки и оплаты» (#/billing) и «Партнёрка» (#/partner) – по образцу ФАЗЫ.
import { sb, S, esc, toast, plural, timerHtml, untilLabel, refLink } from './app.js';

const rub = (n) => (Number(n) || 0).toLocaleString('ru-RU', { maximumFractionDigits: 2 }) + ' ₽';
const day = (d) => new Date(d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
const forever = (v) => /infinity/i.test(String(v));
const alive = (v) => forever(v) || new Date(v).getTime() > Date.now();
const PAY = { applied: ['Оплачено', 'ok'], pending: ['Ждёт привязки почты', 'warn'], refunded: ['Возврат', 'warn'], underpaid: ['Оплачено меньше цены', 'warn'], ignored: ['Не прошла', 'muted'], unmatched: ['На проверке', 'warn'] };
const chip = (t, k) => `<span class="chip ${k}">${esc(t)}</span>`;

// ── Подписки и оплаты ─────────────────────────────────────
export async function viewBilling({ $app, shell }) {
  $app.innerHTML = shell('#/profile', '<div class="muted">Загрузка…</div>');
  let data;
  if (S.viewAs) data = { products: S.grants.map((g) => ({ product_id: g.product_id, title: S.products.find((p) => p.id === g.product_id)?.title || 'Продукт', active_until: g.active_until, source: 'просмотр' })), payments: [] };
  else { const r = await sb.rpc('my_billing'); if (r.error) { $app.innerHTML = shell('#/profile', `<div class="empty-collection">Не удалось загрузить: ${esc(r.error.message)}</div>`); return; } data = r.data; }
  const card = (x) => {
    const on = alive(x.active_until); const l = x.last || {}; const rec = l.billing === 'recurring'; const off = !!x.autorenew_off_at;
    return `<div class="cm-box bill">
      <div class="bill-head"><div><small class="muted">Продукт</small><h3>${esc(x.title)}</h3></div>${on ? chip(rec && !off ? 'Подписка активна' : 'Доступ открыт', 'ok') : chip('Доступ закончился', 'warn')}</div>
      <div class="bill-grid">
        <div class="bill-cell"><small>Осталось</small><b>${on ? timerHtml(x.active_until) : '—'}</b><span class="muted">${esc(untilLabel(x.active_until))}</span></div>
        ${rec && on && !forever(x.active_until) ? `<div class="bill-cell"><small>${off ? 'Автопродление выключено' : 'Следующее списание'}</small><b>${off ? 'не будет' : day(x.active_until)}</b><span class="muted">${off ? 'доступ закончится в эту дату' : rub(l.price || l.amount) + ' · ' + (l.provider === 'getcourse' ? 'GetCourse' : 'Prodamus')}</span></div>`
          : `<div class="bill-cell"><small>Оплата</small><b>${l.at ? (rec ? 'Подписка' : 'Разовая') : x.source === 'manual' ? 'Выдан вручную' : '—'}</b><span class="muted">${l.at ? rub(l.amount) + ' · ' + day(l.at) : ''}</span></div>`}
        <div class="bill-cell"><small>Способ оплаты</small><b>${l.provider ? (l.provider === 'getcourse' ? 'GetCourse' : 'Prodamus') : '—'}</b><span class="muted">${esc(l.method || (l.provider ? 'карта или СБП' : ''))}</span></div>
      </div>
      <div class="row" style="margin-top:14px;flex-wrap:wrap">
        <a class="secondary" href="#/pay/${x.product_id}" style="height:40px">${on ? 'Продлить' : 'Вернуть доступ'}</a>
        ${rec && on && !forever(x.active_until) ? `<button class="secondary ${off ? '' : 'danger-text'}" data-renew="${x.product_id}|${off ? 1 : 0}" style="height:40px">${off ? 'Включить автопродление' : 'Отменить подписку'}</button>` : ''}
      </div>
      ${rec ? '<p class="hint" style="margin-top:10px">Данные карты хранит касса Prodamus – на платформе их нет. Сменить карту: оплати продление новой картой или открой ссылку из письма Prodamus о подписке.</p>' : ''}
    </div>`;
  };
  $app.innerHTML = shell('#/profile', `<div class="eyebrow"><a href="#/profile">Профиль</a></div><h1 class="page">Подписки и оплаты</h1>
    ${data.products.length ? data.products.map(card).join('') : '<div class="empty-collection">Покупок пока нет. <a href="#/pay" style="text-decoration:underline">Все продукты</a></div>'}
    <div class="cm-box"><h3>История оплат</h3>${data.payments.length ? `<table class="table"><thead><tr><th>Дата</th><th>Продукт</th><th>Сумма</th><th>Статус</th><th>Касса</th></tr></thead><tbody>
      ${data.payments.map((p) => { const [t, k] = PAY[p.status] || [p.status, 'muted']; return `<tr><td>${day(p.at)}</td><td>${esc(p.product || '')}</td><td>${rub(p.amount)}</td><td>${chip(t, k)}</td><td>${p.provider === 'getcourse' ? 'GetCourse' : 'Prodamus'}</td></tr>`; }).join('')}</tbody></table>` : '<p class="muted">Оплат пока не было.</p>'}</div>`);
  $app.querySelectorAll('[data-renew]').forEach((b) => b.onclick = async () => {
    const [pid, on] = b.dataset.renew.split('|');
    if (S.viewAs) return toast('Это режим просмотра – кнопки не работают');
    if (on === '0' && !confirm('Отменить подписку? Списаний больше не будет, доступ сохранится до конца оплаченного срока.')) return;
    const { data: r, error } = await sb.rpc('set_autorenew', { p_product: pid, p_on: on === '1' });
    if (error || r?.status !== 'ok') return toast('Не получилось. Напиши в поддержку.');
    toast(on === '1' ? 'Автопродление включено' : 'Подписка отменена – доступ сохранится до конца срока'); viewBilling({ $app, shell });
  });
}

// ── Партнёрка ─────────────────────────────────────────────
export async function viewPartner({ $app, shell }) {
  $app.innerHTML = shell('#/partner', '<div class="muted">Загрузка…</div>');
  const [m, rw] = await Promise.all([sb.rpc('my_partner'), sb.from('referral_rewards').select('*').eq('active', true).order('threshold').order('sort')]);
  if (m.error || !m.data) { $app.innerHTML = shell('#/partner', `<div class="empty-collection">Не удалось загрузить партнёрку${m.error ? ': ' + esc(m.error.message) : ''}</div>`); return; }
  const d = m.data, cfg = d.settings || {}, b = d.balance || {}, rewards = rw.data || [];
  const link = refLink(d.code, d.target_slug);
  const paid = d.paid_count || 0;
  const tiers = [...new Set(rewards.map((r) => r.threshold))];
  const tierHtml = (n) => { const open = paid >= n; const list = rewards.filter((r) => r.threshold === n);
    return `<div class="ref-tier"><div class="ref-tier-head"><span class="ref-num">${n}</span><b>За ${n === 1 ? 'одного приведённого' : n + ' ' + plural(n, 'приведённого', 'приведённых', 'приведённых')}</b>
      <span class="ref-need">${open ? '✓ открыто' : '🔒 нужно ещё ' + (n - paid) + ' ' + plural(n - paid, 'человек', 'человека', 'человек')}</span></div>
      <div class="ref-grid">${list.map((r) => `<div class="ref-card ${open ? 'open' : ''}">${r.image_url ? `<img src="${esc(r.image_url)}" alt="">` : '<div class="ref-ph">🎁</div>'}
        <div class="ref-body"><b>${esc(r.title)}</b>${r.description ? `<p>${esc(r.description)}</p>` : ''}
        ${r.file_path ? `<button class="ref-btn" data-file="${esc(r.file_path)}" ${open ? '' : 'disabled'}>Скачать${r.file_label ? ' · ' + esc(r.file_label) : ''}</button>`
          : r.manual ? `<span class="ref-btn ${open ? 'ok' : ''}">${open ? 'Свяжемся с тобой' : 'За ' + n + ' ' + plural(n, 'друга', 'друзей', 'друзей')}</span>`
          : `<button class="ref-btn" data-link="${r.id}" ${open ? '' : 'disabled'}>Открыть</button>`}</div></div>`).join('')}</div></div>`; };
  $app.innerHTML = shell('#/partner', `<div class="eyebrow">Партнёрка</div><h1 class="page">Приводи друзей – получай деньги</h1>
    <div class="cm-box ref-top"><div class="ref-link-h"><span>🔗</span><b>Твоя реферальная ссылка</b></div>
      <div class="ref-stats"><div><b class="ref-big">${d.invited || 0}</b><span>${plural(d.invited || 0, 'человек', 'человека', 'человек')} по ссылке</span></div><div><b class="ref-big">${paid}</b><span>${plural(paid, 'оплатил', 'оплатили', 'оплатили')}</span></div></div>
      <div class="row" style="flex-wrap:wrap"><input class="input" readonly value="${esc(link)}" style="flex:1;min-width:220px"><button class="primary" id="refcopy">Скопировать</button></div>
      ${S.viewAs ? '<p class="hint">Режим просмотра: показана ссылка администратора.</p>' : ''}</div>
    ${cfg.enabled ? `<div class="cm-box"><h3>Деньги за приведённых</h3>
      <p class="muted" style="margin:4px 0 14px">${cfg.mode === 'fixed' ? `Ты получаешь <b style="color:#fff">${rub(cfg.fixed)}</b> за каждого, кто пришёл по твоей ссылке и оплатил.` : `Ты получаешь <b style="color:#fff">${esc(cfg.percent)}%</b> с ${cfg.scope === 'first' ? 'первой оплаты' : 'каждой оплаты, включая продления,'} каждого, кто пришёл по твоей ссылке.`} Начисление можно вывести через ${esc(cfg.hold_days)} ${plural(+cfg.hold_days || 0, 'день', 'дня', 'дней')} – это срок на возврат. Минимальный вывод – ${rub(cfg.min_payout)}.</p>
      <div class="bal"><div><small>Доступно к выводу</small><b class="green">${rub(b.available)}</b></div><div><small>На проверке</small><b>${rub(b.hold)}</b></div><div><small>Запрошено</small><b>${rub(b.requested)}</b></div><div><small>Выплачено</small><b>${rub(b.paid)}</b></div></div>
      ${+b.debt < 0 ? `<p class="hint" style="color:var(--danger)">После возврата оплаты из баланса вычтется ${rub(-b.debt)}.</p>` : ''}
      <div class="payout"><div class="field" style="margin:0"><label>Сумма</label><input class="input" id="pa" type="number" min="0" value="${Math.floor(+b.available || 0)}"></div>
        <div class="field" style="margin:0;flex:1"><label>Куда перевести</label><input class="input" id="pd" placeholder="Телефон для СБП и банк, например +7… Т-Банк"></div>
        <button class="primary" id="pgo" ${+b.available >= +cfg.min_payout && +b.available > 0 ? '' : 'disabled'}>Запросить выплату</button></div>
      ${d.earnings.length ? `<h4 class="sub-h">Начисления</h4><table class="table"><thead><tr><th>Дата</th><th>Кто</th><th>Оплата</th><th>Тебе</th><th></th></tr></thead><tbody>${d.earnings.map((e) => `<tr><td>${day(e.at)}</td><td>${esc(e.who)}</td><td>${rub(e.base)}</td><td><b>${rub(e.amount)}</b></td><td>${e.status === 'canceled' ? chip('возврат', 'warn') : new Date(e.at).getTime() + (cfg.hold_days || 0) * 864e5 > Date.now() ? chip('на проверке', 'muted') : chip('доступно', 'ok')}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">Начислений пока нет – поделись ссылкой.</p>'}
      ${d.payouts.length ? `<h4 class="sub-h">Выплаты</h4><table class="table"><thead><tr><th>Дата</th><th>Сумма</th><th>Статус</th><th></th></tr></thead><tbody>${d.payouts.map((o) => `<tr><td>${day(o.at)}</td><td>${rub(o.amount)}</td><td>${o.status === 'paid' ? chip('выплачено', 'ok') : o.status === 'rejected' ? chip('отклонено', 'warn') : chip('в работе', 'muted')}</td><td class="muted">${esc(o.note || '')}</td></tr>`).join('')}</tbody></table>` : ''}
    </div>` : ''}
    ${tiers.length ? `<div class="cm-box"><h3>Награды за друзей</h3>${tiers.map(tierHtml).join('')}</div>` : ''}`);
  document.getElementById('refcopy').onclick = async () => { try { await navigator.clipboard.writeText(link); toast('Ссылка скопирована'); } catch { toast('Выдели ссылку и скопируй вручную'); } };
  document.getElementById('pgo')?.addEventListener('click', async () => {
    if (S.viewAs) return toast('Это режим просмотра');
    const amount = +document.getElementById('pa').value, details = document.getElementById('pd').value.trim();
    const { data: r, error } = await sb.rpc('request_payout', { p_amount: amount, p_details: details });
    if (error) return toast('Ошибка: ' + error.message);
    if (r.status !== 'ok') return toast(r.message || 'Не получилось');
    toast('Заявка отправлена – выплатим вручную в ближайшие дни'); viewPartner({ $app, shell });
  });
  $app.querySelectorAll('[data-file]').forEach((x) => x.onclick = async () => {
    const { data: s, error } = await sb.storage.from('reward-files').createSignedUrl(x.dataset.file, 600, { download: true });
    if (error) return toast('Файл пока недоступен'); location.href = s.signedUrl;
  });
  $app.querySelectorAll('[data-link]').forEach((x) => x.onclick = async () => {
    const { data: u } = await sb.rpc('reward_link', { p_id: x.dataset.link });
    if (!u) return toast('Награда пока недоступна'); window.open(u, '_blank', 'noopener');
  });
}
