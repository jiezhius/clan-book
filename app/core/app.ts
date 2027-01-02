// 总管：打开以后先去哪一页、弹框开和关、存东西、取最新的树。页面长什么样在 pages/ 里。不碰任何平台的东西，要用就找 P
import { Api, ApiError, Code, Me } from './api';
import { App, Kid0, N, Platform, v } from './platform';
import { Book, clanOf } from './rules/book';
import { Plus } from './tree/layout';
import { beijing } from './rules/days';
import { viewOf, ViewSet } from './rules/view';
import { THEMES } from './tree/theme';
import { TreeView } from './tree/view';
import type { Acts, Host, Sub, Tab } from './host';
import { navIn, type Sheet } from './ui';
import { aboutPage } from './pages/about';
import { addPage } from './pages/add';
import { applyPage } from './pages/apply';
import { booksPage } from './pages/books';
import { callsPage } from './pages/calls';
import { cardPage } from './pages/card';
import { editPage } from './pages/edit';
import { feedPage } from './pages/feed';
import { gravePage } from './pages/grave';
import { guidePage } from './pages/guide';
import { histPage } from './pages/hist';
import { HEAD, treePage } from './pages/tree';
import { invitePage } from './pages/invite';
import { joinPage } from './pages/join';
import { lookPage } from './pages/look';
import { minePage } from './pages/mine';
import { newPage } from './pages/new';
import { photoPage } from './pages/photo';
import { pickPage } from './pages/pick';
import { INTRO, recomPage } from './pages/recom';
import { printPage } from './pages/print';
import { rootsPage } from './pages/roots';
import { sayPage } from './pages/say';
import { splashPage } from './pages/splash';
import { whoPage } from './pages/who';

type Page = '' | 'new' | 'join' | 'book'; // 空的：还没查出来
const SPLASH = 3500, FRESH = 30000; // 启动页看多久；离上次取树多久，才在后台再取一次
export const BAR = 58; // 底栏多高

