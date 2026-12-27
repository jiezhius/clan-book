// 编辑、删除、邀请认领。引用顺序：hant → app → date → area → edit → bainian → book，几个脚本共用顶层的名字（byId、ACT、show……都在 app.js）。

// ---------- 编辑一个人 ----------
// 谁都能改谁。改的是已经认领的人：姓名、生日要等他本人确认，别的马上生效
const ED = { id: '', from: '', name: '', g: '', sure: false, dead: false, pos: null, place: '', live: '', bio: '', tel: '', b: {}, e: {}, again: () => drawEdit() }; // from：me = 从「我的」点进来的，day = 在详情里点了日期。b、e：出生、去世的日期
const homeOf = p => p.place ?? (p.added && !isBlood(p) ? '' : BOOK.place || byId[ME].place || ''); // 籍贯：自己填了的用自己的，没填过的跟着这本谱；嫁进来的、女婿有自己的籍贯，不跟
const same = (a, b) => JSON.stringify(a || '') === JSON.stringify(b || '');
const tell = p => claimed(p) && !p.me ? `，会告诉${p.name}` : '';
const need = p => claimed(p) && !p.me; // 改姓名、生日要等本人确认
ACT.edit = a => { const [id, from = ''] = a.split(':'), p = byId[id]; AD.gift = false;
  Object.assign(ED, { id, from, name: p.name, g: p.g, sure: false, dead: !!p.d, pos: null, place: homeOf(p) || '', live: p.live || '', bio: p.bio || '', tel: p.phone || '', b: dayOf(p.b, p.bd, p.bl), e: dayOf(p.d, p.dd, p.dl) }); drawEdit(); if (from === 'day') toMid($('#sheet .dayf')); };
const keepEd = () => { keepTel(); ED.name = val('fName'); if ($('#edBio')) ED.bio = val('edBio'); };
ACT.edDead = v => { keepEd(); ED.dead = v === '1'; ED.sure = false; drawEdit(); };
// 性别选错了能改：只有还没录配偶和子女的才问，录了就看得出来，不用问。认领过的人，他自己改
const canSex = p => !need(p) && !partnerOf(p) && !kidsOfAll(p).length;
ACT.edSex = v => { keepEd(); ED.g = v; drawEdit(); };
// 把一位还在用的家人标成「已故」：他的配偶、父母、子女、兄弟姐妹和建谱的人能标，标之前再问一遍；别人标了，等他家里人确认
const dying = p => need(p) && ED.dead, near = p => maker() || [...upsOf(p), ...sibsOf(p), ...kidsOfAll(p), partnerOf(p)].some(x => x && x.me);
ACT.edSure = () => { ED.sure = true; drawEdit(); ACT.edSave(); };
const orderRow = p => isBlood(p) || p.rp ? posField(ED) : ''; // 嫁进来的、女婿，在自己家排老几，这本谱里不问
function drawEdit() {
  const p = byId[ED.id], me = own(p), only = !!BOOK.gift, by = byId[BOOK.by], hid = need(p) && p.priv; FM = ED; // only：帮别人建的，只有姓名
  show(title(me ? '编辑我的资料' : `编辑${esc(p.name)}`, dying(p) ? near(p) ? '' : `标成已故，要等${ta(p)}家里人确认` : need(p) ? `姓名和生日，要等${ta(p)}本人确认才改` : '')
    + field('姓名', input('fName', ED.name, '请输入姓名', 'maxlength="6"')) + (canSex(p) ? field('性别', chips('edSex', [['m', '男'], ['f', '女']], ED.g)) : '') + (only ? orderRow(p) : '')
    + (only ? '' : (need(p) && p.priv ? field('出生日期', '<div class="shut">本人没公开</div>') : dayRow('b', '出生日期')) + orderRow(p)
      + (me ? '' : field('是否在世', chips('edDead', [['0', '在世'], ['1', '已故']], ED.dead ? '1' : '0'))) + (ED.dead ? dayRow('e', '去世日期') : '')
      + (p.rel ? '' : areaRow('place', '籍贯（可以不填）')) + (ED.dead ? '' : hid ? p.live ? field('现住址', '<div class="shut">本人没公开</div>') : '' : areaRow('live', '现住址（可以不填）'))
      + (me || p.claimed ? '' : telRow(ED, p.rel ? '填了的话，在详情里点一下就能拨号' : '填了的话，本人用这个手机号登录就能直接认领'))
      + field('生平简介（可以不填）', `<textarea id="edBio" rows="3" placeholder="经历、性格、做过的事，写多长都行">${esc(ED.bio)}</textarea>`))
    + (claimed(p) && !p.me && maker() ? `<div class="alt" data-act="unclaim:${p.id}">不是${ta(p)}本人认领的？退回 ›</div>` : '')
    + (p.me ? '' : maker() ? `<div class="alt" data-act="del:${p.id}">删除${esc(p.name)} ›</div>` : `<div class="note mid">加错了要删，请找建谱的${esc(by.name)}</div>`)
    + btns(['取消', ED.from === 'me' ? 'close' : 'who:' + p.id], ['保存', 'edSave', 1]));
}
const brief = t => t && t.length > 14 ? t.slice(0, 14) + '……' : t || ''; // 记录里只写开头几个字
const log1 = o => { (BOOK.hist = BOOK.hist || []).unshift({ day: today(), by: ME, ...o }); }; // 每一笔都记进修改记录，today 在 book.js，back 是退回去的办法
const fresh = () => { C.render(); if (!byId[A.focusId]) { A.reset(); A.inited = tab === 'tree' && cur === 'A'; } else treeSync(); updateNav(); if (tab === 'me') renderMe(); if (tab === 'feed') renderFeed(); };
// 在兄弟姐妹里挪到第 i 个
const placeKid = (p, i) => { const ks = sibsOf(p).filter(k => k !== p); if (!ks.length) return;
  if (p.father) { P.splice(P.indexOf(p), 1); P.splice(ks[i] ? P.indexOf(ks[i]) : P.indexOf(ks[ks.length - 1]) + 1, 0, p); } else byId[p.rp].rk = [...ks.slice(0, i), p, ...ks.slice(i)].map(k => k.id); };
