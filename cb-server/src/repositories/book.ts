import { BookStatus, PersonStatus } from '../types.ts';
import type { BookRow } from '../types.ts';
import { insertWithNo, one, placeCols, rows, run, setOf } from './db.ts';
import type { Conn } from './db.ts';

/** 没下架的族谱 */
export const bookById = (q: Conn, book_id: number) => one<BookRow>(q, `SELECT book_id, name, surname, hall_name, status, gen_words, gen_words_start, moves, ${placeCols('native')} FROM cb_book WHERE book_id = ? AND status = ?`, [book_id, BookStatus.ok]);
export const addBook = (q: Conn, row: Record<string, unknown>) => insertWithNo(q, 'cb_book', 'book_id', 'uk_book', row);
export const updateBook = (q: Conn, book_id: number, row: Record<string, unknown>) => { const s = setOf(row); return run(q, `UPDATE cb_book SET ${s.sql} WHERE book_id = ?`, [...s.args, book_id]); };
export const lockBook = (q: Conn, book_id: number) => run(q, 'SELECT id FROM cb_book WHERE book_id = ? FOR UPDATE', [book_id]);

export interface MyBook { book_id: number; name: string | null; surname: string; hall_name: string | null; person_count: number; person_kind: number; person_status: number; province_name: string; city_name: string; county_name: string }
const MINE = `SELECT b.book_id, b.name, b.surname, b.hall_name, b.native_province_name AS province_name, b.native_city_name AS city_name, b.native_county_name AS county_name, p.kind AS person_kind, p.status AS person_status,
    (SELECT COUNT(*) FROM cb_book_person c WHERE c.book_id = b.book_id AND c.status <> ${PersonStatus.deleted}) AS person_count
  FROM cb_book_person p JOIN cb_book b ON b.book_id = p.book_id AND b.status = ${BookStatus.ok}`;
/** 他认领了的族谱，先认领的在前 */
export const booksOfUser = (q: Conn, user_id: number) => rows<MyBook>(q, `${MINE} WHERE p.user_id = ? AND p.status = ? ORDER BY p.id`, [user_id, PersonStatus.claimed]);
/** 家里录过这个手机号、还没认领的，要在世。老两口共用一个手机号的，这本只返回一条 */
export const booksByPhone = (q: Conn, phone: string) => rows<MyBook>(q, `${MINE} WHERE p.id IN (SELECT MIN(id) FROM cb_book_person WHERE phone = ? AND status = ? AND is_dead = 0 GROUP BY book_id) ORDER BY p.id`, [phone, PersonStatus.free]);
export const countBooks = async (q: Conn, user_id: number) => (await one<{ n: number }>(q, 'SELECT COUNT(*) AS n FROM cb_book_person p JOIN cb_book b ON b.book_id = p.book_id AND b.status = ? WHERE p.user_id = ? AND p.status = ?', [BookStatus.ok, user_id, PersonStatus.claimed]))!.n;
/** 多少个家庭、多少人：家庭数是每本里有几对夫妻，一对都没有的算一个；人是没删的都算。city 是族谱的籍贯市，null 是全国 */
export const countAll = async (q: Conn, city: string | null) => { const r = (await one<{ f: unknown; n: unknown }>(q, `SELECT COALESCE(SUM(GREATEST(1, t.pairs)), 0) AS f, COALESCE(SUM(t.n), 0) AS n FROM (
    SELECT SUM(p.spouse_id IS NOT NULL) AS pairs, COUNT(*) AS n FROM cb_book_person p JOIN cb_book b ON b.book_id = p.book_id AND b.status = ${BookStatus.ok}${city ? ' AND b.native_city_code = ?' : ''}
    WHERE p.status <> ${PersonStatus.deleted} GROUP BY p.book_id) t`, city ? [city] : []))!; return { family_count: Number(r.f), person_count: Number(r.n) }; };
