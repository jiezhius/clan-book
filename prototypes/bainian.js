// 拜年称呼表：过年走亲戚，去谁家、见到谁、该怎么叫。也能换成孩子的叫法（孩子没成年，不认领，由家长在这里看）。
// 把自己在的几本谱合在一起：自己家、妈妈那边、爱人那边。称呼都是按关系算的，各地叫法不一样，点一下就能改。

const CL = { from: 'me', v: '' }, SAY = {}; // v：'' 我叫，或者哪个孩子叫（编号）；SAY：自己改过的叫法
const say1 = (v, id) => SAY[`${v}|${BOOK.k}|${id}`];
// 当面怎么叫：岳父当面叫爸爸
const MEET = { 岳父: '爸爸', 岳母: '妈妈', 公公: '爸爸', 婆婆: '妈妈', 小舅子的妻子: '弟妹', 大舅子的妻子: '嫂子' };
// 我怎么叫 → 孩子怎么叫。KID_M：这一边是孩子爸爸的家人；KID_F：是孩子妈妈的家人
const table = t => Object.fromEntries(t.split(' ').flatMap(x => { const [a, b] = x.split(':'); return a.split('/').map(k => [k, b]); }));
const KID_M = table('太爷爷:高祖父 太奶奶:高祖母 爷爷:太爷爷 奶奶:太奶奶 姑奶奶:姑太奶奶 姑爷爷:姑太爷爷 爸爸/公公:爷爷 妈妈/婆婆:奶奶 大伯:大爷爷 大伯母:大奶奶 伯伯:伯爷爷 伯母:伯奶奶 叔叔:叔爷爷 婶婶:叔奶奶 姑姑:姑奶奶 姑父:姑爷爷 堂伯:堂伯爷爷 堂伯母:堂伯奶奶 堂叔:堂叔爷爷 堂婶:堂叔奶奶 堂姑:堂姑奶奶 堂姑父:堂姑爷爷 '
  + '哥哥:伯伯 嫂子:伯母 弟弟:叔叔 弟媳:婶婶 姐姐/妹妹:姑姑 姐夫/妹夫:姑父 堂哥:堂伯 堂嫂:堂伯母 堂弟:堂叔 堂弟媳:堂婶 堂姐/堂妹:堂姑 堂姐夫/堂妹夫:堂姑父 外公:太外公 外婆:太外婆 舅舅:舅爷爷 舅妈:舅奶奶 姨妈:姨奶奶 姨父:姨爷爷 表哥:表伯 表嫂:表伯母 表弟:表叔 表弟媳:表婶 表姐/表妹:表姑 表姐夫/表妹夫:表姑父 侄子/侄女/堂侄/堂侄女:堂 外甥/外甥女/表侄/表侄女/堂外甥/堂外甥女/表外甥/表外甥女:表');
const KID_F = table('爸爸/岳父:外公 妈妈/岳母:外婆 爷爷:太外公 奶奶:太外婆 姑奶奶:姑太外婆 姑爷爷:姑太外公 大伯:大外公 大伯母:大外婆 伯伯:伯外公 伯母:伯外婆 叔叔:叔外公 婶婶:叔外婆 姑姑:姑外婆 姑父:姑外公 堂伯:堂伯外公 堂叔:堂叔外公 堂伯母:堂伯外婆 堂婶:堂叔外婆 堂姑:堂姑外婆 堂姑父:堂姑外公 '
  + '哥哥/弟弟/大舅子/小舅子:舅舅 嫂子/弟媳/弟妹/大舅子的妻子/小舅子的妻子:舅妈 姐姐/妹妹/大姨子/小姨子:姨妈 姐夫/妹夫:姨父 堂哥/堂弟:堂舅 堂嫂/堂弟媳:堂舅妈 堂姐/堂妹:堂姨 堂姐夫/堂妹夫:堂姨父 舅舅:舅外公 舅妈:舅外婆 姨妈:姨外婆 姨父:姨外公 表哥/表弟:表舅 表嫂/表弟媳:表舅妈 表姐/表妹:表姨 表姐夫/表妹夫:表姨父 侄子/侄女/外甥/外甥女/堂侄/堂侄女/表侄/表侄女:表');
