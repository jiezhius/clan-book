// 拜年称呼表：整页一张表，三列。自己在的几本谱合在一起；称呼自动算，不能改
import type { Host } from '../host';
import { Kid0, N, v } from '../platform';
import { Book } from '../rules/book';
import { callTable, NAME } from '../rules/meet';
import { btn } from '../ui';

export function callsPage(H: Host) {
  let others: Book[] = [], of = 0;
  H.calls = () => callTable([H.book, ...others]);
  const word = (t: string) => v(t && t !== NAME ? 'clw' : 'cln', t || '—');
  const body = (): Kid0[] => { const d = H.calls(); if (!d.parts.length) return [v('card', [v('note', '加上叔叔、姑姑、舅舅这些亲戚，这里就会列出见面该怎么叫。')])];
    return [v('clt' + (d.kids ? '' : ' one'), d.parts.flatMap((s, i): N[] => [v('cls', [v('', s.name), !!s.side && v('clsd', s.side)], { y: 's' + i }), ...s.rows.map((r, j) => v('clr' + (j ? '' : ' clr0'), [v('clnm', r.name), v('clc', [word(r.me)]), d.kids && v('clc', r.kids.length > 1 ? r.kids.map(g => v('clk', [v('', g.who + (g.say === NAME ? '' : '叫')), v(g.say === NAME ? '' : 'clu', g.say || '—')], { y: g.who })) : [word(r.kids[0].say)])], { y: `s${i}r${j}` }))]))]; };
  H.nian = () => {
    const id = H.book.info.book_id; if (of !== id) { others = []; of = id; } H.close(); const d = H.calls();
    H.sub({ key: 'calls', title: '拜年称呼表', topH: d.parts.length ? 76 : 0, top: () => { const c = H.calls(); return c.parts.length ? [v('clh0', '称呼按关系算出来，各地的叫法可能不一样'), v('clh' + (c.kids ? '' : ' one'), [v('clnm', '姓名'), v('clc', c.who + '叫'), c.kids && v('clc', '孩子叫')])] : []; }, draw: body, foot: () => H.calls().parts.length ? [btn('存成图片，发给家人', 'card:nian', true)] : [] });
    const more = H.me ? H.me.books.filter(q => q.person_status === 2 && q.book_id !== id) : []; Promise.all(more.map(q => H.api.tree(q.book_id).then(t => new Book(t), () => null))).then(l => { if (of !== id) return; others = l.filter((q): q is Book => !!q); H.draw(); }); // 爱人家、外公家的也要，取回来就补上
  };
  H.acts({ calls: () => H.nian() });
}
