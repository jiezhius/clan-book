// 改一个人的资料，一页改完；标已故、删人、退回认错的人也从这里走
import { Change, Code, Detail } from '../api';
import { placesNear, placeText, samePlace } from '../area';
import type { Host } from '../host';
import { N, v } from '../platform';
import { Book, Person, Place, surOf } from '../rules/book';
import { cleanPhone, nameBad, orderBad, phoneBad, yearBad } from '../rules/check';
import { Day, dayFrom, daySave, dayText, noDay } from '../rules/lunar';
import { besideSay, rankName } from '../rules/order';
import { Box, btn, chips, dots, field, input, pick, ta } from '../ui';
import { dateBad } from './add';
import { facePick, MANY, tiles } from './photo';

export function editPage(H: Host) {
  const E = { id: 0, was: null as unknown as Person, bio0: null as string | null, name: '', gender: 1, rank: 1, b: noDay(), e: noDay(), dead: false, tel: '', native: null as Place | null, live: null as Place | null, bio: '', photos0: null as string[] | null, photos: [] as string[], face: undefined as { big: string; small: string } | null | undefined, sure: false, to: '', from: '' }; // face：没动过是 undefined，去掉了是 null
  const b = () => H.book, short = (p: Person) => p.person_id === b().me ? '我' : p.name.length > 2 ? p.name.slice(1) : p.name, sexy = (p: Person) => !b().mate(p) && !b().kids(p).length, mates = (p: Person) => b().isMate(p);
  const others = (p: Person) => b().sibs(p).filter(k => k.person_id !== p.person_id), admins = () => b().admins.map(p => p.name).join('、');
  /** 现在填的，跟打开表单时留的那份逐项比，不一样的才存 */
  const same = (x: Day, cal: number | null, date: string | null) => { const s = daySave(x); return (s ? s.cal : null) === cal && (s ? s.date : null) === date; };
  function changes(): Change {
    const w = E.was, o: Change = {}, tel = cleanPhone(E.tel) || null; if (E.name !== w.name) o.name = E.name; if (E.gender !== w.gender) { o.gender = E.gender as 1 | 2; if (w.kind === 1 || w.kind === 3) o.kind = E.gender === 1 ? 1 : 3; }
    if (E.rank !== w.birth_rank) o.birth_rank = E.rank; const d = (x: Day) => { const s = daySave(x); return s ? [s.cal, s.date] as const : [null, null] as const; };
    if (!same(E.b, w.birth_cal, w.birth_date)) [o.birth_cal, o.birth_date] = d(E.b); if (E.dead !== !!w.is_dead) o.is_dead = E.dead ? 1 : 0;
    if (!E.dead && w.is_dead) { o.death_cal = null; o.death_date = null; } else if (E.dead && !same(E.e, w.death_cal, w.death_date)) [o.death_cal, o.death_date] = d(E.e);
    if (!E.dead && w.status === 1 && tel !== w.phone) o.phone = tel; if (!samePlace(E.native, w.native_place)) o.native_place = E.native; if (!E.dead && !samePlace(E.live, w.live_place)) o.live_place = E.live;
    if (E.bio0 !== null && E.bio.trim() !== E.bio0) o.bio = E.bio.trim() || null;
    if (E.photos0 && E.photos.join() !== E.photos0.join()) o.photos = E.photos; if (E.face !== undefined) { o.avatar_big = E.face && E.face.big; o.avatar_small = E.face && E.face.small; } return o;
  }
  const load = (p: Person, d: Detail | null) => { Object.assign(E, { id: p.person_id, was: { ...p }, bio0: null, name: p.name, gender: p.gender, rank: p.birth_rank, b: dayFrom(p.birth_cal, p.birth_date), e: dayFrom(p.death_cal, p.death_date), dead: !!p.is_dead, tel: p.phone || '', native: p.native_place, live: p.live_place, bio: '', photos0: null, photos: [], face: undefined, sure: false }); if (d) bio(d); };
  const bio = (d: Detail) => { E.bio0 = d.bio || ''; E.bio = E.bio0; E.photos0 = d.photos; E.photos = [...d.photos]; };

  function form(): Box {
    const B = b(), p = H.who(E.id, E.was), me = p.person_id === B.me, admin = !!B.self.is_admin, day = (k: 'b' | 'e', t: string) => field(k, t, [pick(dayText(E[k]), '点这里选，公历农历都行', 'edDay:' + k, 'i-cal')]), host = B.host(B.self), mine = me || p === host; // 嫁进来的、女婿，不能删自己的爱人
    const inherit = !B.isMate(p) && p.kind !== 5 && !E.native ? B.info.native_place : null;
    const acts = [ // 最下面几个键，跟上面填的隔开，免得点错
      admin && p.status === 2 && !p.is_dead && v('alt', p.is_admin ? `取消${me ? '自己的' : ''}管理员 ›` : '设为管理员 ›', { a: 'adm:' + p.person_id, y: 'adm' }),
      admin && p.status === 2 && !me && v('alt', `不是${ta(p)}本人认领的？退回 ›`, { a: 'back:' + p.person_id, y: 'back' }),
      !mine && (admin ? v('alt', `删除${p.name} ›`, { a: 'del:' + p.person_id, y: 'del' }) : v('note mid', `加错了要删，请找管理员${admins()}`, { y: 'del' })),
    ].filter((q): q is N => !!q);
    return { title: me ? '编辑我的资料' : `编辑${E.was.name}`, to: E.to, body: [
      v('row', [field('name', '姓名', [input('ed.name', E.name, '请输入姓名')]), field('face', '头像', [facePick(small(), 'edFace')])], { y: 'name' }),
      sexy(p) && field('sex', '性别', [chips('edSex', [['1', '男'], ['2', '女']], String(E.gender))]),
      !mates(p) && field('rank', '长幼顺序', [pick(rankName(E.rank), '', 'edRank', 'i-dn')], '', besideSay(others(p), E.rank, short)),
      day('b', '出生日期（可以不填）'),
      field('dead', '是否在世', [chips('edDead', [['0', '在世'], ['1', '已故']], E.dead ? '1' : '0')]), E.dead && day('e', '去世日期（可以不填）'),
      field('native', '籍贯（可以不填）', [pick(placeText(E.native || inherit), '点这里选', 'edPlace:native', 'i-dn')], inherit ? '没有单独填过，跟着族谱的籍贯' : ''),
      !E.dead && field('live', '现住址（可以不填）', [pick(placeText(E.live), '点这里选', 'edPlace:live', 'i-dn')]),
      !E.dead && (p.status === 2 ? field('tel', '手机号', [v('inp lock', E.was.phone || '没填')], me ? '注册用的就是这个号，不能改' : `${ta(p)}注册用的号，别人改不了`) : field('tel', '手机号（可以不填）', [input('ed.tel', E.tel, '11 位手机号', { tel: 1 })], '填了的话，本人用这个手机号注册就能直接认领')),
      field('bio', '生平简介（可以不填）', [E.bio0 === null ? v('inp lock', '正在取…', { y: 'w' }) : { k: 'm', y: 'in', a: 'ed.bio', c: 'area', v: E.bio, p: '经历、性格、做过的事，写多长都行' }]),
      field('photos', '照片（可以不填）', [E.photos0 === null ? v('inp lock', '正在取…', { y: 'w' }) : tiles(E.photos, 'edPhoto', E.photos.length < MANY ? 'edPhotos' : '')]),
      !!acts.length && v('alts', acts, { y: 'alts' }),
    ], btns: [btn('取消', E.from === 'mine' ? 'close' : 'who:' + p.person_id), btn('保存', 'edSave', true)] };
  }
  const show = () => H.open({ key: 'edit', draw: form }), small = () => E.face === undefined ? E.was.avatar_small : E.face && E.face.small;
  function bad(): string {
    E.name = E.name.trim(); const B = b(), p = H.who(E.id, E.was), c = changes(), y = +E.b.y || 0, when = 'birth_date' in c || 'is_dead' in c || 'death_date' in c, mate = !!B.mate(p);
    if (E.bio.length > 2500) return `生平简介最多 2500 个字，现在有 ${E.bio.length} 个`;
    return ('name' in c ? nameBad(E.name) || (surOf(E.name) === E.name ? '请把姓名填完整' : '') : '') || ('birth_date' in c ? dateBad(E.b, E.b, 'b') : '') || (E.dead && when ? dateBad(E.e, E.b, 'e') : '') || ('phone' in c ? phoneBad(B, E.tel, p) : '')
      || ('birth_rank' in c && others(p).some(k => k.birth_rank === E.rank) ? `${rankName(E.rank)}已经有人了，请重选` : '') || (when || 'birth_rank' in c ? mates(p) ? '' : orderBad(B, others(p), E.rank, y) : '') || (when ? yearBad(B, { ups: B.ups(p), kids: B.kids(p), mate }, y, E.dead, E.dead ? +E.e.y : 0) : '');
  }
  const after = () => { if (E.from === 'mine') H.close(); else H.show(E.id); };
  function save() {
    const t = bad(); if (t) return H.toast(t); const c = changes(), p = H.who(E.id, E.was); if (!Object.keys(c).length) return after();
    if (c.is_dead && E.was.status === 2 && !E.sure) return H.open({ key: 'sure', draw: () => ({ title: `${E.was.name}真的过世了吗？`, sub: `${ta(p)}已经认领，还在用这本族谱`, body: [dots(`标成已故后，${ta(p)}的手机号和现住址不再显示`, `标错了，家里人和${ta(p)}自己都能改回来`)], btns: [btn('先不改', 'edShow'), btn('是，过世了', 'edSure', true)] }) });
    H.run(async () => {
      await H.api.savePerson(E.id, c); H.saved(); const { bio: _, photos: _p, avatar_big: _a, ...o } = c, raw = b().raw; // 只有他自己这一行变了，本地直接改
      H.patch(new Book({ ...raw, persons: raw.persons.map(q => q.person_id === E.id ? { ...q, ...o } as Person : q) })); after(); H.toast('已保存');
    }, e => { if (e.code === Code.gone) { H.close(); H.toast(`${E.was.name}已经被家里人删了`); H.pull().catch(() => {}); return true; } if (e.code === Code.risky) { H.toast(e.field === 'bio' ? '生平简介里有不合适的内容，请改一下' : '填的字里有不合适的内容，请改一下'); return true; } });
  }

  // ---------- 删人、退回：只有管理员能做 ----------
  H.acts({
    edit(a) { const [id, to = ''] = a.split(':'), p = b().byId[+id]; if (!p) return; E.to = to && to !== 'mine' ? 'f-' + to : ''; E.from = to === 'mine' ? 'mine' : ''; load(p, null); show(); H.api.detail(+id).then(d => { if (E.id === +id && E.bio0 === null) { bio(d); H.over(); } }, () => {}); },
    edFace() { const pick = () => H.pickFace((big, small) => { E.face = { big, small }; H.close2(); }), drop = () => { E.face = E.was.avatar_small ? null : undefined; H.over(); };
      if (!small()) return pick(); const look = (src: string) => H.viewPhoto(src, '头像', { swap: pick, drop }); if (E.face) look(E.face.big); else { const id = E.id; H.run(async () => { const d = await H.api.detail(id); look(d.avatar_big || small()!); }); } },
    edPhotos() { H.pickPhotos(Math.min(9, MANY - E.photos.length), us => { E.photos.push(...us); H.over(); }); },
    edPhoto(a) { const i = +a; H.viewPhoto(E.photos[i], `照片 ${i + 1} / ${E.photos.length}`, { swap: () => H.pickPhotos(1, us => { E.photos[i] = us[0]; H.close2(); }), drop() { E.photos.splice(i, 1); H.over(); } }); },
    edSave: save, edShow: show, edSure() { E.sure = true; save(); }, edSex(a) { E.gender = +a; H.over(); }, edDead(a) { E.dead = a === '1'; H.over(); },
    edRank() { const p = H.who(E.id, E.was); H.pickRank({ now: E.rank, ks: others(p), nm: short, ok: n => { E.rank = n; } }); },
    edDay(a) { const k = a as 'b' | 'e', B = b(), p = H.who(E.id, E.was), y = B.about(p); H.pickDay({ title: k === 'b' ? '出生日期' : '去世日期', day: E[k], year: k === 'b' ? y : Math.min(new Date().getFullYear(), (+E.b.y || y) + 75), bad: d => dateBad(d, E.b, k), ok: d => { E[k] = d; } }); },
    edPlace(a) { const k = a as 'native' | 'live', p = H.who(E.id, E.was); H.pickPlace({ title: k === 'native' ? '籍贯' : '现住址', place: E[k], near: placesNear(b(), b().byId[E.id] ? p : null, E[k]), ok: q => { E[k] = q; } }); },
    del(a) { const B = b(), p = B.byId[+a]; if (!p) return; const sp = B.host(p) === p ? B.mate(p) : undefined;
      H.open({ key: 'del', draw: () => ({ title: `删除${p.name}？`, sub: sp ? `${ta(p)}的${p.gender === 1 ? '妻子' : '丈夫'}${sp.name}也会一起删` : '', body: [dots(p.status === 2 && `${ta(p)}已经认领，删了就看不到这本族谱了`, !!sp && sp.status === 2 && `${sp.name}已经认领，删了就看不到这本族谱了`, '删了找不回来，要的话得重新添加')], btns: [btn('先不删', 'edShow'), btn('删除', 'delGo:' + a, true)] }) }); },
    delGo(a) { const p = b().byId[+a]; if (!p) return H.close(); H.run(async () => { await H.api.deletePerson(+a); H.saved(); H.close(); await H.pull(); H.toast(`已删除：${p.name}`, true); }, e => { if (e.code !== Code.refused) return; H.toast(e.message); show(); H.pull().catch(() => {}); return true; }); }, // 能不能删由后端说了算，原因直接显示
    adm(a) { const B = b(), p = B.byId[+a]; if (!p) return; const on = !p.is_admin, me = p === B.self; if (!on && B.admins.length < 2) return H.toast('至少要留一位管理员。先把别的家人设成管理员，再取消自己');
      H.open({ key: 'adm', draw: () => ({ title: on ? `把${p.name}设为管理员？` : me ? '不当管理员了？' : `取消${p.name}的管理员？`, body: [on ? dots(`${ta(p)}就能删人、退回认错的人、再设别的管理员`, '不想让他管了，随时能取消'.replace('他', ta(p))) : dots(`${me ? '你' : ta(p)}就不能删人、退回认错的人了`, `${me ? '你' : ta(p)}还在族谱里，照样能看、能加、能改`)], btns: [btn('先不改', 'edShow'), btn(on ? '设为管理员' : '取消管理员', 'admGo:' + a, true)] }) }); },
    admGo(a) { const p = b().byId[+a]; if (!p) return H.close(); const on = !p.is_admin, who = p === b().self ? '自己' : p.name; H.run(async () => { await H.api.admin(+a, on); H.saved(); const raw = b().raw; H.patch(new Book({ ...raw, persons: raw.persons.map(q => q.person_id === +a ? { ...q, is_admin: on ? 1 : 0 } : q) })); E.was = { ...E.was, is_admin: on ? 1 : 0 }; H.close(); H.toast(on ? `${p.name}是管理员了` : `已取消${who}的管理员`); H.refeed(); }); },
    back(a) { const p = b().byId[+a]; if (!p) return; H.open({ key: 'back', draw: () => ({ title: `退回${p.name}的认领？`, body: [dots(`现在认领的这个人，就看不到这本族谱了`, `${p.name}的资料都还在，手机号会清掉`, '可以再邀请本人来认领')], btns: [btn('先不退回', 'close'), btn('退回', 'backGo:' + a, true)] }) }); },
    backGo(a) { const p = b().byId[+a]; if (!p) return H.close(); H.run(async () => { await H.api.unclaim(+a); H.saved(); const raw = b().raw; H.patch(new Book({ ...raw, persons: raw.persons.map(q => q.person_id === +a ? { ...q, status: 1, phone: null, is_admin: 0 } as Person : q) })); H.close(); H.toast(`已退回，可以重新邀请${p.name}了`); H.refeed(); }); },
  });
  H.takes({ 'ed.name': s => { E.name = s; }, 'ed.tel': s => { E.tel = s; }, 'ed.bio': s => { E.bio = s; } });
}
