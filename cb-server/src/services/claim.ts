import type { PoolConnection } from 'mysql2/promise';
import { Fail } from '../error.ts';
import { voidApplys } from '../repositories/apply.ts';
import { bookById, countBooks } from '../repositories/book.ts';
import { pool, placeOf, tx } from '../repositories/db.ts';
import { addLog } from '../repositories/log.ts';
import { bindUser, memberOf, namesakesIn, personById, updatePerson } from '../repositories/person.ts';
import { lockUser, nativeRow, updateUser } from '../repositories/user.ts';
import { Action, Kind, PersonStatus } from '../types.ts';
import type { Member, PersonRow, UserRow } from '../types.ts';

export const MAX_BOOKS = 3;
/** 「张某」是自动加的，不能核对、认领、被找到 */
export const isSomeone = (name: string) => name.endsWith('某');
export const isBlood = (kind: number) => kind === Kind.man || kind === Kind.woman;
export const taken = (name: string) => new Fail(1009, `「${name}」已经有人认领了`);

/** 没填籍贯的：本家的人用族谱的；嫁进来的、女婿、女儿的子女没有 */
export const bookNative = async (q: PoolConnection, p: PersonRow) => isBlood(p.kind) ? placeOf('native', (await bookById(q, p.book_id))!) : null;

/** 把这一位和账号绑在一起。自己认领、申请被同意，都走这里；调之前先锁住 cb_user、数过本数。by：谁点的 */
export async function bind(q: PoolConnection, p: PersonRow, u: UserRow, by: { user_id: number; who: PersonRow }, apply_id = 0) {
  if (!await bindUser(q, p.person_id, u.user_id, u.phone, by.user_id)) throw taken(p.name);
  const native = placeOf('native', p) ?? await bookNative(q, p);
  await updateUser(q, u.user_id, { book_id_last: p.book_id, ...(native ? nativeRow(native) : {}) });
  await voidApplys(q, [p.person_id], { user_id: u.user_id, book_id: p.book_id }, apply_id);
  await addLog(q, p.book_id, by.who, Action.claim, p);
}

/** 6.3 核对名字 */
export async function checkName(book_id: number, name: string) {
  if (!await bookById(pool, book_id)) throw new Fail(1003);
  const same = isSomeone(name) ? [] : await namesakesIn(pool, book_id, name);
  const free = same.filter(p => p.status === PersonStatus.free);
  if (!free.length) throw same.length ? taken(name) : new Fail(1011);
  return { persons: free.map(({ person_id, gender, person_name_parent, person_name_spouse }) => ({ person_id, gender, person_name_parent, person_name_spouse })) };
}

/** 6.1 认领 */
export const claim = (user: UserRow, person_id: number, name: string) => tx(async q => {
  const u = (await lockUser(q, user.user_id))!, p = await personById(q, person_id);
  if (!p || !await bookById(q, p.book_id)) throw new Fail(1003);
  if (p.user_id === u.user_id) return; // 已经是他认领的，算成功
  if (p.is_dead || p.name !== name || isSomeone(name)) throw new Fail(1011);
  if (p.status !== PersonStatus.free) throw taken(p.name);
  if (await memberOf(q, u.user_id, p.book_id)) throw new Fail(1012, '你已经在这本族谱里了');
  if (await countBooks(q, u.user_id) >= MAX_BOOKS) throw new Fail(1007);
  await bind(q, p, u, { user_id: u.user_id, who: p });
});

/** 6.2 退回认错的人 */
export const unclaim = (m: Member, person_id: number) => tx(async q => {
  const p = await personById(q, person_id, true); if (!p) throw new Fail(1003);
  if (p.person_id === m.me.person_id) throw new Fail(1012, '不能退回自己');
  if (p.status !== PersonStatus.claimed) return; // 已经退回了
  await updatePerson(q, person_id, { user_id: null, phone: null, status: PersonStatus.free, is_admin: 0, updated_by: m.user.user_id });
  await addLog(q, p.book_id, m.me, Action.unclaim, p);
});
