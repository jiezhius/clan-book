// 核心和各平台之间的约定。核心只认这里写的东西；浏览器、微信各实现一份，少一样就编译不过
import type { Ctx } from './tree/paint';

/** 页面上的一个东西。k：v 一块（带字、能点）、i 图、n 输入框、s 能上下滚的一块、w 滚轮 */
export interface N {
  k: 'v' | 'i' | 'n' | 's' | 'w'; y?: string; c?: string; s?: string; t?: string; a?: string; id?: string; x?: N[]; // y：同一层里认人用的名字；a：点了告诉核心什么
  src?: string; v?: string; p?: string; tel?: 1; to?: string; cols?: string[][]; at?: number[];
}
export interface Env { w: number; h: number; top: number; nav: number; bottom: number; dpr: number; name: string } // 屏幕宽高、状态栏高、标题栏高、底下要让多少、清晰度、机型
export type Part = 'page' | 'over' | 'band';
export interface Platform {
  env: Env; t0: number; // t0：什么时候开始打开的
  show(part: Part, n: N): void;
  send(l: object[]): void; // 给手势那边
  surface(i: number, w: number, h: number, ok: (c: Ctx) => void): void; // 第 i 张画布，擦干净、按清晰度放大好了
  shown(i: number, ok: () => void): void; // 画的东西真的上屏了
  image(src: string, ok: (im: any) => void): void;
  photo(ok: (src: string) => void, no: (say: string) => void): void;
  copy(t: string, ok: () => void): void;
  later(f: () => void, ms: number): any; cancel(id: any): void;
}
/** 各平台把用户做了什么告诉核心 */
export interface App { tap(a: string): void; input(a: string, v: string): void; wheel(a: string, at: number[]): void; focus(a: string): void; blur(a: string): void; keyboard(h: number): void; tree(m: any): void; resize(): void }

export const v = (c: string, x?: (N | false | null | undefined | '')[] | string, o: Partial<N> = {}): N => ({ k: 'v', c, ...(typeof x === 'string' ? { t: x } : x ? { x: x.filter((q): q is N => !!q) } : {}), ...o });
/** 每层按先后补上名字，去掉空的：两边拿到的都是干净的数据 */
export function tidy(n: N, i = 0): N {
  const o: any = { k: n.k, y: n.y || 'i' + i }; for (const k in n) if (k !== 'x' && (n as any)[k] !== undefined) o[k] = (n as any)[k];
  if (n.x) o.x = n.x.map(tidy); return o;
}
/** 比出哪几处变了：{ 路径: 新的值 } */
export function diff(a: any, b: any, path: string, out: Record<string, any>) {
  if (!a || a.k !== b.k || a.y !== b.y) { out[path] = b; return out; }
  for (const k in { ...a, ...b }) { if (k === 'x') continue; const p = a[k], q = b[k]; if (p !== q && (typeof q !== 'object' || JSON.stringify(p) !== JSON.stringify(q))) out[path + '.' + k] = q === undefined ? '' : q; }
  const x = a.x || [], z = b.x || []; if (x.length !== z.length || z.some((q: N, i: number) => q.y !== x[i].y || q.k !== x[i].k)) out[path + '.x'] = z; else z.forEach((q: N, i: number) => diff(x[i], q, `${path}.x[${i}]`, out));
  return out;
}
