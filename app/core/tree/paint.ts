// 把族谱图的一块画到画布上。只用两边都有的画布功能；重复的头像、绿勾提前备成图，直接贴
import { Book, Person, worldNo } from '../rules/book';
import { callOf } from '../rules/kin';
import { BAND, Card, CH, CW, Layout, PH, RH, SG, TOP } from './layout';
import { ATLAS, picOf } from './atlas';
/** 画布上用到的功能就这些，多一个都要先在手机上验过 */
export interface Ctx {
  fillStyle: any; strokeStyle: any; lineWidth: number; font: string; textAlign: any; globalAlpha: number; lineCap: any;
  save(): void; restore(): void; scale(x: number, y: number): void; translate(x: number, y: number): void; beginPath(): void; closePath(): void; moveTo(x: number, y: number): void; lineTo(x: number, y: number): void;
  quadraticCurveTo(a: number, b: number, c: number, d: number): void; arc(x: number, y: number, r: number, a: number, b: number): void; fill(): void; stroke(): void; fillRect(x: number, y: number, w: number, h: number): void; clearRect(x: number, y: number, w: number, h: number): void;
  fillText(t: string, x: number, y: number): void; drawImage(i: any, a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number): void; setLineDash(a: number[]): void; clip(): void;
}
export const C = { line: '#544b3f', halo: 'rgba(250,245,234,.62)', rule: '#cfc6b2', card: 'rgba(255,251,242,.94)', dead: 'rgba(233,227,213,.95)', cardBd: '#d8ccb4', name: '#2b2520', nameDead: '#5f564b', sub: '#74685a', accent: '#a33a2c', plus: 'rgba(62,56,46,.62)' };
const HEI = '"Microsoft YaHei",-apple-system,"PingFang SC",sans-serif';
export interface Region { x: number; y: number; w: number; h: number; s: number } // 从树上的 (x, y) 开始，按 s 倍画，画布 w × h
export interface Pics { av: any; dot: any; yes: any; no: any; hall: any; face: Record<string, any> }
export const FAR = .7; // 比这还小，年份和称呼就看不清了：只留头像和大名字

function box(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
}
const SOFT = { card: .4, line: .7, face: .75 }; // 女儿的子女：不算世代，画浅一点
const life = (b: Book, p: Person) => { const y = b.born(p), d = b.died(p); return p.is_dead ? d ? `${y || ''}–${d}` : y ? `${y} 年生` : '已故' : y ? `${y} 年生` : ''; };