// 改了出生年份：在兄弟姐妹里重新排一下先后
const resort = p => { if (!p.b) return; const ks = sibsOf(p).filter(k => k !== p), i = ks.findIndex(k => k.b > p.b); const j = i < 0 ? ks.length : i, all = sibsOf(p);
  if (j !== all.indexOf(p)) { const ns = nthsOf(all); all.forEach((k, n) => { if (k === p || ns[n] === (ns[n - 1] || 0) + 1) k.nth = undefined; }); } // 改年份挪了位置：他自己选过的老几不算了，别人本来一个挨一个的重新数，不留空位
  placeKid(p, j); };
// 记下兄弟姐妹现在的先后，返回放回去的办法：人没变、别人的年份也没改过，就原样放回；变过了，按年份重新排
const holdSibs = p => { const all = () => { const ks = sibsOf(p); return ks.length ? ks : [p]; }, was = all().map(k => [k, k.nth, k.b]); return () => { const now = all(), ids = was.map(([k]) => k);
  if (now.length !== ids.length || was.some(([k, , b]) => !now.includes(k) || k !== p && k.b !== b)) return resort(p);
  was.forEach(([k, n]) => { k.nth = n; }); if (p.father) { const at = now.map(k => P.indexOf(k)).sort((a, b) => a - b); at.forEach((i, j) => { P[i] = ids[j]; }); } else if (p.rp) byId[p.rp].rk = ids.map(k => k.id); }; };
const kinNow = p => p.me ? '' : p.rel ? byId[p.rp] ? kidCall(byId[p.rp], p) : '' : isBlood(p) ? kin(p) : '';
// f 改了年份或长幼：我叫他们的称呼分大小的（哥哥弟弟、堂哥堂弟、伯伯叔叔），变了的跟着改
const recall = f => { const ps = [...P, ...REL].filter(isHost), was = ps.map(kinNow); f();
  ps.forEach((p, i) => { const c = kinNow(p); if (!c || c === was[i]) return; p.call = c; const w = partnerOf(p); if (w && !w.me) w.call = p.rel ? kinSp(p) : kin(w); }); };
