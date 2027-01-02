// 「我的」：自己的名片、邀请家人。别的几行在第二块补
import type { Host } from '../host';
import { Kid0, v } from '../platform';
import { clanOf, worldNo } from '../rules/book';
import { rankOf } from '../rules/order';
import { face } from './face';

export function minePage(H: Host) {
  return (): Kid0[] => {
    const b = H.book, p = b.self, sp = b.mate(p), n = b.people.filter(q => b.canInvite(q)).length, rank = rankOf(b, p);
    const where = p.kind === 5 ? '女儿这边的，不算世代' : b.isMate(p) && sp ? `第${worldNo(b.world(p.gen))}世 · ${sp.name}的${p.gender === 1 ? '丈夫' : '妻子'}` : [`第${worldNo(b.world(p.gen))}世`, b.zi(p.gen) && b.zi(p.gen) + '字辈', rank].filter(Boolean).join(' · ');
    return [
      v('card prof', [face(b, p, 64, { a: 'who:' + p.person_id }), v('fl', [v('wn', [v('pn', p.name), { k: 'i', c: 'wmark', src: 'mark-yes.png' }]), v('ps', where), v('ps', p.phone || '')]), v('mini', '编辑', { a: `edit:${p.person_id}:mine` })], { y: 'me' }),
      v('card', [v('chd', [v('chb'), v('', clanOf(b.info))]), v('mr', [v('ic i-invite'), v('mt', '邀请家人'), v('ms', n ? `${n} 人未认领` : ''), v('go', '›')], { a: 'inviteAll' })], { y: 'book' }),
    ];
  };
}
