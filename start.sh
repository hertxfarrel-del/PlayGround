#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$PROJECT_DIR"
PORT="${PORT:-3000}"
export PORT
WEB_DIR="${OPENCODE_WEB_DIR:-/home/runner/work/_temp/omgithub-web}"
BUILT_DIR="$PROJECT_DIR/dist"

timed() { /usr/bin/time -p "$@"; }

timed mkdir -p "$BUILT_DIR" "$WEB_DIR"
if [[ -f package.json ]]; then
  if [[ -f package-lock.json ]]; then
    timed npm ci --no-audit --no-fund
  else
    timed npm install --no-audit --no-fund
  fi
  if timed node -e "const p=require('./package.json');process.exit(p.scripts&&p.scripts.build?0:1)"; then
    timed npm run build
  else
    timed cp index.html "$BUILT_DIR/index.html"
  fi
else
  timed cp index.html "$BUILT_DIR/index.html"
fi
if [[ ! -f "$BUILT_DIR/index.html" ]]; then
  echo "Build output is missing $BUILT_DIR/index.html" >&2
  exit 1
fi

timed env WEB_DIR="$WEB_DIR" node -e 'const fs=require("node:fs"),path=require("node:path");const project=fs.realpathSync(process.cwd());const dir=fs.realpathSync(process.argv[1]);fs.mkdirSync(process.env.WEB_DIR,{recursive:true});fs.writeFileSync(path.join(process.env.WEB_DIR,"deployment-output.json"),JSON.stringify({project,directory:dir})+"\n")' "$BUILT_DIR"

/usr/bin/time -p node - "$BUILT_DIR" "$PORT" <<'NODE'
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const root = fs.realpathSync(process.argv[2]);
const port = Number(process.argv[3]);
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml' };
const server = http.createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { res.writeHead(400).end('Bad request'); return; }
  const target = path.resolve(root, '.' + pathname);
  if (target !== root && !target.startsWith(root + path.sep)) { res.writeHead(403).end('Forbidden'); return; }
  let file = target;
  try { if (fs.statSync(file).isDirectory()) file = path.join(file, 'index.html'); }
  catch { file = path.join(root, 'index.html'); }
  fs.readFile(file, (error, data) => {
    if (error) { res.writeHead(404).end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control':'no-cache' });
    res.end(data);
  });
});
server.listen(port, '0.0.0.0', () => console.log(`Elemental Realm serving ${root} on port ${port}`));
for (const signal of ['SIGINT','SIGTERM']) process.on(signal, () => server.close(() => process.exit(0)));
NODE
