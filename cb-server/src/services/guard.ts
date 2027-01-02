import { Fail } from '../error.ts';
import { applyById } from '../repositories/apply.ts';
import { bookById } from '../repositories/book.ts';
import { pool } from '../repositories/db.ts';
import { memberOf, personById } from '../repositories/person.ts';
import { userByOpenid } from '../repositories/user.ts';
import type { Caller, Member, PersonRow } from '../types.ts';

/** 是不是这本族谱里的人：是的，返回他在这本里的那一行；是不是管理员，看这一行的 is_admin */
export const isInBook = (user_id: number, book_id: number): Promise<PersonRow | null> => memberOf(pool, user_id, book_id);
export const whoIs = async (openid: string): Promise<Caller> => ({ openid, user: openid ? await userByOpenid(pool, openid) : null });

export type Who = 'all' | 'user' | 'member' | 'admin';
/** 谁能调，所有接口都走这一处：没注册的 1001；族谱不在了的 1003；不是这种人的 1002。没传 book_id 的，由 person_id、apply_id 找到是哪本 */
export async function checkWho(c: Caller, who: Who, p: { book_id?: number; person_id?: number; apply_id?: number }): Promise<Caller | Member> {
  if (who === 'all') return c;
  if (!c.user) throw new Fail(1001);
  if (who === 'user') return c;
  const book_id = p.book_id ?? (p.person_id ? (await personById(pool, p.person_id))?.book_id : (await applyById(pool, p.apply_id!))?.book_id);
  if (!book_id || !await bookById(pool, book_id)) throw new Fail(1003);
  const me = await isInBook(c.user.user_id, book_id);
  if (!me || who === 'admin' && !me.is_admin) throw new Fail(1002, me ? '只有管理员能做这一步' : undefined);
  return { openid: c.openid, user: c.user, me, book_id };
}
