// 称呼：按「我」和他的关系现算，不存
import { Book, Person } from './book';
import { nthGap } from './order';

const KIN: Record<string, string[]> = { '0,1': ['儿子', '女儿'], '0,2': ['孙子', '孙女'], '0,3': ['曾孙', '曾孙女'], '1,0': ['爸爸'], '2,0': ['爷爷'], '3,0': ['太爷爷'], '4,0': ['高祖父'], '5,0': ['天祖父'],
  '1,2': ['侄子', '侄女'], '1,3': ['侄孙', '侄孙女'], '2,3': ['堂侄', '堂侄女'], '3,4': ['堂侄', '堂侄女'], '2,4': ['堂侄孙', '堂侄孙女'], '3,5': ['堂侄孙', '堂侄孙女'] };
// 比我（或我那一支的长辈）大 / 小：亲兄弟姐妹看左右，隔房的看出生年份；都不知道就不猜
const KIN_AGE: Record<string, string[]> = { '1,1': ['哥哥', '姐姐', '弟弟', '妹妹', '兄弟', '姐妹'], '2,1': ['伯伯', '姑姑', '叔叔', '姑姑', '叔伯', '姑姑'], '2,2': ['堂哥', '堂姐', '堂弟', '堂妹', '堂兄弟', '堂姐妹'],
  '3,1': ['伯爷爷', '姑奶奶', '叔爷爷', '姑奶奶', '叔伯爷爷', '姑奶奶'], '3,2': ['堂伯', '堂姑', '堂叔', '堂姑', '堂叔伯', '堂姑'], '3,3': ['堂哥', '堂姐', '堂弟', '堂妹', '堂兄弟', '堂姐妹'] };
const KIN_LAW: Record<string, Record<string, string[]>> = { m: { '1,0': ['岳父'], '1,1': ['大舅子', '大姨子', '小舅子', '小姨子'] }, f: { '1,0': ['公公'], '1,1': ['大伯子', '大姑子', '小叔子', '小姑子'] } };
const KIN_SP: Record<string, string> = { 爸爸: '妈妈', 爷爷: '奶奶', 太爷爷: '太奶奶', 高祖父: '高祖母', 天祖父: '天祖母', 大伯: '大伯母', 伯伯: '伯母', 叔叔: '婶婶', 姑姑: '姑父', 哥哥: '嫂子', 弟弟: '弟媳', 姐姐: '姐夫', 妹妹: '妹夫', 堂哥: '堂嫂', 堂弟: '堂弟媳', 堂姐: '堂姐夫', 堂妹: '堂妹夫', 堂伯: '堂伯母', 堂叔: '堂婶', 堂姑: '堂姑父', 侄子: '侄媳', 侄女: '侄女婿', 堂侄: '堂侄媳', 堂侄女: '堂侄女婿', 儿子: '儿媳', 女儿: '女婿', 孙子: '孙媳', 孙女: '孙女婿', 岳父: '岳母', 公公: '婆婆', 伯爷爷: '伯奶奶', 叔爷爷: '叔奶奶', 姑奶奶: '姑爷爷' };
const SHORT: Record<string, string> = { 哥哥: '哥', 姐姐: '姐', 弟弟: '弟', 妹妹: '妹', 嫂子: '嫂', 伯伯: '伯', 叔叔: '叔', 婶婶: '婶', 姑姑: '姑' };
const NTH = ['大', ...'二三四五六七八九十', ...[...'一二三四五'].map(c => '十' + c)];
export const posName = (n: number) => '老' + (NTH[n - 1] || n);

/** 不带排行的叫法 */
export function kin(b: Book, p: Person): string {
  if (p.id === b.me) return '我';
  const i = p.g === 'm' ? 0 : 1, self = b.byId[b.me], pre = b.isBlood(self) ? '' : self.g === 'm' ? '妻子的' : '丈夫的';
  if (!b.isBlood(p)) {
    const w = b.mate(p)!; if (w.id === b.me) return i ? '妻子' : '丈夫';
    const wc = kin(b, w), c = wc.replace(pre, ''); return KIN_SP[c] ? (wc === c ? '' : pre) + KIN_SP[c] : wc + '的' + (i ? '妻子' : '丈夫');
  }
  const up: Person[] = []; for (let x: Person | undefined = b.blood(self); x; x = b.dad(x)) up.push(x);
  let d = 0, x = p; while (!up.includes(x)) { x = b.dad(x)!; d++; }
  const u = up.indexOf(x), k = u + ',' + d;
  if (pre && k === '0,0') return i ? '妻子' : '丈夫';
  const law = pre ? KIN_LAW[self.g!][k] : undefined;
  if (law && !law[1]) return law[0];
  if (KIN[k]) return (u ? pre : '') + (KIN[k][i] || KIN[k][0]);
  if (KIN_AGE[k]) {
    const same = up[u - d], all = d === 1 ? b.kids(x) : [], old = p.b && same.b ? p.b < same.b : d === 1 ? all.indexOf(p) < all.indexOf(same) : null;
    return law && old !== null ? law[(old ? 0 : 2) + i] : pre + KIN_AGE[k][(old === null ? 4 : old ? 0 : 2) + i];
  }
  return pre + (d < u ? '本家长辈' : d > u ? '本家晚辈' : '本家' + (i ? '姐妹' : '兄弟'));
}
/** 有好几个哥哥时叫大哥、二哥；前面还有人没录进来的先不分，都叫哥哥。他们的爱人跟着叫 */
export function callOf(b: Book, p: Person): string {
  const c = kin(b, p), q = b.blood(p); if (q.id === b.me) return c;
  const qc = q === p ? c : kin(b, q); if (!SHORT[qc] || q !== p && KIN_SP[qc] !== c) return c;
  const ks = b.sibs(q); if (nthGap(b, q) || ks.filter(k => kin(b, k) === qc).length < 2) return c;
  const n = NTH[ks.filter(k => k.g === q.g).indexOf(q)]; return n ? n + (SHORT[c] || c) : c;
}
