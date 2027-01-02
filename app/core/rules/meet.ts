// 拜年称呼表：见了面当面怎么叫，不写「堂叔」「岳父」这种关系。自己在的几本谱合在一起，按姓分段，同一家人挨着
import { Book, isSomeone, Person } from './book';
import { callOf, kin } from './kin';
import { hasGap, nthWord } from './order';

export const NAME = '叫名字'; // 晚辈
const table = (t: string): Record<string, string> => { const o: Record<string, string> = {}; for (const x of t.split(' ')) { const [a, b] = x.split(':'); for (const k of a.split('/')) o[k] = b; } return o; };
/** 关系 → 当面怎么叫。爱人的家里人，跟着爱人叫 */
const MEET = table('岳父/公公:爸爸 岳母/婆婆:妈妈 哥/大舅子/大伯子:哥哥 弟/小舅子/小叔子:弟弟 姐/大姨子/大姑子:姐姐 妹/小姨子/小姑子:妹妹 嫂/大舅子的妻子/大伯子的妻子:嫂子 弟媳/小舅子的妻子/小叔子的妻子:弟妹 大姨子的丈夫/大姑子的丈夫:姐夫 小姨子的丈夫/小姑子的丈夫:妹夫 伯:伯伯 叔:叔叔 婶:婶婶 姑:姑姑 舅:舅舅 姨:姨妈 叔伯:伯伯或叔叔 叔伯的妻子:伯母或婶婶 叔伯爷爷:爷爷 叔伯爷爷的妻子:奶奶 叔伯外公:外公 叔伯外公的妻子:外婆');
/** 我当面怎么叫 → 孩子怎么叫。DAD：这一边是孩子爸爸的家人；MOM：是孩子妈妈的家人 */
const DAD = table('爸爸:爷爷 妈妈:奶奶 伯伯:伯爷爷 伯母:伯奶奶 叔叔:叔爷爷 婶婶:叔奶奶 姑姑:姑奶奶 姑父:姑爷爷 舅舅:舅爷爷 舅妈:舅奶奶 姨妈:姨奶奶 姨父:姨爷爷 哥哥:伯伯 嫂子:伯母 弟弟:叔叔 弟妹:婶婶 姐姐/妹妹:姑姑 姐夫/妹夫:姑父 伯伯或叔叔:爷爷 伯母或婶婶:奶奶 兄弟:伯伯或叔叔 兄弟的妻子:伯母或婶婶 姐妹:姑姑 姐妹的丈夫:姑父 太爷爷:高祖父 太奶奶:高祖母');
const MOM = table('爸爸:外公 妈妈:外婆 伯伯:伯外公 伯母:伯外婆 叔叔:叔外公 婶婶:叔外婆 姑姑:姑外婆 姑父:姑外公 舅舅:舅外公 舅妈:舅外婆 姨妈:姨外婆 姨父:姨外公 哥哥/弟弟/兄弟:舅舅 嫂子/弟妹/兄弟的妻子:舅妈 姐姐/妹妹/姐妹:姨妈 姐夫/妹夫/姐妹的丈夫:姨父 伯伯或叔叔:外公 伯母或婶婶:外婆 太爷爷:外高祖父 太奶奶:外高祖母');
const SHORT: Record<string, string> = { 哥哥: '哥', 姐姐: '姐', 弟弟: '弟', 妹妹: '妹', 嫂子: '嫂', 伯伯: '伯', 叔叔: '叔', 婶婶: '婶', 姑姑: '姑', 舅舅: '舅', 姨妈: '姨' };
const PAIR: Record<string, string> = { 哥哥: '嫂子', 弟弟: '弟妹', 姐姐: '姐夫', 妹妹: '妹夫' };

/** 去掉「妻子的」「堂」「表」 */
const bare = (b: Book, p: Person) => { const c = kin(b, p).replace(/^(妻子|丈夫)的/, '').replace(/^[堂表]/, ''); return MEET[c] || c; };
const young = (c: string) => /侄|甥|孙|儿子|女儿|晚辈/.test(c), peer = (c: string) => /^(兄弟|姐妹)(的.+)?$|本家(兄弟|姐妹)/.test(c);
/** 同一种有好几个的，分大小叫。堂的、表的不分：各家有各家的大哥 */
function nth(b: Book, p: Person): string {
  const q = b.host(p), c = bare(b, q); if (!SHORT[c] || /^((妻子|丈夫)的)?[堂表]/.test(kin(b, q)) || hasGap(b, q)) return ''; const ks = b.sibs(q);
  return ks.filter(k => bare(b, k) === c).length < 2 ? '' : nthWord(ks.filter(k => k.gender === q.gender).indexOf(q)) || '';
}
/** 我怎么叫。空的是说不准 */
function mySay(b: Book, p: Person): string { const c = bare(b, p); return young(c) || peer(c) ? NAME : /的|长辈|本家|亲戚/.test(c) ? '' : ((n: string) => n + (n && SHORT[c] || c))(nth(b, p)); }
/** 我的孩子怎么叫他。dad：这一边是不是孩子爸爸的家人 */
function kidSay(b: Book, p: Person, dad: boolean, kid: Person): string {
  const c = bare(b, p); if (b.host(p) !== p && young(c)) { const t = kidSay(b, b.host(p), dad, kid); return PAIR[t] || NAME; } // 侄子的爱人：孩子叫嫂子还是弟妹，看侄子比孩子大还是小
  if (young(c)) { const y = b.born(p), z = yearIn(kid); return /孙/.test(c) || !/侄|甥/.test(c) || !y || !z || y === z ? NAME : y < z ? p.gender === 1 ? '哥哥' : '姐姐' : p.gender === 1 ? '弟弟' : '妹妹'; } // 跟孩子同辈，看谁大
  if (/(爷爷|奶奶)$/.test(c) && !/^太/.test(c)) return '太' + (dad ? c.slice(-2) : c.endsWith('爷爷') ? '外公' : '外婆'); if (/(外公|外婆)$/.test(c) && !/^太/.test(c)) return '太' + c.slice(-2); // 再往上一辈，不分大伯二伯
  const n = nth(b, p), t = (dad ? DAD : MOM)[c] || ''; return !t || !n ? t : n + (SHORT[t] || t.replace(/^[伯叔](?=爷爷|奶奶|外公|外婆)/, ''));
}
const yearIn = (p: Person) => p.birth_date ? +p.birth_date.slice(0, 4) : 0;