function kidSay(p, c, dad, kid) { // c：我怎么叫。同辈的按岁数分哥哥弟弟；前面带排行的（二奶奶）先去掉再查；查不到就空着，让他自己填
  const n = /^[二三四五六七八九]/.test(c) ? c[0] : '', t = (dad ? KID_M : KID_F)[n ? c.slice(1) : c]; if (!t) return '';
  if (t.length > 1) return n + t;
  return t + (p.b && kid.b ? (p.b < kid.b ? ['哥', '姐'] : ['弟', '妹']) : ['兄弟', '姐妹'])[p.g === 'm' ? 0 : 1];
}
// 按家分组。每本谱：自己家（长辈往下）、女长辈的娘家。只算到同一个太爷爷，再远的不列；过世的、自己小家的不列
function callData(v) {
  const now = BOOK, secs = [], seen = new Set(), kids = [], bs = myBooks().filter(b => !b.gift && !b.ro);
  const rank = b => { bind(b); return isBlood(byId[ME]) ? 0 : 1; }; bs.sort((a, b) => rank(a) - rank(b));
  for (const b of bs) { bind(b); const h = bloodOf(byId[ME]) || byId[ME]; [...fullKids(h), ...relKids(h)].forEach(k => { if (!k.d && !k.blank && !kids.some(x => x.id === k.id)) kids.push(k); }); }
  const kid = v && kids.find(k => k.id === v);
  for (const b of bs) {
    bind(b); const me = byId[ME], base = bloodOf(me) || me, mine = base === me, dad = (mine ? me.g : base.g) !== 'f', up = [base], home = new Set();
    for (let x = byId[base.father]; x && up.length < 4; x = byId[x.father]) up.push(x);
    const mark = x => { if (!x || home.has(x)) return; home.add(x); mark(partnerOf(x)); kidsAll(x).forEach(mark); }; mark(base);
    const rel0 = p => p.call.startsWith(kinPre()) && kinPre() ? p.call.slice(kinPre().length) : p.call; // 去掉「妻子的」
    const mineSay = p => say1('', p.id) || MEET[rel0(p)] || rel0(p), sayOf = p => v ? say1(v, p.id) || kidSay(p, rel0(p), dad, kid) : mineSay(p);
    const live = p => p && !p.d && !p.blank && !home.has(p) && !seen.has(p.id), title1 = p => v ? sayOf(p) : say1('', p.id) || rel0(p);
    const fam = x => x ? [x, partnerOf(x), ...(x.rel ? rkOf(x) : kidsAll(x)).flatMap(fam)] : [];
    const sec = (name, side) => ({ name, side, groups: [] }), push = (s, t, ps) => { ps = ps.filter(live); if (!ps.length) return; ps.forEach(p => seen.add(p.id));
      s.groups.push({ t: t(ps) + '家', rows: ps.map(p => ({ k: b.k, id: p.id, name: p.name, say: sayOf(p), note: v ? `你叫${mineSay(p)}` : rel0(p) === sayOf(p) && !p.call.includes('的') ? '' : p.call })) }); };
    const pair = x => [x, partnerOf(x)], both = (a, b2) => ps => { const c = ps.filter(p => p === a || p === b2).map(title1).join(''); return { 爸爸妈妈: '爸妈' }[c] || c; }, headed = x => ps => title1(ps.find(p => p === x || p === partnerOf(x)) || x); // 二爷爷过世了，就叫二奶奶家
    const own1 = sec(clan(b).replace('氏', '') + '家', mine ? '' : v ? (dad ? '爸爸这边' : '妈妈这边') : base.g === 'f' ? '妻子这边' : '丈夫这边'); if (b.sur === '') own1.name = '我家';
    const sibs = up[1] ? fullKids(up[1]).filter(x => x !== base) : [], alone = x => !partnerOf(x) && !kidsAll(x).length;
    const skip = !v && mine; // 自己的爸妈、兄弟姐妹，谁都会叫，不列
    for (let u = up.length - 1; u > (skip ? 1 : 0); u--) { const [x, w] = pair(up[u]); push(own1, both(x, w), u === 1 ? [x, w, ...sibs.filter(alone)] : [x, w]); }
    for (let u = 2; u < up.length; u++) fullKids(up[u]).filter(x => x !== up[u - 1]).forEach(x => push(own1, headed(x), fam(x)));
    if (!skip) sibs.filter(x => !alone(x) || !live(x) || !seen.has(x.id)).forEach(x => push(own1, headed(x), fam(x)));
    secs.push(own1);
    up.forEach((x, u) => { const w = partnerOf(x), g = w && byId[w.rp]; if (!g) return; // 她（他）的娘家，录成亲戚的那些
      const s = sec(surOf(g.blank ? w.name : g.name) + '家', v ? ['妈妈这边', '奶奶这边', '太奶奶这边', ''][u] : ['妻子这边', '妈妈这边', '奶奶这边', ''][u]); push(s, both(...pair(g)), pair(g)); rkOf(g).filter(k => k !== w).forEach(k => push(s, headed(k), fam(k))); secs.push(s); });
  }
  bind(now); return { kids, kid, secs: secs.filter(s => s.groups.length) };
}
const short1 = p => p.name.slice(surOf(p.name).length) || p.name;
const nextYear = () => { const t = new Date(), y = t.getFullYear() + (t.getMonth() > 2 ? 1 : 0); return `${'甲乙丙丁戊己庚辛壬癸'[(y - 4) % 10]}${'子丑寅卯辰巳午未申酉戌亥'[(y - 4) % 12]}${'鼠牛虎兔龙蛇马羊猴鸡狗猪'[(y - 4) % 12]}年`; };
ACT.calls = v => { CL.from = tab === 'call' ? CL.from : tab; CL.v = v || ''; setTab('call'); };
ACT.callV = v => { CL.v = v; drawCalls(); $('#pgCall .scroll').scrollTop = 0; };
function drawCalls() {
  const D = callData(CL.v), y = $('#pgCall .scroll')?.scrollTop || 0; if (CL.v && !D.kid) { CL.v = ''; return drawCalls(); }
  $('#pgCall').innerHTML = `<div class="cl-h">${D.kids.length ? `<div class="seg">${[['', '我叫'], ...D.kids.map(k => [k.id, given(k) + '叫'])].map(([k, t]) => `<i data-act="callV:${k}" class="${k === CL.v ? 'on' : ''}">${esc(t)}</i>`).join('')}</div>` : ''}<span>各地叫法不一样，点一下就能改</span></div>
    <div class="scroll">${D.secs.map(s => `<div class="cl-s">${esc(s.name)}${s.side ? `<small>${s.side}</small>` : ''}</div>` + s.groups.map(g => `<div class="card cl"><div class="ch">${esc(g.t)}</div>${g.rows.map(r => `<div class="clr" data-act="callEdit:${r.k}:${r.id}"><b class="${r.say ? '' : 'no'}">${esc(r.say) || '点这里填'}</b><span>${esc(r.name)}</span><em>${esc(r.note)}</em></div>`).join('')}</div>`).join('')).join('') || '<div class="card"><div class="note" style="margin:10px 0">加上叔叔、姑姑、舅舅这些亲戚，这里就会列出见面该怎么叫。</div></div>'}</div>
    ${D.secs.length ? `<div class="bfoot">${btns(['存成图，发给家里人', 'callPic', 1])}</div>` : ''}`;
  $('#pgCall .scroll').scrollTop = y;
}
ACT.callEdit = a => { const [k, id] = a.split(':'), D = callData(CL.v), r = D.secs.flatMap(s => s.groups).flatMap(g => g.rows).find(x => x.k === k && x.id === id);
  show(title(`该怎么叫${esc(r.name)}？`, CL.v ? esc(r.note) : r.note ? `${ta(BOOKS[k].byId[id])}是${esc(r.note)}` : '') + field(CL.v ? `${esc(given(D.kid))}叫` : '我叫', input('clT', r.say, '例如 大爷', 'maxlength="6"')) + '<div class="note mid">只改你自己看到的，别人不变。清空就用自动算的。</div>' + btns(['取消', 'close'], ['保存', `callSave:${a}`, 1])); };
