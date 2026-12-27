// 管族谱图：镜头放哪、什么时候补画哪一块。画布三张：0 是整张图的小样，垫在最下面，拖得再快也不会空白；1、2 轮流画眼前这一块
import { Book, Person } from '../rules/book';
import { Platform, v } from '../platform';
import { bandOf, C, FAR, paint, Pics, Region } from './paint';
import { CH, CW, hit, layout, Layout, Plus } from './layout';

export interface Cam { s: number; tx: number; ty: number }
export interface Stat { frames: number; ms: number; max: number; slow: number; drags: number; sharp: number[]; draw: number[]; open: number; cards: number }
export class TreeView {
  mode: 'all' | 'focus' = 'all'; focus = ''; L!: Layout; cam: Cam = { s: 1, tx: 0, ty: 0 };
  stat: Stat = { frames: 0, ms: 0, max: 0, slow: 0, drags: 0, sharp: [], draw: [], open: 0, cards: 0 };
  private pics: Pics = { av: null, dot: null, yes: null, no: null, hall: null, face: {} }; private n = 0; private out: any[] = []; private on = 1; private fresh = ''; private far: boolean | null = null; private zoom = 0; private job = 0;
  constructor(private P: Platform, public b: Book, private top: () => number, private ev: { who(p: Person): void; plus(q: Plus, x: number, y: number): void; move(): void; rest(): void }) { this.L = layout(b, null); }

