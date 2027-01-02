// 族谱页：标题、堂号一行、我家和全族两个标签，＋ 旁边的提示。树本身在 tree/ 里画
import type { Host } from '../host';
import { Kid0, N, v } from '../platform';
import { Book, clanOf, worldNo } from '../rules/book';
import { callOf } from '../rules/kin';
import { Plus } from '../tree/layout';
import { addWhat } from './add';

export const HEAD = 104; // 标题栏下面那两行多高
/** 第一个标签叫什么：自己家是「我家」，嫁进来的是「丈夫家」，看别人的写称呼 */
export const homeName = (b: Book, id: number) => { const p = b.byId[id], h = b.host(p); return h === b.host(b.self) ? h === b.self ? '我家' : h.gender === 1 ? '丈夫家' : '妻子家' : `${callOf(b, h)}家`; };

export function treePage(H: Host) {
  H.acts({
    zoom() { H.T.toggle(); H.draw(); },
    mode(a) { const T = H.T, b = H.book; if (T.mode === a && (a === 'all' || T.focus === b.me)) return; T.set(a as 'all' | 'home', b.me, false, a === 'all' ? T.focus : b.me); H.draw(); H.soft(); }, // 正看着谁家的，切到全族还停在他那里
    home(a) { H.close(); H.tab = 'tree'; H.T.set('home', +a); H.draw(); },
  });
  const page = (ready: boolean): Kid0[] => {
    const { P, T, book: b } = H, e = P.env, y = e.top + e.nav, all = T.mode === 'all', done = b.people.filter(p => p.status === 2).length, near = T.home(T.focus).size;
    return [
      v('top', [{ k: 'i', c: 'bgi', src: 'bg-dawn.jpg', s: `width:${e.w}px;height:${e.h}px` }], { s: `height:${y + HEAD + 14}px`, y: 'top' }),
      v('nav', [v('seal', b.info.surname[0]), v('nt', clanOf(b.info))], { s: `top:${e.top}px;height:${e.nav}px`, y: 'nav' }),
      v('head', [v('hall', [v('hb', b.info.hall_name || clanOf(b.info).replace(/族谱$/, '')), v('hn', `${worldNo(b.maxGen)}世 · ${b.count} 人 · 已认领 ${done} 人`)]), v('tools', [v('ib', [v(T.whole ? 'ic i-me' : 'ic i-all')], { a: 'zoom' })])], { s: `top:${y}px`, y: 'head' }),
      v('seg', [v('sg' + (all ? '' : ' on'), [v('', homeName(b, T.focus)), v('sn', `${near}人`)], { a: 'mode:home' }), v('sg' + (all ? ' on' : ''), [v('', '全族'), v('sn', `${b.count}人`)], { a: 'mode:all' })], { s: `top:${y + 50}px`, y: 'seg' }),
      !ready && v('wait', '正在打开…', { y: 'wait' }),
    ];
  };
  /** 点哪个 ＋，就在它旁边冒出「添加父母」这样一句 */
  const tip = (t: { q: Plus; x: number; y: number }, sheet: boolean): N => {
    const { q, x, y } = t, b = H.book, e = H.P.env, p = b.byId[q.id], s = p ? '添加' + (q.dir === 'right' && !q.next && b.mate(p) ? (p === b.self ? '我' : p.name) + '的' : '') + addWhat(b, p, q.dir) : '', w = [...s].length * 15 + 26, dot = v('dot', undefined, { s: `left:${x - 9}px;top:${y - 9}px` });
    const l = Math.min(Math.max(8, x - w / 2), e.w - w - 8), under = q.dir === 'down' && y + 60 < e.h * .36 || y - 50 < e.top + e.nav + HEAD; if (!s || sheet && y > e.h * .3) return v('tipw', [dot]); // 会被表单盖住的，只留 ＋
    return v('tipw', [dot, v('tip', s, { s: `left:${l}px;width:${w}px;top:${under ? y + 16 : y - 50}px` }), v('tail', undefined, { s: `left:${x - 5}px;top:${under ? y + 12 : y - 20}px` })]);
  };
  return Object.assign(page, { tip });
}
