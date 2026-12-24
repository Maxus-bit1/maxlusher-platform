// head.js – синхронно в <head>: анти-iframe, режим светлая/тёмная, тема оформления
// защита от кликджекинга: сайт нельзя открыть внутри чужого iframe
// исключение – веб-версия Telegram: она открывает мини-апп в iframe
(function () {
  if (window.self === window.top) return;
  var a = location.ancestorOrigins, ok = !!(a && a.length);
  // браузер без ancestorOrigins: смотрим, кто открыл страницу
  if (!a && window.parent === window.top) { try { ok = new URL(document.referrer).origin === 'https://web.telegram.org'; } catch (e) {} }
  if (a && ok) for (var i = 0; i < a.length; i++) if (a[i] !== 'https://web.telegram.org') ok = false;
  if (ok) { window.TG_FRAME = true; return; }
  try { window.top.location = window.self.location.href; } catch (e) {}
  document.documentElement.style.display = 'none'; throw new Error('framed');
})();
// ── мини-апп Telegram: свой мост вместо скрипта с telegram.org (он может быть недоступен без VPN) ──
(function () {
  var P = window.TelegramWebviewProxy, ext = window.external, d = {}, saved = {};
  var native = !!(P && P.postEvent) || !!(ext && 'notify' in ext);
  var h = location.hash.slice(1), hasData = /(^|[?&])tgWebAppData=/.test(h);
  if (hasData) {
    var q = new URLSearchParams(h.indexOf('?') > -1 && h.indexOf('?') < h.indexOf('tgWebAppData=') ? h.slice(h.indexOf('?') + 1) : h);
    d = { init: q.get('tgWebAppData') || '', theme: q.get('tgWebAppThemeParams') || '', start: q.get('tgWebAppStartParam') || '' };
    if (!d.start) try { d.start = new URLSearchParams(d.init).get('start_param') || ''; } catch (e) {}
  } else { try { saved = JSON.parse(sessionStorage.getItem('tga') || '{}'); } catch (e) {} d = { init: saved.init || '', theme: saved.theme || '' }; }
  // данные Telegram из адреса принимаем только внутри самого Telegram, а не в обычном браузере
  if (d.init && (native || window.TG_FRAME)) {
    try { sessionStorage.setItem('tga', JSON.stringify({ init: d.init, theme: d.theme })); } catch (e) {}
    var on = {};
    var recv = function (t, data) { (on[t] || []).forEach(function (f) { f(data || {}); }); };
    window.Telegram = window.Telegram || {}; window.Telegram.WebView = { receiveEvent: recv };
    window.TelegramGameProxy_receiveEvent = recv; window.TelegramGameProxy = { receiveEvent: recv };
    if (window.TG_FRAME) window.addEventListener('message', function (e) {
      if (e.source !== window.parent || e.origin !== 'https://web.telegram.org') return;
      try { var m = JSON.parse(e.data); recv(m.eventType, m.eventData); } catch (x) {}
    });
    var post = function (t, data) {
      try {
        if (P && P.postEvent) P.postEvent(t, JSON.stringify(data || {}));
        else if (window.TG_FRAME) window.parent.postMessage(JSON.stringify({ eventType: t, eventData: data || {} }), 'https://web.telegram.org');
        else ext.notify(JSON.stringify({ eventType: t, eventData: data || {} }));
      } catch (e) {}
    };
    var theme = {}; try { theme = JSON.parse(d.theme || '{}') || {}; } catch (e) {}
    window.TGA = {
      init: d.init, post: post, theme: theme, on: function (t, f) { (on[t] = on[t] || []).push(f); },
      // внешние ссылки – в браузер, ссылки t.me – в сам Telegram
      open: function (u) {
        var x; try { x = new URL(u, location.href); } catch (e) { return; }
        if (/^(t\.me|telegram\.me)$/i.test(x.hostname)) return post('web_app_open_tg_link', { path_full: x.pathname + x.search });
        if (x.protocol === 'https:') post('web_app_open_link', { url: x.href });
      },
    };
    window.open = function (u) { if (u) window.TGA.open(u); return null; };
    document.documentElement.classList.add('tga');
  }
  // куда открыть: ?go=lib_<адрес> | library | join_<адрес> (кнопки бота) или startapp-параметр
  var sp = new URLSearchParams(location.search), go = sp.get('go') || (window.TGA && d.start) || '', to = '', m;
  if ((m = /^lib_([a-z0-9][a-z0-9-]{1,47})$/.exec(go))) to = '#/library/' + m[1];
  else if (go === 'library') to = '#/library';
  else if ((m = /^join_([a-z0-9][a-z0-9-]{1,40})$/.exec(go))) to = '#/join/' + m[1];
  else if ((m = /^ref_([a-z0-9]{4,16})$/i.exec(go))) { try { localStorage.setItem('ref', m[1].toLowerCase()); localStorage.setItem('ref_at', Date.now()); } catch (e) {} }
  if (sp.has('go') || hasData) {
    sp.delete('go'); var rest = sp.toString();
    history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + (to || (/^#\//.test(location.hash) && !hasData ? location.hash : '#/')));
  }
})();
    // светлая / тёмная / как в системе (тема Family Office): выбор хранится в браузере
    (function () {
      var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
      window.applyMode = function () {
        var p = 'system'; try { p = localStorage.getItem('lusher-mode') || 'system'; } catch (e) {}
        var sys = mq && mq.matches, bg = window.TGA && /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(window.TGA.theme.bg_color || '');
        if (bg) sys = parseInt(bg[1], 16) * .3 + parseInt(bg[2], 16) * .59 + parseInt(bg[3], 16) * .11 < 128;
        var dark = p === 'dark' || (p === 'system' && sys);
        document.documentElement.dataset.pref = p;
        document.documentElement.dataset.mode = dark ? 'dark' : 'light';
        if (window.tgPaint) window.tgPaint();
        document.querySelectorAll('[data-mode-set]').forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.modeSet === p)); });
      };
      window.setMode = function (n) {
        try { localStorage.setItem('lusher-mode', n); } catch (e) {}
        applyMode();
      };
      window.nextMode = function () {
        var order = ['system', 'light', 'dark'], cur = document.documentElement.dataset.pref || 'system';
        var n = order[(order.indexOf(cur) + 1) % order.length];
        try { localStorage.setItem('lusher-mode', n); } catch (e) {}
        applyMode();
      };
      applyMode();
      if (window.TGA) window.TGA.on('theme_changed', function (e) { if (e.theme_params) { window.TGA.theme = e.theme_params; applyMode(); } });
      if (mq && mq.addEventListener) mq.addEventListener('change', applyMode);
    })();
    window.THEMES = [['dark', 'Тёмная'], ['family', 'Family Office'], ['soft', 'Мягкая'], ['base', 'База'], ['air', 'Воздух'], ['mono', 'Моно'], ['paper', 'Бумага'], ['dash', 'Панель'], ['glass', 'Стекло']];
    (function () {
      // основная тема – «Мягкая» (с 18.12, поверх Family Office); Family Office – ?theme=family; старая тёмная – ?theme=dark; концепты можно открыть по адресу ?theme=paper | dash | glass
      var t = new URLSearchParams(location.search).get('theme') || 'soft';
      document.documentElement.dataset.theme = t;
      var tv = (document.querySelector('link[href^="styles.css"]') || {}).getAttribute ? (document.querySelector('link[href^="styles.css"]').getAttribute('href').split('?')[1] || '') : '';
      window.THEME_V = tv ? '?' + tv : '';
      if (t !== 'dark') document.getElementById('theme-css').href = 'theme-' + t + '.css' + window.THEME_V;
    })();
