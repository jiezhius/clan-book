// 规则的自动检查：称呼、排行、我家有谁、农历、年份、动态怎么写。跑法：npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Book, Gender, Person, Place, Tree } from '../core/rules/book';
import { nameBad, namesake, orderBad, phoneBad, phoneForm, yearBad } from '../core/rules/check';
import { deathText, nearDays, nearFests, newYear } from '../core/rules/days';
import { callOf } from '../core/rules/kin';
import { sayLog } from '../core/rules/log';
import { callTable, nextYear } from '../core/rules/meet';
import { fitWords, putMove, wordsOf } from '../core/pages/hist';
import { dateText, Day, dayFix, dayFrom, dayHint, daySave, lunOf, noDay, solOf } from '../core/rules/lunar';
import { besideSay, rankOf } from '../core/rules/order';
import { cities, counties, homeText, placesNear, placeText, provinces, towns } from '../core/area';
import { diff, tidy, v } from '../core/platform';

const LINQU = { province_code: '370000', province_name: '山东省', city_code: '370700', city_name: '潍坊市', county_code: '370724', county_name: '临朐县', town_code: '370724101', town_name: '五井镇', village: '张家庄' } as Place;
/** 一行一个人：名字、性别、第几代、哪一种、老几、出生年；of 是谁的爱人，f、m 是父母 */
type Row = [string, Gender, number, Person['kind'], number, number, { of?: string; f?: string; m?: string; d?: number; tel?: string }?];
const ROWS: Row[] = [
  ['张德厚', 1, -3, 1, 1, 1902, { d: 1971 }], ['李淑贞', 2, -3, 2, 1, 1905, { of: '张德厚', d: 1980 }],
  ['张永福', 1, -2, 1, 1, 1928, { f: '张德厚', m: '李淑贞', d: 1999 }], ['陈桂芳', 2, -2, 2, 1, 1930, { of: '张永福', d: 2008 }], ['张永禄', 1, -2, 1, 2, 1932, { f: '张德厚', m: '李淑贞', d: 2010 }], ['张秀英', 2, -2, 3, 3, 1936, { f: '张德厚', m: '李淑贞', d: 2019 }], ['赵国栋', 1, -2, 4, 1, 1934, { of: '张秀英', d: 2001 }],
  ['张建国', 1, -1, 1, 1, 1953, { f: '张永福', m: '陈桂芳', tel: '13562871034' }], ['孙美华', 2, -1, 2, 1, 1955, { of: '张建国' }], ['张建军', 1, -1, 1, 2, 1957, { f: '张永福', m: '陈桂芳' }], ['王秀兰', 2, -1, 2, 1, 1959, { of: '张建军' }], ['张建芳', 2, -1, 3, 3, 1961, { f: '张永福', m: '陈桂芳' }], ['周文涛', 1, -1, 4, 1, 1960, { of: '张建芳' }], ['张建华', 1, -1, 1, 1, 1958, { f: '张永禄' }],
  ['张志强', 1, 0, 1, 1, 1978, { f: '张建国', m: '孙美华' }], ['林娜', 2, 0, 2, 1, 1980, { of: '张志强' }], ['张志远', 1, 0, 1, 1, 1985, { f: '张建军', m: '王秀兰' }], ['许静', 2, 0, 2, 1, 1987, { of: '张志远' }], ['张志红', 2, 0, 3, 2, 1989, { f: '张建军', m: '王秀兰' }], ['张志明', 1, 0, 1, 1, 1990, { f: '张建华' }], ['周晓东', 1, 0, 5, 1, 1988, { f: '周文涛', m: '张建芳' }], ['韩梅', 2, 0, 5, 1, 1989, { of: '周晓东' }], ['周晓雯', 2, 0, 5, 2, 1992, { f: '周文涛', m: '张建芳' }],
  ['张宏宇', 1, 1, 1, 1, 2005, { f: '张志强', m: '林娜' }], ['张宏博', 1, 1, 1, 1, 2013, { f: '张志远', m: '许静' }], ['张宏欣', 2, 1, 3, 2, 2016, { f: '张志远', m: '许静' }], ['周子涵', 2, 1, 5, 1, 2015, { f: '周晓东', m: '韩梅' }],
];
const make = (me: string, rows = ROWS, info: Partial<Tree['book']> = {}) => { const id = (n?: string) => n ? rows.findIndex(r => r[0] === n) + 1 : null;
  return new Book({ person_id_me: id(me)!, book: { book_id: 1, name: null, surname: '张', hall_name: null, native_place: LINQU, gen_words: null, gen_words_start: null, ...info }, persons: rows.map(([name, gender, gen, kind, birth_rank, y, o = {}], i) => ({ person_id: i + 1, name, gender, gen, kind, birth_rank, birth_cal: y ? 1 : null, birth_date: y ? `${y}-00-00` : null, father_id: id(o.f), mother_id: id(o.m), spouse_id: id(o.of), is_dead: o.d ? 1 : 0, death_cal: o.d ? 1 : null, death_date: o.d ? `${o.d}-00-00` : null, phone: o.tel || null, avatar_small: null, status: 1, is_admin: 0, native_place: null, live_place: null }) as Person) }); };