ACT.edSave = () => {
  keepEd(); const p = byId[ED.id], only = !!BOOK.gift, hid = need(p) && p.priv;
  if (ED.name.length < 2) return toast('请把姓名填完整');
  const moved = (+ED.b.y || 0) !== (p.b || 0) || ED.dead !== !!p.d || ED.dead && (+ED.e.y || 0) !== (p.d > 1 ? p.d : 0), off = only ? '' : dayBad(ED) || posBad(ED, +ED.b.y) || (moved ? yearBad(ED) : ''); if (off) return toast(off);
  if (ED.dead) ED.tel = p.phone || ''; const bad = !only && !p.claimed && ED.tel !== (p.phone || '') && telBad(ED); if (bad) return toast(bad);
  const far = dying(p) && !near(p); if (dying(p) && !far && !ED.sure) return show(title(`${esc(p.name)}真的过世了吗？`, `${ta(p)}已经认领，还在用这本族谱`) + dots(`标成已故后，${ta(p)}的手机号和现住址不再显示`, ...(BOOK.by === p.id ? [`这本是${ta(p)}建的，以后由你来管`] : []), `标错了，家里人和${ta(p)}自己都能改回来`) + btns(['先不改', 'edit:' + p.id], ['是，过世了', 'edSure', 1]));
  const txt = (a, y) => dated(a[y] > 1 ? a[y] : '', a[y + 'd'], a[y + 'l']) || '（空）';
  const { d, dd, dl, ...born } = dayOut(ED), birth = only || hid ? {} : born, death = only ? {} : { d, dd, dl };
  const wait = [], diff = (o, what, ask, from, to) => { const old = {}; let n = 0; for (const k in o) { old[k] = p[k]; if (JSON.stringify(p[k]) !== JSON.stringify(o[k])) n++; } if (!n) return false;
    if (ask) { wait.push(what); return false; }
    const put = 'b' in o && holdSibs(p); Object.assign(p, o); log1({ who: p.id, what, from, to, back: () => recall(() => { Object.assign(p, old); if (put) put(); if (p.led && !p.d) { delete p.led; BOOK.by = p.id; } }) }); return true; };
  const ask = need(p) && (!ED.dead || far), y0 = p.b, r0 = nthNo(p), n0 = p.name, sec = !p.d && !ED.dead && !p.me; // 在世的人，记录里不写生日
  diff({ name: ED.name }, '姓名', ask, esc(p.name), esc(ED.name));
  if (canSex(p) && ED.g !== p.g) recall(() => { const g = p.g; p.g = ED.g; log1({ who: p.id, what: '性别', from: g === 'm' ? '男' : '女', to: g === 'm' ? '女' : '男', back: () => recall(() => { p.g = g; }) }); });
  recall(() => { diff(birth, '出生日期', ask, sec ? '' : txt(p, 'b'), sec ? '' : txt(birth, 'b'));
    if (p.b !== y0) resort(p);
    if (ED.pos !== null && ED.pos !== r0) { const i = kidPos(ED, +ED.b.y), put = holdSibs(p); log1({ who: p.id, what: '长幼顺序', from: r0 ? posName(r0) : '（空）', to: posName(ED.pos), back: () => recall(put) }); p.nth = ED.pos; placeKid(p, i); } });
  diff(death, far || !p.d || !ED.dead ? '在世情况' : '去世日期', far, p.d ? txt(p, 'd') === '（空）' ? '已故' : txt(p, 'd') : '在世', ED.dead ? txt(death, 'd') === '（空）' ? '已故' : txt(death, 'd') : '在世');
  if (BOOK.by === p.id && p.d && !p.led) { p.led = true; BOOK.by = ME; } else if (p.led && !p.d) { delete p.led; BOOK.by = p.id; } // 建谱的人过世了：标的那位家人接着管；标错了改回来，还是他管
  if (!only && !p.rel && !same(ED.place, homeOf(p))) diff({ place: ED.place }, '籍贯', false, esc(areaText(homeOf(p))) || '（空）', esc(areaText(ED.place)) || '（空）');
  if (!only && !hid && !ED.dead && !same(ED.live, p.live)) diff({ live: ED.live || undefined }, '现住址', false, esc(areaCity(p.live)) || '（空）', esc(areaCity(ED.live)) || '（空）');
  if (!only && ED.bio !== (p.bio || '')) diff({ bio: ED.bio }, '生平简介', false, esc(brief(p.bio)) || '（空）', esc(brief(ED.bio)) || '（空）');
  if (!only && !p.claimed && !p.me && !ED.dead) diff({ phone: telOf(ED) || undefined }, '手机号', false, mask(p.phone), mask(telOf(ED)));
  if (p.name !== n0 && isBlood(p) && surOf(n0) === BOOK.sur && !P.some(x => x !== p && !x.blank && isBlood(x) && surOf(x.name) === BOOK.sur)) BOOK.sur = surOf(p.name); // 只有他姓这个：谱名跟着改
  if (wait.length) p.wait = wait.join('、'); fresh();
  ED.from === 'me' ? closeSheet() : openSheet(p.id); toast(wait.length ? `${wait.join('、')}已提交，等${p.name}${far ? '的家里人' : '本人'}确认` : '已保存' + tell(p));
};

