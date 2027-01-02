// 填一个新的人：点 ＋、从详情卡加家人，还有建谱时的第一个人（填自己），都是这一张表单
import { ApiError, Code, NewPerson } from '../api';
import type { Host } from '../host';
import { v } from '../platform';
import { Book, isSomeone, Person, Place, Rel, REL_NAME, surOf } from '../rules/book';
import { Around, cleanPhone, namesake, nameBad, orderBad, phoneBad, yearBad } from '../rules/check';
import { callOf } from '../rules/kin';
import { dateOf, Day, daySave, dayText, noDay } from '../rules/lunar';
import { besideSay, rankName } from '../rules/order';
import { placeText } from '../area';
import type { Dir, Plus } from '../tree/layout';
import { facePick } from './photo';
import { Box, btn, chips, dots, field, input, link, note, pick, ta } from '../ui';

const SIBS = ['bro', 'sis'], UPS = ['father', 'mother'], KIDS = ['son', 'dau'];
const mateWord = (p: Person) => p.gender === 1 ? '妻子' : '丈夫';
/** 这一边能加谁，写在 ＋ 旁边 */
export function addWhat(b: Book, p: Person, dir: Dir | 'mate' | 'sib'): string {
  if (dir === 'up') return '父母'; if (dir === 'down') return '子女'; if (p.kind === 2 || dir === 'mate') return mateWord(p); return '兄弟姐妹' + (b.noMate(p) && dir !== 'sib' ? '或' + mateWord(p) : '');
}
export const todayDay = (): Day => { const t = new Date(); return { y: String(t.getFullYear()), m: String(t.getMonth() + 1), d: String(t.getDate()), l: false }; };
/** 生日、去世日期本身对不对：还没到的日子不行，去世不能比出生早 */
export function dateBad(d: Day, born: Day, k: 'b' | 'e'): string {
  const t = dateOf(d); if (+d.y > new Date().getFullYear() || t && t > new Date()) return '这一天还没到，看看是不是选错了';
  const s = k === 'e' && dateOf(born); return k === 'e' && d.y && born.y && (+d.y < +born.y || s && t && t < s) ? '去世的日期比出生还早，看看是不是选错了' : '';
}

