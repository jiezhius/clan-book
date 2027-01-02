import type { PoolConnection } from 'mysql2/promise';
import { badField, Fail } from '../error.ts';
import { voidApplys } from '../repositories/apply.ts';
import { lockBook } from '../repositories/book.ts';
import { placeOf, placeToRow, pool, tx } from '../repositories/db.ts';
import { addLog } from '../repositories/log.ts';
import type { LogItem } from '../repositories/log.ts';
import { addPerson, countAdmins, dropParents, fillParent, kidsOf, mateOf, mergeGrave, personById, personsByIds, updatePerson } from '../repositories/person.ts';
import { nativeRow, updateUser } from '../repositories/user.ts';
import { Action, AddType, PersonStatus } from '../types.ts';
import type { Member, PersonRow, Place } from '../types.ts';
import type { NewPerson } from './book.ts';
import { bookNative, isBlood } from './claim.ts';
import { sendImages, takeImages } from './image.ts';
import type { Fresh, Images } from './image.ts';
import { checkText } from './text.ts';

export interface Add extends NewPerson { book_id: number; add_type: number; person_id_target: number; gen: number; father_id?: number | null; mother_id?: number | null; spouse_id?: number | null }

/** 5.1 加人 */
export async function add(m: Member, p: Add) {
  const { add_type, person_id_target, ...row } = p, by = m.user.user_id, side = p.gender === 1 ? 'father_id' : 'mother_id', other = p.gender === 1 ? 'mother_id' : 'father_id';
  await checkText(m.openid, { name: p.name });
  const fresh: Fresh[] = [], made = async (q: PoolConnection, id: number) => { const fix = await takeImages(q, { book_id: p.book_id, user_id: by, person_id: id }, p, fresh); if (Object.keys(fix).length) await updatePerson(q, id, { ...fix }); await addLog(q, p.book_id, m.me, Action.addPerson, { person_id: id, name: p.name }); return id; };
  const person_id = await tx(async q => {
    await lockBook(q, p.book_id); // 父亲、母亲、配偶各只有一个位置；正在加孩子的时候，也不能把他的父母删了
    const ids = [...new Set([person_id_target, p.father_id, p.mother_id, p.spouse_id].filter((x): x is number => !!x))], near = await personsByIds(q, p.book_id, ids), t = near.find(x => x.person_id === person_id_target);
    if (near.length < ids.length || !t) throw new Fail(1003);
    if (add_type === AddType.parent) {
      if (t[side]) throw new Fail(1012, `「${t.name}」已经有${p.gender === 1 ? '父亲' : '母亲'}了`);
      const mate = t[other] ? (await personById(q, t[other]!))! : null, mateIsBlood = !!mate && isBlood(mate.kind);
      // 夫妻关系存在不是本家的那一位身上；两位都不是本家的，存在后加的那一位身上
      const mine = !!mate && (mateIsBlood || !isBlood(p.kind)), id = await addPerson(q, { ...row, father_id: null, mother_id: null, spouse_id: mine ? mate!.person_id : null, created_by: by, updated_by: by });
      if (mate && !mine) await updatePerson(q, mate.person_id, { spouse_id: id, updated_by: by });
      await fillParent(q, p.book_id, side, id, by, mate ? { parent: mate.person_id } : { ids: [t.person_id] });
      return made(q, id);
    }
    if (add_type === AddType.mate) {
      if (await mateOf(q, t)) throw new Fail(1012, `「${t.name}」已经有${p.gender === 1 ? '丈夫' : '妻子'}了`);
      const id = await addPerson(q, { ...row, father_id: null, mother_id: null, spouse_id: t.person_id, created_by: by, updated_by: by });
      await fillParent(q, p.book_id, side, id, by, { parent: t.person_id });
      return made(q, id);
    }
    if (!p.father_id && !p.mother_id) throw badField('father_id');
    return made(q, await addPerson(q, { ...row, spouse_id: null, created_by: by, updated_by: by }));
  });
  await sendImages(m.openid, fresh); return { person_id };
}

/** 5.2 取人物详情 */
export async function detail(person_id: number) {
  const p = await personById(pool, person_id); if (!p) throw new Fail(1003);
  return { avatar_big: p.avatar_big, id_card: p.id_card, bio: p.bio, photos: p.photos ?? [], grave: p.grave };
}