// ---------- 删除：只有建谱的人能删。下面还有子女的不让直接删；删了能在修改记录里恢复 ----------
const kidsAll = p => [...fullKids(p), ...relKids(p)];
function delWhy(p) { // 不能删的原因，空的就是能删
  const sp = partnerOf(p), n = p.name;
  if (!isHost(p)) return p.rp ? `${n}的父母还录着，要先删他们` : ''; // 嫁进来的、女婿
  if (sp && sp.me) return `你是跟着${n}进这本谱的，不能删`;
  if (sp && sp.rp) return `${sp.name}的父母还录着，要先删他们`;
  const k = p.rel ? rkOf(p).length : kidsAll(p).length, top = p.rel ? !p.rp : p.id === BOOK.root && !relKids(p).length; // 最上面那位只有一个孩子：删掉，那个孩子就是最上面的
  return k > (top ? 1 : 0) ? `${n}下面还有子女，要先删子女` : '';
}
ACT.del = id => { const p = byId[id], why = delWhy(p), sp = isHost(p) && partnerOf(p); if (why) return toast(why);
  show(title(`删除${esc(p.name)}？`, sp ? `${ta(p)}的${p.g === 'm' ? '妻子' : '丈夫'}${esc(sp.name)}也会一起删` : '') + dots(...(claimed(p) ? [`${ta(p)}已经认领，删了就看不到这本族谱了`] : []), '删错了，能在「修改记录」里恢复') + btns(['先不删', 'edit:' + id], ['删除', 'delGo:' + id, 1])); };
ACT.delGo = id => { const p = byId[id], n = p.name, sp = isHost(p) && partnerOf(p); log1({ del: true, name: p.name, call: callOf(p), note: sp ? `和${ta(p)}的${p.g === 'm' ? '妻子' : '丈夫'}${sp.name}` : '', back: cutTidy(p) }); closeSheet(); fresh(); toast(`已删除：${n}`, tab === 'tree'); };
function cut(p) { // 摘下来，返回放回去的办法；原来的位置没了或者被占了，返回 false
  const host = isHost(p), sp = partnerOf(p), out = host && sp ? [p, sp] : [p], undo = [], B = BOOK;
  const set = (o, k, v) => { const old = o[k]; undo.push(() => { o[k] = old; }); o[k] = v; }, pull = (a, x) => { const i = a.indexOf(x); if (i < 0) return; a.splice(i, 1); undo.push(() => a.splice(Math.min(i, a.length), 0, x)); };
  let ok = () => true;
  if (!host) { ok = () => byId[sp.id] && !partnerOf(sp); set(sp, 'spouse', undefined); fullKids(sp).forEach(k => { if (k.mother === p.id) set(k, 'mother', undefined); }); }
  else if (p.rel) { const k = byId[(p.rk || [])[0]], up = byId[p.rp];
    if (up) { ok = () => byId[up.id]; pull(up.rk, p.id); } else if (k) { ok = () => byId[k.id] && !k.rp; set(k, 'rp', undefined); } }
  else if (p.id === B.root) { const k = fullKids(p)[0]; ok = () => B.root === k.id; set(k, 'father', undefined); set(k, 'mother', undefined); set(B, 'root', k.id);
    const all = d => { [...P, ...REL].forEach(x => { x.gen += d; }); B.off += d; }; all(-1); undo.push(() => all(1)); }
  else ok = () => byId[p.father];
  out.forEach(x => { pull(x.rel ? REL : P, x); delete byId[x.id]; B.gone[x.id] = x; undo.push(() => { byId[x.id] = x; delete B.gone[x.id]; }); });
  return () => { if (!ok()) return false; undo.reverse().forEach(f => f()); };
}

