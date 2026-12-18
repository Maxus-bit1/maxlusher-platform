// Кабинет ученика: «Управление подпиской» (#/billing) и «Партнёрка» (#/partner) – по образцу ФАЗЫ.
import { sb, S, esc, toast, plural, timerHtml, untilLabel, refLink, callFn, httpsUrl } from './app.js?v=1797623479';

const rub = (n) => (Number(n) || 0).toLocaleString('ru-RU', { maximumFractionDigits: 2 }) + ' ₽';
const day = (d) => new Date(d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
const forever = (v) => /infinity/i.test(String(v));
const alive = (v) => forever(v) || new Date(v).getTime() > Date.now();
const PAY = { applied: ['Оплачено', 'ok'], pending: ['Ждёт привязки почты', 'warn'], refunded: ['Возврат', 'warn'], underpaid: ['Оплачено меньше цены', 'warn'], ignored: ['Не прошла', 'muted'], unmatched: ['На проверке', 'warn'] };
const chip = (t, k) => `<span class="chip ${k}">${esc(t)}</span>`;

// ── Управление подпиской (как у ФАЗЫ): способ оплаты, следующее списание, история списаний ──
const CARD_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/></svg>';
const time = (d) => new Date(d).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
const kassa = (p) => p === 'getcourse' ? 'GetCourse' : 'Prodamus';
// способ оплаты из payment_type кассы: «СБП» → «СБП – быстрые платежи», карты → «Банковская карта»
const methodName = (l) => {
  const m = String(l.method || '').trim();
  if (/сбп|sbp|система быстрых/i.test(m)) return 'СБП – быстрые платежи';
  if (/visa|master|mir\b|мир\b|maestro|unionpay|card|карт|bank|банк/i.test(m)) return 'Банковская карта';
  if (m) return m;
  return l.provider === 'getcourse' ? 'GetCourse' : l.provider ? 'Банковская карта или СБП' : '';
};
// последние 4 цифры карты, если касса их прислала (в my_billing сейчас нет – покажется, когда добавим поле)
const cardMask = (l) => { for (const k of ['card_last4', 'last4', 'card_mask', 'masked_pan', 'pan', 'card', 'card_number']) { const d = String(l[k] ?? '').replace(/\D/g, ''); if (d.length >= 4) return d.slice(-4); } return ''; };

function addCardModal(pid) {
  if (S.viewAs) return toast('Это режим просмотра – кнопки не работают');
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal" style="max-width:480px" role="dialog" aria-modal="true"><h2>Добавить карту</h2>
    <p>Данные карты хранит касса Prodamus – на платформе их нет. Новая карта привязывается при следующей оплате: оплати продление этой картой, и следующие списания пойдут с неё.</p>
    <div class="row" style="margin-top:18px"><a class="primary" href="#/pay/${esc(pid)}" data-x>Оплатить и привязать</a><button class="secondary" type="button" data-x>Отмена</button></div></div>`;
  bg.addEventListener('mousedown', (e) => { if (e.target === bg) bg.remove(); });
  bg.querySelectorAll('[data-x]').forEach((x) => x.addEventListener('click', () => bg.remove()));
  document.body.appendChild(bg);
}

export async function viewBilling({ $app, shell }) {
  $app.innerHTML = shell('#/profile', '<div class="muted">Загрузка…</div>');
  let data;
  if (S.viewAs) data = { products: S.grants.map((g) => ({ product_id: g.product_id, title: S.products.find((p) => p.id === g.product_id)?.title || 'Продукт', active_until: g.active_until, source: 'просмотр' })), payments: [] };
  else { const r = await sb.rpc('my_billing'); if (r.error) { $app.innerHTML = shell('#/profile', `<div class="empty-collection">Не удалось загрузить: ${esc(r.error.message)}</div>`); return; } data = r.data || { products: [], payments: [] }; }
  const products = data.products || [], payments = data.payments || [];
  const card = (x) => {
    const on = alive(x.active_until), l = x.last || {}, rec = l.billing === 'recurring', off = !!x.autorenew_off_at, inf = forever(x.active_until);
    // подписка – если последняя оплата регулярная ИЛИ в кассе Prodamus есть подписка по продукту
    // (подписчик мог продлить разовым тарифом – подписка в кассе при этом продолжает списывать, её надо уметь отменить)
    const ks = x.kassa_sub, kassaSub = ks === 'active' || ks === 'off';
    const sub = (rec || kassaSub) && on && !inf, pid = esc(x.product_id), last4 = cardMask(l);
    const left = `<div class="bill-box"><small class="bill-box-h">Способ оплаты</small>
      ${l.at ? `<div class="pm"><span class="pm-ico">${CARD_ICON}</span><div class="pm-t"><b>${esc(methodName(l))}</b>${last4 ? `<span class="pm-mask">•••• ${esc(last4)}</span>` : '<small>данные карты появятся после первого списания</small>'}</div>${on ? '<span class="chip ok">активная</span>' : ''}</div>
        <p class="pm-note">Касса: ${kassa(l.provider)}${l.tariff ? ' · тариф «' + esc(l.tariff) + '»' : ''}</p>`
        : `<p class="muted" style="margin:10px 0">${x.source === 'manual' ? 'Доступ выдан вручную – оплат не было.' : x.source === 'просмотр' ? 'В режиме просмотра оплаты не показываются.' : 'Оплат пока не было.'}</p>`}
      <button class="secondary pm-add" type="button" data-addcard="${pid}">+ Добавить карту</button></div>`;
    const right = `<div class="bill-box"><small class="bill-box-h">${sub ? (off ? 'Автопродление выключено' : 'Следующее списание') : 'Доступ'}</small>
      ${sub && !off ? `<div class="nx-date">${day(x.active_until)}</div><div class="nx-meta">в ${time(x.active_until)} · ${rec ? `<b>${rub(l.price || l.amount)}</b> · спишем с карты` : 'спишем с карты по тарифу подписки'}</div>`
        : sub ? `<div class="nx-date">до ${day(x.active_until)}</div><div class="nx-meta">Автопродление выключено, доступ до ${day(x.active_until)} – списаний больше не будет.</div>`
        : on ? `<div class="nx-date">${inf ? 'Навсегда' : 'до ' + day(x.active_until)}</div><div class="nx-meta">${inf ? 'доступ без срока' : 'разовая оплата – автосписаний нет'}</div>`
        : `<div class="nx-date">Доступ закончился</div><div class="nx-meta">${esc(untilLabel(x.active_until))}</div>`}
      ${on && !inf ? `<div class="nx-left"><span class="muted">Осталось</span>${timerHtml(x.active_until)}</div>` : ''}
      <div class="nx-act"><a class="secondary" href="#/pay/${pid}">${on ? 'Продлить' : 'Вернуть доступ'}</a>
        ${sub ? (off ? (x.kassa_sub === 'off_user' || x.kassa_sub === 'finished' ? `<a class="primary" href="#/pay/${pid}">Оформить заново</a>` : `<button class="primary" type="button" data-renew="${pid}|1">Включить снова</button>`) : `<button class="nx-cancel" type="button" data-renew="${pid}|0">Отменить подписку</button>`) : ''}</div></div>`;
    return `<section class="bill-prod"><div class="bill-head"><div><small class="muted">Продукт</small><h3>${esc(x.title)}</h3></div>${on ? chip(sub && !off ? 'Подписка активна' : 'Доступ открыт', 'ok') : chip('Доступ закончился', 'warn')}</div>
      <div class="bill-two">${left}${right}</div>
      ${rec || kassaSub ? '<p class="hint" style="margin-top:10px">Данные карты хранит касса Prodamus – на платформе их нет. Сменить карту: оплати продление новой картой или открой ссылку из письма Prodamus о подписке.</p>' : ''}</section>`;
  };
  const many = new Set(payments.map((p) => p.product)).size > 1;
  $app.innerHTML = shell('#/profile', `<a class="pf-back" href="#/profile">‹ Назад</a><h1 class="page">Управление подпиской</h1>
    ${products.length ? products.map(card).join('') : '<div class="empty-collection">Покупок пока нет. <a href="#/pay" style="text-decoration:underline">Все продукты</a></div>'}
    <section class="bill-prod"><h3 style="margin:0 0 12px">История списаний</h3>${payments.length ? `<div class="tbl-wrap"><table class="table"><thead><tr><th>Дата</th>${many ? '<th>Продукт</th>' : ''}<th>Сумма</th><th>Статус</th><th>Способ оплаты</th></tr></thead><tbody>
      ${payments.map((p) => { const [t, k] = PAY[p.status] || [p.status, 'muted']; return `<tr><td class="pc-d">${day(p.at)}</td>${many ? `<td class="pc-p">${esc(p.product || '')}</td>` : ''}<td class="pc-s">${rub(p.amount)}</td><td class="pc-st">${chip(t, k)}</td><td class="pc-m">${esc(p.method ? methodName(p) : kassa(p.provider))}</td></tr>`; }).join('')}</tbody></table></div>` : '<p class="muted">Списаний пока не было.</p>'}</section>`);
  $app.querySelectorAll('[data-addcard]').forEach((b) => b.addEventListener('click', () => addCardModal(b.dataset.addcard)));
  $app.querySelectorAll('[data-renew]').forEach((b) => b.addEventListener('click', async () => {
    const [pid, on] = b.dataset.renew.split('|');
    if (S.viewAs) return toast('Это режим просмотра – кнопки не работают');
    if (on === '0' && !confirm('Отменить подписку? Списаний больше не будет, доступ сохранится до конца оплаченного срока.')) return;
    b.disabled = true;
    // сначала касса Prodamus (функция sub-manage), отметка «отменено» ставится только после её ответа
    let r; try { r = await callFn('sub-manage', { product_id: pid, on: on === '1' }); } catch { r = null; }
    b.disabled = false;
    if (r?.status !== 'ok') {
      const fallback = on === '1' ? 'Не получилось включить автопродление в кассе, попробуй позже или напиши в поддержку.'
        : 'Не получилось отключить автопродление в кассе, попробуй позже или напиши в поддержку.';
      toast(r?.message || fallback);
      if (r?.status === 'resubscribe') viewBilling({ $app, shell });
      return;
    }
    toast(on === '1' ? 'Автопродление включено' : 'Подписка отменена – доступ сохранится до конца срока'); viewBilling({ $app, shell });
  }));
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
      <div class="ref-grid">${list.map((r) => `<div class="ref-card ${open ? 'open' : ''}">${httpsUrl(r.image_url) ? `<img src="${esc(r.image_url)}" alt="">` : '<div class="ref-ph">🎁</div>'}
        <div class="ref-body"><b>${esc(r.title)}</b>${r.description ? `<p>${esc(r.description)}</p>` : ''}
        ${r.file_path ? `<button class="ref-btn" data-file="${esc(r.file_path)}" ${open ? '' : 'disabled'}>Скачать${r.file_label ? ' · ' + esc(r.file_label) : ''}</button>`
          : r.manual ? `<span class="ref-btn ${open ? 'ok' : ''}">${open ? 'Свяжемся с тобой' : 'За ' + n + ' ' + plural(n, 'друга', 'друзей', 'друзей')}</span>`
          : `<button class="ref-btn" data-link="${r.id}" ${open ? '' : 'disabled'}>Открыть</button>`}</div></div>`).join('')}</div></div>`; };
  $app.innerHTML = shell('#/partner', `<div class="eyebrow"><a href="#/profile">Профиль</a></div><h1 class="page">Реферальная программа</h1><p class="salute">Приводи друзей – получай деньги с каждой их оплаты и подарки за приведённых</p>
    <div class="ref-layout"><div class="ref-col"><div class="cm-box ref-top"><h3>Твоя реферальная ссылка</h3>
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
    </div><div class="ref-col">${tiers.length ? `<div class="cm-box"><h3>Награды за друзей</h3>${tiers.map(tierHtml).join('')}</div>` : ''}</div></div>`);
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
    if (!httpsUrl(u)) return toast('Награда пока недоступна'); window.open(u, '_blank', 'noopener');
  });
}
