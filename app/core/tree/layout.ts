// 族谱图的排布：每个人放在哪、连线怎么走、＋ 在哪。只在人变了、换视图时算一次，拖动缩放不重算
import { Book, Person } from '../rules/book';
import { inOrder, ViewSet } from '../rules/view';
export const TOP = 64, BAND = 38, PO = 7; // 第一代的上边、字辈栏宽、＋ 离卡片
/** 卡片多大：宽、高、头像高、夫妻之间、两家之间。两代之间都空 38。关了头像，卡片矮一截 */
export const sizeOf = (V: ViewSet) => V.avatar ? { cw: 72, ch: 100, ph: 58, sg: 16, gap: 27, rh: 138 } : { cw: 68, ch: 88, ph: 0, sg: 18, gap: 28, rh: 126 };
export interface Card { p: Person; x: number; y: number; h?: number } // h：吊线图里，每个人名字下面写到哪，长短不一样
export type Line = { x0: number; y0: number; x1: number; y1: number; by?: number }; // by：拐弯的那条横线在哪，没有就是直线
export type Dir = 'up' | 'down' | 'left' | 'right';
export interface Plus { dir: Dir; id: number; next: number; x: number; y: number } // next：两个人中间那个 ＋，右边挨着的是谁
export interface Layout { cards: Card[]; at: Record<number, Card>; lines: Line[]; plus: Plus[]; cw: number; ch: number; ph: number; rh: number; top: number; x0: number; y0: number; x1: number; y1: number }

interface Box { w: number; kw: number; uw: number; ks: Person[]; x: number; cx: number }
/** 一家一家往两边摊开：孩子在父母正下面，父母在孩子正中间。三张图都用它 */
export function spread(roots: Person[], kids: (p: Person) => Person[], unitW: (p: Person) => number, gap: number, left: number) {
  const box: Record<number, Box> = {};
  const measure = (p: Person): number => { const ks = kids(p), uw = unitW(p); let kw = 0; ks.forEach((k, i) => { kw += measure(k) + (i ? gap : 0); }); box[p.person_id] = { w: Math.max(uw, kw), kw, uw, ks, x: 0, cx: 0 }; return box[p.person_id].w; };
  const place = (p: Person, x0: number) => { const o = box[p.person_id]; let cx = x0 + o.w / 2;
    if (o.ks.length) { let x = x0 + (o.w - o.kw) / 2; o.ks.forEach(k => { place(k, x); x += box[k.person_id].w + gap; }); cx = (box[o.ks[0].person_id].cx + box[o.ks[o.ks.length - 1].person_id].cx) / 2; }
    o.x = Math.min(Math.max(cx - o.uw / 2, x0), x0 + o.w - o.uw); o.cx = o.x + o.uw / 2; };
  let x = left; for (const r of roots) { const w = measure(r); place(r, x); x += w + gap; }
  return { box, right: x - gap };
}
/** who：只画这些人 */
export function layout(b: Book, who: Set<number>, V: ViewSet): Layout {
  const { cw: CW, ch: CH, ph, sg: SG, gap: GAP, rh: RH } = sizeOf(V), mate = (p: Person) => { const m = b.mate(p); return m && who.has(m.person_id) ? m : undefined; };
  const { box } = spread(b.roots.filter(p => who.has(p.person_id)), p => inOrder(b.kids(p).filter(k => who.has(k.person_id)), V), p => mate(p) ? CW * 2 + SG : CW, GAP, V.gen_bar ? 56 : 18);
  const cards: Card[] = [], at: Record<number, Card> = {}, lines: Line[] = [], plus: Plus[] = [], rows: Record<number, { p: Person; x: number; w: number }[]> = {};
  const put = (p: Person, x: number, y: number) => { const c = { p, x, y }; cards.push(c); at[p.person_id] = c; };
  Object.keys(box).forEach(key => {
    const id = +key, p = b.byId[id], o = box[id], y = TOP + (p.gen - b.first) * RH, m = mate(p), px = o.cx, yb = y + CH, down = b.canAdd(p, 'down'), ys = down ? yb + PO + 8 : yb; // 线到下边的 ＋ 跟前就断开
    put(p, o.x, y); if (m) { put(m, o.x + CW + SG, y); lines.push({ x0: o.x + CW, y0: y + CH / 2, x1: o.x + CW + SG, y1: y + CH / 2 }); }
    (rows[y] ||= []).push({ p, x: o.x, w: o.uw });
    if (o.ks.length) { if (m) lines.push({ x0: px, y0: y + CH / 2, x1: px, y1: down ? yb + PO - 8 : yb }); o.ks.forEach(k => { const kx = box[k.person_id].x + CW / 2, ky = y + RH; lines.push(Math.abs(kx - px) < 1 ? { x0: px, y0: ys, x1: px, y1: ky } : { x0: px, y0: ys, x1: kx, y1: ky, by: yb + 21 }); }); }
    if (b.canAdd(p, 'up')) plus.push({ dir: 'up', id, next: 0, x: o.x + CW / 2, y: y - PO });
    if (down) plus.push({ dir: 'down', id, next: 0, x: px, y: yb + PO });
  });
  // 左右的 ＋：同一排里两家挨得近，两个 ＋ 会挤在一起，中间只留一个，归左边那位，也能给右边那位加配偶
  Object.keys(rows).forEach(y => { const us = rows[+y].sort((a, c) => a.x - c.x), my = +y + CH / 2, can = (p: Person) => b.canAdd(p, 'side'); us.forEach((u, i) => { const n = us[i + 1], gap = n ? n.x - u.x - u.w : 999, one = gap < 44, l = us[i - 1];
    if (can(u.p) && (!l || u.x - l.x - l.w >= 44)) plus.push({ dir: 'left', id: u.p.person_id, next: 0, x: u.x - PO, y: my });
    if (can(u.p)) plus.push({ dir: 'right', id: u.p.person_id, next: one ? n.p.person_id : 0, x: u.x + u.w + (one ? gap / 2 : PO), y: my }); }); });
  const xs = cards.map(c => c.x), ys = cards.map(c => c.y);
  return { cards, at, lines, plus, cw: CW, ch: CH, ph, rh: RH, top: TOP, x0: V.gen_bar ? 0 : Math.min(...xs) - 18, x1: Math.max(...xs) + CW + 18, y0: Math.min(...ys) - 18, y1: Math.max(...ys) + CH + 18 };
}
/** 点在 (x, y) 上的是谁：＋ 比卡片好点到，手指粗，范围比画的大 */
export function hit(L: Layout, x: number, y: number, far: boolean): { card?: Person; plus?: Plus } {
  if (!far) { const q = L.plus.find(q => { const w = q.dir === 'up' || q.dir === 'down' ? 22 : 13, h = w === 22 ? 12 : 24; return Math.abs(x - q.x) <= w && Math.abs(y - q.y) <= h; }); if (q) return { plus: q }; }
  const c = L.cards.find(c => x >= c.x && x <= c.x + L.cw && y >= c.y && y <= c.y + (c.h || L.ch)); return c ? { card: c.p } : {};
}
