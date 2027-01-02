// 管族谱图：镜头放哪、什么时候补画哪一块。画布三张：0 是整张图的小样，垫在最下面，拖得再快也不会空白；1、2 轮流画眼前这一块
import { Book, Person } from '../rules/book';
import { Platform, v } from '../platform';
import { bandOf, C, FAR, paint, Pics, Region } from './paint';
import { CH, CW, hit, layout, Layout, Plus } from './layout';

export interface Cam { s: number; tx: number; ty: number }
export interface Stat { frames: number; ms: number; max: number; slow: number; drags: number; sharp: number[]; draw: number[]; open: number }
export class TreeView {
  mode: 'all' | 'home' = 'home'; focus = 0; L!: Layout; cam: Cam = { s: 1, tx: 0, ty: 0 }; // focus：「我家」这张图看的是谁家，平常是我
  stat: Stat = { frames: 0, ms: 0, max: 0, slow: 0, drags: 0, sharp: [], draw: [], open: 0 };
  private pics: Pics = { av: null, dot: null, yes: null, no: null, hall: null, face: {} }; private n = 0; private out: any[] = []; private on = 1; private fresh = 0; private zoom = 0; private job = 0; private loaded = false; private homes: Record<number, Set<number>> = {};
  constructor(private P: Platform, public b: Book, private top: () => number, private low: () => number, private ev: { who(p: Person): void; plus(q: Plus, x: number, y: number): void; move(): void; rest(): void }) { this.focus = b.me; this.L = this.lay(); }

