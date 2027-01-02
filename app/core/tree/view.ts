// 管族谱图：镜头放哪、什么时候补画哪一块。画布三张：0 是整张图的小样，垫在最下面，拖得再快也不会空白；1、2 轮流画眼前这一块
import { Book, Person } from '../rules/book';
import { Platform, v } from '../platform';
import { seenOf, ViewSet } from '../rules/view';
import { Hang, hangBand, hangLayout, HFAR, paintHang } from './hang';
import { BAND, Card, hit, layout, Layout, Plus } from './layout';
import { THEMES } from './theme';
import { bandOf, Ctx, FAR, paint, Pics, Region } from './paint';

export type Mode = 'home' | 'all' | 'hang'; // 我家、全族、吊线图
export interface Cam { s: number; tx: number; ty: number }
export interface Stat { frames: number; ms: number; max: number; slow: number; drags: number; sharp: number[]; draw: number[]; open: number }
export class TreeView {
  mode: Mode = 'home'; focus = 0; L!: Layout; cam: Cam = { s: 1, tx: 0, ty: 0 }; // focus：「我家」这张图看的是谁家，平常是我
  stat: Stat = { frames: 0, ms: 0, max: 0, slow: 0, drags: 0, sharp: [], draw: [], open: 0 };
  private pics: Pics = { av: null, dot: null, yes: null, no: null, face: {} }; private n = 0; private out: any[] = []; private on = 1; private fresh = 0; private zoom = 0; private job = 0; private loaded = false; private homes: Record<number, Set<number>> = {}; private shows: Set<number> | null = null;
  constructor(private P: Platform, public b: Book, public V: ViewSet, private top: () => number, private low: () => number, private ev: { who(p: Person): void; plus(q: Plus, x: number, y: number): void; move(): void; rest(): void }) { this.focus = b.me; this.L = this.lay(); }

