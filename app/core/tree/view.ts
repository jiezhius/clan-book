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
interface Kept { mode: Mode; focus: number; cam: Cam } // 离开这张图的时候停在哪
const MOVE = 500, LINES = 120, FADE = 350, SWAP = 450; // 卡片挪多久；连线隐去、换上用多久；新来的、离开的人显出来、淡掉用多久；换成吊线图多久
/** 先快后慢，跟样式里的 cubic-bezier(.3,.7,.2,1) 一样 */
const ease = (x: number) => { let a = 0, c = 1, t = x; for (let i = 0; i < 20; i++) { t = (a + c) / 2; if (3 * (1 - t) * (1 - t) * t * .3 + 3 * (1 - t) * t * t * .2 + t * t * t < x) a = t; else c = t; } return 3 * (1 - t) * (1 - t) * t * .7 + 3 * (1 - t) * t * t + t * t * t; };
export class TreeView {
  mode: Mode = 'home'; focus = 0; L!: Layout; cam: Cam = { s: 1, tx: 0, ty: 0 }; // focus：「我家」这张图看的是谁家，平常是我
  stat: Stat = { frames: 0, ms: 0, max: 0, slow: 0, drags: 0, sharp: [], draw: [], open: 0 };
  private pics: Pics = { av: null, dot: null, yes: null, no: null, face: {} }; private n = 0; private out: any[] = []; private on = 1; private fresh = 0; private zoom = 0; private job = 0; private loaded = false; private sent = true; private kept: { hang?: Kept; tree?: Kept } = {}; private homes: Record<number, Set<number>> = {}; private shows: Set<number> | null = null;
  constructor(private P: Platform, public b: Book, public V: ViewSet, private top: () => number, private low: () => number, private ev: { who(p: Person): void; plus(q: Plus, x: number, y: number): void; move(): void; rest(): void }) { this.focus = b.me; this.L = this.lay(); }

