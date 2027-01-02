// 发给家人的图：从上往下一块块排，先算出多高，再画。红框是喜事，灰框是追思。底下都带小程序码，扫开是启动页，不带谁家的信息
import { Calls, NAME } from '../rules/meet';
import type { Root } from '../rules/roots';
import { ATLAS } from '../tree/atlas';
import { Ctx, HEI } from '../tree/paint';

export interface Poster {
  h: string; word: string; grey?: boolean; view?: boolean; foot: [string, string]; // view：底下衬着山和云
  lamps?: boolean; face?: { src: string; cell: [number, number] | null; name: string }; seal?: string; // cell：没传过头像的，默认头像在大图里第几格
  sub?: string; calls?: Calls; lines?: [string, string][]; day?: string[]; flowers?: boolean; story?: Root['line']; big?: boolean; // big：节日，标题大、上下留得多
}
export const WIDE = 354, PAD = 14; // 图按多宽排，跟弹框里看到的一样宽
const RED = '#a33a2c', INK = '#2b2520', SOFT = '#5c5248', BASE = '#f6ecd9', GREY = '#f1eee6';
/** 大概多宽：汉字一个字宽，字母数字半个多一点 */
const wide = (t: string, z: number) => [...t].reduce((s, c) => s + (/[ -~]/.test(c) ? .56 : 1), 0) * z;
export function wrap(t: string, z: number, w: number): string[] { const out: string[] = []; for (const row of t.split('\n')) { let s = ''; for (const c of row) { if (wide(s + c, z) > w && !/[，。、！？）」；：]/.test(c)) { out.push(s); s = ''; } s += c; } out.push(s); } return out; }

