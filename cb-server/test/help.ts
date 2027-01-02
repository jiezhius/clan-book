// 检查时用的：每个人一个身份，直接调接口，不走网络。用单独的库 clan_book_test，不碰平时用的数据
import { buildApp } from '../src/app.ts';
import { pool } from '../src/repositories/db.ts';
export { pool };
export const app = buildApp({ log: false });
export interface Res { code: number; msg: string; data: any }
export const as = (openid: string) => {
  const call = async (method: 'GET' | 'POST', url: string, p: Record<string, unknown> = {}): Promise<Res> => {
    const r = await app.inject({ method, url: `/api/${url}`, headers: { 'x-wx-openid': openid, 'x-client': 'browser' }, ...(method === 'GET' ? { query: Object.fromEntries(Object.entries(p).map(([k, v]) => [k, String(v)])) } : { payload: p }) });
    if (r.statusCode !== 200) throw new Error(`${url} 返回了 ${r.statusCode}`); return r.json();
  };
  return { get: (url: string, p?: object) => call('GET', url, p as any), post: (url: string, p?: object) => call('POST', url, p as any) };
};
export const PLACE = { province_code: '370000', province_name: '山东省', city_code: '370700', city_name: '潍坊市', county_code: '370724', county_name: '临朐县' };
let n = 0;
/** 造一个注册好的人。几个检查文件同时跑，号码里带上进程号，才不会撞 */
export async function newUser(phone = `139${String(process.pid % 1000).padStart(3, '0')}${String(++n).padStart(5, '0')}`) { const openid = `t-${process.pid}-${Date.now()}-${++n}`, me = as(openid), r = await me.post('user/register', { code: `fake:${phone}` }); if (r.code) throw new Error(r.msg); return { ...me, openid, phone }; }
/** 造一个人，再让他建一本：他是第一个人 */
export async function newBook(name = '张志远', gender = 1) {
  const u = await newUser(), r = await u.post('book/create', { surname: name[0], native_place: PLACE, persons: [{ is_me: 1, name, gender, kind: gender === 1 ? 1 : 3, birth_rank: 1 }] });
  if (r.code) throw new Error(r.msg); const book_id = r.data.book_id as number, tree = async () => (await u.get('book/tree', { book_id })).data, t = await tree();
  const add = (add_type: number, target: number, nm: string, o: object = {}) => u.post('person/add', { book_id, add_type, person_id_target: target, name: nm, gender: 1, kind: 1, gen: 0, birth_rank: 1, ...o });
  const must = async (...a: Parameters<typeof add>) => { const x = await add(...a); if (x.code) throw new Error(x.msg); return x.data.person_id as number; };
  return { u, book_id, me: t.person_id_me as number, tree, add, must, get: async (id: number) => (await tree()).persons.find((p: any) => p.person_id === id) };
}
/** 让一个新的人认领这一位 */
export async function join(name: string, person_id: number) { const u = await newUser(), r = await u.post('person/claim', { person_id, name }); if (r.code) throw new Error(r.msg); return u; }
