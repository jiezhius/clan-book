import { Fail } from '../error.ts';
import { lastApplyOf } from '../repositories/apply.ts';
import { booksByPhone, booksOfUser } from '../repositories/book.ts';
import { isDup, pool, tx } from '../repositories/db.ts';
import { addUser, mergeSettings, updateUser } from '../repositories/user.ts';
import { ApplyStatus } from '../types.ts';
import type { Caller, UserRow } from '../types.ts';
import { wx } from '../wx/index.ts';

/** 3.1 取我的账号和族谱 */
export async function me(c: Caller) {
  const u = c.user; if (!u) return { user: null, books: [] };
  let books = await booksOfUser(pool, u.user_id), apply_status: number | null = null;
  if (!books.length) {
    const a = await lastApplyOf(pool, u.user_id);
    apply_status = a && a.status !== ApplyStatus.agreed ? a.status : null;
    books = await booksByPhone(pool, u.phone);
  }
  return { user: { phone: u.phone, settings: u.settings ?? {}, apply_status, book_id_last: u.book_id_last },
    books: books.map(({ province_name, city_name, county_name, ...b }) => ({ ...b, native_place: { province_name, city_name, county_name } })) };
}

/** 3.2 注册 */
export async function register(c: Caller, code: string) {
  if (!c.openid) throw new Fail(1001);
  if (c.user) return; // 连点了两下，已经注册好了
  const phone = await wx.phone(code).catch(e => { console.error(e); throw new Fail(5000); });
  try { await addUser(pool, c.openid, phone); } catch (e) { if (isDup(e, 'uk_phone')) throw new Fail(1010); if (!isDup(e, 'uk_openid')) throw e; }
}

/** 3.3 改个人设置：传了哪项改哪项 */
export async function update(u: UserRow, p: { settings?: object; avatar?: string; book_id_last?: number }) {
  const { settings, ...row } = p;
  await tx(async q => { if (settings) await mergeSettings(q, u.user_id, settings); if (Object.keys(row).length) await updateUser(q, u.user_id, row); });
}
