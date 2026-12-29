// 一本族谱：人和关系。先后就是长幼（people 里靠前的兄弟姐妹年长）
export type Sex = 'm' | 'f';
export type MD = [number, number]; // 月、日
export interface Person {
  id: string; name: string; g?: Sex;
  b?: number; bd?: MD; bl?: true | 'r'; // 出生：年、月日、是不是农历（r = 闰月）
  d?: number | true; dd?: MD; dl?: true | 'r'; // 去世：年（true = 只知道已故）
  gen: number; father?: string; mother?: string; spouse?: string;
  nth?: number; // 自己选过的老几
  blank?: boolean; // 「待补」
  claimed?: boolean; phone?: string; face?: string;
}
export type Rel = 'father' | 'mother' | 'spouse' | 'son' | 'dau' | 'obro' | 'osis' | 'ybro' | 'ysis';
export const REL_G: Partial<Record<Rel, Sex>> = { father: 'm', obro: 'm', ybro: 'm', son: 'm', mother: 'f', osis: 'f', ysis: 'f', dau: 'f' };
export const SIB: Partial<Record<Rel, 'old' | 'young'>> = { obro: 'old', osis: 'old', ybro: 'young', ysis: 'young' };
const SUR2 = ['欧阳', '司马', '上官', '诸葛', '夏侯', '皇甫', '尉迟', '公孙', '慕容', '令狐', '长孙', '宇文', '司徒', '端木', '东方', '南宫'];
export const surOf = (n: string) => SUR2.find(x => n.startsWith(x)) || n[0] || '';

export class Book {
  people: Person[] = []; byId: Record<string, Person> = {};
  root = ''; me = ''; sur = ''; zb: string[] = []; off = 0; // zb 字辈，off 往上加了几代
  private n = 0;

  start(p: Omit<Person, 'gen' | 'id'>) { const q = { ...p, id: 'p' + ++this.n, gen: 1 }; this.people.push(q); this.byId[q.id] = q; this.root = this.me = q.id; this.sur = surOf(q.name); return q; }
  get maxGen() { return Math.max(...this.people.map(p => p.gen)); }
  get count() { return this.people.filter(p => !p.blank).length; } // 人数不算「待补」
  zi(gen: number) { return this.zb[gen - 1 - this.off] || ''; }
  kids(p: Person) { return this.people.filter(x => x.father === p.id); }
  mate(p: Person): Person | undefined { return p.spouse ? this.byId[p.spouse] : this.people.find(x => x.spouse === p.id); }
  isBlood(p: Person) { return !!p.father || p.id === this.root; }
  blood(p: Person): Person { return this.isBlood(p) ? p : this.mate(p)!; }
  dad(p: Person): Person | undefined { return p.father ? this.byId[p.father] : undefined; }
  sibs(p: Person) { const d = this.dad(p); return d ? this.kids(d) : []; } // 连自己
  isKid(p: Person) { return !!p.b && !p.d && new Date().getFullYear() - p.b < 18; } // 没成年的，不提配偶和子女
  noMate(p: Person) { return !this.mate(p) && !this.isKid(p); }
  // 四边的 ＋ 哪边有。试验版还没做「亲戚」，女儿的孩子先不能加
  canAdd(p: Person, dir: string) { return this.isBlood(p) && (dir === 'up' ? !p.father : dir === 'down' ? !this.isKid(p) && p.g !== 'f' : true); }

  /** 加一个人，pos = 排在第几个孩子的位置。返回新人的 id */
  add(rel: Rel, to: Person, o: Partial<Person> & { name: string }, pos?: number): string {
    let t = to;
    if (rel === 'father' && t.father) { Object.assign(this.byId[t.father], o, { blank: false }); return t.father; } // 父亲原来是「待补」，直接补上
    if ((SIB[rel] || rel === 'mother') && !t.father) this.add('father', t, { name: '待补', blank: true }); // 先给父亲占个位置，兄弟姐妹、母亲才连得起来
    if (rel === 'mother') { t = this.byId[t.father!]; rel = 'spouse'; }
    const p: Person = { id: 'p' + ++this.n, gen: 1, g: REL_G[rel] || (t.g === 'm' ? 'f' : 'm'), ...o };
    let before: Person | undefined;
    if (rel === 'father') { this.people.forEach(x => { x.gen++; }); t.father = p.id; this.root = p.id; this.off++; } // 往上加一世：后面所有人的世代顺延，字辈跟着人走
    else if (rel === 'spouse') { p.gen = t.gen; t.spouse = p.id; if (p.g === 'f') this.kids(t).forEach(k => { k.mother = k.mother || p.id; }); }
    else {
      const dad = SIB[rel] ? this.byId[t.father!] : t, mom = this.mate(dad), ks = this.kids(dad);
      before = pos === undefined ? undefined : ks[pos];
      p.father = dad.id; if (mom) p.mother = mom.id; p.gen = dad.gen + 1;
    }
    this.people.splice(before ? this.people.indexOf(before) : this.people.length, 0, p); this.byId[p.id] = p;
    return p.id;
  }
}
