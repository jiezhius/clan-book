// 称呼：按「我」和他的关系现算，不存。从我往上数几代（u）到同一位祖先，再往下数几代（d）到他，中间经过的是男是女决定是堂是表、是侄是甥
import { Book, Person } from './book';
import { hasGap, nthWord } from './order';

/** 爱人怎么叫 */
const MATE: Record<string, string> = { 爸爸: '妈妈', 爷爷: '奶奶', 外公: '外婆', 太爷爷: '太奶奶', 太外公: '太外婆', 高祖父: '高祖母', 外高祖父: '外高祖母', 天祖父: '天祖母', 公公: '婆婆', 岳父: '岳母',
  伯伯: '伯母', 叔叔: '婶婶', 姑姑: '姑父', 舅舅: '舅妈', 姨妈: '姨父', 哥哥: '嫂子', 弟弟: '弟媳', 姐姐: '姐夫', 妹妹: '妹夫', 堂哥: '堂嫂', 堂弟: '堂弟媳', 堂姐: '堂姐夫', 堂妹: '堂妹夫', 表哥: '表嫂', 表弟: '表弟媳', 表姐: '表姐夫', 表妹: '表妹夫',
  堂伯: '堂伯母', 堂叔: '堂婶', 堂姑: '堂姑父', 表伯: '表伯母', 表叔: '表婶', 表姑: '表姑父', 堂舅: '堂舅妈', 堂姨: '堂姨父', 表舅: '表舅妈', 表姨: '表姨父', 伯爷爷: '伯奶奶', 叔爷爷: '叔奶奶', 姑奶奶: '姑爷爷', 舅爷爷: '舅奶奶', 姨奶奶: '姨爷爷', 伯外公: '伯外婆', 叔外公: '叔外婆', 姑外婆: '姑外公', 舅外公: '舅外婆', 姨外婆: '姨外公',
  侄子: '侄媳', 侄女: '侄女婿', 外甥: '外甥媳', 外甥女: '外甥女婿', 堂侄: '堂侄媳', 堂侄女: '堂侄女婿', 堂外甥: '堂外甥媳', 堂外甥女: '堂外甥女婿', 表侄: '表侄媳', 表侄女: '表侄女婿', 表外甥: '表外甥媳', 表外甥女: '表外甥女婿',
  儿子: '儿媳', 女儿: '女婿', 孙子: '孙媳', 孙女: '孙女婿', 外孙: '外孙媳', 外孙女: '外孙女婿', 曾孙: '曾孙媳', 曾孙女: '曾孙女婿', 外曾孙: '外曾孙媳', 外曾孙女: '外曾孙女婿' };
for (const k of ['爸爸', '爷爷', '外公', '太爷爷', '太外公', '高祖父', '外高祖父', '天祖父', '公公', '岳父']) MATE[MATE[k]] = k; // 长辈里，本家的是哪一位都有可能
const SHORT: Record<string, string> = { 哥哥: '哥', 姐姐: '姐', 弟弟: '弟', 妹妹: '妹', 嫂子: '嫂', 伯伯: '伯', 叔叔: '叔', 婶婶: '婶', 姑姑: '姑', 舅舅: '舅', 姨妈: '姨' };
const LAW = { 1: { up: ['岳父', '岳母'], sib: ['大舅子', '大姨子', '小舅子', '小姨子'] }, 2: { up: ['公公', '婆婆'], sib: ['大伯子', '大姑子', '小叔子', '小姑子'] } };
const man = (p: Person) => p.gender === 1;

