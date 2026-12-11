/* ============================================================
   ui.js —— 可复用的 HTML 片段（只产出字符串，不碰状态）
   页头、导航这些"全局外壳"在 index.html 里，不在这里——
   页面只负责返回自己的内容。
   ============================================================ */

(function (MC) {
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  var ui = {
    esc: esc,

    /* ---- 小标题 ---- */
    section: function (text) {
      return '<div class="section-title">' + esc(text) + '</div>';
    },

    /* ---- 空状态 ---- */
    empty: function (icon, title, desc) {
      return '<div class="empty">' +
        '<div class="empty-icon">' + esc(icon) + '</div>' +
        '<div class="empty-title">' + esc(title) + '</div>' +
        '<div class="empty-desc">' + (desc || '') + '</div>' +
      '</div>';
    },

    /* ---- 加载骨架 ---- */
    loading: function () {
      return '<div class="stack" style="margin-top:20px">' +
        '<div class="sk" style="height:220px"></div>' +
        '<div class="sk" style="height:160px"></div>' +
      '</div>';
    },

    /* ---- 三格统计 ---- */
    stats: function (items) {
      return '<div class="stats">' + items.map(function (it) {
        return '<div class="stat">' +
          '<b>' + esc(it.value) + '</b>' +
          '<span>' + esc(it.label) + '</span>' +
        '</div>';
      }).join('') + '</div>';
    },

    /* ---- 轻提示 ---- */
    toast: (function () {
      var timer = null;
      return function (msg) {
        var el = document.getElementById('toast');
        if (!el) return;
        el.textContent = msg;
        el.classList.add('is-show');
        clearTimeout(timer);
        timer = setTimeout(function () { el.classList.remove('is-show'); }, 1900);
      };
    })()
  };

  MC.ui = ui;
})(window.MC);
