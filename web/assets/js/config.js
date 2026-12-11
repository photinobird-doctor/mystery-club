/* ============================================================
   config.js —— 全站配置
   只放"改一行就能改变行为"的东西，不放逻辑
   ============================================================ */

window.MC = window.MC || {};

MC.config = {
  name: 'ABC推理社',
  club: 'Detective Club',
  tagline: '每日一案',

  version: '0.4.0-brand',

  /* localStorage 的键前缀，改它等于清空所有本地数据 */
  storagePrefix: 'mc_',

  /* 功能开关：还没做完的模块先关掉，页面自动隐藏入口 */
  features: {
    leaderboard: true,
    tricks: true,
    streak: true
  },

  /* 是否显示示例数据（真接入后端后改成 false） */
  demoContent: true,

  /* 底部四个入口，加一个就自动多一个 tab */
  tabs: [
    { path: '/today',   label: '今日' },
    { path: '/library', label: '卷宗' },
    { path: '/rank',    label: '排行' },
    { path: '/me',      label: '我的' }
  ]
};

/* 全局动作注册表：页面模块通过 MC.actions.xxx = fn 往这里挂行为
   必须在这里先建好，因为页面脚本比 app.js 先加载 */
MC.actions = MC.actions || {};

/* 页面渲染完成后的钩子，页面可以覆盖它（比如给印章加动画） */
MC.afterRender = null;
