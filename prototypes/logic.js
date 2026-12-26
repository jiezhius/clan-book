// 逻辑检查：像一个乱点的用户，只走页面上真能点到的入口（树上的 ＋、详情卡的「添加家人」、编辑、删除、恢复、补名字），每走一步都查一遍「绝不能破」的规矩。
// 由 logic.html 塞进展示页里跑，和 app.js 共用顶层的名字。种子一样，走的路就一样，查出问题能重放：LOGIC.walk('zhang', 种子, 步数)
const LOGIC = (() => {
  let R = 1; const rnd = () => { R = (R + 0x6D2B79F5) | 0; let t = Math.imul(R ^ R >>> 15, 1 | R); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = a => a[Math.floor(rnd() * a.length)], odds = p => rnd() < p, all = q => [...document.querySelectorAll(q)], people = () => [...P, ...REL];
  const now = f => { const s = window.setTimeout; window.setTimeout = g => { g(); return 0; }; try { return f(); } finally { window.setTimeout = s; } }; // 等半秒再弹表单的，这里不等
  const GIVEN = '安邦成栋德恩丰光海和嘉俊凯乐铭宁平启仁盛泰文贤雅云泽芳兰梅秀英慧琴静霞玲萍珍娟婷雪'; let nameN = 0;
  const given = () => { const n = nameN++; const l = GIVEN.length; return GIVEN[n % l] + GIVEN[Math.floor(n / l) % l]; };
  const YEAR = new Date().getFullYear(), G = p => p.gen;

  // ---------- 绝不能破的规矩：返回破了哪几条 ----------
  const FIX = { 爸爸: 'm', 妈妈: 'f', 爷爷: 'm', 奶奶: 'f', 外公: 'm', 外婆: 'f', 太爷爷: 'm', 太奶奶: 'f', 妻子: 'f', 丈夫: 'm', 岳父: 'm', 岳母: 'f', 公公: 'm', 婆婆: 'f' };
  function rules() {
    const bad = [], no = (c, t) => { if (c) bad.push(t); }, n = p => `${p.name}(${p.call})`, ids = people().map(p => p.id), root = byId[BOOK.root];
    no(new Set(ids).size !== ids.length, '同一个人出现两次'); no(ids.some(i => byId[i] && ![...P, ...REL].includes(byId[i])) || Object.keys(byId).length !== ids.length, '名册和树对不上');
    no(!root || root.gen !== 1 || root.father, '最上面那位不是第一世');
    for (const p of P) {
      const dad = byId[p.father], mom = byId[p.mother], sp = byId[p.spouse];
      if (p.father) { no(!dad, `${n(p)}的父亲不见了`); if (dad) { no(dad.gen + 1 !== p.gen, `${n(p)}和父亲不差一世`); no(dad.g !== 'm', `${n(p)}的父亲不是男的`); } }
      if (p.mother) { no(!mom, `${n(p)}的母亲不见了`); if (mom && dad) no(partnerOf(dad) !== mom, `${n(p)}的父母不是一对`); }
      if (!p.father && p !== root) { const w = P.filter(x => x.spouse === p.id); no(w.length !== 1, `${n(p)}在树上没着落`); }
    }
    for (const p of people()) {
      const sp = byId[p.spouse]; if (p.spouse) { no(!sp, `${n(p)}的配偶不见了`); if (sp) { no(sp.gen !== p.gen, `${n(p)}和配偶不同辈`); no(p.g && sp.g && sp.g === p.g, `${n(p)}和配偶同性别`); no(people().filter(x => x.spouse === sp.id).length > 1 || sp.spouse && sp.spouse !== p.id, `${n(sp)}有两位配偶`); } }
      (p.rk || []).forEach(i => { const k = byId[i]; no(!k, `${n(p)}名下的孩子不见了`); if (k) { no(k.rp !== p.id, `${n(k)}和上一辈连不上`); no(k.gen !== p.gen + 1, `${n(k)}和上一辈不差一世`); } });
      if (p.rel) { const w = REL.some(x => x.spouse === p.id); no(!p.rp && !w && !(p.rk || []).length, `亲戚${n(p)}没着落`); }
      no(!p.call || /undefined|NaN|null/.test(p.call), `${p.name}没有称呼`); no(FIX[p.call] && p.g && FIX[p.call] !== p.g, `${n(p)}称呼和性别对不上`);
      no(!p.blank && (!p.name || p.name.length < 2), `有人没名字`);
      const ks = sibsOf(p), i = ks.indexOf(p), ns = nthsOf(ks); if (i > 0) { no(ns[i] <= ns[i - 1], `${n(p)}排行没往后数`); no(p.b && ks[i - 1].b && ks[i - 1].b > p.b, `${n(ks[i - 1])}比${n(p)}小，却排在前面`); }
      [byId[p.father || p.rp]].filter(Boolean).forEach(d => [d, partnerOf(d)].filter(Boolean).forEach(x => { no(x.b && p.b && x.b >= p.b, `${n(x)}${x.b} 年生，孩子${n(p)}${p.b} 年生`); no(x.d > 1 && p.b > x.d + 1, `${n(x)}${x.d} 年去世，孩子${n(p)}${p.b} 年才生`); }));
      no(p.blank && !p.me && !partnerOf(p) && kidsOfAll(p).length < 2 && (p.rel ? !p.rp : p === root) && (p.rel ? isHost(p) : true), `${n(p)}是张没用的空位`);
      no(p.b && p.d > 1 && p.d < p.b, `${n(p)}去世早于出生`);
    }
    Object.keys(FIX).forEach(c => { const a = people().filter(p => p.call === c); no(a.length > 1, `有 ${a.length} 个${c}：${a.map(p => p.name)}`); });
    const me = byId[ME]; no(!me || !me.me || people().filter(p => p.me).length !== 1, '「我」不见了');
    return bad;
  }
  // 每个人的详情卡：打得开、没有坏字、每个能点的都有下文；四类家人，要么有人、要么能加、要么说得出为什么不能加
  function card(p) {
    const bad = [], n = `${p.name}(${p.call})`; openSheet(p.id); const s = $('#sheet'), t = s.innerText;
    if (!s.classList.contains('on')) return [`${n}点不开`];
    if (/undefined|NaN|null|\[object/.test(s.innerHTML.replace(/data:image[^"]+/g, ''))) bad.push(`${n}的详情有坏字`);
    s.querySelectorAll('[data-act]').forEach(e => { if (typeof ACT[e.dataset.act.split(':')[0]] !== 'function') bad.push(`${n}：「${e.textContent.trim()}」点了没反应`); });
    if (p.blank) { if (!$('#fName,#kName')) bad.push(`${n}是空位，点开却不能补名字`); closeSheet(); return bad; }
    if (!t.includes(p.name)) bad.push(`${n}点开的不是他`); if (!/编辑/.test(t)) bad.push(`${n}没有「编辑」`);
    const rows = famRows(p), has = k => rows.find(r => r.t === k), par = has('父母') || has('娘家') || has('父母家');
    const kid = isKid(p), gap = (r, k) => { if (!r) bad.push(`${n}：${k}没有，也加不了`); };
    gap(par, '父母'); if (!has('娘家') && !has('父母家')) gap(has('兄弟姐妹'), '兄弟姐妹'); if (!kid) { gap(has(mateName(p)) || partnerOf(p), '配偶'); gap(has('子女'), '子女'); }
    const ac = acKinds(p), mate = acMate(p), show = acMine(p).length; // 账本：过世的才有白事，有配偶的才有结婚，夫妻是同一本；不该看到的人看不到
    if (!p.rel && ac.includes('gone') !== !!p.d) bad.push(`${n}的白事账本不对`); if (!p.rel && mate && !mate.rel && (!ac.includes('wed') || acKey(p, 'wed') !== acKey(mate, 'wed'))) bad.push(`${n}和配偶的结婚账本不是同一本`);
    if (!!s.querySelector('[data-act^="acct:"]') !== !!show) bad.push(`${n}的账本${show ? '没显示' : '不该显示'}`);
    if (p.id !== ME && sibsOf(byId[ME]).includes(p) && s.querySelector('[data-act^="acct:"]')) bad.push(`${n}是兄弟姐妹，不该看到账本`);
    closeSheet(); return bad;
  }
  // 树和吊线图：画得出来，看得见的人不叠在一起
  function drawn() {
    const bad = []; ['all', 'focus'].forEach(m => { A.setMode(m, m === 'all' ? null : ME, false, ME); const a = people().map(p => [p, A.at(p.id)]).filter(x => x[1]), rows = {};
      a.forEach(([p, o]) => (rows[Math.round(o.y)] ||= []).push([p, o.x])); Object.values(rows).forEach(r => { r.sort((x, y) => x[1] - y[1]); r.forEach((x, i) => { if (i && x[1] - r[i - 1][1] < 60) bad.push(`${m === 'all' ? '全族' : '直系'}：${r[i - 1][0].name}和${x[0].name}叠在一起`); }); });
      if (!A.at(ME)) bad.push('图上找不到我'); });
    C.render(); if (/undefined|NaN/.test($('#gC').innerHTML + $('#gA').innerHTML)) bad.push('图上有坏字'); return bad;
  }

  // ---------- 一步 ----------
  const S = () => $('#kName') ? KA : AD, box = () => $('#fName') || $('#kName'), open = () => $('#sheet').classList.contains('on');
  function guess() { // 猜一个大致合理的年份，也故意填错一些
    const s = S(), t = byId[s === KA ? KA.to : AD.target], b = t && t.b || 1985, d = { father: -27, mother: -26, son: 27, dau: 28, obro: -3, osis: -4, ybro: 3, ysis: 4 }[s.rel] ?? (s.rel === 'spouse' ? 1 : 0);
    return Math.min(YEAR, b + d + Math.round((rnd() - .5) * (odds(.15) ? 90 : 7)));
  }
  function fill() { // 把开着的表单随便填一填，点红色的键。返回 [做成了没有, 页面说了什么]
    const rel = all('#sheet [data-act^="addRel:"],#sheet [data-act^="kaRel:"]'); if (rel.length && !(S().rel && odds(.5))) pick(rel).click();
    const mine = all('#sheet [data-act^="addMine:"]'); if (mine.length) pick(mine).click();
    if (odds(.25)) { const d = all('#sheet [data-act="addD:1"],#sheet [data-act="kaD:1"]')[0]; if (d) d.click(); }
    const s = S(), pre = box().value; box().value = (pre || pick([...'王李刘陈杨赵黄周吴徐'])) + given().slice(pre.length > 1 ? 1 : 0); const nm = box().value;
    if (!lite() && odds(.6)) { s.b = dayOf(guess()); if (s.dead && odds(.6)) s.e = dayOf(Math.min(YEAR, s.b.y + 20 + Math.floor(rnd() * 60))); if (s === KA) KA.again(); else AD.again(); }
    const sel = $('#fPos'); if (sel && odds(.3)) { sel.value = pick([...sel.options].slice(0, 7)).value; sel.dispatchEvent(new Event('change', { bubbles: true })); }
    return submit(nm);
  }
  function submit(nm) {
    const was = people().length; $('#toast').textContent = ''; const b = all('#sheet .btn.pri').pop(); b.click();
    if ($('#sheet [data-act="twinNo"]')) $('#sheet [data-act="twinNo"]').click();
    const ok = people().length > was || people().some(p => p.name === nm), say = $('#toast').textContent; if (!ok && !say) return [false, '没反应']; return [ok, say];
  }
  // 这一家人现在的样子：每个人的资料、上面是谁、配偶是谁、排第几。两次一样，就是真的改回来了
  const snap = () => people().map(p => { const { rk, nth, wait, ...q } = p; Object.keys(q).forEach(k => { if (q[k] === undefined || q[k] === '' || q[k] === false) delete q[k]; }); return JSON.stringify(Object.keys(q).sort().map(k => [k, q[k]])) + nthNo(p) + '/' + sibsOf(p).map(x => x.id); }).sort().join('\n') + BOOK.root + BOOK.off;
  const diff = (a, b) => { const x = a.split('\n'), y = b.split('\n'), i = x.findIndex((t, k) => t !== y[k]); return i < 0 ? '' : `${x[i]} 变成 ${y[i]}`.slice(0, 260); };
  const STEP = {
    '点树上的 ＋'() { if (cur !== 'A' || tab !== 'tree') go('A'); A.setMode(pick(['all', 'focus']), ME, false, ME); const a = all('#gA .plus').filter(e => e.style.display !== 'none' && !e.closest('[style*="display: none"]')); if (!a.length) return; const [d, id] = pick(a).dataset.id.slice(1).split(':'); if (!byId[id]) return; now(() => A.tapPlus(d, id)); return box() ? fill() : open() ? (closeSheet(), [true, '看家人']) : [false, '没反应']; },
    '详情卡里添加家人'() { const p = pick(people()); if (p.blank) return; openSheet(p.id); const l = $('#sheet [data-act^="fam:"]'); if (!l) return [false, '没有「添加家人」']; l.click(); const a = all('#sheet .kr[data-act^="addTo:"],#sheet .kr[data-act^="kinAdd:"],#sheet .kr[data-act^="who:"]'); if (!a.length) return void closeSheet(); pick(a).click(); return box() ? fill() : [false, '没反应']; },
    '补名字'() { const p = pick(people().filter(x => x.blank)); if (!p) return; openSheet(p.id); return box() ? fill() : [false, '空位点不开']; },
    '编辑'() { const p = pick(people().filter(x => !x.blank)); if (!p) return; const h = (BOOK.hist || []).length, was = snap(); ACT.edit(p.id); if (odds(.3)) $('#fName').value = p.name.slice(0, 1) + given(); if (odds(.4)) { keepEd(); ED.b = dayOf((p.b || 1980) + Math.round((rnd() - .5) * (odds(.2) ? 80 : 8))); drawEdit(); } const sel = $('#fPos'); if (sel && odds(.4)) { sel.value = pick([...sel.options].slice(0, 7)).value; sel.dispatchEvent(new Event('change', { bubbles: true })); }
      const sx = all('#sheet [data-act^="edSex:"]'); if (sx.length && odds(.4)) pick(sx).click(); if (odds(.15) && !p.me) all('#sheet [data-act="edDead:1"]').forEach(e => e.click()); $('#toast').textContent = ''; all('#sheet .btn.pri').pop().click(); const sure = $('#sheet [data-act^="edSure"]'); if (sure) sure.click(); const say = $('#toast').textContent; closeSheet(); if (!say) return [false, '没反应'];
      const n = (BOOK.hist || []).length - h; if (n && odds(.5)) { for (let i = 0; i < n; i++) ACT.histBack(0); closeSheet(); const d = p.wait ? '' : diff(was, snap()); if (d) return [false, `改了${p.name}再退回去，和原来不一样：${d}`]; } return [/保存|提交/.test(say), say]; },
    '删了再恢复'() { const p = pick(people().filter(x => !x.blank && !x.me && !delWhy(x))); if (!p || !maker()) return; const was = snap(); ACT.delGo(p.id); const mid = rules(); if (mid.length) return [false, '删掉' + p.name + '以后：' + mid[0]]; if (odds(.5)) return [true, '删了']; ACT.histBack(0); closeSheet(); const d = diff(was, snap()); return d ? [false, `删了${p.name}再恢复，和原来不一样：${d}`] : [true, '恢复']; },
  };
  const ODDS = [['点树上的 ＋', .42], ['详情卡里添加家人', .33], ['补名字', .06], ['编辑', .13], ['删了再恢复', .06]];
  const clear = () => { splashOff(); closeSheet(); hisOff(); if (undo) { undo(); undo = null; } setLand(false); TS.kin = true; };
  // 从哪儿开始：新建一本（男、女），先加家人的，已经有人的两本，帮别人建的
  const START = {
    '新建一本，我是男的'() { AD.page = null; meForm(); AD.rel = 'm'; createBook({ name: '李明', b: 1985 }); }, '新建一本，我是女的'() { AD.page = null; meForm(); AD.rel = 'f'; createBook({ name: '李娟', b: 1986 }); },
    '先加父母'() { ACT.newSide('up'); fill(); }, '先加孩子'() { ACT.newSide('down'); fill(); }, '先加兄弟姐妹、配偶'() { ACT.newSide('left'); fill(); },
    '张氏那本'() { useBook('zhang'); go('A'); }, '爱人家那本'() { useBook('xu'); go('A'); }, '被邀请进来的'() { useBook('zhang'); go('A'); ACT.join('p5'); ACT.joinTake(); }, '用手机号找到的'() { ACT.findGo(); }, '帮别人建的'() { AD.page = null; meForm({ gift: true }); AD.rel = 'm'; giftMake({ name: '李伟' }); },
  };
  function walk(start, seed, steps) {
    R = seed * 7919 + 13; nameN = Math.floor(rnd() * 900); clear(); const keep = Object.fromEntries(['zhang', 'xu'].map(k => { const b = BOOKS[k]; return [k, { P: b.P.map(p => ({ ...p, rk: p.rk && [...p.rk] })), rel: b.rel.map(p => ({ ...p, rk: p.rk && [...p.rk] })), root: b.root, off: b.off, hist: [...(b.hist || [])], sur: b.sur }]; }));
    const out = { bad: [], n: 0, did: {}, say: {}, max: 0 }, log = []; let w = '开头';
    try { START[start](); for (let i = 0; i < steps; i++) {
      let x = rnd(), k = ODDS.find(([, p]) => (x -= p) < 0) || ODDS[0]; k = k[0]; w = k; const r = STEP[k](); closeSheet(); if (!r) continue; out.n++; (out.did[k] ||= [0, 0])[r[0] ? 0 : 1]++; log.push(k + '：' + r[1]);
      if (!r[0]) { const t = r[1].replace(/\d+ 年/g, '某年').replace(/[比]\S{1,8}?(?=[小大早晚])/, '比某某'); out.say[t] = (out.say[t] || 0) + 1; if (/没反应|不一样|以后：|点不开|没有「/.test(r[1])) out.bad.push(`第 ${i + 1} 步 ${k}：${r[1]}`); }
      const b = rules(); if (i % 6 === 5 || i === steps - 1) { b.push(...drawn()); people().forEach(p => b.push(...card(p))); } out.max = Math.max(out.max, people().length);
      if (b.length) { out.bad.push(...b.slice(0, 3).map(t => `第 ${i + 1} 步 ${log.slice(-2).join(' → ')} ⇒ ${t}`)); break; }
    } } catch (e) { out.bad.push(`${w} 出错：${e.message} ${(e.stack || '').split('\n')[1] || ''}`); }
    clear(); Object.entries(keep).forEach(([k, v]) => { const b = BOOKS[k]; b.P.splice(0, b.P.length, ...v.P); b.rel.splice(0, b.rel.length, ...v.rel); b.byId = Object.fromEntries([...b.P, ...b.rel].map(p => [p.id, p])); Object.assign(b, { root: v.root, off: v.off, hist: v.hist, sur: v.sur, gone: {} }); });
    useBook('zhang'); Object.keys(BOOKS).forEach(k => { if (!['zhang', 'xu'].includes(k)) delete BOOKS[k]; }); return out;
  }

  // ---------- 填错了，都能改回来：每一条先故意做错，再走页面上给的那条路，看家里是不是和没做错时一样 ----------
  const btn = (act, i = 0) => { const e = all(`#sheet [data-act^="${act}"]`)[i]; if (!e) throw Error(`页面上没有「${act}」这个键`); e.click(); }, go1 = () => all('#sheet .btn.pri').pop().click(), by = n => people().find(p => p.name === n);
  const add = (id, dir, rel, name, y) => { openAdd(id, dir); if (all('#sheet [data-act^="addRel:"],#sheet [data-act^="kaRel:"]').length) (all(`#sheet [data-act="addRel:${rel}"]`)[0] || all(`#sheet [data-act="kaRel:${rel}"]`)[0]).click(); box().value = name; if (y) S().b = dayOf(y); submit(name); return by(name); };
  const fresh1 = (g, name) => { AD.page = null; meForm(); AD.rel = g; createBook({ name, b: 1985 }); }, shape = () => { const id = {}; people().forEach(p => { id[p.id] = p.name; }); return people().map(p => [p.name, p.g, p.b, p.d, p.call, p.gen, id[p.father || p.rp], id[p.spouse], nthNo(p)].join()).sort().join('|'); };
  const same = (wrong, right) => { clear(); wrong(); const a = shape(); clear(); right(); const b = shape(); if (a !== b) throw Error(`改回来以后和没做错时不一样：${a.slice(0, 160)} ≠ ${b.slice(0, 160)}`); };
  const back = f => { const was = snap(); f(); const d = diff(was, snap()); if (d) throw Error('没改回来：' + d); }, undoAll = n => { while (BOOK.hist.length > n) ACT.histBack(0); };
  const keepAll = f => { const st = Object.fromEntries(['zhang', 'xu'].map(k => [k, structuredClone({ P: BOOKS[k].P, rel: BOOKS[k].rel })])), h = [...(BOOKS.zhang.hist || [])]; try { useBook('zhang'); go('A'); return f(); } finally { clear(); Object.entries(st).forEach(([k, v]) => { const b = BOOKS[k]; b.P.splice(0, b.P.length, ...v.P); b.rel.splice(0, b.rel.length, ...v.rel); b.byId = Object.fromEntries([...b.P, ...b.rel].map(p => [p.id, p])); b.gone = {}; }); BOOKS.zhang.hist = h; useBook('zhang'); } };
  const FIXES = {
    '自己的性别选错了 → 编辑里改': () => same(() => { fresh1('m', '李文'); ACT.edit(ME); btn('edSex:f'); go1(); }, () => fresh1('f', '李文')),
    '儿子点成了女儿 → 编辑里改': () => same(() => { fresh1('m', '李文'); add(ME, 'down', 'dau', '李小宝', 2012); ACT.edit(by('李小宝').id); btn('edSex:m'); go1(); }, () => { fresh1('m', '李文'); add(ME, 'down', 'son', '李小宝', 2012); }),
    '弟弟点成了哥哥 → 编辑里改长幼': () => same(() => { fresh1('m', '李文'); add(ME, 'left', 'obro', '李武'); ACT.edit(by('李武').id); $('#fPos').value = '2'; $('#fPos').dispatchEvent(new Event('change', { bubbles: true })); go1(); }, () => { fresh1('m', '李文'); add(ME, 'left', 'ybro', '李武'); }),
    '多加了一个兄弟 → 删掉，不留空位': () => same(() => { fresh1('m', '李文'); add(ME, 'left', 'obro', '李武'); ACT.edit(by('李武').id); btn('del:'); btn('delGo:'); }, () => fresh1('m', '李文')),
    '母亲加错了 → 删掉，不留空位': () => same(() => { fresh1('m', '李文'); add(ME, 'up', 'mother', '王芳'); ACT.edit(by('王芳').id); btn('del:'); btn('delGo:'); }, () => fresh1('m', '李文')),
    '配偶加错了 → 删掉再加': () => same(() => { fresh1('m', '李文'); add(ME, 'left', 'spouse', '王芳'); ACT.edit(by('王芳').id); btn('del:'); btn('delGo:'); add(ME, 'left', 'spouse', '赵敏'); }, () => { fresh1('m', '李文'); add(ME, 'left', 'spouse', '赵敏'); }),
    '删错了 → 修改记录里恢复': () => keepAll(() => { for (const p of people().filter(x => !x.blank && !x.me && !delWhy(x))) back(() => { ACT.edit(p.id); btn('del:'); btn('delGo:'); ACT.records(); btn('history'); btn('histBack:0'); closeSheet(); }); }),
    '姓名、籍贯、简介改错了 → 回退': () => keepAll(() => { for (const p of people().filter(x => !x.blank && !need(x))) back(() => { const n = BOOK.hist.length; ACT.edit(p.id); $('#fName').value = p.name + '错'; $('#edBio').value = '写错了'; if (!p.rel) ED.place = ['广东省', '广州市', '', '', '']; go1(); undoAll(n); closeSheet(); }); }),
    '出生年份改错了 → 回退，长幼和称呼一起回去': () => keepAll(() => { for (const p of people().filter(x => x.b && !need(x))) for (const d of [-2, 2]) back(() => { const n = BOOK.hist.length; ACT.edit(p.id); keepEd(); ED.b = dayOf(p.b + d); drawEdit(); go1(); undoAll(n); closeSheet(); }); }),
    '还没认领的，标错成已故 → 编辑里改回在世': () => keepAll(() => { const p = byId.p5; back(() => { ACT.edit(p.id); btn('edDead:1'); go1(); if (!p.d) throw Error('没标上'); ACT.edit(p.id); btn('edDead:0'); $('#fTel').value = p.phone || ''; go1(); if (p.d) throw Error('改不回在世'); }); }),
    '认领过的，标成已故 → 先问一遍，还能改回来': () => keepAll(() => { const p = byId.p9; back(() => { ACT.edit(p.id); btn('edDead:1'); go1(); if (p.d) throw Error('没问就标上了'); btn('edSure'); if (!p.d) throw Error('没标上'); ACT.edit(p.id); btn('edDead:0'); go1(); if (p.d) throw Error('改不回在世'); }); }),
    '不是一家人，标别人已故 → 不生效，等他家里人': () => keepAll(() => { useBook('xu'); const p = P.find(x => claimed(x) && !x.me && !near(x)); if (!p) throw Error('没找到合适的人'); const n = p.name; ACT.edit(p.id); btn('edDead:1'); $('#fName').value = n + '错'; go1(); if (p.d || p.name !== n) throw Error('还没人点头就改了'); if (!/家里人确认/.test($('#sheet').innerText)) throw Error('没写在等谁'); }),
    '改了认领过的人的姓名生日 → 等他本人': () => keepAll(() => { const p = byId.p9, n = p.name, b = p.b; ACT.edit(p.id); $('#fName').value = n + '错'; keepEd(); ED.b = dayOf(b - 1); go1(); if (p.name !== n || p.b !== b) throw Error('没等他确认就改了'); if (!/本人确认/.test($('#sheet').innerText)) throw Error('没写在等谁'); }),
    '同一个人录了两遍 → 加之前先问': () => keepAll(() => { const n = people().length; openAdd('p1', 'down'); btn('addRel:son'); $('#fName').value = byId.p2.name; go1(); if (people().length !== n) throw Error('没问就加了'); btn('who:p2'); if (!$('#sheet').innerText.includes(byId.p2.name)) throw Error('没打开原来那位'); }),
    '认领错了 → 建谱的人退回，能重新邀请': () => keepAll(() => { openSheet('p9'); btn('edit:'); btn('unclaim:'); btn('unclaimGo:'); if (byId.p9.claimed) throw Error('没退回'); btn('invite:'); }),
    '孩子比父母还大 → 拦下，说清楚是跟谁对不上': () => keepAll(() => { const n = people().length; openAdd('p5', 'down'); btn('addRel:son'); $('#fName').value += '大'; AD.b = dayOf(byId.p5.b - 3); go1(); if (people().length !== n) throw Error('没拦住'); if (!$('#toast').textContent.includes(byId.p5.name)) throw Error('没说跟谁对不上'); }),
  };
  const fixes = () => Object.entries(FIXES).map(([t, f]) => { try { clear(); f(); const b = rules(); return [t, b.length ? b[0] : '']; } catch (e) { return [t, e.message]; } finally { clear(); useBook('zhang'); Object.keys(BOOKS).forEach(k => { if (!['zhang', 'xu'].includes(k)) delete BOOKS[k]; }); } });
  return { walk, rules, card, drawn, START, fixes };
})();
