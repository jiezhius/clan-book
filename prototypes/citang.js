// 电子祠堂：一家一个，供着本族过世的人。上香、献花给某一位先人；义捐是全家的一本账，只记谁捐了多少，不经手钱。
// 入口三处：树上过世的人右上角的小祠堂、他的详情、「我的」。在世的人哪里都没有。谁开启了（ciIn）、卡片上的小祠堂（ciBadge）在 app.js，树一画就要用。
const CI = { id: '', t: 'xiang' };
// ciAll：祠堂页上列出来的人，开启的、没开启的都在；正在看的这位，再早也列
const ciAll = () => P.filter(p => ciOk(p) && (ciNear(p) || p.id === CI.id)).sort((a, b) => a.gen - b.gen), ciData = () => BOOK.ci = BOOK.ci || { log: {}, give: [], did: {}, open: {} };
const ciLog = id => ciData().log[id] || [], ciSum = (id, k) => ciLog(id).reduce((n, x) => n + x[k], 0);
Object.assign(BOOKS.zhang.ci, { did: {}, log: {
  p1: [{ by: 'p6', xiang: 8, hua: 2, day: '12 月 15 日' }, { by: ME, xiang: 5, hua: 1, day: '12 月 1 日' }, { by: 's6', xiang: 3, hua: 1, day: '11 月 23 日' }, { by: 'p9', xiang: 2, hua: 0, day: '10 月 30 日' }],
  s1: [{ by: 'p6', xiang: 4, hua: 1, day: '12 月 15 日' }], p2: [{ by: 'p6', xiang: 12, hua: 3, day: '12 月 18 日' }, { by: ME, xiang: 6, hua: 2, day: '12 月 1 日' }], s2: [{ by: 's6', xiang: 5, hua: 4, day: '11 月 30 日' }], p3: [{ by: 'p8', xiang: 7, hua: 1, day: '12 月 8 日' }] },
  give: [{ by: 'p6', n: 2000, to: '修太爷爷的墓', day: '2026 年清明' }, { by: 'p5', n: 1000, to: '修太爷爷的墓', day: '2026 年清明' }, { by: ME, n: 800, to: '印家谱', day: '2026 年 10 月' }, { by: 'p9', n: 500, to: '资助宏宇上大学', day: '2026 年 8 月' }] });
const ciRow = p => ciIn(p) ? `<div class="lnk" data-act="hall1:${p.id}"><b>祠堂</b><span>${ciSum(p.id, 'xiang') ? `家里人上过 ${ciSum(p.id, 'xiang')} 次香` : '去上香、献花'}</span><em>›</em></div>` : p.blank || BOOK.gift || BOOK.ro ? '' : `<div class="lnk" data-act="ciAsk:${p.id}"><b>祠堂</b><span>${p.rel ? '在他们自己家' : '还没开启'}</span><em>›</em></div>`;
// 开启：家里谁都能开，开了全家都看得到，动态里记一条。开错了，开的人和建谱的人能关上
ACT.ciAsk = id => { const p = byId[id]; if (p.rel) return show(title(`${esc(p.name)}不在${esc(clan())}祠堂`, '外家的亲人，供在他们自己家的祠堂') + btns(['知道了', 'close', 1]));
  show(title(`开启${esc(p.name)}的祠堂`, '开启以后，家里人都能来上香、献花') + btns(['先不用', 'close'], ['开启', 'ciOpen:' + id, 1])); };
ACT.ciOpen = id => { const F = BOOK.feed = BOOK.feed || []; ciData().open[id] = { by: ME, day: '刚刚' }; if (!F[0] || F[0].day !== '今天') F.unshift({ day: '今天', items: [] });
  F[0].items.unshift({ by: ME, time: '刚刚', ci: id, text: t => `开启了${t(id)}的祠堂` }); closeSheet(); redrawAll(); ACT.hall1(id); $('#pgHall .hs').classList.add('wake'); toast(`${byId[id].name}的祠堂开启了`); };
