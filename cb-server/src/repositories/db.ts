import mysql from 'mysql2/promise';
import type { Pool, PoolConnection, ResultSetHeader } from 'mysql2/promise';
import { config } from '../config.ts';

export type Conn = Pool | PoolConnection;
export const pool = mysql.createPool({ ...config.db, charset: 'utf8mb4', timezone: '+08:00', dateStrings: true, connectionLimit: 10 });
// 时间都是北京时间；读已提交：锁住一行以后，看到的就是最新的
pool.on('connection', c => { c.query("SET time_zone = '+08:00', SESSION transaction_isolation = 'READ-COMMITTED'"); });

export const rows = async <T>(q: Conn, sql: string, args: unknown[] = []): Promise<T[]> => (await q.query(sql, args))[0] as T[];
export const one = async <T>(q: Conn, sql: string, args: unknown[] = []): Promise<T | null> => (await rows<T>(q, sql, args))[0] ?? null;
/** 返回改了几行 */
export const run = async (q: Conn, sql: string, args: unknown[] = []): Promise<number> => (await q.query<ResultSetHeader>(sql, args))[0].affectedRows;

/** 一个改动接口一个事务 */
export async function tx<T>(f: (q: PoolConnection) => Promise<T>): Promise<T> {
  const q = await pool.getConnection();
  try { await q.beginTransaction(); const r = await f(q); await q.commit(); return r; } catch (e) { await q.rollback(); throw e; } finally { q.release(); }
}

type Row = Record<string, unknown>;
const json = (v: unknown) => v !== null && typeof v === 'object' ? JSON.stringify(v) : v;
export const isDup = (e: unknown, key = '') => { const x = e as { code?: string; sqlMessage?: string }; return x.code === 'ER_DUP_ENTRY' && !!x.sqlMessage?.includes(key); };

/** 业务编号：13 位毫秒时间戳 + 2 位随机数 */
const newNo = () => Date.now() * 100 + Math.floor(Math.random() * 100);
/** 插一行，业务编号撞了就换一个再插。no：哪个字段是业务编号，uk：它的唯一索引 */
export async function insertWithNo(q: Conn, table: string, no: string, uk: string, row: Row): Promise<number> {
  for (let i = 0; ; i++) {
    const id = newNo(), ks = [no, ...Object.keys(row)];
    try { await run(q, `INSERT INTO ${table} (${ks.join(', ')}) VALUES (${ks.map(() => '?').join(', ')})`, [id, ...Object.values(row).map(json)]); return id; }
    catch (e) { if (i >= 20 || !isDup(e, `${table}.${uk}'`)) throw e; }
  }
}
/** 拼「改哪几项」。字段名都来自接口定义，不来自用户 */
export const setOf = (row: Row) => ({ sql: Object.keys(row).map(k => `${k} = ?`).join(', '), args: Object.values(row).map(json) });

// ---------- 籍贯、现住址：接口里是一个对象，表里是 9 个字段 ----------
const LEVELS = ['province_code', 'province_name', 'city_code', 'city_name', 'county_code', 'county_name', 'town_code', 'town_name', 'village'] as const;
export const placeCols = (pre: 'native' | 'live') => LEVELS.map(k => `${pre}_${k}`).join(', ');
/** 改了一级，几级一起重写：没传的几级写成 NULL */
export const placeToRow = (pre: 'native' | 'live', p: object | null): Row => Object.fromEntries(LEVELS.map(k => [`${pre}_${k}`, (p as Row | null)?.[k] || null]));
export const placeOf = (pre: 'native' | 'live', row: Row) => row[`${pre}_province_code`] ? Object.fromEntries(LEVELS.map(k => [k, row[`${pre}_${k}`] ?? null])) : null;
