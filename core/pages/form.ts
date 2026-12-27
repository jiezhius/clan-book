// 「添加家人」：给谁加、能加谁、填了什么、对不对。只有数据和规矩，长什么样在 app.ts
import { Book, Person, Rel, SIB, surOf } from '../rules/book';
import { FLIP, orderBad, phoneBad, yearBad } from '../rules/check';
import { among, nthSaved, nthsOf, posAt, Want } from '../rules/order';
import { Day, dateOf, leapOf, mOf, noDay } from '../rules/lunar';

export class Form {
  rel = ''; name = ''; pre = ''; pos: number | null = null; dead = false; tel = ''; face = ''; b = noDay(); e = noDay(); same = '';
  constructor(public k: Book, public to: string, public dir: string, public next = '', public back = '') { const o = this.opts; if (o.length === 1) this.rel = o[0][0]; this.pre = this.name = this.prefix(this.rel); }
  get t() { return this.k.byId[this.to]; }
  nm(p: Person) { return p.id === this.k.me ? '我' : p.name; }
  /** 夹在两人中间的 ＋，也能给右边那位加配偶 */
  get nextMate(): Person | undefined { const q = this.k.byId[this.next]; return q && q.g && this.k.noMate(q) ? q : undefined; }
  mateName(p: Person) { return p.g === 'm' ? '妻子' : '丈夫'; }
  get opts(): [string, string][] {
    const t = this.t, k = this.k, dad = k.dad(t), mom = dad && k.mate(dad), mate: [string, string][] = [['spouse', this.mateName(t)]];
    if (this.dir === 'up') return ([['father', '父亲'], ['mother', '母亲']] as [string, string][]).filter((_, i) => { const x = i ? mom : dad; return !x || !!x.blank; });
    if (this.dir === 'down') return [['son', '儿子'], ['dau', '女儿']];
    if (this.dir === 'mate') return mate;
    return [['obro', '哥哥'], ['osis', '姐姐'], ['ybro', '弟弟'], ['ysis', '妹妹'], ...(this.dir !== 'sib' && k.noMate(t) ? mate : [])];
  }
  /** 选中的到底是给谁加、加什么 */
  get goal(): [Person, Rel | ''] { return this.rel.startsWith('mate:') ? [this.k.byId[this.rel.slice(5)], 'spouse'] : [this.t, this.rel as Rel | '']; }
  get want(): Want { const [to, rel] = this.goal; return { to, rel, dir: this.dir, pos: this.pos, y: +this.b.y || 0 }; }
  /** 本家的人自动带出姓和字辈，孩子随父亲姓 */
  private prefix(rel: string) { if (!rel || rel === 'spouse' || rel === 'mother' || rel.startsWith('mate:')) return ''; const t = this.t; if (this.dir === 'down' && t.g !== 'm') return ''; const g = t.gen + (this.dir === 'down' ? 1 : this.dir === 'up' ? -1 : 0); return (t.blank ? this.k.sur : surOf(t.name)) + this.k.zi(g); }
  setRel(r: string) { const old = this.pre; this.rel = r; this.pos = null; this.pre = this.prefix(r); if (!this.name || this.name === old) this.name = this.pre; }
  /** 自己选老几。跟「哥哥」「弟弟」永远对得上：选的数比他还靠前，「弟弟」就变「哥哥」 */
  setPos(n: number) { this.pos = n; const { ks, side } = among(this.k, this.want), t = this.t, at = side ? nthsOf(ks)[ks.indexOf(t)] : 0; if (side === 'old' && t.nth && n > at || side === 'young' && n <= at) this.rel = FLIP[this.rel as Rel]!; }
  get asksPos() { return !!(this.rel && SIB[this.rel as Rel]) || this.dir === 'down'; }
  get title(): string { const t = this.t, o = this.opts, who = t.id === this.k.me ? '我' : t.name, q = this.nextMate; if (o.length === 1) return `添加${who}的${o[0][1]}`; if (q) return '添加同辈的家人'; return `添加${who}的${this.what}`; }
  get what() { return this.dir === 'up' ? '父母' : this.dir === 'down' ? '子女' : '兄弟姐妹' + (this.dir === 'sib' ? '' : this.nextMate || this.k.noMate(this.t) ? '或配偶' : ''); }
  get note() { const t = this.t; return this.rel && SIB[this.rel as Rel] && !t.father ? '上面会先给父亲留个位置，名字以后再补。' : this.rel === 'father' && !this.back ? '加好父亲，点他左边或右边的 ＋ 就能加母亲。' : this.rel === 'mother' && !t.father ? '旁边会先给父亲留个位置，名字以后再补。' : ''; }
  /** 能不能存：不能就返回告诉用户的话 */
  bad(): string {
    const n = this.name.trim(); if (!this.rel) return '请先选是谁'; if (n.length < 2 || n === this.pre) return '请把姓名填完整'; if (n.length > 6) return '姓名最多 6 个字'; if (!/^[\u3400-\u9fff·a-zA-Z ]+$/.test(n)) return '姓名里有不认识的符号，改一下';
    return orderBad(this.k, this.want) || yearBad(this.k, this.want, this.dead, +this.e.y || 0) || (this.dead ? '' : phoneBad(this.k, this.tel));
  }
  /** 名字已经有了：好几个人一起录，最容易把同一个人录两遍，先问一句 */
  twin(): Person | undefined { const n = this.name.trim(), t = this.goal[0]; return this.same === n ? undefined : this.k.people.find(x => x !== t && !x.blank && x.name === n); }
  save(): string {
    const [t, rel] = this.goal, w = this.want, pos = among(this.k, w).ks.length ? posAt(this.k, w) : undefined, nth = nthSaved(this.k, w), md = (o: Day) => o.m ? [mOf(o), +o.d] as [number, number] : undefined, lu = (o: Day) => o.m && o.l ? leapOf(o) ? 'r' as const : true as const : undefined;
    const o: Partial<Person> & { name: string } = { name: this.name.trim(), b: +this.b.y || undefined, bd: md(this.b), bl: lu(this.b) }; if (nth) o.nth = nth; if (this.face) o.face = this.face;
    if (this.dead) Object.assign(o, { d: +this.e.y || true, dd: md(this.e), dl: lu(this.e) }); else if (this.tel) o.phone = this.tel.replace(/[\s-]/g, '');
    return this.k.add(rel as Rel, t, o, pos);
  }
  /** 日期选得对不对 */
  dayBad(d: Day) { const t = dateOf(d), end = new Date(); end.setHours(23); return t && t > end ? '这一天还没到，看看是不是选错了' : ''; }
  /** 还没填过：从一个差不多的年份开始滚，父母往前推、子女往后推 */
  guess(k: 'b' | 'e') { const now = new Date().getFullYear(); if (k === 'e') return +this.b.y ? Math.min(now, +this.b.y + 75) : now; const t = this.goal[0], n = this.dir === 'up' ? -26 : this.dir === 'down' ? 26 : 0; return Math.min(now, t.b ? t.b + n : 1980); }
}
