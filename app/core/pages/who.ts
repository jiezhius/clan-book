// 详情卡：点开一个人看到的。资料、家人、生平简介、照片、墓地
import type { Detail } from '../api';
import { placeText } from '../area';
import type { Host } from '../host';
import { N, v } from '../platform';
import { Book, worldNo } from '../rules/book';
import { callOf } from '../rules/kin';
import { dateText } from '../rules/lunar';
import { rankOf } from '../rules/order';
import { Box, btn, link, mask, ta } from '../ui';
import { faceCam, MANY, tiles } from './photo';
import { homeName } from './tree';

export function whoPage(H: Host) {
  let who = 0, more: Detail | null = null, all = false;
  const cell = (t: string, val: string, size: '' | 'half' | 'wide' = '', a = '') => v('cell ' + size, [v('ct', t), v('cv' + (val ? '' : ' cv0'), val || '未填写')], { y: t, ...(a ? { a } : {}) });
  function card(): Box | null {
    const b = H.book, p = b.byId[who]; if (!p) return null; const me = p === b.self, sp = b.mate(p), id = p.person_id, kid = b.isKid(p), y = (t: string) => t || '不详', zi = b.isMate(p) ? '' : b.zi(p.gen);
    const state = p.is_dead ? '已故' : p.status === 2 ? '已认领' : kid ? '未成年' : '未认领', mark = p.is_dead || kid && p.status === 1 ? '' : p.status === 2 ? 'mark-yes.png' : 'mark-no.png', more2 = p.kind === 5 ? ['女儿这边的，不算世代'] : [`${worldNo(b.world(p.gen))}世`, b.isMate(p) ? '配偶' : zi && zi + '字辈', rankOf(b, p), p.is_admin ? '管理员' : ''];
    const head: N = v('whead', [faceCam(b, p, 64, 'face:' + id), v('whowho', [v('wn', [v('wname', p.name), !!mark && { k: 'i', c: 'wmark', src: mark, y: 'm' }, v('wst', state)]), v('wsay', me ? '这是我' : `我叫${ta(p)}「${callOf(b, p)}」`), v('wsay', more2.filter(Boolean).join(' · '))]),
      !!p.phone && !me && !p.is_dead && v('topk', [v('tki', [v('ic i-tel')]), v('tkt', '打电话')], { a: 'dial:' + p.phone })]);
    const own = p.native_place || (b.isMate(p) || p.kind === 5 ? null : b.info.native_place), life = p.is_dead ? cell('生卒', `${y(dateText(p.birth_cal, p.birth_date))} – ${y(dateText(p.death_cal, p.death_date))}`, 'wide', `edit:${id}:b`) : cell('出生日期', dateText(p.birth_cal, p.birth_date), '', `edit:${id}:b`);
    const place = cell('籍贯', placeText(own), kid ? 'wide' : ''), mate = cell('配偶', sp ? sp.name : '', 'half'), tel = cell('手机号', p.phone ? me ? p.phone : mask(p.phone) : '', 'half'), shots = more && more.photos || [], gv = more && more.grave, grave = !!p.is_dead && cell('墓地', gv ? [gv.facing, gv.place || (gv.lat ? '可导航' : '已记录')].filter(Boolean).join(' · ') : more ? '去添加' : '…', 'wide', 'grave:' + id), live = p.live_place && !p.is_dead && cell('现住址', placeText(p.live_place), 'wide'), bio = more && more.bio || '', long = bio.length > 66 || bio.split('\n').length > 3;
    return { title: '', head, body: [
      H.news(p), H.kinLine(p),
      v('grid', p.is_dead ? [life, place, mate, grave] : kid ? [life, tel, place, live] : [life, mate, place, tel, live]), // 短的两样并排，一屏放下，不用往下滑
      H.famLine(p),
      bio ? v('bio', [v('bh', [v('bt', '生平简介'), long && v('red', all ? '收起' : '展开全文', { a: 'bioAll' }), v('red', '修改', { a: `edit:${id}:bio` })]), v('bp' + (long && !all ? ' cut' : ''), bio)]) : link('生平简介', more ? '去填写' : '', `edit:${id}:bio`),
      shots.length ? v('bio', [v('bh', [v('bt', `照片 ${shots.length} 张`), shots.length < MANY && v('red', '添加', { a: 'shotAdd' })]), tiles(shots, 'shot')], { y: 'shots' }) : link('照片', more ? '去添加' : '', 'shotAdd'),
    ], btns: [btn('编辑', 'edit:' + id), btn(me ? `看${homeName(b, id)}` : `看${ta(p)}家`, 'home:' + id), b.canInvite(p) && !me && btn(`邀请${ta(p)}认领`, 'invite:' + id, true)] };
  }
  const open = (id: number) => { const p = H.book.byId[id]; if (!p) return; if (who !== id) { more = null; all = false; } who = id; H.open({ key: 'who', draw: card }); H.api.detail(id).then(d => { if (who === id) { more = d; H.over(); } }, () => {}); };
  /** 详情卡上换头像、照片，当场就存，不用再点保存 */
  const put = async (d: { avatar_big?: string | null; avatar_small?: string | null; photos?: string[] }, say: string) => { const id = who; await H.api.savePerson(id, d); H.saved(); if (more) more = { ...more, ...(d.photos ? { photos: d.photos } : {}), ...('avatar_big' in d ? { avatar_big: d.avatar_big! } : {}) }; if ('avatar_small' in d) { const raw = H.book.raw; H.patch(new Book({ ...raw, persons: raw.persons.map(q => q.person_id === id ? { ...q, avatar_small: d.avatar_small! } : q) })); } H.close2(); H.over(); H.toast(say); H.refeed(); };
  const newFace = () => H.pickFace((avatar_big, avatar_small) => put({ avatar_big, avatar_small }, '头像换好了'));
  H.acts({
    face(a) { const p = H.book.byId[+a]; if (!p) return; if (!p.avatar_small) return newFace(); const look = () => H.viewPhoto(more && more.avatar_big || p.avatar_small!, `${p.name}的头像`, { swap: newFace, drop: () => H.run(() => put({ avatar_big: null, avatar_small: null }, '头像去掉了')) }); look(); },
    shotAdd() { const old = more && more.photos; if (!old) return; H.pickPhotos(Math.min(9, MANY - old.length), us => put({ photos: [...old, ...us] }, us.length > 1 ? `加了 ${us.length} 张照片` : '照片加好了')); },
    shot(a) { const i = +a, l = more!.photos; H.viewPhoto(l[i], `照片 ${i + 1} / ${l.length}`, { swap: () => H.pickPhotos(1, us => put({ photos: l.map((u, k) => k === i ? us[0] : u) }, '照片换好了')), drop: () => H.run(() => put({ photos: l.filter((_, k) => k !== i) }, '照片去掉了')) }); },
  });
  H.acts({ who: a => open(+a), bioAll() { all = !all; H.over(); }, dial: a => H.P.call(a) });
  H.show = open; H.setFace = async (id, avatar_big, avatar_small) => { await H.api.savePerson(id, { avatar_big, avatar_small }); H.saved(); const raw = H.book.raw; H.patch(new Book({ ...raw, persons: raw.persons.map(q => q.person_id === id ? { ...q, avatar_small } : q) })); H.toast('头像换好了'); H.refeed(); };
}
