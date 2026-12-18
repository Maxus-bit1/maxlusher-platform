// head.js – синхронно в <head>: анти-iframe, режим светлая/тёмная, тема оформления
// защита от кликджекинга: сайт нельзя открыть внутри чужого iframe
if (window.self !== window.top) { try { window.top.location = window.self.location.href; } catch (e) {} document.documentElement.style.display = 'none'; throw new Error('framed'); }
    // светлая / тёмная / как в системе (тема Family Office): выбор хранится в браузере
    (function () {
      var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
      window.applyMode = function () {
        var p = 'system'; try { p = localStorage.getItem('lusher-mode') || 'system'; } catch (e) {}
        var dark = p === 'dark' || (p === 'system' && mq && mq.matches);
        document.documentElement.dataset.pref = p;
        document.documentElement.dataset.mode = dark ? 'dark' : 'light';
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
