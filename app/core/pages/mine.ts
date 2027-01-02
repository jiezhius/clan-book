// 「我的」：名片、自己的几样、正在看的这本族谱、其他。还没做的，点了说一声
import type { Host } from '../host';
import { Kid0, N, v } from '../platform';
import { clanOf, worldNo } from '../rules/book';
import { dateText } from '../rules/lunar';
import { rankOf } from '../rules/order';
import { btn, link, mask, note } from '../ui';
import { face } from './face';

const ROOTS = '张许王李刘'; // 姓的来历，备好了哪几个姓

export function minePage(H: Host) {
  H.acts({ privacy() { H.open({ key: 'privacy', draw: () => { const p = H.book.self, day = dateText(p.birth_cal, p.birth_date); return { title: '隐私', body: [
    v('ln', [v('lne', '别人看到的你'), v('lnb', day || '出生日期没填'), v('lnb', p.phone ? `${mask(p.phone)}（可以拨号）` : '手机号没填')]),
    note('拨号时，对方的手机上会显示你的完整号码。动态里，不会写你的出生日期和手机号。'), link('用户协议', '', 'terms:用户协议'), link('隐私政策', '', 'terms:隐私政策')], btns: [btn('完成', 'close', true)] }; } }); } });
  const row = (ic: string, t: string, a: string, d = ''): N => v('mr', [v('ic i-' + ic), v('mt', t), v('ms', d), v('go', '›')], { a, y: t });
  return (): Kid0[] => {
    const b = H.book, p = b.self, sp = b.mate(p), n = b.people.filter(q => b.canInvite(q)).length, rank = rankOf(b, p), sur = b.info.surname;
    const where = p.kind === 5 ? '女儿这边的，不算世代' : b.isMate(p) && sp ? `第${worldNo(b.world(p.gen))}世 · ${sp.name}的${p.gender === 1 ? '丈夫' : '妻子'}` : [`第${worldNo(b.world(p.gen))}世`, b.zi(p.gen) && b.zi(p.gen) + '字辈', rank].filter(Boolean).join(' · ');
    return [
      v('card prof', [face(b, p, 64, { a: 'who:' + p.person_id }), v('fl', [v('wn', [v('pn', p.name), { k: 'i', c: 'wmark', src: 'mark-yes.png' }]), v('ps', where), v('ps', p.phone || '')]), v('mini', '编辑', { a: `edit:${p.person_id}:mine` })], { y: 'me' }),
      v('card', [row('acct', '私密账本', 'soon:acct'), row('box', '我的订单', 'never:order'), row('nian', '拜年称呼表', 'soon:nian', '见面该怎么叫'), row('gift', '推荐给朋友', 'recom')], { y: 'own' }),
      v('card', [v('chd', [v('chb'), v('', clanOf(b.info)), v('ic i-chev')], { a: 'books', y: 'clan' }), row('invite', '邀请家人', 'inviteAll', n ? `${n} 人未认领` : ''), b.people.some(q => q.is_dead) && row('hall', '祠堂', 'soon:hall'), ROOTS.includes(sur) && row('root', `${sur}姓的来历`, 'soon:root', '从哪来，怎么搬的'), row('hist', '字辈和记录', 'soon:hist')], { y: 'book' }),
      v('card', [v('chd', [v('chb'), v('', '其他')]), row('cake', '生日提醒', 'soon:birth'), row('candle', '忌日提醒', 'soon:death'), row('fest', '节日提醒', 'soon:fest'), row('lock', '隐私', 'privacy'), row('say', '意见反馈', 'soon:say'), row('tip', '支持我们', 'soon:tip'), row('co', '关于我们', 'soon:co'), row('out', '退出登录', 'soon:out')], { y: 'rest' }),
    ];
  };
}
