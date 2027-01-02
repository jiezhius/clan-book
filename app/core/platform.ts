// 核心和各平台之间的约定。核心只认这里写的东西；浏览器、微信各实现一份，少一样就编译不过
import type { Ctx } from './tree/paint';

/** 页面上的一个东西。k：v 一块（带字、能点）、i 图、n 单行输入、m 多行输入、s 能上下滚的一块、w 滚轮 */
export interface N {
  k: 'v' | 'i' | 'n' | 'm' | 's' | 'w'; y?: string; c?: string; s?: string; t?: string; a?: string; id?: string; x?: N[]; // y：同一层里认人用的名字；a：点了告诉核心什么
  b?: Special; fit?: 1; src?: string; v?: string; p?: string; tel?: 1; to?: string; cols?: string[][]; at?: number[];
  keep?: string; top?: number; // 能滚的那一块：滚到了哪，按这个名字记着，再摆出来时还停在那里。top 只有适配自己用
}
/** 平台规定只能由用户自己点的键：授权手机号、选微信头像、转发、找客服聊天。点完把结果（手机号凭证、头像）交给 App.got */
export type Special = 'phone' | 'avatar' | 'share' | 'service';
/** 转发出去的卡片：标题、图、点开时带着什么 */
export interface Card { title: string; image: string; query: Record<string, string> }
/** 用户选好的一张照片，已经缩小了，还在手机上。small：头像才有，小的那张 */
export interface Photo { big: string; small: string }
export interface Spot { lat: number; lng: number; name: string } // gcj02
export interface Env { w: number; h: number; top: number; nav: number; bottom: number; side: number; dpr: number; name: string } // 屏幕宽高、状态栏高、标题栏高、底下要让多少、横过来时两边要让多少、清晰度、机型
export type Part = 'back' | 'edge' | 'page' | 'over' | 'band'; // back：最底下的背景；edge：树滑到「几世」那一栏底下时，在这里淡出
export interface Platform {
  env: Env; t0: number; // t0：什么时候开始打开的
  show(part: Part, n: N): void;
  send(l: object[]): void; // 给手势那边
  surface(i: number, w: number, h: number, ok: (c: Ctx) => void): void; // 第 i 张画布，擦干净、按清晰度放大好了
  shown(i: number, ok: () => void): void; // 画的东西真的上屏了
  sketch(w: number, h: number, draw: (c: Ctx, im: any[]) => void, ok: (src: string) => void, pics?: string[]): void; // 另画一张图，变成图片。pics：画的时候要用的图，取不到的是空的
  image(src: string, ok: (im: any) => void): void;
  choose(n: number, face: boolean, ok: (p: Photo[]) => void, no: (say: string) => void): void; // 拍照或从相册选，最多 n 张，缩到 2MB 以内；face：裁成正方形，另存一张小的。没选的什么都不做
  upload(file: string, ok: (url: string) => void, no: (say: string) => void): void;
  request(method: 'GET' | 'POST', path: string, data: object, ok: (r: unknown) => void, no: () => void): void; // no：没连上
  load(k: string): string; save(k: string, v: string): void; // 存在手机上的，没有是空的
  call(phone: string): void; // 打电话
  copy(t: string, ok: () => void): void; // 复制文字
  post(src: string, ok: () => void, no: (say: string) => void): void; // 把一张图发给微信里的人
  where(ok: (s: Spot) => void, no: (say: string) => void): void; // 在地图上选一个位置
  guide(s: Spot): void; // 打开地图，导航过去
  keep(src: string, name: string, ok: () => void, no: (say: string) => void): void; // 图片存到手机相册
  below(box: string, f: (more: boolean) => void): void; // 盯着能滚的那一块（id 是 box），最后面那条线（id 是 box 加 e）露没露出来；box 空着就不盯了
  down(box: string): void; // 往下翻大半屏
  turn(land: boolean): void; // 屏幕横过来、竖回来。转好了改 env，再告诉 App.resize
  later(f: () => void, ms: number): any; cancel(id: any): void; tick(f: () => void): void; // tick：下一帧
}
/** 各平台把用户做了什么告诉核心 */
export interface App {
  tap(a: string): void; got(a: string, v: string): void; input(a: string, v: string): void; wheel(a: string, at: number[]): void; focus(id: string): void; blur(): void; keyboard(h: number): void; tree(m: any): void; resize(): void;
  card(menu?: boolean): Card; // 正要转发，给出卡片。menu：点右上角「···」的，只发固定的介绍
  wake(): void; // 从别处切回来
}

export type Kid0 = N | false | null | undefined | '';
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
