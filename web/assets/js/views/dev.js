/* ============================================================
   views/dev.js —— 样式总览（#/dev）
   这不是给社员看的页面，是改样式时的样板间。
   改了 tokens.css 之后，来这里一眼就能看出哪里坏了。
   ============================================================ */

(function (MC) {
  MC.views = MC.views || {};

  var SWATCHES = [
    ['--bg', '页面底'],
    ['--panel', '卡片'],
    ['--panel-2', '浮起'],
    ['--line', '描边'],
    ['--text', '主文字'],
    ['--dim', '正文'],
    ['--muted', '辅助'],
    ['--accent', '强调'],
    ['--seal', '印章']
  ];

  function swatches() {
    return SWATCHES.map(function (s) {
      return '<div style="border:1px solid var(--line);border-radius:10px;overflow:hidden">' +
        '<div style="height:52px;background:var(' + s[0] + ')"></div>' +
        '<div style="padding:6px 8px;font-family:var(--font-mono);font-size:9.5px;color:var(--muted)">' +
          s[0] + '<br>' + s[1] +
        '</div>' +
      '</div>';
    }).join('');
  }

  MC.views.dev = function () {
    return '<div class="kicker">STYLE GUIDE</div>' +
      '<h1 class="page-title">样式总览</h1>' +
      '<p class="page-sub">改完 tokens.css 或 app.css，先来这里看一眼。</p>' +

      '<div class="grid">' +

        '<section class="stack">' +

          '<div>' + MC.ui.section('颜色 · 当前主题') +
            '<div class="card" style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">' +
              swatches() +
            '</div>' +
          '</div>' +

          '<div>' + MC.ui.section('颜色 · 白天主题') +
            '<div data-theme="light" style="background:var(--bg);padding:16px;border-radius:16px;border:1px solid var(--line)">' +
              '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">' + swatches() + '</div>' +
            '</div>' +
          '</div>' +

          '<div>' + MC.ui.section('标题') +
            '<div class="card">' +
              '<h1 class="page-title" style="margin-top:0">卷宗标题</h1>' +
              '<h1 class="hero-title" style="font-size:34px">主视觉标题</h1>' +
              '<div class="kicker">CASE 001 · 逻辑</div>' +
              '<p class="page-sub" style="margin-top:12px">正文段落。行高 2，偏柔和的字色，长段落不刺眼。</p>' +
            '</div>' +
          '</div>' +

          '<div>' + MC.ui.section('按钮') +
            '<div class="card">' +
              '<div class="act-row" style="margin-top:0">' +
                '<button class="btn btn--primary">主按钮</button>' +
                '<button class="btn">次按钮</button>' +
                '<button class="btn btn--ghost">幽灵按钮</button>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div>' + MC.ui.section('表单') +
            '<div class="card">' +
              '<label class="field" style="margin-top:0">' +
                '<span class="field-label">输入</span>' +
                '<input class="input" placeholder="输入点什么">' +
              '</label>' +
              '<label class="field">' +
                '<span class="field-label">多行</span>' +
                '<textarea class="textarea" placeholder="写下你的推理"></textarea>' +
              '</label>' +
            '</div>' +
          '</div>' +

        '</section>' +

        '<aside class="stack">' +

          '<div>' + MC.ui.section('标签') +
            '<div class="card">' +
              '<span class="badge">默认</span> ' +
              '<span class="badge badge--demo">示例</span> ' +
              '<span class="badge badge--done">已解</span>' +
            '</div>' +
          '</div>' +

          '<div>' + MC.ui.section('结论条') +
            '<div class="card" style="padding:12px">' +
              '<div class="result-strip" style="margin:0">' +
                '<span>命中 <b>2</b> / 3 个要点</span>' +
                '<span class="rs-score"><b>7</b> 分</span>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div>' + MC.ui.section('要点') +
            '<div class="card">' +
              '<div class="kp-list">' +
                '<button class="kp is-hit"><span class="kp-mark">✓</span>' +
                  '<span class="kp-label">命中的要点长这样</span>' +
                  '<span class="kp-points">+4</span></button>' +
                '<button class="kp"><span class="kp-mark">○</span>' +
                  '<span class="kp-label">没命中的要点长这样</span>' +
                  '<span class="kp-points">3</span></button>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div>' + MC.ui.section('列表') +
            '<div class="list">' +
              '<button class="item">' +
                '<span class="item-no">001</span>' +
                '<span class="item-main"><span class="item-title">列表标题</span>' +
                '<span class="item-sub">补充说明</span></span>' +
                '<span class="item-right">未解</span>' +
              '</button>' +
              '<button class="item">' +
                '<span class="item-no">002</span>' +
                '<span class="item-main"><span class="item-title">已解的样子</span>' +
                '<span class="item-sub">逻辑 · 1 分钟</span></span>' +
                '<span class="item-right is-done">已解</span>' +
              '</button>' +
            '</div>' +
          '</div>' +

          '<div>' + MC.ui.section('统计') +
            '<div class="card">' +
              MC.ui.stats([
                { value: 6, label: '连续天数' },
                { value: 3, label: '已解' },
                { value: 24, label: '积分' }
              ]) +
            '</div>' +
          '</div>' +

          '<div>' + MC.ui.section('空状态') +
            MC.ui.empty('空', '这里什么都没有', '空状态也是页面的一部分，别让它光秃秃。') +
          '</div>' +

        '</aside>' +
      '</div>';
  };

  MC.router.add('/dev', MC.views.dev);
})(window.MC);
