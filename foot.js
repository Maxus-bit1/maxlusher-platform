// foot.js – кнопка переключения концептов оформления
    (function () {
      var b = document.getElementById('theme-switch');
      var cur = function () { return document.documentElement.dataset.theme; };
      var label = function () { var t = THEMES.find(function (x) { return x[0] === cur(); }); b.textContent = '◐ ' + (t ? t[1] : ''); };
      b.onclick = function () {
        var i = THEMES.findIndex(function (x) { return x[0] === cur(); });
        var n = THEMES[(i + 1) % THEMES.length][0];
        document.documentElement.dataset.theme = n;
        document.getElementById('theme-css').href = n === 'faza' ? '' : 'theme-' + n + '.css' + (window.THEME_V || '');
        if (n === 'faza') document.getElementById('theme-css').removeAttribute('href');
        label();
      };
      label();
    })();