export function plan(p: Poster): { h: number; pics: string[]; draw(c: Ctx, im: any[]): void } {
  const todo: ((c: Ctx, pic: (f: string) => any) => void)[] = [], pics: string[] = [], W = WIDE, mid = W / 2, box = W - PAD * 2, dark = p.grey ? '#3d3a34' : RED; let y = p.big ? 46 : p.view ? 26 : 20;
  const need = (f: string) => { if (!pics.includes(f)) pics.push(f); return f; };
  /** 写一行：h 是行高，gap 是字和字之间多隔的 */
  const text = (t: string, x: number, top: number, h: number, z: number, col: string, o: { b?: boolean; at?: 'center' | 'right'; gap?: number } = {}) => todo.push(c => { c.fillStyle = col; c.font = `${o.b ? '600 ' : ''}${z}px ${HEI}`; const base = top + h / 2 + z * .35; if (!o.gap) { c.textAlign = o.at || 'left'; c.fillText(t, x, base); return; }
    const a = [...t], all = a.length * z + (a.length - 1) * o.gap; c.textAlign = 'center'; a.forEach((ch, i) => c.fillText(ch, x - all / 2 + z / 2 + i * (z + o.gap!), base)); });
  const fill = (col: string, x: number, top: number, w: number, h: number) => todo.push(c => { c.fillStyle = col; c.fillRect(x, top, w, h); });
  const image = (f: string, x: number, top: number, w: number, h: number) => { need(f); todo.push((c, pic) => { const m = pic(f); if (m) c.drawImage(m, 0, 0, m.width, m.height, x, top, w, h); }); };

  // ---------- 底和边框 ----------
  const ground = (c: Ctx, pic: (f: string) => any, H: number) => {
    c.fillStyle = p.grey ? GREY : BASE; c.fillRect(0, 0, W, H); const m = pic(back), rgb = p.grey ? '241,238,230' : '246,236,217';
    if (m) { const k = Math.max(W / m.width, H / m.height), w = W / k, h = H / k; c.drawImage(m, (m.width - w) / 2, (m.height - h) * (p.big ? .92 : 1), w, h, 0, 0, W, H); }
    if (p.view) { const g = c.createLinearGradient(0, 0, 0, H); for (const [at, a] of p.big ? [[0, .96], [.3, .96], [.62, .11], [.84, .88], [1, .88]] : [[0, 1], [.44, 1], [.78, .6], [1, .9]]) g.addColorStop(at, `rgba(${rgb},${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    c.lineWidth = 1; for (const [d, col] of [[.5, p.grey ? '#8b857b' : '#c9553f'], [6.5, p.grey ? 'rgba(70,66,58,.4)' : 'rgba(163,58,44,.45)']] as [number, string][]) { c.strokeStyle = col; c.beginPath(); c.moveTo(d, d); c.lineTo(W - d, d); c.lineTo(W - d, H - d); c.lineTo(d, H - d); c.closePath(); c.stroke(); }
  };
  const back = need(!p.view ? 'bg-paper.jpg' : p.grey ? 'bg-cloud.jpg' : 'bg-dawn.jpg');

  // ---------- 最上面：灯笼、头像、姓 ----------
  if (p.lamps) { image('lamp.png', 20, 0, 46, 61); image('lamp.png', W - 66, 0, 46, 61); image('logo.png', mid - 30, 20, 60, 55.5); y = 80; }
  if (p.face) { const f = p.face, cy = y + 50; need(f.src); todo.push((c, pic) => { c.fillStyle = '#fffbf3'; c.beginPath(); c.arc(mid, cy, 45, 0, 7); c.fill(); const m = pic(f.src); if (m) { c.save(); c.beginPath(); c.arc(mid, cy, 42, 0, 7); c.clip(); const k = Math.min(m.width, m.height), s = ATLAS.h; if (f.cell) c.drawImage(m, f.cell[0] * ATLAS.w + (ATLAS.w - s) / 2, f.cell[1] * ATLAS.h + 2, s, s - 2, mid - 42, cy - 42, 84, 84); else c.drawImage(m, (m.width - k) / 2, (m.height - k) * .3, k, k, mid - 42, cy - 42, 84, 84); c.restore(); }
      c.strokeStyle = p.grey ? 'rgba(70,66,58,.5)' : 'rgba(163,58,44,.55)'; c.lineWidth = 1.5; c.beginPath(); c.arc(mid, cy, 45.2, 0, 7); c.stroke(); }); y += 96; text(f.name, mid, y + 8, 28, 20, INK, { b: true, gap: 2 }); y += 36; }
  if (p.seal) { const s = p.seal, t = y; fill(RED, mid - 32, t, 64, 64); text(s, mid, t, 64, 40, '#f7f0e2', { b: true, at: 'center' }); y += 64; }

  // ---------- 标题、祝福的话 ----------
  const z = p.big ? 36 : 24; y += 8; text(p.h, mid, y, z * 1.4, z, dark, { b: true, gap: p.big ? 8 : 4 }); y += z * 1.4 + 4;
  for (const t of wrap(p.word, 18, box - 10)) { text(t, mid, y, 26, 18, p.grey ? '#3d3a34' : '#8a3324', { b: true, gap: 1 }); y += 26; }
  if (p.sub) { y += 10; text(p.sub, mid, y, 20, 14, SOFT, { at: 'center' }); y += 20; }

  // ---------- 正文 ----------
  if (p.lines && p.lines.length) { const em = 69, rows = p.lines.map(([t, s]) => [t, wrap(s, 15, box - em - 6)] as const), w = em + Math.max(...rows.flatMap(r => r[1].map(s => wide(s, 15)))), x = mid - w / 2; y += 12; for (const [t, ss] of rows) { text(t, x, y, 25.5, 15, '#6b6055'); for (const s of ss) { text(s, x + em, y, 25.5, 15, INK); y += 25.5; } } }
  if (p.day) { y += 10; for (const t of p.day) { text(t, mid, y, 25.6, 16, INK, { at: 'center' }); y += 25.6; } }
  if (p.flowers) { y += 26; const t = y; need('flower.png'); todo.push((c, pic) => { const m = pic('flower.png'); if (!m) return; const one = (x: number, w: number, h: number, a: number, flip: number) => { c.save(); c.translate(x, t + 117); c.scale(flip, 1); c.rotate(a); c.drawImage(m, 0, 0, m.width, m.height, -w / 2, -h, w, h); c.restore(); }; one(mid - 46, 62, 88, -.227, 1); one(mid + 46, 62, 88, -.227, -1); one(mid, 82, 117, 0, 1); }); y += 113; }
  if (p.story) { y += 14; const n = p.story.length; p.story.forEach((q, i) => { const top = y, x = PAD + 74; text(q.t, PAD + 48, y, 24, 15, RED, { b: true, at: 'right' }); if (q.w) { text(q.w, x, y, 22, 14.5, INK, { b: true }); y += 22; } for (const s of wrap(q.p, 14.5, W - PAD - x)) { text(s, x, y, 23.2, 14.5, INK); y += 23.2; } y += 9;
    const end = y; todo.push(c => { c.fillStyle = RED; c.beginPath(); c.arc(PAD + 59, top + 12, 4.5, 0, 7); c.fill(); if (i < n - 1) { c.fillStyle = 'rgba(163,58,44,.35)'; c.fillRect(PAD + 58.5, top + 20, 1, end - top - 15); } }); }); }
  if (p.calls) { const d = p.calls, one = !d.kids, a = PAD, cw = box / (one ? 2.4 : 3.4), k = one ? 1.4 : 1.2, c1 = a + cw + cw * k / 2, c2 = a + cw + cw * k * 1.5; y += 14; fill(RED, a, y, box, 32); text('姓名', a + 10, y, 32, 14.5, '#fff', { b: true }); text(d.who + '叫', c1, y, 32, 14.5, '#fff', { b: true, at: 'center' }); if (!one) text('孩子叫', c2, y, 32, 14.5, '#fff', { b: true, at: 'center' }); y += 32;
    const say = (t: string, x: number, top: number, h: number) => text(t || '—', x, top, h, t === NAME || !t ? 14 : 16.5, t === NAME || !t ? '#6f655a' : INK, { b: t !== NAME && !!t, at: 'center' });
    for (const s of d.parts) { fill('rgba(163,58,44,.07)', a, y, box, 28); text(s.name, a + 10, y, 28, 14.5, RED, { b: true }); if (s.side) text(s.side, a + 18 + wide(s.name, 14.5), y, 28, 13, RED); y += 28;
      s.rows.forEach((r, i) => { const many = r.kids.length > 1, h = many ? r.kids.length * 20 + 6 : 31; if (i) fill('rgba(163,58,44,.16)', a, y, box, 1); text(r.name, a + 10, y, h, 15.5, INK); say(r.me, c1, y, h); if (!many && r.kids[0]) say(r.kids[0].say, c2, y, h); else r.kids.forEach((q, j) => text(q.who + (q.say === NAME ? '' : '叫') + (q.say || '—'), c2, y + 3 + j * 20, 20, 13.5, INK, { at: 'center' })); y += h; }); } }

  // ---------- 小程序码 ----------
  { const z = 62, tw = Math.max(wide(p.foot[0], 15), wide(p.foot[1], 13.5)), x = mid - (z + 12 + tw) / 2; y += p.big ? 88 : 18; if (!p.big) fill(p.grey ? 'rgba(70,66,58,.25)' : 'rgba(163,58,44,.25)', PAD, y, box, 1); y += 14; image(p.grey ? 'code-grey.png' : 'code.png', x, y, z, z); text(p.foot[0], x + z + 12, y + 9, 22, 15, INK, { b: true }); text(p.foot[1], x + z + 12, y + 32, 20, 13.5, SOFT); y += z + 16; }
  const H = Math.ceil(y); return { h: H, pics, draw(c, im) { const pic = (f: string) => im[pics.indexOf(f)]; ground(c, pic, H); todo.forEach(f => f(c, pic)); } };
}