// 删完了，上面只剩一张没用的「待补」（当初为了连兄弟、母亲自动留的），跟着收走；恢复时一起回来
function cutTidy(p) { const undo = [cut(p)]; for (let q; q = [...P, ...REL].find(x => x.blank && !x.me && !partnerOf(x) && (x.rel ? !x.rp && isHost(x) : x.id === BOOK.root) && kidsOfAll(x).length === 1);) undo.push(cut(q));
  return () => { for (let i = undo.length - 1; i >= 0; i--) if (undo[i]() === false) return false; }; }

// ---------- 修改记录 ----------
function openHistory() {
  show(`<div class="set-t">修改记录<small>人人能改，所以每一笔都留着</small></div>
    ${(BOOK.hist || []).length ? '' : '<div class="note">还没有修改记录。</div>'}${(BOOK.hist || []).map((h, i) => `<div class="hr"><div class="hd">${h.day}</div><div class="rb"><div>${who(h.by)}${h.del ? `删除了<span class="rel">${esc(h.call)}</span><b>${esc(h.name)}</b>` : `改了${who(h.who)}的${h.what}`}</div>${h.del ? h.note ? `<span>${esc(h.note)}</span>` : '' : h.sec || !h.from && !h.to ? '<span>在世的人，生日不写在记录里</span>' : `<span><s>${h.from}</s> → ${h.to}</span>`}</div>
      ${h.del && !maker() ? '' : `<span class="mini" ${h.back ? `data-act="histBack:${i}"` : `data-t="${esc((byId[h.who] || BOOK.gone[h.who]).name)}的${h.what}恢复成改之前的，并通知${esc((byId[h.by] || BOOK.gone[h.by]).name)}"`}>${h.del ? '恢复' : '回退'}</span>`}</div>`).join('')}
    <div class="sh-btns"><div class="btn pri" data-done="1">完成</div></div>`);
}
ACT.histBack = i => { const h = BOOK.hist[i]; if (h.back() === false) return toast('原来的位置已经变了，恢复不了'); BOOK.hist.splice(i, 1); fresh(); openHistory(); toast(h.del ? `${h.name}恢复了` : `${h.what}改回去了`); };

// ---------- 邀请认领：发卡片 → 他点开看到族谱、问「你是某某吗」→ 登录就认领好 ----------
// b.ro = 'join' 是他点开卡片看到的；b.anon = 还不知道他是谁（发到家族群的，或者点了「不是我」）
const names = (ps, act) => `<div class="kr names"><div>${ps.map(p => `<span data-act="${act}:${p.id}">${esc(p.name)}</span>`).join('')}</div></div>`;
ACT.invite = id => { const p = byId[id], w = ta(p); show(title(`邀请${esc(p.name)}认领`) + shareCard(`${esc(SELF())}邀请你加入${esc(clan())}族谱，你在第${GEN[p.gen - 1]}世`, BOOK.sur[0]) + dots(`${w}点开，选「是我」，用手机号登录就行`)
  + `<div class="lnk" data-act="join:${id}"><b>看看${w}点开是什么样</b><span></span><em>›</em></div>` + btns(['返回', 'who:' + id], [`发给${w}`, 'inviteGo', 1])); };
ACT.inviteAll = () => { const ps = P.filter(canInvite); if (!ps.length) return toast('成年的家人都认领了');
  show(title('邀请家人', `还有 ${ps.length} 人没认领`) + shareCard(`${esc(SELF())}邀请你加入${esc(clan())}族谱`, (BOOK.sur || '家')[0]) + dots('发到家族群，每个人点开，选自己是谁')
    + `<div class="lnk" data-act="join"><b>看看他们点开是什么样</b><span></span><em>›</em></div>` + field('也可以只发给一个人', names(ps, 'invite')) + btns(['取消', 'close'], ['发到家族群', 'inviteGo', 1])); };