export interface Row { name: string; me: string; kids: { who: string; say: string }[] } // kids：叫法一样的合成一格，who 是空的
export interface Part { name: string; side: string; rows: Row[] }
export interface Calls { who: string; kids: boolean; parts: Part[] } // who：「我」「我和妻子」
export function callTable(all: Book[]): Calls {
  const order = (b: Book) => b.self.kind === 5 ? 2 : b.isMate(b.self) ? 1 : 0, bs = [...all].sort((a, b) => order(a) - order(b)), kids: Person[] = [], seen = new Set<string>(), parts: Part[] = []; let mate: Person | undefined;
  for (const b of bs) { const m = b.mate(b.self); if (m && !m.is_dead) mate = m; for (const k of b.kids(b.self)) if (!k.is_dead && !kids.some(x => x.name === k.name)) kids.push(k); }
  const label = (k: Person) => kids.filter(x => x.gender === k.gender).length > 1 ? k.name.slice(-2) : k.gender === 1 ? '儿子' : '女儿'; // 有两个儿子，就写名字
  for (const b of bs) {
    const me = b.self, base = b.host(me), mine = base === me, dad = base.gender === 1, up: Person[] = [base], home = new Set<Person>(); for (let x = b.par(base); x && up.length < 4; x = b.par(x)) up.push(x); // 只列到同一个太爷爷
    const mark = (x?: Person) => { if (!x || home.has(x)) return; home.add(x); mark(b.mate(x)); b.kids(x).forEach(mark); }; mark(base);
    let via = me; while (via.kind === 5 && b.par(via)) via = b.par(via)!;
    const part: Part = { name: b.info.surname + '家', side: !mine ? base.gender === 2 ? '妻子的娘家' : '丈夫家' : via !== me ? callOf(b, via) + '的娘家' : '', rows: [] };
    const push = (l: (Person | undefined)[]) => l.forEach(p => { if (!p || p.is_dead || home.has(p) || isSomeone(p.name)) return; const say = mySay(b, p), key = p.name + p.gender + say; if (seen.has(key)) return; seen.add(key); // 爸妈在自己家、外公家两本里都有，只列一次
      const g: { ks: Person[]; say: string }[] = []; for (const k of kids) { const t = kidSay(b, p, dad, k), x = g.find(q => q.say === t); if (x) x.ks.push(k); else g.push({ ks: [k], say: t }); }
      part.rows.push({ name: p.name, me: say, kids: g.map(q => ({ who: g.length > 1 ? q.ks.map(label).join('、') : '', say: q.say })) }); });
    const fam = (x: Person): (Person | undefined)[] => [x, b.mate(x), ...b.kids(x).flatMap(fam)], sibs = up[1] ? b.kids(up[1]).filter(x => x !== base) : [], alone = (x: Person) => !b.mate(x) && !b.kids(x).length, skip = mine && !mate && !kids.length; // 只有我一个人看：自己的爸妈、兄弟姐妹，谁都会叫，不列
    for (let u = up.length - 1; u > (skip ? 1 : 0); u--) push([up[u], b.mate(up[u]), ...(u === 1 ? sibs.filter(alone) : [])]);
    for (let u = 2; u < up.length; u++) b.kids(up[u]).filter(x => x !== up[u - 1]).forEach(x => push(fam(x)));
    if (!skip) sibs.forEach(x => push(fam(x))); if (part.rows.length) parts.push(part);
  }
  return { who: mate ? `我和${mate.gender === 1 ? '丈夫' : '妻子'}` : '我', kids: kids.length > 0, parts };
}
/** 快过的是什么年：「丁未羊年」。三月以后，说的是下一个年 */
export const nextYear = (t: Date) => { const y = t.getFullYear() + (t.getMonth() > 2 ? 1 : 0) - 4; return '甲乙丙丁戊己庚辛壬癸'[y % 10] + '子丑寅卯辰巳午未申酉戌亥'[y % 12] + '鼠牛虎兔龙蛇马羊猴鸡狗猪'[y % 12] + '年'; };