const P = (b: Book, n: string) => b.people.find(p => p.name === n)!;
const calls = (me: string, want: Record<string, string>, rows = ROWS) => { const b = make(me, rows); for (const n in want) assert.equal(callOf(b, P(b, n)), want[n], `${me}叫${n}`); };

test('称呼：本家的人', () => calls('张志远', { 张志远: '我', 张德厚: '太爷爷', 李淑贞: '太奶奶', 张永福: '爷爷', 陈桂芳: '奶奶', 张永禄: '叔爷爷', 张秀英: '姑奶奶', 赵国栋: '姑爷爷', 张建国: '伯伯', 孙美华: '伯母', 张建军: '爸爸', 王秀兰: '妈妈', 张建芳: '姑姑', 周文涛: '姑父', 张建华: '堂叔', 张志强: '堂哥', 林娜: '堂嫂', 许静: '妻子', 张志红: '妹妹', 张志明: '堂弟', 周晓东: '表弟', 韩梅: '表弟媳', 周晓雯: '表妹', 张宏宇: '堂侄', 张宏博: '儿子', 张宏欣: '女儿', 周子涵: '表侄女' }));
test('称呼：长辈看晚辈', () => calls('张建军', { 张永福: '爸爸', 张永禄: '叔叔', 张建国: '哥哥', 孙美华: '嫂子', 张建芳: '妹妹', 周文涛: '妹夫', 张志强: '侄子', 林娜: '侄媳', 张志红: '女儿', 许静: '儿媳', 周晓东: '外甥', 张宏宇: '侄孙', 张宏博: '孙子', 周子涵: '外甥孙女' }));
test('称呼：嫁进来的', () => calls('许静', { 张志远: '丈夫', 张建军: '公公', 王秀兰: '婆婆', 张志红: '小姑子', 张宏博: '儿子', 张永福: '丈夫的爷爷', 张建芳: '丈夫的姑姑' }));
test('称呼：女儿的子女', () => calls('周晓东', { 张永福: '外公', 陈桂芳: '外婆', 张建国: '大舅', 张建军: '二舅', 王秀兰: '二舅妈', 张建芳: '妈妈', 周文涛: '爸爸', 张志远: '表哥', 张志红: '表妹', 周晓雯: '妹妹', 周子涵: '女儿', 张德厚: '太外公' }));
test('称呼：好几个哥哥，分大小叫；前面空着的不猜', () => {
  const two: Row[] = [['张父', 1, -1, 1, 1, 0], ['张一', 1, 0, 1, 1, 0, { f: '张父' }], ['张二', 1, 0, 1, 2, 0, { f: '张父' }], ['张三', 1, 0, 1, 3, 0, { f: '张父' }]]; calls('张三', { 张一: '大哥', 张二: '二哥' }, two); calls('张一', { 张二: '二弟', 张三: '三弟' }, two);
  calls('张五', { 张二: '哥哥', 张四: '哥哥' }, [['张父', 1, -1, 1, 1, 0], ['张二', 1, 0, 1, 2, 0, { f: '张父' }], ['张四', 1, 0, 1, 4, 0, { f: '张父' }], ['张五', 1, 0, 1, 5, 0, { f: '张父' }]]);
});
test('排行', () => { const b = make('张志远'); assert.equal(rankOf(b, P(b, '张建军')), '次子'); assert.equal(rankOf(b, P(b, '张建芳')), '长女'); assert.equal(rankOf(b, P(b, '许静')), ''); assert.equal(rankOf(b, P(b, '张德厚')), '老大');
  assert.equal(besideSay(b.sibs(P(b, '张建军')), 4, p => p.name, P(b, '张建军'), 2), '比张建军小，是妹妹'); assert.equal(besideSay(b.kids(P(b, '张建军')), 3, p => p.name), '比张志红小'); });
