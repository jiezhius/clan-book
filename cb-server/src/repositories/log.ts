import type { PersonRow } from '../types.ts';
import { insertWithNo, rows } from './db.ts';
import type { Conn } from './db.ts';

export interface LogItem { field: string; from?: string | null; to?: string | null; add?: number }
type Who = Pick<PersonRow, 'person_id' | 'name'>;
/** 记一笔动态，跟改动在同一个事务里 */
export const addLog = (q: Conn, book_id: number, by: Who, action: number, who: Who | null = null, items: LogItem[] = []) => insertWithNo(q, 'cb_book_log', 'log_id', 'uk_log', {
  book_id, person_id_operator: by.person_id, person_name_operator: by.name, action, person_id: who?.person_id ?? null, person_name: who?.name ?? null, detail: items.length ? { items } : null });
export interface LogRow { log_id: number; created_at: string; [k: string]: unknown }
export const logsOf = (q: Conn, book_id: number, before: number | undefined, n: number) => rows<LogRow>(q,
  `SELECT log_id, action, person_id_operator, person_name_operator, person_id, person_name, detail, created_at FROM cb_book_log WHERE book_id = ?${before ? ' AND log_id < ?' : ''} ORDER BY created_at DESC, log_id DESC LIMIT ?`, before ? [book_id, before, n] : [book_id, n]);
