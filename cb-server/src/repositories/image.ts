import { CheckStatus } from '../types.ts';
import { one, rows, run } from './db.ts';
import type { Conn } from './db.ts';

export interface CheckRow { id: number; target_table: string; target_id: number; target_field: string; image_name: string; url: string; status: number }
const COLS = 'id, target_table, target_id, target_field, image_name, url, status';
export const checksByNames = (q: Conn, names: string[]) => names.length ? rows<CheckRow>(q, `SELECT ${COLS} FROM cb_image_check WHERE image_name IN (?)`, [names]) : Promise.resolve([]);
export const checkByTrace = (q: Conn, trace_id: string) => one<CheckRow>(q, `SELECT ${COLS} FROM cb_image_check WHERE trace_id = ?`, [trace_id]);
export const addCheck = (q: Conn, r: { book_id: number; user_id: number; target_table: string; target_id: number; target_field: string; image_name: string; url: string }) => run(q, `INSERT INTO cb_image_check (${Object.keys(r).join(', ')}) VALUES (?)`, [Object.values(r)]);
export const setTrace = (q: Conn, image_name: string, trace_id: string) => run(q, 'UPDATE cb_image_check SET trace_id = ? WHERE image_name = ?', [trace_id, image_name]);
export const setCheck = (q: Conn, id: number, status: number) => run(q, 'UPDATE cb_image_check SET status = ? WHERE id = ?', [status, id]);
/** 最新传的、还在等结果的那一张，本机验收时用 */
export const lastWaiting = (q: Conn) => one<{ trace_id: string }>(q, 'SELECT trace_id FROM cb_image_check WHERE status = ? AND trace_id IS NOT NULL ORDER BY id DESC LIMIT 1', [CheckStatus.waiting]);