ACT.callSave = a => { const [k, id] = a.split(':'), t = val('clT'), key = `${CL.v}|${k}|${id}`; if (t) SAY[key] = t; else delete SAY[key];
  if (!CL.v) { BOOKS[k].byId[id].say = t; if (BOOK.k === k) { C.render(); treeSync(); updateNav(); } } closeSheet(); drawCalls(); toast(t ? '改好了' : '改回自动算的'); }; // 我自己的叫法：树上、详情里跟着变

// ---------- 存成图 ----------
// 图下面带小程序码：每个人的叫法不一样，家里人扫了看自己的
const wxCode = () => { let d = ''; for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, r1 = 25 + (i * 7 % 5) * 2, r2 = r1 + 4 + (i * 11 % 4) * 3; if (i % 15 > 1) d += `M${(50 + r1 * Math.cos(a)).toFixed(1)} ${(50 + r1 * Math.sin(a)).toFixed(1)}L${(50 + Math.min(r2, 46) * Math.cos(a)).toFixed(1)} ${(50 + Math.min(r2, 46) * Math.sin(a)).toFixed(1)}`; }
  return `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="#fff"/><path d="${d}" stroke="#2b2520" stroke-width="2.6" stroke-linecap="round"/><rect x="33" y="33" width="34" height="34" rx="5" fill="#a33a2c"/><text x="50" y="58.5" text-anchor="middle" font-size="24" font-weight="700" fill="#f6efe2">谱</text></svg>`; };
