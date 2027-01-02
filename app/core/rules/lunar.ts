// 农历：老一辈的生日、忌日多半记农历。手机自带的中国历有几年会算错一天，小程序里也没有，所以用固定的表
const LM = [...'正二三四五六七八九十冬腊'], LD = Array.from({ length: 30 }, (_, i) => i === 19 ? '二十' : i === 29 ? '三十' : ['初', '十', '廿'][i / 10 | 0] + '一二三四五六七八九十'[i % 10]);
// 1900～2049 年，一年一个十六进制数：最后一位 = 闰几月（0 = 没有），中间三位 = 正月到腊月谁是大月，最前一位 = 闰月是不是大月
const LT = ('04bd8 04ae0 0a570 054d5 0d260 0d950 16554 056a0 09ad0 055d2 04ae0 0a5b6 0a4d0 0d250 1d255 0b540 0d6a0 0ada2 095b0 14977 04970 0a4b0 0b4b5 06a50 06d40 '
  + '1ab54 02b60 09570 052f2 04970 06566 0d4a0 0ea50 16a95 05ad0 02b60 186e3 092e0 1c8d7 0c950 0d4a0 1d8a6 0b550 056a0 1a5b4 025d0 092d0 0d2b2 0a950 0b557 '
  + '06ca0 0b550 15355 04da0 0a5b0 14573 052b0 0a9a8 0e950 06aa0 0aea6 0ab50 04b60 0aae4 0a570 05260 0f263 0d950 05b57 056a0 096d0 04dd5 04ad0 0a4d0 0d4d4 '
  + '0d250 0d558 0b540 0b6a0 195a6 095b0 049b0 0a974 0a4b0 0b27a 06a50 06d40 0af46 0ab60 09570 04af5 04970 064b0 074a3 0ea50 06b58 05ac0 0ab60 096d5 092e0 '
  + '0c960 0d954 0d4a0 0da50 07552 056a0 0abb7 025d0 092d0 0cab5 0a950 0b4a0 0baa4 0ad50 055d9 04ba0 0a5b0 15176 052b0 0a930 07954 06aa0 0ad50 05b52 04b60 '
  + '0a6e6 0a4e0 0d260 0ea65 0d530 05aa0 076a3 096d0 04afb 04ad0 0a4d0 1d0b6 0d250 0d520 0dd45 0b5a0 056d0 055b2 049b0 0a577 0a4b0 0aa50 1b255 06d20 0ada0').split(' ').map(x => parseInt(x, 16));
export interface Month { m: number; leap: boolean; n: number; t: Date }
const LY: Record<number, Month[]> = {};
/** 农历 y 年的每个月：几月、闰不闰、公历哪天开始、有几天。表里没有的年份返回空 */
export function lunYear(y: number): Month[] {
  if (LY[y] || !(LT[y - 1900] > 0)) return LY[y] || [];
  const len = (v: number) => Array.from({ length: 12 }, (_, i) => i).flatMap(i => { const m = i + 1, a = [{ m, leap: false, n: v >> 15 - i & 1 ? 30 : 29 }]; return (v & 15) === m ? [...a, { m, leap: true, n: v >> 16 ? 30 : 29 }] : a; });
  let d = 31 + LT.slice(0, y - 1900).flatMap(len).reduce((s, x) => s + x.n, 0); // 1900 年正月初一是公历 1 月 31 日
  return LY[y] = len(LT[y - 1900]).map(x => { const t = new Date(1900, 0, d, 12); d += x.n; return { ...x, t }; });
}
export const lunar = (m: number, d: number, leap: boolean) => (leap ? '闰' : '') + LM[m - 1] + '月' + LD[d - 1];
/** 农历这天是公历哪天，表里没有的年份返回空 */
export const solOf = (y: number, m: number, d: number, leap: boolean) => { const x = lunYear(y).find(x => x.m === m && x.leap === leap); if (!x) return null; const t = new Date(x.t); t.setDate(t.getDate() + d - 1); return t; };
/** 公历这天是农历几月几日 */
export function lunOf(t: Date): string {
  for (const y of [t.getFullYear(), t.getFullYear() - 1]) { const x = lunYear(y).filter(x => x.t <= t).pop(); if (x) return lunar(x.m, Math.round((+t - +x.t) / 864e5) + 1, x.leap); }
  return '';
}

