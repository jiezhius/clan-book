// 导出和打印：右下角的键。一期只有大单页能存成高清图，装订成书、布挂图、打印文件、帮忙印都放着入口，点了说一声
import type { Host } from '../host';
import { Kid0, v } from '../platform';
import { clanOf } from '../rules/book';
import { viewOf } from '../rules/view';
import { hangSheet, paintHang } from '../tree/hang';
import type { Ctx } from '../tree/paint';
import { btn } from '../ui';

const A = 1.414, LATER = '暂时还不支持', BIG = 4096; // 纸的长边比短边；高清图长边多少像素，再大有的手机画不出来
export function printPage(H: Host) {
  let pics = { book: '', map: '', cloth: '' }, land = false, busy = false, n = 0;
  const sheet = (k: number) => hangSheet(H.book, viewOf(H.V), H.T.seen, k);
  /** 大单页：长边画成 px 个像素 */
  const map = (px: number, ok: (src: string) => void) => { const s = sheet(A), z = px / Math.max(s.w, s.h), w = Math.round(s.w * z), h = Math.round(s.h * z); land = s.land; H.P.sketch(w, h, c => { paintHang(c, H.book, s.L, { x: 0, y: 0, w, h, s: z }, 0, s.w, s.h); }, ok); };
  /** 布挂图：上下两根木杆，上面一根挂绳 */
  const cloth = (px: number, ok: (src: string) => void) => { const { L, w, h } = sheet(1.5), u = w / 100, W = w + 14 * u, Q = h + 28 * u, z = px / Math.max(W, Q);
    H.P.sketch(Math.round(W * z), Math.round(Q * z), c => { c.save(); c.scale(z, z); c.translate(7 * u, 22 * u); c.lineCap = 'round';
      const line = (col: string, l: number, ...p: [number, number][]) => { c.strokeStyle = col; c.lineWidth = l; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }, rod = (y: number, t: number) => { line('#6a4326', t, [-5 * u + t / 2, y + t / 2], [w + 5 * u - t / 2, y + t / 2]); line('rgba(255,255,255,.22)', t * .16, [-5 * u + t / 2, y + t * .26], [w + 5 * u - t / 2, y + t * .26]); };
      line('#8c2f22', 1.1 * u, [12 * u, -2 * u], [w / 2, -20 * u], [w - 12 * u, -2 * u]); c.fillStyle = '#ecdfc2'; c.fillRect(0, 0, w, h);
      c.save(); c.translate(w * .035, h * .035); c.scale(.93, .93); paintHang(c, H.book, L, { x: 0, y: 0, w, h, s: 1 }, 0, w, h, '#ecdfc2'); c.restore(); rod(-3.4 * u, 5 * u); rod(h - 1.6 * u, 6 * u); c.restore(); }, ok); };
  /** 书的封面：蓝布、烫金字 */
  const book = (ok: (src: string) => void) => H.P.sketch(222, 312, (c: Ctx) => { const t = [...clanOf(H.book.info)], z = Math.min(30, 170 / t.length), gold = '#ecca82'; c.fillStyle = '#22364f'; c.fillRect(0, 0, 222, 312); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(14, 0, 2, 312); c.fillStyle = gold; c.fillRect(38, 84, 156, 1.5); c.fillRect(38, 148, 156, 1.5); c.textAlign = 'center'; c.font = `600 ${z}px "PingFang SC",sans-serif`; t.forEach((ch, i) => c.fillText(ch, 116 + (i - (t.length - 1) / 2) * (z + 4), 116 + z * .36)); }, ok);
  const pic = (k: keyof typeof pics, c = 'pvi') => v('pvb', [!!pics[k] && { k: 'i', c: c + (land && k !== 'book' ? ' wide' : ''), src: pics[k], y: k }]);
  const kind = (k: keyof typeof pics, t: string, d: string) => v('pk', [pic(k, k === 'book' ? 'pvi bk' : 'pvi'), v('pkt', t), v('pks', d)], { a: 'print:' + k, y: k });
  const all = () => ({ title: '导出和打印', body: [v('kindt', '纸质'), v('two2', [kind('book', '装订成书', '世系图加小传'), kind('map', '大单页', '全家在一张大纸上')]), v('kindt', '布艺'),
    v('pk one', [pic('cloth', 'pvc'), v('fl', [v('pkt', '布挂图'), v('pks', '配木杆和挂绳，过年挂出来，平时卷起来收好')])], { a: 'print:cloth' })] });
  const row = (t: string, d: string, a: string, free: boolean): Kid0 => v('pr', [v('fl', [v('prt', [v('', t), free && v('free', '免费')]), v('pks', d)]), v('go', '›')], { a, y: a });
  const one = () => ({ title: '大单页', sub: '全家人在一张大纸上', body: [v('prev', [!!pics.map && { k: 'i', c: 'pvm' + (land ? ' wide' : ''), src: pics.map, y: 'map' }]),
    row('保存高清图片', busy ? '正在存…' : '存到手机相册，可以发给家人', 'keep', true), row('保存打印文件', 'PDF，拿去打印店就能印', 'printNo:1', true), row('帮我印好寄到家', '选纸的大小和份数', 'printNo:2', false)], btns: [btn('返回', 'print')] });
  H.acts({
    print(k) { if (k === 'map') return H.open({ key: 'map', draw: one }); if (k) return H.toast(LATER); const t = ++n; pics = { book: '', map: '', cloth: '' }; H.open({ key: 'print', draw: all });
      const put = (q: keyof typeof pics, next?: () => void) => (src: string) => { if (t !== n) return; pics[q] = src; H.over(); if (next) next(); }; H.P.later(() => map(900, put('map', () => cloth(420, put('cloth', () => book(put('book')))))), 260); }, // 弹框升上来以后再画，一张一张来：手机上只有一块画布
    printNo: () => H.toast(LATER),
    keep() { if (busy) return; busy = true; H.over(); const end = (t: string) => { busy = false; H.over(); if (t) H.toast(t); }; H.P.later(() => map(BIG, src => H.P.keep(src, `${clanOf(H.book.info).replace(/族谱$/, '')}世系图`, () => end('已存到手机相册'), end)), 60); },
  });
}
