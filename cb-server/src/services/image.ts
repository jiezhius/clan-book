// 图片检测：保存时认出新图，存好以后再送检；微信说违规的，把资料里那一张换成提示图。见技术文档「图片和内容检测」
import type { PoolConnection } from 'mysql2/promise';
import { config } from '../config.ts';
import { pool, tx } from '../repositories/db.ts';
import { addCheck, checkByTrace, checksByNames, setCheck, setTrace } from '../repositories/image.ts';
import { personById, updatePerson } from '../repositories/person.ts';
import { CheckStatus } from '../types.ts';
import { wx } from '../wx/index.ts';

interface Grave { photo?: string | null }
export interface Images { avatar_big?: string | null; avatar_small?: string | null; photos?: string[] | null; grave?: Grave | null }
export interface Fresh { name: string; url: string }
const nameOf = (url: string) => url.split(/[?#]/)[0].split('/').pop()!;

/** 保存的同一个事务里调：新图每张登记一行，放进 fresh，等提交了再送检；已经判了违规的，换成提示图。返回要改的那几项 */
export async function takeImages(q: PoolConnection, at: { book_id: number; user_id: number; person_id: number }, p: Images, fresh: Fresh[]): Promise<Images> {
  const list = [...(p.avatar_big ? [['avatar_big', p.avatar_big]] : []), ...(p.photos ?? []).map(u => ['photos', u]), ...(p.grave?.photo ? [['grave', p.grave.photo]] : [])].filter(x => x[1] !== config.notice);
  if (!list.length) return {};
  const had = new Map((await checksByNames(q, list.map(x => nameOf(x[1])))).map(r => [r.image_name, r.status])), seen = new Set(had.keys());
  for (const [target_field, url] of list) { const name = nameOf(url); if (seen.has(name)) continue; seen.add(name); fresh.push({ name, url });
    await addCheck(q, { book_id: at.book_id, user_id: at.user_id, target_table: 'cb_book_person', target_id: at.person_id, target_field, image_name: name, url }); }
  const bad = (u: string | null | undefined) => !!u && had.get(nameOf(u)) === CheckStatus.risky, out: Images = {};
  if (bad(p.avatar_big)) out.avatar_big = out.avatar_small = config.notice;
  if (p.photos?.some(bad)) out.photos = p.photos.map(u => bad(u) ? config.notice : u);
  if (bad(p.grave?.photo)) out.grave = { ...p.grave, photo: config.notice };
  return out;
}
/** 提交以后送检。没送成的只记日志，图照常显示 */
export const sendImages = (openid: string, fresh: Fresh[]) => Promise.all(fresh.map(async f => { try { await setTrace(pool, f.name, await wx.image(openid, f.url)); } catch (e) { console.error('图片没送检成', e); } }));

/** 9.5 微信推来的检测结果 */
export async function push(m: { trace_id?: unknown; errcode?: unknown; result?: { suggest?: unknown } }) {
  if (typeof m.trace_id !== 'string' || !/^[\x21-\x7e]+$/.test(m.trace_id) || m.errcode) return;
  const r = await checkByTrace(pool, m.trace_id), suggest = m.result?.suggest; if (!r) return;
  if (suggest === 'pass') await setCheck(pool, r.id, CheckStatus.pass);
  else if (suggest === 'review') await setCheck(pool, r.id, CheckStatus.unsure);
  else if (suggest === 'risky') await tx(async q => {
    const p = await personById(q, r.target_id, true), f = r.target_field, no = config.notice; // 锁住这一位：他正在保存的话，等他存完再换
    if (p && f === 'avatar_big' && p.avatar_big === r.url) await updatePerson(q, r.target_id, { avatar_big: no, avatar_small: no });
    if (p && f === 'photos' && (p.photos as string[] | null)?.includes(r.url)) await updatePerson(q, r.target_id, { photos: (p.photos as string[]).map(u => u === r.url ? no : u) });
    if (p && f === 'grave' && (p.grave as Grave | null)?.photo === r.url) await updatePerson(q, r.target_id, { grave: { ...(p.grave as Grave), photo: no } });
    await setCheck(q, r.id, CheckStatus.risky);
  });
}
