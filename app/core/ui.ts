// 各页都用的小零件
import { Kid0, N, v } from './platform';

export type Kid = Kid0;
export const SOON = '功能正在开发中';
/** 弹框里放什么。head 代替标题（详情卡那种）；to：滚到哪一行 */
export interface Box { title: string; sub?: string; head?: N; body: Kid[]; btns?: Kid[]; to?: string; tall?: boolean } // tall：内容多的，弹框高一点
export interface Sheet { key: string; draw(): Box | null; clear?: boolean } // clear：后面不压暗，改了什么马上看得清 // 返回空：这一页的人没了，收起来

/** 最窄的手机上，标题往左让一点，不跟右上角的胶囊叠着 */
export const navIn = (w: number) => w < 350 ? ';box-sizing:border-box;padding-right:44px' : '';
export const btn = (t: string, a: string, pri = false, o: Partial<N> = {}) => v('btn' + (pri ? ' pri' : ''), t, { a, y: a, ...o });
export const chips = (a: string, o: [string, string][], on: string) => v('chips', o.map(([k, t]) => v('chip' + (k === on ? ' on' : ''), t, { a: `${a}:${k}`, y: k })));
export const field = (y: string, label: string, inner: N[], tip = '', em = ''): N => v('fld', [v('lb', [v('lt', label), !!em && v('le', em)]), ...inner, !!tip && v('small', tip)], { y, id: 'f-' + y });
export const input = (a: string, val: string, p: string, o: Partial<N> = {}): N => ({ k: 'n', y: 'in', a, c: 'inp', v: val, p, ...o });
/** 点了弹出滚轮的那一行 */
export const pick = (t: string, no: string, a: string, ic: string) => v('inp day', [v(t ? 'dt' : 'dt no', t || no), v('ic ' + ic)], { a });
export const note = (t: string, y = '') => v('note', t, y ? { y } : {});
/** 前面带红点的几条说明 */
export const dots = (...a: (string | false)[]) => v('dots', a.filter((t): t is string => !!t).map(t => v('dli', [v('dp'), v('dw', t)])));
/** 一行能点进去的：标题、右边小字、› */
export const link = (t: string, sub: string, a: string, red = false) => v('lnk', [v('lkt' + (red ? ' red' : ''), t), v('lks', sub), v('go', '›')], { a, y: a });
export const words = (c: string, ...a: Kid[]) => v(c, a);
export const mask = (t: string) => t.replace(/^(\d{3})\d{4}/, '$1****');
/** 加人、改资料，都是「他」「她」 */
export const ta = (p: { gender: number }) => p.gender === 1 ? '他' : '她';
