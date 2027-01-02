// 切换族谱：点谱名弹出来，列出自己在的几本；建夫妻俩另一家的那本，也在这里
import { Code, MyBook } from '../api';
import { placeText } from '../area';
import type { Host } from '../host';
import { N, v } from '../platform';
import { clanOf, Person, Place, surOf } from '../rules/book';
import { rankName } from '../rules/order';
import { Box, btn, field, note, pick, SOON, ta } from '../ui';

const MAX = 3;
export function booksPage(H: Host) {
  const mine = (): MyBook[] => H.me ? H.me.books.filter(b => b.person_status === 2) : [], kinds = (...k: number[]) => mine().find(b => k.includes(b.person_kind));
  /** 另一家是谁的：夫妻俩里不姓这家的那一位；在外公家那本里，是自己。还没录爱人的没有 */
  const other = (): Person | undefined => { const b = H.book, me = b.self; return me.kind === 5 || b.isMate(me) ? me : b.mate(me); };
  /** 那一家已经在的，是哪一本 */
  const had = () => H.book.self.kind === 1 || H.book.self.kind === 3 ? kinds(2, 4) : kinds(1, 3);
  const row = (sur: string, name: string, sub: string, em: string, red: boolean, a: string): N => v('tr', [v('tm', sur), v('fl', [v('trn', name), v('trs', sub)]), v(red ? 'tre red' : 'tre', em)], { a, y: a });
  const draw = () => {
    const bs = mine(), at = H.book.info.book_id, no = bs.length >= MAX ? '一个人最多三本族谱' : had() ? H.book.self.kind === 5 ? '自己家的已经有了' : '自己家、爱人家都有了' : '';
    return { title: '切换族谱', body: [v('books', bs.map(b => { const on = b.book_id === at; return row(b.surname[0], clanOf(b), [b.hall_name, `${on ? H.book.count : b.person_count} 人`].filter(Boolean).join(' · '), on ? '正在看' : '切换', !on, on ? 'close' : 'book:' + b.book_id); })),
      no ? v('note mid', no) : v('tr add', '＋ 新建族谱', { a: 'bookNew' })] };
  };
  /** 详情卡里多一行他家的族谱：有了的写多少人，点了切过去；没有的，点了建 */
  H.kinLine = p => { const b = H.book; if (p !== other() || p.kind === 5) return false; const q = had(), he = p === b.self ? '你' : ta(p); if (q) return v('hers', [row(q.surname[0], clanOf(q), [`${he}家的`, q.hall_name, `${q.person_count} 人`].filter(Boolean).join(' · '), '切换', true, 'book:' + q.book_id)], { y: 'hers' }); return mine().length < MAX && v('hers', [row('＋', `${surOf(p.name)}氏族谱`, `${he}家的，还没有`, '新建', true, 'bookNew')], { y: 'hers' }); };

  // ---------- 建另一家：姓名、生日、头像都用这本里的，只问老几、籍贯 ----------
  const F = { id: 0, rank: 0, place: null as Place | null, ask: false };
  const form = (): Box | null => { const b = H.book, p = b.byId[F.id]; if (!p) return null; const me = p === b.self, sp = b.mate(p), he = me ? '你' : ta(p); return { title: `建${surOf(p.name)}氏族谱`, sub: p.kind === 5 || !sp ? `从${me ? '你自己' : p.name}开始` : `从${me ? '你自己' : p.name}开始，${me ? `${sp.name}也放进去` : '你也放进去'}`, body: [
    field('rank', '长幼顺序', [pick(F.rank ? rankName(F.rank) : '', `${he}在兄弟姐妹里排老几`, 'bkRank', 'i-dn')], '男女一起排，没有兄弟姐妹的选老大'),
    F.ask ? field('place', '族谱籍贯', [pick(placeText(F.place), '至少选到县', 'bkPlace', 'i-dn')], `${me ? '你' : p.name}家祖上的老家`) : v('ln', [v('lne', '族谱籍贯'), v('lnb', placeText(F.place))], { y: 'placed' }),
    note(`${me ? '你' : ta(p)}家已经有人建了的，让他们邀请你就行，不用再建。`, 'note'),
  ], btns: [btn('取消', 'close'), btn('新建', 'bkSave', true)] }; };
  const make = async () => { const b = H.book, p = b.byId[F.id], sp = p.kind === 5 ? undefined : b.mate(p), two = sp ? [p, sp] : [p];
    const big = await Promise.all(two.map(q => q.avatar_small ? H.api.detail(q.person_id).then(d => d.avatar_big) : Promise.resolve(null)));
    const one = (q: Person, i: number) => ({ is_me: q === b.self ? 1 : 0, name: q.name, gender: q.gender, kind: (i ? q.gender === 1 ? 4 : 2 : q.gender === 1 ? 1 : 3) as Person['kind'], birth_rank: i ? 1 : F.rank, ...(q.birth_date ? { birth_cal: q.birth_cal, birth_date: q.birth_date } : {}), ...(q.is_dead ? { is_dead: 1 } : q.phone ? { phone: q.phone } : {}), ...(q.is_dead && q.death_date ? { death_cal: q.death_cal, death_date: q.death_date } : {}), ...(big[i] ? { avatar_big: big[i], avatar_small: q.avatar_small } : {}) });
    const { book_id } = await H.api.createBook({ surname: surOf(p.name), native_place: F.place!, persons: two.map(one) }); H.close(); H.api.me().then(m => { H.me = m; }, () => {}); await H.enter(book_id); H.toast('建好了，点四边的 ＋ 加家人', true); };

  H.acts({
    books() { H.open({ key: 'books', draw }); H.api.me().then(m => { if (H.me) { H.me.books = m.books; H.over(); } }, () => {}); }, // 家里人刚让他进了另一本的，这时就看得到
    book(a) { H.close(); H.run(async () => { await H.enter(+a, true); H.api.saveMe({ book_id_last: +a }).catch(() => {}); }); },
    bookNew() { const p = other(); if (!p) return H.toast('先在树上加上你的爱人，再建爱人家的'); const n = p.native_place, ok = !!(n && n.county_code); Object.assign(F, { id: p.person_id, rank: p.kind === 5 ? p.birth_rank : 0, place: ok ? n : null, ask: !ok }); H.open({ key: 'bookNew', draw: form }); },
    bkRank() { H.pickRank({ now: F.rank, ks: [], nm: () => '', ok: n => { F.rank = n; } }); }, bkPlace() { H.pickPlace({ title: '族谱籍贯', place: F.place, near: [], must: true, ok: p => { F.place = p; } }); },
    bkSave() { if (!F.rank) return H.toast('请选一下老几'); if (!F.place) return H.toast('族谱籍贯请至少选到县'); H.run(make, e => { if (e.code === Code.full) { H.close(); return; } }); },
    soon: () => H.toast(SOON), never: () => H.toast('暂时还不支持'),
  });
}