ACT.ciShut = id => show(title(`关上${esc(byId[id].name)}的祠堂？`, '上过的香、献过的花都留着，再开启就还在') + btns(['取消', 'close'], ['关上', 'ciShutGo:' + id, 1]));
ACT.ciShutGo = id => { delete ciData().open[id]; (BOOK.feed || []).forEach(g => { g.items = g.items.filter(x => x.ci !== id); }); closeSheet(); redrawAll(); ACT.hall1(''); toast(`${byId[id].name}的祠堂关上了`); };
ACT.hall1 = id => { const a = P.filter(ciIn).sort((m, n) => m.gen - n.gen), p = id && a.find(x => x.id === id) || a.find(x => x.id === CI.id && ciNear(x)) || a.find(ciNear) || a[a.length - 1]; CI.id = p ? p.id : ''; CI.t = 'xiang'; if (tab === 'hall') { closeSheet(); setTab('hall'); } else openSub('hall'); };
ACT.ciPick = id => { CI.id = id; drawHall(); $('#pgHall .scroll').scrollTo({ top: 0, behavior: 'smooth' }); };
ACT.ciTab = t => { CI.t = t; drawHall(); };
// 一位先人一天一次：不比谁点得多
const CIT = { xiang: ['上香', '今天上过香了'], hua: ['献花', '今天献过花了'] };
ACT.ciDo = k => { const D = ciData(), key = k + CI.id; if (D.did[key]) return toast(CIT[k][1]); D.did[key] = 1;
  const L = D.log[CI.id] = D.log[CI.id] || [], me = L.find(x => x.by === ME) || { by: ME, xiang: 0, hua: 0 }; me[k]++; me.day = '刚刚'; D.log[CI.id] = [me, ...L.filter(x => x !== me)]; CI.t = 'xiang'; drawHall(); $('#pgHall .scroll').scrollTop = 0; toast(`给${callOf(byId[CI.id])}${CIT[k][0]}了`); };
// 记错了能改能删：谁记的谁能改，建谱的人都能改。put：谁记的，没写就是捐的人自己
const giveCan = x => maker() || (x.put || x.by) === ME;
ACT.giveNew = i => { const x = ciData().give[i], has = !!x; show(title(has ? '改这一笔' : '记一笔义捐', has ? '' : '只记账，钱当面给，这里不收钱') + field('谁捐的', input('gvN', has ? x.by && byId[x.by] ? byId[x.by].name : x.name : byId[ME].name, '姓名', 'maxlength="8"')) + field('多少元', input('gvM', has ? String(x.n) : '', '例如 500', 'inputmode="numeric" maxlength="7"')) + field('用来做什么', input('gvT', has ? x.to : '', '例如 修太爷爷的墓', 'maxlength="14"')) + (has ? `<div class="alt" data-act="giveDel:${i}">删掉这一笔 ›</div>` : '') + btns(['取消', 'close'], [has ? '保存' : '记上', 'giveSave:' + (has ? i : ''), 1])); };
ACT.giveDel = i => { const x = ciData().give.splice(i, 1)[0]; closeSheet(); drawHall(); toast(`删掉了：${x.n.toLocaleString()} 元`); };
ACT.giveSave = i => { const nm = val('gvN'), n = val('gvM'), to = val('gvT'), p = P.find(x => x.name === nm); if (!nm) return toast('请填是谁捐的'); if (!/^[1-9]\d*$/.test(n)) return toast('请填整数金额'); if (!to) return toast('请填用来做什么');
  const G = ciData().give, o = { by: p && p.id, name: nm, n: +n, to }; if (i) G[i] = { ...G[i], put: G[i].put || G[i].by, ...o }; else G.unshift({ ...o, put: ME, day: '刚刚' }); CI.t = 'give'; closeSheet(); drawHall(); toast(i ? '改好了' : '记上了'); };
