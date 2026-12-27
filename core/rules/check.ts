// 填得对不对：能保存就返回空，不能就返回告诉用户的话
import { Book, Person, Rel, SIB } from './book';
import { among, nthsOf, posAt, Want } from './order';

export const REL_N: Partial<Record<Rel, string>> = { obro: '哥哥', osis: '姐姐', ybro: '弟弟', ysis: '妹妹' };
export const FLIP: Partial<Record<Rel, Rel>> = { obro: 'ybro', osis: 'ysis', ybro: 'obro', ysis: 'osis' };
const nm = (b: Book, p: Person) => p.id === b.me ? '你' : p.name;

export function phoneBad(b: Book, tel: string): string {
  const t = tel.replace(/[\s-]/g, ''), who = t && b.people.find(p => p.phone === t);
  return !t ? '' : !/^1[3-9]\d{9}$/.test(t) ? '手机号没填对，应该是 11 位' : who ? `这个号码已经是${nm(b, who)}的了` : '';
}
/** 选的大小、老几和年份对不对得上 */
export function orderBad(b: Book, w: Want): string {
  const { to: t, rel, y } = w; if (!y) return ''; const side = rel && SIB[rel];
  if (side && t.b && (side === 'old' ? y > t.b : y < t.b)) return `${y} 年生的比${nm(b, t)}${side === 'old' ? '小' : '大'}，请选「${REL_N[FLIP[rel as Rel]!]}」`;
  const { ks } = among(b, w), i = posAt(b, w), up = ks.slice(0, i).find(k => k.b! > y), dn = ks.slice(i).find(k => k.b && k.b < y), q = up || dn;
  if (q) return `${y} 年生的比${nm(b, q)}${up ? '大' : '小'}，${side && w.pos === null ? `请选「${REL_N[FLIP[rel as Rel]!]}」` : '请重选长幼顺序'}`;
  if (w.pos === null) return '';
  const ns = nthsOf(ks), a = ks[i - 1], c = ks[i], bad = a && ns[i - 1] >= w.pos ? a : c && c.nth && c.nth < w.pos ? c : null;
  return bad ? `${y} 年生的比${nm(b, bad)}${bad === a ? '小' : '大'}，请重选长幼顺序` : '';
}
/** 年份和家里人对不对得上：孩子不能比父母还大；父母去世以后不会再有孩子；当了父母、结了婚的不会还没成年 */
export function yearBad(b: Book, w: Want, dead: boolean, end: number): string {
  if (dead && w.y && end && end < w.y) return '去世的年份比出生还早，看看是不是选错了';
  const t = w.to, both = (p?: Person) => p ? [p, b.mate(p)].filter((x): x is Person => !!x) : [], d = dead ? end : 0, y = w.y, tail = '，看看是不是选错了';
  const own = b.isBlood(t) ? t : b.mate(t)!, dad = b.dad(t);
  const ups = w.rel && SIB[w.rel] ? both(dad) : w.rel === 'son' || w.rel === 'dau' ? both(t) : w.rel === 'father' && dad ? both(b.dad(dad)) : [];
  const kids = w.rel === 'father' || w.rel === 'mother' ? (b.sibs(t).length ? b.sibs(t) : [t]) : w.rel === 'spouse' ? b.kids(own) : [];
  for (const q of ups) if (y && q.b && y <= q.b) return `${nm(b, q)}是 ${q.b} 年生的，孩子不会是 ${y} 年生${tail}`;
    else if (y && typeof q.d === 'number' && y > q.d + (q.g === 'm' ? 1 : 0)) return `${nm(b, q)} ${q.d} 年就去世了，孩子不会是 ${y} 年生${tail}`;
  for (const k of kids) if (k.b && y && k.b <= y) return `${nm(b, k)}是 ${k.b} 年生的，父母不会是 ${y} 年生${tail}`;
    else if (k.b && d && k.b > d + 1) return `${nm(b, k)}是 ${k.b} 年生的，父母不会 ${d} 年就去世${tail}`;
  const pair = w.rel === 'spouse' || w.rel === 'father' || w.rel === 'mother';
  return y && !dead && new Date().getFullYear() - y < 18 && pair ? `${y} 年生的还没成年，不会已经有${kids.length ? '孩子' : '配偶'}${tail}` : '';
}
