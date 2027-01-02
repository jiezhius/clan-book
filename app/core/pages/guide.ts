// 第一次进族谱的引导：一处一处亮出来，说清能做什么。「三种看法」和「双指缩放」那两步，后面的树真的跟着变。每人只看一次
import type { Host } from '../host';
import { Kid0, N, v } from '../platform';
import type { Cam, Mode } from '../tree/view';
import { btn } from '../ui';
import { homeName } from './tree';

export interface Rect { x: number; y: number; w: number; h: number }
type Step = 'who' | 'tabs' | 'zoom' | 'tools' | 'keys' | 'bar';
const MANY = 6, WAIT = 700, STAY = 700, MOVE = 1300, TURN = 1600; // 不到六个人，一屏就看全了，先不教缩放；手指停多久、动多久；三种看法各看多久
const MODES: Mode[] = ['home', 'all', 'hang'], A0 = 15, A1 = 33, sin = (a: number) => Math.sin(a * Math.PI / 180); // 两根手指绕着掌心，从夹角 15 度张开到 33 度

export function guidePage(H: Host, free: () => boolean, spots: () => Record<'tabs' | 'tools' | 'keys' | 'bar', Rect>) {
  let list: Step[] = [], at = 0, wait: any = 0, job: any = 0, k = 0, big = false, base: Cam | null = null;
  const seen = () => H.me && H.me.user && H.me.user.settings.seen || [], step = () => list[at];
  const todo = (): Step[] => { const s = seen(), all = !s.includes('guide'), zoom = !s.includes('zoom') && H.book.count >= MANY; return [all && 'who', all && 'tabs', zoom && 'zoom', all && 'tools', all && 'keys', all && 'bar'].filter((q): q is Step => !!q); };
  /** 手指画多大、指尖落在哪：在标签和底下那张卡片正中间 */
  const hand = () => { const e = H.P.env, z = Math.min(290, e.w * .78) / 260, top = (116 + e.h - 200 - e.bottom) / 2 - 110 * z; return { z, x: e.w / 2, y: top + 50 * z }; };
  const most = () => Math.min(sin(A1) / sin(A0), 2 / base!.s);

  function begin() {
    big = false; k = 0; const s = step(), T = H.T;
    if (s === 'tabs') { const go = () => { job = H.P.later(() => { k = (k + 1) % 3; T.set(MODES[k], H.book.me, true); H.draw(); go(); }, TURN); }; go(); }
    if (s === 'zoom') { base = { ...T.cam }; const go = (ms: number) => { job = H.P.later(() => { big = !big; const p = hand(); T.pinch(base!, big ? most() : 1, p.x, p.y, MOVE); H.over(); go(MOVE + STAY); }, ms); }; go(STAY); }
  }
  function end() { H.P.cancel(job); const s = step(), p = hand(); if (s === 'tabs') { H.T.set('home', H.book.me, true); H.draw(); } if (s === 'zoom' && base) H.T.pinch(base, 1, p.x, p.y, 300); base = null; }
  function done() {
    end(); const was = seen(), now = [...new Set([...was, 'guide', ...(was.includes('zoom') || list.includes('zoom') ? ['zoom'] : [])])]; list = []; at = 0;
    if (H.me && H.me.user) H.me.user.settings.seen = now; H.api.saveMe({ settings: { seen: now } }).catch(() => {}); H.over(); // 没存上的，下次再放一遍
  }
  H.acts({ guide(a) { if (!list.length) return; if (a === 'skip' || at === list.length - 1) return done(); end(); at++; begin(); H.over(); } });

  const line = (ic: string, t: string, s: string) => v('gl', [v('ic ' + ic), v('glt', t), v('gls', s)]), cols = (on: number, ...a: [string, string][]) => v('gtx', a.map(([t, s], i) => v('gco' + (i === on ? ' on' : ''), [v('gcs', t), v('gcb', s)])));
  const words = (s: Step): [string, Kid0[]] => s === 'who' ? ['加家人，看资料', [line('i-gadd', '点 ＋', '哪边缺人，就在哪边加'), line('i-gwho', '点头像', '看资料、改资料、邀请他')]]
    : s === 'tabs' ? ['三种看法，点一下就换', [cols(k, ['最近的家人', homeName(H.book, H.book.me)], ['所有人', '全族'], ['老谱的样子', '吊线图'])]]
    : s === 'zoom' ? ['用两根手指', [cols(big ? 0 : 1, ['往两边拉', '放大'], ['往中间收', '缩小'])]]
    : s === 'tools' ? ['看全图，换样子', [line('i-all', '看全图', '整张族谱放到一屏里'), line('i-pho', '拍老族谱', '自动录进来，正在开发'), line('i-set', '显示设置', '换背景、换字体')]]
    : s === 'keys' ? ['横着看，打印出来', [line('i-turn', '横过来', '屏幕更宽，看得更全'), line('i-print', '导出和打印', '存成高清图片')]]
    : ['动态和我的', [line('i-tfeed', '动态', '家里谁改了什么、谁快过生日'), line('i-tmine', '我的', '邀请家人、切换族谱')]];
  function draw(): N | null {
    if (!list.length) return null; const e = H.P.env, s = step(), last = at === list.length - 1, [t, x] = words(s), zoom = s === 'zoom';
    const keys = v('gks', [list.length > 1 && v('gno', `${at + 1} / ${list.length}`), !last && v('gsk', '跳过', { a: 'guide:skip' }), last ? btn('知道了', 'guide:next', true) : { ...btn('下一步', 'guide:next', true), c: 'btn pri nx' }]), body = [v('gt', t), ...x, keys];
    if (zoom) { const p = hand(), q = `width:${60 * p.z}px;height:${190 * p.z}px;left:${p.x - 30 * p.z}px;top:${p.y - 30 * p.z}px;transform-origin:${30 * p.z}px ${180 * p.z}px;`, a = big ? Math.asin(Math.min(1, sin(A0) * most())) * 180 / Math.PI : A0;
      return v('guide dim', [v('gf', undefined, { s: `${q}transform:rotate(${-a}deg)`, y: 'l' }), v('gf', undefined, { s: `${q}transform:rotate(${a}deg)`, y: 'r' }), v('gcard low', body, { a: 'no', s: `padding-bottom:${e.bottom + 14}px`, y: 'card' })], { a: 'guide:next', y: 'guide' }); }
    const r = s === 'who' ? H.T.spot(H.book.me) : spots()[s], up = r.y > e.h - r.y - r.h; // 卡片放在空地方大的那一边
    return v('guide', [v('gh', [v('gr')], { s: `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`, y: 'hole' }), v('gcard', body, { a: 'no', s: up ? `bottom:${e.h - r.y + 14}px` : `top:${r.y + r.h + 14}px`, y: 'card' })], { a: 'guide:next', y: 'guide' });
  }
  /** 树摆好了、没开着别的，停一下再放 */
  const ask = () => { if (wait || list.length || !free() || !H.me || !H.me.user || !todo().length) return; wait = H.P.later(() => { wait = 0; if (list.length || !free()) return ask(); list = todo(); at = 0; begin(); H.over(); }, WAIT); };
  return { draw, ask, get on() { return list.length > 0; } };
}
