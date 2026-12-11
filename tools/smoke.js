/* ============================================================
   tools/smoke.js —— 冒烟测试
   不装浏览器也能验证：所有页面能不能渲染出来、有没有报错。
   用法：node tools/smoke.js
   （在 mystery-club 目录下执行）
   ============================================================ */

const fs = require('fs');
const path = require('path');

/* ---------- 极简 DOM 桩：够用就行 ---------- */
class El {
  constructor(id) {
    this.id = id;
    this._html = '';
    this.attributes = {};
    this.hidden = false;
    this.disabled = false;
    this.value = '';
    this.textContent = '';
    this.classList = {
      add() {}, remove() {}, toggle() {}, contains() { return false; }
    };
  }
  set innerHTML(v) { this._html = v; }
  get innerHTML() { return this._html; }
  setAttribute(k, v) { this.attributes[k] = String(v); }
  getAttribute(k) { return k in this.attributes ? this.attributes[k] : null; }
  addEventListener() {}
  querySelector() { return null; }
  querySelectorAll() { return []; }
}

const els = {};
function el(id) {
  if (!els[id]) els[id] = new El(id);
  return els[id];
}

const localStorage = (() => {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    clear: () => m.clear()
  };
})();

const document = {
  readyState: 'loading',
  getElementById: el,
  querySelector: () => null,
  querySelectorAll: () => [],
  createElement: (tag) => new El(tag),
  addEventListener() {},
  body: el('body')
};

const location = { hash: '#/today' };

global.window = global;
global.document = document;
global.location = location;
global.history = { length: 1, back() {} };
global.localStorage = localStorage;
global.requestAnimationFrame = (fn) => setTimeout(fn, 0);
global.confirm = () => false;
global.scrollTo = () => {};
global.window.scrollTo = () => {};

/* ---------- 按 index.html 的顺序加载 ---------- */
const ROOT = path.join(__dirname, '..', 'web');
const order = [
  'assets/js/config.js',
  'assets/js/store.js',
  'assets/js/api.js',
  'assets/js/ui.js',
  'assets/js/router.js',
  'assets/js/views/today.js',
  'assets/js/views/library.js',
  'assets/js/views/rank.js',
  'assets/js/views/me.js',
  'assets/js/views/case.js',
  'assets/js/views/dev.js'
];

for (const f of order) {
  const code = fs.readFileSync(path.join(ROOT, f), 'utf8');
  try {
    new Function(code).call(global);
  } catch (e) {
    console.error('加载失败 ' + f + '\n' + e.stack);
    process.exit(1);
  }
}

const MC = global.MC;
MC.store.init();

/* ---------- 逐页渲染 ---------- */
const routes = ['/today', '/library', '/rank', '/me', '/case/c001', '/dev'];
let failed = 0;

(async () => {
  for (const r of routes) {
    location.hash = '#' + r;
    try {
      await MC.router.render();
      const html = el('view').innerHTML;
      const bad =
        html.length < 40 ||
        html.includes('页面出错了') ||
        html.includes('undefined') ||
        html.includes('NaN') ||
        html.includes('[object Object]');

      if (bad) {
        failed++;
        console.log('FAIL  ' + r + '  (' + html.length + ' 字符)');
        console.log('      ' + html.slice(0, 200).replace(/\s+/g, ' '));
      } else {
        console.log('OK    ' + r + '  (' + html.length + ' 字符)');
      }
    } catch (e) {
      failed++;
      console.log('THROW ' + r + '  ' + e.message);
    }
  }

  /* ---------- 提交流程 + 要点判卷 ---------- */
  try {
    const res = await MC.api.submitGuess(
      'c001',
      '先打开 1 号十分钟，关掉，再打开 2 号，进门摸灯泡温度。',
      false
    );
    location.hash = '#/case/c001';
    await MC.router.render();
    const html = el('view').innerHTML;
    const ok =
      res.ok &&
      res.hits.length === 3 &&
      res.score === 10 &&
      html.includes('真相') &&
      html.includes('推理墙') &&
      html.includes('要点对照');
    console.log((ok ? 'OK' : 'FAIL') + '    提交后揭晓 · 命中 ' + res.hits.length + ' · ' + res.score + ' 分');
    if (!ok) failed++;
  } catch (e) {
    failed++;
    console.log('THROW 提交后揭晓  ' + e.message);
  }

  /* ---------- 判卷可手改 ---------- */
  try {
    const r1 = await MC.api.setHit('c001', 'k1', false);
    const r2 = await MC.api.setHit('c001', 'k1', true);
    const ok = r1.score === 6 && r2.score === 10;
    console.log((ok ? 'OK' : 'FAIL') + '    要点可手动纠正（' + r1.score + ' → ' + r2.score + '）');
    if (!ok) failed++;
  } catch (e) {
    failed++;
    console.log('THROW 要点可手动纠正  ' + e.message);
  }

  /* ---------- 连续天数 ---------- */
  const streak = MC.store.data.streak.count;
  console.log((streak === 1 ? 'OK' : 'FAIL') + '    连续天数 = ' + streak);
  if (streak !== 1) failed++;

  console.log('\n' + (failed === 0 ? '全部通过 ✓' : failed + ' 项失败 ✗'));
  process.exit(failed === 0 ? 0 : 1);
})();