  /** 画出来的有谁，按显示设置来；他家有谁，是在这里面再挑。算过的留着 */
  get seen() { return this.shows ||= seenOf(this.b, this.V); }
  home(id: number) { return this.homes[id] ||= new Set([...this.b.home(id)].filter(i => this.seen.has(i))); }
  private forget() { this.homes = {}; this.shows = null; }
  private get hang() { return this.mode === 'hang'; }
  private get far() { return this.hang ? HFAR : FAR; }
  private lay(): Layout { return this.hang ? hangLayout(this.b, this.V, this.seen) : layout(this.b, this.mode === 'all' ? this.seen : this.home(this.focus), this.V); }
  /** 他在图上的位置。设置里关掉了配偶、女儿的子女，自己可能不在图上，就看他爱人、他家最近的长辈 */
  private card(id: number): Card { const b = this.b, at = this.L.at; let p: Person | undefined = b.byId[id]; while (p) { const k = at[p.person_id] || at[b.host(p).person_id]; if (k) return k; p = b.par(p); } return this.L.cards[0]; }
  private size() { const e = this.P.env; return { w: e.w, h: e.h - this.low(), top: this.top() }; }
  private send(m: object) { this.out.push({ ...m, n: ++this.n }); if (this.out.length > 8) this.out.shift(); this.P.send(this.out.slice()); } // 一起带上前几条：两次发得太近，微信只收得到后一次
  /** 第一次：把头像、绿勾这些图备好，再画 */
  open(done: () => void) {
    const im = this.pics, P = this.P; let left = 4; const ok = () => { if (--left) return; this.loaded = true; this.set('home', this.b.me); this.faces(); P.later(done, 0); };
    ([['av', 'avatars.png'], ['dot', 'avatars-dot.png'], ['yes', 'mark-yes.png'], ['no', 'mark-no.png']] as const).forEach(([k, f]) => P.image(f, i => { im[k] = i; ok(); }));
  }
  /** 换成另一本，从头来 */
  reset(b: Book, stay = false) { this.b = b; this.forget(); this.focus = b.me; if (this.loaded) { this.set(stay ? this.mode : 'home', b.me); this.faces(); } }
  /** 取回了新的：重排，离屏幕正中最近的那位留在原地，别的跟着他 */
  update(b: Book) {
    const old = this.L, c = this.cam, z = this.size(), x = (z.w / 2 - c.tx) / c.s, y = ((z.top + z.h) / 2 - c.ty) / c.s, far = (k: { x: number; y: number }) => Math.hypot(k.x + old.cw / 2 - x, k.y + old.ch / 2 - y), near = old.cards.filter(k => b.byId[k.p.person_id]).sort((a, d) => far(a) - far(d))[0];
    this.b = b; this.forget(); if (!b.byId[this.focus]) this.focus = b.me; this.L = this.lay(); if (!this.loaded) return; this.box(false); const a = near && this.L.at[near.p.person_id]; c.s = Math.max(c.s, this.fit());
    if (near && a) { c.tx -= (a.x - near.x) * c.s; c.ty -= (a.y - near.y) * c.s; } this.send({ t: 'cam', ...c, anim: false }); this.draw(c); this.under(); this.faces();
  }
  /** 改了显示设置：跟取回新的一样，画面留在原地 */
  look(V: ViewSet) { this.V = V; this.forget(); if (!this.seen.has(this.b.host(this.b.byId[this.focus]).person_id)) this.focus = this.b.me; this.update(this.b); }
  /** 能画的地方变大变小了（进全屏、退全屏），图停在原地 */
  frame() { if (!this.loaded) return; this.box(false); this.cam.s = Math.max(this.cam.s, this.fit()); this.send({ t: 'cam', ...this.cam, anim: false }); this.draw(this.cam); }
  /** 有人传过头像的，取回来再画一遍 */
  private faces() { const im = this.pics.face, b = this.b, want = b.people.map(p => p.avatar_small).filter((s): s is string => !!s && !(s in im)); let left = want.length; for (const s of want) { im[s] = null; this.P.image(s, i => { im[s] = i; if (!--left && this.b === b) { this.draw(this.cam); this.under(); } }); } }
  /** 整张图正好放下是多大 */
  private fit() { const z = this.size(), L = this.L; if (this.hang) return Math.min(2, Math.max(.25, Math.min(1.3, z.w / (L.x1 + 6), (z.h - z.top) / (L.y1 + 8)))); return Math.min(2, Math.max(.25, Math.min(1.1, z.w / (L.x1 - L.x0 + 10), (z.h - z.top) / (L.y1 - L.y0 + 20)))); }
  get whole() { return this.cam.s <= this.fit() * 1.02 && !(this.zoom && Math.abs(this.cam.s - this.zoom) < .005); }
  private box(fresh: boolean) { const z = this.size(), L = this.L; this.send({ t: 'box', box: { x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 }, vw: z.w, vh: this.P.env.h, top: z.top, dpr: this.P.env.dpr, least: this.fit(), fresh, stick: this.hang ? L.x1 - 80 : 0 }); }
  private go(x: number, y: number, s: number, anim: boolean) { const z = this.size(); this.cam = { s, tx: z.w / 2 - x * s, ty: z.top + (z.h - z.top) / 2 - y * s }; this.send({ t: 'cam', ...this.cam, anim }); if (!anim) this.draw(this.cam); }
  /** 以某张卡片为中心，但不让画面露出树外的空白 */
  private around(id: number, s: number, anim: boolean) {
    const z = this.size(), L = this.L, k = this.card(id), hw = z.w / 2 / s, hh = (z.h - z.top) / 2 / s, cl = (q: number, a: number, c: number) => a > c ? (a + c) / 2 : Math.min(Math.max(q, a), c);
    this.go(cl(k.x + L.cw / 2, L.x0 + hw, L.x1 - hw), cl(k.y + L.ch / 2, L.y0 + hh, L.y1 - hh), s, anim);
  }
  set(mode: Mode, focus: number, anim = false, center = focus) {
    this.mode = mode; this.focus = focus; this.L = this.lay(); this.zoom = 0; if (!this.loaded) return; this.box(true); const z = this.size(), L = this.L, f = this.fit();
    if (mode === 'hang') { if (f >= 1) this.go(L.x1 / 2, L.y1 / 2, f, anim); else this.go(L.x1 <= z.w ? L.x1 / 2 : Math.min(Math.max(L.at[this.b.roots[0].person_id].x + L.cw / 2, z.w / 2 - 4), L.x1 + 4 - z.w / 2), (z.h - z.top) / 2 - 4, 1, anim); } // 装得下就整张看；装不下，按看得清的大小，从始祖往下看
    else if (mode === 'all') this.around(center, Math.max(.75, f), anim);
    else { const w = z.w / (L.x1 - L.x0), s = Math.max(Math.min(1.1, f), Math.min(1.05, Math.max(.9, w))); if (f >= s) this.go((L.x0 + L.x1) / 2, (L.y0 + L.y1) / 2, s, anim); else this.around(center, s, anim); }
    this.under();
  }
  /** 看全图 ⇄ 定位到我和上下各一代 */
  toggle(near: boolean) {
    const L = this.L, b = this.b, z = this.size();
    this.box(false); if (!near) { this.zoom = 0; const s = this.fit(); return this.go((L.x0 + L.x1) / 2, (L.y0 + L.y1) / 2, s, true); }
    const me = b.host(b.self), dad = b.par(me), core = [dad, me, ...b.kids(me)].filter((p): p is Person => !!p), all = [...core, ...b.sibs(me).filter(p => p !== me)];
    const frame = (ps: Person[]) => { const at = ps.flatMap(p => [p, b.mate(p)]).map(p => p && L.at[p.person_id]).filter((k): k is NonNullable<typeof k> => !!k), xs = at.map(k => k.x), x0 = Math.min(...xs) - 18, x1 = Math.max(...xs) + L.cw + 18, y0 = Math.min(...at.map(k => k.y)) - 18, y1 = Math.max(...at.map(k => k.y + (k.h || L.ch))) + 18, bw = this.hang || !this.V.gen_bar ? 0 : BAND;
      return at.length ? [(x0 + x1 - bw) / 2, (y0 + y1) / 2, Math.min(1.6, z.w / (x1 - x0 + bw), (z.h - z.top) / (y1 - y0))] : null; };
    let f = frame(all); if (!f) return; if (f[2] < 1.1) f = frame(core) || f; this.zoom = Math.max(this.fit(), f[2]); this.go(f[0], f[1], this.zoom, true);
  }
  /** 加了一个人：重排，画面留在原地，新人在屏幕外就挪过去；圈一下让人看见。不在这张图上的，切到「全族」 */
  added(b: Book, id: number, shift: number): boolean {
    const old = this.L.at[shift]; this.b = b; this.forget(); this.L = this.lay(); const out = !this.L.at[id]; if (out) { this.mode = 'all'; this.L = this.lay(); } const L = this.L;
    this.box(false); const k = this.card(id), a = L.at[shift], z = this.size(), c = this.cam; c.s = Math.max(c.s, this.fit());
    if (old && a) { c.tx -= (a.x - old.x) * c.s; c.ty -= (a.y - old.y) * c.s; } // 他旁边那位在屏幕上不动
    const m = 18, l = (k.x - m) * c.s + c.tx, r = (k.x + L.cw + m) * c.s + c.tx, t = (k.y - m) * c.s + c.ty, d = (k.y + (k.h || L.ch) + m) * c.s + c.ty, x0 = 38 * c.s;
    this.fresh = id; this.send({ t: 'cam', ...c, anim: false }); this.draw(c); this.under();
    const dx = r > z.w ? z.w - r : l < x0 ? x0 - l : 0, dy = d > z.h - 20 ? z.h - 20 - d : t < z.top + 40 ? z.top + 40 - t : 0;
    if (dx || dy) this.P.later(() => { this.cam = { s: c.s, tx: c.tx + dx, ty: c.ty + dy }; this.send({ t: 'cam', ...this.cam, anim: true }); }, 60);
    this.P.later(() => { if (this.fresh === id) { this.fresh = 0; this.draw(this.cam); } }, 2600); return out;
  }
  /** 引导里跟着手指放大缩小：从 c 开始放大 n 倍，屏幕上这一点不动 */
  pinch(c: Cam, n: number, x: number, y: number, ms: number) { this.cam = { s: c.s * n, tx: x - (x - c.tx) * n, ty: y - (y - c.ty) * n }; this.send({ t: 'cam', ...this.cam, anim: true, ms }); }
  /** 他那张卡片连同四边的 ＋，在屏幕上是哪一块 */
  spot(id: number) {
    const L = this.L, c = this.cam, z = this.size(), k = this.card(id), q = L.plus.filter(q => q.id === k.p.person_id && !q.next), xs = [k.x, k.x + L.cw, ...q.map(q => q.x)], ys = [k.y, k.y + (k.h || L.ch), ...q.map(q => q.y)], m = 16;
    const x0 = Math.max(6, Math.min(...xs) * c.s + c.tx - m), y0 = Math.max(6, Math.min(...ys) * c.s + c.ty - m), x1 = Math.min(z.w - 6, Math.max(...xs) * c.s + c.tx + m), y1 = Math.min(z.h, Math.max(...ys) * c.s + c.ty + m); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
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
      this.paint(x, this.L, r, this.fresh);
      P.shown(i, () => { if (job !== this.job) return; this.stat.draw.push(Date.now() - t); if (!this.stat.open) this.stat.open = Date.now() - P.t0; this.band(r.s < this.far, r.s); this.send({ t: 'buf', i, b: r }); }); });
  }
  private paint(c: Ctx, L: Layout, r: Region, fresh = 0) { const V = this.V; if ('V' in L) paintHang(c, this.b, L as Hang, r, fresh); else paint(c, this.b, L, r, { years: V.sub === 'auto' ? this.mode === 'all' : V.sub === 'years', fresh, V }, this.pics); }
  private under() { // 整张图的小样：画布最大只能 1365
    const P = this.P, L = this.L, w = L.x1 - L.x0, h = L.y1 - L.y0, s = Math.min(1, 1365 / w, 1365 / h), r = { x: L.x0, y: L.y0, w: Math.ceil(w * s), h: Math.ceil(h * s), s };
    P.later(() => { if (this.L !== L) return; P.surface(0, r.w, r.h, x => { this.paint(x, L, r); P.shown(0, () => { if (this.L === L) this.send({ t: 'buf', i: 0, b: r }); }); }); }, 300);
  }
  private band(far: boolean, s: number) { const b = this.b, L = this.L, e = this.P.env, on = !!this.V.gen_bar, c = 'bands t-' + this.V.bg;
    this.P.show('edge', v('edge', on && !this.hang ? [{ k: 'i', c: 'bgi', src: THEMES[this.V.bg].pic, s: `width:${e.w}px;height:${e.h}px` }] : [], { s: `width:${on && !this.hang ? Math.round(50 * s) : 0}px` })); // 垫一条同样的背景，往右渐渐透明
    this.P.show('band', !on ? v('bands') : this.hang ? v(c, [v('hbg', undefined, { id: 'stick', s: `top:17px;height:${L.y1 - 34}px` }), ...hangBand(b, L as Hang).map(q => v('hbd' + (far ? ' far' : ''), [v('hba', q.a), !!q.z && v('hbz', q.z)], { s: `top:${q.y + 5}px` }))], { y: 'h' })
      : v(c, [v('mist'), ...bandOf(b, L, far).map(q => v('bd' + (far ? ' far' : ''), [!!q.a && v('ba', q.a), !!q.z && v('bz', q.z)], { s: `top:${q.y}px;height:${q.h}px` }))], { y: 't' })); }

  on1(m: any) {
    const S = this.stat;
    if (m.t === 'need') { this.cam = { s: m.s, tx: m.tx, ty: m.ty }; this.draw(this.cam, m.vx, m.vy); }
    else if (m.t === 'move') this.ev.move();
    else if (m.t === 'rest') { this.cam = { s: m.s, tx: m.tx, ty: m.ty }; if (m.hand && m.n > 5) { S.frames += m.n; S.ms += m.ms; S.max = Math.max(S.max, m.max); S.slow += m.slow; S.drags++; } this.ev.rest(); }
    else if (m.t === 'sharp') S.sharp.push(m.ms);
    else if (m.t === 'tap') { this.cam = { s: m.s, tx: m.tx, ty: m.ty }; const h = hit(this.L, (m.x - m.tx) / m.s, (m.y - m.ty) / m.s, m.s < this.far); if (h.plus) this.ev.plus(h.plus, h.plus.x * m.s + m.tx, h.plus.y * m.s + m.ty); else if (h.card) this.ev.who(h.card); }
  }
}
