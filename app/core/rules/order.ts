// 长幼：p.nth 是选过的第几个（1 起，男女一起排），没选过的不存，中间可以空着
import { Book, Person, Rel, SIB } from './book';
import { posName } from './kin';

/** 这几个人现在各排第几。没选过的接着前一位往下数；选过的就在那个数上，被前面的人占到了才往后让 */
export const nthsOf = (ks: { nth?: number }[]) => { let n = 0; return ks.map(k => n = Math.max(n + 1, k.nth || 0)); };
export const nthNo = (b: Book, p: Person) => { const ks = b.sibs(p); return nthsOf(ks)[ks.indexOf(p)] || p.nth || 0; };
export const nthGap = (b: Book, p: Person) => nthNo(b, p) !== b.sibs(p).indexOf(p) + 1; // 他前面还有没录进来的

export interface Want { to: Person; rel: Rel | ''; dir: string; pos: number | null; y: number } // 给谁加、是谁、自己选的老几、出生年份
/** 跟谁排，lo 到 hi = 跟选的「哥哥」「弟弟」对得上的位置，near = 没填年份时先放哪 */
export function among(b: Book, w: Want) {
  const side = w.rel ? SIB[w.rel] : undefined, sibs = side ? b.sibs(w.to) : [], ks = side ? sibs.length ? sibs : [w.to] : w.dir === 'down' ? b.kids(w.to) : [], i = ks.indexOf(w.to);
  return { ks, side, lo: side === 'young' ? i + 1 : 0, hi: side === 'old' ? i : ks.length, near: side === 'young' ? i + 1 : side === 'old' ? i : ks.length };
}
/** 插到第几位：自己选的看老几，没选的看年份 */
export function posAt(b: Book, w: Want): number {
  const { ks, lo, hi, near } = among(b, w), up = ks.findIndex(k => k.b! > w.y), at = up < 0 ? ks.length : up;
  if (w.pos === null) return !w.y ? near : Math.min(hi, Math.max(lo, at));
  const n = nthsOf(ks).filter(x => x < w.pos!).length, a = w.y ? ks.reduce((r, k, i) => k.b && k.b < w.y ? i + 1 : r, 0) : 0, l = Math.max(lo, a), h = w.y ? Math.min(hi, at) : hi;
  return l > h ? Math.min(hi, Math.max(lo, n)) : Math.min(h, Math.max(l, n));
}
/** 显示成老几 */
export function nthShown(b: Book, w: Want): number {
  if (w.pos !== null) return w.pos; const { ks, side } = among(b, w), i = posAt(b, w), ns = nthsOf(ks), a = ns[i - 1] || 0;
  return side === 'old' && ns[i] > a + 1 ? ns[i] - 1 : a + 1;
}
/** 存到人身上的：接着往下数就能数出来的不存 */
export const nthSaved = (b: Book, w: Want) => { const n = nthShown(b, w); return w.pos !== null || n !== (nthsOf(among(b, w).ks)[posAt(b, w) - 1] || 0) + 1 ? n : undefined; };
/** 选的位置有人了：说清楚谁往后让 */
export function pushSay(b: Book, w: Want, nm: (p: Person) => string): string {
  if (w.pos === null) return ''; const { ks } = among(b, w), i = posAt(b, w), was = nthsOf(ks), now = nthsOf([...ks.slice(0, i), { nth: w.pos }, ...ks.slice(i)]); now.splice(i, 1);
  const up = ks.map((k, j) => ({ k, a: now[j], b: was[j] })).filter(x => x.a > x.b), one = up.find(x => x.k.id === b.me) || (up.length === 1 ? up[0] : undefined);
  return one ? `${nm(one.k)}改成${posName(one.a)}` : up.length ? `${nm(up[0].k)}等 ${up.length} 人往后排` : '';
}
/** 标题右边的小字：挨着的两位是谁 */
export const besideSay = (b: Book, w: Want, nm: (p: Person) => string) => { const { ks } = among(b, w), i = posAt(b, w); return [ks[i - 1] && `比${nm(ks[i - 1])}小`, ks[i] && `比${nm(ks[i])}大`].filter(Boolean).join('，'); };
