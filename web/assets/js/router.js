/* ============================================================
   router.js —— 极简哈希路由
   地址形如：#/today、#/case/c001
   好处：刷新不丢页、可以分享链接、手机返回键直接可用
   0.3.0：页面只返回内容，外壳（顶栏/底栏）由 index.html 与 app.js 负责
   ============================================================ */

(function (MC) {
  var routes = [];

  function parse(hash) {
    var p = String(hash || '').replace(/^#/, '');
    if (!p || p === '/') p = '/today';
    return p.split('?')[0];
  }

  function chrome(path) {
    if (MC.chrome && MC.chrome.update) MC.chrome.update(path);
  }

  var router = {
    /* 注册页面：router.add('/case/:id', 函数) */
    add: function (pattern, view) {
      routes.push({
        pattern: pattern,
        parts: pattern.split('/').filter(Boolean),
        view: view
      });
    },

    match: function (path) {
      var parts = path.split('/').filter(Boolean);
      for (var i = 0; i < routes.length; i++) {
        var r = routes[i];
        if (r.parts.length !== parts.length) continue;

        var params = {};
        var ok = true;
        for (var j = 0; j < r.parts.length; j++) {
          var seg = r.parts[j];
          if (seg.charAt(0) === ':') {
            params[seg.slice(1)] = decodeURIComponent(parts[j]);
          } else if (seg !== parts[j]) {
            ok = false;
            break;
          }
        }
        if (ok) return { route: r, params: params, path: path };
      }
      return null;
    },

    current: function () {
      return parse(location.hash);
    },

    go: function (path) {
      if (location.hash === '#' + path) {
        router.render();
      } else {
        location.hash = path;
      }
    },

    back: function () {
      if (history.length > 1) history.back();
      else router.go('/today');
    },

    render: async function () {
      var path = parse(location.hash);
      var matched = router.match(path);
      var viewEl = document.getElementById('view');

      if (!matched) {
        viewEl.innerHTML =
          MC.ui.empty('404', '这里没有案子', '检查一下链接，或者回到今日卷宗。') +
          '<div class="act-row"><a class="btn btn--primary" href="#/today" data-nav="/today">回到今日</a></div>';
        chrome(path);
        return;
      }

      viewEl.innerHTML = MC.ui.loading();

      var html;
      try {
        html = await matched.route.view({ params: matched.params, path: path });
      } catch (err) {
        console.error('[router] 页面渲染失败：', err);
        html = MC.ui.empty('!', '页面出错了', '按 F12 打开控制台，把红色报错记下来。');
      }

      viewEl.innerHTML = html;
      chrome(path);
      window.scrollTo(0, 0);

      if (typeof MC.afterRender === 'function') MC.afterRender(path);
    },

    start: function () {
      window.addEventListener('hashchange', router.render);
      router.render();
    }
  };

  MC.router = router;
})(window.MC);
