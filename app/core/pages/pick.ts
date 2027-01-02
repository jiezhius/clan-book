// 叠在表单上面选的三样：日期（公历、农历）、长幼顺序、地址（省市县乡镇 + 村）
import type { Host, PickDay, PickOne, PickPlace, PickRank } from '../host';
import { v } from '../platform';
import type { Place } from '../rules/book';
import { Day, dayFix, dayHint, dayOpts, noDay } from '../rules/lunar';
import { rankName, taken, TOP_RANK } from '../rules/order';
import { cities, counties, Opt, placeText, provinces, samePlace, towns } from '../area';
import { Box, btn, field, input } from '../ui';

export function pickPage(H: Host) {
  // ---------- 日期 ----------
  let D: Day = noDay(), dq: PickDay;
  const cols = () => [dayOpts.y(), dayOpts.m(D), dayOpts.d(D)], day = (): Box => { const l = cols(), at = [D.y, D.m, D.d].map((x, i) => Math.max(0, l[i].findIndex(q => q[0] === x)));
    return { title: dq.title, body: [v('cal', ['公历', '农历'].map((t, i) => v('cl' + (+D.l === i ? ' on' : ''), t, { a: 'cal:' + i }))), { k: 'w', y: 'w', c: 'wh', a: 'day', cols: l.map(q => q.map(z => z[1])), at }, v('hint', dayHint(D) || ' ')], btns: [btn('取消', 'close2'), btn('确定', 'dayOk', true)] }; };
  H.pickDay = q => { dq = q; D = { ...q.day }; if (!D.y && !D.m) D.y = String(q.year); H.open2({ key: 'day', draw: day }); };

  // ---------- 老几：兄弟姐妹占了的，灰的，不能选 ----------
  let rq: PickRank, more = false; const SHOW = 10; // 先露两行；选过的、占了的在后面，就直接都露出来
  const rank = (): Box => { const has = taken(rq.ks); return { title: '长幼顺序', sub: rq.ks.length ? '灰的已经有人了。中间可以空着，以后再补' : '男女一起排。前面的还没录，也直接选他真的老几', body: [v('ranks', Array.from({ length: more ? TOP_RANK : SHOW }, (_, i) => { const n = i + 1, q = has[n]; return v('rk' + (n === rq.now ? ' on' : q ? ' no' : ''), [v('rkn', rankName(n)), !!q && v('rkw', rq.nm(q))], { a: q ? 'rankNo:' + n : 'rankOk:' + n, y: 'r' + n }); })), v('rkmore', [v('', more ? '收起' : `老十一到${rankName(TOP_RANK)}`), v('ic ' + (more ? 'i-up' : 'i-dn'))], { a: 'rankMore', y: 'more' })], btns: [btn('取消', 'close2')] }; };
  H.pickRank = q => { rq = q; more = q.now > SHOW || Object.keys(taken(q.ks)).some(n => +n > SHOW); H.open2({ key: 'rank', draw: rank }); };

  // ---------- 地址：四级滚着选，每一级都能停；村自己写 ----------
  let pq: PickPlace, A = ['', '', '', ''], vill: Record<string, string> = {};
  const NO: Opt = ['', '不选'], lists = (): Opt[][] => [[NO, ...provinces()], A[0] ? [NO, ...cities(A[0])] : [NO], A[1] ? [NO, ...counties(A[1])] : [NO], A[2] ? [NO, ...towns(A[1], A[2])] : [NO]];
  const now = (): Place | null => { const l = lists(), n = A.map((c, i) => c ? (l[i].find(q => q[0] === c) || ['', null])[1] : null); return A[0] ? { province_code: A[0], province_name: n[0], city_code: A[1] || null, city_name: n[1], county_code: A[2] || null, county_name: n[2], town_code: A[3] || null, town_name: n[3], village: A[3] && (vill[A[3]] || '').trim() || null } : null; };
  const from = (p: Place | null) => { A = p ? [p.province_code || '', p.city_code || '', p.county_code || '', p.town_code || ''] : ['', '', '', '']; if (p && p.town_code) vill[p.town_code] = p.village || ''; };
  const place = (): Box => { const l = lists(), p = now(), at = A.map((c, i) => Math.max(0, l[i].findIndex(q => q[0] === c)));
    return { title: pq.title, body: [
      pq.near.length > 0 && field('near', '家里人填过的，点一下就行', pq.near.map((q, i) => v('nearp' + (samePlace(q, p) ? ' on' : ''), placeText(q), { a: 'near:' + i, y: 'q' + i }))),
      { k: 'w', y: 'w', c: 'wh wh4', a: 'place', cols: l.map(q => q.map(z => z[1])), at }, v('hint', placeText(p) || '从左往右选，选到哪一级都行'),
      field('vill', '村、社区', [A[3] ? input('place.vill', vill[A[3]] || '', '自己填，例如 张家庄') : v('inp day', [v('dt no', '先选好乡镇，再填村')], { a: 'noTown', y: 'no' })]),
    ], btns: [btn('取消', 'close2'), btn('确定', 'placeOk', true)] }; };
  H.pickPlace = q => { pq = q; vill = {}; from(q.place); H.open2({ key: 'place', draw: place }); };

  // ---------- 几样里选一个，代替下拉框 ----------
  let oq: PickOne; const one = (): Box => ({ title: oq.title, sub: oq.sub, body: [v('opts', oq.opts.map(([k, t]) => v('opt' + (oq.two ? ' two' : '') + (k === oq.now ? ' on' : ''), t, { a: 'oneOk:' + k, y: 'o' + k })))], btns: [btn('取消', 'close2')] });
  H.pickOne = q => { oq = q; H.open2({ key: 'one', draw: one }); };

  H.acts({
    oneOk(a) { oq.ok(a); H.close2(); },
    cal(a) { D.l = a === '1'; Object.assign(D, dayFix(D)); H.over(); }, // 换历法不换算，数字留着：多半是选完才发现该用农历
    dayOk() { const t = dq.bad(D); if (t) return H.toast(t); dq.ok({ ...D }); H.close2(); },
    rankMore() { more = !more; H.over(); }, rankOk(a) { rq.ok(+a); H.close2(); }, rankNo(a) { H.toast(`${rankName(+a)}是${rq.nm(taken(rq.ks)[+a])}`); },
    near(a) { from(pq.near[+a]); H.over(); }, noTown() { H.toast('先选好乡镇，再填村'); },
    placeOk() { const p = now(); if (pq.must && !(p && p.county_code)) return H.toast(p && p.city_code ? '再往右选到县' : '请至少选到县'); if (p && p.village && p.village.length > 512) return H.toast('村名太长了，最多 512 个字'); pq.ok(p); H.close2(); },
  });
  H.takes({ 'place.vill': s => { if (A[3]) vill[A[3]] = s; } });
  H.wheels({
    day(at) { const l = cols(), g = (i: number) => (l[i][Math.min(at[i], l[i].length - 1)] || ['', ''])[0]; Object.assign(D, dayFix({ y: g(0), m: g(1), d: g(2), l: D.l })); H.over(); },
    place(at) { const l = lists(), g = (i: number) => (l[i][Math.min(at[i], l[i].length - 1)] || ['', ''])[0], was = A, n = [0, 1, 2, 3].map(g); let same = true; A = n.map((c, i) => { const keep = same; if (c !== was[i]) same = false; return keep ? c : ''; }); // 上一级换了，下面几级重新选
      for (let i = 1; i < 4; i++) { const o = lists()[i]; if (A[i - 1] && o.length === 2) A[i] = o[1][0]; } H.over(); }, // 下一级只有一个的（直辖市、不设县的市），直接选上
  });
}
