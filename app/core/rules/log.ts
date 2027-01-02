// 动态里一条怎么写：谁、对谁、做了什么；改资料的，写清从什么改成什么
import type { Log, LogItem } from '../api';
import { dateText } from './lunar';
import { rankName } from './order';

export const FIELD: Record<string, string> = { name: '姓名', gender: '性别', birth_rank: '长幼顺序', birth_date: '出生日期', death_date: '去世日期', phone: '手机号', id_card: '身份证号', avatar_big: '头像', native_place: '籍贯', live_place: '现住址', bio: '生平简介', photos: '照片', surname: '姓', hall_name: '堂号', gen_words: '字辈表', moves: '迁徙记录' };
const NONE = '没填';
/** 「农历1953-05-12」→「1953 年农历五月十二」 */
const day = (t: string) => { const m = /^(农历闰|农历)?(.+)$/.exec(t)!; return dateText(m[1] ? m[1] === '农历闰' ? 3 : 2 : 1, m[2]); };
/** 籍贯、现住址：前面几级一样的不写，「山东省/潍坊市」→「山东省/青岛市」写成「潍坊市 → 青岛市」 */
function places(from: string | null, to: string | null): [string, string] {
  const a = (from || '').split('/').filter(Boolean), c = (to || '').split('/').filter(Boolean); let i = 0; while (i < Math.min(a.length, c.length) - 1 && a[i] === c[i]) i++;
  const say = (x: string[]) => x.slice(i).filter((t, k, l) => t !== l[k - 1]).join('') || NONE; return [say(a), say(c)];
}
function change(t: LogItem): string {
  const { field: f, from = null, to = null } = t; if (from === null && to === null) return ''; // 生日、手机号这些不写内容
  if (f === 'native_place' || f === 'live_place') return places(from, to).join(' → ');
  const say = (v: string | null) => v === null ? NONE : f === 'gender' ? v === '1' ? '男' : '女' : f === 'birth_rank' ? rankName(+v) : f === 'death_date' ? day(v) : f === 'bio' ? v + (v.length >= 14 ? '……' : '') : v;
  return `${say(from)} → ${say(to)}`;
}
/** who：这里要写上那个人；list：一次改了好几项的，一项一行 */
export interface Said { before: string; who: boolean; after: string; list: string[] }
export function sayLog(l: Log, clan: string): Said {
  const s = (before: string, who = false, after = '', list: string[] = []): Said => ({ before, who, after, list });
  if (l.action === 1) return s(`创建了${clan}`); if (l.action === 2) return s('添加了', true); if (l.action === 4) return s('删除了', true);
  if (l.action === 5) return l.person_id === l.person_id_operator ? s('认领了自己') : s('确认了', true, '是本人，已认领'); if (l.action === 6) return s('退回了', true, '的认领');
  const items = l.detail ? l.detail.items : []; if (l.action === 7) return items.some(t => t.to === '1') ? s('把', true, '设为管理员') : s('取消了', true, '的管理员');
  if (l.action === 8) return s(`改了族谱的${items.map(t => FIELD[t.field] || t.field).join('、')}`, false, '', items.map(change).filter(Boolean));
  const one = items[0]; if (!one) return s('改了', true, '的资料');
  if (items.length === 1) { const f = one.field, c = change(one);
    if (f === 'name') return s(`把${one.from}改名为${one.to}`); if (f === 'is_dead') return s('把', true, one.to === '1' ? '标成了已故' : '改回了在世');
    if (f === 'avatar_big') return s('换了', true, '的头像'); if (f === 'photos') return one.add ? s('给', true, `加了 ${one.add} 张照片`) : s('换了', true, '的照片');
    return s('改了', true, `的${FIELD[f] || f}`, c ? [c] : []); }
  const line = (t: LogItem) => t.field === 'is_dead' ? t.to === '1' ? '标成了已故' : '改回了在世' : t.field === 'photos' && t.add ? `加了 ${t.add} 张照片` : (c => `${FIELD[t.field] || t.field}${c ? `：${c}` : '改了'}`)(change(t));
  return s('改了', true, '的资料', items.map(line));
}
