// 墓地：在哪里、怎么走、坐向和周围、一张照片。只记事实，不写吉凶；只有这本族谱里的人看得到
import { Code, Grave } from '../api';
import type { Host } from '../host';
import { N, v } from '../platform';
import { Box, btn, field, input, pick, ta } from '../ui';
import { tiles } from './photo';

/** 第 i 个，朝向是 180 + 45i 度 */
const FACE = ['坐北朝南', '坐东北朝西南', '坐东朝西', '坐东南朝西北', '坐南朝北', '坐西南朝东北', '坐西朝东', '坐西北朝东南'];
const compass = (i: number): N => v('cps', [v('cpn', undefined, { s: `transform:rotate(${180 + 45 * i}deg)` })]);
const geo = (g: { lat?: number | null; lng?: number | null }) => g.lat && g.lng ? `北纬 ${g.lat.toFixed(4)}°，东经 ${g.lng.toFixed(4)}°` : '';
const TEXTS = { place: 100, way: 500, around: 200, built: 50 } as const, KEYS = ['lat', 'lng', 'place', 'photo', 'way', 'facing', 'around', 'built'] as const;
type G = { [K in keyof Grave]: Grave[K] | null };
const full = (g: Partial<Grave> | null): G => Object.assign({ lat: null, lng: null, place: null, photo: null, way: null, facing: null, around: null, built: null }, g);

