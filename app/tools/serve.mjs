// 本机的网页服务：打开仓库里的网页，再帮验收页把 MySQL 和 cb-server 开起来、关掉。node app/tools/serve.mjs [端口]
import { spawn, spawnSync } from 'node:child_process';
import { createReadStream, existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { connect } from 'node:net';
import { homedir, tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.argv[2]) || 8766, ROOT = fileURLToPath(new URL('../../', import.meta.url)), SERVER = join(ROOT, 'cb-server'), DB = join(homedir(), '.local/mysql'), BIN = join(DB, '8.0.46/bin'), CNF = `--defaults-file=${join(DB, 'my.cnf')}`;
const LOG = join(tmpdir(), 'clan-book-server.log'), PID = join(tmpdir(), 'clan-book-server.pid'), env = { ...process.env, CB_ENV: 'local', PORT: '8787', NO_COLOR: '1' }; delete env.FORCE_COLOR; // Claude 开网页服务时会带一个 PORT=8766，不盖掉的话后端也去占 8766

// ---------- MySQL、cb-server ----------
const on = port => new Promise(ok => { const s = connect(port, '127.0.0.1'); s.once('connect', () => { s.destroy(); ok(true); }).once('error', () => ok(false)); });
const state = async () => ({ mysql: await on(3306), server: await on(8787) });
const last = f => existsSync(f) ? readFileSync(f, 'utf8').trim().split('\n').filter(l => l.trim() && !/^\s+(at|code:|errno:|syscall:|address:|port:|fatal:|sql\w*:) ?|^Node\.js|^node:|^\s*[{}^]/.test(l)).slice(-6).join('\n') : ''; // 只留看得懂的几行
const till = async (port, want, say, log) => { for (const end = Date.now() + 30000; await on(port) !== want;) { if (Date.now() > end) throw Error(`${say}\n${last(log)}`); await new Promise(r => setTimeout(r, 150)); } };
const run = (cmd, args, o = {}) => new Promise((ok, no) => { const p = spawn(cmd, args, { stdio: 'ignore', ...o }); p.once('error', no).once('exit', ok); });

async function start() {
  if (!await on(3306)) {
    if (!existsSync(join(BIN, 'mysqld'))) throw Error(`没找到 MySQL：${BIN}`);
    await run(join(BIN, 'mysqld'), [CNF, '--daemonize']); await till(3306, true, 'MySQL 没开起来', join(DB, 'error.log'));
  }
  if (await on(8787)) return;
  if (!existsSync(join(SERVER, 'node_modules'))) throw Error('cb-server 还没装依赖，先在 cb-server 里跑一次 npm install');
  // 中间隔一层 sh，它退了以后后端就是独立的：关掉网页服务、重启 Claude，都不会把它带走
  const p = spawn('/bin/sh', ['-c', '"$0" db/dev.ts >"$1" 2>&1 && { "$0" --watch src/main.ts >>"$1" 2>&1 & }', process.execPath, LOG], { cwd: SERVER, env, detached: true, stdio: 'ignore' });
  writeFileSync(PID, String(p.pid)); await new Promise((ok, no) => p.once('error', no).once('exit', c => c ? no(Error(`测试数据没建好\n${last(LOG)}`)) : ok()));
  try { await till(8787, true, 'cb-server 没开起来', LOG); } catch (e) { try { process.kill(-p.pid, 'SIGTERM'); } catch {} throw e; } // 没起来的收掉，再点一次不会多出一个
}
async function stop() {
  if (await on(8787)) { // 只关从这里开的，别处开的不动
    const id = spawnSync('/usr/sbin/lsof', ['-nP', '-iTCP:8787', '-sTCP:LISTEN', '-t'], { encoding: 'utf8' }).stdout.trim().split('\n')[0], group = spawnSync('/bin/ps', ['-o', 'pgid=', '-p', id], { encoding: 'utf8' }).stdout.trim();
    if (!group || group !== last(PID)) throw Error('cb-server 是在别处开的，这里关不了'); process.kill(-group, 'SIGTERM'); await till(8787, false, 'cb-server 没关掉', LOG);
  }
  if (await on(3306)) { await run(join(BIN, 'mysqladmin'), [CNF, 'shutdown']); await till(3306, false, 'MySQL 没关掉', join(DB, 'error.log')); }
}
let job = null; // 连点两下，只做一遍
const ACT = { start, stop }, act = k => job ||= ACT[k]().finally(() => { job = null; });

// ---------- 网页 ----------
const TYPE = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', md: 'text/markdown', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', txt: 'text/plain' };
createServer(async (q, r) => {
  const json = (code, d) => r.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }).end(JSON.stringify(d)), go = to => r.writeHead(302, { location: to }).end(), none = () => r.writeHead(404).end('没有这个网页');
  let path, query; try { const u = new URL(q.url, 'http://localhost'); path = decodeURIComponent(u.pathname); query = u.search; } catch { return none(); }
  if (path.startsWith('/dev/services')) { // 只认本机自己的网页，别的网站发来的不理
    const h = q.headers.host || '', k = path.slice(14); if (!/^(localhost|127\.0\.0\.1):\d+$/.test(h)) return none(); if (!k && q.method === 'GET') return json(200, await state());
    if (!ACT[k] || q.method !== 'POST' || q.headers.origin !== `http://${h}`) return none();
    try { await act(k); return json(200, await state()); } catch (e) { return json(200, { ...await state(), error: e.message }); }
  }
  if (path === '/') return go('/app/review/'); if (/\/\.|\.local\.json$/.test(path)) return none(); // 隐藏文件、放 AppID 的文件不给看
  let f = join(ROOT, normalize(path)); if (!existsSync(f)) return none();
  if (statSync(f).isDirectory()) { if (!path.endsWith('/')) return go(path + '/' + query); f = join(f, 'index.html'); if (!existsSync(f)) return none(); }
  const t = TYPE[extname(f).slice(1)] || 'application/octet-stream'; r.writeHead(200, { 'content-type': /^text|json|svg/.test(t) ? t + '; charset=utf-8' : t, 'content-length': statSync(f).size, 'cache-control': 'no-cache' }); if (q.method === 'HEAD') r.end(); else createReadStream(f).pipe(r);
}).listen(PORT, '127.0.0.1', () => console.log(`打开 http://localhost:${PORT}/`));
