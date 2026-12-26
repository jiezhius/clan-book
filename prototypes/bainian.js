// 拜年称呼表：左边姓名，右边两列：我和妻子叫什么、孩子叫什么。写的都是当面叫的话，不写「堂叔」「表侄」这种关系。
// 把自己在的几本谱合在一起：自己家、妈妈那边、爱人那边。称呼都是按关系算的，各地叫法不一样，点一下就能改。

const SAY = {}; // SAY：自己改过的叫法，键是「哪个孩子（我和妻子是空）|哪本谱|谁」
const NM = '叫名字', table = t => Object.fromEntries(t.split(' ').flatMap(x => { const [a, b] = x.split(':'); return a.split('/').map(k => [k, b]); }));
// 当面怎么叫：去掉「堂」「表」；爱人的家里人，跟着爱人叫，所以我和妻子是一样的
const MEET = table('岳父/公公:爸爸 岳母/婆婆:妈妈 哥/大舅子/大伯子:哥哥 弟/小舅子/小叔子:弟弟 姐/大姨子/大姑子:姐姐 妹/小姨子/小姑子:妹妹 嫂/大舅子的妻子/大伯子的妻子:嫂子 弟媳/小舅子的妻子/小叔子的妻子:弟妹 大姨子的丈夫/大姑子的丈夫:姐夫 小姨子的丈夫/小姑子的丈夫:妹夫 伯:伯伯 叔:叔叔 婶:婶婶 姑:姑姑');
const meet = c => { const t = c.replace(/^[堂表]/, ''), m = MEET[t] || t; return /侄|甥|孙|兄弟|姐妹/.test(m) ? NM : /的|叔伯|本家/.test(m) ? '' : m; }; // 晚辈叫名字；「表哥的儿子」是关系，不是叫法，空着让他填
// 我当面怎么叫 → 孩子怎么叫。KID_M：这一边是孩子爸爸的家人；KID_F：是孩子妈妈的家人
const KID_M = table('爸爸:爷爷 妈妈:奶奶 太爷爷:高祖父 太奶奶:高祖母 大伯:大爷爷 大伯母:大奶奶 伯伯:伯爷爷 伯母:伯奶奶 叔叔:叔爷爷 婶婶:叔奶奶 姑姑:姑奶奶 姑父:姑爷爷 哥哥:伯伯 嫂子:伯母 弟弟:叔叔 弟妹:婶婶 姐姐/妹妹:姑姑 姐夫/妹夫:姑父 外公:太外公 外婆:太外婆 舅舅:舅爷爷 舅妈:舅奶奶 姨妈:姨奶奶 姨父:姨爷爷');
const KID_F = table('爸爸:外公 妈妈:外婆 大伯:大外公 大伯母:大外婆 伯伯:伯外公 伯母:伯外婆 叔叔:叔外公 婶婶:叔外婆 姑姑:姑外婆 姑父:姑外公 哥哥/弟弟:舅舅 嫂子/弟妹:舅妈 姐姐/妹妹:姨妈 姐夫/妹夫:姨父 舅舅:舅外公 舅妈:舅外婆 姨妈:姨外婆 姨父:姨外公');
function kidSay(p, c, dad, kid) { // c：他是我的什么人
  if (/侄媳|甥媳|女婿$/.test(c)) { const w = partnerOf(p), t = kidSay(w, w.call.replace(/^(妻子|丈夫)的/, ''), dad, kid); return t === NM ? NM : meet(KIN_SP[t] || ''); } // 侄子的妻子：孩子叫嫂子还是弟妹，看侄子比孩子大还是小
  if (/侄|甥/.test(c)) return /孙/.test(c) || !p.b || !kid.b ? NM : p.b < kid.b ? (p.g === 'm' ? '哥哥' : '姐姐') : p.g === 'm' ? '弟弟' : '妹妹'; // 跟孩子同辈：看谁大
  const m = meet(c), n = /^[二三四五六七八九]/.test(m) ? m[0] : '', k = n ? m.slice(1) : m;
  if (/^[伯叔姑]?(爷爷|奶奶)$/.test(k)) return `太${dad ? k.slice(-2) : k.endsWith('爷爷') ? '外公' : '外婆'}`; // 太爷爷那一辈，不分大伯二伯
  return m === NM ? NM : n + ((dad ? KID_M : KID_F)[MEET[k] || k] || '').replace(n ? /^[伯叔](?=爷爷|奶奶)/ : /^$/, '') || '';
}
// 每一姓一段，同一家人挨着。只算到同一个太爷爷，再远的不列；过世的、自己小家的不列
function callData() {
  const now = BOOK, secs = [], seen = new Set(), kids = [], bs = myBooks().filter(b => !b.gift && !b.ro); let mate = null;
  const rank = b => { bind(b); return isBlood(byId[ME]) ? 0 : 1; }; bs.sort((a, b) => rank(a) - rank(b));
  for (const b of bs) { bind(b); const h = bloodOf(byId[ME]) || byId[ME], w = partnerOf(byId[ME]); if (w && !w.d && !w.blank) mate = w; [...fullKids(h), ...relKids(h)].forEach(k => { if (!k.d && !k.blank && !kids.some(x => x.id === k.id)) kids.push(k); }); }
  const cols = [{ id: '', t: mate ? `我和${mate.g === 'm' ? '丈夫' : '妻子'}` : '我' }, ...kids.map(k => ({ id: k.id, kid: k, t: kids.filter(x => x.g === k.g).length > 1 ? given(k) : k.g === 'm' ? '儿子' : '女儿' }))]; // 几个孩子叫法不一样时才分开写；有两个儿子，就写名字
  for (const b of bs) {
    bind(b); const me = byId[ME], base = bloodOf(me) || me, mine = base === me, her = mine ? '' : base.g === 'f' ? '妻子' : '丈夫', dad = (mine ? me.g : base.g) !== 'f', up = [base], home = new Set();
    for (let x = byId[base.father]; x && up.length < 4; x = byId[x.father]) up.push(x);
    const mark = x => { if (!x || home.has(x)) return; home.add(x); mark(partnerOf(x)); kidsAll(x).forEach(mark); }; mark(base);
    const rel0 = p => p.call.startsWith(kinPre()) && kinPre() ? p.call.slice(kinPre().length) : p.call; // 去掉「妻子的」
    const auto = (p, c) => { const n = nthOf(p), r = n ? plainCall(p) : rel0(p), w = c.kid ? kidSay(p, r, dad, c.kid) : meet(r); return w === NM ? w : withNth(n, w); }; // 有两个哥哥：大哥、二哥，孩子叫大伯、二伯
    const live = p => p && !p.d && !p.blank && !home.has(p) && !seen.has(p.id), fam = x => x ? [x, partnerOf(x), ...(x.rel ? rkOf(x) : kidsAll(x)).flatMap(fam)] : [];
    const push = (s, ps) => ps.filter(live).forEach(p => { seen.add(p.id); s.rows.push({ k: b.k, id: p.id, name: p.name, rel: nthCall(p), says: cols.map(c => { const a = auto(p, c); return { c, a, t: SAY[`${c.id}|${b.k}|${p.id}`] || a }; }) }); }); // a：自动算的，t：现在写着的
    const own1 = { name: b.sur === '' ? '我家' : clan(b).replace('氏', '') + '家', side: { 妻子: '妻子的娘家', 丈夫: '丈夫家' }[her] || '', rows: [] }, sibs = up[1] ? fullKids(up[1]).filter(x => x !== base) : [], alone = x => !partnerOf(x) && !kidsAll(x).length;
    const skip = mine && !mate && !kids.length; // 只有我一个人看：自己的爸妈、兄弟姐妹，谁都会叫，不列
    for (let u = up.length - 1; u > (skip ? 1 : 0); u--) push(own1, [up[u], partnerOf(up[u]), ...(u === 1 ? sibs.filter(alone) : [])]);
    for (let u = 2; u < up.length; u++) fullKids(up[u]).filter(x => x !== up[u - 1]).forEach(x => push(own1, fam(x)));
    if (!skip) sibs.forEach(x => push(own1, fam(x)));
    secs.push(own1);
    up.forEach((x, u) => { const w = partnerOf(x), g = w && byId[w.rp]; if (!g) return; // 她（他）的娘家，录成亲戚的那些
      const s = { name: surOf(g.blank ? w.name : g.name) + '家', side: u ? `${her}${['', '妈妈', '奶奶', '太奶奶'][u]}的娘家` : w.g === 'm' ? '丈夫家' : '妻子的娘家', rows: [] }; push(s, [g, partnerOf(g)]); rkOf(g).filter(k => k !== w).forEach(k => push(s, fam(k))); secs.push(s); });
  }
  bind(now); return { cols, secs: secs.filter(s => s.rows.length) };
}
const nextYear = () => { const t = new Date(), y = t.getFullYear() + (t.getMonth() > 2 ? 1 : 0); return `${'甲乙丙丁戊己庚辛壬癸'[(y - 4) % 10]}${'子丑寅卯辰巳午未申酉戌亥'[(y - 4) % 12]}${'鼠牛虎兔龙蛇马羊猴鸡狗猪'[(y - 4) % 12]}年`; };
ACT.calls = () => openSub('call');
// 一行里有几种叫法：我和妻子一种，孩子一种；同辈的，儿子叫妹妹、女儿叫姐姐，就分开写
const callParts = r => { const [us, ...ks] = r.says, G = []; ks.forEach(x => { const g = G.find(y => y.t === x.t); g ? g.xs.push(x) : G.push({ t: x.t, xs: [x] }); });
  return [{ who: us.c.t, t: us.t, xs: [us] }, ...G.map(g => ({ ...g, who: G.length > 1 ? g.xs.map(x => x.c.t).join('、') : '孩子' }))]; };
