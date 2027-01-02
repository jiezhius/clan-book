// 一本族谱：人和关系。数据就是接口 4.2 返回的样子，这里只管「谁是谁的谁」，能现算的都不存
export type Gender = 1 | 2;
export interface Place {
  province_code: string | null; province_name: string | null; city_code: string | null; city_name: string | null;
  county_code: string | null; county_name: string | null; town_code: string | null; town_name: string | null; village: string | null;
}
/** kind：1 本家男丁，2 本家的配偶，3 本家女儿，4 女儿的配偶，5 女儿的后代（含配偶）。status：1 没认领，2 认领了 */
export interface Person {
  person_id: number; name: string; gender: Gender; kind: 1 | 2 | 3 | 4 | 5; gen: number; father_id: number | null; mother_id: number | null; birth_rank: number; spouse_id: number | null;
  birth_cal: number | null; birth_date: string | null; is_dead: number; death_cal: number | null; death_date: string | null;
  phone: string | null; avatar_small: string | null; status: 1 | 2; is_admin: number; native_place: Place | null; live_place: Place | null;
}
export interface Move { when?: string | null; route: string; branch?: string | null } // 一次迁徙：哪一年、从哪搬到哪、哪一支
export interface BookInfo { book_id: number; name: string | null; surname: string; hall_name: string | null; native_place: Place; gen_words: string | null; gen_words_start: number | null; moves: Move[] }
export interface Tree { book: BookInfo; person_id_me: number; persons: Person[] }

/** 加谁：跟「给谁加」的关系 */
export type Rel = 'father' | 'mother' | 'mate' | 'bro' | 'sis' | 'son' | 'dau';
export const REL_NAME: Record<Exclude<Rel, 'mate'>, string> = { father: '父亲', mother: '母亲', bro: '兄弟', sis: '姐妹', son: '儿子', dau: '女儿' };
const SUR2 = ['欧阳', '司马', '上官', '诸葛', '夏侯', '皇甫', '尉迟', '公孙', '慕容', '令狐', '长孙', '宇文', '司徒', '端木', '东方', '南宫'];
export const surOf = (n: string) => SUR2.find(x => n.startsWith(x)) || n[0] || '';
export const yearOf = (date: string | null) => date ? +date.slice(0, 4) : 0; // 不知道是 0
export const thisYear = () => new Date().getFullYear();
/** 第几世的写法：一、二……十一 */
export const worldNo = (n: number) => '一二三四五六七八九十'[n - 1] || (n < 20 ? '十' + '一二三四五六七八九'[n - 11] : String(n));
/** 谱名：没自己起过的，按姓 */
export const clanOf = (b: { name: string | null; surname: string }) => b.name || `${b.surname}氏族谱`;
/** 「张某」是自动加的父亲，不知道名字 */
export const isSomeone = (name: string) => name.endsWith('某');

export class Book {
  readonly info: BookInfo; readonly people: Person[]; readonly me: number; readonly byId: Record<number, Person> = {};
  private mates: Record<number, Person> = {}; private below: Record<number, Person[]> = {}; private mid: Record<number, number> = {};
  /** 最早那一代的 gen，和一共几世。女儿的后代不算世代 */
  readonly first: number; readonly maxGen: number;

  constructor(readonly raw: Tree) {
    this.info = raw.book; this.people = raw.persons; this.me = raw.person_id_me;
    for (const p of this.people) this.byId[p.person_id] = p;
    for (const p of this.people) { const q = p.spouse_id && this.byId[p.spouse_id]; if (q) { this.mates[p.person_id] = q; this.mates[q.person_id] = p; } }
    for (const p of this.people) { const up = this.par(p); if (up) (this.below[up.person_id] ||= []).push(p); }
    for (const k in this.below) this.below[k].sort((a, b) => a.birth_rank - b.birth_rank); // 排序是稳的：老几一样的，先录的在前
    const gens = this.people.filter(p => p.kind < 5).map(p => p.gen); this.first = Math.min(...gens); this.maxGen = Math.max(...gens) - this.first + 1;
  }
  get self() { return this.byId[this.me]; }
  get count() { return this.people.length; }
  mate(p: Person): Person | undefined { return this.mates[p.person_id]; }
  /** 夫妻俩在树上算一家，这一家挂在谁名下：不是本家的那位身上存着 spouse_id */
  host(p: Person): Person { return (p.spouse_id && this.byId[p.spouse_id]) || p; }
  isMate(p: Person) { return this.host(p) !== p || p.kind === 2 || p.kind === 4; }
  /** 父亲、母亲，录了的才有 */
  ups(p: Person): Person[] { return [p.father_id, p.mother_id].map(i => i && this.byId[i]).filter((x): x is Person => !!x); }
  /** 父母那一家 */
  par(p: Person): Person | undefined { const q = this.ups(p)[0]; return q && this.host(q); }
  kids(p: Person): Person[] { return this.below[this.host(p).person_id] || []; }
  /** 兄弟姐妹，连自己 */
  sibs(p: Person): Person[] { const d = this.par(p); return d ? this.kids(d) : [p]; }
  /** 最上面那几家。平常只有一家 */
  get roots() { return this.people.filter(p => this.host(p) === p && !this.par(p)); }
  /** 第几世，从 1 起 */
  world(gen: number) { return gen - this.first + 1; }

