// 同时改：两个人一起点，不能丢、也不能重
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { app, join, newBook, newUser, pool } from './help.ts';
after(async () => { await app.close(); await pool.end(); });
const codes = (a: { code: number }[]) => a.map(x => x.code).sort((x, y) => x - y);

test('同时加兄弟姐妹、子女，都加上', async () => {
  const b = await newBook(), dad = await b.must(1, b.me, '张建军', { gen: -1 });
  const r = await Promise.all([...Array(8)].map((_, i) => b.add(i % 2 ? 3 : 4, b.me, `张${i}`, i % 2 ? { father_id: dad, birth_rank: i + 1 } : { gen: 1, father_id: b.me, birth_rank: i + 1 })));
  assert.deepEqual(codes(r), Array(8).fill(0)); assert.equal((await b.tree()).persons.length, 10);
});
test('同时加父亲、母亲、配偶，只存先加的', async () => {
  for (const [type, o, msg] of [[1, { gen: -1 }, '父亲'], [1, { gen: -1, gender: 2, kind: 2 }, '母亲'], [2, { gender: 2, kind: 2, spouse: 1 }, '妻子']] as const) {
    const b = await newBook(), { spouse, ...p } = o as any, r = await Promise.all([...Array(5)].map((_, i) => b.add(type, b.me, `人${i}`, { ...p, ...(spouse ? { spouse_id: b.me } : {}) })));
    assert.deepEqual(codes(r), [0, 1012, 1012, 1012, 1012]); assert.equal(r.find(x => x.code)!.msg, `「张志远」已经有${msg}了`); assert.equal((await b.tree()).persons.length, 2);
  }
});
test('同时加父亲和母亲，两位都在，连成夫妻', async () => {
  for (let i = 0; i < 5; i++) { const b = await newBook(), r = await Promise.all([b.add(1, b.me, '张建军', { gen: -1 }), b.add(1, b.me, '王秀兰', { gen: -1, gender: 2, kind: 2 })]); assert.deepEqual(codes(r), [0, 0]); const t = await b.tree(), me = await b.get(b.me), mom = t.persons.find((p: any) => p.person_id === me.mother_id); assert.ok(me.father_id); assert.equal(mom.spouse_id, me.father_id); }
});
test('同时改一个人的不同项，都存上', async () => {
  const b = await newBook(), kid = await b.must(4, b.me, '张宏博', { gen: 1, father_id: b.me }), w = await join('张宏博', kid);
  const r = await Promise.all([b.u.post('person/update', { person_id: b.me, bio: '爱下棋' }), w.post('person/update', { person_id: b.me, birth_cal: 1, birth_date: '1985-06-01' }), b.u.post('person/update', { person_id: b.me, grave: { place: '村北' } }), w.post('person/update', { person_id: b.me, grave: { way: '沿河走' } })]);
  assert.deepEqual(codes(r), [0, 0, 0, 0]); const d = (await b.u.get('person/detail', { person_id: b.me })).data; assert.equal(d.bio, '爱下棋'); assert.deepEqual(d.grave, { place: '村北', way: '沿河走' }); assert.equal((await b.get(b.me)).birth_date, '1985-06-01');
});
test('几个人同时认领同一位，只有一个成', async () => {
  const b = await newBook(), kid = await b.must(4, b.me, '张宏博', { gen: 1, father_id: b.me }), us = await Promise.all([...Array(5)].map(() => newUser()));
  assert.deepEqual(codes(await Promise.all(us.map(u => u.post('person/claim', { person_id: kid, name: '张宏博' })))), [0, 1009, 1009, 1009, 1009]);
});
test('一个人同时认领四本，最多进三本', async () => {
  const u = await newUser(), bs = []; for (let i = 0; i < 4; i++) { const b = await newBook(); bs.push(await b.must(4, b.me, '王小明', { gen: 1, father_id: b.me })); }
  assert.deepEqual(codes(await Promise.all(bs.map(person_id => u.post('person/claim', { person_id, name: '王小明' })))), [0, 0, 0, 1007]);
});
test('两位家人同时点「是他」，都算成功；一个点是、一个点不是，只算先点的', async () => {
  for (const second of [2, 3]) {
    const b = await newBook(), kid = await b.must(4, b.me, '张宏博', { gen: 1, father_id: b.me }), k2 = await b.must(4, b.me, '张宏宇', { gen: 1, father_id: b.me, birth_rank: 2 }), w = await join('张宏宇', k2), u = await newUser(); await u.post('apply/add', { person_id: kid });
    const id = (await b.u.get('apply/list', { book_id: b.book_id })).data.applies[0].apply_id, r = await Promise.all([b.u.post('apply/handle', { apply_id: id, status: 2 }), w.post('apply/handle', { apply_id: id, status: second })]); assert.deepEqual(codes(r), second === 2 ? [0, 0] : [0, 1003]);
  }
});
test('一边删人、一边给他加孩子，不会留下接不上父母的人', async () => {
  for (let i = 0; i < 8; i++) { const b = await newBook(), son = await b.must(4, b.me, '张宏博', { gen: 1, father_id: b.me }); await Promise.all([b.u.post('person/delete', { person_id: son }), b.add(4, son, '张小小', { gen: 2, father_id: son })]); const t = await b.tree(), ids = new Set(t.persons.map((p: any) => p.person_id)); for (const p of t.persons) for (const k of ['father_id', 'mother_id', 'spouse_id']) assert.ok(!p[k] || ids.has(p[k]), `${p.name} 的 ${k} 接不上`); }
});
test('连点两下注册、建谱、申请', async () => {
  const b = await newBook(), kid = await b.must(4, b.me, '张宏博', { gen: 1, father_id: b.me }), u = await newUser();
  assert.deepEqual(codes(await Promise.all([1, 2, 3].map(() => u.post('apply/add', { person_id: kid })))), [0, 0, 0]); assert.equal((await b.u.get('apply/list', { book_id: b.book_id })).data.applies.length, 1);
});