test('我家有谁', () => { const b = make('张志远'), home = (n: string) => [...b.home(P(b, n).person_id)].map(i => b.byId[i].name).sort().join(), want = ['张志远', '许静', '张宏博', '张宏欣', '张志红', '张建军', '王秀兰', '张永福', '陈桂芳', '张德厚', '李淑贞'].sort().join(); assert.equal(home('张志远'), want); assert.equal(home('许静'), want, '嫁进来的从爱人开始找');
  assert.ok(home('张建军').includes('周子涵'), '女儿的孩子也算'); assert.ok(!home('张志远').includes('张建国'), '伯伯不算'); });
test('第几世、字辈', () => { const b = make('张志远'); assert.equal(b.maxGen, 5); assert.equal(b.world(P(b, '张志远').gen), 4); assert.equal(b.zi(0), '志', '同辈男丁中间的字都一样'); assert.equal(b.zi(-3), '', '只有一个人看不出来');
  const c = make('张志远', ROWS, { gen_words: '德永建□宏', gen_words_start: -3 }); assert.equal(c.zi(-3), '德'); assert.equal(c.zi(0), '', '空着的那一格'); });
test('加谁：算哪一种、第几代', () => { const b = make('张志远'), k = (r: 'bro' | 'mate' | 'son' | 'dau' | 'father' | 'mother', n: string) => b.kindOf(r, P(b, n)); assert.deepEqual([k('bro', '张志远'), k('son', '许静'), k('dau', '张志远'), k('mate', '张志红'), k('son', '张志红'), k('dau', '周晓东'), k('mate', '周晓雯'), k('father', '张德厚'), k('mother', '张德厚'), k('father', '张志明')], [1, 1, 3, 4, 5, 5, 5, 1, 2, 1]);
  assert.ok(!b.canAdd(P(b, '许静'), 'up') && !b.canAdd(P(b, '许静'), 'side') && b.canAdd(P(b, '许静'), 'down')); assert.ok(!b.canAdd(P(b, '张宏博'), 'down'), '未成年的不能加子女'); });
test('年份对不对得上', () => { const b = make('张志远'), dad = [P(b, '张建军'), P(b, '王秀兰')]; assert.match(yearBad(b, { ups: dad, kids: [], mate: false }, 1950, false, 0), /孩子不会是 1950 年生/); assert.equal(yearBad(b, { ups: dad, kids: [], mate: false }, 1990, false, 0), ''); assert.match(yearBad(b, { ups: [P(b, '张永福')], kids: [], mate: false }, 2003, false, 0), /去世了/);
  assert.match(yearBad(b, { ups: [], kids: [P(b, '张宏博')], mate: true }, 2014, false, 0), /父母不会是/); assert.match(orderBad(b, b.sibs(P(b, '张志远')), 3, 1980), /比你大/); assert.equal(orderBad(b, b.sibs(P(b, '张志远')), 3, 1995), ''); assert.equal(orderBad(b, b.sibs(P(b, '张志远')), 3, 0), '', '没填年份的不查'); });
test('姓名、手机号、同名', () => { const b = make('张志远'); assert.equal(nameBad('张志远'), ''); assert.ok(nameBad('张')); assert.ok(nameBad('张@强')); assert.ok(nameBad('张志', '张志')); assert.equal(nameBad('𠮷野·买买提'), ''); assert.ok(phoneBad(b, '1380')); assert.match(phoneBad(b, '135 6287 1034'), /张建国/); assert.equal(phoneBad(b, '13900000000'), ''); assert.equal(namesake(b, '张建国')!.name, '张建国'); assert.equal(namesake(b, '张某'), undefined); });
test('农历', () => { const ymd = (t: Date | null) => t && `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`; assert.equal(ymd(solOf(2027, 1, 1, false)), '2027-2-6'); assert.equal(ymd(solOf(2025, 6, 1, true)), '2025-7-25', '闰六月'); assert.equal(ymd(solOf(1957, 3, 27, false)), '1957-4-26'); assert.equal(lunOf(new Date(2027, 1, 5, 12)), '腊月廿九');
  assert.deepEqual(daySave({ y: '2025', m: '6r', d: '3', l: true }), { cal: 3, date: '2025-06-03' }); assert.equal(daySave(noDay()), null); for (const o of [{ y: '2025', m: '6r', d: '3', l: true }, { y: '1953', m: '', d: '', l: false }, { y: '', m: '5', d: '12', l: true }] as Day[]) { const s = daySave(o)!; assert.deepEqual(dayFrom(s.cal, s.date), o); }
  assert.equal(dateText(2, '1953-05-12'), '1953 年农历五月十二'); assert.equal(dateText(1, '1953-00-00'), '1953 年'); assert.equal(dayFix({ y: '2023', m: '2', d: '31', l: false }).d, '28'); assert.equal(dayFix({ y: '2026', m: '6r', d: '30', l: true }).m, '6', '没有这个闰月就用平常那个月'); assert.match(dayHint({ y: '2027', m: '1', d: '1', l: true }), /2027 年 2 月 6 日/); });