// 献的花：一枝白菊。花瓣细长、一层层往里收，叶子带缺刻
const flower = (() => {
  const f = v => +v.toFixed(1), out = [];
  // 一片花瓣：从花心长出去，a 角度（0 朝上），l 长，w 宽，b 往哪边弯
  const petal = (cx, cy, a, l, w, b, fill, edge) => { const s = Math.sin(a * Math.PI / 180), c = -Math.cos(a * Math.PI / 180), P = (u, v) => `${f(cx + s * u - c * v)} ${f(cy + c * u + s * v)}`;
    return `<path d="M${P(0, -w * .3)}C${P(l * .35, -w * .75 + b * .3)} ${P(l * .8, -w * .8 + b)} ${P(l, b * 1.5)}C${P(l * .86, w * .7 + b * 1.1)} ${P(l * .4, w * .7 + b * .3)} ${P(0, w * .3)}Z" fill="${fill}" stroke="${edge}" stroke-width=".5"/>`; };
  // 一层花瓣：n 片，铺满正负 a 度，先画外侧的，中间的压在上面
  const lay = (n, a, l, w, k, fill, edge, y) => [...Array(n)].map((_, i) => -a + 2 * a * i / (n - 1)).sort((p, q) => Math.abs(q) - Math.abs(p)).forEach((d, i) => { const r = d * Math.PI / 180; out.push(petal(24, 21 + y, d, l * Math.hypot(Math.sin(r), Math.cos(r) * .82) * (.95 + i % 3 * .05), w, (d > 0 ? 1 : -1) * k, fill, edge)); });
  lay(17, 172, 17.5, 3.1, 1.2, '#e4dfcd', '#98957c', 0); lay(13, 142, 14.5, 3.2, .9, '#f3f0e2', '#a5a187', -.6); lay(9, 100, 11.5, 3.2, -.9, '#fbf9ef', '#b3ae92', -.4); lay(5, 46, 8.6, 3, -1.3, '#fffef8', '#bcb695', .8); lay(3, 20, 5.4, 2.4, -.9, '#eae7b6', '#b0ab78', 1.8);
  const leaf = (x, y, a, z, m) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${m * z} ${z})"><path d="M0 0C2-1 3-3 2.6-5C5-4.4 6-6 5.2-8.4C7.6-8.4 8-10.4 6.8-12.4C9-13.4 8.6-16.4 5.4-19C4-17.4 2.6-17.6 1.6-16.4C.6-14.6-.8-14.4-1.4-12C-3-11.4-3-9.4-2-8C-3.4-6.4-2.4-4-1-3.4Z" fill="#5f7355"/><path d="M0 0C1-6 2.6-11 4.8-15" fill="none" stroke="#8b9c7c" stroke-width=".7"/></g>`;
  return `<svg class="fw" viewBox="4 0 42 60"><path d="M24 24C25 38 23.6 48 22.4 59" fill="none" stroke="#5f7355" stroke-width="1.9" stroke-linecap="round"/>${leaf(23.8, 53, 48, .92, 1)}${leaf(24.2, 47, -46, .86, -1)}${out.join('')}</svg>`;
})();
// 蜡烛：火苗分外焰、内焰两层，各自来回摆（动画在 app.css），左右两支不同步
const candle = side => `<div class="cd ${side}"><svg class="fl" viewBox="0 0 26 40"><path d="M13 40V33" stroke="#4a3426" stroke-width="1.6"/><path class="f1" d="M13 37C7.4 37 4.8 33 5.4 28.4C6.2 22.4 11.8 18.6 12.6 7C17.2 14 20.8 21 20.8 28.2C20.8 33.4 18.2 37 13 37Z" fill="#ee9430"/><path class="f2" d="M13 36.2C9.8 36.2 8.6 33.6 9.2 30.8C9.8 27.4 12.6 25 13 18C15.9 23.4 17.2 27.4 17 30.6C16.8 34 15.6 36.2 13 36.2Z" fill="#ffebad"/></svg></div>`;
function hallScene(p) { // 屋檐、匾额、两盏灯左右对称，中间是这位先人；上过香，炉里就有烟
  const did = ciData().did, lit = did['xiang' + p.id], roof = 'M6 44C40 40 70 26 96 10H264C290 26 320 40 354 44L346 54H14Z';
  return `<div class="hs"><svg class="roof" viewBox="0 0 360 96" preserveAspectRatio="none"><path d="${roof}" fill="#5b5750"/><path d="M96 10H264" stroke="#3f3b36" stroke-width="7" stroke-linecap="round"/><g stroke="#48443e" stroke-width="1.4" fill="none">${[...Array(17)].map((_, i) => `<path d="M${104 + i * 9.5} 14L${30 + i * 18.75} 48"/>`).join('')}</g><path d="M14 54H346V62H14Z" fill="#7a3b2b"/></svg>
    <div class="plaque">${esc(BOOK.hall || clan() + '祠堂')}</div><i class="col l"></i><i class="col r"></i>
    <div class="altar">${candle('l')}<div class="who9">${pav(p)}<b>${esc(p.name)}</b><span>${esc(callOf(p))} · ${yrs(p)}</span></div>${candle('r')}</div>
    <div class="burn${lit ? ' lit' : ''}">${did['hua' + p.id] ? flower : '<i></i>'}<svg viewBox="0 0 60 56"><g class="smoke" fill="none" stroke="#a89c8a" stroke-width="1.6" stroke-linecap="round"><path d="M22 14c-5-5 4-7 0-13"/><path d="M30 12c-5-5 4-7 0-12"/><path d="M38 14c-5-5 4-7 0-13"/></g><g class="stick" stroke="#a8643c" stroke-width="1.8"><path d="M22 32V16M30 32V14M38 32V16"/></g><path d="M10 32H50C50 44 43 48 38 49L41 55H19L22 49C17 48 10 44 10 32Z" fill="#8a6536"/><path d="M7 32H53" stroke="#6b4c26" stroke-width="4" stroke-linecap="round"/></svg>${did['hua' + p.id] ? flower : '<i></i>'}</div></div>`;
}
function drawHall() {
  const a = ciAll(), p = byId[CI.id], hid = P.filter(ciOk).length - a.length, y = $('#pgHall .scroll')?.scrollTop || 0, gens = [...new Set(a.map(x => x.gen))].sort((m, n) => m - n);
  const list = !a.length ? '' : `<div class="tabs9">${gens.map(g => `<div class="gn"><em>${GEN[g - 1]}世</em><div>${a.filter(x => x.gen === g).map(x => ciIn(x) ? `<span class="${x === p ? 'on' : ''}" data-act="ciPick:${x.id}">${esc(x.name)}</span>` : `<span class="off" data-act="ciAsk:${x.id}"><img src="${DIR}mark-hall0.png" alt="">${esc(x.name)}</span>`).join('')}</div></div>`).join('')}</div>`;
  const more = hid > 0 ? `<div class="alt" data-act="ciSet">还有 ${hid} 位更早的先人没显示，去设置 ›</div>` : '';
  if (!p) { $('#pgHall').innerHTML = `<div class="scroll"><div class="card"><div class="note" style="margin:10px 0">${a.length ? '祠堂还没有开启。点一位先人的名字，开启以后，家里人都能来上香、献花。' : '这里供着家里过世的先人。现在还没有。'}</div></div>${list}${more}</div>`; return; }
  const D = ciData(), L = ciLog(p.id), sum = D.give.reduce((n, x) => n + x.n, 0), op = D.open[p.id], shut = op.by === ME || maker();
  $('#pgHall').innerHTML = `<div class="scroll">${hallScene(p)}
    ${list}${more}
    <div class="card"><div class="ci-t"><span class="${CI.t === 'xiang' ? 'on' : ''}" data-act="ciTab:xiang">香火</span><span class="${CI.t === 'give' ? 'on' : ''}" data-act="ciTab:give">义捐</span></div>
    ${CI.t === 'give' ? `<div class="ci-s">全家一共 ${sum.toLocaleString()} 元<u data-act="giveNew">记一笔</u></div>${D.give.map((x, i) => `<div class="rm"${giveCan(x) ? ` data-act="giveNew:${i}"` : ''}>${x.by && byId[x.by] ? fav(x.by, 42) : `<i class="fdi">${esc(x.name.slice(-1))}</i>`}<div class="rb"><div>${x.by && byId[x.by] ? who(x.by) : esc(x.name)}</div><span>${esc(x.to)} · <i class="nb">${x.day}</i></span></div><strong>${x.n.toLocaleString()} 元${giveCan(x) ? '<em>›</em>' : ''}</strong></div>`).join('') || '<div class="note">还没有人记。修墓、修谱、资助孩子读书，都可以记在这里。</div>'}`
    : `<div class="ci-s">${esc(callOf(p))}：上香 ${ciSum(p.id, 'xiang')} 次，献花 ${ciSum(p.id, 'hua')} 次</div>${L.map(x => `<div class="rm">${fav(x.by, 42)}<div class="rb"><div>${who(x.by)}</div><span>${[x.xiang && `上香 ${x.xiang} 次`, x.hua && `献花 ${x.hua} 次`].filter(Boolean).join(' · ')}</span></div><time>${x.day}</time></div>`).join('') || '<div class="note">还没有人来过，你来上第一炷香。</div>'}<div class="rm"${shut ? ` data-act="ciShut:${p.id}"` : ''}>${fav(op.by, 42)}<div class="rb"><div>${who(op.by)}</div><span>开启了祠堂</span></div><time>${op.day}${shut ? ' ›' : ''}</time></div>`}</div></div>
    <div class="bfoot">${btns(...['hua', 'xiang'].map(k => D.did[k + p.id] ? [CIT[k][1], 'ciDo:' + k, 0, 'done9'] : [CIT[k][0], 'ciDo:' + k, k === 'xiang']))}</div>`;
  $('#pgHall .scroll').scrollTop = y;
}
ACT.ciSet = () => { setMore = true; openSettings(); const b = $('#sheet .sbody'), e = $('#sheet [data-set="ci"]'); if (e) b.scrollTop = e.closest('.set-row').offsetTop - b.offsetTop - 60; };
const ciKeep = f => mine(() => { const B = BOOKS.zhang, s = JSON.stringify(B.ci), n = TS.ci, fd = B.feed.map(g => ({ ...g, items: [...g.items] })); undo = () => { B.ci = JSON.parse(s); B.feed = fd; TS.ci = n; redrawAll(); }; f(); });
const deep9 = (f, open = true) => tryBook((me, add) => { let t = me; ['李国富 1938', '李长海 1912 1980', '李德顺 1888 1951', '李文魁 1862 1930', '李茂林 1838 1901', '李守业 1812 1870', '李开山 1786 1849'].forEach(s => { const [n, b, d] = s.split(' '); t = add('father', t, n, +b); if (d) { t.d = +d; if (open) ciData().open[t.id] = { by: me.id, day: '12 月 1 日' }; } }); setTimeout(() => { const on = $('[data-go].on'); f(); if (on) mark(on.dataset.go); }); }); // 进祠堂会把清单上的高亮带到「祠堂」那条，这里放回来
Object.assign(SCENE, {
  ciCard: mine(() => {}), ciRow: mine(() => { openSheet('p2'); }), ciMe: () => setTab('me'), hallP: ciKeep(() => ACT.hall1('p1')), hallXiang: ciKeep(() => { ACT.hall1('p2'); ACT.ciDo('xiang'); ACT.ciDo('hua'); }), hallGive: ciKeep(() => { ACT.hall1('p1'); ACT.ciTab('give'); const b = $('#pgHall .scroll'); b.scrollTop = 999; }), giveNew: ciKeep(() => { ACT.hall1('p1'); ACT.ciTab('give'); ACT.giveNew(); }), giveFix: ciKeep(() => { ACT.hall1('p1'); ACT.ciTab('give'); ACT.giveNew(1); }),
  ciNone: inTree(() => A.setMode('all', null, false, 'p4')), ciAsk: inTree(() => { A.setMode('all', null, false, 'p4'); ACT.ciAsk('p4'); }), ciOpen: ciKeep(() => ACT.ciOpen('p4')), ciFeed: ciKeep(() => { ACT.ciOpen('p4'); setTab('feed'); $('#feed .fi').scrollIntoView({ block: 'center' }); }), ciLit: ciKeep(() => { ACT.ciOpen('p4'); setTab('tree'); go('A'); A.setMode('all', null, false, 'p4'); }), ciShut: ciKeep(() => { ACT.ciOpen('p4'); ACT.ciShut('p4'); }), hallNone: deep9(() => ACT.hall1(''), false), hallSet: ciKeep(() => ACT.ciSet()), hallDeep: deep9(() => { const n = TS.ci; undo = () => { TS.ci = n; redrawAll(); }; ACT.hall1(''); }), hallDeep8: deep9(() => { const n = TS.ci; undo = () => { TS.ci = n; redrawAll(); }; TS.ci = '8'; redrawAll(); ACT.hall1(''); }),
});