function poster(D) { // 每一姓分两栏排，哪边短放哪边
  const cols = gs => { const c = [[], []], h = [0, 0]; gs.forEach(g => { const i = h[1] < h[0] ? 1 : 0; c[i].push(g); h[i] += 1.6 + g.rows.length; }); return c; };
  const me = D.kid || byId[ME];
  return `<div class="poster"><i class="tm">谱</i><h4>拜年称呼表</h4><p>${esc(me.blank ? '我' : me.name)} · ${nextYear()}</p>
    ${D.secs.map(s => `<h5>${esc(s.name)}${s.side ? `<small>${s.side}</small>` : ''}</h5><div class="p2">${cols(s.groups).map(c => `<div>${c.map(g => `<dl><dt>${esc(g.t)}</dt>${g.rows.map(r => `<dd><b>${esc(r.say) || '　'}</b><span>${esc(r.name)}</span></dd>`).join('')}</dl>`).join('')}</div>`).join('')}</div>`).join('')}
    <div class="pq">${wxCode()}<div><b>每个人的叫法不一样</b><span>扫一扫，看你该怎么叫</span></div></div></div>`;
}
ACT.callPic = () => { const D = callData(CL.v); show(title('存成图', D.kid ? `${esc(given(D.kid))}的叫法` : '我的叫法') + poster(D) + btns(['返回', 'close'], ['发给家里人', 'callSend', 1])); };
ACT.callSend = () => { closeSheet(); toast('demo：打开微信的发图菜单，能转发，也能存到手机'); };

Object.assign(SCENE, {
  callsRow: () => setTab('me'), calls: inMe(() => ACT.calls()), callsKid: inMe(() => ACT.calls('p14')), callEdit: inMe(() => { ACT.calls(); ACT.callEdit('zhang:p5'); }), callPic: inMe(() => { ACT.calls(); ACT.callPic(); }), callPicKid: inMe(() => { ACT.calls('p14'); ACT.callPic(); }),
});
