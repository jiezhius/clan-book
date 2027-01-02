// 填得对不对：能保存就返回空，不能就返回告诉用户的话。能不能存由后端管，这里只管填得对不对
import { Book, isSomeone, Person, thisYear } from './book';

const nm = (b: Book, p: Person) => p.person_id === b.me ? '你' : p.name, TAIL = '，看看是不是选错了';
export function nameBad(n: string, pre = ''): string {
  if (!n) return '请填姓名'; if (n.length < 2 || n === pre) return '请把姓名填完整'; if (n.length > 30) return '姓名最多 30 个字';
  if (!/^[\u3400-\u9fff\ud840-\udfff·a-zA-Z ]+$/.test(n)) return '姓名里有不认识的符号，改一下'; return '';
}
export const cleanPhone = (t: string) => t.replace(/[\s-]/g, '');
export const phoneForm = (t: string) => !t || /^1[3-9]\d{9}$/.test(t) ? '' : '手机号没填对，应该是 11 位';
export function phoneBad(b: Book, tel: string, self?: Person): string {
  const t = cleanPhone(tel), who = t && b.people.find(p => p !== self && p.phone === t);
  return phoneForm(t) || (who ? `这个号码已经是${nm(b, who)}的了` : '');
}
/** 选的老几，跟每一位兄弟姐妹的年份都比一遍。没填年份的不查 */
export function orderBad(b: Book, sibs: Person[], rank: number, y: number): string {
  if (!y || !rank) return ''; const q = sibs.find(k => b.born(k) && (k.birth_rank < rank ? b.born(k) > y : k.birth_rank > rank && b.born(k) < y));
  return q ? `${y} 年生的比${nm(b, q)}${q.birth_rank < rank ? '大' : '小'}，请重选长幼顺序` : '';
}
/** 这个人在树上的位置：上面是谁、下面有谁、有没有配偶 */
export interface Around { ups: Person[]; kids: Person[]; mate: boolean }
/** 年份和家里人对不对得上：孩子不能比父母大；父母去世以后不会再有孩子；当了父母、结了婚的不会还没成年 */
export function yearBad(b: Book, a: Around, y: number, dead: boolean, end: number): string {
  const d = dead ? end : 0; if (y && d && d < y) return `去世的年份比出生还早${TAIL}`;
  for (const q of a.ups) { const qy = b.born(q), qd = b.died(q);
    if (y && qy && y <= qy) return `${nm(b, q)}是 ${qy} 年生的，孩子不会是 ${y} 年生${TAIL}`;
    if (y && qd && y > qd + (q.gender === 1 ? 1 : 0)) return `${nm(b, q)} ${qd} 年就去世了，孩子不会是 ${y} 年生${TAIL}`; }
  for (const k of a.kids) { const ky = b.born(k);
    if (ky && y && ky <= y) return `${nm(b, k)}是 ${ky} 年生的，父母不会是 ${y} 年生${TAIL}`;
    if (ky && d && ky > d + 1) return `${nm(b, k)}是 ${ky} 年生的，父母不会 ${d} 年就去世${TAIL}`; }
  return y && !dead && thisYear() - y < 18 && (a.mate || a.kids.length) ? `${y} 年生的还没成年，不会已经有${a.kids.length ? '孩子' : '配偶'}${TAIL}` : '';
}
/** 同名的。「张某」不算 */
export const namesake = (b: Book, name: string, not?: Person) => isSomeone(name) ? undefined : b.people.find(p => p !== not && p.name === name);