export function addPage(H: Host) {
  const F = { me: false, target: 0, was: null as Person | null, next: 0, from: 0, dir: 'up' as Dir | 'mate' | 'sib', rel: '' as Rel | '' | `mate:${number}`, name: '', pre: '', rank: 0, gender: 0, b: noDay(), e: noDay(), dead: false, tel: '', place: null as Place | null, same: '', twin: 0, fresh: 0, face: null as { big: string; small: string } | null };
  const b = () => H.book, nm = (p: Person) => p.person_id === H.book.me ? '我' : p.name, short = (p: Person) => p.person_id === H.book.me ? '我' : p.name.length > 2 ? p.name.slice(1) : p.name;
  /** 真正加在谁旁边、是什么关系。中间那个 ＋ 也能给右边那位加配偶 */
  const goal = (): [Person, Rel | ''] => { const m = /^mate:(\d+)/.exec(F.rel); return m ? [H.who(+m[1]), 'mate'] : [H.who(F.target, F.was!), F.rel as Rel | '']; };
  const start = (o: Partial<typeof F>) => { Object.assign(F, { me: false, target: 0, was: null, next: 0, from: 0, rel: '', name: '', pre: '', rank: 0, gender: 0, b: noDay(), e: noDay(), dead: false, tel: '', place: null, same: '', twin: 0, fresh: 0, face: null }, o); };
  const opts = (): [Rel, string][] => { const t = goal()[0], o = (r: Rel): [Rel, string] => [r, r === 'mate' ? mateWord(t) : REL_NAME[r]];
    return F.dir === 'up' ? [o('father'), o('mother')] : F.dir === 'down' ? [o('son'), o('dau')] : F.dir === 'mate' || t.kind === 2 ? [o('mate')] : [o('bro'), o('sis'), ...(F.dir !== 'sib' && b().noMate(t) ? [o('mate')] : [])]; };
  const nextMate = () => { const p = F.next ? b().byId[F.next] : null; return p && b().canAdd(p, 'side') && b().noMate(p) ? p : null; };
  /** 姓和字辈自动带出来 */
  const prefix = (): string => { const [t, rel] = goal(); if (!rel || UPS[1] === rel || rel === 'mate' && t.kind !== 2) return ''; const B = b(), k = B.kindOf(rel, t), g = B.genOf(rel, t);
    if (k === 5) { const dad = SIBS.includes(rel) ? t : [t, B.mate(t)].find(p => p && p.gender === 1); return dad && !isSomeone(dad.name) ? surOf(dad.name) : ''; } // 女儿的子女跟爸爸姓，不排字辈
    return B.info.surname + B.zi(g); };
  /** 挨着他的兄弟姐妹：老几不能跟他们重 */
  const row = (): Person[] => { const [t, rel] = goal(); return SIBS.includes(rel) ? b().sibs(t) : KIDS.includes(rel) ? b().kids(t) : []; };
  const asks = () => { if (F.me) return true; const [t, rel] = goal(); return !!rel && rel !== 'mother' && (rel !== 'mate' || t.kind === 2); }; // 嫁进来的、女婿不问老几
  const around = (): Around => { const [t, rel] = goal(), B = b(); return SIBS.includes(rel) ? { ups: B.ups(t), kids: [], mate: false } : KIDS.includes(rel) ? { ups: [t, B.mate(t)].filter((p): p is Person => !!p), kids: [], mate: false } : UPS.includes(rel) ? { ups: [], kids: B.sibs(t), mate: false } : { ups: [], kids: B.kids(t), mate: true }; };
  /** 没填过的，从差不多的年份开始滚 */
  const guess = (k: 'b' | 'e') => { if (F.me) return k === 'b' ? 1985 : 2000; const [t, rel] = goal(), y = b().about(t) + (UPS.includes(rel) ? -26 : KIDS.includes(rel) ? 26 : F.rank && SIBS.includes(rel) ? (F.rank - t.birth_rank) * 3 : 0); return Math.min(new Date().getFullYear(), k === 'b' ? y : (+F.b.y || y) + 75); };

  function form(): Box {
    const day = (k: 'b' | 'e', label: string) => field(k, label, [pick(dayText(F[k]), '点这里选，公历农历都行', 'addDay:' + k, 'i-cal')]), name = v('row', [field('name', '姓名', [input('add.name', F.name, '请输入姓名')], F.pre ? `已带出${F.pre.length > surOf(F.pre).length ? '姓和字辈，补上后面的字' : '姓，补上名字'}就行` : ''), field('face', '头像', [facePick(F.face && F.face.small, 'addFace')])], { y: 'name' });
    if (F.me) return { title: '先填你自己', sub: '建好以后，再把家里人一个个加上', body: [
      name, field('sex', '性别', [chips('addSex', [['1', '男'], ['2', '女']], String(F.gender))]), field('rank', '长幼顺序', [pick(F.rank ? rankName(F.rank) : '', '你在兄弟姐妹里排老几', 'addRank', 'i-dn')], '男女一起排，没有兄弟姐妹的选老大'),
      field('place', '族谱籍贯', [pick(placeText(F.place), '至少选到县', 'addPlace', 'i-dn')], '祖上的老家，全家都用这一个'), day('b', '出生日期（可以不填）'),
    ], btns: [btn('取消', 'close'), btn('添加', 'addSave', true)] };
    const B = b(), t = H.who(F.target, F.was!), q = nextMate(), o = opts(), ks = row(), [g, rel] = goal(), one = o.length === 1 && !q, can = (d: Dir) => B.canAdd(t, d === 'left' || d === 'right' ? 'side' : d), sides = [can('up') && '上面父母', can('down') && '下面子女', can('left') && '左右' + addWhat(B, t, 'left').replace('或', '、')].filter(Boolean);
    const lone = SIBS.includes(rel) && !B.ups(g).length;
    return { title: one ? `添加${nm(t)}的${o[0][1]}` : q ? '添加同辈的家人' : `添加${nm(t)}的${addWhat(B, t, F.dir)}`, sub: F.from || sides.length < 2 ? '' : sides.join(' · '), body: [
      lone && note(`${nm(t)}的父母还没录，会先加一位父亲，名字写成「${B.info.surname}某」，以后再改`, 'lone'),
      rel === 'father' && note('加好父亲，点他左边或右边的 ＋ 就能加母亲', 'dad'),
      !one && field('rel', `是${q ? nm(t) : t === B.self ? '我' : ta(t)}的`, [chips('addRel', o, F.rel)]), !!q && field('mate', `是${nm(q)}的`, [chips('addRel', [[`mate:${q.person_id}`, mateWord(q)]], F.rel)]),
      asks() && field('rank', '长幼顺序', [pick(F.rank ? rankName(F.rank) : '', rel === 'father' ? '他在兄弟姐妹里排老几' : '点这里选', 'addRank', 'i-dn')], '', F.rank ? besideSay(ks, F.rank, short, SIBS.includes(rel) ? g : undefined, B.genderOf(rel as Rel, g)) : ''),
      name, day('b', '出生日期（可以不填）'),
      field('dead', '是否在世', [chips('addDead', [['0', '在世'], ['1', '已故']], F.dead ? '1' : '0')]), F.dead && day('e', '去世日期（可以不填）'),
      !F.dead && field('tel', '手机号（可以不填）', [input('add.tel', F.tel, '11 位手机号', { tel: 1 })], '填了的话，本人用这个手机号注册就能直接认领'),
      v('fine', '请先跟家人说一声；不满 14 岁的，要爸妈同意', { y: 'fine' }),
    ], btns: [F.from ? btn('返回', 'fam:' + F.from) : btn('取消', 'close'), btn('添加', 'addSave', true)] };
  }
  const show = () => H.open({ key: 'add', draw: form });
  const begin = (id: number, dir: typeof F.dir, next = 0, from = 0) => { const t = b().byId[id]; if (!t) return; start({ target: id, was: t, dir, next, from }); const o = opts(); if (o.length === 1 && !nextMate()) F.rel = o[0][0]; F.name = F.pre = prefix(); show(); };

  function bad(): string {
    const n = F.name.trim(); F.name = n; if (F.me) return nameBad(n) || (!F.gender ? '请选一下性别' : !F.rank ? '请选一下你排老几' : !F.place || !F.place.county_code ? '族谱籍贯请至少选到县' : dateBad(F.b, noDay(), 'b'));
    const [t, rel] = goal(), B = b(); if (!rel) return '请先选是谁'; if (asks() && !F.rank) return '请选一下长幼顺序';
    return nameBad(n, F.pre) || (asks() && row().some(k => k.birth_rank === F.rank) ? `${rankName(F.rank)}已经有人了，请重选` : '') || (F.dead ? '' : phoneBad(B, F.tel)) || dateBad(F.b, F.b, 'b') || (F.dead ? dateBad(F.e, F.b, 'e') : '')
      || orderBad(B, row().filter(k => k !== t || SIBS.includes(rel)), asks() ? F.rank : 0, +F.b.y) || yearBad(B, around(), +F.b.y, F.dead, F.dead ? +F.e.y : 0);
  }
  const dated = (): Partial<NewPerson> => { const s = daySave(F.b), d = F.dead && daySave(F.e); return { ...(F.face ? { avatar_big: F.face.big, avatar_small: F.face.small } : {}), ...(s ? { birth_cal: s.cal, birth_date: s.date } : {}), ...(F.dead ? { is_dead: 1 } : {}), ...(d ? { death_cal: d.cal, death_date: d.date } : {}) }; };

  async function makeBook() { // 4.1 建谱 → 4.2 取树，同时再取一次 3.1
    const { book_id } = await H.api.createBook({ surname: surOf(F.name), native_place: F.place!, persons: [{ name: F.name, gender: F.gender as 1 | 2, kind: F.gender === 1 ? 1 : 3, birth_rank: F.rank, is_me: 1, ...dated() }] });
    H.close(); H.api.me().then(m => { H.me = m; }, () => {}); await H.enter(book_id); H.toast('建好了，点四边的 ＋ 加家人', true);
  }
  async function addOne() {
    let [t, rel] = goal(), B = b(), dad = false; const id = t.person_id, sib = SIBS.includes(rel), up = UPS.includes(rel), base = { book_id: B.info.book_id }, tel = cleanPhone(F.tel);
    if (sib && !B.ups(t).length) { // 上面没人：先加一位「张某」，不然兄弟姐妹连不到一起
      try { await H.api.addPerson({ ...base, add_type: 1, person_id_target: id, gen: t.gen - 1, name: B.info.surname + '某', gender: 1, kind: 1, birth_rank: 1 }); dad = true; } catch (e) { if (!(e instanceof ApiError) || e.code !== Code.refused) throw e; } // 别人刚加好了父亲：接着加兄弟姐妹
      H.saved(); B = await H.pull() || B; t = B.byId[id] || t;
      const q = B.sibs(t).find(k => k.birth_rank === F.rank); if (q) { F.rank = 0; H.over(); return H.toast(`${rankName(q.birth_rank)}已经有人了，请重选长幼顺序`); }
    }
    const r = rel as Rel, kids = KIDS.includes(r), two = [t, B.mate(t)], of = (g: number) => (two.find(p => p && p.gender === g) || { person_id: null }).person_id, kind = B.kindOf(r, t), child = r === 'mate' && t.kind === 2 ? B.kids(t)[0] : undefined; // 先录了妈妈的，给她加丈夫，等于给她的孩子加父亲
    const { person_id } = await H.api.addPerson({ ...base, name: F.name, gender: B.genderOf(r, t), kind, gen: B.genOf(r, t), birth_rank: asks() ? F.rank : 1, ...dated(), ...(tel && !F.dead ? { phone: tel } : {}),
      ...(child ? { add_type: 1, person_id_target: child.person_id } : { add_type: up ? 1 : r === 'mate' ? 2 : sib ? 3 : 4, person_id_target: id }), ...(sib ? { father_id: t.father_id, mother_id: t.mother_id } : kids ? { father_id: of(1), mother_id: of(2) } : r === 'mate' && !child ? { spouse_id: id } : {}) });
    H.saved(); const N = await H.fetchTree().catch(() => null), p = N && N.byId[person_id]; if (!N || !p) { H.close(); H.toast(`已添加：${F.name}`, true); await H.pull().catch(() => {}); return; }
    const far = H.added(N, person_id, id), say = dad ? `父亲先写成了「${B.info.surname}某」，点他可以改名字` : `已添加：${p.name}（${callOf(N, p)}）${far ? '，在「全族」里' : ''}`;
    if (F.from) { F.fresh = person_id; fam(F.from); H.toast(say); } else { H.close(); H.toast(say, true); }
  }
  const save = () => {
    const t = bad(); if (t) return H.toast(t); const q = !F.me && F.same !== F.name && namesake(b(), F.name); if (q) { F.twin = q.person_id; return H.open({ key: 'twin', draw: twin }); } // 几个人一起录，最容易把同一个人录两遍
    H.run(F.me ? makeBook : addOne, e => { if (e.code === Code.gone && !F.me) { H.close(); H.toast(`${goal()[0].name}已经被家里人删了，加不上去`); H.pull().catch(() => {}); return true; } if (e.code === Code.risky) { H.toast('名字里有不合适的字，请改一下'); return true; } });
  };
  function twin(): Box | null { const B = b(), p = B.byId[F.twin]; if (!p) return null; const y = B.born(p); return { title: `已经有一位${p.name}`, sub: p === B.self ? '就是你自己' : [callOf(B, p), y ? `${y} 年生` : ''].filter(Boolean).join(' · '), body: [dots('是同一个人，就不用再加了', '只是同名，可以接着加')], btns: [btn('只是同名', 'twinNo'), btn('是同一个人', 'who:' + p.person_id, true)] }; }

  // ---------- 从详情卡加家人：四类，写着已经有谁 ----------
  function rows(p: Person) {
    const B = b(), [u1, u2] = B.ups(p), sp = B.mate(p), line = B.host(p) === p, lone = line && p.kind !== 2; // 嫁进来的、女婿只能加子女
    const par = [u1, u2].filter(Boolean), to = (t: Person, d: string) => `addTo:${t.person_id}:${d}:${p.person_id}`;
    return [{ t: '父母', ps: par, add: !lone || par.length > 1 ? '' : par.length ? B.noMate(u1) ? to(u1, 'mate') : '' : to(p, 'up') }, { t: '兄弟姐妹', ps: line ? B.sibs(p).filter(q => q !== p) : [], add: lone ? to(p, 'sib') : '' },
      { t: mateWord(p), ps: sp ? [sp] : [], add: !sp && line && B.noMate(p) ? to(p, 'mate') : '' }, { t: '子女', ps: B.kids(p), add: B.isKid(p) ? '' : to(p, 'down') }].filter(x => x.add || x.ps.length);
  }
  const famLine = (p: Person) => { const can = rows(p).filter(x => x.add).map(x => x.t); return link(can.length ? '＋ 添加家人' : '家人', can.join('、'), 'fam:' + p.person_id, !!can.length); };
  const fam = (id: number) => H.open({ key: 'fam', draw: () => { const p = b().byId[id]; if (!p) return null; const r = rows(p);
    return { title: `${nm(p)}的家人`, sub: r.some(x => x.add) ? `要给${p === b().self ? '自己' : ta(p)}加哪一类？` : '', body: r.map(x => v('kr', [v('kt', x.t), v('ks', x.ps.map(q => v('kn' + (q.person_id === F.fresh ? ' on' : ''), q.name, { a: 'who:' + q.person_id, y: 'k' + q.person_id }))), !!x.add && v('ka', '＋ 添加')], { y: x.t, ...(x.add ? { a: x.add } : {}) })), btns: [btn('返回', 'who:' + id), btn('完成', 'close', true)] }; } });

  H.acts({
    addSave: save, fam: a => { if (F.from !== +a) F.fresh = 0; fam(+a); }, addTo(a) { const [id, d, from] = a.split(':'), f = F.fresh; begin(+id, d as typeof F.dir, 0, +from); F.fresh = f; },
    addRel(a) { const was = F.pre, typed = F.name.trim(); F.rel = a as typeof F.rel; F.pre = prefix(); if (!typed || typed === was) F.name = F.pre; else if (was && typed.startsWith(was) && F.pre) F.name = F.pre + typed.slice(was.length); if (!asks() || F.rank && row().some(k => k.birth_rank === F.rank)) F.rank = 0; H.over(); },
    addSex(a) { F.gender = +a; H.over(); }, addDead(a) { F.dead = a === '1'; H.over(); }, twinNo() { F.same = F.name; show(); save(); },
    addRank() { H.pickRank({ now: F.rank, ks: F.me ? [] : row(), nm: short, ok: n => { F.rank = n; } }); },
    addDay(a) { const k = a as 'b' | 'e'; H.pickDay({ title: k === 'b' ? '出生日期' : '去世日期', day: F[k], year: guess(k), bad: d => dateBad(d, F.b, k), ok: d => { F[k] = d; } }); },
    addPlace() { H.pickPlace({ title: '族谱籍贯', place: F.place, near: [], must: true, ok: p => { F.place = p; } }); },
    addFace() { const pick = () => H.pickFace((big, small) => { F.face = { big, small }; H.close2(); }); if (F.face) H.viewPhoto(F.face.big, '头像', { swap: pick, drop() { F.face = null; H.over(); } }); else pick(); },
    newMe() { start({ me: true }); show(); },
  });
  H.takes({ 'add.name': s => { F.name = s; }, 'add.tel': s => { F.tel = s; } });
  H.famLine = famLine;
  return { addAt: (q: Plus) => begin(q.id, q.dir, q.next) };
}

