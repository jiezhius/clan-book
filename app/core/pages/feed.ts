// 动态：谁加了人、谁认领了、谁把什么改成了什么。改错了的，照着改回来
import type { Log } from '../api';
import type { Host } from '../host';
import { Kid0, N, v } from '../platform';
import { clanOf } from '../rules/book';
import { beijing, deathText, mdText, nearDays, nearFests } from '../rules/days';
import { callOf } from '../rules/kin';
import { sayLog } from '../rules/log';
import { face } from './face';

/** 库里记的是北京时间，「今天」也按北京时间算，跟手机在哪个时区没关系 */
const dayOf = (t: string) => { const d = new Date(t.replace(' ', 'T')), n = beijing(), k = Math.round((+new Date(n.getFullYear(), n.getMonth(), n.getDate()) - +new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); return { day: k === 0 ? '今天' : k === 1 ? '昨天' : `${d.getFullYear() === n.getFullYear() ? '' : d.getFullYear() + ' 年 '}${d.getMonth() + 1} 月 ${d.getDate()} 日`, time: `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }; };
const left = (n: number) => n ? `还有 ${n} 天` : '就在今天';
export function feedPage(H: Host) {
  let list: Log[] = [], more = false, of = 0, wait = false, lost = false;
  const load = (next: boolean) => { const id = H.book.info.book_id; if (!next && of !== id) { list = []; more = false; of = id; } wait = true; lost = false;
    H.api.logs(id, next && list.length ? list[list.length - 1].log_id : undefined).then(r => { if (of !== id) return; list = next ? [...list, ...r.logs] : r.logs; more = r.has_more; }, () => { lost = true; }).then(() => { wait = false; if (H.tab === 'feed') H.draw(); }); };
  H.acts({ feed: () => load(false), feedMore() { if (!wait) { load(true); H.draw(); } } }); H.refeed = () => { if (H.tab === 'feed') load(false); };
  /** 名字前面带上怎么称呼；名字用当时的，人后来被删了也写得出 */
  const name = (id: number | null, was: string | null): N[] => { const b = H.book, p = id ? b.byId[id] : undefined; return [...(p && p !== b.self ? [v('rel', callOf(b, p))] : []), v('fnm', p && p === b.self ? '你' : was || '', p ? { a: 'who:' + p.person_id } : {})]; };
  /** 生日、忌日两张卡片列「我家」的人，没有快到的就不出 */
  const days = (k: 'birth' | 'death'): N | false => { const b = H.book, a = nearDays(b, k, H.today()), dead = k === 'death'; return a.length > 0 && v('card' + (dead ? ' death' : ''), [v('chd', [v('chb'), v('', dead ? '忌日' : '生日'), v('chs', '我家')]), ...a.map(r => v('rm', [face(b, r.p, 42, { a: 'who:' + r.p.person_id }), v('rb', [v('ft', name(r.p.person_id, r.p.name)), ...(dead ? r.p.death_cal === 1 ? [v('rs', `${mdText(r.on)} · ${left(r.left)}`)] : [v('rs', deathText(r)), v('rs', left(r.left))] : [v('rs', r.left ? '生日快到了' : '生日到了')])]), v('mini', dead ? '发送家人' : '发祝福', { a: `card:${k}:${r.p.person_id}` })], { y: 'r' + r.p.person_id }))], { y: k }); };
  const fests = (): N | false => { const a = nearFests(H.today()); return a.length > 0 && v('card', [v('chd', [v('chb'), v('', '节日')]), ...a.map(r => v('rm', [v('fdi', [v('ic i-fest')]), v('rb', [v('ft', r.t), v('rs', `${mdText(r.on)} · ${left(r.left)}`)]), v('mini', '发送家人', { a: 'card:fest:' + r.t })], { y: r.t }))], { y: 'fest' }); };
  function item(l: Log, claimed: Set<number>): N {
    const b = H.book, by = b.byId[l.person_id_operator], s = sayLog(l, clanOf(b.info)), p = l.person_id ? b.byId[l.person_id] : undefined, t = dayOf(l.created_at);
    const first = l.action === 5 && !!p && p.status === 2 && !claimed.has(p.person_id); if (l.action === 5 && p) claimed.add(p.person_id); // 认领、退回、又认领的，只有最近那一条后面能退回
    return v('fi', [by ? face(b, by, 42, { a: 'who:' + by.person_id }) : v('av gone', undefined, { s: 'width:42px;height:42px' }), v('fb', [v('ft', [...name(l.person_id_operator, l.person_name_operator), v('tx', s.before), ...(s.who ? name(l.person_id, l.person_name) : []), !!s.after && v('tx', s.after), l.action === 5 && { k: 'i', c: 'wmark', src: 'mark-yes.png' } as N]),
      ...s.list.map((q, i) => v('fq', q, { y: 'q' + i })), v('fm', [v('', t.time), first && p !== b.self && !!b.self.is_admin && v('red', '不是本人？', { a: 'back:' + p!.person_id })])])], { y: 'l' + l.log_id });
  }
  return (): Kid0[] => {
    const b = H.book, out: N[] = [], seen = new Set<number>(); if (of !== b.info.book_id) return [v('wait2', '正在取…')]; let day = '';
    for (const l of list) { const d = dayOf(l.created_at).day; if (d !== day) { day = d; out.push(v('fday', d, { y: 'd' + d })); } out.push(item(l, seen)); }
    const first = !more && list.length ? list[list.length - 1] : null;
    return [days('birth'), days('death'), fests(), list.length > 0 && v('card', out, { y: 'list' }), lost ? v('wait2', '网络不好，点一下重试', { a: 'feed' }) : more ? v('wait2 red', wait ? '正在取…' : '看更早的', { a: 'feedMore', y: 'more' }) : first ? v('end', `— ${clanOf(b.info)} ${dayOf(first.created_at).day}创建 —`) : v('wait2', '正在取…')];
  };
}
