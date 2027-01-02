// 本机的测试数据，人物全是虚构的。张家、许家和 demo 里一样；陈家二百五十人，看人多的时候
import type { Pool } from 'mysql2/promise';
import { insertWithNo, run } from '../src/repositories/db.ts';

/** 验收页上能换的人。phone：点「允许」时微信会给的手机号 */
export const PEOPLE = [
  { openid: 'o-zhiyuan', name: '张志远', phone: '13853672716', say: '管理员，张家是他建的，也在爱人许家那本里' },
  { openid: 'o-jianjun', name: '张建军', phone: '13905364471', say: '普通家人，志远的爸爸' },
  { openid: 'o-xujing', name: '许静', phone: '15065312290', say: '嫁进来的，志远的妻子；许家那本是她建的' },
  { openid: 'o-xiaodong', name: '周晓东', phone: '13705361188', say: '女儿的子女，志远的表弟' },
  { openid: 'o-jianguo', name: '张建国', phone: '13562871034', say: '没注册，家里人录过他的手机号' },
  { openid: 'o-zhiming', name: '张志明', phone: '13800000002', say: '没注册，家里有他，没录手机号' },
  { openid: 'o-liming', name: '李明', phone: '13800000001', say: '没注册，谁家都没录过他' },
  { openid: 'o-chen', name: '陈守业', phone: '13800000008', say: '陈家的管理员，这本有二百五十人' },
];

const LINQU = { province_code: '370000', province_name: '山东省', city_code: '370700', city_name: '潍坊市', county_code: '370724', county_name: '临朐县', town_code: '370724101', town_name: '五井镇', village: '张家庄' };
const QINGDAO = { province_code: '370000', province_name: '山东省', city_code: '370200', city_name: '青岛市', county_code: '370202', county_name: '市南区', town_code: null, town_name: null, village: null };
const PUTIAN = { province_code: '350000', province_name: '福建省', city_code: '350300', city_name: '莆田市', county_code: '350304', county_name: '荔城区', town_code: null, town_name: null, village: null };
const native = (p: object | null, pre = 'native') => p ? Object.fromEntries(Object.entries(p).map(([k, v]) => [`${pre}_${k}`, v])) : {};

interface P { n: string; g: 1 | 2; b?: number; d?: number | true; f?: string; m?: string; of?: string; kind: number; gen: number; rank?: number; who?: string; admin?: 1; tel?: string; bio?: string; native?: object; live?: object; near?: number } // near：几天以后过生日，过世的是忌日
const two = (n: number) => String(n).padStart(2, '0');
/** 几天以后是几月几日，按农历或者公历：让动态里的生日、忌日卡片，哪天打开都有 */
function soon(days: number, moon: boolean): { cal: number; md: string } {
  const t = new Date(Date.now() + 288e5 + days * 864e5); if (!moon) return { cal: 1, md: `${two(t.getUTCMonth() + 1)}-${two(t.getUTCDate())}` };
  const [m, d] = new Intl.DateTimeFormat('en-u-ca-chinese', { month: 'numeric', day: 'numeric', timeZone: 'UTC' }).format(t).split('/'); return { cal: /bis/.test(m) ? 3 : 2, md: `${two(parseInt(m))}-${two(+d)}` };
}

async function book(q: Pool, o: { surname: string; hall: string; words: string; start: number; place: object; by: string }, ps: P[], users: Record<string, number>) {
  const by = { created_by: users[o.by], updated_by: users[o.by] };
  const book_id = await insertWithNo(q, 'cb_book', 'book_id', 'uk_book', { surname: o.surname, hall_name: o.hall, gen_words: o.words, gen_words_start: o.start, ...native(o.place), ...by }), at: Record<string, number> = {};
  for (const [i, p] of ps.entries()) {
    const old = !!p.b && p.b < 1965, u = p.who ? users[p.who] : null, at1 = p.near === undefined ? null : soon(p.near, old); // 老一辈都按农历记
    at[p.n] = await insertWithNo(q, 'cb_book_person', 'person_id', 'uk_person', {
      book_id, name: p.n, gender: p.g, kind: p.kind, gen: p.gen, birth_rank: p.rank ?? 1, father_id: p.f ? at[p.f] : null, mother_id: p.m ? at[p.m] : null, spouse_id: p.of ? at[p.of] : null,
      birth_cal: p.b ? at1 && !p.d ? at1.cal : old ? 2 : 1 : null, birth_date: p.b ? `${p.b}-${at1 && !p.d ? at1.md : `${two(1 + i * 5 % 12)}-${two(1 + i * 11 % 28)}`}` : null, is_dead: p.d ? 1 : 0,
      death_cal: p.d && p.d !== true ? at1 ? at1.cal : 2 : null, death_date: p.d && p.d !== true ? `${p.d}-${at1 ? at1.md : `${two(1 + i * 7 % 12)}-${two(1 + i * 17 % 28)}`}` : null,
      phone: p.tel ?? null, bio: p.bio ?? null, user_id: u, status: u ? 2 : 1, is_admin: p.admin ?? 0, ...native(p.native ?? null), ...native(p.live ?? null, 'live'), ...by });
  }
  return { book_id, at };
}