test('动态怎么写', () => { const say = (action: number, items: object[] = [], who = 2) => { const s = sayLog({ log_id: 1, action, person_id_operator: 1, person_name_operator: '甲', person_id: who, person_name: '乙', detail: items.length ? { items } : null, created_at: '' } as never, '张氏族谱'); return s.before + (s.who ? '乙' : '') + s.after + (s.list.length ? '｜' + s.list.join('；') : ''); };
  assert.equal(say(2), '添加了乙'); assert.equal(say(5, [], 1), '认领了自己'); assert.equal(say(3, [{ field: 'live_place', from: '山东省/潍坊市', to: '山东省/青岛市' }]), '改了乙的现住址｜潍坊市 → 青岛市'); assert.equal(say(3, [{ field: 'name', from: '张志红', to: '张志虹' }]), '把张志红改名为张志虹'); assert.equal(say(3, [{ field: 'phone' }]), '改了乙的手机号'); assert.equal(say(3, [{ field: 'is_dead', from: '0', to: '1' }]), '把乙标成了已故');
  assert.equal(say(3, [{ field: 'death_date', from: null, to: '农历1999-01-12' }, { field: 'birth_rank', from: '1', to: '2' }]), '改了乙的资料｜去世日期：没填 → 1999 年农历正月十二；长幼顺序：老大 → 老二'); });
test('地址', () => { assert.equal(provinces().length, 34); const c = cities('370000').find(x => x[1] === '潍坊市')!, x = counties(c[0]).find(x => x[1] === '临朐县')!; assert.ok(towns(c[0], x[0]).some(t => t[1] === '五井镇')); assert.equal(placeText(LINQU), '山东潍坊临朐县五井镇张家庄'); assert.equal(homeText(LINQU), '临朐县五井镇');
  for (const p of provinces()) for (const q of cities(p[0])) assert.match(q[0], /^\d{6}$/, p[1] + q[1]); const b = make('张志远'); assert.equal(placesNear(b, b.self, null).length, 1, '没人填过，就给族谱的籍贯'); });
test('页面只传变了的那几处', () => { const a = tidy(v('p', [v('x', '一', { y: 'a' }), v('x', '二', { y: 'b' })])), c = tidy(v('p', [v('x', '一', { y: 'a' }), v('x', '三', { y: 'b' })])); assert.deepEqual(diff(a, c, 'page', {}), { 'page.x[1].t': '三' }); assert.deepEqual(diff(a, a, 'page', {}), {}); });
test('快到的生日、忌日、节日', () => {
  const b = make('张志远'), now = new Date(2027, 0, 2, 12), set = (n: string, o: Partial<Person>) => Object.assign(P(b, n), o), names = (k: 'birth' | 'death', t = now) => nearDays(b, k, t).map(r => `${r.p.name}${r.left}`).join();
  set('王秀兰', { birth_cal: 2, birth_date: '1959-11-27' }); set('张宏博', { birth_date: '2013-01-05' }); set('张宏欣', { birth_date: '2016-01-06' }); set('张志远', { birth_date: '1985-01-03' }); set('张建国', { birth_date: '1953-01-03' });
  assert.equal(names('birth'), '王秀兰2,张宏博3', '提前 3 天；自己的、不在「我家」的不列'); set('陈桂芳', { death_cal: 2, death_date: '2008-11-26', birth_date: '1930-01-03' });
  assert.equal(names('death'), '陈桂芳1'); assert.equal(deathText(nearDays(b, 'death', now)[0]), '农历冬月廿六（1 月 3 日）'); assert.ok(!names('birth').includes('陈桂芳'), '过世的不提醒生日');
  set('张德厚', { death_cal: 1, death_date: '2027-01-02' }); assert.ok(!names('death').includes('张德厚'), '刚过世的那天不算忌日');
  set('张宏博', { birth_cal: 2, birth_date: '2013-12-30' }); assert.ok(names('birth', new Date(2027, 1, 4, 12)).includes('张宏博1'), '腊月三十，那年只有廿九，按最后一天');
  set('张宏博', { birth_cal: 3, birth_date: '2012-04-10' }); assert.ok(names('birth', new Date(2027, 4, 15, 12)).includes('张宏博0'), '没有这个闰月，按平常那个月');
  const fest = (m: number, d: number) => nearFests(new Date(2027, m - 1, d, 12)).map(r => r.t + r.left).join(); assert.equal(fest(1, 2), ''); assert.equal(fest(1, 20), '春节17'); assert.equal(fest(2, 6), '春节0,元宵节14'); assert.equal(fest(3, 20), '清明节16');
});

