// 新建页：还没有族谱的人看到的。查查家里有没有 → 注册 → 查到了填名字认领；没查到，问家里有没有人建过
import { ApiError, Code, Found, Same } from '../api';
import { homeText, placeText } from '../area';
import type { Host } from '../host';
import { Kid0, N, v } from '../platform';
import { clanOf, Place } from '../rules/book';
import { nameBad } from '../rules/check';
import { Box, btn, dots, field, input, note } from '../ui';
import { fullPage } from './say';

/** 同名的怎么区分：「张建国的儿子」「张建国的妻子」 */
export const sameSay = (p: Same) => p.person_name_parent ? `${p.person_name_parent}的${p.gender === 1 ? '儿子' : '女儿'}` : p.person_name_spouse ? `${p.person_name_spouse}的${p.gender === 1 ? '丈夫' : '妻子'}` : '家里最早的那位';
/** 没注册过的人，按钮下面这一行：打上勾才能往下走 */
export const terms = (H: Host): N => v('terms', [v('agree', [v('tickb' + (H.agreed ? ' on' : '')), v('', '我同意')], { a: 'agree' }), v('red', '《用户协议》', { a: 'terms:用户协议' }), v('', '和'), v('red', '《隐私政策》', { a: 'terms:隐私政策' })], { y: 'terms' });
export const NOT_YET = '请先打勾，同意下面两份协议';
/** 一列同名的人，让他点自己 */
export const sameRows = (ps: Same[], name: string, act: string) => ps.map(p => v('bigrow', [v('bw', name), v('bs', sameSay(p))], { a: `${act}:${p.person_id}`, y: 'p' + p.person_id }));

