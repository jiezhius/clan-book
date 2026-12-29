// 浏览器适配：把核心说的「放一行字、一个按钮」摆成网页。App 里用的也是这一份
import { App, Env, N, Part, Platform, tidy } from '../../core/platform';
import { start } from '../../core/app';
import { sample } from '../../core/sample';
import gesture from '../../core/tree/gesture.cjs';

export interface Opts { env?: Partial<Env>; fakeKeyboard?: number; people?: number; trial?: boolean; dir?: string } // fakeKeyboard：在电脑上假装弹出手机键盘，看表单会不会被挡住
const el = (c: string, id = '') => { const e = document.createElement('div'); e.className = c; if (id) e.id = id; return e; };

export function mount(host: HTMLElement, o: Opts = {}): App {
  const dir = o.dir ?? 'assets/', url = (s: string) => /^(blob:|data:|https?:)/.test(s) ? s : dir + s;
  const env: Env = { w: host.clientWidth, h: host.clientHeight, top: 0, nav: 44, bottom: 0, dpr: window.devicePixelRatio || 1, name: '浏览器', ...o.env };
  const root = el('app'), bg = document.createElement('img'), stage = el('stage'), touch = el('touch'), band = el('bandw', 'band'), parts: Record<Part, HTMLElement> = { page: el(''), over: el(''), band };
  bg.className = 'bgi'; bg.src = url('bg-dawn.jpg'); bg.style.cssText = `width:${env.w}px;height:${env.h}px;object-fit:cover`; root.append(bg, stage, parts.page, parts.over); host.replaceChildren(root);
  const wraps = [0, 1, 2].map(i => { const w = el('bf', 'b' + i), c = document.createElement('canvas'); w.append(c); stage.append(w); return { w, c }; }); stage.append(band, touch);
  let app: App;

  // ---------- 摆页面：没变的不动，名字（y）和种类一样的接着用 ----------
  const old = new Map<Element, N>(), wheels = new WeakMap<Element, { t?: any }>(), WH = 42;
  const place = (n: N, was?: Element): Element => {
    const p = was && old.get(was); let e = was as any;
    if (!p || p.k !== n.k || p.y !== n.y) e = document.createElement(n.k === 'i' ? 'img' : n.k === 'n' ? 'input' : 'div');
    const q: Partial<N> = p && e === was ? p : {}; old.set(e, n);
    if (q.c !== n.c) e.className = n.c || ''; if (q.s !== n.s) e.style.cssText = n.s || ''; if (q.id !== n.id) e.id = n.id || ''; if (q.a !== n.a && n.a && n.k === 'v') e.dataset.a = n.a;
    if (n.k === 'i') { if (q.src !== n.src) e.src = url(n.src!); e.style.objectFit = 'cover'; }
    else if (n.k === 'n') { if (e !== was) { e.autocomplete = 'off'; e.oninput = () => { old.get(e)!.v = e.value; app.input(n.a!, e.value); }; e.onfocus = () => { app.focus(n.a!); kb(true); }; e.onblur = () => { app.blur(n.a!); kb(false); }; } if (n.tel) e.inputMode = 'tel'; e.placeholder = n.p || ''; if (e.value !== (n.v || '')) e.value = n.v || ''; }
    else if (n.k === 'w') wheel(e, n, q);
    else { if (n.t !== undefined && q.t !== n.t) e.textContent = n.t; if (n.x) kids(e, n.x); if (n.k === 's' && n.to && q.to !== n.to) requestAnimationFrame(() => { const t = e.querySelector('#' + n.to); if (t) e.scrollTop += t.getBoundingClientRect().top - e.getBoundingClientRect().top; }); }
    return e;
  };
  const kids = (e: Element, x: N[]) => {
    const has = new Map([...e.children].map(c => { const n = old.get(c); return [n ? n.k + n.y : '', c] as const; })); x.forEach((n, i) => { const w = has.get(n.k + n.y), c = place(n, w); if (e.children[i] !== c) e.insertBefore(c, e.children[i] || null); }); while (e.children.length > x.length) e.lastChild!.remove();
  };
  const wheel = (e: HTMLElement, n: N, q: Partial<N>) => { // 仿微信的滚轮
    const st = wheels.get(e) || {}; wheels.set(e, st);
    if (!e.dataset.w) { e.dataset.w = '1'; e.append(el('wbar')); }
    n.cols!.forEach((l, i) => { let c = e.children[i + 1] as HTMLElement; if (!c) { c = el('wcol'); e.append(c); let g: { y: number; s: number; far: boolean } | null = null;
        c.onscroll = () => { clearTimeout(st.t); st.t = setTimeout(() => { const at = [...e.children].slice(1).map(z => Math.max(0, Math.round(z.scrollTop / WH))); if (JSON.stringify(old.get(e)!.at) !== JSON.stringify(at)) { old.get(e)!.at = at; app.wheel(n.a!, at); } }, 90); };
        c.onpointerdown = ev => { g = ev.pointerType === 'mouse' ? { y: ev.clientY, s: c.scrollTop, far: false } : null; }; c.onpointermove = ev => { if (!g || !ev.buttons) return; if (Math.abs(ev.clientY - g.y) > 4) { g.far = true; c.setPointerCapture(ev.pointerId); c.style.scrollSnapType = 'none'; } if (g.far) c.scrollTop = g.s - (ev.clientY - g.y); };
        c.onpointerup = () => { if (g && g.far) { c.scrollTo({ top: Math.round(c.scrollTop / WH) * WH, behavior: 'smooth' }); setTimeout(() => { c.style.scrollSnapType = ''; }, 300); } }; }
      if (!q.cols || JSON.stringify(q.cols[i]) !== JSON.stringify(l)) c.replaceChildren(...l.map(t => { const d = el('wi'); d.textContent = t; return d; }));
      const at = (n.at![i] || 0) * WH; if (Math.round(c.scrollTop / WH) !== n.at![i]) { c.scrollTop = at; requestAnimationFrame(() => { if (Math.round(c.scrollTop / WH) !== n.at![i]) c.scrollTop = at; }); } });
  };
  root.addEventListener('click', e => { const t = (e.target as Element).closest('[data-a]') as HTMLElement | null; if (t && root.contains(t)) app.tap(t.dataset.a!); });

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
    show: (part, n) => kids(parts[part], [tidy(n)]),
    send: l => gesture.msg({ l }, null, own),
    surface(i, w, h, ok) { const { c } = wraps[i], z = Math.min(3, env.dpr), x = c.getContext('2d')!; const W = Math.round(w * z), H = Math.round(h * z); c.style.cssText = `display:block;width:${w}px;height:${h}px`; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } x.setTransform(z, 0, 0, z, 0, 0); x.clearRect(0, 0, w, h); ok(x as any); },
    shown: (_, ok) => ok(),
    image(src, ok) { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url(src); },
    photo(ok) { const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.onchange = () => { if (f.files![0]) ok(URL.createObjectURL(f.files![0])); }; f.click(); },
    copy(t, ok) { navigator.clipboard?.writeText(t).then(ok, ok); },
    later: (f, ms) => setTimeout(f, ms), cancel: id => clearTimeout(id),
  };
  P.t0 = Date.now(); return app = start(P, sample(o.people), { trial: o.trial });
}