  /** 他家有哪些人，算过的留着 */
  home(id: number) { return this.homes[id] ||= this.b.home(id); }
  private lay() { return layout(this.b, this.mode === 'all' ? null : this.home(this.focus)); }
  private size() { const e = this.P.env; return { w: e.w, h: e.h - this.low(), top: this.top() }; }
  private send(m: object) { this.out.push({ ...m, n: ++this.n }); if (this.out.length > 8) this.out.shift(); this.P.send(this.out.slice()); } // 一起带上前几条：两次发得太近，微信只收得到后一次
  /** 第一次：把头像、绿勾这些图备好，再画 */
  open(done: () => void) {
    const im = this.pics, P = this.P; let left = 5; const ok = () => { if (--left) return; this.loaded = true; this.set('home', this.b.me); this.faces(); P.later(done, 0); };
    ([['av', 'avatars.png'], ['dot', 'avatars-dot.png'], ['yes', 'mark-yes.png'], ['no', 'mark-no.png'], ['hall', 'mark-hall0.png']] as const).forEach(([k, f]) => P.image(f, i => { im[k] = i; ok(); }));
  }
  /** 换成另一本，从头来 */
  reset(b: Book) { this.b = b; this.homes = {}; this.focus = b.me; if (this.loaded) { this.set('home', b.me); this.faces(); } }
  /** 取回了新的：重排，离屏幕正中最近的那位留在原地，别的跟着他 */
  update(b: Book) {
    const old = this.L, c = this.cam, z = this.size(), x = (z.w / 2 - c.tx) / c.s, y = ((z.top + z.h) / 2 - c.ty) / c.s, far = (k: { x: number; y: number }) => Math.hypot(k.x + CW / 2 - x, k.y + CH / 2 - y), near = old.cards.filter(k => b.byId[k.p.person_id]).sort((a, d) => far(a) - far(d))[0];
    this.b = b; this.homes = {}; if (!b.byId[this.focus]) this.focus = b.me; this.L = this.lay(); if (!this.loaded) return; this.box(false); const a = near && this.L.at[near.p.person_id]; c.s = Math.max(c.s, this.fit());
    if (near && a) { c.tx -= (a.x - near.x) * c.s; c.ty -= (a.y - near.y) * c.s; } this.send({ t: 'cam', ...c, anim: false }); this.draw(c); this.under(); this.faces();
  }
  /** 有人传过头像的，取回来再画一遍 */
  private faces() { const im = this.pics.face, b = this.b, want = b.people.map(p => p.avatar_small).filter((s): s is string => !!s && !(s in im)); let left = want.length; for (const s of want) { im[s] = null; this.P.image(s, i => { im[s] = i; if (!--left && this.b === b) { this.draw(this.cam); this.under(); } }); } }
  /** 整张图正好放下是多大 */
  private fit() { const z = this.size(), L = this.L; return Math.min(2, Math.max(.25, Math.min(1.1, z.w / (L.x1 - L.x0 + 10), (z.h - z.top) / (L.y1 - L.y0 + 20)))); }
  get whole() { return this.cam.s <= this.fit() * 1.02 && !(this.zoom && Math.abs(this.cam.s - this.zoom) < .005); }
  private box(fresh: boolean) { const z = this.size(), L = this.L; this.send({ t: 'box', box: { x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 }, vw: z.w, vh: this.P.env.h, top: z.top, dpr: this.P.env.dpr, least: this.fit(), fresh }); }
  private go(x: number, y: number, s: number, anim: boolean) { const z = this.size(); this.cam = { s, tx: z.w / 2 - x * s, ty: z.top + (z.h - z.top) / 2 - y * s }; this.send({ t: 'cam', ...this.cam, anim }); if (!anim) this.draw(this.cam); }
  /** 以某张卡片为中心，但不让画面露出树外的空白 */
  private around(id: number, s: number, anim: boolean) {
    const z = this.size(), L = this.L, k = L.at[id], hw = z.w / 2 / s, hh = (z.h - z.top) / 2 / s, cl = (q: number, a: number, c: number) => a > c ? (a + c) / 2 : Math.min(Math.max(q, a), c);
    this.go(cl(k.x + CW / 2, L.x0 + hw, L.x1 - hw), cl(k.y + CH / 2, L.y0 + hh, L.y1 - hh), s, anim);
  }
  set(mode: 'all' | 'home', focus: number, anim = false, center = focus) {
    this.mode = mode; this.focus = focus; this.L = this.lay(); this.zoom = 0; if (!this.loaded) return; this.box(true); const z = this.size(), L = this.L, f = this.fit();
    if (mode === 'all') this.around(center, Math.max(.75, f), anim);
    else { const w = z.w / (L.x1 - L.x0), s = Math.max(Math.min(1.1, f), Math.min(1.05, Math.max(.9, w))); if (f >= s) this.go((L.x0 + L.x1) / 2, (L.y0 + L.y1) / 2, s, anim); else this.around(center, s, anim); }
    this.under();
  }
  /** 看全图 ⇄ 定位到我和上下各一代 */
  toggle() {
    const L = this.L, b = this.b, z = this.size();
    if (!this.whole) { this.zoom = 0; const s = this.fit(); return this.go((L.x0 + L.x1) / 2, (L.y0 + L.y1) / 2, s, true); }
    if (!L.at[b.me]) return; // 正看着别人家，里面没有我
    const me = b.host(b.self), dad = b.par(me), core = [dad, me, ...b.kids(me)].filter((p): p is Person => !!p), all = [...core, ...b.sibs(me).filter(p => p !== me)];
    const frame = (ps: Person[]) => { const at = ps.flatMap(p => [p, b.mate(p)]).map(p => p && L.at[p.person_id]).filter((k): k is NonNullable<typeof k> => !!k), xs = at.map(k => k.x), ys = at.map(k => k.y), x0 = Math.min(...xs) - 18, x1 = Math.max(...xs) + CW + 18, y0 = Math.min(...ys) - 18, y1 = Math.max(...ys) + CH + 18, bw = 38;
      return [(x0 + x1 - bw) / 2, (y0 + y1) / 2, Math.min(1.6, z.w / (x1 - x0 + bw), (z.h - z.top) / (y1 - y0))]; };
    let f = frame(all); if (f[2] < 1.1) f = frame(core); this.zoom = Math.max(this.fit(), f[2]); this.go(f[0], f[1], this.zoom, true);
  }
  /** 加了一个人：重排，画面留在原地，新人在屏幕外就挪过去；圈一下让人看见。不在这张图上的，切到「全族」 */
  added(b: Book, id: number, shift: number): boolean {
    const old = this.L.at[shift]; this.b = b; this.homes = {}; this.L = this.lay(); const out = !this.L.at[id]; if (out) { this.mode = 'all'; this.L = this.lay(); } const L = this.L;
    this.box(false); const k = L.at[id], a = L.at[shift], z = this.size(), c = this.cam; c.s = Math.max(c.s, this.fit());
    if (old && a) { c.tx -= (a.x - old.x) * c.s; c.ty -= (a.y - old.y) * c.s; } // 他旁边那位在屏幕上不动
    const m = 18, l = (k.x - m) * c.s + c.tx, r = (k.x + CW + m) * c.s + c.tx, t = (k.y - m) * c.s + c.ty, d = (k.y + CH + m) * c.s + c.ty, x0 = 38 * c.s;
    this.fresh = id; this.send({ t: 'cam', ...c, anim: false }); this.draw(c); this.under();
    const dx = r > z.w ? z.w - r : l < x0 ? x0 - l : 0, dy = d > z.h - 20 ? z.h - 20 - d : t < z.top + 40 ? z.top + 40 - t : 0;
    if (dx || dy) this.P.later(() => { this.cam = { s: c.s, tx: c.tx + dx, ty: c.ty + dy }; this.send({ t: 'cam', ...this.cam, anim: true }); }, 60);
    this.P.later(() => { if (this.fresh === id) { this.fresh = 0; this.draw(this.cam); } }, 2600); return out;
  }
  resize() { this.set(this.mode, this.focus); }
  /** 动画还没走完、刚切回来时，再画一遍 */
  again() { if (this.loaded) this.draw(this.cam); }