export function newPage(H: Host) {
  let name = '', kin = '', found: Found[] | null = null, want: Found | null = null, who = 0, hits: { book_id: number; clan: string; ps: Same[] }[] = [], got = 0, full = false;
  const user = () => H.me && H.me.user, maybe = () => H.me ? H.me.books.filter(q => q.person_status === 1) : [];

  // ---------- 查家里有没有 ----------
  /** 取回来是认领过的（在别处刚进了一本），直接进去；手机号录过他的，填名字；都没有，问一句 */
  async function look() {
    H.me = await H.api.me(); const has = H.me.books.filter(q => q.person_status === 2); if (has.length) return H.boot();
    if (maybe().length) { name = ''; H.open({ key: 'maybe', draw: fill }); } else H.open({ key: 'ask', draw: ask });
  }
  /** 同姓的多，谱名后面写上是哪个省、市、县的，好认 */
  const fill = (): Box => { const l = maybe(); return { title: l.length > 1 ? `这 ${l.length} 本族谱里可能有你` : '这本族谱里可能有你', body: [
    ...l.map(q => v('bigrow mb', [v('bw', clanOf(q)), v('bs', placeText(q.native_place as Place))], { y: 'b' + q.book_id })),
    field('name', '填一下你的名字，对上了就进去', [input('new.name', name, '请输入姓名')]), v('alt', '都不是我家的 ›', { a: 'newAsk', y: 'alt' }),
  ], btns: [btn('取消', 'close'), btn('确定', 'newFill', true)] }; };
  async function match() { // 不止一本录了他的：名字只填一次，每本各核对、认领一次，对上几本进几本
    hits = []; got = 0; full = false; let used = false;
    for (const q of maybe()) { try { hits.push({ book_id: q.book_id, clan: clanOf(q), ps: (await H.api.checkName(q.book_id, name)).persons }); } catch (e) { if (!(e instanceof ApiError) || e.code !== Code.noName && e.code !== Code.taken) throw e; if (e.code === Code.taken) used = true; } }
    if (!hits.length) return H.toast(used ? `「${name}」已经有人认领了，让家里人看看是不是认错了` : '名字没对上，让家里人看看是不是录错了'); return next();
  }
  /** 一本本认领；有同名的先停下来，让他点是哪一位 */
  async function next(): Promise<void> {
    for (const h = hits[0]; h && hits[0] === h;) { if (h.ps.length > 1) return H.open({ key: 'which', draw: () => ({ title: `${h.clan}里有 ${h.ps.length} 位${name}`, sub: '点一下，哪一位是你', body: sameRows(h.ps, name, 'newWho'), btns: [btn('返回', 'newLook')] }) }); await take(h.ps[0].person_id); return next(); }
    if (!got) return full ? H.toast('一个人最多三本族谱') : H.toast('没有认领成，请再试一次'); const id = got; H.close(); H.api.me().then(m => { H.me = m; }, () => {}); await H.enter(id); H.toast(full ? '一个人最多三本族谱，其余的没有加入' : '认领好了。家里还缺谁，点 ＋ 补上', true);
  }
  const take = async (person_id: number) => { const h = hits[0]; try { await H.api.claim(person_id, name); got ||= h.book_id; } catch (e) { if (!(e instanceof ApiError) || ![Code.full, Code.taken, Code.noName, Code.refused].includes(e.code as never)) throw e; if (e.code === Code.full) full = true; } hits.shift(); };

  // ---------- 没查到 ----------
  const big = (t: string, s: string, a: string) => v('bigrow', [v('bw', t), v('bs', s)], { a, y: a });
  const ask = (): Box => ({ title: '家里有人建过族谱吗？', body: [big('不清楚，帮我找找', '填两个名字，看看家里有没有', 'newFind'), big('有人建了', '让他发张邀请卡片给你', 'newCard'), big('没有', '从你开始，建一本', 'newMe')], btns: [btn('取消', 'close')] });
  const card = (): Box => ({ title: '让家里人发张邀请卡片给你', body: [dots('请他打开「大家族谱」，点「我的」，再点「邀请家人」', '卡片会发到微信里，你点开，填上名字就加入族谱了')], btns: [btn('返回', 'newAsk'), btn('知道了', 'close', true)] });
  const find = (): Box => ({ title: '找找家里的族谱', sub: '两个名字都在同一本里，才算找到', body: [
    field('name', '你的名字', [input('new.name', name, '例如 张建军')]), field('kin', '一位家人的名字', [input('new.kin', kin, '爸爸、爷爷、兄弟姐妹都行')], '写家里人最可能录过的那位，过世的也行'),
    found && !found.length && v('none', [v('bw', '没有找到'), v('bs', '换个名字再找，或自己建')], { y: 'none' }),
    ...(found || []).map(q => v('bigrow fnd', [v('fl', [v('bw', `${clanOf(q)}`), v('bs', homeText(q.native_place))]), v('mini', '申请认领', { a: 'findPick:' + q.book_id })], { y: 'b' + q.book_id })),
  ], btns: [found && !found.length ? btn('自己建', 'newMe') : btn('返回', 'newAsk'), btn(found ? '再找一次' : '找一找', 'findGo', true)] });
  const pickMe = (): Box | null => want && ({ title: `${clanOf(want)}里有 ${want.persons.length} 位${name}`, sub: '点一下，哪一位是你', body: sameRows(want.persons, name, 'findWho'), btns: [btn('返回', 'findBack')] });
  const avatar = (): Box | null => want && ({ title: `申请认领「${name}」`, sub: `${clanOf(want)}，${homeText(want.native_place)}`, body: [dots('家里人会看到你的头像和手机号，好认出是你', '只要有一位家人认出你，你就能加入族谱了')], btns: [btn('返回', 'findBack'), btn('选微信头像', 'new.avatar', true, { b: 'avatar' })] });

  H.acts({
    agree() { H.agreed = !H.agreed; H.draw(); }, notYet() { H.toast(NOT_YET); },
    newLook() { if (user()) H.run(look); }, newAsk() { H.open({ key: 'ask', draw: ask }); }, newCard() { H.open({ key: 'card', draw: card }); },
    newFill() { name = name.trim(); const t = nameBad(name); if (t) return H.toast(t); H.run(match); }, newWho(a) { H.run(async () => { await take(+a); await next(); }); },
    newFind() { found = null; H.open({ key: 'find', draw: find }); }, findBack() { H.open({ key: 'find', draw: find }); },
    findGo() { name = name.trim(); kin = kin.trim(); const t = nameBad(name) || (kin ? kin === name ? '两个名字不能一样' : nameBad(kin) : '请填一位家人的名字'); if (t) return H.toast(t); H.run(async () => { found = null; found = (await H.api.find(name, kin)).books; }); },
    findPick(a) { want = (found || []).find(q => q.book_id === +a) || null; if (!want) return; who = want.persons[0].person_id; H.open(want.persons.length > 1 ? { key: 'pickMe', draw: pickMe } : { key: 'avatar', draw: avatar }); },
    findWho(a) { who = +a; H.open({ key: 'avatar', draw: avatar }); },
    terms(a) { H.open({ key: 'terms', draw: () => ({ title: a, body: [note('正文还在写，上线前放进来。')], btns: [btn('知道了', 'close', true)] }) }); },
  });
  H.takes({
    'new.name': s => { name = s; }, 'new.kin': s => { kin = s; },
    'new.phone': code => H.run(async () => { await H.api.register(code); await look(); }), // 授权完接着查，不用再点
    'new.avatar': file => H.P.upload(file, url => H.run(async () => { await H.api.saveMe({ avatar: url }); await H.api.apply(who); H.close(); H.me = await H.api.me(); H.draw(); H.toast('已申请，等家里人同意。跟家里人说一声，让他们打开看看'); }), t => H.toast(t)), // 选完头像，接着存头像、提交申请
  });

  return (): Kid0[] => {
    const u = user(), st = u && u.apply_status, tall = { s: `min-height:${Math.round(H.P.env.h * .62)}px` };
    if (H.P.load('out')) return [fullPage(H, 'newp', [v('newb', [v('first', [v('ffi', [v('ic i-back2')]), v('fft', '重新登录')], { a: 'relogin', y: 'back' }), v('under', '族谱和资料都还在')], tall)], 'out')];
    return [fullPage(H, 'newp', [v('newb', [
      st === 1 && v('state', [v('stt', '已申请，等家里人同意'), v('sts', '跟家里人说一声，让他们打开看看')]), st === 3 && v('state', [v('stt', '上次的申请没通过'), v('sts', '可以再找一次，或者让家里人发张邀请卡片')]),
      v('first' + (u || H.agreed ? '' : ' dim'), [v('ffi', [v('ic i-find')]), v('fft', '查查家里有没有族谱')], u ? { a: 'newLook', y: 'first' } : H.agreed ? { a: 'new.phone', b: 'phone', y: 'first' } : { a: 'notYet', y: 'first0' }),
      v('under', '没有的话，从你开始建'), !u && terms(H),
    ], tall)])];
  };
}
