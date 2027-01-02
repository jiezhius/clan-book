// 本机建库：没有就建，建好放测试数据。node db/dev.ts；加 --reset 是删掉重来，加 --no-seed 是不放数据
import { readFileSync } from 'node:fs';
import mysql from 'mysql2/promise';
import { config, LOCAL } from '../src/config.ts';

if (!LOCAL || config.db.host !== '127.0.0.1') throw new Error('只能在本机跑：CB_ENV=local');
const { database, ...conn } = config.db, has = (k: string) => process.argv.includes(k), root = await mysql.createConnection({ ...conn, multipleStatements: true });
if (has('--reset')) await root.query('DROP DATABASE IF EXISTS ??', [database]);
const [old] = await root.query<mysql.RowDataPacket[]>('SHOW DATABASES LIKE ?', [database]);
if (!old.length) {
  await root.query('CREATE DATABASE ?? DEFAULT CHARSET utf8mb4', [database]); await root.changeUser({ database });
  await root.query(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  if (!has('--no-seed')) { const { seed } = await import('./seed.ts'), { pool } = await import('../src/repositories/db.ts'); await seed(pool); await pool.end(); }
  console.log(`建好了：${database}`);
}
await root.end();
