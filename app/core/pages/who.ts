// 详情卡：点开一个人看到的。照片、墓地是第二块的事，这里先放资料、家人、生平简介
import type { Detail } from '../api';
import { placeText } from '../area';
import type { Host } from '../host';
import { N, v } from '../platform';
import { worldNo } from '../rules/book';
import { callOf } from '../rules/kin';
import { dateText } from '../rules/lunar';
import { rankOf } from '../rules/order';
import { Box, btn, link, mask, ta } from '../ui';
import { face } from './face';
import { homeName } from './tree';

export function whoPage(H: Host) {
  let who = 0, more: Detail | null = null, all = false;
  const cell = (t: string, val: string, size: '' | 'half' | 'wide' = '', a = '') => v('cell ' + size, [v('ct', t), v('cv' + (val ? '' : ' none'), val || '未填写')], { y: t, ...(a ? { a } : {}) });
  function card(): Box | null {
    const b = H.book, p = b.byId[who]; if (!p) return null; const me = p === b.self, sp = b.mate(p), id = p.person_id, kid = b.isKid(p), y = (t: string) => t || '不详', zi = b.isMate(p) ? '' : b.zi(p.gen);
    const state = p.is_dead ? '已故' : p.status === 2 ? '已认领' : kid ? '未成年' : '未认领', mark = p.is_dead || kid && p.status === 1 ? '' : p.status === 2 ? 'mark-yes.png' : 'mark-no.png', more2 = p.kind === 5 ? ['女儿这边的，不算世代'] : [`${worldNo(b.world(p.gen))}世`, b.isMate(p) ? '配偶' : zi && zi + '字辈', rankOf(b, p), p.is_admin ? '管理员' : ''];
    const head: N = v('whead', [face(b, p, 64), v('whowho', [v('wn', [v('wname', p.name), !!mark && { k: 'i', c: 'wmark', src: mark, y: 'm' }, v('wst', state)]), v('wsay', me ? '这是我' : `我叫${ta(p)}「${callOf(b, p)}」`), v('wsay', more2.filter(Boolean).join(' · '))]),
      !!p.phone && !me && !p.is_dead && v('topk', [v('tki', [v('ic i-tel')]), v('tkt', '打电话')], { a: 'dial:' + p.phone })]);
    const own = p.native_place || (b.isMate(p) || p.kind === 5 ? null : b.info.native_place), life = p.is_dead ? cell('生卒', `${y(dateText(p.birth_cal, p.birth_date))} – ${y(dateText(p.death_cal, p.death_date))}`, 'wide', `edit:${id}:b`) : cell('出生日期', dateText(p.birth_cal, p.birth_date), '', `edit:${id}:b`);
    const place = cell('籍贯', placeText(own), kid ? 'wide' : ''), mate = cell('配偶', sp ? sp.name : '', 'half'), tel = cell('手机号', p.phone ? me ? p.phone : mask(p.phone) : '', 'half'), live = p.live_place && !p.is_dead && cell('现住址', placeText(p.live_place), 'wide'), bio = more && more.bio || '', long = bio.length > 66 || bio.split('\n').length > 3;
    return { title: '', head, body: [
      v('grid', p.is_dead ? [life, place, mate] : kid ? [life, tel, place, live] : [life, mate, place, tel, live]), // 短的两样并排，一屏放下，不用往下滑
      H.famLine(p),
      bio ? v('bio', [v('bh', [v('bt', '生平简介'), long && v('red', all ? '收起' : '展开全文', { a: 'bioAll' }), v('red', '修改', { a: `edit:${id}:bio` })]), v('bp' + (long && !all ? ' cut' : ''), bio)]) : link('生平简介', more ? '去填写' : '', `edit:${id}:bio`),
    ], btns: [btn('编辑', 'edit:' + id), btn(me ? `看${homeName(b, id)}` : `看${ta(p)}家`, 'home:' + id), b.canInvite(p) && !me && btn(`邀请${ta(p)}认领`, 'invite:' + id, true)] };
  }
  const open = (id: number) => { const p = H.book.byId[id]; if (!p) return; if (who !== id) { more = null; all = false; } who = id; H.open({ key: 'who', draw: card }); H.api.detail(id).then(d => { if (who === id) { more = d; H.over(); } }, () => {}); };
  H.acts({ who: a => open(+a), bioAll() { all = !all; H.over(); }, dial: a => H.P.call(a) });
  H.show = open;
}