export function paint(c: Ctx, b: Book, L: Layout, r: Region, o: { years: boolean; fresh?: number }, im: Pics) {
  const s = r.s, far = s < FAR, x0 = r.x, y0 = r.y, x1 = r.x + r.w / s, y1 = r.y + r.h / s;
  c.save(); c.scale(s, s); c.translate(-r.x, -r.y); c.lineCap = 'round';
  // 每一代之间的虚线
  c.strokeStyle = C.rule; c.lineWidth = 1; c.setLineDash([2, 5]); c.beginPath();
  for (let i = 1; i < b.maxGen; i++) { const y = TOP + i * RH - 13; if (y > y0 && y < y1) { c.moveTo(x0, y); c.lineTo(x1, y); } }
  c.stroke(); c.setLineDash([]);
  // 连线：先描一道浅色衬边，压在深色的山上也看得清。女儿往下的画虚线
  const wire = (soft: boolean) => { c.beginPath();
    for (const l of L.lines) {
      if (!!l.soft !== soft || Math.max(l.x0, l.x1) < x0 || Math.min(l.x0, l.x1) > x1 || l.y1 < y0 || l.y0 > y1) continue;
      c.moveTo(l.x0, l.y0); if (l.by === undefined) { c.lineTo(l.x1, l.y1); continue; }
      const dx = Math.abs(l.x1 - l.x0) / 2, a = Math.min(8, dx, (l.by - l.y0) / 2), q = Math.min(8, dx, l.y1 - l.by), g = l.x1 > l.x0 ? 1 : -1;
      c.lineTo(l.x0, l.by - a); c.quadraticCurveTo(l.x0, l.by, l.x0 + g * a, l.by); c.lineTo(l.x1 - g * q, l.by); c.quadraticCurveTo(l.x1, l.by, l.x1, l.by + q); c.lineTo(l.x1, l.y1);
    }
    c.strokeStyle = C.halo; c.lineWidth = 4.5; c.stroke(); if (soft) c.setLineDash([3, 4]); c.strokeStyle = C.line; c.lineWidth = 1.2; c.stroke(); if (soft) c.setLineDash([]); };
  wire(false); wire(true);
  // 卡片：同一种样子的一次画完
  const see = L.cards.filter(k => k.x < x1 + 12 && k.x + CW > x0 - 12 && k.y < y1 + 12 && k.y + CH > y0 - 12), e = far ? (SG - 6) / 2 : 0, ey = far ? 4 : 0;
  const frame = (ks: Card[], fill: string, bd: string, w: number, soft = false) => { if (!ks.length) return; c.beginPath(); ks.forEach(k => box(c, k.x - e, k.y - ey, CW + e * 2, CH + ey * 2, 9)); c.fillStyle = fill; if (soft) c.globalAlpha = SOFT.card; c.fill(); if (soft) c.globalAlpha = SOFT.line; c.strokeStyle = bd; c.lineWidth = w; c.stroke(); c.globalAlpha = 1; };
  const isMe = (k: Card) => k.p.person_id === b.me, me = see.filter(isMe), rest = see.filter(k => !isMe(k)), soft = (k: Card) => k.p.kind === 5 && !isMe(k), line = rest.filter(k => !soft(k)), kin = rest.filter(soft);
  frame(line.filter(k => !k.p.is_dead), C.card, C.cardBd, 1); frame(line.filter(k => k.p.is_dead), C.dead, C.cardBd, 1); frame(me, C.card, C.accent, 2);
  frame(kin.filter(k => !k.p.is_dead), C.card, C.cardBd, 1, true); frame(kin.filter(k => k.p.is_dead), C.dead, C.cardBd, 1, true);
  // 头像
  for (const k of see) { const p = k.p, f = p.avatar_small && im.face[p.avatar_small]; if (soft(k)) c.globalAlpha = SOFT.face;
    if (far) { const X = k.x - 2, Y = k.y + CH / 2 - 22; if (f) { c.save(); c.beginPath(); c.arc(X + 22, Y + 22, 22, 0, 7); c.clip(); face(c, f, X, Y, 44, 44); c.restore(); } else if (im.dot) { const [i, j] = picOf(b, p), d = ATLAS.dot; c.drawImage(im.dot, i * d, j * d, d, d, X, Y, 44, 44); } }
    else if (f) { c.save(); c.beginPath(); box(c, k.x + 1, k.y + 1, CW - 2, PH + 10, 8); c.clip(); face(c, f, k.x, k.y, CW, PH); c.restore(); }
    else if (im.av) { const [i, j] = picOf(b, p), w = ATLAS.w, h = ATLAS.h; c.drawImage(im.av, i * w, j * h, w, h, k.x, k.y, CW, PH); } c.globalAlpha = 1; }
  c.textAlign = 'center';
  if (far) for (const k of see) { const p = k.p, t = [...p.name], n = t.length, big = n > 3 ? Math.floor(83 / n / 1.04) : 27, Y = k.y + CH / 2 - n * big * 1.04 / 2 + big * .87;
    c.fillStyle = isMe(k) ? C.accent : p.is_dead || soft(k) ? C.nameDead : C.name; c.font = `600 ${big}px ${HEI}`; t.forEach((z, i) => c.fillText(z, k.x + CW - 13, Y + i * big * 1.04)); }
  else {
    c.beginPath(); for (const k of see) { c.moveTo(k.x + 1, k.y + PH); c.lineTo(k.x + CW - 1, k.y + PH); } c.strokeStyle = C.cardBd; c.lineWidth = .8; c.stroke();
    for (const k of see) { const p = k.p, n = p.name.length; c.fillStyle = p.is_dead || soft(k) ? C.nameDead : C.name; c.font = `600 ${n > 3 ? Math.floor((CW - 6) / n) : 18}px ${HEI}`; c.fillText(p.name, k.x + CW / 2, k.y + 78); }
    for (const k of see) { const p = k.p, t = o.years ? life(b, p) : callOf(b, p); c.fillStyle = isMe(k) ? C.accent : p.is_dead ? C.nameDead : C.sub; c.font = `400 ${o.years ? 11.5 : t.length > 5 ? 11 : 12.5}px ${HEI}`; c.fillText(t, k.x + CW / 2, k.y + 93); }
    for (const k of see) { const p = k.p, t = p.is_dead ? null : p.status === 2 ? im.yes : b.canInvite(p) ? im.no : null; if (t) c.drawImage(t, 0, 0, 96, 96, k.x + CW - 19, k.y + PH - 19, 16, 16); if (p.is_dead && im.hall) c.drawImage(im.hall, 0, 0, 113, 96, k.x + CW - 21, k.y + 4, 17, 14.4); }
    // ＋：放大看时不跟着变大，线总是 1 个像素粗
    const z = Math.min(1, 1 / s) * 4; c.beginPath(); for (const q of L.plus) if (q.x > x0 - 9 && q.x < x1 + 9 && q.y > y0 - 9 && q.y < y1 + 9) { c.moveTo(q.x - z, q.y); c.lineTo(q.x + z, q.y); c.moveTo(q.x, q.y - z); c.lineTo(q.x, q.y + z); }
    c.strokeStyle = C.plus; c.lineWidth = 1 / s; c.stroke();
    for (const k of me) { c.beginPath(); box(c, k.x - 5, k.y - 7, 19, 15, 3); c.fillStyle = C.accent; c.fill(); c.fillStyle = '#fff'; c.font = `400 10.5px ${HEI}`; c.fillText('我', k.x + 4.5, k.y + 4.3); }
  }
  const nw = o.fresh && L.at[o.fresh]; if (nw) { c.beginPath(); box(c, nw.x - 4 - e, nw.y - 4 - ey, CW + 8 + e * 2, CH + 8 + ey * 2, 12); c.strokeStyle = C.accent; c.lineWidth = 2; c.globalAlpha = .55; c.stroke(); c.globalAlpha = 1; }
  c.restore(); return see.length;
}
/** 照片居中裁满，偏上取景，脸不容易被切掉 */
function face(c: Ctx, f: any, x: number, y: number, w: number, h: number) { const k = Math.min(f.width / w, f.height / h), W = w * k, H = h * k; c.drawImage(f, (f.width - W) / 2, (f.height - H) * .3, W, H, x, y, w, h); }
export const bandOf = (b: Book, far: boolean) => Array.from({ length: b.maxGen }, (_, i) => ({ y: TOP + i * RH, a: worldNo(i + 1) + '世', z: b.zi(b.first + i), far })).map(q => far ? { y: q.y, a: '', z: q.z || q.a.slice(0, -1), far } : q);
export { BAND };