// 表头和表身：页面上和图片里是同一张表
const callHead = D => `<div class="clr clh"><b>姓名</b><span>${D.cols[0].t}叫</span>${D.cols[1] ? '<span>孩子叫</span>' : ''}</div>`;
const callRows = (D, edit) => { const cell = t => t === NM ? `<em>${t}</em>` : esc(t) || (edit ? '<em class="no">点这里填</em>' : '　');
  return D.secs.map(s => `<div class="cls">${esc(s.name)}${s.side ? `<small>${s.side}</small>` : ''}</div>` + s.rows.map(r => { const [us, ...ks] = callParts(r);
    return `<div class="clr"${edit ? ` data-act="callEdit:${r.k}:${r.id}"` : ''}><b>${esc(r.name)}</b><span>${cell(us.t)}</span>${ks.length > 1 ? `<span class="kd2">${ks.map(g => `<i>${esc(g.who)}${g.t === NM ? '' : '叫'}<u>${cell(g.t)}</u></i>`).join('')}</span>` : ks.length ? `<span>${cell(ks[0].t)}</span>` : ''}</div>`; }).join('')).join(''); };
function drawCalls() {
  const D = callData(), y = $('#pgCall .scroll')?.scrollTop || 0;
  $('#pgCall').innerHTML = D.secs.length ? `<div class="cl-h">各地叫法不一样，点一下就能改</div><div class="clt${D.cols[1] ? '' : ' one'}">${callHead(D)}<div class="scroll">${callRows(D, 1)}</div></div><div class="bfoot">${btns(['存成图片，发给家人', 'callPic', 1])}</div>`
    : '<div class="scroll"><div class="card"><div class="note" style="margin:10px 0">加上叔叔、姑姑、舅舅这些亲戚，这里就会列出见面该怎么叫。</div></div></div>';
  $('#pgCall .scroll').scrollTop = y;
}
const callAt = a => { const [k, id] = a.split(':'), r = callData().secs.flatMap(s => s.rows).find(x => x.k === k && x.id === id); return { k, id, r, ps: callParts(r) }; };
ACT.callEdit = a => { const { k, id, r, ps } = callAt(a), p = BOOKS[k].byId[id];
  show(title(`该怎么叫${esc(r.name)}？`, `${ta(p)}是你${esc(r.rel)}`) + ps.map((g, i) => field(`${esc(g.who)}叫`, input('clT' + i, g.t, '例如 大爷', 'maxlength="6"'))).join('') + '<div class="note mid">只改你自己看到的，别人不变。清空就用自动算的。</div>' + btns(['取消', 'close'], ['保存', `callSave:${a}`, 1])); };
