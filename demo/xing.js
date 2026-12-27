// 姓氏的来历：这个姓从谁开始、怎么搬的、堂号怎么来的。内容是固定的，所有同姓的人看到的一样；最后接上自己家的迁徙。
// 五个姓都按《新唐书·宰相世系表》的原文改写成白话（卷七十上、七十一上、七十二中、七十二下、七十三上），古今地名对照另注。上古的事多是传说，页面上写明。
// 不画地图：公开展示的中国地图要有审图号，用一条竖线把地方串起来就够了。
const XING = {
  张: { one: '祖上造弓箭，姓了张', hall: ['清河堂', '张岱从河内搬到清河，这一支后来很有名望，许多张家就用「清河堂」。'], line: [
    { t: '上古', p: '黄帝的孙子挥，做管弓箭的官，最早造出弓箭，子孙就姓了张。' }, { t: '战国', w: '韩国，今河南', p: '张开地、张平父子，前后辅佐了五代韩王。' }, { t: '汉朝', p: '张平的儿子张良帮刘邦得了天下，封为留侯。' },
    { t: '三国', w: '清河，今河北清河一带', p: '张良的后人张岱，从河内搬到清河。' }, { t: '晋以后', w: '曲江，今广东韶关', p: '晋朝大臣张华的后人跟着朝廷南迁，后来在曲江落户。' }] },
  许: { one: '祖上封在许国，拿国名做了姓', hall: ['高阳堂', '许家从容城搬到高阳，在那里住了很久，所以多用「高阳堂」。'], line: [
    { t: '上古', p: '炎帝的后代伯夷，本来姓姜。' }, { t: '西周', w: '许国，今河南许昌一带', p: '周武王把伯夷的后人文叔封在这里，建了许国。' }, { t: '后来', w: '容城', p: '许国被楚国所灭，搬到容城，子孙散开，用国名做了姓。' },
    { t: '秦朝', w: '高阳，今河北保定一带', p: '从容城搬到高阳。秦末的许猗在这里隐居，不肯做官。' }, { t: '汉朝', w: '平舆，今河南平舆', p: '许德做汝南太守，就在平舆落了户。' }] },
  王: { one: '祖上是周朝的王族，人称「王家」', hall: ['太原堂', '东汉的王霸住在太原晋阳，后代很兴旺；另一支在琅邪，用「琅邪堂」。'], line: [
    { t: '东周', p: '周灵王的太子晋直言劝谏，被贬成平民。儿子宗敬做了司徒，人们叫他们「王家」，就姓了王。' }, { t: '秦朝', p: '王翦、王贲、王离，祖孙三代都是秦国大将。' }, { t: '秦末', w: '琅邪，今山东临沂一带', p: '王元躲避战乱，搬到琅邪，后来住在临沂。' }, { t: '东汉', w: '太原', p: '另一支的王霸住在太原晋阳，朝廷几次请他做官都不去。' }] },
  李: { one: '祖上管刑狱，本来姓「理」', hall: ['陇西堂', '李崇这一支住在陇西，后代很有名望，所以多用「陇西堂」。'], line: [
    { t: '上古', p: '皋陶给尧做「大理」，就是管刑狱的官，后人拿官名做姓，姓理。' }, { t: '商末', p: '理征得罪纣王被杀，妻子带着儿子利贞逃难，靠吃树上的「木子」活下来，改姓李。' }, { t: '东周', w: '苦县，今河南鹿邑', p: '后人住在苦县，出了老子李耳。' }, { t: '秦朝', w: '陇西，今甘肃临洮一带', p: '李崇这一支住在陇西；弟弟李玑那一支住在赵郡，今河北赵县一带。' }] },
  刘: { one: '祖上替夏王养龙，名叫刘累', hall: ['彭城堂', '楚元王刘交封在彭城，今江苏徐州，后人多用「彭城堂」。'], line: [
    { t: '夏朝', p: '尧的后代刘累，传说手上生来就有字，替夏王养龙。' }, { t: '春秋', w: '秦国，今陕西', p: '后人士会从秦国回到晋国，留在秦国的儿子就姓了刘。' }, { t: '战国', w: '大梁，今河南开封', p: '到了魏国做大夫。秦灭魏，搬到大梁。' }, { t: '汉朝', w: '沛县，今江苏沛县', p: '又搬到沛县。刘邦就出在这一支，建了汉朝。' }] },
};
const XG = { s: '' };
const xingLine = s => `<ul class="xl">${XING[s].line.map(x => `<li><em>${x.t}</em><div>${x.w ? `<b>${x.w}</b>` : ''}<p>${x.p}</p></div></li>`).join('')}</ul>`;
const xingText = s => { const x = XING[s]; return `${s}姓，${x.one}。\n${x.line.map(l => `${l.t}${l.w ? `，${l.w}` : ''}：${l.p}`).join('\n')}\n堂号「${x.hall[0]}」：${x.hall[1]}\n（根据《新唐书·宰相世系表》，上古的事多是传说）`; };
// 家里有哪些姓：这本谱的姓、我的、妈妈的、爱人的、外婆的、奶奶的，写好了的才列
function xingOf() {
  const me = byId[ME], sp = partnerOf(me), mom = byId[me.mother], gm = mom && byId[mom.rp] && partnerOf(byId[mom.rp]), dad = byId[me.father], nai = dad && byId[dad.mother], a = [];
  const add = (p, t) => { const s = p && !p.blank && surOf(p.name); if (s && XING[s] && !a.some(x => x.s === s)) a.push({ s, t }); };
  if (XING[BOOK.sur]) a.push({ s: BOOK.sur, t: isBlood(me) ? '我' : sp.g === 'f' ? '妻子' : '丈夫' }); add(me, '我'); add(mom, '妈妈'); add(sp, sp && sp.g === 'f' ? '妻子' : '丈夫'); add(gm, '外婆'); add(nai, '奶奶');
  if (XG.s && !a.some(x => x.s === XG.s)) a.push({ s: XG.s, t: '别的姓' }); return a;
}
ACT.xing = s => { XG.s = s || (XING[BOOK.sur] ? BOOK.sur : ''); if (!XG.s) return ACT.xingAll(); if (tab === 'xing') { closeSheet(); setTab('xing'); } else openSub('xing'); };
ACT.xingAll = () => show(title('查一个姓') + `<div class="xgs">${Object.keys(XING).map(s => `<i data-act="xing:${s}">${s}</i>`).join('')}</div><div class="note mid">demo 先写了 5 个姓，正式版先备好人数最多的 100 个</div>` + btns(['取消', 'close']));
const drawXing = () => { const s = XG.s, x = XING[s], my = s === BOOK.sur, mv = my ? BOOK.moves || [] : [];
  $('#pgXing').innerHTML = `<div class="scroll"><div class="xt">${xingOf().map(o => `<span class="${o.s === s ? 'on' : ''}" data-act="xing:${o.s}"><b>${o.s}</b>${o.t}</span>`).join('')}<span data-act="xingAll"><b>…</b>别的姓</span></div>
    <div class="card xc"><div class="xh"><i class="xs">${s}</i><h3>${x.one}</h3></div>${xingLine(s)}
    ${my ? `<ul class="xl us">${mv.map(([t, p]) => `<li><em>${t.replace(' 年', '')}</em><div><b>我家这一支</b><p>${esc(p)}</p></div></li>`).join('') || `<li data-act="moves"><em>你家</em><div><b>我家这一支</b><p>哪一年从哪里搬来的？点这里填 ›</p></div></li>`}</ul>` : ''}</div>
    <div class="card"><div class="ch">堂号：${x.hall[0]}</div><p class="xp">${x.hall[1]}${my && BOOK.hall === x.hall[0] ? '我们家也是。' : ''}</p></div>
    <div class="note mid">根据《新唐书·宰相世系表》整理，上古的事多是传说</div></div><div class="bfoot">${btns(...(my ? [['放进家谱书', 'xingBook']] : []), ['发送家人', 'card:xing:' + s, 1])}</div>`; };
ACT.xingBook = () => bk().text.yuan ? show(title('书里已经写过「姓氏来源」', '换成这一篇吗？') + btns(['不换', 'close'], ['换成这篇', 'xingPut', 1])) : ACT.xingPut();
ACT.xingPut = () => { bk().text.yuan = xingText(BOOK.sur); closeSheet(); toast('放进去了，在书的「姓氏来源」这一章'); };
{ const old = SAMPLE.yuan; SAMPLE.yuan = () => XING[BOOK.sur] ? xingText(BOOK.sur) : old(); } // 做书时写「姓氏来源」，范文直接用这一篇
Object.assign(SCENE, { xing: inMe(() => ACT.xing('')), xingMom: inMe(() => ACT.xing('王')), xingRow: () => setTab('me'), xingPic: inMe(() => { ACT.xing(''); ACT.card('xing:张'); }), xingAsk: inMe(() => { ACT.xing(''); ACT.xingBook(); }) });