  /** 画出来的有谁，按显示设置来；他家有谁，是在这里面再挑。算过的留着 */
  get seen() { return this.shows ||= seenOf(this.b, this.V); }
  home(id: number) { return this.homes[id] ||= new Set([...this.b.home(id)].filter(i => this.seen.has(i))); }
  private forget() { this.homes = {}; this.shows = null; this.kept = {}; }
  private get hang() { return this.mode === 'hang'; }
  private get far() { return this.hang ? HFAR : FAR; }
  private lay(): Layout { if (this.hang) return hangLayout(this.b, this.V, this.seen); const L = layout(this.b, this.mode === 'all' ? this.seen : this.home(this.focus), this.V); if (this.V.gen_bar) L.x0 -= this.P.env.side; return L; } // 横过来时，世代那一栏让开刘海，左边多留这么宽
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
  private box(fresh: boolean, keep = false) { const z = this.size(), L = this.L; this.send({ t: 'box', box: { x0: L.x0, y0: L.y0, x1: L.x1, y1: L.y1 }, vw: z.w, vh: this.P.env.h, top: z.top, dpr: this.P.env.dpr, least: this.fit(), fresh, keep, stick: this.hang ? L.x1 - 80 : 0, side: this.P.env.side }); }
  /** 图上这一点放在屏幕正中，镜头在哪 */
  private at(x: number, y: number, s: number): Cam { const z = this.size(); return { s, tx: z.w / 2 - x * s, ty: z.top + (z.h - z.top) / 2 - y * s }; }
  private go(c: Cam, anim: boolean) { this.cam = c; this.send({ t: 'cam', ...c, anim }); if (!anim) this.draw(c); }
  /** 以某张卡片为中心，但不让画面露出树外的空白 */
  private around(id: number, s: number): Cam {
    const z = this.size(), L = this.L, k = this.card(id), hw = z.w / 2 / s, hh = (z.h - z.top) / 2 / s, cl = (q: number, a: number, c: number) => a > c ? (a + c) / 2 : Math.min(Math.max(q, a), c);
    return this.at(cl(k.x + L.cw / 2, L.x0 + hw, L.x1 - hw), cl(k.y + L.ch / 2, L.y0 + hh, L.y1 - hh), s);
  }
  /** 换成哪张图、看谁家。anim：连着走过去，不然直接换 */
  set(mode: Mode, focus: number, anim = false, center = focus) {
    const was = this.L, hung = this.hang, old = this.cam, by = this.focus; if (this.loaded) this.kept[hung ? 'hang' : 'tree'] = { mode: this.mode, focus: by, cam: old };
    this.mode = mode; this.focus = focus; this.L = this.lay(); this.zoom = 0; if (!this.loaded) return; const back = this.kept[this.hang ? 'hang' : 'tree'], go = anim && this.sent && this.job > 0;
    if (go && hung !== this.hang) return this.swap(was, old, back && back.mode === mode && (mode !== 'home' || back.focus === focus) ? back.cam : this.first(center), [by, focus, this.b.me]); // 回来还是刚才停的地方
    const c = this.first(center); if (go && !this.hang) return this.glide(was, old, c); this.box(true); this.go(c, false); this.under();
  }
  /** 刚换到这张图，镜头放哪 */
  private first(center: number): Cam {
    const z = this.size(), L = this.L, f = this.fit();
    if (this.hang) { if (f >= 1) return this.at(L.x1 / 2, L.y1 / 2, f); return this.at(L.x1 <= z.w ? L.x1 / 2 : Math.min(Math.max(L.at[this.b.roots[0].person_id].x + L.cw / 2, z.w / 2 - 4), L.x1 + 4 - z.w / 2), (z.h - z.top) / 2 - 4, 1); } // 装得下就整张看；装不下，按看得清的大小，从始祖往下看
    if (this.mode === 'all') return this.around(center, Math.max(.75, f));
    const w = z.w / (L.x1 - L.x0), s = Math.max(Math.min(1.1, f), Math.min(1.05, Math.max(.9, w))); return f >= s ? this.at((L.x0 + L.x1) / 2, (L.y0 + L.y1) / 2, s) : this.around(center, s);
  }
  /** 我家 ⇄ 全族：卡片自己挪过去。镜头和画布一开始就到位，卡片一帧一帧画；连线先隐去，快到了再换上新的。中途拖动、又点了别的，马上停下 */
  private glide(was: Layout, c0: Cam, c1: Cam) {
    const P = this.P, L = this.L, b = this.b, V = this.V, e = P.env, i = this.next(), job = ++this.job, both = L.cards.filter(k => was.at[k.p.person_id]), come = L.cards.filter(k => !was.at[k.p.person_id]), gone = was.cards.filter(k => !L.at[k.p.person_id]), o = { years: V.sub === 'auto' ? this.mode === 'all' : V.sub === 'years', V }; let t0 = 0; this.cam = c1;
    const frame = (ms: number, ok: () => void) => P.surface(i, e.w, e.h, x => { if (job !== this.job) return;
      const q = ease(Math.min(1, ms / MOVE)), m = (a: number, z: number) => a + (z - a) * q, s = m(c0.s, c1.s), r = { x: -m(c0.tx, c1.tx) / s, y: -m(c0.ty, c1.ty) / s, w: e.w, h: e.h, s }, part = (l: Partial<Layout>, a: number, bare = true) => { if (a <= 0) return; x.globalAlpha = Math.min(1, a); paint(x, b, { ...L, cards: [], lines: [], plus: [], ...l }, r, { ...o, bare }, this.pics); };
      part({}, 1, false); part({ lines: was.lines, plus: was.plus }, 1 - ms / LINES); part({ lines: L.lines, plus: L.plus }, (ms - MOVE + LINES) / LINES); part({ cards: gone }, 1 - ms / FADE); part({ cards: come }, ms / FADE);
      part({ cards: both.map(k => { const a = was.at[k.p.person_id]; return { ...k, x: m(a.x, k.x), y: m(a.y, k.y) }; }) }, 1); x.globalAlpha = 1; ok(); });
    const step = () => { if (job !== this.job) return; const ms = Date.now() - t0; frame(ms, () => { if (ms < MOVE) P.tick(step); else { this.draw(c1); this.under(0); } }); };
    frame(0, () => P.shown(i, () => { if (job !== this.job) return; t0 = Date.now(); this.sent = true; this.band(c1.s < this.far, c1.s); this.box(true); this.send({ t: 'cam', ...c1, anim: false, glide: MOVE }); this.send({ t: 'buf', i, b: { x: -c1.tx / c1.s, y: -c1.ty / c1.s, w: e.w, h: e.h, s: c1.s } }); P.tick(step); }));
  }
  /** 换成吊线图、换回来：两张图不一样，没法一张张挪，就让两边的镜头一起动，同一个人一直叠在一起。去的时候一起缩小，回来一起放大 */
  private swap(was: Layout, c0: Cam, c1: Cam, who: number[]) {
    const L = this.L, ids = was.cards.map(k => k.p.person_id).filter(i => L.at[i]), id = [...who, ...ids].find(i => was.at[i] && L.at[i]), wide = (l: Layout) => { const xs = ids.map(i => l.at[i].x); return Math.max(...xs) - Math.min(...xs); }, mid = (l: Layout, i: number) => { const k = l.at[i]; return { x: k.x + l.cw / 2, y: k.y + (k.h || l.ch) / 2 }; };
    if (!id) { this.box(true); this.go(c1, false); return this.under(); }
    const [tree, hang] = this.hang ? [was, L] : [L, was], n = Math.min(2.4, Math.max(1.5, wide(hang) ? wide(tree) / wide(hang) : 2)), r = this.hang ? n : 1 / n, p = mid(was, id), q = mid(L, id), over = (c: Cam, a: { x: number; y: number }, z: { x: number; y: number }, s: number): Cam => ({ s, tx: a.x * c.s + c.tx - z.x * s, ty: a.y * c.s + c.ty - z.y * s }); // 另一张图放到 s 倍时，怎么摆才和这张叠上
    this.cam = c1; this.send({ t: 'swap', z: over(c1, q, p, c1.s / r) }); this.box(true, true); this.send({ t: 'cam', ...c1, from: over(c0, p, q, c0.s * r), ms: SWAP }); if (!this.hang) this.under(0); this.draw(c1); if (this.hang) this.under();
  }
  /** 看全图 ⇄ 定位到我和上下各一代 */
  toggle(near: boolean) {
    const L = this.L, b = this.b, z = this.size();
    this.box(false); if (!near) { this.zoom = 0; const s = this.fit(); return this.go(this.at((L.x0 + L.x1) / 2, (L.y0 + L.y1) / 2, s), true); }
    const me = b.host(b.self), dad = b.par(me), core = [dad, me, ...b.kids(me)].filter((p): p is Person => !!p), all = [...core, ...b.sibs(me).filter(p => p !== me)];
    const frame = (ps: Person[]) => { const at = ps.flatMap(p => [p, b.mate(p)]).map(p => p && L.at[p.person_id]).filter((k): k is NonNullable<typeof k> => !!k), xs = at.map(k => k.x), x0 = Math.min(...xs) - 18, x1 = Math.max(...xs) + L.cw + 18, y0 = Math.min(...at.map(k => k.y)) - 18, y1 = Math.max(...at.map(k => k.y + (k.h || L.ch))) + 18, bw = this.hang || !this.V.gen_bar ? 0 : BAND + this.P.env.side;
      return at.length ? [(x0 + x1 - bw) / 2, (y0 + y1) / 2, Math.min(1.6, z.w / (x1 - x0 + bw), (z.h - z.top) / (y1 - y0))] : null; };
    let f = frame(all); if (!f) return; if (f[2] < 1.1) f = frame(core) || f; this.zoom = Math.max(this.fit(), f[2]); this.go(this.at(f[0], f[1], this.zoom), true);
  }
  /** 加了一个人：重排，画面留在原地，新人在屏幕外就挪过去；圈一下让人看见。不在这张图上的，切到「全族」 */
  added(b: Book, id: number, shift: number): boolean {
    const old = this.L.at[shift]; this.b = b; this.forget(); this.L = this.lay(); const out = !this.L.at[id]; if (out) { this.mode = 'all'; this.L = this.lay(); } const L = this.L;
    this.box(false); const k = this.card(id), a = L.at[shift], z = this.size(), c = this.cam; c.s = Math.max(c.s, this.fit());
    if (old && a) { c.tx -= (a.x - old.x) * c.s; c.ty -= (a.y - old.y) * c.s; } // 他旁边那位在屏幕上不动
    const m = 18, l = (k.x - m) * c.s + c.tx, r = (k.x + L.cw + m) * c.s + c.tx, t = (k.y - m) * c.s + c.ty, d = (k.y + (k.h || L.ch) + m) * c.s + c.ty, x0 = 38 * c.s + this.P.env.side;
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
  /** 接着往哪张画布上画：上一张画好交出去了，换另一张；还没交的，接着用它 */
  private next() { if (this.sent) this.on = 3 - this.on; this.sent = false; return this.on; }
  private draw(c: Cam, vx = 0, vy = 0) {
    const P = this.P, r = this.region(c, vx, vy), i = this.next(), job = ++this.job, t = Date.now();
    P.surface(i, r.w, r.h, x => { if (job !== this.job) return;
      this.paint(x, this.L, r, this.fresh);
      P.shown(i, () => { if (job !== this.job) return; this.stat.draw.push(Date.now() - t); if (!this.stat.open) this.stat.open = Date.now() - P.t0; this.band(r.s < this.far, r.s); this.sent = true; this.send({ t: 'buf', i, b: r }); }); });
  }
  private paint(c: Ctx, L: Layout, r: Region, fresh = 0) { const V = this.V; if ('V' in L) paintHang(c, this.b, L as Hang, r, fresh); else paint(c, this.b, L, r, { years: V.sub === 'auto' ? this.mode === 'all' : V.sub === 'years', fresh, V }, this.pics); }
  private under(wait = 300) { // 整张图的小样：画布最大只能 1365
    const P = this.P, L = this.L, w = L.x1 - L.x0, h = L.y1 - L.y0, s = Math.min(1, 1365 / w, 1365 / h), r = { x: L.x0, y: L.y0, w: Math.ceil(w * s), h: Math.ceil(h * s), s };
    P.later(() => { if (this.L !== L) return; P.surface(0, r.w, r.h, x => { this.paint(x, L, r); P.shown(0, () => { if (this.L === L) this.send({ t: 'buf', i: 0, b: r }); }); }); }, wait);
  }
  private band(far: boolean, s: number) { const b = this.b, L = this.L, e = this.P.env, on = !!this.V.gen_bar, c = 'bands t-' + this.V.bg;
    this.P.show('edge', v('edge', on && !this.hang ? [{ k: 'i', c: 'bgi', src: THEMES[this.V.bg].pic, s: `width:${e.w}px;height:${e.h}px` }] : [], { s: `width:${on && !this.hang ? Math.round(e.side + 50 * s) : 0}px` })); // 垫一条同样的背景，往右渐渐透明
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