// ---------- 表单里的一天：y 年、m 月（6r = 闰六月）、d 日、l 农历，不清楚的空着 ----------
export interface Day { y: string; m: string; d: string; l: boolean }
export const noDay = (): Day => ({ y: '', m: '', d: '', l: false });
export const mOf = (o: Day) => parseInt(o.m) || 0, leapOf = (o: Day) => /r/.test(o.m);
export const dayText = (o: Day) => (o.y ? `${o.y} 年` : '') + (o.m ? o.l ? '农历' + lunar(mOf(o), +o.d, leapOf(o)) : `${o.y ? ' ' : ''}${mOf(o)} 月 ${o.d} 日` : '');
export const dateOf = (o: Day) => !o.y || !o.m ? null : o.l ? solOf(+o.y, mOf(o), +o.d, leapOf(o)) : new Date(+o.y, mOf(o) - 1, +o.d, 12);
type Opt = [string, string]; // 存的值、显示的字
const NO: Opt = ['', '不清楚'];
/** 三个滚轮各能选什么，闰月、大小月跟着年份走 */
export const dayOpts = {
  y: (): Opt[] => [...Array.from({ length: new Date().getFullYear() - 999 }, (_, i): Opt => [String(1000 + i), `${1000 + i} 年`]), NO],
  m: (o: Day): Opt[] => { const ms = o.l ? lunYear(+o.y) : []; return [NO, ...(ms.length ? ms.map((x): Opt => [x.m + (x.leap ? 'r' : ''), (x.leap ? '闰' : '') + LM[x.m - 1] + '月']) : LM.map((c, i): Opt => [String(i + 1), o.l ? c + '月' : `${i + 1} 月`]))]; },
  d: (o: Day): Opt[] => { if (!o.m) return [NO]; const k = o.l && lunYear(+o.y).find(x => x.m === mOf(o) && x.leap === leapOf(o)), n = o.l ? k ? k.n : 30 : new Date(+o.y || 2000, mOf(o), 0).getDate(); return Array.from({ length: n }, (_, i): Opt => [String(i + 1), o.l ? LD[i] : `${i + 1} 日`]); },
};
/** 年、月变了，后面的跟着对上：没有这个闰月就用平常那个月，没有三十就用廿九 */
export function dayFix(o: Day): Day {
  const r = { ...o }; if (!dayOpts.m(r).some(x => x[0] === r.m)) r.m = String(mOf(r) || '');
  r.d = r.m ? String(Math.min(+r.d || 1, dayOpts.d(r).length)) : ''; return r;
}
/** 存的写法：历法 1 公历、2 农历、3 农历闰月；日期不知道的部分写 0。什么都没填是空 */
export const daySave = (o: Day): { cal: number; date: string } | null => { const z = (v: number, n: number) => String(v).padStart(n, '0'); return o.y || o.m ? { cal: o.l ? leapOf(o) ? 3 : 2 : 1, date: `${z(+o.y, 4)}-${z(mOf(o), 2)}-${z(o.m ? +o.d : 0, 2)}` } : null; };
export const dayFrom = (cal: number | null, date: string | null): Day => { if (!date) return noDay(); const [y, m, d] = date.split('-').map(Number); return { y: y ? String(y) : '', m: m ? m + (cal === 3 ? 'r' : '') : '', d: d ? String(d) : '', l: cal !== 1 }; };
export const dateText = (cal: number | null, date: string | null) => dayText(dayFrom(cal, date));
/** 控件最下面那行字 */
export function dayHint(o: Day): string {
  const t = dateOf(o); if (t && o.l) return `就是公历 ${t.getFullYear()} 年 ${t.getMonth() + 1} 月 ${t.getDate()} 日`;
  const moon = t ? lunOf(t) : ''; return moon ? `就是农历${moon}` : o.m ? '' : o.y ? '只知道年份也行，直接点确定' : '都不清楚，就先空着';
}
