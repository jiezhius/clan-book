// 族谱图的自动检查：镜头放到哪、放多大，补画都停得下来；三种图里人一个不少、不叠在一起
import assert from 'node:assert/strict';
import { test } from 'node:test';
import gesture from '../core/tree/gesture.cjs';
import { Book, Gender, Person, Place } from '../core/rules/book';
import { VIEW0, ViewSet } from '../core/rules/view';
import type { Platform } from '../core/platform';
import { Mode, TreeView } from '../core/tree/view';

/** 二百五十人：一对夫妻往下生，每家三四个孩子，每次都一样 */
function big(): Book {
  const a: Person[] = [], put = (p: Partial<Person>) => { const q = { person_id: a.length + 1, name: `陈某${a.length}`, birth_cal: 1, birth_date: '1950-00-00', birth_rank: 1, father_id: null, mother_id: null, spouse_id: null, is_dead: 0, death_cal: null, death_date: null, phone: null, avatar_small: null, status: 1, is_admin: 0, native_place: null, live_place: null, ...p } as Person; a.push(q); return q; };
  const line = [put({ gender: 1, kind: 1, gen: 0 })];
  for (let i = 0; i < line.length && a.length < 250; i++) { const p = line[i], man = p.gender === 1, w = put({ gender: (3 - p.gender) as Gender, kind: man ? 2 : 4, gen: p.gen, spouse_id: p.person_id });
    for (let k = 0; man && k < 3 + i % 2 && a.length < 250; k++) line.push(put({ gender: k % 3 === 2 ? 2 : 1, kind: k % 3 === 2 ? 3 : 1, gen: p.gen + 1, father_id: p.person_id, mother_id: w.person_id, birth_rank: k + 1 })); }
  return new Book({ person_id_me: 5, book: { book_id: 1, name: null, surname: '陈', hall_name: null, native_place: {} as Place, gen_words: null, gen_words_start: null }, persons: a });
}
const ctx = new Proxy({} as any, { get: (o, k) => k in o ? o[k] : () => {}, set: (o, k, v) => { o[k] = v; return true; } });
function phone(b: Book, dpr: number, w = 390, h = 844, V: ViewSet = VIEW0) {
  const S: any = {}, q: any[] = [], own = { getState: () => S, selectComponent: () => ({ setStyle() {} }), callMethod: (_: string, m: any) => { q.push(m); }, requestAnimationFrame() {} };
  const P = { env: { w, h, top: 47, nav: 44, bottom: 34, side: 0, dpr, name: '' }, t0: 0, show() {}, send: (l: object[]) => gesture.msg({ l }, null, own), surface: (_: number, _w: number, _h: number, ok: (c: any) => void) => ok(ctx), shown: (_: number, ok: () => void) => ok(), image: (_: string, ok: (i: any) => void) => ok(null), later: (f: () => void, ms: number) => { if (!ms) f(); }, cancel() {} } as unknown as Platform;
  const T = new TreeView(P, b, V, () => 195, () => 92, { who() {}, plus() {}, move() {}, rest() {} }); T.open(() => {}); return { T, S, q };
}
test('二百五十人：拖到哪、缩到多小，补画都停得下来', () => {
  const b = big(); let seed = 1; const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647;
  for (const dpr of [1, 2, 3]) for (const mode of ['all', 'home', 'hang'] as Mode[]) { const { T, S, q } = phone(b, dpr); T.set(mode, b.me); const L = T.L;
    for (let i = 0; i < 300; i++) { const s = S.least + (2 - S.least) * (i % 20 / 20) ** 2, x = i % 4 ? L.x0 + rnd() * (L.x1 - L.x0) : L.x1, y = L.y0 + rnd() * (L.y1 - L.y0); // 四次里有一次拖到最右边，以前就是在那里停不下来
      Object.assign(S, { s, tx: 195 - x * s, ty: 422 - y * s, run: false, busy: true, goal: null, slide: null }); q.length = 0; q.push({ t: 'need', s, tx: S.tx, ty: S.ty, vx: 0, vy: 0 }); let n = 0;
      while (q.length) { const m = q.shift(); if (m.t === 'need') { assert.ok(++n < 5, `清晰度 ${dpr}、${mode}、放大 ${s.toFixed(3)}，一直在补画`); T.on1(m); } } } }
});
test('三种图：人一个不少，卡片不叠在一起；显示设置关掉谁，就少谁', () => {
  const b = big();
  for (const V of [VIEW0, { ...VIEW0, avatar: 0 as const }, { ...VIEW0, spouse: 0 as const }, { ...VIEW0, order: 'mid' as const }]) for (const mode of ['all', 'home', 'hang'] as Mode[]) { const { T } = phone(b, 2, 390, 844, V); T.set(mode, b.me); const L = T.L, want = mode === 'home' ? T.home(b.me) : T.seen, rows: Record<number, number[]> = {};
    if (V.spouse) assert.equal(T.seen.size, 250); else assert.ok(T.seen.size < 250);
    if (mode !== 'hang') assert.equal(Object.keys(L.at).length, want.size, mode); for (const k of L.cards) (rows[k.y] ||= []).push(k.x); for (const y in rows) { rows[y].sort((a, c) => a - c); rows[y].forEach((x, i) => assert.ok(!i || x - rows[y][i - 1] >= L.cw - .5, `${mode} 叠在一起`)); } }
});
