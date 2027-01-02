// 浏览器适配：把核心说的「放一行字、一个按钮」摆成网页。App 里用的也是这一份
import { App, Card, Env, N, Part, Platform, Special, tidy } from '../../core/platform';
import { start } from '../../core/app';
import gesture from '../../core/tree/gesture.cjs';

/** who：现在是谁的手机（请求头里带着，正式环境由微信带）；phone：他微信绑的手机号；q：点的哪张卡片；fakeKeyboard：在电脑上假装弹出手机键盘，看表单会不会被挡住 */
export interface Opts { env?: Partial<Env>; dir?: string; api?: string; who?: string; phone?: string; q?: Record<string, string>; fakeKeyboard?: number; offline?(): boolean; slow?: number; sent?(c: Card): void; turned?(land: boolean): void }
export type Mounted = App & { stop(): void };
const el = (c: string, id = '') => { const e = document.createElement('div'); e.className = c; if (id) e.id = id; return e; };

export function mount(host: HTMLElement, o: Opts = {}): Mounted {
  const dir = o.dir ?? 'assets/', who = o.who ?? 'o-browser', url = (s: string) => /^(blob:|data:|https?:)/.test(s) ? s : dir + s;
  const env: Env = { w: host.clientWidth, h: host.clientHeight, top: 0, nav: 44, bottom: 0, side: 0, dpr: window.devicePixelRatio || 1, name: '浏览器', ...o.env };
  const root = el('app'), stage = el('stage'), touch = el('touch'), band = el('bandw', 'band'), parts: Record<Part, HTMLElement> = { back: el(''), edge: el(''), page: el(''), over: el(''), band };
  root.append(parts.back, stage, parts.page, parts.over); host.replaceChildren(root);
  const wraps = [0, 1, 2].map(i => { const w = el('bf', 'b' + i), c = document.createElement('canvas'); w.append(c); stage.append(w); return { w, c }; }); stage.append(parts.edge, band, touch);
  let app: App, dead = false;

  // ---------- 摆页面：没变的不动，名字（y）和种类一样的接着用 ----------
  const old = new Map<Element, N>(), wheels = new WeakMap<Element, { t?: any }>(), WH = 42;
  const place = (n: N, was?: Element): Element => {
    const p = was && old.get(was); let e = was as any;
    if (!p || p.k !== n.k || p.y !== n.y) e = document.createElement(n.k === 'i' ? 'img' : n.k === 'n' ? 'input' : n.k === 'm' ? 'textarea' : 'div');
    const q: Partial<N> = p && e === was ? p : {}; old.set(e, n);
    if (q.c !== n.c) e.className = n.c || ''; if (q.s !== n.s) e.style.cssText = n.s || ''; if (q.id !== n.id) e.id = n.id || ''; if (n.k === 'v') { if (q.a !== n.a) { if (n.a) e.dataset.a = n.a; else delete e.dataset.a; } if (q.b !== n.b) { if (n.b) e.dataset.b = n.b; else delete e.dataset.b; } }
    if (n.k === 'i') { if (q.src !== n.src) e.src = url(n.src!); e.style.objectFit = 'cover'; }
    else if (n.k === 'n' || n.k === 'm') { if (e !== was) { e.autocomplete = 'off'; e.oninput = () => { old.get(e)!.v = e.value; app.input(old.get(e)!.a!, e.value); }; e.onfocus = () => { app.focus(old.get(e)!.a!); kb(true); }; e.onblur = () => { app.blur(); kb(false); }; } if (n.tel) e.inputMode = 'tel'; e.placeholder = n.p || ''; if (e.value !== (n.v || '')) e.value = n.v || ''; }
    else if (n.k === 'w') wheel(e, n, q);
    else { if (q.t !== n.t || q.x && !n.x) e.textContent = n.t ?? ''; if (n.x) kids(e, n.x); if (n.k === 's' && n.to && q.to !== n.to) queueMicrotask(() => { const t = e.querySelector('#' + n.to); if (t) e.scrollTop += (t.getBoundingClientRect().top - e.getBoundingClientRect().top) / (root.getBoundingClientRect().width / env.w); }); }
    return e;
  };
  const kids = (e: Element, x: N[]) => {
    const has = new Map([...e.children].map(c => { const n = old.get(c); return [n ? n.k + n.y : '', c] as const; })); x.forEach((n, i) => { const w = has.get(n.k + n.y), c = place(n, w); if (e.children[i] !== c) e.insertBefore(c, e.children[i] || null); }); while (e.children.length > x.length) e.lastChild!.remove();
  };
  const wheel = (e: HTMLElement, n: N, q: Partial<N>) => { // 仿微信的滚轮
    const st = wheels.get(e) || {}; wheels.set(e, st);
    if (!e.dataset.w) { e.dataset.w = '1'; e.append(el('wbar')); }
    n.cols!.forEach((l, i) => { let c = e.children[i + 1] as HTMLElement; if (!c) { c = el('wcol'); e.append(c); let g: { y: number; s: number; far: boolean } | null = null;
        c.onscroll = () => { clearTimeout(st.t); st.t = setTimeout(() => { const at = [...e.children].slice(1).map(z => Math.max(0, Math.round(z.scrollTop / WH))); if (JSON.stringify(old.get(e)!.at) !== JSON.stringify(at)) { old.get(e)!.at = at; app.wheel(old.get(e)!.a!, at); } }, 90); };
        c.onpointerdown = ev => { g = ev.pointerType === 'mouse' ? { y: ev.clientY, s: c.scrollTop, far: false } : null; }; c.onpointermove = ev => { if (!g || !ev.buttons) return; if (Math.abs(ev.clientY - g.y) > 4) { g.far = true; c.setPointerCapture(ev.pointerId); c.style.scrollSnapType = 'none'; } if (g.far) c.scrollTop = g.s - (ev.clientY - g.y); };
        c.onpointerup = () => { if (g && g.far) { c.scrollTo({ top: Math.round(c.scrollTop / WH) * WH, behavior: 'smooth' }); setTimeout(() => { c.style.scrollSnapType = ''; }, 300); } }; }
      if (!q.cols || JSON.stringify(q.cols[i]) !== JSON.stringify(l)) c.replaceChildren(...l.map(t => { const d = el('wi' + (n.cols!.length > 3 && t.length > 5 ? ' long' : '')); d.textContent = t; return d; }));
      const at = (n.at![i] || 0) * WH; if (Math.round(c.scrollTop / WH) !== n.at![i]) { c.scrollTop = at; requestAnimationFrame(() => { if (Math.round(c.scrollTop / WH) !== n.at![i]) c.scrollTop = at; }); } });
  };
  root.addEventListener('click', e => { const t = (e.target as Element).closest('[data-a]') as HTMLElement | null; if (!t || !root.contains(t)) return; if (t.dataset.b) special(t.dataset.b as Special, t.dataset.a!); else app.tap(t.dataset.a!); });

  root.onscroll = () => { root.scrollTop = root.scrollLeft = 0; }; // 输入框拿到光标时，浏览器会自己把整屏往上推；让位由核心来管

  // ---------- 假的微信弹窗：授权手机号、选头像、转发、打电话。微信里这几样是它自己弹的 ----------
  const ask = (title: string, body: (HTMLElement | string)[], keys: [string, (() => void) | null][]) => { const m = el('wxm'), d = el('wxd'), t = el('wxt'), k = el('wxk'); t.textContent = title; k.append(...keys.map(([s, f]) => { const b = el('wxb' + (f ? ' ok' : '')); b.textContent = s; b.onclick = e => { e.stopPropagation(); m.remove(); if (f) f(); }; return b; })); d.append(t, ...body.map(x => { if (typeof x !== 'string') return x; const y = el('wxs'); y.textContent = x; return y; }), k); m.append(d); m.onclick = e => e.stopPropagation(); root.append(m); };
  const pic = (src: string, c: string) => { const i = document.createElement('img'); i.src = url(src); i.className = c; return i; };
  const special = (b: Special, a: string) => { const tel = o.phone ?? '13800000000';
    if (b === 'phone') ask('大家族谱 申请获取并验证你的手机号', [tel.replace(/^(\d{3})\d{4}/, '$1****'), '微信绑定号码'], [['不允许', null], ['允许', () => app.got(a, 'fake:' + tel)]]);
    else if (b === 'avatar') ask('获取你的头像', [pic('wx-face.png', 'wxf')], [['取消', null], ['用微信头像', () => app.got(a, new URL(url('wx-face.png'), location.href).href)]]);
    else { const c = app.card(); ask('发送给', [pic(c.image, 'wxc'), c.title], [['取消', null], ['发送', () => { app.got(a, ''); o.sent?.(c); }]]); } };

  // ---------- 键盘 ----------
  let kt: any; const kbd = el('fakekb');
  const kb = (on: boolean) => { clearTimeout(kt); if (o.fakeKeyboard) kt = setTimeout(() => { kbd.remove(); if (on) { kbd.style.height = o.fakeKeyboard + 'px'; root.append(kbd); } app.keyboard(on ? o.fakeKeyboard! : 0); }, 60); };
  if (!o.fakeKeyboard && window.visualViewport) visualViewport!.addEventListener('resize', () => { const h = window.innerHeight - visualViewport!.height; app.keyboard(h > 80 ? h : 0); });

  // ---------- 手势：跟微信里跑的是同一份 gesture.js ----------
  const state: any = {}, own = { getState: () => state, selectComponent: (s: string) => { const e = stage.querySelector(s) as HTMLElement; return e && { setStyle: (q: any) => Object.assign(e.style, q) }; }, callMethod: (_: string, m: any) => queueMicrotask(() => app.tree(m)), requestAnimationFrame: (f: () => void) => requestAnimationFrame(f) };
  const pts = new Map<number, { clientX: number; clientY: number }>(), ev = () => ({ touches: [...pts.values()] }), local = (e: PointerEvent) => { const r = root.getBoundingClientRect(), k = r.width / env.w; return { clientX: (e.clientX - r.left) / k, clientY: (e.clientY - r.top) / k }; };
  touch.style.touchAction = 'none';
  touch.addEventListener('pointerdown', e => { try { touch.setPointerCapture(e.pointerId); } catch { /* 模拟出来的点按没有真的指针 */ } pts.set(e.pointerId, local(e)); gesture.start(ev(), own); });
  touch.addEventListener('pointermove', e => { if (pts.has(e.pointerId)) { pts.set(e.pointerId, local(e)); gesture.move(ev(), own); } });
  for (const k of ['pointerup', 'pointercancel'] as const) touch.addEventListener(k, e => { if (pts.delete(e.pointerId)) gesture.end(ev(), own); });
  touch.addEventListener('wheel', e => { e.preventDefault(); const p = local(e as any); gesture.wheel(p.clientX, p.clientY, e.deltaY, own); }, { passive: false });

  const P: Platform = {
    env, t0: performance.timeOrigin + performance.now(),
    show: (part, n) => { if (!dead) kids(parts[part], [tidy(n)]); },
    send: l => gesture.msg({ l }, null, own),
    surface(i, w, h, ok) { const { c } = wraps[i], z = Math.min(3, env.dpr), x = c.getContext('2d')!; const W = Math.round(w * z), H = Math.round(h * z); c.style.cssText = `display:block;width:${w}px;height:${h}px`; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } x.setTransform(z, 0, 0, z, 0, 0); x.clearRect(0, 0, w, h); ok(x as any); },
    shown: (_, ok) => ok(),
    image(src, ok) { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url(src); },
    sketch(w, h, draw, ok) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d') as any); ok(c.toDataURL('image/png')); },
    upload(file, ok) { P.later(() => ok(file), 200); },
    request(method, path, data, ok, no) { if (o.offline?.()) return void setTimeout(no, 200); const get = method === 'GET', qs = get && Object.keys(data).length ? '?' + new URLSearchParams(Object.entries(data).map(([k, v]) => [k, String(v)])) : '';
      setTimeout(() => fetch((o.api ?? 'http://localhost:8787') + path + qs, { method, headers: { 'x-wx-openid': who, 'x-client': 'browser', ...(get ? {} : { 'content-type': 'application/json' }) }, body: get ? undefined : JSON.stringify(data) }).then(r => r.json()).then(r => { if (!dead) ok(r); }, () => { if (!dead) no(); }), o.slow ?? 0); },
    load: k => localStorage.getItem(`clan-book.${who}.${k}`) ?? '', save: (k, s) => localStorage.setItem(`clan-book.${who}.${k}`, s),
    keep(src, name, ok) { const a = document.createElement('a'); a.href = src; a.download = name + '.png'; a.click(); ok(); }, // 浏览器里就是下载
    turn(land) { const up = { ...env }; Object.assign(env, { w: up.h, h: up.w, nav: 44, ...(land ? { top: 0, bottom: 0, side: o.env?.top ? 44 : 0 } : { top: o.env?.top ?? 0, bottom: o.env?.bottom ?? 0, side: 0 }) }); o.turned?.(land); app.resize(); }, // 浏览器里没有真的屏幕可转，宽高对调，外面那层框由验收页来转
    call: t => ask(`呼叫 ${t}`, [], [['取消', null], ['呼叫', () => {}]]),
    later: (f, ms) => setTimeout(() => { if (!dead) f(); }, ms), cancel: id => clearTimeout(id),
  };
  P.t0 = Date.now(); app = start(P, o.q); document.addEventListener('visibilitychange', () => { if (!dead && !document.hidden) app.wake(); });
  return Object.assign(app, { stop() { dead = true; } });
}
