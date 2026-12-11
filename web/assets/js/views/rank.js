/* ============================================================
   views/rank.js —— 排行榜
   注意：榜单一上线就会变成"压力源"，所以只做周榜，
   并且允许匿名。别做成终身总榜，新人永远追不上。
   ============================================================ */

(function (MC) {
  MC.views = MC.views || {};

  MC.views.rank = async function () {
    if (!MC.config.features.leaderboard) {
      return '<div class="kicker">排行</div>' +
        '<h1 class="page-title">本周排行</h1>' +
        MC.ui.empty('关', '排行榜还没开放', '功能开关在 config.js 里，改一行就能打开。');
    }

    var rows = await MC.api.getLeaderboard();

    var listHTML = rows.map(function (r, i) {
      var name = r.name.replace('（你）', '');
      return '<div class="board-row' + (r.isMe ? ' is-me' : '') + '" style="padding:14px 16px">' +
        '<span class="no">' + (i + 1) + '</span>' +
        '<span class="nm" style="font-size:14px">' + MC.ui.esc(name) + (r.isMe ? '（你）' : '') + '</span>' +
        '<span class="pt">' + r.points + '</span>' +
      '</div>';
    }).join('');

    return '<div class="kicker">排行</div>' +
      '<h1 class="page-title">本周排行</h1>' +
      '<p class="page-sub">周一 00:00 重置。榜上都是匿名代号——分数是公开的，人不是。</p>' +

      '<div class="grid grid--even">' +
        '<section><div class="card" style="padding:8px">' +
          '<div class="board">' + listHTML + '</div>' +
        '</div></section>' +

        '<aside class="stack">' +
          '<div>' + MC.ui.section('分怎么算') +
            '<div class="card">' +
              '<p class="fineprint" style="margin:0">' +
                '每道题的满分 = 各要点分值之和，现在是 10 分。<br>' +
                '没命中的要点不给分。<br>' +
                '用过提示扣 3 分（最低 0 分）。<br>' +
                '交卷后可以手动纠正机器判错的地方——诚实计入。' +
              '</p>' +
            '</div>' +
          '</div>' +
          '<div>' + MC.ui.section('一句话') +
            '<div class="card">' +
              '<p class="fineprint" style="margin:0">榜单只图个乐。真正的对手是出题人。</p>' +
            '</div>' +
          '</div>' +
        '</aside>' +
      '</div>';
  };

  MC.router.add('/rank', MC.views.rank);
})(window.MC);