const ZHANG: P[] = [
  { n: '张德厚', g: 1, b: 1902, d: 1971, kind: 1, gen: -3, bio: '1902 年生，世居张家庄，种地为生，农闲时推车贩布。识字不多，却坚持让三个孩子都进学堂。' },
  { n: '李淑贞', g: 2, b: 1905, d: 1980, kind: 2, gen: -3, of: '张德厚' },
  { n: '张永福', g: 1, b: 1928, d: 1999, kind: 1, gen: -2, f: '张德厚', m: '李淑贞', rank: 1, bio: '1928 年生，年轻时在青岛码头做工，1956 年回乡务农，带大了三个孩子。' },
  { n: '陈桂芳', g: 2, b: 1930, d: 2008, kind: 2, gen: -2, of: '张永福', near: 3 },
  { n: '张永禄', g: 1, b: 1932, d: 2010, kind: 1, gen: -2, f: '张德厚', m: '李淑贞', rank: 2 },
  { n: '刘玉兰', g: 2, b: 1935, kind: 2, gen: -2, of: '张永禄' },
  { n: '张秀英', g: 2, b: 1936, d: 2019, kind: 3, gen: -2, f: '张德厚', m: '李淑贞', rank: 3 },
  { n: '赵国栋', g: 1, b: 1934, d: 2001, kind: 4, gen: -2, of: '张秀英' },
  { n: '张建国', g: 1, b: 1953, kind: 1, gen: -1, f: '张永福', m: '陈桂芳', rank: 1, tel: '13562871034' },
  { n: '孙美华', g: 2, b: 1955, kind: 2, gen: -1, of: '张建国' },
  { n: '张建军', g: 1, b: 1957, kind: 1, gen: -1, f: '张永福', m: '陈桂芳', rank: 2, who: 'o-jianjun', tel: '13905364471' },
  { n: '王秀兰', g: 2, b: 1959, kind: 2, gen: -1, of: '张建军', tel: '13905368820', near: 2 },
  { n: '张建芳', g: 2, b: 1961, kind: 3, gen: -1, f: '张永福', m: '陈桂芳', rank: 3 },
  { n: '周文涛', g: 1, b: 1960, kind: 4, gen: -1, of: '张建芳' },
  { n: '张建华', g: 1, b: 1958, kind: 1, gen: -1, f: '张永禄', m: '刘玉兰', rank: 1 },
  { n: '吴丽', g: 2, b: 1961, kind: 2, gen: -1, of: '张建华' },
  { n: '张志强', g: 1, b: 1978, kind: 1, gen: 0, f: '张建国', m: '孙美华', rank: 1, tel: '13806361928' },
  { n: '林娜', g: 2, b: 1980, kind: 2, gen: 0, of: '张志强' },
  { n: '张志远', g: 1, b: 1985, kind: 1, gen: 0, f: '张建军', m: '王秀兰', rank: 1, who: 'o-zhiyuan', admin: 1, tel: '13853672716', live: QINGDAO },
  { n: '许静', g: 2, b: 1987, kind: 2, gen: 0, of: '张志远', who: 'o-xujing', tel: '15065312290', native: QINGDAO, live: QINGDAO },
  { n: '张志红', g: 2, b: 1989, kind: 3, gen: 0, f: '张建军', m: '王秀兰', rank: 2 },
  { n: '张志明', g: 1, b: 1990, kind: 1, gen: 0, f: '张建华', m: '吴丽', rank: 1 },
  { n: '周晓东', g: 1, b: 1988, kind: 5, gen: 0, f: '周文涛', m: '张建芳', rank: 1, who: 'o-xiaodong', tel: '13705361188' },
  { n: '韩梅', g: 2, b: 1989, kind: 5, gen: 0, of: '周晓东' },
  { n: '周晓雯', g: 2, b: 1992, kind: 5, gen: 0, f: '周文涛', m: '张建芳', rank: 2 },
  { n: '张宏宇', g: 1, b: 2005, kind: 1, gen: 1, f: '张志强', m: '林娜', rank: 1 },
  { n: '张宏博', g: 1, b: 2013, kind: 1, gen: 1, f: '张志远', m: '许静', rank: 1, near: 3 },
  { n: '张宏欣', g: 2, b: 2016, kind: 3, gen: 1, f: '张志远', m: '许静', rank: 2 },
  { n: '周子涵', g: 2, b: 2015, kind: 5, gen: 1, f: '周晓东', m: '韩梅', rank: 1 },
];
const XU: P[] = [
  { n: '许文彬', g: 1, b: 1899, d: 1968, kind: 1, gen: -3 }, { n: '周素琴', g: 2, b: 1903, d: 1979, kind: 2, gen: -3, of: '许文彬' },
  { n: '许世昌', g: 1, b: 1925, d: 1996, kind: 1, gen: -2, f: '许文彬', m: '周素琴', rank: 1 }, { n: '何玉珍', g: 2, b: 1928, d: 2011, kind: 2, gen: -2, of: '许世昌' },
  { n: '许世荣', g: 1, b: 1931, d: 2015, kind: 1, gen: -2, f: '许文彬', m: '周素琴', rank: 2 }, { n: '曹桂英', g: 2, b: 1934, kind: 2, gen: -2, of: '许世荣' },
  { n: '许国平', g: 1, b: 1956, kind: 1, gen: -1, f: '许世昌', m: '何玉珍', rank: 1, tel: '13964270615' }, { n: '郑秀云', g: 2, b: 1958, kind: 2, gen: -1, of: '许国平', tel: '13964270628' },
  { n: '许国安', g: 1, b: 1960, kind: 1, gen: -1, f: '许世昌', m: '何玉珍', rank: 2 }, { n: '沈红', g: 2, b: 1963, kind: 2, gen: -1, of: '许国安' },
  { n: '许国英', g: 2, b: 1964, kind: 3, gen: -1, f: '许世昌', m: '何玉珍', rank: 3 }, { n: '丁卫东', g: 1, b: 1962, kind: 4, gen: -1, of: '许国英' },
  { n: '许国强', g: 1, b: 1966, kind: 1, gen: -1, f: '许世荣', m: '曹桂英', rank: 1 },
  { n: '许静', g: 2, b: 1987, kind: 3, gen: 0, f: '许国平', m: '郑秀云', rank: 1, who: 'o-xujing', admin: 1, tel: '15065312290' }, { n: '张志远', g: 1, b: 1985, kind: 4, gen: 0, of: '许静', who: 'o-zhiyuan', tel: '13853672716', native: LINQU },
  { n: '许磊', g: 1, b: 1991, kind: 1, gen: 0, f: '许国平', m: '郑秀云', rank: 2, tel: '15853291107' }, { n: '方婷', g: 2, b: 1992, kind: 2, gen: 0, of: '许磊' },
  { n: '许晨曦', g: 1, b: 2019, kind: 1, gen: 1, f: '许磊', m: '方婷', rank: 1 },
];
/** 二百五十人的陈家：一代代往下生，每次算出来都一样 */
function chen(): P[] {
  const words = '启文守业承家德望远', given = '明华国栋志强建军海涛俊杰伟平春生斌宁辉鹏飞龙林峰宇航凯旋毅诚信义礼智勇浩然泽润康乐安祥昌盛荣光正直刚民富贵金银水木火土山川江河湖', wife = '林黄郑吴刘许蔡杨', girl = '秀英玉兰桂香美云淑珍丽红月娥', used = new Set<string>();
  let seed = 7; const rnd = (n: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
  const pick = (t: string) => t[rnd(t.length)], name = (f: () => string) => { for (let i = 0; ; i++) { const n = f(); if (!used.has(n)) { used.add(n); return n; } if (i > 2000) throw new Error('名字不够用了'); } };
  const a: P[] = [{ n: '陈启山', g: 1, b: 1880, d: 1951, kind: 1, gen: 0 }], dead = (b: number) => b < 1940 ? b + 60 + rnd(25) : undefined;
  for (let i = 0; i < a.length && a.length < 250; i++) {
    const p = a[i]; if (p.kind !== 1 && p.kind !== 3 || p.gen > 7 || p.b! > 2000) continue;
    const w: P = p.g === 1 ? { n: name(() => pick(wife) + pick(girl) + pick(girl)), g: 2, b: p.b! + rnd(5), kind: 2, gen: p.gen, of: p.n } : { n: name(() => pick(wife) + pick(given) + pick(given)), g: 1, b: p.b! - rnd(4), kind: 4, gen: p.gen, of: p.n };
    w.d = dead(w.b!); a.push(w); if (p.g === 2) continue;
    for (let k = 0, n = 3 + rnd(3); k < n && a.length < 250; k++) { const g = rnd(5) < 3 ? 1 : 2, b = p.b! + 21 + k * 3 + rnd(2), nm = p.gen === 1 && k === 0 && !used.has('陈守业') ? (used.add('陈守业'), '陈守业') : name(() => '陈' + (g === 1 ? words[p.gen + 1] + pick(given) : pick(girl) + pick(girl)));
      a.push({ n: nm, g: nm === '陈守业' ? 1 : g, b, d: nm === '陈守业' ? undefined : dead(b), kind: nm === '陈守业' || g === 1 ? 1 : 3, gen: p.gen + 1, f: p.n, m: w.n, rank: k + 1 }); }
  }
  const me = a.find(p => p.n === '陈守业')!; me.who = 'o-chen'; me.admin = 1; me.tel = '13800000008';
  return a;
}

/** 几个人有头像、照片、墓地，族谱有迁徙记录：图都是程序画的，不是真人 */
const PIC = 'http://127.0.0.1:8787/dev/files/sample_', FACE = { avatar_big: PIC + 'face_big.jpg', avatar_small: PIC + 'face_small.jpg' };
const MORE: Record<string, object> = { 张志远: FACE, 张永福: { photos: JSON.stringify([PIC + 'home.jpg', PIC + 'hill.jpg']) }, 张德厚: { grave: JSON.stringify({ lat: 36.412, lng: 118.386, place: '张家庄村北的坡地', photo: PIC + 'hill.jpg', way: '村北土路走到头，老槐树往东 50 米', facing: '坐北朝南', around: '背靠山坡，前面是小河', built: '1998 年清明' }) } };
const MOVES = [{ when: '清光绪二十八年（1902）', route: '山东临朐县 → 五井镇张家庄', branch: '全族' }, { when: '1956 年', route: '张家庄 → 青岛市南区', branch: '张建军一支' }];

const TABLES = ['cb_user', 'cb_book', 'cb_book_person', 'cb_book_apply', 'cb_book_log', 'cb_feedback', 'cb_image_check'];
export const wipe = async (q: Pool) => { for (const t of TABLES) await run(q, `DELETE FROM ${t}`); };
export async function seed(q: Pool) {
  await wipe(q); const users: Record<string, number> = {};
  for (const [openid, place] of [['o-zhiyuan', LINQU], ['o-jianjun', LINQU], ['o-xujing', QINGDAO], ['o-xiaodong', null], ['o-chen', PUTIAN]] as const) users[openid] = await insertWithNo(q, 'cb_user', 'user_id', 'uk_user', { openid, phone: PEOPLE.find(p => p.openid === openid)!.phone, settings: { seen: ['guide', 'zoom'] }, ...native(place) }); // 引导都看过了，看引导的场景自己清掉
  const z = await book(q, { surname: '张', hall: '清河堂', words: '德永建志宏家传忠孝远', start: -3, place: LINQU, by: 'o-zhiyuan' }, ZHANG, users);
  const x = await book(q, { surname: '许', hall: '高阳堂', words: '文世国泰民安', start: -3, place: QINGDAO, by: 'o-xujing' }, XU, users);
  const c = await book(q, { surname: '陈', hall: '颍川堂', words: '启文守业承家德望远', start: 0, place: PUTIAN, by: 'o-chen' }, chen(), users);
  for (const [n, o] of Object.entries(MORE)) await run(q, `UPDATE cb_book_person SET ${Object.keys(o).map(f => f + ' = ?').join(', ')} WHERE person_id = ?`, [...Object.values(o), z.at[n]]);
  await run(q, 'UPDATE cb_book SET moves = ? WHERE book_id = ?', [JSON.stringify(MOVES), z.book_id]);
  const last = { 'o-zhiyuan': z, 'o-jianjun': z, 'o-xujing': z, 'o-xiaodong': z, 'o-chen': c };
  for (const [k, b] of Object.entries(last)) await run(q, 'UPDATE cb_user SET book_id_last = ? WHERE openid = ?', [b.book_id, k]);
  const log = (b: typeof z, by: string, action: number, who: string | null, hours: number, detail: object | null = null) => insertWithNo(q, 'cb_book_log', 'log_id', 'uk_log', { book_id: b.book_id, person_id_operator: b.at[by], person_name_operator: by, action, person_id: who ? b.at[who] : null, person_name: who, detail }).then(id => run(q, 'UPDATE cb_book_log SET created_at = NOW(3) - INTERVAL ? HOUR WHERE log_id = ?', [hours, id]));
  await log(z, '张志远', 1, null, 120); await log(x, '许静', 1, null, 100); await log(c, '陈守业', 1, null, 90);
  await log(z, '张志远', 2, '张建军', 119); await log(z, '张建军', 5, '张建军', 98); await log(z, '许静', 5, '许静', 74); await log(z, '周晓东', 5, '周晓东', 73);
  await log(z, '张建军', 3, '张永福', 50, { items: [{ field: 'bio', from: null, to: '1928 年生，年轻时在' }] }); await log(z, '许静', 3, '张宏欣', 27, { items: [{ field: 'birth_date' }] }); await log(z, '张建军', 2, '周子涵', 3);
  return { zhang: z, xu: x, chen: c, users };
}
