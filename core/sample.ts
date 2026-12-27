// 试验用的 250 人：「我」是第五世，从高祖往下，每家三儿一女。跟 demo 里「250 人的大家族」是同一批人
import { Book, Person } from './rules/book';
export function sample(max = 250): Book {
  const b = new Book(); let k = 0; const pick = (s: string) => [...s][k++ * 7 % [...s].length], man = () => '李' + pick('文建国志明春海永家福德新') + pick('军强华平林峰成波涛亮东');
  const set = (p: Person, y: number) => { p.b = y; if (y < 1945) p.d = y + 78; else p.claimed = k % 3 > 0; return p; }, add = (rel: 'father' | 'spouse' | 'son' | 'dau', t: Person, name: string, pos?: number) => b.byId[b.add(rel, t, { name }, pos)];
  const q = [set(b.start({ name: '李明', g: 'm' }), 1985)];
  for (let i = 0; i < 4; i++) q[0] = set(add('father', q[0], man()), q[0].b! - 25);
  while (q.length && b.people.length < max) {
    const t = q.shift()!, had = b.kids(t); set(add('spouse', t, pick('王张刘陈杨赵') + pick('芳兰英梅秀玲')), t.b! + 1); q.push(...had);
    for (let i = had.length; i < 4 && b.people.length < max; i++) { const c = set(i < 3 ? add('son', t, man(), i) : add('dau', t, '李' + pick('春秋小晓雅') + pick('红霞燕娟婷敏'), i), t.b! + 25 + i * 2); if (i < 3) q.push(c); }
  }
  return b;
}
