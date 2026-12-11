/* ============================================================
   api.js —— 数据层（整个项目的"插座"）
   ★ 这是最重要的一个文件 ★

   现在所有函数都从本地假数据返回。以后接真后端时，
   只改这个文件里的实现，页面一行都不用动。

   每个函数上方都写好了将来的 HTTP 约定，照着写就行。

   0.2.0 新增：卷宗带「要点」(keypoints)。
   交卷后按关键词对照，点亮命中的要点，按要点给分。
   ============================================================ */

(function (MC) {
  var store = MC.store;

  /* 用了提示扣多少分 */
  var HINT_PENALTY = 3;

  /* ---------- 本地假数据（接后端后整块删掉） ---------- */
  var SEED_CASES = [
    {
      id: 'c001',
      no: '001',
      title: '三个开关',
      tag: '逻辑',
      minutes: 1,
      status: 'open',
      excerpt: '一间没有窗的储藏室，门外三个开关，只有一个控制里面的灯泡。你只能进门一次。',
      body:
        '旧馆一楼有一间储藏室，没有窗。门一关，里面伸手不见五指。\n\n' +
        '门外走廊上有三个开关，编号 1、2、3，长得一模一样。它们当中只有一个真正控制储藏室里那只白炽灯泡，另外两个是早就废弃的摆设。\n\n' +
        '规则：你只能推门进去一次。进去以后可以看、可以摸，但不能再出来拨开关，也没有第二次机会。\n\n' +
        '问题：用这一次进门，怎么确定到底是哪个开关？',
      hint: '亮和不亮只能分出两种状态，可你有三个开关。第三种状态藏在哪儿？',
      answer:
        '先把 1 号打开，等十分钟；关掉 1 号，立刻打开 2 号，然后进门。\n\n' +
        '· 灯亮着 → 2 号。\n' +
        '· 灯不亮，但灯泡是温的 → 1 号。\n' +
        '· 灯不亮，摸上去还是凉的 → 3 号。\n\n' +
        '关键不在「亮不亮」——那只能把三个开关分成两堆。真正的第三档信息是温度：灯泡把「刚才通过电」这件事，用余温记了下来。\n\n' +
        '（顺带一提：这招只对白炽灯有效。换成 LED 就先摸不出来——所以题面特意写了「白炽灯」。）',
      /* 要点：决定"这题算不算想明白了"。points 加起来就是本题满分 */
      keypoints: [
        {
          id: 'k1',
          label: '让一只开关先开一段时间，把灯泡焐热',
          points: 4,
          keywords: ['十分钟', '一会儿', '先开', '一直开', '先让', '开一段', '提前开']
        },
        {
          id: 'k2',
          label: '关掉它，再打开另一只，进门先看灯亮不亮',
          points: 3,
          keywords: ['关掉', '再开', '另一个', '换一个', '同时开']
        },
        {
          id: 'k3',
          label: '摸灯泡温度，用「温 / 凉」区分剩下两只',
          points: 3,
          keywords: ['摸', '温度', '热', '温', '烫', '凉']
        }
      ],
      publishedAt: '2026-11-28T08:00:00+08:00',
      isDemo: false
    },
    {
      id: 'c002',
      no: '002',
      title: '（待录）雨夜的最后一班',
      tag: '观察',
      minutes: 2,
      status: 'archived',
      excerpt: '这一格留给第二道真题。结构已经好了，出题人把题面、真相、要点填进去即可。',
      body: '（题面正文待录入）',
      hint: '（提示待录入）',
      answer: '（真相待录入）',
      keypoints: [],
      publishedAt: '2026-11-27T08:00:00+08:00',
      isDemo: true
    }
  ];

  var SEED_WALL = [
    { who: '匿名侦探 #07', text: '（推理墙占位）交了卷的人才会看到这里——匿名、按时间排序。' },
    { who: '匿名侦探 #02', text: '（推理墙占位）这是让社员互相看见彼此思路的地方，也是社团内容真正的来源。' },
    { who: '匿名侦探 #13', text: '（推理墙占位）数量会随提交实时增加。' }
  ];

  var SEED_BOARD = [
    { name: '匿名侦探 #07', points: 86 },
    { name: '匿名侦探 #02', points: 74 },
    { name: '匿名侦探 #13', points: 61 },
    { name: '匿名侦探 #21', points: 45 },
    { name: '匿名侦探 #04', points: 32 }
  ];

  /* ---------- 工具 ---------- */

  /* 模拟网络延迟，让"加载中"状态平时就能被看到，不至于上线才发现没做 */
  function delay(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function dayKey(offset) {
    var d = new Date();
    d.setDate(d.getDate() + (offset || 0));
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  function findCase(id) {
    for (var i = 0; i < SEED_CASES.length; i++) {
      if (SEED_CASES[i].id === id) return SEED_CASES[i];
    }
    return null;
  }

  function submissionOf(id) {
    var subs = store.data.submissions || {};
    return subs[id] || null;
  }

  /* ---------- 要点与判卷 ---------- */

  function keypointsOf(item) {
    return (item && item.keypoints) || [];
  }

  /* 机器判卷：文本里出现任一关键词，就算提到了这个要点。
     误判在所难免（同义表达、反讽都会翻车），所以界面上允许手改。
     将来接后端可以换成更聪明的匹配，接口形状不用变。 */
  function matchHits(item, text) {
    var t = String(text || '').toLowerCase();
    var hits = [];
    keypointsOf(item).forEach(function (k) {
      var words = k.keywords || [];
      for (var i = 0; i < words.length; i++) {
        if (t.indexOf(String(words[i]).toLowerCase()) >= 0) {
          hits.push(k.id);
          return;
        }
      }
    });
    return hits;
  }

  /* 得分 = 命中要点分值之和 − 用提示的扣分（不低于 0） */
  function scoreOf(item, hits, usedHint) {
    var sum = keypointsOf(item).reduce(function (acc, k) {
      return acc + (hits && hits.indexOf(k.id) >= 0 ? k.points : 0);
    }, 0);
    return Math.max(0, sum - (usedHint ? HINT_PENALTY : 0));
  }

  /* 把存档里的一条提交，补全成界面能直接用的形状。
     老数据没有 hits / score，就按文本重算，不写回存储。 */
  function normalizeMine(item, raw) {
    if (!raw) return null;
    var hits = Array.isArray(raw.hits) ? raw.hits : matchHits(item, raw.text);
    return {
      text: raw.text,
      at: raw.at,
      hint: !!raw.hint,
      hits: hits,
      score: scoreOf(item, hits, raw.hint)
    };
  }

  /* ---------- 接口 ---------- */
  var api = {

    /* GET /api/cases/today → Case | null */
    getTodayCase: async function () {
      await delay(60);
      for (var i = 0; i < SEED_CASES.length; i++) {
        if (SEED_CASES[i].status === 'open') return SEED_CASES[i];
      }
      return null;
    },

    /* GET /api/cases → Case[] */
    listCases: async function () {
      await delay(60);
      return SEED_CASES.slice().sort(function (a, b) {
        return a.publishedAt < b.publishedAt ? 1 : -1;
      });
    },

    /* GET /api/cases/:id → { item, wall, mine } */
    getCase: async function (id) {
      await delay(60);
      var item = findCase(id);
      if (!item) return null;
      return {
        item: item,
        wall: SEED_WALL.slice(),
        mine: normalizeMine(item, submissionOf(id))
      };
    },

    /* POST /api/cases/:id/submissions  { text, hint } → { ok, streak, hits, score } */
    submitGuess: async function (id, text, usedHint) {
      await delay(120);

      var subs = store.data.submissions || {};
      if (subs[id]) return { ok: false, reason: 'already-submitted' };

      var item = findCase(id);
      if (!item) return { ok: false, reason: 'not-found' };

      var hits = matchHits(item, text);
      var score = scoreOf(item, hits, usedHint);

      store.update(function (d) {
        d.submissions[id] = {
          text: text,
          at: Date.now(),
          hint: !!usedHint,
          hits: hits,
          score: score
        };

        /* 连续天数：昨天答过就 +1，否则重新从 1 开始 */
        var today = dayKey(0);
        if (d.streak.last !== today) {
          d.streak.count = d.streak.last === dayKey(-1) ? d.streak.count + 1 : 1;
          d.streak.last = today;
        }
      });

      return { ok: true, streak: store.data.streak.count, hits: hits, score: score };
    },

    /* PATCH /api/cases/:id/submissions/me  { keypointId, on } → { ok, hits, score }
       交卷后允许你自己纠正判卷结果，因为机器只认关键词 */
    setHit: async function (id, kpId, on) {
      var item = findCase(id);
      var subs = store.data.submissions || {};
      var raw = subs[id];
      if (!item || !raw) return { ok: false };

      var hits = (raw.hits || matchHits(item, raw.text)).slice();
      var i = hits.indexOf(kpId);
      if (on && i < 0) hits.push(kpId);
      if (!on && i >= 0) hits.splice(i, 1);

      var score = scoreOf(item, hits, raw.hint);

      store.update(function (d) {
        d.submissions[id].hits = hits;
        d.submissions[id].score = score;
      });

      return { ok: true, hits: hits, score: score };
    },

    /* GET /api/me/stats → { solved, total, streak, points } */
    getStats: async function () {
      var subs = store.data.submissions || {};
      var ids = Object.keys(subs);
      var points = ids.reduce(function (sum, id) {
        var item = findCase(id);
        var raw = subs[id];
        if (!item) return sum;
        var hits = Array.isArray(raw.hits) ? raw.hits : matchHits(item, raw.text);
        return sum + scoreOf(item, hits, raw.hint);
      }, 0);

      return {
        solved: ids.length,
        total: SEED_CASES.length,
        streak: store.data.streak.count,
        points: points
      };
    },

    /* GET /api/leaderboard → [{ name, points, isMe }] */
    getLeaderboard: async function () {
      await delay(60);
      var stats = await api.getStats();
      var rows = SEED_BOARD.map(function (r) {
        return { name: r.name, points: r.points, isMe: false };
      });
      rows.push({ name: store.displayName() + '（你）', points: stats.points, isMe: true });
      rows.sort(function (a, b) { return b.points - a.points; });
      return rows;
    },

    /* PATCH /api/me  { nickname } → { ok } */
    setNickname: async function (name) {
      var clean = String(name || '').trim().slice(0, 12);
      if (!clean) return { ok: false, reason: 'empty' };
      store.update(function (d) { d.user.nickname = clean; });
      return { ok: true, nickname: clean };
    },

    /* GET /api/me → Profile */
    getProfile: async function () {
      var stats = await api.getStats();
      return {
        nickname: store.data.user.nickname,
        id: store.data.user.id,
        joinedAt: store.data.user.createdAt,
        stats: stats
      };
    },

    /* 调试用：清空本地一切 */
    resetAll: function () {
      store.reset();
      location.reload();
    }
  };

  MC.api = api;
})(window.MC);
