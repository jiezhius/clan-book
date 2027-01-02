// 字辈和记录：堂号、字辈表、迁徙记录、族谱的姓和籍贯。家里人都能改，改的是这本族谱，不动每个人的资料
import { BookChange, Code } from '../api';
import { placeText, samePlace } from '../area';
import type { Host } from '../host';
import { N, v } from '../platform';
import { Book, Move, surOf, worldNo } from '../rules/book';
import { Box, btn, field, input, pick } from '../ui';

const WORDS = 200, ROUTE = 100;
/** 字辈：只留汉字，不知道的字写「？」，存成 □ */
export const wordsOf = (t: string) => [...t.replace(/[?？]/g, '□')].filter(c => c === '□' || /\p{Script=Han}/u.test(c));
/** 第一个字是哪一代：一代代往下试，名字里用上这些字的人最多的那个 */
export function fitWords(b: Book, a: string[], now: number): number {
  let best = [0, now]; for (let o = 0; o < b.maxGen; o++) { const n = b.people.filter(p => (p.kind === 1 || p.kind === 3) && (c => c && c !== '□' && p.name.slice(surOf(p.name).length).includes(c))(a[p.gen - b.first - o])).length; if (n > best[0]) best = [n, b.first + o]; } return best[1];
}
const yearIn = (t: string | null | undefined) => +(/\d{3,4}/.exec(t || '') || [0])[0];
/** 写了年份的按先后排；没写年份的（清朝末年）放在最后，改的留在原来的地方 */
export function putMove(list: Move[], i: number, m: Move): Move[] { const a = [...list]; if (i >= 0) a.splice(i, 1); const y = yearIn(m.when), at = i >= 0 && !y ? i : y ? a.findIndex(x => yearIn(x.when) > y) : -1; a.splice(at < 0 ? a.length : at, 0, m); return a; }

