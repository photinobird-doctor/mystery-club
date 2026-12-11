/* ============================================================
   views/case.js —— 卷宗详情
   同一个地址，两种状态：
     · 没提交过 → 左题面 / 右答题
     · 提交过   → 结论条 + 左真相 / 右要点与推理墙
   这是"提交后才揭晓"的核心机制，别拆成两个路由，否则刷新会漏题
   ============================================================ */

(function (MC) {
   MC.views = MC.views || {};

  /* 这道题是否用过提示（提交时用来扣分） */
  var hintUsed = false;

  /* ---------- 动作 ---------- */

  MC.actions['toggle-hint'] = function () {
    var box = document.getElementById('hintBox');
    if (!box || !box.hidden) return;
    hintUsed = true;
    box.hidden = false;
    var btn = document.querySelector('[data-action="toggle-hint"]');
    if (btn) {
      btn.disabled = true;
      btn.textContent = '提示已展开（-3 分）';
    }
  };

  MC.actions['submit-guess'] = async function (el) {
    var id = el.getAttribute('data-case');
    var input = document.getElementById('guessInput');
    var text = (input && input.value || '').trim();

    if (text.length < 4) {
      MC.ui.toast('多写几个字吧，侦探');
      return;
    }

    el.disabled = true;
    var res = await MC.api.submitGuess(id, text, hintUsed);

    if (res.ok) {
      MC.ui.toast('已归档 · 命中 ' + res.hits.length + ' 个要点 · 连续 ' + res.streak + ' 天');
      MC.router.render();
    } else {
      MC.ui.toast('这份卷宗你已经交过了');
      MC.router.render();
    }
  };

  /* 交卷后手动纠正判卷结果：机器只认关键词，允许你改 */
  MC.actions['toggle-kp'] = async function (el) {
    var cid = el.getAttribute('data-case');
    var kpId = el.getAttribute('data-kp');
    var on = !el.classList.contains('is-hit');

    var res = await MC.api.setHit(cid, kpId, on);
    if (!res.ok) return;

    var hitSet = res.hits || [];
    var rows = document.querySelectorAll('.kp');

    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      var k = row.getAttribute('data-kp');
      var isHit = hitSet.indexOf(k) >= 0;
      row.classList.toggle('is-hit', isHit);

      var mark = row.querySelector('.kp-mark');
      if (mark) mark.textContent = isHit ? '✓' : '○';

      var ptsEl = row.querySelector('.kp-points');
      if (ptsEl) {
        var n = row.getAttribute('data-points');
        ptsEl.textContent = isHit ? '+' + n : n;
      }
    }

    var cnt = document.getElementById('kpCount');
    if (cnt) cnt.textContent = hitSet.length;

    var sc = document.getElementById('kpScore');
    if (sc) sc.textContent = res.score + ' 分';

    var topCnt = document.getElementById('rsCount');
    if (topCnt) topCnt.textContent = hitSet.length;

    var topScore = document.getElementById('rsScore');
    if (topScore) topScore.textContent = res.score;
  };

  /* ---------- 共用抬头 ---------- */

  function head(c) {
    return '<button class="back" data-back>‹ 返回</button>' +
      '<div class="kicker">CASE ' + MC.ui.esc(c.no) + ' · ' + MC.ui.esc(c.tag) + '</div>' +
      '<h1 class="page-title">' + MC.ui.esc(c.title) + '</h1>';
  }

  /* ---------- 答题态 ---------- */

  function askView(c) {
    hintUsed = false;

    return head(c) +
      '<div class="grid">' +
        '<section>' +
          '<div class="card card--pad-lg">' +
            '<div class="prose">' + MC.ui.esc(c.body) + '</div>' +
          '</div>' +
        '</section>' +

        '<aside>' +
          '<div class="card sticky">' +
            '<button class="btn btn--ghost btn--block" data-action="toggle-hint">' +
              '卡住了？看提示（-3 分）' +
            '</button>' +

            '<div class="card" id="hintBox" hidden ' +
              'style="margin-top:12px;border-style:dashed;background:transparent">' +
              '<div class="field-label">提示</div>' +
              '<div class="prose" style="font-size:13.5px">' + MC.ui.esc(c.hint) + '</div>' +
            '</div>' +

            '<label class="field">' +
              '<span class="field-label">你的推理</span>' +
              '<textarea class="textarea" id="guessInput" maxlength="500" ' +
                'placeholder="写下你的判断和理由……"></textarea>' +
            '</label>' +

            '<button class="btn btn--primary btn--block" style="margin-top:12px" ' +
              'data-action="submit-guess" data-case="' + c.id + '">' +
              '提交推理 · 揭晓真相' +
            '</button>' +
            '<p class="fineprint" style="text-align:center">提交后不可修改。先想清楚，再交卷。</p>' +
          '</div>' +
        '</aside>' +
      '</div>';
  }

  /* ---------- 揭晓态 ---------- */

  function resultStrip(c, mine) {
    var kps = c.keypoints || [];
    if (!kps.length) return '';
    return '<div class="result-strip">' +
      '<span>命中 <b id="rsCount">' + mine.hits.length + '</b> / ' + kps.length + ' 个要点</span>' +
      '<span class="rs-score"><b id="rsScore">' + mine.score + '</b> 分</span>' +
    '</div>';
  }

  function keypointCard(c, mine) {
    var kps = c.keypoints || [];
    if (!kps.length) return '';

    var hitSet = mine.hits || [];
    var total = kps.reduce(function (s, k) { return s + k.points; }, 0);

    var rows = kps.map(function (k) {
      var on = hitSet.indexOf(k.id) >= 0;
      return '<button class="kp' + (on ? ' is-hit' : '') + '"' +
        ' data-action="toggle-kp" data-case="' + c.id + '"' +
        ' data-kp="' + k.id + '" data-points="' + k.points + '">' +
        '<span class="kp-mark">' + (on ? '✓' : '○') + '</span>' +
        '<span class="kp-label">' + MC.ui.esc(k.label) + '</span>' +
        '<span class="kp-points">' + (on ? '+' + k.points : k.points) + '</span>' +
      '</button>';
    }).join('');

    var penalty = mine.hint ? '<span class="kp-flag">用了提示 −3</span>' : '';

    return '<div class="card">' +
      '<div class="kp-head">' +
        '<span>命中 <b id="kpCount">' + hitSet.length + '</b> / ' + kps.length + ' 个要点</span>' +
        '<span><b id="kpScore">' + mine.score + '</b> / ' + total + ' 分 ' + penalty + '</span>' +
      '</div>' +
      '<div class="kp-list">' + rows + '</div>' +
      '<p class="fineprint" style="margin-top:10px">' +
        '机器只按关键词对照，同义说法会漏判。点一下就能改——诚实计入，别谦虚。' +
      '</p>' +
    '</div>';
  }

  function revealView(c, wall, mine) {
    var mineCard = mine
      ? '<div>' + MC.ui.section('你当时的推理') +
          '<div class="card">' +
            '<div class="meta-row" style="margin-bottom:8px">' +
              MC.ui.esc(mine.hint ? '用了提示' : '独立完成') +
            '</div>' +
            '<div class="prose" style="font-size:13.5px">' + MC.ui.esc(mine.text) + '</div>' +
          '</div>' +
        '</div>'
      : '';

    var wallHTML = wall.length
      ? wall.map(function (w) {
          return '<div class="card" style="margin-bottom:8px;padding:14px 16px">' +
            '<div class="meta-row" style="margin-bottom:6px">' + MC.ui.esc(w.who) + '</div>' +
            '<div class="prose" style="font-size:13.5px">' + MC.ui.esc(w.text) + '</div>' +
          '</div>';
        }).join('')
      : MC.ui.empty('空', '还没有人留下推理', '成为第一个把思路写下来的人。');

    return head(c) +
      resultStrip(c, mine) +

      '<div class="grid">' +
        '<section class="stack">' +
          '<div>' + MC.ui.section('真相') +
            '<div class="answer">' + MC.ui.esc(c.answer) + '</div>' +
            '<div class="stamp-row"><div class="stamp">已揭晓</div></div>' +
          '</div>' +
          mineCard +
        '</section>' +

        '<aside class="stack">' +
          (keypointCard(c, mine) ? '<div>' + MC.ui.section('要点对照') + keypointCard(c, mine) + '</div>' : '') +
          '<div>' + MC.ui.section('推理墙') + wallHTML + '</div>' +
          '<button class="btn btn--block" data-nav="/today">回到今日</button>' +
        '</aside>' +
      '</div>';
  }

  /* ---------- 渲染 ---------- */

  MC.views.case = async function (ctx) {
    var data = await MC.api.getCase(ctx.params.id);

    if (!data) {
      return '<button class="back" data-back>‹ 返回</button>' +
        MC.ui.empty('404', '找不到这份卷宗', '可能已经被删除，或者链接里的编号不对。') +
        '<div class="act-row"><button class="btn btn--primary" data-nav="/library">回到卷宗库</button></div>';
    }

    return data.mine
      ? revealView(data.item, data.wall, data.mine)
      : askView(data.item);
  };

  /* 印章入场动画 */
  MC.afterRender = function () {
    var stamp = document.querySelector('.stamp:not(.is-show)');
    if (stamp) {
      requestAnimationFrame(function () {
        stamp.classList.add('is-show');
      });
    }
  };

  MC.router.add('/case/:id', MC.views.case);
})(window.MC);