ACT.inviteGo = () => { closeSheet(); toast('demo：打开微信，选要发给谁'); };
function joinBook(id) { // 从他的角度看这本谱：谁是「我」换成他，每个人的称呼跟着重算
  const src = BOOK.ro === 'join' ? BOOK.src : BOOK, cp = a => a.map(p => ({ ...p, rk: p.rk && [...p.rk], me: false, say: '', wait: '' })), P2 = cp(src.P), R2 = cp(src.rel), all = Object.fromEntries([...P2, ...R2].map(p => [p.id, p]));
  const b = { ...src, k: 'join', ro: 'join', src, from: src.byId[src.me].name, P: P2, rel: R2, byId: all, me: id || src.me, anon: !id, his: true, pending: [], bk: undefined, gone: {} }, now = BOOK;
  if (!id) return b;
  bind(b); const me = byId[id]; Object.assign(me, { me: true, call: '我' });
  [true, false].forEach(o => P.forEach(p => { if (p !== me && isBlood(p) === o) p.call = kin(p); })); // 爱人的叫法跟着本人，后算
  const keep = [], down = p => rkOf(p).forEach(k => { if (!k.rel) return; keep.push(k); k.call = kidCall(p, k); const w = partnerOf(k); if (w) { w.call = kinSp(k); keep.push(w); } down(k); });
  P.forEach(p => { if (isBlood(p)) down(p); else p.rp = undefined; }); b.rel = REL = keep; R2.forEach(p => { if (!keep.includes(p)) delete all[p.id]; }); bind(now); return b; // 邀请他的人录的舅舅、姨妈，跟他没关系，不带
}
const joinAt = id => { BOOKS.join = joinBook(id); closeSheet(); useBook('join'); setTab('tree'); if (cur !== 'A') go('A'); id ? A.setMode('focus', ME, false) : A.setMode('all', null, false, BOOK.root); updateNav(); };
ACT.join = id => { joinAt(id); if (!id) ACT.joinWho(); };
ACT.joinWho = () => { const b = BOOK, ps = P.filter(p => canInvite(p) && !p.me); // 不带自己：刚说了「不是我」
  show(title('你是哪一位？', '点一下自己的名字') + names(ps, 'joinAs') + `<div class="note mid">没有你的名字？跟${esc(b.from)}说一声，加上就能认领</div>` + btns(['先看看', 'joinLook', 1])); };
ACT.joinAs = id => joinAt(id);
ACT.joinLook = () => { BOOK.anon ? closeSheet() : joinAt(''); };
ACT.joinYes = () => show(title(`认领${esc(byId[ME].name)}`, '用手机号登录，换了手机也找得到') + dots('以后家里人改你的姓名和生日，都要你同意') + btns(['再看看', 'close'], ['手机号一键登录', 'joinTake', 1]));
ACT.joinTake = () => { const m = byId[ME]; Object.assign(m, { claimed: true, phone: m.phone || '13800138000' }); his(m.name);
  Object.assign(BOOK, { ro: '', feed: [{ day: '今天', items: [{ by: ME, time: '刚刚', text: '认领了自己', seal: true }, ...(BOOK.feed && BOOK.feed[0].day === '今天' ? BOOK.feed[0].items : [])] }, ...(BOOK.feed || []).filter(g => g.day !== '今天')] });
  useBook('join'); setTab('tree'); toast('认领好了。家里还缺谁，点 ＋ 补上', true); };
// 认领错了：建谱的人能退回去
ACT.unclaim = id => { const p = byId[id]; show(title(`不是${esc(p.name)}本人？`) + dots('退回以后，认领的那个人就看不到这本族谱了', `再邀请${esc(p.name)}本人来认领`) + btns(['取消', 'who:' + id], ['退回', 'unclaimGo:' + id, 1])); };
ACT.unclaimGo = id => { const p = byId[id]; Object.assign(p, { claimed: false, phone: undefined, wait: '' }); (BOOK.feed || []).forEach(g => g.items.forEach(it => { if (it.by === id && it.seal) it.off = true; })); fresh(); openSheet(id); toast('退回了，可以重新邀请'); };

// ---------- 验收页的场景 ----------
const keepP = f => mine(() => { const a = [...P], r = [...REL], o = new Map([...a, ...r].map(p => [p, { ...p, rk: p.rk && [...p.rk] }])), h = BOOK.hist, g = BOOK.gone, fd = BOOK.feed, B = BOOK, root = B.root, off = B.off; BOOK.hist = [...(h || [])]; // 场景里改过、删过的，换场景时还原
  undo = () => { P.splice(0, P.length, ...a); REL.splice(0, REL.length, ...r); o.forEach((v, p) => { Object.keys(p).forEach(k => delete p[k]); Object.assign(p, v); byId[p.id] = p; }); fd.forEach(x => x.items.forEach(it => { delete it.off; })); Object.assign(B, { hist: h, gone: {}, root, off }); C.render(); A.reset(); }; f(); });