  /** 眼前这一块往外多画一圈，顺着手指的方向多画一点。画布总面积不变：树不高的时候，省下来的都给左右 */
  private region(c: Cam, vx = 0, vy = 0): Region {
    const z = { ...this.size(), h: this.P.env.h }, L = this.L, dpr = Math.min(3, this.P.env.dpr), up = (q: number) => Math.ceil(q / 32) * 32, area = z.w * z.h * 2.24, h = Math.min(1365, up(Math.min(z.h * 1.4, (L.y1 - L.y0) * c.s))), w = Math.min(1365, up(Math.min(area / h, (L.x1 - L.x0) * c.s))), rw = w / c.s, rh = h / c.s;
    const one = (from: number, seen: number, all: number, a: number, e: number, vv: number) => { if (all >= e - a) return (a + e) / 2 - all / 2; const room = all - seen, far = Math.max(0, room / 2 - 40 / c.s), at = from - room / 2 - Math.max(-far, Math.min(far, vv * 260 / c.s)); return Math.min(Math.max(at, a), e - all); };
    const x = one(-c.tx / c.s, z.w / c.s, rw, L.x0, L.x1, vx), y = one(-c.ty / c.s, z.h / c.s, rh, L.y0, L.y1, vy), g = c.s * dpr;
    return { x: Math.round(x * g) / g, y: Math.round(y * g) / g, w, h, s: c.s };
  }
  private draw(c: Cam, vx = 0, vy = 0) {
    const P = this.P, r = this.region(c, vx, vy), i = this.on = 3 - this.on, job = ++this.job, t = Date.now();
    P.surface(i, r.w, r.h, x => { if (job !== this.job) return;
      paint(x, this.b, this.L, r, { years: this.mode === 'all', fresh: this.fresh }, this.pics);
      P.shown(i, () => { if (job !== this.job) return; this.stat.draw.push(Date.now() - t); if (!this.stat.open) this.stat.open = Date.now() - P.t0; this.band(r.s < FAR); this.send({ t: 'buf', i, b: r }); }); });
  }
  private under() { // 整张图的小样：画布最大只能 1365
    const P = this.P, L = this.L, w = L.x1 - L.x0, h = L.y1 - L.y0, s = Math.min(1, 1365 / w, 1365 / h), r = { x: L.x0, y: L.y0, w: Math.ceil(w * s), h: Math.ceil(h * s), s };
    P.later(() => { if (this.L !== L) return; P.surface(0, r.w, r.h, x => { paint(x, this.b, L, r, { years: true }, this.pics); P.shown(0, () => { if (this.L === L) this.send({ t: 'buf', i: 0, b: r }); }); }); }, 300);
  }
  private band(far: boolean) { this.P.show('band', v('bands', [v('mist'), ...bandOf(this.b, far).map(q => v('bd' + (far ? ' far' : ''), [!!q.a && v('ba', q.a), !!q.z && v('bz', q.z)], { s: `top:${q.y}px` }))])); }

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