export function gravePage(H: Host) {
  let id = 0, was: Partial<Grave> | null = null, g = full(null), mate: Partial<Grave> | null = null;
  const who = () => H.book.byId[id];
  const see = (): Box | null => { const p = who(); if (!p || !was) return null; const i = FACE.indexOf(was.facing || ''), env = [was.around, was.built].filter(Boolean).join('；'); return { title: `${p.name}的墓地`, sub: '只有这本族谱里的人能看到', body: [
    !!was.photo && v('gpic', [{ k: 'i', c: 'gpici', src: was.photo }], { a: 'gvPhoto', y: 'photo' }),
    (!!was.place || !!geo(was)) && v('ln', [v('lne', '在哪里'), v('lnb', was.place || geo(was)), !!was.place && !!geo(was) && v('lne', geo(was))], { y: 'where' }),
    !!was.way && v('ln', [v('lne', '怎么走'), v('lnb', was.way)], { y: 'way' }), (i >= 0 || !!env) && v('ln cp', [v('fl', [v('lne', i >= 0 ? '坐向和周围' : '周围'), i >= 0 && v('lnb', FACE[i]), !!env && v(i >= 0 ? 'bs' : 'lnb', env)]), i >= 0 && compass(i)], { y: 'face' }),
  ], btns: [btn('返回', 'who:' + id), btn('修改', 'graveEdit'), !!geo(was) && btn('导航去这里', 'graveGo', true, { c: 'btn pri wider' })] }; };
  const form = (): Box | null => { const p = who(); if (!p) return null; return { title: `记录${p.name}的墓地`, sub: '知道多少写多少，以后再补', body: [
    !!mate && v('nearp', `和${ta(p)}${p.gender === 1 ? '妻子' : '丈夫'}的一样，点一下填好`, { a: 'graveSame', y: 'same' }),
    field('spot', '地图上的位置', [pick(geo(g), '点这里，在地图上选', 'graveSpot', 'i-dn'), ...(geo(g) ? [v('red', '去掉这个位置', { a: 'graveNo', y: 'no' })] : [])]), field('place', '在什么地方', [input('gv.place', g.place || '', '例如 张家庄村北')]), field('way', '怎么走', [input('gv.way', g.way || '', '例如 土路走到头，老槐树往东 50 米')]),
    field('face', '坐向', [pick(g.facing || '', '不清楚的不用选', 'graveFace', 'i-dn')]), field('around', '周围', [input('gv.around', g.around || '', '例如 背靠山坡，前面是小河')]), field('built', '什么时候立的碑', [input('gv.built', g.built || '', '例如 1998 年清明')]),
    field('pic', '现场照片，一张', [tiles(g.photo ? [g.photo] : [], 'gvTile', g.photo ? '' : 'gvAdd')]),
  ], btns: [btn('取消', was ? 'graveBack' : 'who:' + id), btn('保存', 'graveSave', true)] }; };
  const show = () => was ? H.open({ key: 'grave', draw: see }) : edit();
  /** 爱人也过世了的，看看他记过没有 */
  function edit() { g = full(was); mate = null; H.open({ key: 'graveEdit', draw: form }); const p = who(), m = p && H.book.mate(p), at = id; if (m && m.is_dead) H.api.detail(m.person_id).then(d => { if (at === id && d.grave) { mate = d.grave; H.over(); } }, () => {}); }
  const swap = (ok: () => void) => H.pickPhotos(1, us => { g.photo = us[0]; H.close2(); ok(); });
  async function put(o: Partial<G> | null, say: string) { await H.api.savePerson(id, { grave: o }); H.saved(); was = (await H.api.detail(id)).grave; say && H.toast(say); }
  H.acts({
    grave(a) { id = +a; was = null; H.run(async () => { was = (await H.api.detail(id)).grave; show(); }); }, graveEdit: edit, graveBack: () => show(),
    graveGo() { if (was && was.lat && was.lng) H.P.guide({ lat: was.lat, lng: was.lng, name: was.place || `${who().name}的墓地` }); },
    graveSame() { const p = mate; if (p) { g = full(p); H.over(); H.toast('填好了，看一下对不对，再点保存'); } },
    graveSpot() { H.P.where(s => { g.lat = s.lat; g.lng = s.lng; if (!(g.place || '').trim() && s.name) g.place = s.name.slice(0, 100); H.over(); }, t => H.toast(t)); },
    graveNo() { g.lat = g.lng = null; H.over(); },
    graveFace() { H.pickOne({ title: '坐向', sub: '后面靠着哪边，前面朝着哪边', two: true, now: g.facing || '', opts: [...FACE.map((t): [string, string] => [t, t]), ['', '不清楚']], ok: k => { g.facing = k || null; } }); },
    gvAdd() { swap(() => H.over()); }, gvTile() { H.viewPhoto(g.photo!, '墓地照片', { swap: () => swap(() => H.over()), drop() { g.photo = null; H.over(); } }); },
    gvPhoto() { if (was && was.photo) H.viewPhoto(was.photo, '墓地照片', { swap: () => H.pickPhotos(1, async us => { await put({ photo: us[0] }, '照片换好了'); H.close2(); }), drop: () => H.run(async () => { const only = KEYS.every(k => k === 'photo' || !(was as G)[k]); await put(only ? null : { photo: null }, '照片去掉了'); if (!was) H.show(id); else H.over(); }) }); },
    graveSave() {
      for (const k in TEXTS) { const q = k as keyof typeof TEXTS, t = (g[q] || '').trim(); g[q] = t || null; if (t.length > TEXTS[q]) return H.toast(`「${{ place: '在什么地方', way: '怎么走', around: '周围', built: '什么时候立的碑' }[q]}」写得太长了，最多 ${TEXTS[q]} 个字`); }
      const old = full(was), o: Partial<G> = {}; for (const k of KEYS) if (g[k] !== old[k]) (o as Record<string, unknown>)[k] = g[k]; const none = KEYS.every(k => !g[k]);
      if (none && !was) return H.toast('先写上在什么地方，或者怎么走'); if (!Object.keys(o).length) return show();
      H.run(async () => { await put(none ? null : o, none ? '墓地的记录去掉了' : '墓地存好了'); if (was) show(); else H.show(id); }, e => { if (e.code === Code.risky) { H.toast('填的字里有不合适的内容，请改一下'); return true; } });
    },
  });
  H.takes({ 'gv.place': s => { g.place = s; }, 'gv.way': s => { g.way = s; }, 'gv.around': s => { g.around = s; }, 'gv.built': s => { g.built = s; } });
}
