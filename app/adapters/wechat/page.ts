// 微信适配：核心说的「放一行字、一个按钮」交给 index.wxml 里的模板摆；手势在 gesture.wxs 里跑
import { App, diff, Env, N, Part, Photo, Platform, tidy } from '../../core/platform';
import { start } from '../../core/app';
declare const wx: any, Page: any, getApp: any, CLOUD: string; // CLOUD：云环境编号，打包时放进来

function env(): Env {
  const w = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync(), m = wx.getMenuButtonBoundingClientRect(), d = wx.getDeviceInfo ? wx.getDeviceInfo() : wx.getSystemInfoSync(), a = wx.getAppBaseInfo ? wx.getAppBaseInfo() : d, top = w.statusBarHeight || 20;
  return { w: w.windowWidth, h: w.windowHeight, top, nav: (m && m.height ? (m.top - top) * 2 + m.height : 44), bottom: w.safeArea ? Math.max(0, w.screenHeight - w.safeArea.bottom) : 0, dpr: w.pixelRatio, side: w.safeArea ? Math.max(0, w.safeArea.left) : 0, name: `${d.platform === 'devtools' ? '模拟器 devtools ' : ''}${d.model}，${d.system}，微信 ${a.version}，基础库 ${a.SDKVersion}` };
}
// 核心只写文件名，微信里图片要写全路径；用户选的照片本来就是全的
const full = (n: N): N => { if (n.k === 'i' && n.src && !/^(\/|\w+:)/.test(n.src)) n.src = '/assets/' + n.src; (n.x || []).forEach(full); return n; };
Page({
  data: { msg: { l: [] }, cv: [{ w: 1, h: 1 }, { w: 1, h: 1 }, { w: 1, h: 1 }], flat: false, pic: ['', '', ''], back: null, edge: null, page: null, over: null, band: null, turn: 'portrait' },
  onLoad(this: any, q: Record<string, string>) { // 点卡片进来的，网址上带着哪本、谁发的
    for (const k in q) try { q[k] = decodeURIComponent(q[k]); } catch { /* 本来就没转过 */ }
    const self = this, E = env(), last: Record<string, N | null> = { back: null, edge: null, page: null, over: null, band: null }; let pend: Record<string, any> | null = null, after: (() => void)[] = [], app: App;
    // 同一时刻的几处改动合成一次传：传得太勤会卡
    const put = (o: Record<string, any>, ok?: () => void) => { if (ok) after.push(ok); if (pend) { Object.assign(pend, o); return; } pend = o; Promise.resolve().then(() => { const d = pend!, f = after; pend = null; after = []; self.setData(d, () => f.forEach(g => g())); }); };
    const cv: { c: any; x: any; w: number; h: number }[] = [], pics: Record<string, any> = {}; this.last = last; this.wait = []; const old: string[] = [];
    const node = (i: number, ok: (q: any) => void) => cv[i] ? ok(cv[i]) : wx.createSelectorQuery().select('#c' + i).fields({ node: true }).exec((r: any) => { const c = r[0].node; cv[i] = { c, x: c.getContext('2d'), w: 0, h: 0 }; ok(cv[i]); });
    // 缩小一张照片：普通的长边 1600；头像裁成正方形，偏上取景，大小两张
    const info = (src: string) => new Promise<any>((ok, no) => wx.getImageInfo({ src, success: ok, fail: no })), less = (src: string, o: object) => new Promise<string>((ok, no) => wx.compressImage({ src, quality: 85, ...o, success: (r: any) => ok(r.tempFilePath), fail: no }));
    const crop = (src: string, w: number, h: number, size: number) => new Promise<string>((ok, no) => wx.createSelectorQuery().select('#c3').fields({ node: true }).exec((r: any) => { const c = r[0].node, m = c.createImage(), k = Math.min(w, h); m.onload = () => { c.width = c.height = size; c.getContext('2d').drawImage(m, (w - k) / 2, (h - k) * .3, k, k, 0, 0, size, size); wx.canvasToTempFilePath({ canvas: c, x: 0, y: 0, width: size, height: size, destWidth: size, destHeight: size, fileType: 'jpg', quality: .85, success: (z: any) => ok(z.tempFilePath), fail: no }); }; m.onerror = no; m.src = src; }));
    const shrink = async (src: string, face: boolean): Promise<Photo> => { const { width: w, height: h } = await info(src); if (face) return { big: await crop(src, w, h, 720), small: await crop(src, w, h, 216) }; const z = Math.max(w, h); return { big: await less(src, z <= 1600 ? {} : w > h ? { compressedWidth: 1600 } : { compressedHeight: 1600 }), small: '' }; };
    let eye: any = null; self.spot = {}; const roll = (n: N | null): N | undefined => { if (!n) return; if (n.keep) return n; for (const q of n.x || []) { const r = roll(q); if (r) return r; } };
    const P: Platform = {
      below(id, f) { if (eye) eye.disconnect(); eye = null; if (!id) return; put({}, () => { if (eye) eye.disconnect(); eye = wx.createIntersectionObserver(self); eye.relativeTo('#' + id).observe('#' + id + 'e', (r: any) => f(!(r.intersectionRatio > 0))); }); }, // 等弹框摆好了再盯
      down(id) { wx.createSelectorQuery().select('#' + id).fields({ node: true, size: true, scrollOffset: true }).exec((r: any) => { const q = r[0]; if (q && q.node) q.node.scrollTo({ top: q.scrollTop + q.height * .8, animated: true }); }); },
      env: E, t0: getApp().t0,
      show(part: Part, n) { const b = full(tidy(n)), a = last[part], had = roll(a), now = roll(b); if (now) now.top = had && had.keep === now.keep ? had.top : self.spot[now.keep!] || 0; last[part] = b; const d = a ? diff(a, b, part, {}) : { [part]: b }; if (Object.keys(d).length) put(d); },
      send: l => put({ msg: { l } }),
      surface(i, w, h, ok) {
        const go = () => node(i, q => { const z = Math.min(3, E.dpr), W = Math.round(w * z), H = Math.round(h * z); if (q.w !== W || q.h !== H) { q.c.width = q.w = W; q.c.height = q.h = H; } q.x.setTransform(z, 0, 0, z, 0, 0); q.x.clearRect(0, 0, w, h); ok(q.x); });
        const k = self.data.cv[i]; if (k.w === w && k.h === h) go(); else put({ [`cv[${i}]`]: { w, h } }, go);
      },
      // 模拟器里画布永远盖在最上面，个别手机也会这样（官方叫同层渲染失败）。这时把画好的转成图片来显示，就不会盖住标题和弹框
      shown(i, ok) { const c = cv[i].c;
        if (self.data.flat) return wx.canvasToTempFilePath({ canvas: c, x: 0, y: 0, width: c.width, height: c.height, destWidth: c.width, destHeight: c.height, fileType: 'png', success: (r: any) => { const was = old[i]; old[i] = r.tempFilePath; self.wait[i] = () => { self.wait[i] = null; ok(); if (was) wx.getFileSystemManager().unlink({ filePath: was, fail() {} }); }; put({ [`pic[${i}]`]: r.tempFilePath }); }, fail: ok });
        if (c.requestAnimationFrame) c.requestAnimationFrame(() => c.requestAnimationFrame(ok)); else setTimeout(ok, 34); },
      tick(f) { const c = cv[1] && cv[1].c; if (c && c.requestAnimationFrame) c.requestAnimationFrame(f); else setTimeout(f, 16); },
      image(src, ok) { if (pics[src]) return ok(pics[src]); node(1, q => { const m = q.c.createImage(); m.onload = () => { pics[src] = m; ok(m); }; m.onerror = () => ok(null); m.src = /^\w+:/.test(src) ? src : '/assets/' + src; }); },
      sketch(w, h, draw, ok, pics = []) { wx.createSelectorQuery().select('#c3').fields({ node: true }).exec(async (r: any) => { const c = r[0].node, im = await Promise.all(pics.map(f => new Promise<any>(z => { const m = c.createImage(); m.onload = () => z(m); m.onerror = () => z(null); m.src = /^\w+:/.test(f) ? f : '/assets/' + f; }))); c.width = w; c.height = h; draw(c.getContext('2d'), im); wx.canvasToTempFilePath({ canvas: c, x: 0, y: 0, width: w, height: h, destWidth: w, destHeight: h, fileType: 'png', success: (z: any) => ok(z.tempFilePath) }); }); },
      choose(n, face, ok, no) { wx.chooseMedia({ count: n, mediaType: ['image'], sizeType: ['compressed'], fail: (e: any) => { if (!/cancel/.test(e.errMsg)) no('没打开相册，请再试一次'); }, success: async (r: any) => { try { const out: Photo[] = []; for (const f of r.tempFiles) out.push(await shrink(f.tempFilePath, face)); ok(out); } catch { no('这张打不开，换一张试试'); } } }); },
      upload(file, ok, no) { if (!CLOUD) return no('图片要等云环境开好才能传'); const bad = () => no('照片没传上去，请再试一次'), ext = /\.png$/i.test(file) ? 'png' : 'jpg', name = Array.from({ length: 24 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
        wx.cloud.uploadFile({ cloudPath: `img/${name.slice(0, 2)}/${name}.${ext}`, filePath: file, fail: bad, success: (r: any) => wx.cloud.getTempFileURL({ fileList: [r.fileID], fail: bad, success: (q: any) => { const u = q.fileList[0].tempFileURL; if (u) ok(u.split('?')[0]); else bad(); } }) }); }, // 所有人可读的文件，网址不会过期
      copy(t, ok) { wx.setClipboardData({ data: t, success: () => { wx.hideToast(); ok(); } }); }, // 它自己会冒一句「内容已复制」，这里我们自己说
      post(src, ok, no) { wx.showShareImageMenu({ path: src, success: ok, fail: (e: any) => no(/cancel/.test(e.errMsg) ? '' : '没发出去，请再试一次') }); },
      where(ok, no) { wx.chooseLocation({ success: (r: any) => ok({ lat: r.latitude, lng: r.longitude, name: r.name || r.address || '' }), fail: (e: any) => no(/cancel/.test(e.errMsg) ? '' : '现在选不了位置，先写一下在哪里、怎么走') }); },
      guide(s) { wx.openLocation({ latitude: s.lat, longitude: s.lng, name: s.name, scale: 16 }); },
      request(method, path, data, ok, no) { if (!CLOUD) return no(); const get = method === 'GET', qs = get ? Object.entries(data).map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`).join('&') : '';
        wx.cloud.callContainer({ config: { env: CLOUD }, path: path + (qs && '?' + qs), method, header: { 'X-WX-SERVICE': 'cb-server', 'x-client': 'wechat' }, data: get ? undefined : data, success: (r: any) => ok(r.data), fail: no }); },
      load: k => String(wx.getStorageSync(k) || ''), save: (k, t) => wx.setStorage({ key: k, data: t }), keep(src, _, ok, no) { wx.saveImageToPhotosAlbum({ filePath: src, success: ok, fail: (e: any) => { if (/cancel/.test(e.errMsg)) return no(''); if (!/auth|deny/.test(e.errMsg)) return no('没存上，请再试一次'); wx.showModal({ title: '需要存到相册的权限', content: '点「去打开」，把「添加到相册」打开，再回来存一次', confirmText: '去打开', success: (r: any) => { if (r.confirm) wx.openSetting(); } }); no(''); } }); },
      turn: land => self.setData({ turn: land ? 'landscape' : 'portrait' }), // 转好了微信会叫 onResize
      call: t => wx.makePhoneCall({ phoneNumber: t, fail() {} }),
      later: (f, ms) => setTimeout(f, ms), cancel: id => clearTimeout(id),
    };
    this.E = E; this.setData({ flat: /devtools/.test(E.name) }); this.go = () => { app = this.app = start(P, q); };
  },
  onReady(this: any) { this.go(); },
  onShow(this: any) { if (this.app) this.app.wake(); }, // 从别处切回来；点卡片进来的，微信会重新开这一页，走 onLoad
  onShareAppMessage(this: any, e: any) { const c = this.app.card(e.from !== 'button'); if (e.from === 'button') this.app.got(e.target.dataset.a, ''); return { title: c.title, imageUrl: /^(\/|\w+:)/.test(c.image) ? c.image : '/assets/' + c.image, path: '/pages/index/index?' + Object.keys(c.query).map(k => `${k}=${encodeURIComponent(c.query[k])}`).join('&') }; },
  phone(this: any, e: any) { if (e.detail.code) this.app.got(e.currentTarget.dataset.a, e.detail.code); }, // 没点允许的，没有凭证，什么都不做
  avatar(this: any, e: any) { if (e.detail.avatarUrl) this.app.got(e.currentTarget.dataset.a, e.detail.avatarUrl); },
  // 这台手机的画布盖不住：换成图片，重画一遍
  over(this: any) { if (this.data.flat) return; this.setData({ flat: true }); if (this.app) this.app.resize(); },
  loaded(this: any, e: any) { const f = this.wait[e.currentTarget.dataset.i]; if (f) f(); },
  onResize(this: any) { if (!this.app) return; const e = env(); if (e.w === this.E.w && e.h === this.E.h) return; Object.assign(this.E, e); this.app.resize(); }, // 横过来、竖回来
  tree(this: any, m: any) { this.app && this.app.tree(m); },
  tap(this: any, e: any) { this.app.tap(e.currentTarget.dataset.a); },
  // 用户打的字，微信那边自己留着；这里只记一份，免得下次比对时又传回去
  input(this: any, e: any) { const a = e.currentTarget.dataset.a, find = (n: N | null | undefined): N | undefined => { if (!n) return; if ((n.k === 'n' || n.k === 'm') && n.a === a) return n; for (const q of n.x || []) { const r = find(q); if (r) return r; } }; const n = find(this.last.over) || find(this.last.page); if (n) n.v = e.detail.value; this.app.input(a, e.detail.value); },
  focus(this: any, e: any) { this.app.focus(e.currentTarget.dataset.a); }, blur(this: any) { this.app.blur(); },
  kb(this: any, e: any) { this.app.keyboard(e.detail.height || 0); },
  wheel(this: any, e: any) { const find = (n: N | null | undefined): N | undefined => { if (!n) return; if (n.k === 'w') return n; for (const q of n.x || []) { const r = find(q); if (r) return r; } }, n = find(this.last.over); if (n) n.at = e.detail.value; this.app.wheel(e.currentTarget.dataset.a, e.detail.value); },
  roll(this: any, e: any) { const k = e.currentTarget.dataset.k; if (k) this.spot[k] = e.detail.scrollTop; }, // 弹框里滚到了哪
  nop() {},
});