const toBottom = () => { const b = $('#sheet .sbody'); b.scrollTop = b.scrollHeight; };
Object.assign(SCENE, {
  dayAdd: mine(() => { openAdd(ME, 'down'); ACT.addRel('son'); }), dayPick: mine(() => { openAdd(ME, 'down'); ACT.addRel('son'); ACT.dayPick('b'); }), dayLun: keepP(() => { ACT.edit('p5'); ACT.dayPick('b'); }), dayDead: keepP(() => { ACT.edit('p2'); toBottom(); ACT.dayPick('e'); }), dayMe: inMe(() => { ACT.edit(ME + ':me'); ACT.dayPick('b'); }), dayNew: () => { SCENE.fresh(); ACT.newMe(); ACT.addRel('m'); ACT.dayPick('b'); }, dayKin: mine(() => { ACT.kinAdd('r1:kid'); ACT.dayPick('b'); }),
  areaMove: mine(() => { ACT.edit('p6'); toArea(); ACT.areaPick('place'); }), areaKeep: keepP(() => { byId.p6.live = ['山东省', '青岛市', '崂山区', '王哥庄街道', '']; openSheet('p6'); }),
  twinAsk: keepP(() => { openAdd('p1', 'down'); ACT.addRel('son'); $('#fName').value = '张永福'; ACT.addSave(); }), yearStop: keepP(() => { openAdd('p5', 'down'); ACT.addRel('son'); $('#fName').value = '张志成'; AD.b = dayOf(1950); AD.again(); ACT.addSave(); }), sexMe: tryBook(me => ACT.edit(me.id)),
  deadSure: keepP(() => { ACT.edit('p9'); ACT.edDead('1'); ACT.edSave(); }), deadWait: inTree(() => { useBook('xu'); const p = byId.x9; undo = () => { p.wait = ''; }; ACT.edit('x9'); ACT.edDead('1'); ACT.edSave(); }), deadLead: mine(() => { ACT.join('p6'); ACT.joinTake(); ACT.edit(BOOK.by); ACT.edDead('1'); ACT.edSave(); }),
  edit: keepP(() => ACT.edit('p5')), editDead: keepP(() => { ACT.edit('p2'); toBottom(); }), editAsk: keepP(() => ACT.edit('p9')), editMe: keepP(() => { setTab('me'); ACT.edit(ME + ':me'); }), lunCard: mine(() => openSheet('p2')), lunFeed: () => setTab('feed'),
  delRow: keepP(() => { ACT.edit('p12'); toBottom(); }), del: keepP(() => ACT.del('p12')), delNo: keepP(() => { ACT.edit('p5'); toBottom(); ACT.del('p5'); }), delHist: keepP(() => { ACT.delGo('p12'); openHistory(); }), delXu: inTree(() => { useBook('xu'); ACT.edit('x9'); toBottom(); }),
  invite: mine(() => ACT.invite('p5')), inviteAll: mine(() => ACT.inviteAll()), joinSee: mine(() => ACT.join('p5')), joinYes: mine(() => { ACT.join('p5'); ACT.joinYes(); }), joinTake: mine(() => { ACT.join('p5'); ACT.joinTake(); }), joinWife: mine(() => { ACT.join('s10'); ACT.joinTake(); }), joinWho: mine(() => ACT.join('')), joinLook: mine(() => { ACT.join(''); ACT.joinLook(); }),
  cardUp: mine(() => openSheet('p6')), cardFar: mine(() => openSheet('p9')), cardOut: keepP(() => { ACT.edit('p9'); toBottom(); }), unclaim: keepP(() => ACT.unclaim('p9')), unclaimFeed: () => { setTab('feed'); toMid($('#feed .fm u')); }, unclaimed: keepP(() => ACT.unclaimGo('p9')), kidCard: mine(() => openSheet('p15')), setMore: mine(() => { openSettings(); ACT.setMore(); }), topLine: mine(() => {}), season: mine(() => { seasonNew(); seasonRun(); }),
});
