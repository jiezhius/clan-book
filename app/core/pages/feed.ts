// 动态：谁加了人、谁认领了、谁把什么改成了什么。改错了的，照着改回来
import type { Log } from '../api';
import type { Host } from '../host';
import { Kid0, N, v } from '../platform';
import { clanOf } from '../rules/book';
import { sayLog } from '../rules/log';
import { face } from './face';

/** 库里记的是北京时间，「今天」也按北京时间算，跟手机在哪个时区没关系 */
const dayOf = (t: string) => { const d = new Date(t.replace(' ', 'T')), w = new Date(), n = new Date(+w + (w.getTimezoneOffset() + 480) * 6e4), k = Math.round((+new Date(n.getFullYear(), n.getMonth(), n.getDate()) - +new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); return { day: k === 0 ? '今天' : k === 1 ? '昨天' : `${d.getFullYear() === n.getFullYear() ? '' : d.getFullYear() + ' 年 '}${d.getMonth() + 1} 月 ${d.getDate()} 日`, time: `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }; };
export function feedPage(H: Host) {
  let list: Log[] = [], more = false, of = 0, wait = false, lost = false;
  const load = (next: boolean) => { const id = H.book.info.book_id; if (!next && of !== id) { list = []; more = false; of = id; } wait = true; lost = false;
    H.api.logs(id, next && list.length ? list[list.length - 1].log_id : undefined).then(r => { if (of !== id) return; list = next ? [...list, ...r.logs] : r.logs; more = r.has_more; }, () => { lost = true; }).then(() => { wait = false; if (H.tab === 'feed') H.draw(); }); };
  H.acts({ feed: () => load(false), feedMore() { if (!wait) { load(true); H.draw(); } } }); H.refeed = () => { if (H.tab === 'feed') load(false); };
  const name = (id: number | null, was: string | null) => { const b = H.book, p = id ? b.byId[id] : undefined; return v('fnm', id === b.me ? '你' : was || '', p ? { a: 'who:' + p.person_id } : {}); };
  function item(l: Log, claimed: Set<number>): N {
    const b = H.book, by = b.byId[l.person_id_operator], s = sayLog(l, clanOf(b.info)), p = l.person_id ? b.byId[l.person_id] : undefined, t = dayOf(l.created_at);
    const first = l.action === 5 && !!p && p.status === 2 && !claimed.has(p.person_id); if (l.action === 5 && p) claimed.add(p.person_id); // 认领、退回、又认领的，只有最近那一条后面能退回
    return v('fi', [by ? face(b, by, 42, { a: 'who:' + by.person_id }) : v('av gone', undefined, { s: 'width:42px;height:42px' }), v('fb', [v('ft', [name(l.person_id_operator, l.person_name_operator), v('', s.before), s.who && name(l.person_id, l.person_name), !!s.after && v('', s.after), l.action === 5 && { k: 'i', c: 'wmark', src: 'mark-yes.png' } as N]),
      ...s.list.map((q, i) => v('fq', q, { y: 'q' + i })), v('fm', [v('', t.time), first && p !== b.self && !!b.self.is_admin && v('red', '不是本人？', { a: 'back:' + p!.person_id })])])], { y: 'l' + l.log_id });
  }
  return (): Kid0[] => {
    const b = H.book, out: N[] = [], seen = new Set<number>(); if (of !== b.info.book_id) return [v('wait2', '正在取…')]; let day = '';
    for (const l of list) { const d = dayOf(l.created_at).day; if (d !== day) { day = d; out.push(v('fday', d, { y: 'd' + d })); } out.push(item(l, seen)); }
    const first = !more && list.length ? list[list.length - 1] : null;
    return [list.length > 0 && v('card', out, { y: 'list' }), lost ? v('wait2', '网络不好，点一下重试', { a: 'feed' }) : more ? v('wait2 red', wait ? '正在取…' : '看更早的', { a: 'feedMore', y: 'more' }) : first ? v('end', `— ${clanOf(b.info)} ${dayOf(first.created_at).day}创建 —`) : v('wait2', '正在取…')];
  };
}
