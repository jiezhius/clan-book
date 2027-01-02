// 吊线图：传统谱书的样子。竖排姓名，配偶写「配李氏」「适赵国栋」，外面一圈回纹版框。屏幕上看的、存成大单页的，都是这一份画法
import { Book, clanOf, isSomeone, Person, surOf, worldNo } from '../rules/book';
import { toHant } from '../rules/hant';
import { callOf } from '../rules/kin';
import { rankOf } from '../rules/order';
import { inOrder, ViewSet } from '../rules/view';
import { Card, Layout, spread } from './layout';
import type { Ctx, Region } from './paint';
import { THEMES } from './theme';

const HEI = '"Microsoft YaHei",-apple-system,"PingFang SC",sans-serif', RED = '#a33a2c', INK = '#2b2520', SUB = '#6f655a', LINE = '#5a4e44';
export const UW = 30, HTOP = 96, RIGHT = 26, GX = 32, HFAR = .75; // 一个名字占的宽，第一代的上边，右边留的空，「几世」那一栏的正中；缩到比 HFAR 还小，只留放大的名字
const step = (z: number) => Math.round(z * 1.12), left = (V: ViewSet) => V.gen_bar ? 50 : RIGHT;
/** print：印在纸上的。不写「我」和称呼，女儿的子女不印，名字上面加排行 */
export interface Hang extends Layout { V: ViewSet; W: number; H: number; big: number; print: boolean; ks: Record<number, Person[]> }

