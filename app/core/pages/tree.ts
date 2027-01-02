// 族谱页：标题、堂号一行、我家和全族两个标签，＋ 旁边的提示。树本身在 tree/ 里画
import type { Host } from '../host';
import { Kid0, N, v } from '../platform';
import { Book, clanOf, worldNo } from '../rules/book';
import { callOf } from '../rules/kin';
import { Plus } from '../tree/layout';
import { newYear } from '../rules/days';
import { THEMES } from '../tree/theme';
import type { Mode } from '../tree/view';
import { navIn, SOON } from '../ui';
import { addWhat } from './add';

export const HEAD = 104; // 标题栏下面那两行多高
/** 第一个标签叫什么：自己家是「我家」，嫁进来的是「丈夫家」，看别人的写称呼 */
export const homeName = (b: Book, id: number) => { const p = b.byId[id], h = b.host(p); return h === b.host(b.self) ? h === b.self ? '我家' : h.gender === 1 ? '丈夫家' : '妻子家' : `${callOf(b, h)}家`; };

const IB = 30, GP = 6, IB2 = 38, GP2 = 8; // 圆键多大、隔多宽；全屏和横屏时大一号

export function treePage(H: Host) {
  const land = () => H.P.env.w > H.P.env.h;
  // 过年前后（腊月初一到正月十五）堂号右边挂一个灯笼，点了看拜年称呼表。每次打开，第一次看到族谱时带着字，停 3 秒再收进灯笼里；堂号太长放不下字的，只挂灯笼
  let lampOn = true, lampSeen = false; const STAY = 3000, lampFits = (t: string) => 14 + [...t].length * 17 + 126 < H.P.env.w - 124;
  const lamp = (t: string): N | false => newYear(H.today()) && v('lampw', [v('lamp' + (lampOn && lampFits(t) ? ' lit' : ''), [{ k: 'i', c: 'lampi', src: 'lamp.png' }, v('lampt', '拜年怎么叫 ›')])], { a: 'lamp', y: 'lamp' });
  const lampRun = () => { if (lampSeen || land() || H.only || !newYear(H.today())) return; lampSeen = true; H.P.later(() => { if (lampOn) { lampOn = false; H.draw(); } }, STAY); };
  H.acts({
    lamp() { lampOn = false; H.nian(); },
    /** 全屏和定位是同一个键：看着近处，点了进全屏看整张；看着整张，点了放大到我这几代 */
    zoom() { const w = H.T.whole; H.only = true; H.T.toggle(w); H.draw(); },
    onlyOff() { const w = H.T.whole; H.only = false; if (w) H.T.toggle(false); H.draw(); }, // 本来看着整张的，退出来地方小了，重新放成整张；看着近处的，图停在原地
    turn() { H.close(); H.turn(!land()); },
    camera: () => H.toast(SOON, true),
    mode(a) { const T = H.T, b = H.book; if (T.mode === a && (a !== 'home' || T.focus === b.me)) return; T.set(a as Mode, a === 'home' ? b.me : T.focus, true, a === 'all' ? T.focus : b.me); H.draw(); H.soft(); }, // 正看着谁家的，切到全族还停在他那里
    home(a) { const on = H.tab === 'tree'; H.close(); H.tab = 'tree'; H.T.set('home', +a, on); H.draw(); },
  });
  const key = (ic: string, a: string, z: number, w: number, h: number) => v('kb', [v('ib', [v('ic ' + ic, undefined, { s: `width:${Math.round(z * .533)}px;height:${Math.round(z * .533)}px` })], { s: `width:${z}px;height:${z}px` })], { a, y: a, s: `width:${w}px;height:${h}px` }); // 点得到的地方比看到的大一圈
  const page = (ready: boolean): Kid0[] => {
    const { P, T, book: b, V } = H, e = P.env, L = land(), only = H.only, y = e.top + e.nav, m = T.mode, near = T.home(T.focus).size, all = T.seen, done = b.people.filter(p => p.status === 2 && all.has(p.person_id)).length, low = H.low();
    const zoom = T.whole ? 'i-me' : 'i-all', big = only || L, z = big ? IB2 : IB, gp = big ? GP2 : GP, kw = z + 16, kh = z + gp, keys = [only && key(zoom, 'zoom', z, kw, kh), key(L ? 'i-turn back' : 'i-turn', 'turn', z, kw, kh), !only && key('i-print', 'print', z, kw, kh)].filter((q): q is N => !!q);
    const corner = v('keys', keys, { s: `right:${e.side}px;top:${e.h - low - 10 + gp / 2 - kh * keys.length}px;width:${kw}px`, y: 'keys' }); // 离右边 8，离底栏 10
    if (only) return [v('exit', [v('ic i-back'), v('', '退出全屏')], { a: 'onlyOff', s: `left:${e.side + 8}px;top:${e.top + (e.nav - 30) / 2}px`, y: 'exit' }), corner];
    const sg = (k: Mode, t: string, n: number) => v('sg' + (m === k ? ' on' : ''), [v('', t), !!n && !(L && e.w < 740) && v('sn', `${n}人`)], { a: 'mode:' + k, y: k }), segs = [sg('home', homeName(b, T.focus), near), sg('all', '全族', all.size), sg('hang', '吊线图', 0)];
    const hall = b.info.hall_name || clanOf(b.info).replace(/族谱$/, ''), tools = v('tools', [key(zoom, 'zoom', z, kh, 46), key('i-pho', 'camera', z, kh, 46), key('i-set', 'look', z, kh, 46)], { s: L ? `position:absolute;right:${e.side + 100}px;top:${e.top + e.nav / 2 - 23}px` : '', y: 'tools' });
    const title = v('ttl', [v('seal', b.info.surname[0]), v('nt', clanOf(b.info)), v('ic i-chev')], { a: 'books', y: 'ttl' }), bg = (h: number) => v('top', [{ k: 'i', c: 'bgi', src: THEMES[V.bg].pic, s: `width:${e.w}px;height:${e.h}px` }], { s: `height:${h}px`, y: 'top' });
    if (L) return [bg(y + 10), v('nav left', [title], { s: `left:${e.side}px;top:${e.top}px;height:${e.nav}px;width:220px`, y: 'nav' }), v('seg', segs, { s: `left:${e.side + 190}px;right:${e.side + 112 + kh * 3}px;top:${e.top + (e.nav - 34) / 2}px;height:34px`, y: 'seg' }), tools, corner];
    return [
      bg(y + HEAD + 14), v('nav', [title], { s: `top:${e.top}px;height:${e.nav}px${navIn(e.w)}`, y: 'nav' }),
      v('head', [v('hall', [v('hbr', [v('hb', hall), lamp(hall)]), v('hn', `${worldNo(b.maxGen)}世 · ${all.size} 人${V.claim_mark ? ` · 已认领 ${done} 人` : ''}`)]), tools], { s: `top:${y}px`, y: 'head' }),
      v('seg', segs, { s: `top:${y + 50}px`, y: 'seg' }), ready ? corner : v('wait', '正在打开…', { y: 'wait' }),
    ];
  };
  /** 点哪个 ＋，就在它旁边冒出「添加父母」这样一句 */
  const tip = (t: { q: Plus; x: number; y: number }, sheet: boolean): N => {
    const { q, x, y } = t, b = H.book, e = H.P.env, p = b.byId[q.id], s = p ? '添加' + (q.dir === 'right' && !q.next && b.mate(p) ? (p === b.self ? '我' : p.name) + '的' : '') + addWhat(b, p, q.dir) : '', w = [...s].length * 15 + 26, dot = v('dot', undefined, { s: `left:${x - 9}px;top:${y - 9}px` });
    const l = Math.min(Math.max(8, x - w / 2), e.w - w - 8), under = q.dir === 'down' && y + 60 < e.h * .36 || y - 50 < e.top + e.nav + (H.only || land() ? 0 : HEAD); if (!s || sheet && y > e.h * .3) return v('tipw', [dot]); // 会被表单盖住的，只留 ＋
    return v('tipw', [dot, v('tip', s, { s: `left:${l}px;width:${w}px;top:${under ? y + 16 : y - 50}px` }), v('tail', undefined, { s: `left:${x - 5}px;top:${under ? y + 12 : y - 20}px` })]);
  };
  /** 引导要亮出来的几块，在屏幕上的位置 */
  const spots = () => { const e = H.P.env, y = e.top + e.nav, low = H.low(), kh = IB + GP, n = 2; return { tabs: { x: 9, y: y + 45, w: e.w - 18, h: 52 }, tools: { x: e.w - 8 - kh * 3 - 2, y: y + 3, w: kh * 3 + 5, h: 40 }, keys: { x: e.w - IB - 13, y: e.h - low - 10 - kh * n + GP - 5, w: IB + 10, h: kh * n - GP + 10 }, bar: { x: e.w / 3 + 4, y: e.h - low, w: e.w * 2 / 3 - 12, h: 54 } }; };
  return Object.assign(page, { tip, spots, lampRun });
}
