// 启动页：每次打开先看 3.5 秒，点一下马上进去。查他是谁、取树，都在这几秒里做
import type { Host } from '../host';
import { Env, N, v } from '../platform';
import { counter } from './count';

/** 启动页的口号，每条一长一短两句。邀请卡片、点卡片进来的那一页，也从这里取 */
export const SLOS = [['再远的亲戚，也在一本谱里', '多年没走动，也还是一家人'], ['一家人，一本谱', '全家一起修的电子族谱'], ['我从哪里来，翻开就知道', '一家几代人，一张图看清'],
  ['把家里人，都写进一本谱', '手机上修族谱，全家一起填'], ['修一本谱，留给孩子', '全家一起填，还能印成书'], ['老谱在纸上，新谱在手上', '传了几代的族谱，搬进手机里'], ['时代在变，根不变', '手机里的族谱，子孙随时能翻'], ['老传统，有了新写法', '从前用毛笔修谱，现在用手机'],
  ['爷爷用笔写，孙子用手机看', '一本谱，接着往下传'], ['孩子打开手机，就认得祖辈', '太爷爷是谁、从哪来，都写着'], ['纸会旧，族谱不会旧', '存进手机，一代一代传下去']];

let now = 0; // 这次打开用的是哪一条
export const slogan = () => SLOS[now];
/** 印章和口号，启动页、点卡片进来的那一页用同一份，大小、位置都一样：启动页淡出去，它们停在原处不动 */
const W = 136, brand = (...t: string[]): N[] => [{ k: 'i', c: 'slogo', src: 'logo.png', s: `width:${W}px;height:${Math.round(W * 222 / 240)}px` }, ...t.map((s, i) => v('sl' + (i + 1), s))], brandTop = (e: Env) => Math.max(160, Math.round(e.h * .25)) - 63;
/** 放进能滚的那一块里，from：那一块从屏幕多高的地方开始 */
export const brandIn = (e: Env, from: number): N => v('jbrand', brand(slogan()[0]), { s: `margin-top:${Math.max(0, brandTop(e) - from)}px`, y: 'brand' });

export function splashPage(H: Host) {
  const { P } = H, e = P.env, i = (+P.load('slo') || 0) % SLOS.length; now = i; P.save('slo', String(i + 1)); // 每次打开换下一条，轮完一圈才重复
  const city: [string, string] | null = (() => { try { return JSON.parse(P.load('city') || 'null'); } catch { return null; } })(), C = counter(H); P.later(() => C.run(city ? city[0] : ''), 0); // 城市：上次看的那本族谱的籍贯市，手机上记着，一打开就查
  const col = (t: string, ic: string, n: number, m: number): N => v('jcol' + (ic ? '' : ' jc0'), [v('jtop', [!!ic && v('ic ' + ic), v('', t)]), v('jbig', [C.roll(n, 32, 'f'), v('jem', '个家庭')]), v('jlow', [C.roll(m, 21, 'p'), v('', '人加入')])], { y: t });
  const y = brandTop(e);
  /** out：正在淡出；lost：没连上；slow：时间到了，还没取回来 */
  return (out: boolean, lost: boolean, slow: boolean) => v('splash' + (out ? ' out' : ''), [
    { k: 'i', c: 'bgi', src: 'splash.jpg', s: `width:${e.w}px;height:${e.h}px` },
    v('sbox', brand(...SLOS[i]), { s: `top:${y}px` }),
    (lost || slow) && v('swait', [v('swt' + (lost ? ' red' : ''), lost ? '网络不好，点一下重试' : '正在打开…')], { s: `top:${y + 244}px` }), // 紧跟在口号下面，一眼看得到
    !!C.all() && v('joined', [v('jmist'), col('全国', '', C.all().family_count, C.all().person_count), !!city && !!C.city() && C.city().family_count > 0 && col(city[1], 'i-pin', C.city().family_count, C.city().person_count)], { y: 'joined' }),
  ], { a: 'splash', s: `width:${e.w}px;height:${e.h}px` });
}
