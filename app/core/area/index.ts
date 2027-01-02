// 省市县乡镇名单：写死在前端，以后不更新。整份 600 多 KB，用到哪个省才拆哪个省
// 格式：省之间空一行；每省第一行「37山东省」；下面一行一个市「370700潍坊市|370724临朐县:001城关街道,002东城街道|…」
import txt from './area.txt';
import type { Book, Person, Place } from '../rules/book';

export type Opt = [string, string]; // 代码、名字
let PROV: Record<string, string> | null = null; const order: Opt[] = [];
const load = () => { if (PROV) return PROV; PROV = {}; for (const s of txt.split('\n\n')) { const i = s.indexOf('\n'), k = s.slice(0, 2) + '0000'; PROV[k] = s.slice(i + 1); order.push([k, s.slice(2, i)]); } return PROV; };
const cityLine = (c: string) => (load()[c.slice(0, 2) + '0000'] || '').split('\n').find(l => l.startsWith(c)) || '';
export const provinces = (): Opt[] => { load(); return order; };
export const cities = (p: string): Opt[] => !p ? [] : load()[p].split('\n').map(l => { const a = l.split('|')[0]; return [a.slice(0, 6), a.slice(6)]; });
export const counties = (c: string): Opt[] => !c ? [] : cityLine(c).split('|').slice(1).map(x => { const a = x.split(':')[0]; return [a.slice(0, 6), a.slice(6)]; });
export const towns = (c: string, x: string): Opt[] => { const l = x && cityLine(c).split('|').slice(1).find(q => q.startsWith(x)), t = l ? l.split(':')[1] : ''; return t ? t.split(',').map(q => [x + q.slice(0, 3), q.slice(3)]) : []; };

const short = (s: string) => s.replace(/(省|市|壮族自治区|回族自治区|维吾尔自治区|自治区|特别行政区)$/, '');
const uniq = (a: (string | null)[]) => a.filter((x, i): x is string => !!x && x !== a[i - 1]); // 不设县的市、直辖市，两级写一样的，只显示一次
/** 连成一句：省市不带「省」「市」，如「山东潍坊临朐县五井镇张家庄」 */
export const placeText = (p: Place | null) => { if (!p) return ''; const [a, c, x, t] = [p.province_name, p.city_name, p.county_name, p.town_name], head = uniq([a && short(a), c && (c === x ? c : short(c))]); return uniq([...head, x]).join('') + (t || '') + (p.village || ''); };
/** 老家写到县、乡镇，如「临朐县五井镇」 */
export const homeText = (p: Partial<Place>) => uniq([p.county_name || p.city_name || p.province_name || null, p.town_name || null]).join('');
export const samePlace = (a: Place | null, b: Place | null) => placeText(a) === placeText(b);
/** 离他最近的家人填过的籍贯和现住址，点一下就填好。一层层往外找，最多给两个 */
export function placesNear(b: Book, from: Person | null, not: Place | null): Place[] {
  const out: Place[] = [], seen = new Set<number>(), add = (p: Place | null) => { if (p && p.county_code && !samePlace(p, not) && !out.some(q => samePlace(p, q))) out.push(p); };
  for (let ring = from ? [from] : []; ring.length && out.length < 2;) { const next: Person[] = [];
    for (const p of ring) { if (seen.has(p.person_id)) continue; seen.add(p.person_id); add(p.live_place); add(p.native_place); const m = b.mate(p); next.push(...(m ? [m] : []), ...b.ups(p), ...b.kids(p)); } ring = next.filter(p => !seen.has(p.person_id)); }
  add(b.info.native_place); return out.slice(0, 2);
}
