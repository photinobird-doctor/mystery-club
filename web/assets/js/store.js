/* ============================================================
   store.js —— 本地状态
   职责：读写 localStorage、给新字段补默认值、暴露"当前用户是否已登录"

   为什么不直接到处 localStorage.getItem？
   因为散落的读写 = 改数据结构时满地找牙。所有持久化必须经过这里。
   ============================================================ */

(function (MC) {
  var PREFIX = MC.config.storagePrefix;
  var KEY = 'data';

  /* 数据结构默认值。以后加字段，只在这里加，init() 会自动补齐旧数据 */
  function defaults() {
    return {
      user: { id: null, nickname: '', createdAt: null },
      streak: { count: 0, last: '' },
      submissions: {}   /* { [caseId]: { text, at, hint } } */
    };
  }

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(PREFIX + key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch (e) {
      /* 隐私模式 / 配额满 / 数据损坏，一律降级为内存态，不让页面白屏 */
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  var store = {
    data: null,

    init: function () {
      var saved = readJSON(KEY, null);
      this.data = saved || defaults();

      /* 版本升级兼容：老数据缺字段就补上 */
      var d = defaults();
      Object.keys(d).forEach(function (k) {
        if (store.data[k] === undefined || store.data[k] === null) {
          store.data[k] = d[k];
        }
      });

      if (!this.data.user.id) {
        this.data.user.id = 'u_' + Math.random().toString(36).slice(2, 8);
        this.data.user.createdAt = Date.now();
      }

      this.save();
      return this;
    },

    save: function () {
      writeJSON(KEY, this.data);
    },

    /* 统一改数据的入口：改完自动落盘，调用方不用记得 save */
    update: function (fn) {
      fn(this.data);
      this.save();
    },

    isSignedIn: function () {
      return !!(this.data && this.data.user.nickname);
    },

    /* 只读的展示名 */
    displayName: function () {
      return this.data.user.nickname || '无名侦探';
    },

    /* 重置（调试用，控制台执行 MC.store.reset()） */
    reset: function () {
      localStorage.removeItem(PREFIX + KEY);
      this.init();
    }
  };

  MC.store = store;
})(window.MC);
