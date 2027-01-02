// 快到的日子：生日、忌日提前 3 天；节日一个月内的才列。记农历的，每年按农历换成公历哪天
import { Book, Person } from './book';
import { lunar, lunOf, lunYear, solOf } from './lunar';

const EARLY = 3, MONTH = 30, DAY = 864e5;
/** 今天中午，按北京时间。都拿中午比，差几天不会算错 */
export const beijing = () => { const w = new Date(), n = new Date(+w + (w.getTimezoneOffset() + 480) * 6e4); return new Date(n.getFullYear(), n.getMonth(), n.getDate(), 12); };
const left = (t: Date, now: Date) => Math.round((+t - +now) / DAY);
export const mdText = (t: Date) => `${t.getMonth() + 1} 月 ${t.getDate()} 日`;

/** 这一年的这一天是公历哪天：没有这个闰月的，按平常那个月；没有三十（或者 2 月 29）的，用那个月最后一天 */
function onYear(y: number, cal: number, m: number, d: number): Date | null {
  if (cal === 1) return new Date(y, m - 1, Math.min(d, new Date(y, m, 0).getDate()), 12);
  const ms = lunYear(y), x = ms.find(x => x.m === m && x.leap === (cal === 3)) || ms.find(x => x.m === m); return x ? solOf(y, m, Math.min(d, x.n), x.leap) : null;
}
/** 这一天到今天过了多少天；日子没填全的说不出来 */
export function fromToday(cal: number | null, date: string | null, now: Date): number | null { const [y, m, d] = (date || '').split('-').map(Number), t = y && m && d ? onYear(y, cal || 1, m, d) : null; return t ? -left(t, now) : null; }
/** 下一次是哪天。出生、去世当年的那天不算 */
function next(cal: number | null, date: string | null, now: Date): Date | null {
  const [y, m, d] = (date || '').split('-').map(Number); if (!m || !d) return null;
  const a = [-1, 0, 1].map(i => now.getFullYear() + i).filter(n => n > y).map(n => onYear(n, cal || 1, m, d)).filter((t): t is Date => !!t && left(t, now) >= 0); return a[0] || null;
}
export const nextDay = (p: Person, kind: 'birth' | 'death', now: Date) => kind === 'death' ? next(p.death_cal, p.death_date, now) : next(p.birth_cal, p.birth_date, now);
export interface Near { p: Person; left: number; on: Date }
/** 「我家」的人里，快到生日、忌日的。不看显示设置；自己的生日不列 */
export function nearDays(b: Book, kind: 'birth' | 'death', now: Date): Near[] {
  const home = b.home(b.me), dead = kind === 'death';
  return b.people.filter(p => home.has(p.person_id) && p.person_id !== b.me && !!p.is_dead === dead).map(p => { const on = nextDay(p, kind, now); return on && { p, on, left: left(on, now) }; })
    .filter((r): r is Near => !!r && r.left <= EARLY).sort((a, c) => a.left - c.left);
}
/** 忌日那行字：记农历的，农历、公历都写 */
export function deathText(r: Near): string { const c = r.p.death_cal, [, m, d] = r.p.death_date!.split('-').map(Number); return c === 1 ? mdText(r.on) : `农历${lunar(m, d, c === 3)}（${mdText(r.on)}）`; }

/** 清明按节气算，别的按农历 */
const FEST: [string, (y: number) => Date | null][] = [['清明节', y => new Date(y, 3, Math.floor(y % 100 * .2422 + 4.81) - Math.floor(y % 100 / 4), 12)],
  ...([['中元节', 7, 15], ['寒衣节', 10, 1], ['春节', 1, 1], ['元宵节', 1, 15], ['端午节', 5, 5], ['中秋节', 8, 15], ['重阳节', 9, 9]] as const).map(([t, m, d]): [string, (y: number) => Date | null] => [t, y => solOf(y, m, d, false)])];
export const nearFests = (now: Date, days = MONTH, most = 2) => FEST.map(([t, f]) => ({ t, on: [0, 1].map(i => f(now.getFullYear() + i)).find(d => d && left(d, now) >= 0) })).filter((r): r is { t: string; on: Date } => !!r.on).map(r => ({ ...r, left: left(r.on, now) })).filter(r => r.left <= days).sort((a, b) => a.left - b.left).slice(0, most);
/** 腊月初一到正月十五：堂号右边挂灯笼 */
export const newYear = (now: Date) => /^(腊月|正月初|正月十[一二三四五]?$)/.test(lunOf(now));
