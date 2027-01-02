// 权限：没注册的、不是成员的、普通家人、管理员，每个接口都试一遍
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { app, as, join, newBook, newUser, PLACE, pool } from './help.ts';
after(async () => { await app.close(); await pool.end(); });

let b: Awaited<ReturnType<typeof newBook>>, son: number, free: number, member: Awaited<ReturnType<typeof join>>, out: Awaited<ReturnType<typeof newUser>>, apply_id: number;
before(async () => {
  b = await newBook(); son = await b.must(4, b.me, '张宏博', { gen: 1, father_id: b.me }); free = await b.must(4, b.me, '张宏宇', { gen: 1, father_id: b.me, birth_rank: 2 });
  member = await join('张宏博', son); out = await newUser(); const asker = await newUser(); assert.equal((await asker.post('apply/add', { person_id: free })).code, 0);
  apply_id = (await b.u.get('apply/list', { book_id: b.book_id })).data.applies[0].apply_id;
});
// [方法, 接口, 入参, 没注册的, 不是成员的, 普通家人]；0 是能调
const CASES = (): [string, string, object, number, number, number][] => { const book_id = b.book_id, person_id = free; return [
  ['get', 'user/me', {}, 0, 0, 0], ['post', 'user/update', { settings: { seen: ['zoom'] } }, 1001, 0, 0],
  ['get', 'book/tree', { book_id }, 1001, 1002, 0], ['get', 'book/logs', { book_id }, 1001, 1002, 0], ['get', 'apply/list', { book_id }, 1001, 1002, 0],
  ['get', 'person/detail', { person_id }, 1001, 1002, 0], ['post', 'person/update', { person_id, bio: '爱下棋' }, 1001, 1002, 0],
  ['post', 'person/add', { book_id, add_type: 4, person_id_target: b.me, father_id: b.me, name: '张宏伟', gender: 1, kind: 1, gen: 1, birth_rank: 3 }, 1001, 1002, 0],
  ['post', 'person/unclaim', { person_id }, 1001, 1002, 1002], ['post', 'person/delete', { person_id }, 1001, 1002, 1002],
  ['get', 'book/check-name', { book_id, name: '张宏宇' }, 1001, 0, 0], ['get', 'book/find', { name: '张宏宇', person_name_family: '张志远' }, 1001, 0, 0],
  ['post', 'apply/handle', { apply_id, status: 3 }, 1001, 1002, 0],
]; };
test('没注册的、不是成员的、普通家人，各能调哪些', async () => {
  for (const [m, url, p, none, outsider, mine] of CASES()) for (const [who, c, want] of [['没注册的', as('nobody'), none], ['外人', out, outsider], ['家人', member, mine]] as const)
    assert.equal((await (c as any)[m](url, p)).code, want, `${who}调 ${url}`);
});
test('没注册的不能建谱、认领、申请', async () => {
  const x = as('nobody');
  assert.equal((await x.post('book/create', { surname: '张', native_place: PLACE, persons: [{ is_me: 1, name: '张三', gender: 1, kind: 1, birth_rank: 1 }] })).code, 1001);
  assert.equal((await x.post('person/claim', { person_id: free, name: '张宏宇' })).code, 1001); assert.equal((await x.post('apply/add', { person_id: free })).code, 1001);
});
test('没有的编号返回 1003，下架的也是', async () => {
  for (const [m, url, p] of [['get', 'book/tree', { book_id: 123 }], ['get', 'person/detail', { person_id: 123 }], ['post', 'person/delete', { person_id: 123 }], ['post', 'apply/handle', { apply_id: 123, status: 2 }]] as const) assert.equal((await (b.u as any)[m](url, p)).code, 1003, url);
  const c = await newBook('王五'); await pool.query('UPDATE cb_book SET status = 2 WHERE book_id = ?', [c.book_id]);
  assert.equal((await c.u.get('book/tree', { book_id: c.book_id })).code, 1003); assert.deepEqual((await c.u.get('user/me')).data.books, []);
  assert.equal((await out.get('book/check-name', { book_id: c.book_id, name: '王五' })).code, 1003);
});
test('不能拿别的族谱里的人当父母、当目标', async () => {
  const c = await newBook('李四'), p = { book_id: b.book_id, add_type: 4, person_id_target: b.me, name: '张某某', gender: 1, kind: 1, gen: 1, birth_rank: 9 };
  assert.equal((await b.u.post('person/add', { ...p, father_id: c.me })).code, 1003); assert.equal((await b.u.post('person/add', { ...p, person_id_target: c.me, father_id: b.me })).code, 1003);
  assert.equal((await b.u.post('person/update', { person_id: c.me, name: '张三' })).code, 1002);
});
test('入参不对返回 1004，说得出是哪一项', async () => {
  const bad = async (url: string, p: object, field: string) => { const r = await b.u.post(url, p); assert.equal(r.code, 1004, `${url} ${field}`); assert.equal(r.data.field, field); };
  await bad('person/update', { person_id: free, name: null }, 'name'); await bad('person/update', { person_id: free, birth_cal: 1 }, 'birth_date'); await bad('person/update', { person_id: free, birth_cal: null, birth_date: '1990-01-01' }, 'birth_date');
  await bad('person/update', { person_id: free, birth_rank: 16 }, 'birth_rank'); await bad('person/update', { person_id: free, user_id: 1 }, 'user_id'); await bad('person/update', { person_id: String(free), bio: 'x' }, 'person_id');
  await bad('person/update', { person_id: free, native_place: { province_code: '370000', province_name: '山东省', county_code: '370724', county_name: '临朐县' } }, 'city_code');
  await bad('person/add', { book_id: b.book_id, add_type: 4, person_id_target: b.me, name: '张六', gender: 1, kind: 1, gen: 1, birth_rank: 5 }, 'father_id');
});
