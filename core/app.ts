// 所有页面和弹框：现在该显示什么（show），点了、填了以后怎么办（tap、input……）。不碰任何平台的东西，要用就找 P
import { Book, Person } from './rules/book';
import { callOf, posName } from './rules/kin';
import { among, besideSay, nthShown, nthsOf, pushSay } from './rules/order';
import { Day, dayFix, dayHint, dayOpts, dayText } from './rules/lunar';
import { App, N, Platform, v } from './platform';
import { TreeView } from './tree/view';
import { Plus } from './tree/layout';
import { Form } from './pages/form';

const HEAD = 104; // 标题栏下面那两行（堂号、直系 / 全族）多高
const btn = (t: string, a: string, pri = false) => v('btn' + (pri ? ' pri' : ''), t, { a });
const chips = (a: string, o: [string, string][], on: string) => v('chips', o.map(([k, t]) => v('chip' + (k === on ? ' on' : ''), t, { a: `${a}:${k}`, y: k })));
const field = (y: string, label: string, inner: N[], tip = '', em = ''): N => v('fld', [v('lb', [v('lt', label), !!em && v('le', em)]), ...inner, !!tip && v('small', tip)], { y, id: 'f-' + y });

export function start(P: Platform, b: Book, o: { trial?: boolean } = {}): App {
  let F: Form | null = null, sheet = '', off = false, who = '', two = '', twoOff = false, tip: { q: Plus; x: number; y: number } | null = null, say = '', sayUp = false, sayN = 0, kb = 0, to = '', tipJob: any, ready = false, typed = 0, fresh = '';
  let D: Day & { k: 'b' | 'e' } = { k: 'b', y: '', m: '', d: '', l: false }, PN = 1;
  const nm = (p: Person) => p.id === b.me ? '我' : p.name, nameTail = (p: Person) => p.id === b.me ? '我' : p.name.length > 2 ? p.name.slice(1) : p.name;
  const T = new TreeView(P, b, () => P.env.top + P.env.nav + HEAD, {
    who: p => { who = p.id; fresh = ''; open(p.blank ? 'blank' : 'who'); },
    plus: (q, x, y) => { tip = { q, x, y }; page(); P.cancel(tipJob); tipJob = P.later(() => add(q.id, q.dir, q.next), 550); }, // 先让人看清 ＋ 旁边的提示，再弹表单
    move: () => { P.cancel(tipJob); if (tip && !sheet) { tip = null; over(); } },
    rest: () => page(),
  });

  // ---------- 弹框开、关 ----------
  const open = (s: string) => { off = false; sheet = s; to = ''; over(); };
  const close = () => { if (!sheet) return; off = true; two = ''; tip = null; kb = 0; over(); const s = sheet; P.later(() => { if (off && sheet === s) { sheet = ''; off = false; F = null; over(); } }, 220); };
  const open2 = (s: string) => { two = s; twoOff = false; over(); }, close2 = () => { twoOff = true; over(); P.later(() => { if (twoOff) { two = ''; twoOff = false; over(); } }, 220); };
  const toast = (t: string, up = false) => { say = t; sayUp = up; const n = ++sayN; over(); P.later(() => { if (n === sayN) { say = ''; over(); } }, Math.max(2200, t.length * 160)); };
  const add = (id: string, dir: string, next = '', back = '') => { F = new Form(b, id, dir, next, back); open('add'); };

  // ---------- 页面 ----------
  function page() {
    const e = P.env, y = e.top + e.nav, all = T.mode === 'all', near = b.count && focusCount();
    P.show('page', v('page', [
      v('top', [{ k: 'i', c: 'bgi', src: 'bg-dawn.jpg', s: `width:${e.w}px;height:${e.h}px` }], { s: `height:${y + HEAD + 14}px` }),
      v('nav', [v('seal', b.sur), v('nt', `${b.sur}氏族谱`)], { s: `top:${e.top}px;height:${e.nav}px` }),
      v('head', [v('hall', [v('hb', `${b.sur}氏`), v('hn', `${'一二三四五六七八九十'[b.maxGen - 1] || b.maxGen}世 · ${b.count} 人`)]),
        v('tools', [!!o.trial && v('tbtn', '试验结果', { a: 'stat' }), v('ib', [v(T.whole ? 'ic i-me' : 'ic i-all')], { a: 'zoom' })])], { s: `top:${y}px` }),
      v('seg', [v('sg' + (all ? '' : ' on'), [v('', '直系'), v('sn', `${near}人`)], { a: 'mode:focus' }), v('sg' + (all ? ' on' : ''), [v('', '全族'), v('sn', `${b.count}人`)], { a: 'mode:all' })], { s: `top:${y + 50}px` }),
      !ready && v('wait', '正在打开…'),
    ])); over();
  }
  let fc = [0, 0]; const focusCount = () => { if (fc[0] !== b.people.length) fc = [b.people.length, direct()]; return fc[1]; };
  const direct = () => { const me = b.blood(b.byId[b.me]), up: Person[] = []; for (let q = b.dad(me); q; q = b.dad(q)) up.push(q); let n = 0; const c = (p: Person) => { n += (p.blank ? 0 : 1) + (b.mate(p) ? 1 : 0); }, down = (p: Person) => { c(p); b.kids(p).forEach(down); }; up.forEach(c); down(me); b.sibs(me).forEach(p => { if (p !== me) c(p); }); return n; };

  function over() {
    const e = P.env, S = sheetNode();
    P.show('over', v('over', [
      !!tip && tipNode(),
      !!S && v('mask' + (off ? ' off' : tip ? ' clear' : ''), undefined, { a: 'close', y: 'm1' }), S && { ...S, y: 's-' + sheet },
      !!two && v('mask m2' + (twoOff ? ' off' : ''), undefined, { a: 'close2', y: 'm2' }), !!two && { ...(two === 'pos' ? posNode() : dayNode()), y: 't-' + two },
      !!say && v('toast', say, { y: 'say', s: sayUp ? `top:${e.top + e.nav + HEAD + 12}px` : `bottom:${(kb || e.bottom) + 84}px` }),
    ]));
  }
  const box = (title: string, sub: string, body: (N | false | '')[], bs: N[], o2 = '') => { const e = P.env, up = two ? 0 : kb;
    return v('sheet' + ((o2 ? twoOff : off) ? ' off' : '') + o2, [v('grab'), v('big', title), !!sub && v('sub', sub), { k: 's', c: 'body', y: 'body', s: `max-height:${Math.round(o2 ? e.h : Math.min(e.h * .66, e.h - up - e.top - 24) - 140 - (sub ? 24 : 0) - (up ? 0 : e.bottom))}px`, to, x: body.filter((q): q is N => !!q) }, v('btns', bs)], { a: 'no', s: `bottom:${o2 ? 0 : up}px;padding-bottom:${(up && !o2 ? 0 : e.bottom) + 16}px` }); };

  function tipNode() { // 点哪个 ＋，就在它旁边冒出「添加父母」这样一句
    const { q, x, y } = tip!, e = P.env, f = new Form(b, q.id, q.dir, q.next), p = b.byId[q.id], t = '添加' + (q.dir === 'right' && !q.next && b.mate(p) ? nm(p) + '的' : '') + f.what, w = [...t].length * 15 + 26, side = q.dir === 'left' || q.dir === 'right';
    const l = Math.min(Math.max(8, x - w / 2), e.w - w - 8), under = q.dir === 'down' && y + 60 < e.h * .36 || y - 50 < e.top + e.nav + HEAD; if (sheet && y > e.h * .32) return v('dot', undefined, { s: `left:${x - 9}px;top:${y - 9}px` });
    return v('tipw', [v('dot', undefined, { s: `left:${x - 9}px;top:${y - 9}px` }), v('tip', t, { s: `left:${l}px;width:${w}px;top:${under ? y + 16 : y - 50}px` }), v('tail', undefined, { s: `left:${x - 5}px;top:${under ? y + 12 : y - 20}px` })], { y: 'tip' + (side ? 1 : 0) });
  }
  function sheetNode(): N | null {
    if (sheet === 'add') return addNode(); if (sheet === 'twin') return twinNode(); if (sheet === 'stat') return statNode();
    if (sheet === 'blank') return box('待补', '还不知道名字，先占着位置', [v('note', '补名字这一步，试验版里还没做。')], [btn('知道了', 'close', true)]);
    return sheet === 'who' ? whoNode() : null;
  }
  function whoNode(): N {
    const p = b.byId[who], blood = b.isBlood(p), dad = b.dad(p), mom = dad && b.mate(dad), sp = b.mate(p), h = blood ? p : sp!, par = [dad, mom].filter((x): x is Person => !!x && !x.blank);
    const row = (t: string, ps: Person[], a: string) => v('kr', [v('kt', t), v('ks', ps.map(q => v('kn' + (q.id === fresh ? ' on' : ''), q.name, { a: 'who:' + q.id, y: q.id }))), !!a && v('ka', '＋ 添加', { a })], { y: t });
    const rows = [blood && row('父母', par, par.length < 2 ? `add:${p.id}:up` : ''), blood && row('兄弟姐妹', b.sibs(p).filter(x => x !== p && !x.blank), `add:${p.id}:sib`),
      (sp || b.noMate(p)) && row(p.g === 'm' ? '妻子' : '丈夫', sp ? [sp] : [], sp ? '' : `add:${p.id}:mate`), row('子女', b.kids(h).filter(x => !x.blank), b.canAdd(h, 'down') ? `add:${h.id}:down` : '')];
    const yr = p.d ? `${p.b || '？'}–${p.d === true ? '？' : p.d}` : p.b ? `${p.b} 年生` : '';
    return box(p.name, [callOf(b, p), yr].filter(Boolean).join(' · '), [...rows, h.g === 'f' && b.isBlood(h) && !b.isKid(h) && v('note', '女儿的孩子算亲戚，试验版先不加。')], [btn('在树上看', 'see:' + p.id), btn('完成', 'close', true)]);
  }
  function addNode(): N {
    const f = F!, w = f.want, t = f.t, q = f.nextMate, o = f.opts, n = f.asksPos && f.rel ? nthShown(b, w) : 0, ta = t.id === b.me ? '我' : t.g === 'm' ? '他' : '她';
    const k = { up: 0, down: 1, left: 2, right: 2 }[f.dir], guide = k === undefined || f.back ? '' : [b.canAdd(t, 'up') ? '上面父母' : '', b.canAdd(t, 'down') ? '下面子女' : '', '左右兄弟姐妹' + (b.noMate(t) ? '、配偶' : '')].filter(Boolean).join(' · ');
    const day = (key: 'b' | 'e', label: string) => { const d = f[key], s = dayText(d); return field(key, label, [v('inp day', [v(s ? 'dt' : 'dt no', s || '点这里选，公历农历都行'), v('ic i-cal')], { a: 'day:' + key })]); };
    return box(f.title, guide, [
      !!f.note && v('note', f.note, { y: 'note' }),
      o.length > 1 && field('rel', `是${q ? nm(t) : ta}的`, [chips('rel', o, f.rel)]),
      !!q && field('mate', `是${nm(q)}的`, [chips('rel', [['mate:' + q.id, f.mateName(q)]], f.rel)]),
      n > 0 && field('pos', '长幼顺序', [v('inp day', [v('dt', posName(n)), v('ic i-dn')], { a: 'pos' })], pushSay(b, w, nameTail), besideSay(b, w, nameTail)),
      v('row', [field('name', '姓名', [{ k: 'n', y: 'in', a: 'name', c: 'inp', v: f.name, p: '请输入姓名' }], f.pre ? `已带出${f.pre.length > 1 ? '姓和字辈，补上后面的字' : '姓，补上名字'}就行` : ''),
        field('face', '头像', [v('upf' + (f.face ? ' on' : ''), [f.face ? { k: 'i', c: 'upi', src: f.face } : v('ic i-cam')], { a: 'face' })])], { y: 'who' }),
      day('b', '出生日期（可以不填）'),
      field('dead', '是否在世', [chips('dead', [['0', '在世'], ['1', '已故']], f.dead ? '1' : '0')]),
      f.dead && day('e', '去世日期（可以不填）'),
      !f.dead && field('tel', '手机号（可以不填）', [{ k: 'n', y: 'in', a: 'tel', c: 'inp', v: f.tel, p: '11 位手机号', tel: 1 }], '填了的话，本人用这个手机号登录就能直接认领'),
    ], [f.back ? btn('返回', 'who:' + f.back) : btn('取消', 'close'), btn('添加', 'save', true)]);
  }
  function twinNode(): N { const p = F!.twin() || b.byId[who]; return box(`已经有一位${p.name}`, p.id === b.me ? '就是你自己' : [callOf(b, p), p.b ? p.b + ' 年生' : ''].filter(Boolean).join(' · '), [v('note', '是同一个人，就不用再加了；只是同名，可以接着加。')], [btn('只是同名', 'twinNo'), btn('是同一个人', 'who:' + p.id, true)]); }

  // ---------- 滚轮：日期、老几 ----------
  const list = () => [dayOpts.y(), dayOpts.m(D), dayOpts.d(D)];
  function dayNode(): N { const l = list(), at = [D.y, D.m, D.d].map((x, i) => Math.max(0, l[i].findIndex(q => q[0] === x)));
    return box(D.k === 'b' ? '出生日期' : '去世日期', '', [v('cal', ['公历', '农历'].map((t, i) => v('cl' + (+D.l === i ? ' on' : ''), t, { a: 'cal:' + i }))), { k: 'w', y: 'w', c: 'wh', a: 'day', cols: l.map(q => q.map(z => z[1])), at }, v('hint', dayHint(D) || ' ')], [btn('取消', 'close2'), btn('确定', 'dayOk', true)], ' two'); }
  function posNode(): N { const n = Math.max(15, PN, ...nthsOf(among(b, F!.want).ks).map(x => x + 1)); return box('长幼顺序', '男女一起排，中间可以空着', [{ k: 'w', y: 'w', c: 'wh', a: 'pos', cols: [Array.from({ length: n }, (_, i) => posName(i + 1))], at: [PN - 1] }], [btn('取消', 'close2'), btn('确定', 'posOk', true)], ' two'); }

  // ---------- 试验结果 ----------
  const avg = (a: number[]) => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0;
  function results(): [string, string][] { const s = T.stat, no = '还没拖过'; return [['手机', P.env.name], ['打开到看见树', s.open ? `${(s.open / 1000).toFixed(1)} 秒` : ''], ['拖动、缩放', s.ms ? `每秒 ${Math.round(s.frames / s.ms * 1000)} 帧` : no], ['最慢的一帧', s.ms ? `${s.max} 毫秒，超过 34 毫秒的有 ${Math.round(s.slow / s.frames * 100)}%` : no],
    ['停手后变清楚', s.sharp.length ? `平均 ${avg(s.sharp)} 毫秒，最慢 ${Math.max(...s.sharp)}` : '还没缩放过'], ['画一次', `平均 ${avg(s.draw)} 毫秒，最慢 ${Math.max(0, ...s.draw)}，${s.cards} 人`], ['打字', typed ? `收到 ${typed} 次` : '还没打过']]; }
  function statNode(): N { return box('试验结果', '先拖一拖、缩一缩、加个人，再回来看', results().map(([t, s]) => v('kr', [v('kt', t), v('ks st', s)], { y: t })), [btn('关闭', 'close'), btn('复制', 'copy', true)]); }

  const save = () => {
    const f = F!, bad = f.bad(); if (bad) return toast(bad);
    const same = f.twin(); if (same) { who = same.id; return open('twin'); }
    const [t] = f.goal, id = f.save(), p = b.byId[id], done = () => { const more = T.added(id, t.id); page(); toast(`已添加：${p.name}（${callOf(b, p)}）${more}`, !f.back); };
    fc = [0, 0]; if (f.face) T.face(f.face, done); else done();
    if (f.back) { who = f.back; fresh = id; F = null; tip = null; open('who'); } else close();
  };
  const ACT: Record<string, (a: string) => void> = {
    no: () => {}, close, close2, save,
    zoom: () => { T.toggle(); page(); }, stat: () => open('stat'), copy: () => P.copy(results().map(q => q.join('：')).join('\n'), () => toast('复制好了，发给我就行')),
    mode: a => { if (T.mode === a && (a === 'all' || T.focus === b.me)) return; T.set(a as 'all' | 'focus', a === 'all' ? '' : b.me, false, b.me); page(); },
    who: a => { who = a; fresh = ''; tip = null; open('who'); }, see: a => { close(); T.set('all', '', false, a); page(); },
    add: a => { const [id, dir] = a.split(':'), t = b.byId[id]; add(id, dir, '', who || t.id); },
    rel: a => { F!.setRel(a); over(); }, dead: a => { F!.dead = a === '1'; over(); },
    face: () => P.photo(src => { if (F) { F.face = src; over(); } }, t => toast(t)),
    twinNo: () => { F!.same = F!.name.trim(); open('add'); save(); },
    day: a => { const f = F!, d = f[a as 'b' | 'e']; D = { ...d, k: a as 'b' | 'e' }; if (!d.y && !d.m) D.y = String(f.guess(D.k)); open2('day'); },
    cal: a => { D.l = a === '1'; Object.assign(D, dayFix(D)); over(); }, // 换历法不换算，数字留着：多半是选完才发现该用农历
    dayOk: () => { const f = F!, { k, ...d } = D, bad = f.dayBad(d); if (bad) return toast(bad); f[k] = d; close2(); },
    pos: () => { PN = nthShown(b, F!.want); open2('pos'); }, posOk: () => { F!.setPos(PN); close2(); },
  };
  const A: App = {
    tap(a) { const i = a.indexOf(':'), k = i < 0 ? a : a.slice(0, i); if (off && k !== 'close') return; if (ACT[k]) ACT[k](i < 0 ? '' : a.slice(i + 1)); },
    input(a, s) { typed++; if (F) { if (a === 'name') F.name = s; else if (a === 'tel') F.tel = s; } }, // 只记下来，不重画：打字时画面不动，光标就不会跳
    wheel(a, at) { if (a === 'pos') { PN = at[0] + 1; return; } if (two !== 'day') return; const l = list(), g = (i: number) => (l[i][Math.min(at[i], l[i].length - 1)] || ['', ''])[0]; Object.assign(D, dayFix({ y: g(0), m: g(1), d: g(2), l: D.l })); over(); },
    focus(a) { to = 'f-' + a; }, blur() { to = ''; },
    keyboard(h) { if (h === kb) return; kb = h; if (!h) to = ''; over(); },
    tree: m => T.on1(m), resize() { T.resize(); page(); },
  };
  page(); T.open(() => { ready = true; page(); });
  return Object.assign(A, { T, b }) as App;
}
