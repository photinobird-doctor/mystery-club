/* ============================================================
   app.js —— 启动与全局交互
   1. 主题：读偏好、切换、同步按钮
   2. 顶栏 / 底栏：由 config.tabs 生成
   3. 事件委托：一个监听器管全站点击
   4. 启动路由
   ============================================================ */

(function (MC) {
  var SUN =
    '<circle cx="12" cy="12" r="4"/>' +
    '<path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  var MOON = '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>';

  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  /* 只改界面，不写存储（启动时用，避免把"跟随系统"变成"永久记住"） */
  function paintThemeUI(mode) {
    var label = document.getElementById('themeLabel');
    var icon = document.getElementById('themeIcon');
    if (label) label.textContent = mode === 'dark' ? '黑夜' : '白天';
    if (icon) icon.innerHTML = mode === 'dark' ? MOON : SUN;

    /* 手机浏览器地址栏跟着变，不然上面会多一条突兀的白边 */
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', mode === 'dark' ? '#0b0d1c' : '#f5f2ea');
  }

  function setTheme(mode, remember) {
    document.documentElement.setAttribute('data-theme', mode);
    paintThemeUI(mode);
    if (remember) {
      try { localStorage.setItem('mc-theme', mode); } catch (e) {}
    }
  }

  /* ---------- 顶栏 / 底栏 ---------- */
  MC.chrome = {
    mount: function () {
      var tabs = MC.config.tabs;

      var nav = document.getElementById('mainnav');
      if (nav) {
        nav.innerHTML = tabs.map(function (t) {
          return '<a href="#' + t.path + '" data-nav="' + t.path + '" data-path="' + t.path + '">' +
            MC.ui.esc(t.label) + '</a>';
        }).join('');
      }

      var bar = document.getElementById('tabbar');
      if (bar) {
        bar.innerHTML = tabs.map(function (t) {
          return '<button class="tab" data-nav="' + t.path + '" data-path="' + t.path + '">' +
            MC.ui.esc(t.label) + '</button>';
        }).join('');
      }

      paintThemeUI(currentTheme());
    },

    /* 每次路由切换后调用：高亮当前项、刷新连续天数与头像 */
    update: function (path) {
      var i;

      var links = document.querySelectorAll('#mainnav a');
      for (i = 0; i < links.length; i++) {
        var lp = links[i].getAttribute('data-path');
        links[i].classList.toggle('is-active', path === lp || path.indexOf(lp + '/') === 0);
      }

      var tabs = document.querySelectorAll('#tabbar .tab');
      for (i = 0; i < tabs.length; i++) {
        var tp = tabs[i].getAttribute('data-path');
        tabs[i].classList.toggle('is-active', path === tp || path.indexOf(tp + '/') === 0);
      }

      var pill = document.getElementById('streakPill');
      if (pill) pill.textContent = '连续 ' + (MC.store.data.streak.count || 0) + ' 天';

      var av = document.getElementById('avatar');
      if (av) {
        var name = MC.store.displayName();
        av.textContent = name ? name.slice(0, 1) : '无';
      }
    }
  };

  /* ---------- 全局动作（页面可以往这里加自己的） ---------- */
  MC.actions = MC.actions || {};

  /* ---------- 事件委托：一个监听器管全站 ---------- */
  function bindEvents() {
    var themeBtn = document.getElementById('themeBtn');
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        setTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
      });
    }

    document.addEventListener('click', function (e) {
      var nav = e.target.closest('[data-nav]');
      if (nav) {
        e.preventDefault();
        MC.router.go(nav.getAttribute('data-nav'));
        return;
      }

      var back = e.target.closest('[data-back]');
      if (back) {
        e.preventDefault();
        MC.router.back();
        return;
      }

      var act = e.target.closest('[data-action]');
      if (act) {
        var fn = MC.actions[act.getAttribute('data-action')];
        if (typeof fn === 'function') {
          e.preventDefault();
          fn(act, e);
        } else {
          console.warn('[app] 未注册的动作：' + act.getAttribute('data-action'));
        }
      }
    });

    document.addEventListener('change', function (e) {
      var el = e.target.closest('[data-change]');
      if (!el) return;
      var fn = MC.actions[el.getAttribute('data-change')];
      if (typeof fn === 'function') fn(el, e);
    });
  }

  /* ---------- 启动 ---------- */
  function boot() {
    MC.store.init();
    MC.chrome.mount();
    bindEvents();
    MC.router.start();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window.MC);