export function start(P: Platform, q: Record<string, string> = {}): App {
  const api = new Api(P), ACT: Acts = {}, TAKE: Acts = {}, WHEEL: Record<string, (at: number[]) => void> = {};
  let me: Me | null = null, book: Book | null = null, T: TreeView | null = null, page: Page = '', tab: Tab = 'tree', busy = false, ready = false, card = q.b ? q : null;
  let eye = '', more = false, turn = 0, pale = false; // 弹框下面还有内容没露出来，就放一个向下的小箭头
  let sheet: Sheet | null = null, off = false, still = false, two: Sheet | null = null, twoOff = false, kb = 0, to = '', typing = '', say = '', sayUp = false, sayN = 0;
  let splash: 'on' | 'off' | '' = 'on', due = false, lost = false; // due：3.5 秒到了，或者他点过了；lost：没连上
  let only = false; // 全屏：只留族谱
  let sub: Sub | null = null; // 从别的页点进去的整页
  let tip: { q: Plus; x: number; y: number } | null = null, tipJob: any, raw = '', saves = 0, asked = 0, at = 0;

  const view = (): ViewSet => viewOf(me && me.user ? me.user.settings.view : undefined), land = () => P.env.w > P.env.h, low = () => P.env.bottom + (only || land() ? 0 : BAR);

  // ---------- 弹框开、关 ----------
  const words = (n?: N): string => n ? (n.t || '') + (n.x || []).map(words).join('') : ''; // turn：弹框从关着到打开，算新的一回，上一回滚到哪不算数
  const open = (s: Sheet) => { still = !!sheet && !off; if (!still) turn++; off = false; sheet = s; to = ''; two = null; over(); }; // 本来就开着弹框的，直接换，不再从底下升一次
  const close = () => { if (!off) pale = !!tip || !!sheet && !!sheet.clear; tip = null; kb = 0; two = null; if (!sheet) return over(); off = true; over(); const s = sheet; P.later(() => { if (off && sheet === s) { sheet = null; off = false; over(); } }, 220); };
  const open2 = (s: Sheet) => { two = s; twoOff = false; to = ''; over(); }, close2 = () => { if (!two) return; twoOff = true; kb = 0; over(); P.later(() => { if (twoOff) { two = null; twoOff = false; over(); } }, 220); };
  const toast = (t: string, up = false) => { say = t; sayUp = up; const n = ++sayN; over(); P.later(() => { if (n === sayN) { say = ''; over(); } }, Math.max(2200, t.length * 160)); };

  // ---------- 打开时先认人，再决定去哪 ----------
  const mine = () => me && me.user ? me.books.filter(b => b.person_status === 2) : [];
  async function route(): Promise<void> {
    if (card) P.save('out', ''); if (P.load('out')) { me = null; return go('new'); } // 退出登录了的，停在新建页；点邀请卡片的，算重新登录
    me = await api.me(); const has = mine(), c = card ? +card.b : 0, last = me.user && me.user.book_id_last;
    if (c && has.some(b => b.book_id === c)) { card = null; if (last !== c) api.saveMe({ book_id_last: c }).catch(() => {}); return enter(c); } // 点的是自己在的那本：直接进，不用填名字
    if (!has.length) P.save('city', ''); if (c) return go('join'); if (!has.length) return go('new');
    return enter((has.find(b => b.book_id === last) || has[0]).book_id);
  }
  const boot = () => { lost = false; if (splash || !page) draw(); return route().catch(e => { lost = true; if (e.code !== Code.offline) toast(e.message); else if (!splash && page) toast(e.message); draw(); }).then(() => { lift(); }); };
  /** 启动页收起来：时间到了（或者他点过），而且要去的那一页准备好了 */
  const lift = () => { if (splash !== 'on' || !due || lost) return over(); splash = 'off'; over(); P.later(() => { splash = ''; over(); }, 400); };
  const shown = () => page === 'book' ? ready : !!page;
  const go = (p: 'new' | 'join' | 'book') => { if (page !== p) { page = p; if (p !== 'book') { book = sub = null; only = false; } } draw(); lift(); };

  // ---------- 一本族谱：取、换、刷新 ----------
  const put = (b: Book, how: (t: TreeView) => void) => { const w = b.info.native_place; P.save('city', JSON.stringify([w.city_code, w.city_name])); book = b; if (T) how(T); else { T = new TreeView(P, b, view(), () => P.env.top + P.env.nav + (only || land() ? 0 : HEAD), low, { who: p => { soft(); H.show(p.person_id); }, plus, move, rest: () => { if (page === 'book' && tab === 'tree') draw(); } }); T.open(() => { ready = true; draw(); lift(); }); } };
  async function enter(id: number, stay = false) {
    const t = await api.tree(id), same = page === 'book' && book && book.info.book_id === id; raw = JSON.stringify(t); at = Date.now(); asked++; const b = new Book(t);
    if (same) put(b, x => x.update(b)); else { sub = null; if (!stay) tab = 'tree'; only = false; put(b, x => { x.V = view(); x.reset(b, stay); }); if (tab === 'feed') ACT.feed(''); } page = 'book'; draw(); lift(); H2.askApplies();
  }
  const fetchTree = async () => { if (!book) return null; const id = book.info.book_id, s = saves, n = ++asked, t = await api.tree(id); if (n !== asked || s !== saves || !book || book.info.book_id !== id) return null; at = Date.now(); const js = JSON.stringify(t); if (js === raw) return book; raw = js; return new Book(t); };
  /** 取最新的：跟手里一样的不重画；有变化的原地更新，画面不跳。正在填的表单不动 */
  async function pull(): Promise<Book | null> {
    try { const b = await fetchTree(); if (b && b !== book) { put(b, x => x.update(b)); draw(); } return book; }
    catch (e) { if (e instanceof ApiError && (e.code === Code.denied || e.code === Code.gone || e.code === Code.noUser)) { close(); page = ''; await boot(); if (book as Book | null) toast('刚才那本族谱，你已经不在里面了'); else toast('你已经不在那本族谱里了'); return null; } throw e; }
  }
  const soft = () => { if (Date.now() - at > FRESH) { at = Date.now(); pull().catch(() => {}); } };
  /** 改了一个人，不用重新取：本地直接改 */
  const patch = (b: Book) => { raw = JSON.stringify(b.raw); put(b, x => x.update(b)); draw(); };

  // ---------- 树上的 ＋ ----------
  const plus = (q: Plus, x: number, y: number) => { soft(); tip = { q, x, y }; over(); P.cancel(tipJob); tipJob = P.later(() => { if (tip && tip.q === q) H2.addAt(q); }, 550); }; // 先让人看清 ＋ 旁边的提示，再弹表单
  const move = () => { P.cancel(tipJob); if (tip && !sheet) { tip = null; over(); } };

  const H: Host = {
    P, api, get T() { return T!; }, get me() { return me; }, set me(m) { me = m; }, get book() { return book!; }, get busy() { return busy; }, get idle() { return page === 'book' && !sub && (!sheet || off) && !tip && !G.on; }, get tab() { return tab; }, set tab(t) { tab = t; },
    acts: a => { Object.assign(ACT, a); }, takes: a => { Object.assign(TAKE, a); }, wheels: a => { Object.assign(WHEEL, a); },
    draw: () => draw(), over: () => over(), open, close, open2, close2, toast, pull, soft, patch, enter, go, boot,
    who: (id, was) => book && book.byId[id] || was!,
    saved() { saves++; },
    run(f, fail) { if (busy) return; busy = true; draw();
      f().catch(e => { if (!(e instanceof ApiError)) { P.later(() => { throw e; }, 0); return toast('出了点问题，请再试一次'); } if (fail && fail(e)) return; toast(e.message); if (book && (e.code === Code.denied || e.code === Code.gone || e.code === Code.refused)) return pull().then(() => {}).catch(() => {}); if (e.code === Code.noUser) return boot(); })
        .then(() => { busy = false; draw(); }); },
    get V() { return view(); }, look() { if (T) T.look(view()); draw(); }, get only() { return only; }, set only(o) { if (only === o) return; only = o; if (T) T.frame(); }, low, turn(l: boolean) { if (land() !== l) { only = l; P.turn(l); } },
    get card() { return card; }, set card(c) { card = c; }, agreed: false,
    sub(s: Sub) { if (land()) { only = false; P.turn(false); } sub = s; draw(); }, today: beijing, added(b: Book, id: number, by: number) { raw = JSON.stringify(b.raw); at = Date.now(); book = b; const out = T!.added(b, id, by); draw(); return out; }, fetchTree, share: () => INTRO,
  } as Host;
  const S = { splash: splashPage(H), fresh: newPage(H), join: joinPage(H), tree: treePage(H), feed: feedPage(H), mine: minePage(H) }, H2 = { ...addPage(H), ...applyPage(H) };
  const G = guidePage(H, () => page === 'book' && tab === 'tree' && !sub && ready && !splash && !sheet && !tip && !busy && !say && !only && !land() && !!T && T.mode === 'home', S.tree.spots);
  pickPage(H); photoPage(H); lookPage(H); printPage(H); booksPage(H); recomPage(H); whoPage(H); editPage(H); invitePage(H); histPage(H); gravePage(H); callsPage(H); cardPage(H); rootsPage(H); sayPage(H); aboutPage(H);

  // ---------- 画 ----------
  const bar = () => v('bar', ([['tree', '族谱'], ['feed', '动态'], ['mine', '我的']] as const).map(([k, t]) => v('tab' + (k === tab ? ' on' : ''), [v(`ic i-t${k}${k === tab ? '1' : ''}`), v('tbt', t)], { a: 'tab:' + k, y: k })), { s: `top:${P.env.h - BAR - P.env.bottom}px;height:${BAR + P.env.bottom}px`, y: 'bar' });
  /** 族谱页底栏下面垫一截同样的背景，树滑到这里慢慢淡出，不跟底栏的字叠在一起 */
  const foot = () => { const e = P.env, y = e.h - low() - 16; return v('foot', [{ k: 'i', c: 'bgi', src: THEMES[view().bg].pic, s: `top:${-y}px;width:${e.w}px;height:${e.h}px` }], { s: `top:${y}px;height:${e.h - y}px`, y: 'foot' }); };
  /** 不是族谱树的页面：山退到雾里，中间一段能上下滚 */
  const calm = (title: N, body: Kid0[], low: number, skip = 0, key = page + tab) => { const e = P.env, y = e.top + e.nav + skip; return v('full', [v('calm', [{ k: 'i', c: 'bgi pale', src: THEMES[view().bg].pic, s: `width:${e.w}px;height:${e.h}px` }]), title, { k: 's', c: 'scroll', y: 'sc-' + key, s: `top:${y}px;height:${e.h - y - low}px`, x: body.filter((q): q is N => !!q) }], { s: `width:${e.w}px;height:${e.h}px`, y: 'full' }); };
  /** 子页面：左上角返回，底下可以有键 */
  const inner = (s: Sub) => { const e = P.env, y = e.top + e.nav, h = s.topH || 0, f = (s.foot ? s.foot() : []).filter(Boolean), low = f.length ? 72 + e.bottom : 0, c = calm(v('nav', [v('navb', [v('ic i-back'), v('', '返回')], { a: 'unsub' }), v('nt', s.title)], { s: `top:${e.top}px;height:${e.nav}px`, y: 'nav' }), s.draw(), low, h, 'sub-' + s.key);
    c.x!.push(...[h > 0 && v('subt', s.top!(), { s: `top:${y}px;height:${h}px`, y: 'subt' }), f.length > 0 && v('btns bfoot', f, { s: `height:${low}px`, y: 'bfoot' })].filter((q): q is N => !!q)); return c; };
  const nav = (t: string, seal = '', a = '') => v('nav', a ? [v('ttl', [v('seal', seal), v('nt', t), v('ic i-chev')], { a })] : [v('nt', t)], { s: `top:${P.env.top}px;height:${P.env.nav}px${navIn(P.env.w)}`, y: 'nav' });
  function draw() {
    const e = P.env, bg = view().bg, tree = tab === 'tree';
    const x: Kid0[] = page === 'new' ? [calm(nav('大家族谱'), S.fresh(), 0)] : page === 'join' ? [calm(nav(''), S.join(), 0)]
      : page === 'book' && book && sub ? [inner(sub)] : page === 'book' && book ? tree ? [!only && !land() && foot(), ...S.tree(ready), !only && !land() && bar()] : [calm(tab === 'feed' ? nav(`${clanOf(book.info).replace(/族谱$/, '')}动态`, book.info.surname[0], 'books') : nav('我的'), tab === 'feed' ? S.feed() : S.mine(), low()), bar()]
      : [v('full', [v('calm', [{ k: 'i', c: 'bgi pale', src: THEMES[view().bg].pic, s: `width:${e.w}px;height:${e.h}px` }]), lost ? v('wait', '网络不好，点一下重试', { a: 'boot' }) : v('wait', '正在打开…')], { s: `width:${e.w}px;height:${e.h}px`, y: 'full' })];
    P.show('back', v('ground', [{ k: 'i', c: 'bgi', src: THEMES[bg].pic, s: `width:${e.w}px;height:${e.h}px` }])); P.show('page', v('page t-' + bg, x)); over();
  }
  const onTree = () => page === 'book' && tab === 'tree' && !sub;
  function over() {
    const k = two ? 't-' + two.key : sheet ? 's-' + sheet.key : '', fresh = k !== eye; if (fresh) { eye = k; more = false; }
    G.ask(); if (onTree() && ready && !splash && !G.on) S.tree.lampRun(); const e = P.env, g = page === 'book' && G.draw(), s = sheet && boxOf(sheet, false), t = two && boxOf(two, true); if (sheet && !s) { sheet = null; off = false; }
    P.show('over', v('over', [
      !!tip && { ...S.tree.tip(tip, !!sheet), y: 'tip' },
      !!s && v('mask' + (off ? ' off' : '') + ((off ? pale : tip || sheet!.clear) ? ' clear' : ''), undefined, { a: 'close', y: 'm1' }), !!s && { ...s, y: 's-' + sheet!.key },
      !!t && v('mask' + (twoOff ? ' off' : ''), undefined, { a: 'close2', y: 'm2' }), !!t && { ...t, y: 't-' + two!.key },
      g,
      !!say && v('toast' + (sayUp && onTree() ? ' up' : ''), [v('tsay', say)], { y: 'say', s: `top:${sayUp && onTree() ? e.top + e.nav + HEAD + 12 : Math.round((e.h - kb) * .45)}px` }),
      !!splash && { ...S.splash(splash === 'off', lost, due && !shown()), y: 'splash' },
    ]));
    if (fresh) P.below(k && (two ? 'bd2' : 'bd1'), m => { if (eye === k && m !== more) { more = m; over(); } });
  }
  function boxOf(s: Sheet, top: boolean): N | null {
    const o = s.draw(); if (!o) return null; const e = P.env, L = land(), up = top === !!two ? kb : 0, out = top ? twoOff : off, head = o.head ? s.clear ? 30 : 92 : (o.title ? 30 : 0) + (o.sub ? 24 : 0) + 12, low = (up ? 0 : e.bottom) + 16, id = top ? 'bd2' : 'bd1', dn = more && top === !!two;
    const room = Math.min(L ? e.h - 44 : top ? e.h * .8 : e.h * (o.tall ? .88 : .7), e.h - up - e.top - 16) - 26 - head - (o.btns ? 50 : 0) - low;
    return v('sheet' + (L ? ' side' : '') + (out ? ' off' : '') + (top ? ' two' : still ? ' still' : ''), [v('grab'), o.head || !!o.title && v('big', o.title), !o.head && !!o.sub && v('sub', o.sub), { k: 's', c: 'body' + (o.head ? '' : ' bgap') + (dn ? ' fade' : ''), y: 'body', id, keep: top ? undefined : `${turn} ${s.key} ${o.title || words(o.head)}`, s: `max-height:${Math.round(room)}px`, to: to || o.to || '', x: [...o.body.filter((q): q is N => !!q).map((q, i) => i || o.head ? q : { ...q, c: q.c + ' bfir' }), v('endl', undefined, { y: 'endl', id: id + 'e' })] },
      dn && v('dn', [v('dnb', [v('ic i-dnr')], { a: 'down' })], { y: 'dn' }),
      !!o.btns && v('btns', o.btns.filter((q): q is N => !!q).map(b => busy && / pri/.test(b.c!) ? { ...b, c: b.c + ' dim', b: undefined } : b))], { a: 'no', s: `bottom:${up}px;padding-bottom:${low}px${L ? `;left:${Math.round(e.w - Math.min(380 + e.side, e.w * .58))}px` : ''}` });
  }

  H.acts({
    /** 退出登录以后，点「重新登录」：从认人那一步走，不用再授权手机号 */
    relogin() { P.save('out', ''); H.run(() => route().catch(e => { P.save('out', '1'); throw e; })); },
    no() {}, close, close2, down() { P.down(two ? 'bd2' : 'bd1'); }, unsub() { sub = null; draw(); }, boot: () => { boot(); },
    tab(a) { if (tab === a) return; if (a === 'tree') soft(); tab = a as Tab; if (sheet) close(); if (a === 'feed') ACT.feed(''); draw(); },
  });
  const A: App = {
    tap(a) { const i = a.indexOf(':'), k = i < 0 ? a : a.slice(0, i); if (k === 'splash') { if (lost) return void boot(); due = true; return lift(); } if (busy || off && k !== 'close') return; if (ACT[k]) ACT[k](i < 0 ? '' : a.slice(i + 1)); },
    got(a, s) { if (TAKE[a]) TAKE[a](s); }, input(a, s) { if (TAKE[a]) TAKE[a](s); }, // 正在打的字只记下来，不重画：画面不动，光标就不会跳
    wheel(a, x) { if (WHEEL[a]) WHEEL[a](x); },
    focus(a) { typing = 'f-' + a.replace(/^\w+\./, ''); if (kb) { to = typing; over(); } }, blur() { typing = to = ''; },
    keyboard(h) { if (h === kb) return; kb = h; to = ''; over(); if (h && typing) P.later(() => { to = typing; over(); }, 60); }, // 先让弹框变矮，再滚到正在填的那一行：一起变的话会滚不到位
    tree: m => { if (T) T.on1(m); }, resize() { tip = null; if (T) { T.resize(); if (land() && !T.whole && T.mode !== 'hang') T.toggle(true); } draw(); }, // 横过来矮，先看父母、我、子女三代
    card: menu => menu ? INTRO : H.share(),
    wake() { if (splash || busy) return; if (page === 'book') pull().then(b => { if (b) H2.askApplies(); }).catch(() => {}); else if (page === 'new' && me && me.user && me.user.apply_status === 1) route().catch(() => {}); },
  };
  draw(); P.later(() => { due = true; lift(); draw(); }, SPLASH); boot();
  return Object.defineProperties(A, { T: { get: () => T }, b: { get: () => book }, H: { value: H }, at: { get: () => ({ page, tab, sub: sub ? sub.key : '', splash, busy, guide: G.on, sheet: sheet && !off ? sheet.key : '', two: two && !twoOff ? two.key : '' }) } }); // 验收页和检查用的
}
