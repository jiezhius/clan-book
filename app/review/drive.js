// 像人一样用手机：只点页面上真有的键。验收页的场景、自动检查都用它
const PORT = new URLSearchParams(location.search).get('api'), API = 'http://localhost:' + (PORT || 8787), wait = ms => new Promise(r => setTimeout(r, ms));
const until = async (f, say, ms = 6000) => { for (const end = Date.now() + ms; ;) { const r = f(); if (r) return r; if (Date.now() > end) throw Error(typeof say === 'function' ? say() : say); await wait(30); } };
const dev = (p, m = 'GET') => fetch(API + p, { method: m }).then(r => r.json()).then(r => r.data);
if (PORT) { const m = {}, f = { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; for (const k in f) Object.defineProperty(m, k, { value: f[k] }); Object.defineProperty(window, 'localStorage', { value: m }); } // 几格同时跑的时候，各存各的
let size = [390, 844, 47, 34], offline = false, lastCard = null;
const hooks = { sent() {}, open() {} };
const LOGS = [], snap = (a, t, n = 260) => LOGS.push(t + ' ▸ ' + a.text.slice(0, n) + (a.toast ? ' ｜toast:' + a.toast : '')); // 自己测用：go(async a => …)，把每一步看到的字记下来
const fresh = async () => { for (const k of Object.keys(localStorage)) if (k.startsWith('clan-book.')) localStorage.removeItem(k); await dev('/dev/reset', 'POST'); }; // 数据库和手机里存的，一起恢复成一开始的样子
const go = async f => { LOGS.length = 0; try { await f(ONE, TWO); } catch (e) { LOGS.push('停：' + e.message); } return LOGS; };
addEventListener('error', e => LOGS.push('报错：' + e.message)); addEventListener('unhandledrejection', e => LOGS.push('报错：' + (e.reason && e.reason.message || e.reason)));
class Phone {
  constructor(slot) { this.slot = slot; slot.innerHTML = '<div class="cap0"><select></select><span class="say"></span></div><div class="ph"></div>'; this.el = slot.querySelector('.ph'); }
  /** 换成某个人的手机，从头打开。q：点的是哪张卡片；splash：留着启动页不跳过 */
  async open(who, q, o = {}) {
    if (this.A) this.A.stop(); this.who = who; const [w, h, top, bottom] = size, p = PEOPLE.find(p => p.openid === who), ph = this.el; this.slot.style.display = '';
    const c = document.createElement('div'), fit = (w, h, t) => { c.style.top = t + 'px'; ph.style.cssText = `width:${w}px;height:${h}px;zoom:${Math.min(1, (innerHeight - 92) / h, (innerWidth - 400 - (TWO && this === TWO || TWO && TWO.A ? 24 : 0)) / (TWO && (this === TWO || TWO.A) ? 2 : 1) / (w + 18))}`; }; fit(w, h, top + 6);
    this.A = ClanBook.mount(ph, { env: { w, h, top, nav: 44, bottom }, dir: '../dist/web/assets/', api: API, who, phone: p.phone, q, fakeKeyboard: Math.round(h * .38), offline: () => offline, slow: o.slow, turned: on => on ? fit(h, w, 6) : fit(w, h, top + 6), sent: c => { lastCard = c; hooks.sent(c); } });
    if (this === TWO) ONE.el.style.zoom = ph.style.zoom; // 两台手机一样大
    c.className = 'cap'; c.innerHTML = '<span>···</span><span>◎</span>'; ph.append(c); hooks.open(this);
    if (o.splash) return; this.A.tap('splash'); await until(() => !this.A.at.splash, `${p.name}打开后，一直停在启动页`, 9000); await wait(60);
  }
  $(s) { return this.el.querySelector(s); } all(s) { return [...this.el.querySelectorAll(s)]; }
  /** 现在最上面那一层：微信的弹窗、叠着的滚轮、弹框、页面 */
  get layer() { return this.$('.wxm') || this.$('.sheet.two:not(.off)') || this.$('.sheet:not(.off):not(.two)') || this.$('.app'); }
  get text() { return this.layer.textContent; } get toast() { return (this.$('.toast') || {}).textContent || ''; } get title() { return (this.layer.querySelector('.big,.wname') || {}).textContent || ''; }
  key(s) { const l = [...this.layer.querySelectorAll('[data-a],.wxb')]; return l.find(e => e.dataset.a === s) || l.find(e => (e.dataset.a || '').startsWith(s + ':')) || l.find(e => e.textContent === s) || l.find(e => e.textContent.startsWith(s)) || l.find(e => e.textContent.includes(s) && e.dataset.a !== 'no'); }
  async tap(s) { if (this.A.at.guide && !s.startsWith('guide')) { this.A.tap('guide:skip'); await wait(40); } const e = await until(() => !this.A.at.busy && this.key(s), () => `页面上没有「${s}」这个键，现在是：${this.text.slice(0, 80)}`); e.click(); await wait(40); }
  async shut() { this.A.tap('close'); await wait(260); } // 点弹框外面
  async see(s, ms) { await until(() => this.text.includes(s) || this.toast.includes(s), () => `没看到「${s}」，现在是：${this.text.slice(0, 120)}｜${this.toast}`, ms); }
  async type(id, s) { const e = await until(() => this.layer.querySelector(`#f-${id} input,#f-${id} textarea`), () => `没有「${id}」这个输入框，现在是：${this.text.slice(0, 80)}`); e.focus(); e.value = s; e.dispatchEvent(new Event('input', { bubbles: true })); e.blur(); await wait(90); }
  /** 点树上的 ＋：dir 是上下左右，next 是往哪两个人中间加 */
  async plus(dir, name) { const T = this.A.T, p = this.A.b.people.find(p => p.name === name), q = T.L.plus.find(q => q.dir === dir && q.id === (p || {}).person_id); if (!q) throw Error(`${name}的${dir}边没有 ＋`); T.on1({ t: 'tap', x: q.x * T.cam.s + T.cam.tx, y: q.y * T.cam.s + T.cam.ty, ...T.cam }); await until(() => this.$('.sheet:not(.off)'), '点了 ＋ 没出表单'); await wait(60); }
  async card(name) { const p = this.A.b.people.find(p => p.name === name); if (!p) throw Error('树上没有' + name); this.A.H.show(p.person_id); await this.see(name); await wait(250); }
  /** 滚轮转到某一项，从左往右一列列转 */
  async roll(...ts) { for (let i = 0; i < ts.length; i++) { const cs = [...this.layer.querySelectorAll('.wcol')], at = cs.map(c => Math.round(c.scrollTop / 42)), k = [...cs[i].children].findIndex(e => e.textContent === ts[i] || e.textContent.startsWith(ts[i])); if (k < 0) throw Error(`滚轮上没有「${ts[i]}」`); at[i] = k; this.A.wheel(this.A.at.two || 'day', at); await wait(40); } }
  get kb() { return this.$('.fakekb'); } focus(id) { const e = this.layer.querySelector(`#f-${id} input,#f-${id} textarea`); e.focus(); if (!document.hasFocus()) e.dispatchEvent(new Event('focus')); } // 窗口不在最前面时，浏览器不发这个事件
  person(name) { return this.A.b.people.find(p => p.name === name); }
}
