/* ============================================================
   tools/serve.js —— 本地服务器（零依赖，不用装任何东西）
   用法：node tools/serve.js
   作用：
     1. 给浏览器一个正常的 http 地址（localStorage 更稳）
     2. 打印局域网地址，手机连同一个 WiFi 就能直接打开
        —— 这是你向社团展示最快的办法
   ============================================================ */

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT = path.join(__dirname, '..', 'web');
const PORT = Number(process.env.PORT) || 5173;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  let filePath = path.join(ROOT, urlPath);

  /* 防目录穿越：必须仍在 web 目录内 */
  if (!path.resolve(filePath).startsWith(path.resolve(ROOT))) {
    res.writeHead(403).end('403');
    return;
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }

  /* 没有扩展名的一律回 index.html，交给前端路由处理 */
  if (!fs.existsSync(filePath) && !path.extname(filePath)) {
    filePath = path.join(ROOT, 'index.html');
  }

  fs.readFile(filePath, (err, buf) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('404 找不到 ' + urlPath);
      return;
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    res.end(buf);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('  谜案簿 已启动');
  console.log('  ─────────────────────────────────');
  console.log('  本机：  http://localhost:' + PORT);

  const nets = os.networkInterfaces();
  Object.keys(nets).forEach((name) => {
    (nets[name] || []).forEach((net) => {
      if (net.family === 'IPv4' && !net.internal) {
        console.log('  手机：  http://' + net.address + ':' + PORT);
      }
    });
  });

  console.log('  ─────────────────────────────────');
  console.log('  按 Ctrl+C 停止');
  console.log('');
});