ACT.callSave = a => { const { k, id, ps } = callAt(a); ps.forEach((g, i) => { const t = val('clT' + i); g.xs.forEach(x => { const key = `${x.c.id}|${k}|${id}`, own = t && t !== x.a ? t : ''; if (own) SAY[key] = own; else delete SAY[key]; if (!x.c.kid) BOOKS[k].byId[id].say = own; }); });
  if (BOOK.k === k) { C.render(); treeSync(); updateNav(); } closeSheet(); drawCalls(); toast('改好了'); }; // 我自己的叫法：树上、详情里跟着变

// ---------- 存成图片 ----------
// 图下面带小程序码：每家的叫法不一样，亲戚扫了看自己家的
const wxCode = () => { let d = ''; for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, r1 = 25 + (i * 7 % 5) * 2, r2 = r1 + 4 + (i * 11 % 4) * 3; if (i % 15 > 1) d += `M${(50 + r1 * Math.cos(a)).toFixed(1)} ${(50 + r1 * Math.sin(a)).toFixed(1)}L${(50 + Math.min(r2, 46) * Math.cos(a)).toFixed(1)} ${(50 + Math.min(r2, 46) * Math.sin(a)).toFixed(1)}`; }
  return `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="#fff"/><path d="${d}" stroke="#2b2520" stroke-width="2.6" stroke-linecap="round"/>${logo('s', 'x="32" y="32" width="36" height="36"')}</svg>`; };
const callTable = D => `<p class="psub">拜年称呼表 · ${esc(byId[ME].blank ? '我' : byId[ME].name)}${D.cols.length > 1 || D.cols[0].t !== '我' ? '一家' : ''} · ${nextYear()}</p><div class="clt${D.cols[1] ? '' : ' one'}">${callHead(D)}${callRows(D)}</div>`; // 图和要说的话在 share.js

Object.assign(SCENE, {
  callsRow: () => setTab('me'), calls: inMe(() => ACT.calls()), callEdit: inMe(() => { ACT.calls(); ACT.callEdit('zhang:p5'); }), callTwo: inMe(() => { ACT.calls(); $('#pgCall .scroll').scrollTop = $('#pgCall [data-act="callEdit:zhang:r3"]').offsetTop - 260; }),
});
