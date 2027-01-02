// 每个接口该存的存对了没有：照技术文档「接口设计」里的逻辑一条条查
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { app, as, join, newBook, newUser, PLACE, pool } from './help.ts';
after(async () => { await app.close(); await pool.end(); });
const ok = (r: { code: number; msg: string }) => assert.equal(r.code, 0, r.msg);
const row = async (id: number) => (await pool.query<any[]>('SELECT * FROM cb_book_person WHERE person_id = ?', [id]))[0][0];

test('3.1、3.2：没注册、注册、手机号注册过、家里录过手机号', async () => {
  assert.deepEqual((await as('x1').get('user/me')).data, { user: null, books: [] });
  const u = await newUser('13700000001'); assert.deepEqual((await u.get('user/me')).data, { user: { phone: '13700000001', settings: {}, apply_status: null, book_id_last: null }, books: [] });
  assert.equal((await as('x2').post('user/register', { code: 'fake:13700000001' })).code, 1010); assert.equal((await as('x2').post('user/register', { code: '乱写的' })).code, 5000); ok(await u.post('user/register', { code: 'fake:13700000001' }));
  const b = await newBook(), x = await b.must(1, b.me, '张建军', { gen: -1, phone: '13700000002' }); await b.must(2, x, '王秀兰', { gender: 2, kind: 2, gen: -1, spouse_id: x, phone: '13700000002' }); await b.must(4, b.me, '张宏博', { gen: 1, father_id: b.me, phone: '13700000003', is_dead: 1 });
  const dad = await newUser('13700000002'), r = (await dad.get('user/me')).data; assert.equal(r.books.length, 1); assert.deepEqual([r.books[0].person_status, r.books[0].person_count, r.books[0].surname], [1, 4, '张']); assert.deepEqual(Object.keys(r.books[0].native_place), ['province_name', 'city_name', 'county_name'], '还没认领的人，籍贯只给到县');
  assert.equal((await (await newUser('13700000003')).get('user/me')).data.books.length, 0, '过世的不算');
});
test('3.3：只改传了的，传 null 恢复默认', async () => {
  const u = await newUser(); ok(await u.post('user/update', { settings: { view: { bg: 'hill', spouse: 0 }, seen: ['zoom'] } })); ok(await u.post('user/update', { settings: { view: { bg: null, sub: 'kin' } }, avatar: 'https://x/a.png' }));
  const m = (await u.get('user/me')).data.user; assert.deepEqual(m.settings, { view: { spouse: 0, sub: 'kin' }, seen: ['zoom'] });
});
test('4.1、4.2：建谱', async () => {
  const b = await newBook(), t = await b.tree(), me = t.persons[0]; assert.equal(t.book.surname, '张'); assert.equal(t.book.native_place.county_name, '临朐县'); assert.equal(t.book.native_place.town_code, null);
  assert.deepEqual([me.status, me.is_admin, me.phone, me.gen, me.kind, me.native_place], [2, 1, b.u.phone, 0, 1, null]); const m = (await b.u.get('user/me')).data; assert.equal(m.user.book_id_last, b.book_id); assert.equal(m.books[0].person_status, 2);
  // 建爱人家的：先是那一家的人，后是他的爱人「我」
  const r = await b.u.post('book/create', { surname: '许', native_place: PLACE, persons: [{ is_me: 0, name: '许静', gender: 2, kind: 3, birth_rank: 2, phone: '13911112222' }, { is_me: 1, name: '张志远', gender: 1, kind: 4, birth_rank: 1 }] }); ok(r);
  const t2 = (await b.u.get('book/tree', { book_id: r.data.book_id })).data, [w, h] = t2.persons; assert.equal(h.spouse_id, w.person_id); assert.equal(w.spouse_id, null); assert.deepEqual([h.status, h.is_admin, w.status, w.is_admin, w.phone], [2, 1, 1, 0, '13911112222']); assert.equal(t2.person_id_me, h.person_id);
  ok(await b.u.post('book/create', { surname: '王', native_place: PLACE, persons: [{ is_me: 1, name: '王三', gender: 1, kind: 1, birth_rank: 1 }] })); assert.equal((await b.u.post('book/create', { surname: '王', native_place: PLACE, persons: [{ is_me: 1, name: '王四', gender: 1, kind: 1, birth_rank: 1 }] })).code, 1007);
  const q = await newUser(); assert.equal((await q.post('book/create', { surname: '王', native_place: { province_code: '370000', province_name: '山东省' }, persons: [{ is_me: 1, name: '王四', gender: 1, kind: 1, birth_rank: 1 }] })).code, 1004);
  const bad = await q.post('book/create', { surname: '王', native_place: PLACE, persons: [{ is_me: 1, name: '王违规', gender: 1, kind: 1, birth_rank: 1 }] }); assert.deepEqual([bad.code, bad.data.field], [1006, 'persons.0.name']);
});
test('5.1：加父亲、母亲、配偶，连好孩子和夫妻', async () => {
  const b = await newBook(), dad = await b.must(1, b.me, '张某', { gen: -1 }), sis = await b.must(3, b.me, '张志红', { gender: 2, kind: 3, birth_rank: 2, father_id: dad });
  assert.equal((await b.get(b.me)).father_id, dad); const again = await b.add(1, b.me, '张建国', { gen: -1 }); assert.deepEqual([again.code, again.msg], [1012, '「张志远」已经有父亲了']);
  const mom = await b.must(1, sis, '王秀兰', { gender: 2, kind: 2, gen: -1 }); assert.deepEqual([(await b.get(b.me)).mother_id, (await b.get(sis)).mother_id, (await b.get(mom)).spouse_id, (await b.get(dad)).spouse_id], [mom, mom, dad, null], '兄弟姐妹一起连上，夫妻关系存在母亲身上');
  const kid = await b.must(4, b.me, '张宏博', { gen: 1, father_id: b.me }), wife = await b.must(2, b.me, '许静', { gender: 2, kind: 2, spouse_id: b.me }); assert.equal((await b.get(kid)).mother_id, wife); assert.equal((await b.add(2, b.me, '许二', { gender: 2, kind: 2, spouse_id: b.me })).msg, '「张志远」已经有妻子了');
  // 先有母亲、再加父亲：夫妻关系还是存在母亲身上
  const c = await newBook('李雷'), m = await c.must(1, c.me, '王芳', { gender: 2, kind: 2, gen: -1 }), f = await c.must(1, c.me, '李大山', { gen: -1 }); assert.deepEqual([(await c.get(m)).spouse_id, (await c.get(f)).spouse_id, (await c.get(c.me)).father_id], [f, null, f]);
  // 女儿先有孩子、再加女婿：存在女婿身上；外孙的爱人存在后加的那位身上
  const d = await newBook('赵敏', 2), son = await d.must(4, d.me, '周晓东', { kind: 5, gen: 1, mother_id: d.me }), man = await d.must(2, d.me, '周文涛', { kind: 4, spouse_id: d.me }); assert.deepEqual([(await d.get(son)).father_id, (await d.get(man)).spouse_id], [man, d.me]);
  const mei = await d.must(2, son, '韩梅', { gender: 2, kind: 5, gen: 1, spouse_id: son }), g = await d.must(4, son, '周子涵', { kind: 5, gen: 2, father_id: son, mother_id: mei }); assert.deepEqual([(await d.get(mei)).spouse_id, (await d.get(g)).mother_id], [son, mei]);
  const logs = (await b.u.get('book/logs', { book_id: b.book_id })).data.logs; assert.deepEqual(logs.map((l: any) => [l.action, l.person_name_operator, l.person_name]), [...['许静', '张宏博', '王秀兰', '张志红', '张某'].map(n => [2, '张志远', n]), [1, '张志远', null]], '加一个人记一条，没加成的不记'); assert.equal(logs[0].person_id, wife);
  assert.equal((await b.add(4, b.me, '违规', { gen: 1, father_id: b.me })).code, 1006); assert.equal((await b.add(4, b.me, '检测不通', { gen: 1, father_id: b.me })).code, 5000);
});
test('5.3、5.2、4.4：改资料，动态里该写的写、不该写的不写', async () => {
  const b = await newBook(), LIVE = { ...PLACE, city_code: '370200', city_name: '青岛市', county_code: '370202', county_name: '市南区', village: '某某小区 3 号楼' };
  ok(await b.u.post('person/update', { person_id: b.me, name: '张致远', birth_cal: 2, birth_date: '1985-02-30', live_place: LIVE, native_place: { ...PLACE, town_code: '370724101', town_name: '五井镇', village: '张家庄' }, bio: '一二三四五六七八九十一二三四五六', grave: { place: '村北', way: '沿河走' } }));
  ok(await b.u.post('person/update', { person_id: b.me, grave: { way: null, facing: '坐北朝南' }, phone: b.u.phone }));
  const d = (await b.u.get('person/detail', { person_id: b.me })).data; assert.deepEqual(d.grave, { place: '村北', facing: '坐北朝南' }); assert.equal(d.bio.length, 16);
  const logs = (await b.u.get('book/logs', { book_id: b.book_id })).data.logs; assert.equal(logs.length, 2, '只动了墓地的不记'); assert.equal(logs[0].person_name, '张志远', '改姓名的记改之前的');
  assert.deepEqual(logs[0].detail.items, [{ field: 'name', from: '张志远', to: '张致远' }, { field: 'birth_date' }, { field: 'native_place', from: null, to: '山东省/潍坊市/临朐县/五井镇/张家庄' }, { field: 'live_place', from: null, to: '山东省/青岛市' }, { field: 'bio', from: null, to: '一二三四五六七八九十一二三四' }]);
  assert.match(logs[0].created_at, /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/);
  const u = (await pool.query<any[]>('SELECT native_town_name FROM cb_user WHERE phone = ?', [b.u.phone]))[0][0]; assert.equal(u.native_town_name, '五井镇', '他自己的籍贯跟着改');
  ok(await b.u.post('person/update', { person_id: b.me, native_place: null })); assert.equal((await b.get(b.me)).native_place, null); ok(await b.u.post('person/update', { person_id: b.me, grave: null })); assert.equal((await b.u.get('person/detail', { person_id: b.me })).data.grave, null);
  assert.equal((await b.tree()).book.native_place.town_name, null, '改人不动族谱');
});
test('4.4：一次三十条，接着往下翻', async () => {
  const b = await newBook(); for (let i = 0; i < 31; i++) ok(await b.u.post('person/update', { person_id: b.me, bio: `第 ${i} 次` }));
  const a = (await b.u.get('book/logs', { book_id: b.book_id })).data; assert.deepEqual([a.logs.length, a.has_more], [30, true]); const z = (await b.u.get('book/logs', { book_id: b.book_id, before_log_id: a.logs[29].log_id })).data; assert.deepEqual([z.logs.length, z.has_more, z.logs[1].action], [2, false, 1]);
});
test('5.5：能不能删，删了以后', async () => {
  const b = await newBook(), dad = await b.must(1, b.me, '张建军', { gen: -1 }), mom = await b.must(1, b.me, '王秀兰', { gender: 2, kind: 2, gen: -1 }), wife = await b.must(2, b.me, '许静', { gender: 2, kind: 2, spouse_id: b.me }), kid = await b.must(4, b.me, '张宏博', { gen: 1, father_id: b.me, mother_id: wife });
  const del = (person_id: number, c = b.u) => c.post('person/delete', { person_id });
  assert.equal((await del(b.me)).msg, '不能删自己'); assert.equal((await del(wife)).msg, '「许静」下面还有子女，不能删');
  const w = await join('许静', wife); await pool.query('UPDATE cb_book_person SET is_admin = 1 WHERE person_id = ?', [wife]); assert.equal((await del(b.me, w)).code, 1012, '删他会连自己一起删');
  const asker = await newUser(); ok(await asker.post('apply/add', { person_id: dad })); ok(await del(dad)); assert.deepEqual([(await b.get(b.me)).father_id, (await b.get(b.me)).mother_id, await b.get(mom)], [null, null, undefined], '最上面那位连配偶一起删，孩子身上摘下来'); assert.equal((await asker.get('user/me')).data.user.apply_status, 3);
  const r = await row(mom); assert.deepEqual([r.status, r.spouse_id, r.name], [3, null, '王秀兰'], '资料不清'); ok(await del(kid)); ok(await b.add(1, b.me, '张建军', { gen: -1 })); assert.equal((await del(kid)).code, 1003);
  const dad2 = (await b.get(b.me)).father_id; await b.must(3, b.me, '张志红', { gender: 2, kind: 3, birth_rank: 2, father_id: dad2 }); assert.equal((await del(dad2)).code, 1012, '有两个孩子的不能删');
  // 最上面那位的孩子不是本家的，不能删；中间的媳妇有孩子的也不能删
  const d = await newBook('赵敏', 2); await d.must(2, d.me, '周文涛', { kind: 4, spouse_id: d.me }); await d.must(4, d.me, '周晓东', { kind: 5, gen: 1, mother_id: d.me }); const t = await d.tree(); assert.equal((await d.u.post('person/delete', { person_id: t.persons[1].person_id })).code, 0, '加孩子时没传父亲，女婿名下没有孩子，能删');
});
test('6.1、6.3：核对名字、认领', async () => {
  const b = await newBook(), dad = await b.must(1, b.me, '张某', { gen: -1 }), k1 = await b.must(4, b.me, '张宏博', { gen: 1, father_id: b.me }), k2 = await b.must(4, b.me, '张宏博', { gen: 1, gender: 2, kind: 3, father_id: b.me, birth_rank: 2 }), gone = await b.must(4, b.me, '张老三', { gen: 1, father_id: b.me, birth_rank: 3, is_dead: 1 });
  const u = await newUser(), check = (name: string, c = u) => c.get('book/check-name', { book_id: b.book_id, name });
  const r = await check('张宏博'); assert.deepEqual(r.data.persons, [{ person_id: k1, gender: 1, person_name_parent: '张志远', person_name_spouse: null }, { person_id: k2, gender: 2, person_name_parent: '张志远', person_name_spouse: null }]);
  for (const nm of ['张某', '张老三', '没这人']) assert.equal((await check(nm)).code, 1011, nm); assert.equal((await check('张志远')).code, 1009);
  const claim = (person_id: number, name: string, c = u) => c.post('person/claim', { person_id, name });
  assert.deepEqual([(await claim(dad, '张某')).code, (await claim(gone, '张老三')).code, (await claim(k1, '张志远')).code, (await claim(b.me, '张志远')).code], [1011, 1011, 1011, 1009]);
  const other = await newUser(); ok(await other.post('apply/add', { person_id: k1 })); ok(await u.post('apply/add', { person_id: k2 }));
  ok(await claim(k1, '张宏博')); ok(await claim(k1, '张宏博')); assert.equal((await claim(k2, '张宏博')).code, 1012, '一本里只能认一位');
  assert.equal((await other.get('user/me')).data.user.apply_status, 3, '别人在申请这一位的作废'); assert.equal((await b.u.get('apply/list', { book_id: b.book_id })).data.applies.length, 0, '他自己在这一本里别的申请也作废');
  const p = await b.get(k1), me = (await u.get('user/me')).data; assert.deepEqual([p.status, p.phone, me.user.book_id_last, me.user.apply_status], [2, u.phone, b.book_id, null]);
  const n = async (phone: string) => (await pool.query<any[]>('SELECT native_county_name n FROM cb_user WHERE phone = ?', [phone]))[0][0].n; assert.equal(await n(u.phone), '临朐县', '本家的没填籍贯，用族谱的');
  const wife = await b.must(2, b.me, '许静', { gender: 2, kind: 2, spouse_id: b.me }), w = await join('许静', wife); assert.equal(await n(w.phone), null, '嫁进来的没填就空着');
  // 退回
  assert.equal((await b.u.post('person/unclaim', { person_id: b.me })).msg, '不能退回自己'); ok(await b.u.post('person/unclaim', { person_id: k1 })); ok(await b.u.post('person/unclaim', { person_id: k1 })); const q = await b.get(k1); assert.deepEqual([q.status, q.phone], [1, null]); assert.equal((await u.get('book/tree', { book_id: b.book_id })).code, 1002);
});
test('一个人最多三本：认领、申请、同意都要数', async () => {
  const bs = [await newBook('张一一'), await newBook('张二二'), await newBook('张三三'), await newBook('张四四')], ids: number[] = []; for (const b of bs) ids.push(await b.must(4, b.me, '王小明', { gen: 1, father_id: b.me }));
  const u = await newUser(); ok(await u.post('apply/add', { person_id: ids[3] })); for (const i of [0, 1, 2]) ok(await u.post('person/claim', { person_id: ids[i], name: '王小明' }));
  assert.equal((await u.post('person/claim', { person_id: ids[3], name: '王小明' })).code, 1007); assert.equal((await u.post('apply/add', { person_id: ids[3] })).code, 1007); assert.equal((await u.get('user/me')).data.books.length, 3);
  const a = (await bs[3].u.get('apply/list', { book_id: bs[3].book_id })).data.applies[0], r = await bs[3].u.post('apply/handle', { apply_id: a.apply_id, status: 2 }); assert.deepEqual([r.code, r.msg], [1007, '他已经在三本族谱里了']); assert.equal((await bs[3].u.get('apply/list', { book_id: bs[3].book_id })).data.applies.length, 0, '改成没通过，不再弹');
});
test('6.4 ~ 6.7：按名字找、申请、处理', async () => {
  const b = await newBook('孙悟空'), kid = await b.must(4, b.me, '孙小圣', { gen: 1, father_id: b.me }), u = await newUser(), find = async (name: string, person_name_family: string) => (await u.get('book/find', { name, person_name_family })).data.books;
  await b.must(1, b.me, '孙某', { gen: -1 }); const r = await find('孙小圣', '孙悟空'); assert.deepEqual(r, [{ book_id: b.book_id, name: null, surname: '孙', native_place: { province_name: '山东省', city_name: '潍坊市', county_name: '临朐县', town_name: null }, persons: [{ person_id: kid, gender: 1, person_name_parent: '孙悟空', person_name_spouse: null }] }]);
  for (const [x, y] of [['孙小圣', '孙某'], ['孙某', '孙悟空'], ['孙小圣', '猪八戒'], ['孙悟空', '孙小圣']]) assert.equal((await find(x, y)).length, 0, `${x} ${y}`);
  const c = await newBook('唐三藏'), k2 = await c.must(4, c.me, '唐小藏', { gen: 1, father_id: c.me }); ok(await u.post('user/update', { avatar: 'https://x/me.png' })); ok(await u.post('apply/add', { person_id: k2 })); ok(await u.post('apply/add', { person_id: kid })); ok(await u.post('apply/add', { person_id: kid }));
  assert.equal((await c.u.get('apply/list', { book_id: c.book_id })).data.applies.length, 0, '又申请了别家，前一条作废'); const a = (await b.u.get('apply/list', { book_id: b.book_id })).data.applies; assert.equal(a.length, 1); assert.deepEqual([a[0].person_id, a[0].avatar, a[0].phone], [kid, 'https://x/me.png', u.phone]); assert.equal((await u.get('user/me')).data.user.apply_status, 1);
  const say = (status: number, apply_id = a[0].apply_id) => b.u.post('apply/handle', { apply_id, status }); ok(await say(3)); ok(await say(3)); assert.equal((await say(2)).code, 1003); assert.equal((await u.get('user/me')).data.user.apply_status, 3);
  ok(await u.post('apply/add', { person_id: kid })); const a2 = (await b.u.get('apply/list', { book_id: b.book_id })).data.applies[0].apply_id; ok(await say(2, a2)); ok(await say(2, a2)); const me = (await u.get('user/me')).data; assert.deepEqual([me.user.apply_status, me.books[0].person_status, me.user.book_id_last], [null, 2, b.book_id]);
  const log = (await b.u.get('book/logs', { book_id: b.book_id })).data.logs[0]; assert.deepEqual([log.action, log.person_name_operator, log.person_name], [5, '孙悟空', '孙小圣']); assert.equal((await u.post('apply/add', { person_id: kid })).code, 1009);
});
