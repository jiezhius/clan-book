import { BookStatus, PersonStatus } from '../types.ts';
import type { PersonRow } from '../types.ts';
import { insertWithNo, one, placeCols, rows, run, setOf } from './db.ts';
import type { Conn } from './db.ts';

const LIVE = `status <> ${PersonStatus.deleted}`;
const TREE = `person_id, book_id, user_id, status, is_admin, name, gender, birth_cal, birth_date, phone, avatar_small, kind, gen, father_id, mother_id, birth_rank, spouse_id, is_dead, death_cal, death_date, ${placeCols('native')}, ${placeCols('live')}`;
const ALL = `${TREE}, avatar_big, id_card, bio, photos, grave`;

export const personsOfBook = (q: Conn, book_id: number) => rows<PersonRow>(q, `SELECT ${TREE} FROM cb_book_person WHERE book_id = ? AND ${LIVE} ORDER BY id`, [book_id]);
/** 没删的这一位，所有字段 */
export const personById = (q: Conn, person_id: number, lock = false) => one<PersonRow>(q, `SELECT ${ALL} FROM cb_book_person WHERE person_id = ? AND ${LIVE}${lock ? ' FOR UPDATE' : ''}`, [person_id]);
export const personsByIds = (q: Conn, book_id: number, ids: number[]) => ids.length ? rows<PersonRow>(q, `SELECT ${TREE} FROM cb_book_person WHERE book_id = ? AND person_id IN (?) AND ${LIVE}`, [book_id, ids]) : Promise.resolve([]);
/** 他在这本里的那一行；不是成员的返回 null */
export const memberOf = (q: Conn, user_id: number, book_id: number) => one<PersonRow>(q, `SELECT ${TREE} FROM cb_book_person WHERE book_id = ? AND user_id = ? AND status = ?`, [book_id, user_id, PersonStatus.claimed]);
export const mateOf = (q: Conn, p: Pick<PersonRow, 'person_id' | 'spouse_id'>) => one<PersonRow>(q, `SELECT ${TREE} FROM cb_book_person WHERE (spouse_id = ? OR person_id = ?) AND ${LIVE}`, [p.person_id, p.spouse_id]);
export const kidsOf = (q: Conn, ids: number[]) => rows<PersonRow>(q, `SELECT ${TREE} FROM cb_book_person WHERE book_id = (SELECT book_id FROM cb_book_person WHERE person_id = ?) AND (father_id IN (?) OR mother_id IN (?)) AND ${LIVE}`, [ids[0], ids, ids]);

export const addPerson = (q: Conn, row: Record<string, unknown>) => insertWithNo(q, 'cb_book_person', 'person_id', 'uk_person', row);
export const updatePerson = (q: Conn, person_id: number, row: Record<string, unknown>) => { const s = setOf(row); return run(q, `UPDATE cb_book_person SET ${s.sql} WHERE person_id = ? AND ${LIVE}`, [...s.args, person_id]); };
/** 这本里的管理员有几位 */
export const countAdmins = async (q: Conn, book_id: number) => (await one<{ n: number }>(q, `SELECT COUNT(*) AS n FROM cb_book_person WHERE book_id = ? AND is_admin = 1 AND ${LIVE}`, [book_id]))!.n;
/** 墓地：只改传了的项，传 null 的那一项清掉 */
export const mergeGrave = (q: Conn, person_id: number, grave: object) => run(q, "UPDATE cb_book_person SET grave = JSON_MERGE_PATCH(COALESCE(grave, '{}'), ?) WHERE person_id = ?", [JSON.stringify(grave), person_id]);
/** 父亲或母亲空着的，填上新节点。whose：目标节点和他的兄弟姐妹，或者目标节点的孩子 */
export const fillParent = (q: Conn, book_id: number, side: 'father_id' | 'mother_id', parent: number, user_id: number, whose: { ids: number[] } | { parent: number }) => run(q,
  `UPDATE cb_book_person SET ${side} = ?, updated_by = ? WHERE book_id = ? AND ${side} IS NULL AND ${LIVE} AND ${'ids' in whose ? 'person_id IN (?)' : '(father_id = ? OR mother_id = ?)'}`,
  [parent, user_id, book_id, ...('ids' in whose ? [whose.ids] : [whose.parent, whose.parent])]);
/** 删掉的人，从孩子身上摘下来 */
export const dropParents = (q: Conn, book_id: number, ids: number[], user_id: number) => run(q,
  `UPDATE cb_book_person SET father_id = IF(father_id IN (?), NULL, father_id), mother_id = IF(mother_id IN (?), NULL, mother_id), updated_by = ? WHERE book_id = ? AND (father_id IN (?) OR mother_id IN (?)) AND ${LIVE}`, [ids, ids, user_id, book_id, ids, ids]);
/** 认领：只有还没人认领的才改得动，返回改了几行 */
export const bindUser = (q: Conn, person_id: number, user_id: number, phone: string, by: number) => run(q, 'UPDATE cb_book_person SET user_id = ?, phone = ?, status = ?, updated_by = ? WHERE person_id = ? AND status = ?', [user_id, phone, PersonStatus.claimed, by, person_id, PersonStatus.free]);

// ---------- 按名字找人 ----------
export interface Namesake { person_id: number; book_id: number; gender: number; status: number; person_name_parent: string | null; person_name_spouse: string | null }
// 父母、配偶的名字一起带上，区分同名的
const SAME = `SELECT p.person_id, p.book_id, p.gender, p.status, COALESCE(f.name, m.name) AS person_name_parent, COALESCE(s.name, w.name) AS person_name_spouse
  FROM cb_book_person p
  LEFT JOIN cb_book_person f ON f.person_id = p.father_id AND f.${LIVE} LEFT JOIN cb_book_person m ON m.person_id = p.mother_id AND m.${LIVE}
  LEFT JOIN cb_book_person s ON s.person_id = p.spouse_id AND s.${LIVE} LEFT JOIN cb_book_person w ON w.spouse_id = p.person_id AND w.${LIVE}`;
export const namesakesIn = (q: Conn, book_id: number, name: string) => rows<Namesake>(q, `${SAME} WHERE p.book_id = ? AND p.name = ? AND p.is_dead = 0 AND p.${LIVE} ORDER BY p.id`, [book_id, name]);
/** 叫这个名字、还能认领的，同一本里还要有那位家人；家人过世的、认领过的都算 */
export const namesakesWithFamily = (q: Conn, name: string, family: string) => rows<Namesake>(q, `${SAME} JOIN cb_book b ON b.book_id = p.book_id AND b.status = ${BookStatus.ok}
  WHERE p.name = ? AND p.is_dead = 0 AND p.status = ? AND EXISTS (SELECT 1 FROM cb_book_person h WHERE h.book_id = p.book_id AND h.name = ? AND h.${LIVE}) ORDER BY p.id`, [name, PersonStatus.free, family]);
