/* Servidor opcional, sem dependências: serve o site e guarda os dados em data/data.json.
   Uso: node server.js   (variáveis: PORT, APP_USER, APP_PASS) */
const http = require('http'), fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 3000;
const DB = path.join(__dirname, 'data', 'data.json');
const AUTH = process.env.APP_PASS ? 'Basic ' + Buffer.from((process.env.APP_USER || 'admin') + ':' + process.env.APP_PASS).toString('base64') : null;
const MIME = {'.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8'};

http.createServer((req, res) => {
  if (AUTH && req.headers.authorization !== AUTH) {
    res.writeHead(401, {'WWW-Authenticate': 'Basic realm="ContServ"'}); return res.end('Acesso negado');
  }
  const {pathname} = new URL(req.url, 'http://localhost');
  if (pathname === '/api/data') {
    if (req.method === 'GET') {
      res.writeHead(200, {'Content-Type': 'application/json'});
      return res.end(fs.existsSync(DB) ? fs.readFileSync(DB) : 'null');
    }
    if (req.method === 'PUT') {
      let body = '';
      req.on('data', c => { body += c; if (body.length > 5e6) req.destroy(); });
      req.on('end', () => {
        try {
          JSON.parse(body);
          fs.mkdirSync(path.dirname(DB), {recursive: true});
          fs.writeFileSync(DB + '.tmp', body); fs.renameSync(DB + '.tmp', DB);
          res.writeHead(204);
        } catch (e) { res.writeHead(400); }
        res.end();
      });
      return;
    }
    res.writeHead(405); return res.end();
  }
  const f = pathname === '/' ? 'index.html' : pathname.slice(1);
  const file = path.join(__dirname, f);
  if (!(f === 'index.html' || /^(css|js)\/[\w.-]+$/.test(f)) || !fs.existsSync(file)) { res.writeHead(404); return res.end('Não encontrado'); }
  res.writeHead(200, {'Content-Type': MIME[path.extname(f)] || 'application/octet-stream'});
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log('ContServ em http://localhost:' + PORT));