interface Way { up: Person[]; down: Person[]; u: number; d: number } // up[0] 是我这一家，up[u] 是同一位祖先；down 从祖先的孩子到他
function wayTo(b: Book, q: Person): Way | null {
  const up: Person[] = [], down: Person[] = []; for (let x: Person | undefined = b.host(b.self); x; x = b.par(x)) up.push(x);
  let x: Person | undefined = q; while (x && !up.includes(x)) { down.unshift(x); x = b.par(x); } return x ? { up, down, u: up.indexOf(x), d: down.length } : null;
}
/** 比我（或者我那一支的长辈）大还是小：亲兄弟姐妹看老几，隔房的看出生年份。不知道就不猜 */
function elder(b: Book, w: Way, p: Person): boolean | null {
  const q = w.up[w.u - w.d]; if (w.d === 1 && p.birth_rank !== q.birth_rank) return p.birth_rank < q.birth_rank;
  const y = b.born(p), z = b.born(q); return y && z && y !== z ? y < z : null;
}
/** 本家这一支的人怎么叫，从我这一家看 */
function word(b: Book, w: Way, p: Person): string {
  const { up, down, u, d } = w, i = man(p) ? 0 : 1, old = u >= d && d > 0 ? elder(b, w, p) : null, ms = down.slice(0, -1).every(man);
  const age = (a: string[]) => old === null ? a[2] : old ? a[0] : a[1], far = (men: string[], woman: string) => i ? woman : age(men), two = (a: string, c: string) => i ? c : a;
  if (!u) { const o = ms ? '' : '外'; return d === 1 ? two('儿子', '女儿') : d === 2 ? ms ? two('孙子', '孙女') : two('外孙', '外孙女') : d === 3 ? o + two('曾孙', '曾孙女') : d === 4 ? o + two('玄孙', '玄孙女') : ''; }
  const dad = u < 2 || man(up[1]), gp = u < 3 || man(up[2]), side = up.slice(1, u).every(man); // dad：爸爸这边；gp：爷爷、外公那边
  if (!d) return [two('爸爸', '妈妈'), side ? two('爷爷', '奶奶') : two('外公', '外婆'), side ? two('太爷爷', '太奶奶') : two('太外公', '太外婆'), (side ? '' : '外') + two('高祖父', '高祖母'), side ? two('天祖父', '天祖母') : ''][u - 1] || '';
  const tang = side && ms, t = tang ? '堂' : '表';
  if (u === 1) return d === 1 ? i ? age(['姐姐', '妹妹', '姐妹']) : age(['哥哥', '弟弟', '兄弟']) : d === 2 ? ms ? two('侄子', '侄女') : two('外甥', '外甥女') : d === 3 ? ms ? two('侄孙', '侄孙女') : man(down[0]) ? two('侄外孙', '侄外孙女') : two('外甥孙', '外甥孙女') : '';
  if (d === u) return t + (i ? age(['姐', '妹', '姐妹']) : age(['哥', '弟', '兄弟']));
  if (u === 2 && d === 1) return dad ? far(['伯伯', '叔叔', '叔伯'], '姑姑') : two('舅舅', '姨妈');
  if (u === 3 && d === 1) return dad ? gp ? far(['伯爷爷', '叔爷爷', '叔伯爷爷'], '姑奶奶') : two('舅爷爷', '姨奶奶') : gp ? far(['伯外公', '叔外公', '叔伯外公'], '姑外婆') : two('舅外公', '姨外婆');
  if (u === 3 && d === 2) return dad ? t + far(['伯', '叔', '叔伯'], '姑') : (gp && man(down[0]) ? '堂' : '表') + two('舅', '姨');
  if (d === u + 1) { const c = side && down.slice(0, -2).every(man) ? '堂' : '表'; return c + (man(down[d - 2]) ? two('侄', '侄女') : two('外甥', '外甥女')); }
  if (d === u + 2 && tang) return two('堂侄孙', '堂侄孙女');
  return '';
}
/** 说不出名堂的远亲，写个大概 */
const vague = (b: Book, w: Way, p: Person) => (p.kind < 5 && b.host(b.self).kind < 5 ? '本家' : '亲戚') + (w.d < w.u ? '长辈' : w.d > w.u ? '晚辈' : p.kind < 5 && b.host(b.self).kind < 5 ? man(p) ? '兄弟' : '姐妹' : '');

/** 不带排行的叫法 */
export function kin(b: Book, p: Person): string {
  if (p === b.self) return '我'; const line = b.host(b.self), mine = line === b.self, pre = mine ? '' : man(b.self) ? '妻子的' : '丈夫的', q = b.host(p), w = wayTo(b, q); if (!w) return '';
  if (q === line) return man(p) ? '丈夫' : '妻子';
  if (q !== p) { const c = kin(b, q), base = pre && c.startsWith(pre) ? c.slice(pre.length) : c; return MATE[base] ? (base === c ? '' : pre) + MATE[base] : `${c}的${man(p) ? '丈夫' : '妻子'}`; }
  if (pre && !w.d && w.u === 1) return LAW[b.self.gender].up[man(p) ? 0 : 1];
  if (pre && w.d === 1 && w.u === 1) { const old = elder(b, w, p); if (old !== null) return LAW[b.self.gender].sib[(old ? 0 : 2) + (man(p) ? 0 : 1)]; }
  const c = word(b, w, p); return (w.u ? pre : '') + (c || vague(b, w, p));
}
/** 同一种有好几个的，分大小叫：大哥、二哥。前面还有没录进来的先不分。他们的爱人跟着叫 */
export function callOf(b: Book, p: Person): string {
  const c = kin(b, p), q = b.host(p); if (q === b.host(b.self)) return c;
  const qc = q === p ? c : kin(b, q); if (!SHORT[qc] || q !== p && MATE[qc] !== c) return c;
  const ks = b.sibs(q); if (hasGap(b, q) || ks.filter(k => kin(b, k) === qc).length < 2) return c;
  const n = nthWord(ks.filter(k => k.gender === q.gender).indexOf(q)); return n ? n + (SHORT[c] || c) : c;
}
