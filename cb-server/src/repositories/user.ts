import type { UserRow } from '../types.ts';
import { insertWithNo, one, placeToRow, run, setOf } from './db.ts';
import type { Conn } from './db.ts';

const COLS = 'user_id, phone, openid, avatar, book_id_last, settings';
export const userByOpenid = (q: Conn, openid: string) => one<UserRow>(q, `SELECT ${COLS} FROM cb_user WHERE openid = ?`, [openid]);
export const addUser = (q: Conn, openid: string, phone: string) => insertWithNo(q, 'cb_user', 'user_id', 'uk_user', { openid, phone });
/** 锁住他这一行，再数本数 */
export const lockUser = (q: Conn, user_id: number) => one<UserRow>(q, `SELECT ${COLS} FROM cb_user WHERE user_id = ? FOR UPDATE`, [user_id]);
export const updateUser = (q: Conn, user_id: number, row: Record<string, unknown>) => { const s = setOf(row); return run(q, `UPDATE cb_user SET ${s.sql} WHERE user_id = ?`, [...s.args, user_id]); };
/** 只改传了的项，传 null 的那一项去掉，就是恢复默认 */
export const mergeSettings = (q: Conn, user_id: number, settings: object) => run(q, "UPDATE cb_user SET settings = JSON_MERGE_PATCH(COALESCE(settings, '{}'), ?) WHERE user_id = ?", [JSON.stringify(settings), user_id]);
export const nativeRow = (place: object | null) => placeToRow('native', place);