const wide = (s: string, one: number) => [...s].length * one;
const head = (b: Book) => clanOf(b.info).replace(/族谱$/, '') + '世系图';
const under = (b: Book) => { const r = b.roots[0], n = r.name.startsWith(b.info.surname) ? r.name.slice(b.info.surname.length) : r.name; return [b.info.hall_name, r.gender === 1 && !isSomeone(r.name) && n && `自始祖${n}公起`].filter(Boolean).join(' · '); };
export function hangLayout(b: Book, V: ViewSet, seen: Set<number>, print = false, gap = 10): Hang {
  const ks: Record<number, Person[]> = {}, kids = (p: Person) => ks[p.person_id] ||= inOrder(b.kids(p).filter(k => seen.has(k.person_id) && !(print && k.kind === 5)), V), ps: Person[] = [], walk = (p: Person) => { ps.push(p); kids(p).forEach(walk); }; b.roots.forEach(walk);
  const long = Math.max(3, ...ps.map(p => p.name.length)), rh = 44 + long * 20 + (print ? 28 : 0) + (V.spouse ? 40 : 0) + (V.sub === 'years' ? 72 : V.sub === 'kin' && !print ? 18 + 14 * Math.max(...ps.map(p => callOf(b, p).length)) : 0); // 行高跟着显示哪几样变
  const at = (l: number) => spread(b.roots, kids, () => UW, gap, l); let l = left(V), t = at(l); const w = t.right - l + RIGHT, pad = print ? 0 : Math.max(0, (Math.max(wide(head(b), 26) + 50, wide(under(b), 14) + 46) - w) / 2); if (pad) t = at(l += pad); // 人少的时候图很窄，两边补一样宽，标题才不会碰到边框
  const W = t.right + RIGHT + pad, H = HTOP + Math.max(b.maxGen, ...ps.map(p => b.world(p.gen))) * rh + 10, cards: Card[] = [], map: Record<number, Card> = {};
  const L: Hang = { V, W, H, ks, print, big: Math.min(30, Math.max(18, Math.floor((rh - 44) / long / 1.12))), cards, at: map, lines: [], plus: [], cw: UW, ch: rh, ph: 0, rh, top: HTOP, x0: 0, y0: 0, x1: W, y1: H };
  for (const p of ps) { const c: Card = { p, x: t.box[p.person_id].cx - UW / 2, y: HTOP + (b.world(p.gen) - 1) * rh }; c.h = low(b, L, c, false) + 6 - c.y; cards.push(c); map[p.person_id] = c; }
  return L;
}
const tr = (L: Hang, s: string) => L.V.font === 'hant' ? toHant(s) : s, cnYear = (y: number) => [...String(y)].map(d => '〇一二三四五六七八九'[+d]).join('');
const mateSay = (p: Person, m: Person) => p.gender === 1 ? `配${surOf(m.name)}氏` : `适${m.name}`;
/** 他名字下面一串东西写到哪。c 给了就顺手写上去 */
function low(b: Book, L: Hang, k: Card, far: boolean, c?: Ctx): number {
  const p = k.p, x = k.x + UW / 2, V = L.V, fs = far ? L.big : 18, me = !L.print && p.person_id === b.me, m = b.mate(p), down = (s: string, X: number, y: number, z: number, col: string, w = 400) => { if (!c) return; c.fillStyle = col; c.font = `${w} ${z}px ${HEI}`; [...s].forEach((q, i) => c.fillText(q, X, y + i * step(z))); };
  let y = k.y; if (L.print) { down(tr(L, rankOf(b, p)), x, y + 12, 12, SUB); y += step(12) * 2 + 2; }
  const y0 = y + fs - 2; down(tr(L, p.name), x, y0, fs, me ? RED : INK, 600); y = y0 + p.name.length * step(fs) - Math.round(fs * .7); if (far) return y;
  if (m && V.spouse) { const s = tr(L, mateSay(p, m)); down(s, x, y + 18, 12, !L.print && m.person_id === b.me ? RED : SUB); y += 18 + s.length * step(12) - 8; }
  const e = V.sub === 'years' ? b.born(p) : 0, d = b.died(p); if (e) { down('生' + cnYear(e), d ? x + 6.5 : x, y + 16, 10.5, SUB); if (d) down('卒' + cnYear(d), x - 6.5, y + 16, 10.5, SUB); y += 16 + 5 * step(10.5) - 6; } // 双行小注：右行生年，左行卒年
  if (V.sub === 'kin' && !L.print) { const s = tr(L, callOf(b, p)); down(s, x, y + 18, 12, RED); y += 18 + s.length * step(12) - 8; }
  return y;
}
/** 版框：外线、一圈回纹、内线，四角压一个「回」字方块 */
function border(c: Ctx, W: number, H: number, r: { x0: number; y0: number; x1: number; y1: number }, paper: string) {
  const edge = (x: number, y: number, w: number, h: number, l: number) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); c.strokeStyle = RED; c.lineWidth = l; c.stroke(); };
  edge(2, 2, W - 4, H - 4, 1.6); c.globalAlpha = .8; c.beginPath();
  const run = (len: number, f: (u: number, v: number) => [number, number]) => { const n = Math.max(1, Math.round(len / 12)), k = len / n / 12; for (let i = 0; i < n; i++) { const o = i * len / n, [ax, ay] = f(o + 6, 4); if (ax < r.x0 - 12 || ax > r.x1 + 12 || ay < r.y0 - 12 || ay > r.y1 + 12) continue;
    const go = (a: number[][]) => a.forEach(([u, v], j) => { const [x, y] = f(o + u * k, v); if (j) c.lineTo(x, y); else c.moveTo(x, y); }); go([[0, 7.5], [12, 7.5]]); go([[10, 7.5], [10, .5], [2, .5], [2, 5], [7.5, 5], [7.5, 3], [4.5, 3]]); } };
  run(W - 32, (u, v) => [16 + u, 5 + v]); run(W - 32, (u, v) => [16 + u, H - 5 - v]); run(H - 32, (u, v) => [5 + v, H - 16 - u]); run(H - 32, (u, v) => [W - 5 - v, 16 + u]); c.strokeStyle = RED; c.lineWidth = 1; c.stroke();
  for (const [x, y] of [[3, 3], [W - 15, 3], [3, H - 15], [W - 15, H - 15]]) { c.fillStyle = paper; c.fillRect(x, y, 12, 12); edge(x, y, 12, 12, 1); edge(x + 3.5, y + 3.5, 5, 5, 1); }
  c.globalAlpha = 1; edge(17, 17, W - 34, H - 34, .6);
}
/** 每一代那一栏写什么：几世、字辈 */
export const hangBand = (b: Book, L: Hang) => Array.from({ length: b.maxGen }, (_, i) => ({ y: L.top + i * L.rh, a: tr(L, worldNo(i + 1) + '世'), z: tr(L, b.zi(b.first + i)) }));

