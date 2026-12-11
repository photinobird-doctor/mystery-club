/* ============================================================
   views/library.js —— 卷宗库
   以后这里会长出：按标签筛选、搜索、已解/未解切换
   现在先把"列表 + 状态 + 空态"三种情况跑通
   ============================================================ */

(function (MC) {
  MC.views = MC.views || {};

  MC.views.library = async function () {
    var list = await MC.api.listCases();
    var stats = await MC.api.getStats();
    var subs = MC.store.data.submissions || {};

    var rows = list.length
      ? list.map(function (c) {
          var done = !!subs[c.id];
          return '<button class="item" data-nav="/case/' + c.id + '">' +
            '<span class="item-no">' + MC.ui.esc(c.no) + '</span>' +
            '<span class="item-main">' +
              '<span class="item-title">' + MC.ui.esc(c.title) + '</span>' +
              '<span class="item-sub">' + MC.ui.esc(c.tag) + ' · ' + c.minutes + ' 分钟</span>' +
            '</span>' +
            '<span class="item-right' + (done ? ' is-done' : '') + '">' +
              (done ? '已解' : '未解') +
            '</span>' +
          '</button>';
        }).join('')
      : MC.ui.empty('空', '卷宗库还是空的', '第一份卷宗发布后，会出现在这里。');

    return '<div class="kicker">卷宗库</div>' +
      '<h1 class="page-title">全部卷宗</h1>' +
      '<p class="page-sub">共 ' + list.length + ' 份，已解 ' + stats.solved + ' 份。' +
        '没做过的题不会锁起来——想先做哪道都行。</p>' +

      '<div class="grid">' +
        '<section>' + (list.length ? '<div class="list">' + rows + '</div>' : rows) + '</section>' +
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
          '<div>' + MC.ui.section('规矩') +
            '<div class="card">' +
              '<p class="fineprint" style="margin:0">' +
                '一题只能交一次。<br>交了才看得到真相和别人怎么想。<br>' +
                '用提示扣 3 分，分照扣，真相照样给。' +
              '</p>' +
            '</div>' +
          '</div>' +
        '</aside>' +
      '</div>';
  };

  MC.router.add('/library', MC.views.library);
})(window.MC);
