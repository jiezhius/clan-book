// tools/bake.mjs 生成，别手改。默认头像在大图里的第几格
import { Book, Person, thisYear } from '../rules/book';
export const ATLAS = { w: 216, h: 174, dot: 110, cols: 12, rows: 8 };
const N = 6, COL = 12, KIND: Record<string, number> = {"m0":0,"m1":1,"m2":2,"m3":3,"f0":4,"f1":5,"f2":6,"f3":7,"f4":8}, DEAD: Record<string, number> = {"1":9,"2":10,"3":11,"5":12,"6":13,"7":14,"8":15};
export function picOf(b: Book, p: Person): [number, number] {
  const born = b.about(p), age = (b.died(p) || thisYear()) - born, f = p.gender === 2, past = born < 1935;
  const c = age < 15 && !past ? 0 : past ? (f ? 4 : 3) : age >= 60 ? (f ? 3 : 2) : f && age >= 38 ? 2 : 1, k = KIND[(f ? 'f' : 'm') + (f || c < 2 ? c : c === 2 ? 2 : 3)], id = String(p.person_id);
  let h = 7; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const n = (p.is_dead ? DEAD[k] ?? k : k) * N + (h >>> 2) % N; return [n % COL, Math.floor(n / COL)];
}
