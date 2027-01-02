// 显示设置：跟着账号走，只管自己看到的。三张图共用一套。字段和取值跟接口 3.1、3.3 的 settings.view 一样
import type { Book, Person } from './book';

export interface ViewSet { bg: 'dawn' | 'hill' | 'cloud' | 'dusk' | 'paper'; avatar: number; sub: 'auto' | 'kin' | 'years'; order: 'ltr' | 'mid'; spouse: number; daughter: number; daughter_kids: number; gen_bar: number; claim_mark: number; font: 'hant' | 'hans' }
export const VIEW0: ViewSet = { bg: 'dawn', avatar: 1, sub: 'auto', order: 'ltr', spouse: 1, daughter: 1, daughter_kids: 1, gen_bar: 1, claim_mark: 1, font: 'hant' };
export const viewOf = (v?: Partial<ViewSet>): ViewSet => { const o: any = { ...VIEW0 }; for (const k in VIEW0) { const x = (v as any)?.[k]; if (x !== undefined && x !== null) o[k] = x; } return o; };
/** 画出来的有谁：关掉「本族女儿」，她一家都不画；自己也受开关管。最上面那一位总是画的，不然整棵树都没了 */
export function seenOf(b: Book, V: ViewSet): Set<number> {
  const s = new Set<number>(), ok = (p: Person) => p.kind === 3 ? !!V.daughter : p.kind === 5 ? !!V.daughter_kids : true;
  const walk = (p: Person) => { s.add(p.person_id); const m = b.mate(p); if (m && V.spouse) s.add(m.person_id); b.kids(p).forEach(k => { if (ok(k)) walk(k); }); };
  b.roots.forEach(walk); return s;
}
/** 兄东弟西：老大居中，老二在他左边，老三在他右边，老四在老二左边…… */
export const inOrder = (ks: Person[], V: ViewSet) => V.order === 'mid' ? ks.reduce<Person[]>((a, k, i) => { if (i % 2) a.unshift(k); else a.push(k); return a; }, []) : ks;
