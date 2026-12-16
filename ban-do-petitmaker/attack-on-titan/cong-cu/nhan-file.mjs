// Máy chủ tạm: nhận file bản đồ từ trang petitmaker.cc (POST) và ghi ra đĩa. Chạy: node nhan-file.mjs <thư mục đích>
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const dir = process.argv[2];
const cors = {
  'Access-Control-Allow-Origin': 'https://petitmaker.cc',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type, x-name',
  'Access-Control-Allow-Private-Network': 'true',
};
http.createServer((req, res) => {
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); res.end(); return; }
  if (req.method === 'GET') {
    // Trang nhận: nghe postMessage từ cửa sổ petitmaker rồi POST về chính máy chủ này (cùng nguồn)
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(`<!doctype html><title>nhan file</title><p id=s>cho file...</p><script>
      addEventListener('message', async (e) => {
        if (e.origin !== 'https://petitmaker.cc') return;
        const r = await fetch('/', { method: 'POST', headers: { 'x-name': e.data.name }, body: e.data.text });
        document.getElementById('s').textContent = await r.text();
        e.source.postMessage('done', e.origin);
      });
      if (opener) opener.postMessage('ready', 'https://petitmaker.cc');
      // Cách 2: file nén gzip + base64 nằm sau dấu # của đường dẫn: #<tên>|<base64>
      if (location.hash.length > 1) {
        const [name, b64] = decodeURIComponent(location.hash.slice(1)).split('|');
        fetch('/', { method: 'POST', headers: { 'x-name': name, 'x-gzip-b64': '1' }, body: b64 })
          .then((r) => r.text()).then((t) => { document.getElementById('s').textContent = t; history.replaceState(null, '', '/'); });
      }
    </script>`);
    return;
  }
  if (req.method !== 'POST') { res.writeHead(405, cors); res.end(); return; }
  const name = path.basename(String(req.headers['x-name'] || 'ban-do.json')).replace(/[^\w.\-]/g, '_');
  const parts = [];
  req.on('data', (c) => parts.push(c));
  req.on('end', () => {
    let buf = Buffer.concat(parts);
    if (req.headers['x-gzip-b64']) buf = zlib.gunzipSync(Buffer.from(buf.toString('ascii'), 'base64'));
    fs.writeFileSync(path.join(dir, name), buf);
    console.log('saved', name, buf.length);
    res.writeHead(200, cors);
    res.end('ok ' + buf.length);
  });
}).listen(5299, '127.0.0.1', () => console.log('listening 5299'));
