import { ApplyStatus } from '../types.ts';
import { insertWithNo, one, rows, run } from './db.ts';
import type { Conn } from './db.ts';

export interface ApplyRow { apply_id: number; book_id: number; person_id: number; user_id: number; status: number }
const COLS = 'apply_id, book_id, person_id, user_id, status';
export const applyById = (q: Conn, apply_id: number, lock = false) => one<ApplyRow>(q, `SELECT ${COLS} FROM cb_book_apply WHERE apply_id = ?${lock ? ' FOR UPDATE' : ''}`, [apply_id]);
export const lastApplyOf = (q: Conn, user_id: number) => one<ApplyRow>(q, `SELECT ${COLS} FROM cb_book_apply WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 1`, [user_id]);
export const waitingOf = (q: Conn, user_id: number) => rows<ApplyRow>(q, `SELECT ${COLS} FROM cb_book_apply WHERE user_id = ? AND status = ?`, [user_id, ApplyStatus.waiting]);
export const addApply = (q: Conn, row: { book_id: number; person_id: number; user_id: number }) => insertWithNo(q, 'cb_book_apply', 'apply_id', 'uk_apply', { ...row, status: ApplyStatus.waiting });
export const applysOfBook = (q: Conn, book_id: number) => rows<{ apply_id: number; person_id: number; avatar: string | null; phone: string }>(q,
  'SELECT a.apply_id, a.person_id, u.avatar, u.phone FROM cb_book_apply a JOIN cb_user u ON u.user_id = a.user_id WHERE a.book_id = ? AND a.status = ? ORDER BY a.created_at, a.id', [book_id, ApplyStatus.waiting]);
export const endApply = (q: Conn, apply_id: number, status: number, person_id_operator: number) => run(q, 'UPDATE cb_book_apply SET status = ?, person_id_operator = ? WHERE apply_id = ? AND status = ?', [status, person_id_operator, apply_id, ApplyStatus.waiting]);
/** 他自己别的申请，改成没通过 */
export const dropWaiting = (q: Conn, user_id: number) => run(q, 'UPDATE cb_book_apply SET status = ? WHERE user_id = ? AND status = ?', [ApplyStatus.refused, user_id, ApplyStatus.waiting]);
/** 自动作废：这几位已经被认领、被删了；或者他自己已经进了这一本。except：正在同意的那一条不算 */
export const voidApplys = (q: Conn, person_ids: number[], mine?: { user_id: number; book_id: number }, except = 0) => run(q,
  'UPDATE cb_book_apply SET status = ? WHERE status = ? AND apply_id <> ? AND (person_id IN (?) OR (user_id = ? AND book_id = ?))', [ApplyStatus.refused, ApplyStatus.waiting, except, person_ids, mine?.user_id ?? 0, mine?.book_id ?? 0]);
