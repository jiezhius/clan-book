import { Fail } from '../error.ts';
import { addBook, bookById, countBooks, lockBook, updateBook as saveBook } from '../repositories/book.ts';
import { placeOf, placeToRow, pool, tx } from '../repositories/db.ts';
import { addLog, logsOf } from '../repositories/log.ts';
import type { LogItem } from '../repositories/log.ts';
import { addPerson, personsOfBook, updatePerson } from '../repositories/person.ts';
import { lockUser, nativeRow, updateUser } from '../repositories/user.ts';
import { Action, PersonStatus } from '../types.ts';
import type { Caller, Member, PersonRow, Place } from '../types.ts';
import { MAX_BOOKS } from './claim.ts';
import { sendImages, takeImages } from './image.ts';
import type { Fresh } from './image.ts';
import { placeText } from './person.ts';
import { checkText } from './text.ts';

export interface NewPerson { name: string; gender: number; kind: number; birth_rank: number; birth_cal?: number | null; birth_date?: string | null; is_dead?: number; death_cal?: number | null; death_date?: string | null; phone?: string | null; avatar_big?: string | null; avatar_small?: string | null }
interface Create { surname: string; native_place: Place; persons: (NewPerson & { is_me: number })[] }

/** 4.1 建谱 */
export async function create(c: Caller, p: Create) {
  await checkText(c.openid, { surname: p.surname, native_place: p.native_place.village, ...Object.fromEntries(p.persons.map((x, i) => [`persons.${i}.name`, x.name])) });
  const fresh: Fresh[] = [], book_id = await tx(async q => {
    const u = (await lockUser(q, c.user!.user_id))!, by = { created_by: u.user_id, updated_by: u.user_id };
    if (await countBooks(q, u.user_id) >= MAX_BOOKS) throw new Fail(1007);
    const id = await addBook(q, { surname: p.surname, ...placeToRow('native', p.native_place), ...by });
    await updateUser(q, u.user_id, { book_id_last: id, ...(p.persons[0].is_me ? nativeRow(p.native_place) : {}) });
    let first = 0, me: { person_id: number; name: string } | null = null;
    for (const { is_me, ...x } of p.persons) {
      const person_id = await addPerson(q, { ...x, book_id: id, gen: 0, spouse_id: first || null, ...by, ...(is_me ? { user_id: u.user_id, phone: u.phone, status: PersonStatus.claimed, is_admin: 1 } : {}) });
      const fix = await takeImages(q, { book_id: id, user_id: u.user_id, person_id }, x, fresh); if (Object.keys(fix).length) await updatePerson(q, person_id, { ...fix });
      first ||= person_id; if (is_me) me = { person_id, name: x.name };
    }
    await addLog(q, id, me!, Action.createBook);
    return id;
  });
  await sendImages(c.openid, fresh); return { book_id };
}

const KEEP = ['person_id', 'name', 'gender', 'birth_cal', 'birth_date', 'phone', 'avatar_small', 'kind', 'gen', 'father_id', 'mother_id', 'birth_rank', 'spouse_id', 'is_dead', 'death_cal', 'death_date', 'status', 'is_admin'] as const;
const personOut = (p: PersonRow) => ({ ...Object.fromEntries(KEEP.map(k => [k, p[k]])), native_place: placeOf('native', p), live_place: placeOf('live', p) });
/** 4.2 取一本族谱 */
export async function tree(m: Member) {
  const [b, ps] = await Promise.all([bookById(pool, m.book_id), personsOfBook(pool, m.book_id)]); if (!b) throw new Fail(1003);
  return { book: { book_id: b.book_id, name: b.name, surname: b.surname, hall_name: b.hall_name, native_place: placeOf('native', b), gen_words: b.gen_words, gen_words_start: b.gen_words_start, moves: b.moves ?? [] },
    person_id_me: m.me.person_id, persons: ps.map(personOut) };
}

export interface BookUpdate { surname?: string; native_place?: Place; hall_name?: string | null; gen_words?: string | null; gen_words_start?: number | null; moves?: { when?: string | null; route: string; branch?: string | null }[] }
/** 4.3 改族谱信息：传了哪项改哪项 */
export async function update(m: Member, p: BookUpdate) {
  const { native_place, ...rest } = p;
  await checkText(m.openid, { surname: p.surname, native_place: native_place?.village, hall_name: p.hall_name, gen_words: p.gen_words, moves: p.moves?.flatMap(x => [x.when, x.route, x.branch]).filter(Boolean).join('，') });
  await tx(async q => {
    await lockBook(q, m.book_id); const old = await bookById(q, m.book_id); if (!old) throw new Fail(1003);
    await saveBook(q, m.book_id, { ...rest, ...(native_place ? placeToRow('native', native_place) : {}), updated_by: m.user.user_id });
    const items: LogItem[] = [], put = (field: string, from: string | null, to: string | null) => { if (from !== to) items.push({ field, from, to }); };
    for (const k of ['surname', 'hall_name', 'gen_words'] as const) if (k in p) put(k, old[k], p[k] ?? null);
    if (native_place) put('native_place', placeText(placeOf('native', old), 5), placeText(native_place, 5));
    if (p.moves) items.push({ field: 'moves' });
    if (items.length) await addLog(q, m.book_id, m.me, Action.updateBook, null, items);
  });
}

const PAGE = 30;
/** 4.4 取动态：多取一条，用来判断还有没有更早的 */
export async function logs(m: Member, before_log_id?: number) {
  const a = await logsOf(pool, m.book_id, before_log_id, PAGE + 1);
  return { logs: a.slice(0, PAGE).map(x => ({ ...x, created_at: x.created_at.slice(0, 19) })), has_more: a.length > PAGE };
}
