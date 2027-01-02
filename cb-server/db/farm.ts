// 检查要同时跑几格时用：开几份后端，各用各的库（clan_book_c1、c2……），不碰平时用的 clan_book。停掉就一起关、一起删
// CB_ENV=local node db/farm.ts 6，端口从 8791 开始；页面是 app/review/all.html
import { spawn, spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import mysql from 'mysql2/promise';
import { config, LOCAL } from '../src/config.ts';

if (!LOCAL || config.db.host !== '127.0.0.1') throw new Error('只能在本机跑：CB_ENV=local');
const n = Number(process.argv[2] || 6), at = new URL('..', import.meta.url).pathname, names = Array.from({ length: n }, (_, i) => `clan_book_c${i + 1}`);
const kids = names.map((DB_NAME, i) => {
  const env = { ...process.env, DB_NAME, PORT: String(8791 + i) }; const r = spawnSync('node', ['db/dev.ts', '--reset'], { cwd: at, env, stdio: 'inherit' }); if (r.status) throw new Error('库没建好：' + DB_NAME);
  return spawn('node', ['src/main.ts'], { cwd: at, env, stdio: ['ignore', 'ignore', 'inherit'] });
});
console.log(`开好了 ${n} 份：8791 到 ${8790 + n}`);
let off = false; const stop = async () => {
  if (off) return; off = true; kids.forEach((k, i) => { k.kill(); rmSync(`${at}.uploads/${8791 + i}`, { recursive: true, force: true }); });
  const { database: _, ...conn } = config.db, c = await mysql.createConnection(conn); for (const d of names) await c.query('DROP DATABASE IF EXISTS ??', [d]); await c.end(); process.exit(0);
};
for (const s of ['SIGINT', 'SIGTERM'] as const) process.on(s, stop);
