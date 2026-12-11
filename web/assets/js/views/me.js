/* ============================================================
   views/me.js —— 我的
   这一页承担三件事：自报家门、看战绩、以及"这个站还有哪些东西"
   ============================================================ */

(function (MC) {
  MC.views = MC.views || {};

  /* 诡计图鉴：解一份卷宗点亮一个。以后可以接后台真实数据 */
  var TRICKS = [
    '密室', '叙述性诡计', '无面尸', '暴风雪山庄',
    '双胞胎', '时刻表诡计', '不可能犯罪', '童谣杀人'
  ];

  MC.actions.rename = async function (el) {
    var res = await MC.api.setNickname(el.value);
    if (res.ok) {
      MC.ui.toast('记住了，' + res.nickname);
      MC.router.render();
    } else {
      MC.ui.toast('昵称不能为空');
      el.value = MC.store.displayName();
    }
  };

  MC.actions.reset = function () {
    if (window.confirm('清空这台设备上的所有记录？不可撤销。')) {
      MC.api.resetAll();
    }
  };

  MC.actions.trick = function (el) {
    var name = el.getAttribute('data-name');
    MC.ui.toast(name ? '已点亮：' + name : '解一份卷宗，点亮一个诡计');
  };

  function fmtDate(ts) {
    if (!ts) return '—';
    var d = new Date(ts);
    return d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate();
  }

  MC.views.me = async function () {
    var p = await MC.api.getProfile();
    var stats = p.stats;

    var tricks = '';
    if (MC.config.features.tricks) {
      tricks = '<div class="trick-grid">' +
        TRICKS.map(function (name, i) {
          var on = i < stats.solved;
          return '<div class="trick' + (on ? ' is-on' : '') + '" ' +
            'data-action="trick" data-name="' + (on ? MC.ui.esc(name) : '') + '">' +
            (on ? MC.ui.esc(name) : '？') +
          '</div>';
        }).join('') +
      '</div>' +
      '<p class="fineprint" style="margin-top:10px">解一份卷宗点亮一个。集齐之后…… 到时候再说。</p>';
    }

    return '<div class="kicker">我的</div>' +
      '<h1 class="page-title">' + MC.ui.esc(p.nickname || '无名侦探') + '</h1>' +
      '<p class="page-sub">ID ' + MC.ui.esc(p.id) + '　·　加入于 ' + fmtDate(p.joinedAt) +
        '　·　数据只存在这台设备上</p>' +

      '<div class="grid">' +
        '<section class="stack">' +
          '<div class="card">' +
            '<label class="field" style="margin-top:0">' +
              '<span class="field-label">昵称（社团里怎么称呼你）</span>' +
              '<input class="input" id="nickInput" maxlength="12" ' +
                'placeholder="输入昵称，回车保存" value="' + MC.ui.esc(p.nickname) + '" ' +
                'data-change="rename">' +
            '</label>' +
          '</div>' +

          '<div>' + MC.ui.section('其他') +
            '<button class="row-btn" data-nav="/dev">' +
              '<span><span class="rt">样式总览</span>' +
              '<span class="rs">颜色、字号、组件长什么样</span></span>' +
              '<span style="color:var(--muted)">›</span>' +
            '</button>' +
            '<button class="row-btn" data-action="reset">' +
              '<span><span class="rt">清空本地数据</span>' +
              '<span class="rs">调试用。会删掉这台设备上的所有记录</span></span>' +
              '<span style="color:var(--muted)">›</span>' +
            '</button>' +
          '</div>' +
        '</section>' +

        '<aside class="stack">' +
          '<div>' + MC.ui.section('战绩') +
            '<div class="card">' +
              MC.ui.stats([
                { value: stats.streak, label: '连续天数' },
                { value: stats.solved, label: '已解' },
                { value: stats.points, label: '积分' }
              ]) +
            '</div>' +
          '</div>' +

          (MC.config.features.tricks
            ? '<div>' + MC.ui.section('诡计图鉴') + '<div class="card">' + tricks + '</div></div>'
            : '') +

          '<p class="fineprint">' + MC.ui.esc(MC.config.name) + ' v' + MC.config.version +
            '<br>本站偶尔会说谎 —— 请保持怀疑。</p>' +
        '</aside>' +
      '</div>';
  };

  MC.router.add('/me', MC.views.me);
})(window.MC);
