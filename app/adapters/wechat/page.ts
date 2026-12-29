// 微信适配：核心说的「放一行字、一个按钮」交给 index.wxml 里的模板摆；手势在 gesture.wxs 里跑
import { App, diff, Env, N, Part, Platform, tidy } from '../../core/platform';
import { start } from '../../core/app';
import { sample } from '../../core/sample';
declare const wx: any, Page: any, getApp: any;

function env(): Env {
  const w = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync(), m = wx.getMenuButtonBoundingClientRect(), d = wx.getDeviceInfo ? wx.getDeviceInfo() : wx.getSystemInfoSync(), a = wx.getAppBaseInfo ? wx.getAppBaseInfo() : d, top = w.statusBarHeight || 20;
  return { w: w.windowWidth, h: w.windowHeight, top, nav: (m && m.height ? (m.top - top) * 2 + m.height : 44), bottom: w.safeArea ? Math.max(0, w.screenHeight - w.safeArea.bottom) : 0, dpr: w.pixelRatio, name: `${d.platform === 'devtools' ? '模拟器 devtools ' : ''}${d.model}，${d.system}，微信 ${a.version}，基础库 ${a.SDKVersion}` };
}
// 核心只写文件名，微信里图片要写全路径；用户选的照片本来就是全的
const full = (n: N): N => { if (n.k === 'i' && n.src && !/^(\/|\w+:)/.test(n.src)) n.src = '/assets/' + n.src; (n.x || []).forEach(full); return n; };
Page({
  data: { msg: { l: [] }, cv: [{ w: 1, h: 1 }, { w: 1, h: 1 }, { w: 1, h: 1 }], flat: false, pic: ['', '', ''], page: null, over: null, band: null, w: 0, h: 0 },
  onLoad(this: any) {
    const self = this, E = env(), last: Record<string, N | null> = { page: null, over: null, band: null }; let pend: Record<string, any> | null = null, after: (() => void)[] = [], app: App;
    // 同一时刻的几处改动合成一次传：传得太勤会卡
    const put = (o: Record<string, any>, ok?: () => void) => { if (ok) after.push(ok); if (pend) { Object.assign(pend, o); return; } pend = o; Promise.resolve().then(() => { const d = pend!, f = after; pend = null; after = []; self.setData(d, () => f.forEach(g => g())); }); };
    const cv: { c: any; x: any; w: number; h: number }[] = [], pics: Record<string, any> = {}; this.last = last; this.wait = []; const old: string[] = [];
    const node = (i: number, ok: (q: any) => void) => cv[i] ? ok(cv[i]) : wx.createSelectorQuery().select('#c' + i).fields({ node: true }).exec((r: any) => { const c = r[0].node; cv[i] = { c, x: c.getContext('2d'), w: 0, h: 0 }; ok(cv[i]); });
    const P: Platform = {
      env: E, t0: getApp().t0,
      show(part: Part, n) { const b = full(tidy(n)), a = last[part]; last[part] = b; const d = a ? diff(a, b, part, {}) : { [part]: b }; if (Object.keys(d).length) put(d); },
      send: l => put({ msg: { l } }),
      surface(i, w, h, ok) {
        const go = () => node(i, q => { const z = Math.min(3, E.dpr), W = Math.round(w * z), H = Math.round(h * z); if (q.w !== W || q.h !== H) { q.c.width = q.w = W; q.c.height = q.h = H; } q.x.setTransform(z, 0, 0, z, 0, 0); q.x.clearRect(0, 0, w, h); ok(q.x); });
        const k = self.data.cv[i]; if (k.w === w && k.h === h) go(); else put({ [`cv[${i}]`]: { w, h } }, go);
      },
      // 模拟器里画布永远盖在最上面，个别手机也会这样（官方叫同层渲染失败）。这时把画好的转成图片来显示，就不会盖住标题和弹框
      shown(i, ok) { const c = cv[i].c;
        if (self.data.flat) return wx.canvasToTempFilePath({ canvas: c, x: 0, y: 0, width: c.width, height: c.height, destWidth: c.width, destHeight: c.height, fileType: 'png', success: (r: any) => { const was = old[i]; old[i] = r.tempFilePath; self.wait[i] = () => { self.wait[i] = null; ok(); if (was) wx.getFileSystemManager().unlink({ filePath: was, fail() {} }); }; put({ [`pic[${i}]`]: r.tempFilePath }); }, fail: ok });
        if (c.requestAnimationFrame) c.requestAnimationFrame(() => c.requestAnimationFrame(ok)); else setTimeout(ok, 34); },
      image(src, ok) { if (pics[src]) return ok(pics[src]); node(1, q => { const m = q.c.createImage(); m.onload = () => { pics[src] = m; ok(m); }; m.onerror = () => ok(null); m.src = /^\w+:/.test(src) ? src : '/assets/' + src; }); },
      photo(ok, no) { wx.chooseMedia({ count: 1, mediaType: ['image'], sizeType: ['compressed'], success: (r: any) => ok(r.tempFiles[0].tempFilePath), fail: (e: any) => { if (!/cancel/.test(e.errMsg)) no('这个试验号还选不了照片，先不管它'); } }); },
      copy(t, ok) { wx.setClipboardData({ data: t, success: ok }); },
      later: (f, ms) => setTimeout(f, ms), cancel: id => clearTimeout(id),
    };
    this.setData({ w: E.w, h: E.h, flat: /devtools/.test(E.name) }); this.go = () => { app = this.app = start(P, sample(), { trial: true }); };
  },
  onReady(this: any) { this.go(); },
  // 这台手机的画布盖不住：换成图片，重画一遍
  over(this: any) { if (this.data.flat) return; this.setData({ flat: true }); if (this.app) this.app.resize(); },
  loaded(this: any, e: any) { const f = this.wait[e.currentTarget.dataset.i]; if (f) f(); },
  onResize(this: any) { /* 横屏还没做 */ },
  tree(this: any, m: any) { this.app && this.app.tree(m); },
  tap(this: any, e: any) { this.app.tap(e.currentTarget.dataset.a); },
  // 用户打的字，微信那边自己留着；这里只记一份，免得下次比对时又传回去
  input(this: any, e: any) { const a = e.currentTarget.dataset.a, find = (n: N | null | undefined): N | undefined => { if (!n) return; if (n.k === 'n' && n.a === a) return n; for (const q of n.x || []) { const r = find(q); if (r) return r; } }; const n = find(this.last.over); if (n) n.v = e.detail.value; this.app.input(a, e.detail.value); },
  focus(this: any, e: any) { this.app.focus(e.currentTarget.dataset.a); }, blur(this: any, e: any) { this.app.blur(e.currentTarget.dataset.a); },
  kb(this: any, e: any) { this.app.keyboard(e.detail.height || 0); },
  wheel(this: any, e: any) { const find = (n: N | null | undefined): N | undefined => { if (!n) return; if (n.k === 'w') return n; for (const q of n.x || []) { const r = find(q); if (r) return r; } }, n = find(this.last.over); if (n) n.at = e.detail.value; this.app.wheel(e.currentTarget.dataset.a, e.detail.value); },
  nop() {},
});