  private size() { const e = this.P.env; return { w: e.w, h: e.h, top: this.top() }; }
  private send(m: object) { this.out.push({ ...m, n: ++this.n }); if (this.out.length > 8) this.out.shift(); this.P.send(this.out.slice()); } // 一起带上前几条：两次发得太近，微信只收得到后一次
  open(done: () => void) {
    const im = this.pics, P = this.P; let left = 5; const ok = () => { if (--left) return; this.set('all', '', false, this.b.me); P.later(done, 0); };
    ([['av', 'avatars.png'], ['dot', 'avatars-dot.png'], ['yes', 'mark-yes.png'], ['no', 'mark-no.png'], ['hall', 'mark-hall0.png']] as const).forEach(([k, f]) => P.image(f, i => { im[k] = i; ok(); }));
  }
  /** 整张图正好放下是多大 */
  private fit() { const z = this.size(), L = this.L; return Math.min(2, Math.max(.25, Math.min(1.1, z.w / (L.x1 - L.x0 + 10), (z.h - z.top) / (L.y1 - L.y0 + 20)))); }
  get whole() { return this.cam.s <= this.fit() * 1.02 && !(this.zoom && Math.abs(this.cam.s - this.zoom) < .005); }
  private box(fresh: boolean) { const z = this.size(), L = this.L; this.send({ t: 'box', box: { x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 }, vw: z.w, vh: z.h, top: z.top, dpr: this.P.env.dpr, least: this.fit(), fresh }); }
  private go(x: number, y: number, s: number, anim: boolean) { const z = this.size(); this.cam = { s, tx: z.w / 2 - x * s, ty: z.top + (z.h - z.top) / 2 - y * s }; this.send({ t: 'cam', ...this.cam, anim }); if (!anim) this.draw(this.cam); }
  /** 以某张卡片为中心，但不让画面露出树外的空白 */
  private around(id: string, s: number, anim: boolean) {
    const z = this.size(), L = this.L, k = L.at[id], hw = z.w / 2 / s, hh = (z.h - z.top) / 2 / s, cl = (q: number, a: number, c: number) => a > c ? (a + c) / 2 : Math.min(Math.max(q, a), c);
    this.go(cl(k.x + CW / 2, L.x0 + hw, L.x1 - hw), cl(k.y + CH / 2, L.y0 + hh, L.y1 - hh), s, anim);
  }
  set(mode: 'all' | 'focus', focus: string, anim = false, center = focus) {
    this.mode = mode; this.focus = focus; this.L = layout(this.b, mode === 'all' ? null : focus); this.zoom = 0; this.box(true); const z = this.size(), L = this.L, f = this.fit();
    if (mode === 'all') this.around(center, Math.max(.75, f), anim);
    else { const w = z.w / (L.x1 - L.x0), s = Math.max(Math.min(1.1, f), Math.min(1.05, Math.max(.9, w))); if (f >= s) this.go((L.x0 + L.x1) / 2, (L.y0 + L.y1) / 2, s, anim); else this.around(focus, s, anim); }
    this.under();
  }
  /** 看全图 ⇄ 定位到我和上下各一代 */
  toggle() {
    const L = this.L, b = this.b, z = this.size();
    if (!this.whole) { this.zoom = 0; const s = this.fit(); return this.go((L.x0 + L.x1) / 2, (L.y0 + L.y1) / 2, s, true); }
    const me = b.blood(b.byId[b.me]), dad = b.dad(me), core = [dad, me, ...b.kids(me)].filter((p): p is Person => !!p), all = [...core, ...b.sibs(me).filter(p => p !== me)];
    const frame = (ps: Person[]) => { const at = ps.flatMap(p => [p, b.mate(p)]).map(p => p && L.at[p.id]).filter((k): k is NonNullable<typeof k> => !!k), xs = at.map(k => k.x), ys = at.map(k => k.y), x0 = Math.min(...xs) - 18, x1 = Math.max(...xs) + CW + 18, y0 = Math.min(...ys) - 18, y1 = Math.max(...ys) + CH + 18, bw = 38;
      return [(x0 + x1 - bw) / 2, (y0 + y1) / 2, Math.min(1.6, z.w / (x1 - x0 + bw), (z.h - z.top) / (y1 - y0))]; };
    let f = frame(all); if (f[2] < 1.1) f = frame(core); this.zoom = Math.max(this.fit(), f[2]); this.go(f[0], f[1], this.zoom, true);
  }
  /** 加了一个人：重排，画面留在原地，新人在屏幕外就挪过去；圈一下让人看见 */
  added(id: string, shift: string): string {
    const old = this.L.at[shift], show = (m: 'all' | 'focus') => layout(this.b, m === 'all' ? null : this.focus); let L = show(this.mode), say = '';
    if (!L.at[id]) { L = show('all'); this.mode = 'all'; say = '，在「全族」里'; }
    this.L = L; this.box(false); const k = L.at[id], a = L.at[shift], z = this.size(), c = this.cam; c.s = Math.max(c.s, this.fit());
    if (old && a) { c.tx -= (a.x - old.x) * c.s; c.ty -= (a.y - old.y) * c.s; } // 他旁边那位在屏幕上不动
    const m = 18, l = (k.x - m) * c.s + c.tx, r = (k.x + CW + m) * c.s + c.tx, t = (k.y - m) * c.s + c.ty, d = (k.y + CH + m) * c.s + c.ty, x0 = 38 * c.s;
    this.fresh = id; this.send({ t: 'cam', ...c, anim: false }); this.draw(c); this.under();
    const dx = r > z.w ? z.w - r : l < x0 ? x0 - l : 0, dy = d > z.h - 20 ? z.h - 20 - d : t < z.top + 40 ? z.top + 40 - t : 0;
    if (dx || dy) this.P.later(() => { this.cam = { s: c.s, tx: c.tx + dx, ty: c.ty + dy }; this.send({ t: 'cam', ...this.cam, anim: true }); }, 60);
    this.P.later(() => { if (this.fresh === id) { this.fresh = ''; this.draw(this.cam); } }, 2600); return say;
  }
  resize() { this.set(this.mode, this.focus, false, this.focus || this.b.me); }
  face(src: string, ok: () => void) { this.P.image(src, i => { this.pics.face[src] = i; ok(); }); }

