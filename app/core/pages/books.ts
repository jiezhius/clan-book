// 切换族谱：点谱名弹出来，列出自己在的几本
import type { Host } from '../host';
import { v } from '../platform';
import { clanOf } from '../rules/book';
import { note, SOON } from '../ui';

export function booksPage(H: Host) {
  const mine = () => H.me ? H.me.books.filter(b => b.person_status === 2) : [];
  const draw = () => {
    const bs = mine(), at = H.book.info.book_id, has = (...k: number[]) => bs.some(b => k.includes(b.person_kind));
    const no = bs.length > 2 ? '一个人最多三本族谱' : has(1, 3) && has(2, 4) ? '自己家、爱人家都有了' : '';
    return { title: '切换族谱', body: [v('books', bs.map(b => { const on = b.book_id === at; return v('tr', [v('tm', b.surname[0]), v('fl', [v('trn', clanOf(b)), v('trs', [b.hall_name, `${on ? H.book.count : b.person_count} 人`].filter(Boolean).join(' · '))]), v(on ? 'tre' : 'tre red', on ? '正在看' : '切换')], { a: on ? 'close' : 'book:' + b.book_id, y: 'b' + b.book_id }); })),
      no ? v('note mid', no) : v('tr add', '＋ 新建族谱', { a: 'soon:book' })] };
  };
  H.acts({
    books() { H.open({ key: 'books', draw }); H.api.me().then(m => { if (H.me) { H.me.books = m.books; H.over(); } }, () => {}); }, // 家里人刚让他进了另一本的，这时就看得到
    book(a) { H.close(); H.run(async () => { await H.enter(+a, true); H.api.saveMe({ book_id_last: +a }).catch(() => {}); }); },
    soon: () => H.toast(SOON), never: () => H.toast('暂时还不支持'),
  });
}
