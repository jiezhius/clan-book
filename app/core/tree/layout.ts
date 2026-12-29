// 族谱图的排布：每个人放在哪、连线怎么走、＋ 在哪。只在人变了、换视图时算一次，拖动缩放不重算
import { Book, Person } from '../rules/book';
export const CW = 72, CH = 100, PH = 58, SG = 16, GAP = 27, RH = CH + 38, TOP = 64, LEFT = 56, BAND = 38, PO = 7; // 卡片宽高、头像高、夫妻之间、两家之间、两代之间、上边、左边、字辈栏宽、＋ 离卡片
export interface Card { p: Person; x: number; y: number }
export type Line = { x0: number; y0: number; x1: number; y1: number; by?: number }; // by：拐弯的那条横线在哪；没有就是直线
export interface Plus { dir: string; id: string; next: string; x: number; y: number }
export interface Layout { cards: Card[]; at: Record<string, Card>; lines: Line[]; plus: Plus[]; x0: number; y0: number; x1: number; y1: number }

export function layout(b: Book, focus: string | null): Layout {
  const mate = (p: Person) => b.mate(p), unitW = (p: Person) => mate(p) ? CW * 2 + SG : CW;
  let kids = (p: Person) => b.kids(p);
  if (focus) { // 直系：通到他的祖辈、他的兄弟姐妹、他的子孙
    const f = b.blood(b.byId[focus]), next: Record<string, string> = {}, desc = new Set([f.id]);
    for (let q = f; q.father; q = b.byId[q.father]) next[q.father] = q.id;
    kids = p => { const all = b.kids(p); if (desc.has(p.id)) { all.forEach(k => desc.add(k.id)); return all; } return p.id === f.father ? all : next[p.id] ? all.filter(k => k.id === next[p.id]) : []; };
  }
  const box: Record<string, { w: number; kw: number; uw: number; ks: Person[]; x: number; cx: number }> = {};
  const measure = (p: Person): number => { const ks = kids(p), uw = unitW(p); let kw = 0; ks.forEach((k, i) => { kw += measure(k) + (i ? GAP : 0); }); box[p.id] = { w: Math.max(uw, kw), kw, uw, ks, x: 0, cx: 0 }; return box[p.id].w; };
  const place = (p: Person, x0: number) => { const o = box[p.id]; let cx = x0 + o.w / 2;
    if (o.ks.length) { let x = x0 + (o.w - o.kw) / 2; o.ks.forEach(k => { place(k, x); x += box[k.id].w + GAP; }); cx = (box[o.ks[0].id].cx + box[o.ks[o.ks.length - 1].id].cx) / 2; }
    o.x = Math.min(Math.max(cx - o.uw / 2, x0), x0 + o.w - o.uw); o.cx = o.x + o.uw / 2; };
  const root = b.byId[b.root]; measure(root); place(root, LEFT);
  const cards: Card[] = [], at: Record<string, Card> = {}, lines: Line[] = [], plus: Plus[] = [], rows: Record<number, { p: Person; x: number; w: number }[]> = {};
  const put = (p: Person, x: number, y: number) => { const c = { p, x, y }; cards.push(c); at[p.id] = c; };
  Object.keys(box).forEach(id => {
    const p = b.byId[id], o = box[id], y = TOP + (p.gen - 1) * RH, m = mate(p), px = o.cx, yb = y + CH, down = b.canAdd(p, 'down'), ys = down ? yb + PO + 8 : yb; // 线到下边的 ＋ 跟前就断开
    put(p, o.x, y); if (m) { put(m, o.x + CW + SG, y); lines.push({ x0: o.x + CW, y0: y + CH / 2, x1: o.x + CW + SG, y1: y + CH / 2 }); }
    (rows[y] ||= []).push({ p, x: o.x, w: o.uw });
    if (o.ks.length) { if (m) lines.push({ x0: px, y0: y + CH / 2, x1: px, y1: down ? yb + PO - 8 : yb }); o.ks.forEach(k => { const kx = box[k.id].x + CW / 2, ky = y + RH; lines.push(Math.abs(kx - px) < 1 ? { x0: px, y0: ys, x1: px, y1: ky } : { x0: px, y0: ys, x1: kx, y1: ky, by: yb + 21 }); }); }
    if (b.canAdd(p, 'up')) plus.push({ dir: 'up', id, next: '', x: o.x + CW / 2, y: y - PO });
    if (down) plus.push({ dir: 'down', id, next: '', x: px, y: yb + PO });
  });
  // 左右的 ＋：同一排里两家挨得近，两个 ＋ 会挤在一起，中间只留一个，归左边那位，也能给右边那位加配偶
  Object.keys(rows).forEach(y => { const us = rows[+y].sort((a, c) => a.x - c.x), my = +y + CH / 2; us.forEach((u, i) => { const n = us[i + 1], gap = n ? n.x - u.x - u.w : 999, one = gap < 44, l = us[i - 1];
    if (!l || u.x - l.x - l.w >= 44) plus.push({ dir: 'left', id: u.p.id, next: '', x: u.x - PO, y: my });
    plus.push({ dir: 'right', id: u.p.id, next: one ? n.p.id : '', x: u.x + u.w + (one ? gap / 2 : PO), y: my }); }); });
  const xs = cards.map(c => c.x), ys = cards.map(c => c.y);
  return { cards, at, lines, plus, x0: 0, x1: Math.max(...xs) + CW + 18, y0: Math.min(...ys) - 18, y1: Math.max(...ys) + CH + 18 };
}
/** 点在 (x, y) 上的是谁：＋ 比卡片好点到，手指粗，范围比画的大 */
export function hit(L: Layout, x: number, y: number, far: boolean): { card?: Person; plus?: Plus } {
  if (!far) { const q = L.plus.find(q => { const w = q.dir === 'up' || q.dir === 'down' ? 22 : 13, h = w === 22 ? 12 : 24; return Math.abs(x - q.x) <= w && Math.abs(y - q.y) <= h; }); if (q) return { plus: q }; }
  const c = L.cards.find(c => x >= c.x && x <= c.x + CW && y >= c.y && y <= c.y + CH); return c ? { card: c.p } : {};
}