  /** 眼前这一块往外多画一圈，顺着手指的方向多画一点。画布总面积不变：树不高的时候，省下来的都给左右 */
  private region(c: Cam, vx = 0, vy = 0): Region {
    const z = this.size(), L = this.L, dpr = Math.min(3, this.P.env.dpr), up = (q: number) => Math.ceil(q / 32) * 32, area = z.w * z.h * 2.24, h = Math.min(1365, up(Math.min(z.h * 1.4, (L.y1 - L.y0) * c.s))), w = Math.min(1365, up(Math.min(area / h, (L.x1 - L.x0) * c.s))), rw = w / c.s, rh = h / c.s;
    const one = (from: number, seen: number, all: number, a: number, e: number, vv: number) => { if (all >= e - a) return (a + e) / 2 - all / 2; const room = all - seen, far = Math.max(0, room / 2 - 40 / c.s), at = from - room / 2 - Math.max(-far, Math.min(far, vv * 260 / c.s)); return Math.min(Math.max(at, a), e - all); };
    const x = one(-c.tx / c.s, z.w / c.s, rw, L.x0, L.x1, vx), y = one(-c.ty / c.s, z.h / c.s, rh, L.y0, L.y1, vy), g = c.s * dpr;
    return { x: Math.round(x * g) / g, y: Math.round(y * g) / g, w, h, s: c.s };
  }
  private draw(c: Cam, vx = 0, vy = 0) {
    const P = this.P, r = this.region(c, vx, vy), i = this.on = 3 - this.on, job = ++this.job, t = Date.now();
    P.surface(i, r.w, r.h, x => { if (job !== this.job) return;
      this.stat.cards = paint(x, this.b, this.L, r, { all: this.mode === 'all', focus: this.focus, fresh: this.fresh }, this.pics);
      P.shown(i, () => { if (job !== this.job) return; this.stat.draw.push(Date.now() - t); if (!this.stat.open) this.stat.open = Date.now() - P.t0; this.band(r.s < FAR); this.send({ t: 'buf', i, b: r }); }); });
  }
  private under() { // 整张图的小样：画布最大只能 1365
    const P = this.P, L = this.L, w = L.x1 - L.x0, h = L.y1 - L.y0, s = Math.min(1, 1365 / w, 1365 / h), r = { x: L.x0, y: L.y0, w: Math.ceil(w * s), h: Math.ceil(h * s), s };
    P.later(() => { if (this.L !== L) return; P.surface(0, r.w, r.h, x => { paint(x, this.b, L, r, { all: true, focus: null }, this.pics); P.shown(0, () => { if (this.L === L) this.send({ t: 'buf', i: 0, b: r }); }); }); }, 300);
  }
  private band(far: boolean) { this.far = far; this.P.show('band', v('bands', [v('mist'), ...bandOf(this.b, far).map(q => v('bd' + (far ? ' far' : ''), [!!q.a && v('ba', q.a), !!q.z && v('bz', q.z)], { s: `top:${q.y}px` }))])); }

  on1(m: any) {
    const S = this.stat;
    if (m.t === 'need') { this.cam = { s: m.s, tx: m.tx, ty: m.ty }; this.draw(this.cam, m.vx, m.vy); }
    else if (m.t === 'move') this.ev.move();
    else if (m.t === 'rest') { this.cam = { s: m.s, tx: m.tx, ty: m.ty }; if (m.hand && m.n > 5) { S.frames += m.n; S.ms += m.ms; S.max = Math.max(S.max, m.max); S.slow += m.slow; S.drags++; } this.ev.rest(); }
    else if (m.t === 'sharp') S.sharp.push(m.ms);
    else if (m.t === 'tap') { this.cam = { s: m.s, tx: m.tx, ty: m.ty }; const h = hit(this.L, (m.x - m.tx) / m.s, (m.y - m.ty) / m.s, m.s < FAR); if (h.plus) this.ev.plus(h.plus, h.plus.x * m.s + m.tx, h.plus.y * m.s + m.ty); else if (h.card) this.ev.who(h.card); }
  }
}
export { C };