  born(p: Person) { return yearOf(p.birth_date); }
  died(p: Person) { return p.is_dead ? yearOf(p.death_date) : 0; }
  isKid(p: Person) { const y = this.born(p); return !!y && !p.is_dead && thisYear() - y < 18; } // 没填年份的按成年算
  canInvite(p: Person) { return p.status === 1 && !p.is_dead && !this.isKid(p); }
  get admins() { return this.people.filter(p => p.is_admin); }

  /** 这一代的字。填了字辈表的照表；没填的，这一代男丁中间的字都一样才写 */
  zi(gen: number): string {
    const { gen_words: w, gen_words_start: s } = this.info; if (w && s !== null) { const c = [...w][gen - s] || ''; return c === '□' ? '' : c; }
    const ns = this.people.filter(p => p.gen === gen && p.kind === 1 && !isSomeone(p.name)).map(p => [...p.name.slice(surOf(p.name).length)]), c = ns.length > 1 && ns[0].length === 2 ? ns[0][0] : '';
    return c && ns.every(n => n.length === 2 && n[0] === c) ? c : '';
  }
  /** 大概哪年生的：自己没填的，看同辈；同辈也没填的，看最近的一代，一代差 26 年 */
  about(p: Person): number {
    const y = this.born(p); if (y) return y; if (this.mid[p.gen]) return this.mid[p.gen];
    const known = this.people.filter(q => this.born(q)), near = Math.min(...known.map(q => Math.abs(q.gen - p.gen))), a = known.filter(q => Math.abs(q.gen - p.gen) === near).map(q => this.born(q) + (p.gen - q.gen) * 26);
    return this.mid[p.gen] = a.length ? Math.round(a.reduce((s, x) => s + x, 0) / a.length) : 1970 + (p.gen - this.self.gen) * 26;
  }

  // ---------- 能加谁 ----------
  noMate(p: Person) { return !this.mate(p) && !this.isKid(p); }
  /** 四边的 ＋ 哪边有。嫁进来的人、女婿只能加子女；先录了妈妈、还没录爸爸的，妈妈旁边能加爸爸 */
  canAdd(p: Person, dir: 'up' | 'down' | 'side'): boolean {
    if (dir === 'down') return !this.isKid(p); if (this.host(p) !== p) return false;
    return dir === 'up' ? (p.kind === 1 || p.kind === 3) && !this.par(p) : p.kind !== 2 || !this.mate(p);
  }
  genderOf(rel: Rel, t: Person): Gender { return rel === 'mate' ? (3 - t.gender) as Gender : rel === 'father' || rel === 'bro' || rel === 'son' ? 1 : 2; }
  /** 新加的人算哪一种 */
  kindOf(rel: Rel, t: Person): Person['kind'] {
    const man = this.genderOf(rel, t) === 1, mate = (p: Person) => p.kind === 1 ? 2 : p.kind === 3 ? 4 : 5;
    if (rel === 'mate') return t.kind === 2 ? 1 : mate(t);
    if (rel === 'father' || rel === 'mother') { const q = this.ups(t)[0]; return t.kind !== 5 || !q ? man ? 1 : 2 : mate(q); }
    const line = rel === 'bro' || rel === 'sis' ? t.kind !== 5 : (k => k === 1 || k === 2)(this.host(t).kind);
    return line ? man ? 1 : 3 : 5;
  }
  genOf(rel: Rel, t: Person) { return t.gen + (rel === 'father' || rel === 'mother' ? -1 : rel === 'son' || rel === 'dau' ? 1 : 0); }

  /** 「我家」有谁：往上父母、祖辈一条线；父母往下的所有子孙和配偶 */
  home(id: number): Set<number> {
    const me = this.host(this.byId[id]), dad = this.par(me), s = new Set<number>(), put = (p: Person) => { s.add(p.person_id); const m = this.mate(p); if (m) s.add(m.person_id); }, down = (p: Person) => { put(p); this.kids(p).forEach(down); };
    down(dad || me); for (let q = dad && this.par(dad); q; q = this.par(q)) put(q); return s;
  }
}
