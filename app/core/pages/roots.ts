// 姓的来历：一条竖线从上往下，这个姓从谁开始、怎么搬的，最后接上自己家的迁徙记录
import type { Host } from '../host';
import { Kid0, N, v } from '../platform';
import { isSomeone, Person, surOf } from '../rules/book';
import { Root, ROOTS } from '../rules/roots';
import { btn, note } from '../ui';

export function rootsPage(H: Host) {
  let now = '', more = ''; // more：另外查的那个姓
  /** 家里有哪些姓，备好了的才列 */
  const ours = (): [string, string][] => { const b = H.book, me = b.self, a: [string, string][] = [], add = (p: Person | undefined, t: string) => { const s = p && !isSomeone(p.name) ? surOf(p.name) : ''; if (ROOTS[s] && !a.some(x => x[0] === s)) a.push([s, t]); }, mom = (p?: Person) => p && b.ups(p).find(q => q.gender === 2), dad = b.ups(me).find(q => q.gender === 1), mate = b.mate(me);
    if (ROOTS[b.info.surname]) a.push([b.info.surname, b.isMate(me) ? me.gender === 1 ? '妻子' : '丈夫' : surOf(me.name) === b.info.surname ? '我' : '家里']); add(me, '我'); add(mom(me), '妈妈'); add(mate, mate && mate.gender === 2 ? '妻子' : '丈夫'); add(mom(mom(me)), '外婆'); add(mom(dad), '奶奶'); if (more && !a.some(x => x[0] === more)) a.push([more, '别的姓']); return a; };
  const line = (l: Root['line'], c = ''): N => v('xl' + c, l.map((x, i) => v('xli', [v('xt0', x.t), v('xax', [v('xdot'), v('xln')]), v('fl xtx', [!!x.w && v('xw', x.w), v('', x.p)])], { y: 'l' + i })), { y: 'xl' + c });
  const body = (): Kid0[] => { const x = ROOTS[now], b = H.book, my = now === b.info.surname, mv = my ? b.info.moves || [] : [];
    return [v('xt', [...ours().map(([s, t]) => v('xtb' + (s === now ? ' on' : ''), [v('xtn', s), v('', t)], { a: 'root:' + s, y: s })), v('xtb', [v('xtn', '…'), v('', '别的姓')], { a: 'rootAll', y: '…' })]),
      v('card xc', [v('xh', [v('xs', now), v('xh3', x.one)]), line(x.line), my && (mv.length ? line(mv.map(m => ({ t: (m.when || '后来').replace(/ 年$/, ''), w: m.branch || '我家这一支', p: m.route })), ' us') : v('xl us', [v('xli', [v('xt0', '你家'), v('xax', [v('xdot')]), v('fl xtx', [v('xw', '我家这一支'), v('red', '哪一年从哪里搬来的？点这里填 ›')])], { a: 'moves:close' })], { y: 'us' }))], { y: 'main' }),
      v('card', [v('chd', [v('chb'), v('', '堂号：' + x.hall[0])]), v('xp', x.hall[1] + (my && b.info.hall_name === x.hall[0] ? '我们家也是。' : ''))], { y: 'hall' }), v('end', '根据《新唐书·宰相世系表》整理，上古的事多是传说')]; };
  const open = (s: string) => { if (!ROOTS[s]) return; now = s; H.close(); H.sub({ key: 'roots', title: `${s}姓的来历`, draw: body, foot: () => [btn('发送家人', 'card:root:' + now, true)] }); };
  H.acts({
    root: a => open(a || H.book.info.surname),
    rootAll() { H.open({ key: 'rootAll', draw: () => ({ title: '查一个姓', body: [v('xgs', Object.keys(ROOTS).map(s => v('xg', s, { a: 'rootOne:' + s, y: s }))), note('先备好了这几个姓，别的姓正在补。')], btns: [btn('取消', 'close')] }) }); }, rootOne(a) { more = a; open(a); },
  });
}