/** 拜年表里某个人：我怎么叫｜孩子怎么叫 */
const meet = (bs: Book[], n: string) => { const r = callTable(bs).parts.flatMap(p => p.rows).find(r => r.name === n); return r && r.me + '｜' + r.kids.map(k => (k.who ? k.who + ':' : '') + k.say).join(' '); };
test('拜年表：见了面怎么叫，孩子怎么叫', () => {
  const b = make('张志远'), all = callTable([b]), names = all.parts.flatMap(p => p.rows.map(r => r.name)); assert.equal(all.who, '我和妻子'); assert.ok(all.kids); assert.equal(all.parts[0].name, '张家');
  for (const n of ['张志远', '许静', '张宏博', '张永福', '陈桂芳', '张秀英']) assert.ok(!names.includes(n), n + '：自己一家、过世的人不列'); assert.equal(new Set(names).size, names.length, '一个人只列一次');
  for (const [n, want] of Object.entries({ 张建军: '爸爸｜爷爷', 王秀兰: '妈妈｜奶奶', 张建国: '伯伯｜伯爷爷', 孙美华: '伯母｜伯奶奶', 张建芳: '姑姑｜姑奶奶', 周文涛: '姑父｜姑爷爷', 张志强: '哥哥｜伯伯', 林娜: '嫂子｜伯母', 张志红: '妹妹｜姑姑' })) assert.equal(meet([b], n), want, n);
  assert.equal(meet([b], '张宏宇'), '叫名字｜哥哥', '跟孩子同辈，看谁大'); const c = make('许静'); assert.equal(meet([c], '张建军'), '爸爸｜爷爷', '嫁进来的跟着爱人叫'); assert.equal(callTable([c]).who, '我和丈夫');
  const d = make('周晓东'); assert.equal(meet([d], '张建国'), '大舅｜大舅爷爷', '好几个舅舅，孩子也分大小叫'); });
test('拜年表：什么时候出来、是什么年', () => { const at = (y: number, m: number, d: number) => newYear(new Date(y, m - 1, d, 12)); assert.ok(!at(2027, 1, 7)); assert.ok(at(2027, 1, 8), '腊月初一'); assert.ok(at(2027, 2, 6)); assert.ok(at(2027, 2, 20), '正月十五'); assert.ok(!at(2027, 2, 21));
  assert.equal(nextYear(new Date(2027, 0, 20)), '丁未羊年'); assert.equal(nextYear(new Date(2027, 11, 20)), '戊申猴年'); });
test('字辈：认字，对上是哪一代', () => { const b = make('张志远'); assert.deepEqual(wordsOf('德 永、建？宏'), ['德', '永', '建', '□', '宏']); assert.equal(fitWords(b, wordsOf('德永建志宏'), 9), -3); assert.equal(fitWords(b, wordsOf('建志宏'), 9), -1); assert.equal(fitWords(b, wordsOf('甲乙丙'), 9), 9, '一个都对不上，就不动'); });
test('迁徙记录：按年份排', () => { const m = (when: string, route = when) => ({ when, route, branch: null }), a = [m('1902 年'), m('1956 年')], order = (l: { route: string }[]) => l.map(x => x.route).join(); assert.equal(order(putMove(a, -1, m('1931 年'))), '1902 年,1931 年,1956 年'); assert.equal(order(putMove(a, -1, m('清朝末年'))), '1902 年,1956 年,清朝末年'); assert.equal(order(putMove(a, 0, m('1988 年'))), '1956 年,1988 年'); assert.equal(order(putMove(a, 0, m('', '改了'))), '改了,1956 年', '没写年份的留在原地'); });
test('联系方式像不像手机号', () => { assert.equal(phoneForm('13800000001'), ''); assert.notEqual(phoneForm('1380000'), ''); });