export function histPage(H: Host) {
  const b = () => H.book, info = () => H.book.info, moves = () => info().moves || [];
  let hall = '', sur = '', W = { t: '', start: 0, last: '' }, M = { i: -1, when: '', route: '', branch: '' }, back = 'hist';
  const row = (t: string, s: string, a: string): N => v('bigrow', [v('bw', t), v('bs', s)], { a, y: a }), cut = (t: string, n: number) => [...t].length > n ? [...t].slice(0, n).join('') + '…' : t;
  const main = (): Box => { const i = info(), m = moves(), one = m[0]; return { title: '字辈和记录', body: [
    row('堂号', i.hall_name || '还没填，可以不填', 'hall'), row('字辈表', i.gen_words || '还没填，一代一个字', 'zi'), row('迁徙记录', one ? [one.when, cut(one.route, 12)].filter(Boolean).join('，') + (m.length > 1 ? ` · 共 ${m.length} 条` : '') : '还没记，祖上从哪里搬来的', 'moves'),
    v('two2 gap', [row('族谱的姓', i.surname, 'sur'), row('族谱的籍贯', placeText(i.native_place), 'from')], { y: 'two' }),
  ], btns: [btn('完成', 'close', true)] }; };
  /** 存好了本地直接改，不用重新取 */
  const save = (o: BookChange, then: () => void, say: string) => H.run(async () => { await H.api.saveBook(info().book_id, o); H.saved(); const raw = b().raw; H.patch(new Book({ ...raw, book: { ...raw.book, ...o } as typeof raw.book })); H.api.me().then(m => { H.me = m; }, () => {}); then(); H.toast(say); H.refeed(); },
    e => { if (e.code === Code.risky) { H.toast('填的字里有不合适的内容，请改一下'); return true; } });
  const open = () => H.open({ key: 'hist', draw: main });

  // ---------- 堂号、姓 ----------
  const hallBox = (): Box => ({ title: '堂号', sub: '家族这一支的名号，没有可以不填', body: [field('hall', '堂号', [input('hi.hall', hall, '例如 清河堂')])], btns: [btn('返回', 'hist'), btn('保存', 'hallSave', true)] });
  const surBox = (): Box => ({ title: '族谱的姓', sub: '改了姓，谱名跟着变；家里每个人的姓名不动', body: [field('sur', '姓', [input('hi.sur', sur, '例如 张')])], btns: [btn('返回', 'hist'), btn('保存', 'surSave', true)] });

  // ---------- 字辈表 ----------
  const ziBox = (): Box => { const a = [...(info().gen_words || '')], s = info().gen_words_start ?? b().first, me = b().self.gen, last = b().first + b().maxGen - 1, used = b().zi(last), line = b().self.kind < 5;
    return { title: '字辈表', sub: '一代一个字，新录入的人自动带出', body: [v('zb', a.map((c, i) => { const g = s + i, mine = g === me && line; return v('zbc' + (g <= last ? ' used' : '') + (mine ? ' me' : ''), [v('zbz', c), v('zbw', `${worldNo(g - b().first + 1)}世${mine ? '·我' : ''}`)], { y: 'z' + i }); })), !!used && v('note', `已用到第${worldNo(b().maxGen)}世「${used}」字辈，后面的字留给以后的子孙。`)], btns: [btn('修改', 'ziEdit'), btn('返回', 'hist', true)] }; };
  const ziForm = (): Box => { const a = wordsOf(W.t); return { title: '字辈表', sub: '一代一个字，照着老谱往下写', body: [field('words', '字辈', [input('hi.words', W.t, '例如 德永建志宏家传忠孝远')], '哪一代的字不知道，写一个问号「？」'),
    a.length > 0 && b().maxGen > 1 && field('start', `第一个字「${a[0]}」是第几世`, [pick(worldNo(W.start - b().first + 1) + '世', '', 'ziStart', 'i-dn')], '按家里人的名字对好的，不对就改')], btns: [btn('取消', info().gen_words ? 'zi' : 'hist'), btn('保存', 'ziSave', true)] }; };
  const fit = () => { if (W.t !== W.last) { W.start = fitWords(b(), wordsOf(W.t), W.start); W.last = W.t; } };

  // ---------- 迁徙记录 ----------
  const movesBox = (): Box => ({ title: '迁徙记录', sub: '祖上从哪里搬到哪里', body: [...moves().map((m, i) => row([m.when || '哪一年不清楚', m.branch].filter(Boolean).join(' · '), m.route, 'move:' + i)), v('tr add', '＋ 加一条', { a: 'move:', y: 'add' })], btns: [btn(back === 'hist' ? '返回' : '完成', back, true)] });
  const moveForm = (): Box => ({ title: M.i >= 0 ? '改这一条' : '记一次搬家', sub: M.i >= 0 ? '' : '祖上从哪里搬到哪里，知道多少写多少', body: [
    field('when', '什么时候（可以不填）', [input('hi.when', M.when, '例如 1949 年，或者 清朝末年')]), field('route', '从哪搬到哪', [{ k: 'm', y: 'in', a: 'hi.route', c: 'area', v: M.route, p: '例如 从山东潍县搬到青岛，在码头做工' }]), field('branch', '哪一支（可以不填）', [input('hi.branch', M.branch, '例如 二房永禄这一支')]),
    M.i >= 0 && v('alts', [v('alt', '删掉这一条 ›', { a: 'moveDel', y: 'del' })], { y: 'alts' })], btns: [btn('取消', moves().length ? 'moves' : back), btn('保存', 'moveSave', true)] });

  H.acts({
    hist() { back = 'hist'; open(); }, hall() { hall = info().hall_name || ''; H.open({ key: 'hall', draw: hallBox }); }, sur() { sur = info().surname; H.open({ key: 'sur', draw: surBox }); },
    hallSave() { hall = hall.trim(); if ([...hall].length > 20) return H.toast('堂号最多 20 个字'); if (hall === (info().hall_name || '')) return open(); save({ hall_name: hall || null }, open, hall ? '堂号存好了' : '堂号去掉了'); },
    surSave() { sur = sur.trim(); if (!sur) return H.toast('请写上姓'); if (!/^\p{Script=Han}{1,4}$/u.test(sur)) return H.toast('只写姓就行，用汉字'); if (sur === info().surname) return open(); save({ surname: sur }, open, `改成${sur}氏族谱了`); },
    from() { H.pickPlace({ title: '族谱的籍贯', place: info().native_place, near: [], must: true, ok: p => { if (p && !samePlace(p, info().native_place)) save({ native_place: p }, open, '籍贯改好了'); } }); },
    zi() { if (!info().gen_words) { W = { t: '', start: b().first, last: '' }; return H.open({ key: 'ziEdit', draw: ziForm }); } H.open({ key: 'zi', draw: ziBox }); },
    ziEdit() { const t = (info().gen_words || '').replace(/□/g, '？'); W = { t, start: info().gen_words_start ?? b().first, last: t }; H.open({ key: 'ziEdit', draw: ziForm }); },
    ziStart() { fit(); H.pickOne({ title: '第一个字是第几世', now: String(W.start), two: true, opts: Array.from({ length: b().maxGen }, (_, i) => [String(b().first + i), worldNo(i + 1) + '世']), ok: k => { W.start = +k; } }); },
    ziSave() { const a = wordsOf(W.t); if (!a.length) return info().gen_words ? save({ gen_words: null, gen_words_start: null }, open, '字辈表去掉了') : H.toast('请写上字辈，一代一个字'); if (a.length > WORDS) return H.toast(`最多 ${WORDS} 个字`); fit(); const t = a.join(''); if (t === info().gen_words && W.start === info().gen_words_start) return H.open({ key: 'zi', draw: ziBox }); save({ gen_words: t, gen_words_start: W.start }, () => H.open({ key: 'zi', draw: ziBox }), '字辈表存好了'); },
    moves(a) { if (a) back = a; if (!moves().length) { M = { i: -1, when: '', route: '', branch: '' }; return H.open({ key: 'move', draw: moveForm }); } H.open({ key: 'moves', draw: movesBox }); },
    move(a) { const i = a === '' ? -1 : +a, m = moves()[i]; M = { i: m ? i : -1, when: m && m.when || '', route: m ? m.route : '', branch: m && m.branch || '' }; H.open({ key: 'move', draw: moveForm }); },
    moveSave() { const route = M.route.trim(), when = M.when.trim(), branch = M.branch.trim(); if (!route) return H.toast('请写上从哪搬到哪'); if (route.length > ROUTE) return H.toast(`最多 ${ROUTE} 个字，现在有 ${route.length} 个`); if (when.length > 30) return H.toast('时间写短一点，最多 30 个字'); if (branch.length > 50) return H.toast('哪一支写短一点，最多 50 个字');
      if (M.i < 0 && moves().length >= 50) return H.toast('最多记 50 条'); save({ moves: putMove(moves(), M.i, { when: when || null, route, branch: branch || null }) }, () => H.open({ key: 'moves', draw: movesBox }), '记下了'); },
    moveDel() { const l = moves().filter((_, i) => i !== M.i); save({ moves: l }, () => l.length ? H.open({ key: 'moves', draw: movesBox }) : back === 'hist' ? open() : H.close(), '删掉了'); },
  });
  H.takes({ 'hi.hall': s => { hall = s; }, 'hi.sur': s => { sur = s; }, 'hi.when': s => { M.when = s; }, 'hi.route': s => { M.route = s; }, 'hi.branch': s => { M.branch = s; },
    'hi.words': s => { const was = wordsOf(W.t)[0]; W.t = s; if (wordsOf(s)[0] !== was) { fit(); H.over(); } } }); // 第一个字变了，下面那一行跟着写
}
