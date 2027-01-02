// 照片：选、传、看大图、换一张、去掉。头像、个人照片、墓地照片、反馈的截图都用这里的
import { ApiError } from '../api';
import type { Host } from '../host';
import { N, v } from '../platform';
import type { Book, Person } from '../rules/book';
import { btn } from '../ui';
import { face } from './face';

export const MANY = 50; // 一个人最多多少张照片
/** 一排小图，最后一格是「＋」。look：点了第几张做什么 */
export const tiles = (list: string[], look: string, add = '', word = '＋ 照片'): N => v('pics', [...list.map((u, i) => v('pic', [{ k: 'i', c: 'pici', src: u } as N], { a: `${look}:${i}`, y: 'p' + i })), !!add && v('pic padd', word, { a: add, y: 'add' })], { y: 'pics' });
/** 填表时姓名右边的头像键：没传的是虚线圆圈 */
export const facePick = (src: string | null, a: string): N => v('upf' + (src ? ' on' : ''), [src ? { k: 'i', c: 'upi', src } : v('ic i-cam')], { a });
/** 详情卡上的头像，右下角一个小相机 */
export const faceCam = (b: Book, p: Person, size: number, a: string): N => v('avw', [face(b, p, size), v('avc', [v('ic i-cam')])], { a });

export function photoPage(H: Host) {
  const up = (f: string) => new Promise<string>((ok, no) => H.P.upload(f, ok, t => no(new ApiError(-2, t))));
  let act: { swap(): void; drop(): void } | null = null;
  H.pickPhotos = (n, ok) => H.P.choose(n, false, ps => H.run(async () => { const us: string[] = []; for (const [i, p] of ps.entries()) { H.toast(ps.length > 1 ? `正在上传 ${i + 1} / ${ps.length}` : '正在上传…'); us.push(await up(p.big)); } H.toast(''); await ok(us); }), t => H.toast(t));
  H.pickFace = ok => H.P.choose(1, true, ps => H.run(async () => { H.toast('正在上传…'); const big = await up(ps[0].big), small = await up(ps[0].small); H.toast(''); await ok(big, small); }), t => H.toast(t));
  /** 看大图，下面两个键：去掉、换一张 */
  H.viewPhoto = (src, title, o) => { act = o; const h = Math.round(Math.min(H.P.env.h * .5, H.P.env.w)); H.open2({ key: 'photo', draw: () => ({ title, body: [{ k: 'i', c: 'bigp', fit: 1, src, s: `height:${h}px` }], btns: [btn('去掉', 'phDrop'), btn('换一张', 'phSwap'), btn('返回', 'close2', true)] }) }); };
  H.acts({ phSwap() { if (act) act.swap(); }, phDrop() { H.close2(); if (act) act.drop(); } });
}
