/* ============================================================
   views/today.js —— 今日（门户首页）
   桌面：主视觉（今天的题）+ 下方 卷宗库 / 战绩
   手机：主视觉折叠成单栏，美术区隐藏
   ============================================================ */

(function (MC) {
  MC.views = MC.views || {};

  function todayLabel() {
    var d = new Date();
    var week = '日一二三四五六'.charAt(d.getDay());
    return (d.getMonth() + 1) + '月' + d.getDate() + '日 · 周' + week;
  }

  function maxPoints(item) {
    return (item.keypoints || []).reduce(function (s, k) { return s + k.points; }, 0);
  }

  function caseRow(c, done) {
    return '<button class="item" data-nav="/case/' + c.id + '">' +
      '<span class="item-no">' + MC.ui.esc(c.no) + '</span>' +
      '<span class="item-main">' +
        '<span class="item-title">' + MC.ui.esc(c.title) + '</span>' +
        '<span class="item-sub">' + MC.ui.esc(c.tag) + ' · ' + c.minutes + ' 分钟</span>' +
      '</span>' +
      '<span class="item-right' + (done ? ' is-done' : '') + '">' + (done ? '已解' : '未解') + '</span>' +
    '</button>';
  }

  /* 首次进入：先教怎么玩，而不是甩三个 0 */
  function guideCard() {
    return '<div class="card">' +
      '<div class="row-btn" style="border:0;background:none;padding:0;cursor:default">' +
        '<span><span class="rt" style="font-family:var(--font-serif)">第一次来？三步就上手</span></span>' +
      '</div>' +
      '<div class="meta-row" style="flex-direction:column;gap:10px;margin-top:14px">' +
        '<span><b style="color:var(--accent)">看</b>　今日一道题，三十秒读完</span>' +
        '<span><b style="color:var(--accent)">写</b>　写下判断和理由，一句话也算</span>' +
        '<span><b style="color:var(--accent)">交</b>　交卷才揭晓，命中几个要点得几分</span>' +
      '</div>' +
    '</div>';
  }

  MC.views.today = async function () {
    var item = await MC.api.getTodayCase();
    var stats = await MC.api.getStats();
    var list = await MC.api.listCases();
    var board = await MC.api.getLeaderboard();
    var subs = MC.store.data.submissions || {};
    var done = item ? !!subs[item.id] : false;
    var firstRun = stats.solved === 0;

    /* ---------- 主视觉 ---------- */
    var hero;

    if (item) {
      hero = '<section class="hero">' +
        '<div class="hero-body">' +
          '<div class="kicker">今日卷宗 · ' + todayLabel() + '</div>' +
          '<h1 class="hero-title">' + MC.ui.esc(item.title) + '</h1>' +
          '<p class="page-sub">' + MC.ui.esc(item.excerpt) + '</p>' +
          '<div class="act-row">' +
            '<button class="btn btn--primary" data-nav="/case/' + item.id + '">' +
              (done ? '查看揭晓' : '开始推理') +
            '</button>' +
            '<span class="meta-row">' +
              MC.ui.esc(item.tag) + ' · 约 ' + item.minutes + ' 分钟 · 满分 ' + maxPoints(item) +
            '</span>' +
          '</div>' +
        '</div>' +
        '<div class="hero-art">' +
          '<div class="hero-num">' + MC.ui.esc(item.no) + '</div>' +
          '<div class="stamp is-show">' + (done ? '已揭晓' : '未提交') + '</div>' +
        '</div>' +
      '</section>';
    } else {
      hero = '<section class="hero" style="grid-template-columns:1fr">' +
        '<div class="hero-body">' +
          '<div class="kicker">今日卷宗</div>' +
          '<h1 class="hero-title">今天还没有案子</h1>' +
          '<p class="page-sub">出题人发布后，这里会自动变成今天的案发现场。</p>' +
        '</div>' +
      '</section>';
    }

    /* ---------- 卷宗库预览 ---------- */
    var rows = list.slice(0, 4).map(function (c) {
      return caseRow(c, !!subs[c.id]);
    }).join('');

    var left = MC.ui.section('卷宗库') +
      '<div class="list">' + rows + '</div>';

    /* ---------- 右栏 ---------- */
    var right;
    if (firstRun) {
      right = MC.ui.section('从这里开始') + guideCard();
    } else {
      var top = board.slice(0, 4).map(function (r) {
        return boardRow(r);
      }).join('');

      right = MC.ui.section('战绩') +
        '<div class="card">' +
          MC.ui.stats([
            { value: stats.streak, label: '连续天数' },
            { value: stats.solved, label: '已解卷宗' },
            { value: stats.points, label: '积分' }
          ]) +
          '<div class="board" style="margin-top:16px">' + top + '</div>' +
        '</div>';
    }

    return hero +
      '<div class="grid">' +
        '<section>' + left + '</section>' +
        '<aside>' + right + '</aside>' +
      '</div>';
  };

  function boardRow(r) {
    var name = r.name.replace('（你）', '');
    return '<div class="board-row' + (r.isMe ? ' is-me' : '') + '">' +
      '<span class="nm">' + MC.ui.esc(name) + '</span>' +
      '<span class="pt">' + r.points + '</span>' +
    '</div>';
  }

  MC.router.add('/today', MC.views.today);
})(window.MC);
