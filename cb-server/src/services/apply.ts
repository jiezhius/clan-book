import { Fail } from '../error.ts';
import { addApply, applyById, applysOfBook, dropWaiting, endApply, waitingOf } from '../repositories/apply.ts';
import { bookById, countBooks } from '../repositories/book.ts';
import { pool, tx } from '../repositories/db.ts';
import { namesakesWithFamily, personById } from '../repositories/person.ts';
import { lockUser } from '../repositories/user.ts';
import { ApplyStatus, PersonStatus } from '../types.ts';
import type { Member, UserRow } from '../types.ts';
import { bind, isSomeone, MAX_BOOKS, taken } from './claim.ts';

/** 6.4 按名字找族谱：两个名字要在同一本里 */
export async function find(name: string, family: string) {
  const ps = isSomeone(name) || isSomeone(family) || name === family ? [] : await namesakesWithFamily(pool, name, family);
  const books = await Promise.all([...new Set(ps.map(p => p.book_id))].map(async id => {
    const b = (await bookById(pool, id))!;
    return { book_id: id, name: b.name, surname: b.surname,
      native_place: { province_name: b.native_province_name, city_name: b.native_city_name, county_name: b.native_county_name, town_name: b.native_town_name },
      persons: ps.filter(p => p.book_id === id).map(({ person_id, gender, person_name_parent, person_name_spouse }) => ({ person_id, gender, person_name_parent, person_name_spouse })) };
  }));
  return { books };
}

/** 6.5 申请认领 */
export const add = (user: UserRow, person_id: number) => tx(async q => {
  const u = (await lockUser(q, user.user_id))!, p = await personById(q, person_id);
  if (!p || p.is_dead || isSomeone(p.name) || !await bookById(q, p.book_id)) throw new Fail(1003);
  if (p.status !== PersonStatus.free) throw taken(p.name);
  if (await countBooks(q, u.user_id) >= MAX_BOOKS) throw new Fail(1007);
  if ((await waitingOf(q, u.user_id)).some(a => a.person_id === person_id)) return; // 正在申请的就是这一位
  await dropWaiting(q, u.user_id);
  await addApply(q, { book_id: p.book_id, person_id, user_id: u.user_id });
});

/** 6.6 取申请中的 */
export const list = async (m: Member) => ({ applies: await applysOfBook(pool, m.book_id) });

/** 6.7 处理申请。申请人已经有三本的，这一条也要改成没通过，所以先存上，再返回 1007 */
export async function handle(m: Member, apply_id: number, status: number) {
  const full = await tx(async q => {
    const a0 = (await applyById(q, apply_id))!, u = await lockUser(q, a0.user_id); // 先锁申请人，再锁这一条，跟加锁顺序一致
    const p = await personById(q, a0.person_id, true), a = (await applyById(q, apply_id, true))!;
    if (a.status !== ApplyStatus.waiting) { if (a.status === status) return false; throw new Fail(1003, '这条申请已经处理过了'); }
    if (status === ApplyStatus.refused) { await endApply(q, apply_id, status, m.me.person_id); return false; }
    if (!u || !p) throw new Fail(1003);
    if (p.status !== PersonStatus.free) throw taken(p.name);
    if (await countBooks(q, u.user_id) >= MAX_BOOKS) { await endApply(q, apply_id, ApplyStatus.refused, m.me.person_id); return true; }
    await bind(q, p, u, { user_id: m.user.user_id, who: m.me }, apply_id);
    await endApply(q, apply_id, ApplyStatus.agreed, m.me.person_id); return false;
  });
  if (full) throw new Fail(1007, '他已经在三本族谱里了');
}