export interface Update { person_id: number; native_place?: Place | null; live_place?: Place | null; grave?: object | null; [k: string]: unknown }
export const placeText = (p: object | null, n: number) => { const x = p as Place | null; return x ? [x.province_name, x.city_name, x.county_name, x.town_name, x.village].slice(0, n).filter(Boolean).join('/') : null; };
const dayText = (cal: unknown, date: unknown) => date ? ['', '', '农历', '农历闰'][cal as number] + date : null;
const str = (v: unknown) => v === null || v === undefined ? null : String(v);
/** 动态里记哪几项：出生日期、手机号、身份证、头像只记是哪一项，不写内容；现住址只写到市；生平只写开头；墓地、kind 不记 */
function itemsOf(old: PersonRow, p: Update): LogItem[] {
  const a: LogItem[] = [], put = (field: string, from: string | null, to: string | null) => { if (from !== to) a.push({ field, from, to }); }, only = (field: string, changed: boolean) => { if (changed) a.push({ field }); };
  for (const k of ['name', 'gender', 'birth_rank', 'is_dead']) if (k in p) put(k, str(old[k]), str(p[k]));
  if ('birth_date' in p) only('birth_date', dayText(old.birth_cal, old.birth_date) !== dayText(p.birth_cal, p.birth_date));
  if ('death_date' in p) put('death_date', dayText(old.death_cal, old.death_date), dayText(p.death_cal, p.death_date));
  for (const k of ['phone', 'id_card', 'avatar_big']) if (k in p) only(k, old[k] !== p[k]);
  if ('native_place' in p) put('native_place', placeText(placeOf('native', old), 5), placeText(p.native_place!, 5));
  if ('live_place' in p) { const from = placeOf('live', old); if (placeText(from, 5) !== placeText(p.live_place!, 5)) a.push({ field: 'live_place', from: placeText(from, 2), to: placeText(p.live_place!, 2) }); }
  if ('bio' in p && old.bio !== p.bio) { const head = (t: unknown) => t ? [...String(t)].slice(0, 14).join('') : null; a.push({ field: 'bio', from: head(old.bio), to: head(p.bio) }); }
  if ('photos' in p) { const had = new Set(old.photos as string[] | null), add = ((p.photos ?? []) as string[]).filter(u => !had.has(u)).length; a.push(add ? { field: 'photos', add } : { field: 'photos' }); }
  return a;
}
/** 5.3 改人物资料：传了哪项改哪项，没传的不动 */
export async function update(m: Member, p: Update) {
  const { person_id, native_place, live_place } = p, by = m.user.user_id, fresh: Fresh[] = [];
  await checkText(m.openid, { name: p.name as string, bio: p.bio as string, native_place: native_place?.village, live_place: live_place?.village,
    ...Object.fromEntries(['place', 'way', 'facing', 'around', 'built'].map(k => [`grave.${k}`, (p.grave as Record<string, string> | null | undefined)?.[k]])) });
  await tx(async q => {
    const old = await personById(q, person_id); if (!old) throw new Fail(1003);
    if (native_place !== undefined && old.status === PersonStatus.claimed) { const n = native_place ?? await bookNative(q, old); if (n) await updateUser(q, old.user_id!, nativeRow(n)); } // 先锁用户，再改人
    if (p.avatar_big || p.photos || p.grave) await personById(q, person_id, true); // 有图的先锁住这一位：微信正在推违规的话，等它换完
    p = { ...p, ...await takeImages(q, { book_id: m.book_id, user_id: by, person_id }, p as Images, fresh) };
    const { person_id: _, native_place: _n, live_place: _l, grave, ...rest } = p;
    await updatePerson(q, person_id, { ...rest, ...(native_place !== undefined ? placeToRow('native', native_place) : {}), ...(live_place !== undefined ? placeToRow('live', live_place) : {}), ...(grave === null ? { grave: null } : {}), updated_by: by });
    if (grave) await mergeGrave(q, person_id, grave);
    const items = itemsOf(old, p); if (items.length) await addLog(q, m.book_id, m.me, Action.updatePerson, old, items);
  });
  await sendImages(m.openid, fresh);
}

/** 4.6 设、取消管理员：只有认领了的能设；至少要留一位 */
export const setAdmin = (m: Member, person_id: number, is_admin: number) => tx(async q => {
  await lockBook(q, m.book_id);
  const p = await personById(q, person_id, true); if (!p) throw new Fail(1003);
  if (p.is_admin === is_admin) return;
  if (is_admin && p.status !== PersonStatus.claimed) throw new Fail(1012, `「${p.name}」还没认领，不能设为管理员`);
  if (!is_admin && await countAdmins(q, m.book_id) < 2) throw new Fail(1012, '至少要留一位管理员');
  await updatePerson(q, person_id, { is_admin, updated_by: m.user.user_id });
  await addLog(q, m.book_id, m.me, Action.admin, p, [{ field: 'is_admin', from: String(1 - is_admin), to: String(is_admin) }]);
});

/** 5.5 删人。能不能删只由这里查，不能删的说清楚为什么 */
export const remove = (m: Member, person_id: number) => tx(async q => {
  await lockBook(q, m.book_id);
  const p = await personById(q, person_id, true); if (!p) throw new Fail(1003);
  const mate = await mateOf(q, p), gone = [p, ...(mate && mate.spouse_id === p.person_id ? [mate] : [])], ids = gone.map(x => x.person_id);
  if (ids.includes(m.me.person_id)) throw new Fail(1012, person_id === m.me.person_id ? '不能删自己' : `删「${p.name}」会把你自己也删掉，不能删`);
  const kids = await kidsOf(q, [person_id]), top = [p, mate].every(x => !x || !x.father_id && !x.mother_id);
  if (kids.length && !(top && kids.length === 1 && isBlood(kids[0].kind))) throw new Fail(1012, `「${p.name}」下面还有子女，不能删`);
  for (const id of ids) await updatePerson(q, id, { status: PersonStatus.deleted, user_id: null, spouse_id: null, is_admin: 0, updated_by: m.user.user_id });
  if (kids.length) await dropParents(q, m.book_id, ids, m.user.user_id);
  await voidApplys(q, ids);
  for (const x of gone) await addLog(q, m.book_id, m.me, Action.deletePerson, x);
});
