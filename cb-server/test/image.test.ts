// 图片检测：认新图、送检、违规换成提示图；还有改族谱、管理员、反馈、家庭数
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { after, test } from 'node:test';
import { config } from '../src/config.ts';
import { app, as, join, newBook, newUser, PLACE, pool } from './help.ts';
after(async () => { await app.close(); await pool.end(); });
const ok = (r: { code: number; msg: string }) => assert.equal(r.code, 0, r.msg);
const img = () => `https://x/a/${randomBytes(8).toString('hex')}.jpg`, name = (u: string) => u.split('/').pop()!;
const checks = async (id: number) => (await pool.query<any[]>('SELECT * FROM cb_image_check WHERE target_id = ? ORDER BY id', [id]))[0];
const push = async (url: string, suggest: string, errcode = 0) => { const r = await app.inject({ method: 'POST', url: '/api/wx/push', payload: { Event: 'wxa_media_check', trace_id: `fake-${name(url)}`, errcode, result: { suggest } } }); assert.deepEqual([r.statusCode, r.body], [200, 'success']); };

test('5.3：新图登记、送检；老图不再送', async () => {
  const b = await newBook(), [a, s, p1, p2, g] = [img(), img(), img(), img(), img()], put = (o: object) => b.u.post('person/update', { person_id: b.me, ...o }), get = async () => (await b.u.get('person/detail', { person_id: b.me })).data;
  ok(await put({ avatar_big: a, avatar_small: s, photos: [p1, p2], grave: { photo: g, way: '沿河走' } })); let c = await checks(b.me);
  assert.deepEqual(c.map(x => [x.target_table, x.target_field, x.url, x.trace_id, x.status]), [['cb_book_person', 'avatar_big', a, `fake-${name(a)}`, 1], ['cb_book_person', 'photos', p1, `fake-${name(p1)}`, 1], ['cb_book_person', 'photos', p2, `fake-${name(p2)}`, 1], ['cb_book_person', 'grave', g, `fake-${name(g)}`, 1]], '头像只登记大的');
  ok(await put({ photos: [p2, p1, p1] })); assert.equal((await checks(b.me)).length, 4);
  // 违规的只换那一张，位置不变；头像大小一起换；墓地只动照片
  await push(p1, 'risky'); assert.deepEqual((await get()).photos, [p2, config.notice, config.notice]); await push(a, 'risky'); assert.equal((await get()).avatar_big, config.notice); assert.equal((await b.get(b.me)).avatar_small, config.notice); await push(g, 'risky'); assert.deepEqual((await get()).grave, { photo: config.notice, way: '沿河走' });
  await push(p2, 'review'); c = await checks(b.me); assert.deepEqual(c.map(x => x.status), [3, 3, 4, 3]);
  // 手里还是旧网址，又存了一次：违规的那张不会回来；提示图自己不算新图
  ok(await put({ photos: [p2, p1, config.notice] })); assert.deepEqual((await get()).photos, [p2, config.notice, config.notice]); ok(await put({ avatar_big: a, avatar_small: s })); assert.equal((await b.get(b.me)).avatar_small, config.notice); assert.equal((await checks(b.me)).length, 4);
  // 已经换掉了的，只记一下；没检测成的、认不出的不动
  const q = img(); ok(await put({ photos: [q] })); ok(await put({ photos: [] })); await push(q, 'risky'); assert.deepEqual((await get()).photos, []); const z = img(); ok(await put({ photos: [z] })); await push(z, 'risky', 87014); await push('https://x/没有的.jpg', 'risky'); assert.deepEqual((await get()).photos, [z]); await push(z, 'pass'); assert.deepEqual((await checks(b.me)).slice(-2).map(x => x.status), [3, 2]);
  const r = await app.inject({ method: 'POST', url: '/api/wx/push', payload: { action: 'CheckContainerPath' } }); assert.equal(r.body, 'success');
});
test('送检没送成，照常保存', async () => { const b = await newBook(), u = 'https://x/no-check-1.jpg'; await pool.query("DELETE FROM cb_image_check WHERE image_name = 'no-check-1.jpg'"); ok(await b.u.post('person/update', { person_id: b.me, photos: [u] })); assert.deepEqual((await checks(b.me)).map(x => [x.trace_id, x.status]), [[null, 1]]); });
test('4.1、5.1：建谱、加人时带的头像也登记；建另一家传原来的，不重复登记', async () => {
  const b = await newBook(), [a, s] = [img(), img()], k = await b.must(4, b.me, '张宏博', { gen: 1, father_id: b.me, avatar_big: a, avatar_small: s }); assert.deepEqual((await checks(k)).map(x => x.target_field), ['avatar_big']);
  const w = [img(), img()], wife = await b.must(2, b.me, '许静', { gender: 2, kind: 2, spouse_id: b.me, avatar_big: w[0], avatar_small: w[1] }); assert.equal((await checks(wife)).length, 1);
  const r = await b.u.post('book/create', { surname: '许', native_place: PLACE, persons: [{ is_me: 0, name: '许静', gender: 2, kind: 3, birth_rank: 1, avatar_big: w[0], avatar_small: w[1] }, { is_me: 1, name: '张志远', gender: 1, kind: 4, birth_rank: 1 }] }); ok(r);
  const t = (await b.u.get('book/tree', { book_id: r.data.book_id })).data; assert.equal(t.persons[0].avatar_small, w[1]); assert.equal((await checks(t.persons[0].person_id)).length, 0);
});
test('4.3：改族谱信息', async () => {
  const b = await newBook(), put = (o: object) => b.u.post('book/update', { book_id: b.book_id, ...o }), moves = [{ when: '明洪武二年', route: '山西洪洞 → 山东临朐', branch: '始祖' }, { route: '张家庄 → 青岛' }];
  ok(await put({ surname: '章', hall_name: '清河堂', gen_words: '德永建志□', gen_words_start: -3, moves, native_place: { ...PLACE, county_code: '370702', county_name: '潍城区' } }));
  const k = (await b.tree()).book; assert.deepEqual([k.surname, k.hall_name, k.gen_words, k.gen_words_start, k.moves, k.native_place.county_name], ['章', '清河堂', '德永建志□', -3, moves, '潍城区']); assert.equal((await b.get(b.me)).name, '张志远', '每个人的姓名不动');
  const l = (await b.u.get('book/logs', { book_id: b.book_id })).data.logs[0]; assert.deepEqual([l.action, l.person_id, l.detail.items], [8, null, [{ field: 'surname', from: '张', to: '章' }, { field: 'hall_name', from: null, to: '清河堂' }, { field: 'gen_words', from: null, to: '德永建志□' }, { field: 'native_place', from: '山东省/潍坊市/临朐县', to: '山东省/潍坊市/潍城区' }, { field: 'moves' }]]);
  ok(await put({ hall_name: null, gen_words: null, gen_words_start: null, moves: [] })); const e = (await b.tree()).book; assert.deepEqual([e.hall_name, e.gen_words, e.moves, e.surname], [null, null, [], '章']);
  for (const o of [{ surname: null }, { native_place: null }, { gen_words: '德永' }, { moves: [{ when: '1950 年' }] }, {}]) assert.equal((await put(o)).code, 1004, JSON.stringify(o)); assert.equal((await put({ hall_name: '违规堂' })).code, 1006); assert.equal((await put({ moves: [{ route: '违规' }] })).data.field, 'moves'); assert.equal((await (await newUser()).post('book/update', { book_id: b.book_id, hall_name: '改' })).code, 1002);
});
test('4.6：设、取消管理员', async () => {
  const b = await newBook(), dad = await b.must(1, b.me, '张建军', { gen: -1 }), set = (person_id: number, is_admin: number, c = b.u) => c.post('book/admin', { person_id, is_admin });
  assert.equal((await set(dad, 1)).msg, '「张建军」还没认领，不能设为管理员'); assert.equal((await set(b.me, 0)).msg, '至少要留一位管理员'); const d = await join('张建军', dad); assert.equal((await set(dad, 1, d)).code, 1002, '普通家人设不了');
  ok(await set(dad, 1)); ok(await set(dad, 1)); assert.equal((await b.get(dad)).is_admin, 1); ok(await set(b.me, 0, d)); assert.equal((await set(dad, 0)).code, 1002, '他已经不是了'); assert.equal((await set(dad, 0, d)).code, 1012);
  const l = (await b.u.get('book/logs', { book_id: b.book_id })).data.logs.filter((x: any) => x.action === 7); assert.deepEqual(l.map((x: any) => [x.person_name_operator, x.person_name, x.detail.items[0].to]), [['张建军', '张志远', '0'], ['张志远', '张建军', '1']], '重复点的不记两遍');
  // 两个管理员同时取消自己：留下一位
  ok(await set(b.me, 1, d)); const r = await Promise.all([set(b.me, 0), set(dad, 0, d)]); assert.deepEqual(r.map(x => x.code).sort(), [0, 1012]);
});
test('9.2：没注册也能提', async () => {
  const u = await newUser(), shots = [img(), img()]; ok(await as('nobody').post('feedback/add', { type: 5, content: '进不去' })); ok(await u.post('feedback/add', { type: 7, content: '照片不对', phone: '13900001111', images: shots }));
  const [a, b] = (await pool.query<any[]>('SELECT * FROM cb_feedback ORDER BY id DESC LIMIT 2'))[0]; assert.deepEqual([a.type, a.phone, a.content, a.images, a.status, a.user_id !== null], [7, '13900001111', '照片不对', shots, 1, true]); assert.deepEqual([b.user_id, b.phone, b.images], [null, null, null]);
  for (const o of [{ type: 10, content: '一' }, { type: 1 }, { type: 1, content: '' }, { type: 1, content: '一'.repeat(1001) }, { type: 1, content: '一', images: [img(), img(), img(), img()] }]) assert.equal((await u.post('feedback/add', o)).code, 1004);
});
test('9.4：家庭数、人数', async () => {
  const get = async (city_codes?: string) => (await as('nobody').get('stat/home', city_codes ? { city_codes } : {})).data.stats, at = { province_code: '640000', province_name: '宁夏回族自治区', city_code: '640500', city_name: '中卫市', county_code: '640502', county_name: '沙坡头区' }, [all, none] = await get('640500'); assert.deepEqual([all.city_code, none], [null, { city_code: '640500', family_count: none.family_count, person_count: none.person_count }]);
  const u = await newUser(), r = await u.post('book/create', { surname: '沙', native_place: at, persons: [{ is_me: 1, name: '沙一', gender: 1, kind: 1, birth_rank: 1 }] }), book_id = r.data.book_id, me = (await u.get('book/tree', { book_id })).data.person_id_me, add = (t: number, n: string, o: object) => u.post('person/add', { book_id, add_type: t, person_id_target: me, name: n, gender: 1, kind: 1, gen: 0, birth_rank: 1, ...o });
  const a = await get('640500,370700'); assert.deepEqual([a[1].family_count - none.family_count, a[1].person_count - none.person_count], [1, 1], '一对夫妻都没有的算一个家庭'); assert.equal(a[2].city_code, '370700');
  const w = await add(2, '马二', { gender: 2, kind: 2, spouse_id: me }); ok(w); ok(await add(4, '沙三', { gen: 1, father_id: me })); const c = (await get('640500'))[1]; assert.deepEqual([c.family_count - none.family_count, c.person_count - none.person_count], [1, 3]);
  await pool.query('UPDATE cb_book SET status = 2 WHERE book_id = ?', [book_id]); assert.deepEqual((await get('640500'))[1], none, '下架的不算'); assert.equal((await as('nobody').get('stat/home', { city_codes: '1,2,3' })).code, 1004);
});