export function paintHang(c: Ctx, b: Book, L: Hang, r: Region, fresh = 0, W = L.W, H = L.H, paper = '#fbf7ee') { // W、H 比图大时（大单页），版框撑满整张纸，树放在正中
  const s = r.s, far = !L.print && s < HFAR, v = { x0: r.x, y0: r.y, x1: r.x + r.w / s, y1: r.y + r.h / s }, dx = (W - L.W) / 2, dy = (H - L.H) / 2, t = THEMES[L.V.bg];
  c.save(); c.scale(s, s); c.translate(-r.x, -r.y); c.textAlign = 'center'; c.lineCap = 'round';
  if (L.print) { c.fillStyle = paper; c.fillRect(0, 0, W, H); } else { c.fillStyle = t.sheet; c.globalAlpha = .9; c.fillRect(2, 2, W - 4, H - 4); c.globalAlpha = 1; } // 屏幕上垫一层纸，像挂在山前的卷轴
  border(c, W, H, v, L.print ? paper : '#f4eee2');
  const title = (q: string, y: number, z: number, gap: number, w: number, col: string) => { const a = [...tr(L, q)]; c.fillStyle = col; c.font = `${w} ${z}px ${HEI}`; const one = (ch: string) => /[·\s]/.test(ch) ? z * .4 : z, all = a.reduce((n, ch) => n + one(ch) + gap, -gap); let x = W / 2 - all / 2; for (const ch of a) { c.fillText(ch, x + one(ch) / 2, y); x += one(ch) + gap; } };
  title(head(b), far ? 58 : 50, far ? 30 : 20, 6, 600, INK); if (!far && under(b)) title(under(b), 72, 12, 2, 400, SUB);
  if (L.V.gen_bar) { c.strokeStyle = L.print ? '#e3d8c5' : t.rule; c.lineWidth = .8; c.beginPath(); for (let i = 0; i < b.maxGen; i++) { const y = L.top + i * L.rh + dy - 10; c.moveTo(17, y); c.lineTo(W - 17, y); } c.stroke();
    if (L.print) for (const q of hangBand(b, L)) { let y = q.y + dy + 16; c.fillStyle = '#5e4f3d'; c.font = `400 12px ${HEI}`; for (const ch of q.a) { c.fillText(ch, GX, y); y += step(12); } y += 7; c.fillStyle = RED; c.font = `600 16px ${HEI}`; for (const ch of q.z) { c.fillText(ch, GX, y); y += step(16); } } }
  c.translate(dx, dy); const see = L.cards.filter(k => { const ks = L.ks[k.p.person_id] || [], xs = ks.map(q => L.at[q.person_id].x), a = Math.min(k.x, ...xs) + dx, e = Math.max(k.x, ...xs) + UW + dx; return e > v.x0 && a < v.x1 && k.y + L.rh + 4 + dy > v.y0 && k.y + dy < v.y1; });
  c.beginPath(); for (const k of see) { const ks = L.ks[k.p.person_id] || []; if (!ks.length) continue; const x = k.x + UW / 2, y = k.y + L.rh - 18, xs = ks.map(q => L.at[q.person_id].x + UW / 2); c.moveTo(x, low(b, L, k, far) + 6); c.lineTo(x, y); c.moveTo(Math.min(x, ...xs), y); c.lineTo(Math.max(x, ...xs), y); xs.forEach(q => { c.moveTo(q, y); c.lineTo(q, k.y + L.rh + 2); }); }
  c.strokeStyle = LINE; c.lineWidth = 1.1; c.stroke(); for (const k of see) if (k.x + UW + dx > v.x0 && k.x + dx < v.x1) low(b, L, k, far, c);
  const n = fresh && L.at[fresh]; if (n) { c.beginPath(); c.moveTo(n.x - 2, n.y - 4); c.lineTo(n.x + UW + 2, n.y - 4); c.lineTo(n.x + UW + 2, n.y + n.h! + 2); c.lineTo(n.x - 2, n.y + n.h! + 2); c.closePath(); c.strokeStyle = RED; c.lineWidth = 2; c.globalAlpha = .55; c.stroke(); c.globalAlpha = 1; }
  c.restore(); return see.length;
}
/** 印成一整张：k 是纸的长边比短边。留白摊进各家之间；人多、比高还宽的自动横放 */
export function hangSheet(b: Book, V: ViewSet, seen: Set<number>, k: number) {
  let y = hangLayout(b, V, seen, true); const land = y.W > y.H, r = land ? 1 / k : k, n = (y.W - RIGHT - left(V) + 10) / (UW + 10), want = y.H / r;
  if (n > 1 && want > y.W) y = hangLayout(b, V, seen, true, 10 + Math.min(46, (want - y.W) / (n - 1)));
  const w = Math.max(y.W, y.H / r); return { L: y, w, h: w * r, land };
}
