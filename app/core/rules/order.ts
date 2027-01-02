// 长幼：birth_rank 是真的老几，男女一起排，中间可以空着
import { Book, Gender, Person } from './book';

const NTH = ['大', ...'二三四五六七八九十', ...[...'一二三四五'].map(c => '十' + c)];
export const TOP_RANK = 15;
export const rankName = (n: number) => '老' + (NTH[n - 1] || n);
export const nthWord = (i: number) => NTH[i];
/** 他前面还有没录进来的（或者两个人重着），就说不准是第几个儿子、几哥 */
export const hasGap = (b: Book, p: Person) => b.sibs(p).filter(k => k.birth_rank < p.birth_rank).length !== p.birth_rank - 1 || b.sibs(p).some(k => k !== p && k.birth_rank === p.birth_rank);
/** 排行：长子、次女……前面有空着的，写老几。配偶不显示 */
export function rankOf(b: Book, p: Person): string {
  if (b.isMate(p)) return ''; if (!b.par(p) || hasGap(b, p)) return rankName(p.birth_rank);
  const i = b.sibs(p).filter(k => k.gender === p.gender).indexOf(p); return ('长次三四五六七八九'[i] || NTH[i]) + (p.gender === 1 ? '子' : '女');
}
/** 已经被谁占了的老几 */
export const taken = (ks: Person[]) => { const o: Record<number, Person> = {}; ks.forEach(k => { o[k.birth_rank] ||= k; }); return o; };
/** 右边一行小字：他比谁大、比谁小；加兄弟姐妹时，是哥哥还是弟弟 */
export function besideSay(ks: Person[], rank: number, nm: (p: Person) => string, to?: Person, gender: Gender = 1): string {
  if (!rank) return ''; if (to) return `比${nm(to)}${rank < to.birth_rank ? '大' : '小'}，是${rank < to.birth_rank ? gender === 1 ? '哥哥' : '姐姐' : gender === 1 ? '弟弟' : '妹妹'}`;
  const a = ks.filter(k => k.birth_rank < rank).pop(), c = ks.find(k => k.birth_rank > rank); return [a && `比${nm(a)}小`, c && `比${nm(c)}大`].filter(Boolean).join('，');
}
