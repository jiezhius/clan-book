// 点邀请卡片进来的：填自己的名字，点「加入族谱」，对上了就认领。填名字和加入在同一页
import { Code, Same } from '../api';
import type { Host } from '../host';
import { Kid0, v } from '../platform';
import { nameBad } from '../rules/check';
import { btn, input } from '../ui';
import { NOT_YET, sameRows, terms } from './new';
import { fullPage } from './say';
import { brandIn } from './splash';

const DAYS = 15; // 卡片管几天
export function joinPage(H: Host) {
  let name = '', say = '';
  const card = () => H.card!, clan = () => card().c || '这本族谱', from = () => card().n || '家里人', old = () => Date.now() - (+card().t || 0) > DAYS * 864e5;
  const tell = (t: string) => { say = t; H.draw(); H.toast(t); };
  async function claim(id: number) { const book = +card().b; await H.api.claim(id, name); H.close(); H.card = null; say = ''; H.api.me().then(m => { H.me = m; }, () => {}); await H.enter(book); H.toast('认领好了。家里还缺谁，点 ＋ 补上', true); }
  const fail = (e: { code: number }) => { if (e.code === Code.noName) tell(`${clan()}里没有找到「${name}」，跟${from()}说一声`); else if (e.code === Code.taken) tell(`「${name}」已经有人认领了，跟${from()}说一声`); else if (e.code === Code.full) tell('一个人最多三本族谱'); else return false; return true; };
  const check = async () => { const ps: Same[] = (await H.api.checkName(+card().b, name)).persons; if (ps.length === 1) return claim(ps[0].person_id); H.open({ key: 'which', draw: () => ({ title: `有 ${ps.length} 位${name}`, sub: '点一下，哪一位是你', body: sameRows(ps, name, 'joinWho'), btns: [btn('返回', 'close')] }) }); };
  const user = () => H.me && H.me.user, ready = () => { name = name.trim(); const t = nameBad(name) || (user() || H.agreed ? '' : NOT_YET); if (t) H.toast(t); return !t; };
  H.acts({ joinGo() { if (ready()) H.run(check, fail); }, joinWho(a) { H.run(() => claim(+a), fail); }, joinOut() { H.card = null; H.boot(); } });
  H.takes({ 'join.name': s => { const had = !!name.trim(); name = s; if (had !== !!s.trim()) H.draw(); }, // 名字空着、没打勾的，点了先提示，不弹授权
    'join.phone': code => { if (!ready()) return; H.run(async () => { await H.api.register(code); H.me = await H.api.me(); H.draw(); await check(); }, fail); } });
  return (): Kid0[] => {
    if (!H.card) return []; const u = user(), e = H.P.env, go = !!name.trim() && !!(u || H.agreed), wx = go && !u, has = H.me ? H.me.books.some(q => q.person_status === 2) : false, out = v('red mid', has ? '先不加入，回到我的族谱 ›' : '先不加入 ›', { a: 'joinOut', y: 'out' }), who = [v('jby', `${from()}邀请你加入`), v('jbk', clan())];
    return [fullPage(H, 'newp' + (e.h < 620 ? ' lowp' : ''), [brandIn(e, e.top + e.nav + 8), v('jair'),
      ...(old() ? [v('jcard', [v('jwho', who)], { y: 'card' }), v('jold', '卡片过期了，请他再发一次', { y: 'old' }), out] : [
        v('jcard', [v('jrow', [v('jwho', who), v('jin', [input('join.name', name, '你的名字')])], { y: 'name', id: 'f-name' }), !!say && v('jsay', say, { y: 'say' })], { y: 'card' }),
        v('btns jb', [btn('加入族谱', wx ? 'join.phone' : 'joinGo', true, { y: 'go' + +wx, ...(wx ? { b: 'phone' } : {}), ...(H.busy || !go ? { c: 'btn pri dim' } : {}), ...(H.busy ? { b: undefined } : {}) })], { y: 'go' }), !u && terms(H), out]), v('jair2'),
    ])];
  };
}
