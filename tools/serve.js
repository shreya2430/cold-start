// Runs Cold start on this computer only: node tools/serve.js, then open http://localhost:8080
const http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
http.createServer((q, r) => {
  let p; try { p = decodeURIComponent(q.url.split('?')[0]); } catch { r.writeHead(400); return r.end(); }
  const f = path.join(root, path.normalize('/' + p).replace(/[\\/]$/, '/index.html'));
  if (!f.startsWith(root + path.sep) || !T[path.extname(f)]) { r.writeHead(404); return r.end(); }
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)], 'cache-control': 'no-cache' }); r.end(d || ''); });
}).listen(8080, 'localhost', () => console.log('Cold start is running at http://localhost:8080  (close this window to stop)'))
  .on('error', e => console.log(e.code === 'EADDRINUSE' ? 'Already running. Open http://localhost:8080' : e.message));
