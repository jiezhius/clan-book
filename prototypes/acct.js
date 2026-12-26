// 账本：红事、白事收了谁的礼、多少钱。一件事一本，挂在当事人身上，从详情卡右上角的「私密账本」进，自己的在「我的」里也能进。
// 出生挂在孩子身上；结婚是夫妻两个共用一本，点谁都是同一本；白事只有过世的人才有。
// 私密的：只有本人、配偶和直系亲属看得到。不进动态、不印进书里。
// 存在 BOOK.acct：钥匙 → { list: [{ n 谁, m 多少元, t 备注, by 谁记的, day 哪天记的 }], pics: [照片], day 结婚那天 }
const ACC = { id: '', k: '', pi: -1, f: null, scan: 0, told: false }, ACN = { born: '出生', wed: '结婚', gone: '白事' };
const acBook = () => BOOK.acct = BOOK.acct || {}, acMate = p => { const s = partnerOf(p); return s && !s.blank ? s : null; };
const acKey = (p, k) => { if (k !== 'wed') return k + ':' + p.id; const s = acMate(p); return s ? 'wed:' + [p.id, s.id].sort().join('+') : Object.keys(acBook()).find(x => x.startsWith('wed:') && x.slice(4).split('+').includes(p.id)) || ''; };
const acOf = (p, k) => acBook()[acKey(p, k)], acHas = d => !!d && !!(d.list.length || d.pics.length);
// 他有哪几本：没成年的有出生的（长大以后，记过的才留着）；有配偶的有结婚的；过世的有白事的
const acKinds = p => p.blank || p.rel ? [] : ['born', 'wed', 'gone'].filter(k => k === 'gone' ? !!p.d : k === 'born' ? isKid(p) || acHas(acOf(p, k)) : !!acMate(p) || acHas(acOf(p, k)));
// 谁能看：这一本是谁的（结婚是夫妻两个的），他本人、他的配偶，和他上下一条线的直系亲属。兄弟姐妹是旁系，看不到；建谱的人也不例外
const acUps = (p, a = []) => { upsOf(p).forEach(u => { if (!a.includes(u)) { a.push(u); acUps(u, a); } }); return a; };
const acSee = (p, k) => { const me = byId[ME], s = partnerOf(p); return me === p || me === s || (k === 'wed' ? [p, s].filter(Boolean) : [p]).some(o => acUps(me).includes(o) || acUps(o).includes(me)); };
const acMine = p => BOOK.gift || BOOK.ro ? [] : acKinds(p).filter(k => acSee(p, k));
const LOCK = '<svg viewBox="0 0 16 16"><path d="M5 7V5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="3" y="7" width="10" height="7" rx="1.6" fill="currentColor"/></svg>';
const acSum = a => a.reduce((n, x) => n + (+x.m || 0), 0), acYuan = n => n.toLocaleString() + ' 元';
const acTop = p => acMine(p).length ? topKey('acct:' + p.id, p.d ? markPic('acct') : icon('acct'), '私密账本', p.d ? '' : 'pri') : '';
// 「我的」里那一行右边写的：记了几笔，不写金额。有两本族谱的，写明是哪家的（两家各记各的）
const acNote = p => { const has = acMine(p).filter(k => acHas(acOf(p, k))), two = myBooks().filter(b => !b.gift).length > 1; return (two ? `${esc(BOOK.sur)}氏 · ` : '') + (has.length ? has.map(k => `${ACN[k]} ${acOf(p, k).list.length} 笔`).join('、') : '还没记'); };
const acNow = () => { const p = byId[ACC.id], key = acKey(p, ACC.k), B = acBook(); return B[key] = B[key] || { list: [], pics: [] }; };
ACT.acct = a => { const [id, k, from] = a.split(':'), p = byId[id], ks = acMine(p); ACC.id = id; ACC.me = from === 'me'; ACC.k = ks.includes(k) ? k : ks.filter(x => acHas(acOf(p, x))).pop() || ks[ks.length - 1]; if (tab === 'acct') setTab('acct'); else openSub('acct'); $('#pgAcct .scroll').scrollTop = 0;
  if (!ACC.told) { ACC.told = true; show(title(`<i class="lk">${LOCK}</i>账本是私密的`, '只有配偶和直系亲属能看') + dots('父母、祖辈、子女、孙辈，能看', '兄弟姐妹、堂亲表亲，看不到') + btns(['知道了', 'close', 1])); } }; // 第一次进来，专门说一遍；以后每次进来，最上面都写着
ACT.acctTab = k => { ACC.k = k; drawAcct(); };

function drawAcct() {
  const p = byId[ACC.id], ks = acMine(p), k = ACC.k, d = acNow(), s = acMate(p), box = $('#pgAcct'), y = box.querySelector('.scroll')?.scrollTop || 0, q = val('acQ'), wait = d.pics.findIndex(x => !x.ok);
  const [a, b] = s && !isBlood(p) ? [s, p] : [p, s], head = k === 'wed' ? b ? `${esc(a.name)}和${esc(b.name)}结婚` : `${esc(p.name)}结婚` : `${esc(p.name)}${k === 'born' ? '出生' : '的白事'}`;
  const day = k === 'wed' ? `<u data-act="acctDay">${d.day ? dated(d.day.y, d.day.m && mdOf(d.day), d.day.l && leapOf(d.day)) : '填上哪天结的婚'} ›</u>` : k === 'born' ? p.b ? birthOf(p) : '' : p.d > 1 || p.dd ? dated(p.d > 1 ? p.d : '', p.dd, p.dl) : '';
  box.classList.toggle('grey9', k === 'gone');
  box.innerHTML = `<div class="scroll"><div class="ac-l">${LOCK}<div><b>只有配偶和直系亲属能看</b><span>兄弟姐妹、堂亲表亲都看不到</span></div></div><div class="card">${ks.length > 1 ? `<div class="ac-t">${ks.map(x => { const o = acOf(p, x), n = o ? o.list.length : 0; return `<span class="${x === k ? 'on' : ''}" data-act="acctTab:${x}">${ACN[x]}<small>${n ? n + ' 笔' : '还没记'}</small></span>`; }).join('')}</div>` : ''}
    <div class="ac-h"><b>${head}</b>${day ? `<span>${day}</span>` : ''}${d.list.length ? `<p>一共 <strong>${acYuan(acSum(d.list))}</strong>，${d.list.length} 笔</p>` : ''}</div>
    ${wait < 0 ? '' : `<div class="lnk news" data-act="acctPic:${wait}"><b>有照片还没核对</b><span>认出 ${d.pics[wait].rows.length} 笔，去看看</span><em>›</em></div>`}
    ${d.list.length > 8 ? `<div class="fld acq">${input('acQ', q, '找名字，看他送过多少', 'maxlength="8"')}</div>` : ''}
    ${d.list.map((x, i) => { const w = [...P, ...REL].find(r => !r.blank && r.name === x.n); return `<div class="rm" data-act="acctNew:${i}" data-n="${esc(x.n)}">${w ? fav(w.id, 42) : `<i class="fdi">${esc(x.n.slice(-1))}</i>`}<div class="rb"><div>${esc(x.n)}</div>${x.t ? `<span>${esc(x.t)}</span>` : ''}</div><strong>${x.m ? acYuan(x.m) : '礼品'}<em>›</em></strong></div>`; }).join('')}
    <div class="note mid" id="acNo" hidden>没有找到，他没送过，或者名字写得不一样</div>
    ${d.list.length || d.pics.length ? '' : '<div class="note ac-e">把礼簿拍下来，谁送的、多少钱，自动认出来，你核对一下就行。<br>没有礼簿的，一笔一笔记也可以。</div>'}
    ${d.pics.length ? `<div class="ac-p"><em>礼簿照片</em><div class="pics">${d.pics.map((x, i) => `<span data-act="acctPic:${i}">${acImg(x)}${x.ok ? '' : '<i>没核对</i>'}</span>`).join('')}</div></div>` : ''}</div></div><div class="bfoot">${btns(['手工记一笔', 'acctNew'], ['拍照记账', 'acctCam', 1])}</div>`;
  if (q) acFind(); box.querySelector('.scroll').scrollTop = y;
}
function acFind() { const q = val('acQ'); let n = 0; $('#pgAcct').querySelectorAll('.rm').forEach(e => { e.hidden = !!q && !e.dataset.n.includes(q); if (!e.hidden) n++; }); $('#acNo').hidden = n > 0; }
$('#pgAcct').addEventListener('input', e => { if (e.target.id === 'acQ') acFind(); });

// ---------- 手工记：记完一笔不关，接着记下一笔。改、删也在这里 ----------
const acMoney = m => /^[1-9]\d{0,6}$/.test(m);
ACT.acctNew = i => { const has = !!i, o = has ? acNow().list[i] : { n: '', m: '', t: '' };
  show(title(has ? '改这一笔' : '记一笔') + field('谁送的', input('acN', o.n, '姓名', 'maxlength="8"')) + field('多少元', input('acM', String(o.m || ''), '例如 500', 'inputmode="numeric" maxlength="7"')) + field('备注（可以不填）', input('acT', o.t, '例如 妈妈的同事、被面两床', 'maxlength="16"'))
    + (has ? `<div class="alt" data-act="acctDel:${i}">删掉这一笔 ›</div>` : '<div class="note mid">送东西没送钱的，写在备注里，金额空着</div>') + btns(...(has ? [['取消', 'close'], ['保存', 'acctSave:' + i, 1]] : [['记完了', 'acctEnd'], ['记上', 'acctSave', 1]]))); };
const acForm = () => ({ n: val('acN'), m: val('acM'), t: val('acT') });
const acPut = (o, i) => { const L = acNow().list, x = { ...o, m: +o.m || 0 }; if (i) L[i] = { ...L[i], ...x }; else L.unshift({ ...x, by: ME, day: today() }); drawAcct(); };
const acBad = o => !o.n ? '请填是谁送的' : o.m && !acMoney(o.m) ? '金额只填数字，比如 500' : !o.m && !o.t ? '请填多少元；送东西的，写在备注里' : '';
ACT.acctSave = (i, _, end) => { const o = acForm(), bad = acBad(o); if (bad) return toast(bad);
  if (!i && acNow().list.some(x => x.n === o.n && x.m === +o.m)) { ACC.f = { ...o, end }; return show(title(`前面已经记过${esc(o.n)}`, o.m ? `也是 ${acYuan(+o.m)}` : esc(o.t)) + btns(['不记了', 'acctSkip'], ['是另一笔，记上', 'acctAgain', 1])); }
  acPut(o, i); if (i || end) closeSheet(); else ACT.acctNew(); toast(i ? '改好了' : `记上了：${o.n} ${o.m ? acYuan(+o.m) : o.t}`); };
ACT.acctAgain = () => { const { end, ...o } = ACC.f; acPut(o); end ? closeSheet() : ACT.acctNew(); toast(`记上了：${o.n}`); };
ACT.acctSkip = () => ACC.f.end ? closeSheet() : ACT.acctNew();
ACT.acctEnd = () => { const o = acForm(); o.n || o.m || o.t ? ACT.acctSave('', 0, true) : closeSheet(); }; // 填了一半点「记完了」，这一笔也要记上，不能悄悄丢了
ACT.acctDel = i => { const x = acNow().list[i]; show(title('删掉这一笔？', `${esc(x.n)} ${x.m ? acYuan(x.m) : esc(x.t)}`) + btns(['先不删', 'acctNew:' + i], ['删掉', 'acctDelGo:' + i, 1])); };
ACT.acctDelGo = i => { const x = acNow().list.splice(i, 1)[0]; closeSheet(); drawAcct(); toast(`删掉了：${x.n}`); };
// 结婚那天：别处没记，写在账本上。出生、去世那天资料里有，直接用
ACT.acctDay = () => { const p = byId[ACC.id], s = acMate(p), b = Math.max(p.b || 0, s && s.b || 0); FM = ACC.d = { b: acNow().day || dayOf(), e: dayOf(), dead: true, what: '结婚那天', guess: b ? b + 25 : 1990 }; show(title('哪天结的婚') + dayRow('b', '结婚那天（只记得年份也行）') + btns(['取消', 'close'], ['保存', 'acctDaySave', 1])); };
ACT.acctDaySave = () => { const o = ACC.d.b, p = byId[ACC.id], x = [p, acMate(p)].find(q => q && q.b && o.y && +o.y < q.b + 15); if (x) return toast(`${own(x) ? '你' : x.name}是 ${x.b} 年生的，看看年份是不是选错了`); acNow().day = o.y || o.m ? { ...o } : undefined; closeSheet(); drawAcct(); toast('已保存'); };

// ---------- 拍照记账：拍 → 认字 → 对着照片核对 → 记上。中途关掉，照片和认好的都留着，下次接着核对 ----------
// demo 不真的认字，结果是备好的示例。正式版按认字服务给的可信度标「看不清」，按位置在照片上指出是哪一列
const CN9 = '零壹貳叁肆伍陸柒捌玖', acBig = m => m >= 1000 ? CN9[m / 1000 | 0] + '仟' + (m % 1000 ? CN9[m % 1000 / 100 | 0] + '佰' : '') + '元' : CN9[m / 100 | 0] + '佰' + (m % 100 ? CN9[m % 100 / 10 | 0] + '拾' : '') + '元';
const AC9 = [['马建业', 500], ['王秀峰', 1000], ['孙立民', 200, '', 1], ['赵红霞', 0, '被面两床'], ['高志刚', 800], ['李春生', 200], ['韩梅', 300], ['冯玉田', 200]]; // 第四格：这一处看不清
const acRows = () => { const z = ACC.k === 'wed' ? 1 : .5; return AC9.map(([n, m, t = '', q]) => ({ n, m: m ? String(m * z) : '', t, q: q ? 'm' : '' })); };
const acPage = (rows, k) => { const w = 34, W = 48 + rows.length * w; return `<svg viewBox="0 0 ${W} 172" class="fs-kai"><rect width="${W}" height="172" fill="${k === 'gone' ? '#e9e4d6' : '#ecd9b4'}"/><rect x="5" y="5" width="${W - 10}" height="162" fill="none" stroke="${k === 'gone' ? '#77716a' : '#a8503c'}"/><path d="${rows.map((_, i) => `M${W - 43 - i * w} 5V167`).join('')}" stroke="${k === 'gone' ? '#77716a' : '#a8503c'}" stroke-width=".5"/>
  ${rows.map((x, i) => { const cx = W - 60 - i * w, col = (s, y, z, g) => [...s].map((c, j) => `<text x="${cx + (j + i) % 2 * .8}" y="${y + j * g}" font-size="${z}">${c}</text>`).join(''); return `<rect class="hi" data-hi="${i}" x="${cx - w / 2}" y="6" width="${w}" height="160"/><g text-anchor="middle" fill="#33291d">${col(toHant(x.n), 27, 19, 21)}${col(x.m ? acBig(+x.m) : toHant(x.t), 104, x.m && acBig(+x.m).length < 5 ? 17 : 14, x.m && acBig(+x.m).length < 5 ? 19 : 15)}</g>${x.q ? `<path d="M${cx - 11} 92q9-7 19-1q7 9 0 17q-12 6-19-2q-4-8 0-14Z" fill="#4a3c2a" opacity=".62"/>` : ''}`; }).join('')}
  <g text-anchor="middle" font-size="25" font-weight="700" fill="${k === 'gone' ? '#4a463f' : '#a33a2c'}"><text x="${W - 24}" y="68">${k === 'gone' ? '奠' : '賀'}</text><text x="${W - 24}" y="106">${k === 'gone' ? '儀' : '禮'}</text></g></svg>`; };
const acImg = x => x.url ? `<img src="${x.url}" alt="礼簿照片">` : acPage(x.src, x.k);
// 短屏上照片矮一点，下面多露两行
const acPic = (x, more = '') => `<div class="acpic${$('#phone').clientHeight < 640 ? ' low' : ''}"><div data-act="acctBig">${acImg(x)}</div>${more}</div>`;
ACT.acctBig = () => { const e = $('#sheet .acpic'); if (e.querySelector('.scan')) return; if (e.classList.toggle('zoom')) { const d = e.firstElementChild; d.scrollLeft = d.scrollWidth; } }; // 整页礼簿缩小了看不清字：点一下放大，拖着看，从右边第一列看起
ACT.acctCam = () => show(title('拍照记账', '礼簿一页拍一张，尽量拍正、拍清楚') + `<div class="rows"><div class="bigrow" data-act="acctTake:camera"><b>拍照</b></div><div class="bigrow" data-act="acctTake:album"><b>从手机相册选</b><span>一次最多 20 张</span></div><div class="bigrow" data-act="acctDemo"><b>用示例礼簿试试</b><span>只在演示里有</span></div></div>` + btns(['返回', 'close']));
ACT.acctTake = k => { pickFor = us => acScan(us.map(u => ({ url: u.url }))); ACT.pick(k); };
ACT.acctDemo = () => acScan([{ src: acRows(), k: ACC.k }]);
function acScan(us) { const d = acNow(), i = d.pics.length, n = ++ACC.scan; us.forEach(u => { u.rows = acRows().map((r, at) => ({ ...r, at })); u.ok = false; }); d.pics.push(...us); ACC.pi = i; drawAcct();
  show(title('正在认字……', us.length > 1 ? `一共 ${us.length} 张` : '') + acPic(us[0], '<i class="scan"></i>') + '<div class="note mid">不想等可以先关掉，照片已经存好了</div>' + btns(['先放着', 'close']));
  setTimeout(() => { if (n === ACC.scan && tab === 'acct' && $('#sheet').classList.contains('on') && $('#sheet .scan')) acChk(i); }, 1800); }
ACT.acctPic = i => { const x = acNow().pics[i]; if (!x.ok) return acChk(+i); show(title('礼簿照片', `${x.n ? `这一页记了 ${x.n} 笔，` : ''}点照片能放大`) + acPic(x) + btns(['删掉照片', 'acctPicDel:' + i], ['完成', 'close', 1])); };
ACT.acctPicDel = i => { const x = acNow().pics[i]; show(title('删掉这张照片？', x.ok ? '已经记上的账还在' : '认出来的这几笔还没记，也一起删掉') + btns(['先不删', 'acctPic:' + i], ['删掉', 'acctPicGo:' + i, 1])); };
ACT.acctPicGo = i => { acNow().pics.splice(i, 1); closeSheet(); drawAcct(); toast('照片删掉了'); };
// 核对：照片在上面不动，下面一行一笔，都能改。点哪一行，照片上那一列就亮起来
const acOn = x => x.rows.filter(r => !r.off), acTot = x => { const a = acOn(x), n = a.filter(r => r.q).length; return `${a.length} 笔，一共 <b>${acYuan(acSum(a))}</b>${n ? `，<b>${n} 处看不清</b>` : '，和礼簿上的总数对一下'}`; };
function acChk(i) { ACC.pi = i; const d = acNow(), x = d.pics[i]; x.rows.forEach(r => { if (r.off === undefined) r.off = d.list.some(o => o.n === r.n && o.m === (+r.m || 0)); }); // 同一页拍了两遍：已经记过的先不记
  show(title('核对一下', x.url ? 'demo 不真的认字，下面是示例' : '点照片能放大，点一行会指给你看') + acPic(x) + x.rows.map((r, j) => `<div class="acr${r.off ? ' off' : ''}${r.q && !r.off ? ' q' : ''}" data-j="${j}"><input data-f="n" value="${esc(r.n)}" placeholder="姓名" maxlength="8" autocomplete="off"${r.off ? ' disabled' : ''}><input data-f="m" value="${esc(r.m)}" placeholder="${r.t ? '礼品' : '多少元'}" inputmode="numeric" maxlength="7" autocomplete="off"${r.off ? ' disabled' : ''}>${r.off ? `<u data-act="acctKeep:${j}">要记</u>` : `<u data-act="acctCut:${j}">不记</u>`}${r.off ? '<small>前面已经记过了</small>' : r.q ? '<small>这个金额看不清，对着照片看一下</small>' : r.t ? `<small>${esc(r.t)}</small>` : ''}</div>`).join('')
    + `<div class="alt" data-act="acctMore">＋ 漏了一笔，补上</div><div class="alt quiet" data-act="acctPicDel:${i}">照片没拍好？删掉重拍 ›</div><div class="pin note mid" id="acTot">${acTot(x)}</div>` + btns(['先放着', 'close'], ['记上', 'acctOk', 1])); }
const acPicNow = () => acNow().pics[ACC.pi];
ACT.acctCut = j => { acPicNow().rows.splice(j, 1); acChk(ACC.pi); };
ACT.acctKeep = j => { acPicNow().rows[j].off = false; acChk(ACC.pi); };
ACT.acctMore = () => { acPicNow().rows.push({ n: '', m: '', t: '', q: '', off: false }); acChk(ACC.pi); const b = $('#sheet .sbody'); b.scrollTop = b.scrollHeight; [...b.querySelectorAll('.acr input[data-f=n]')].pop().focus({ preventScroll: true }); };
ACT.acctOk = () => { const d = acNow(), x = acPicNow(), a = acOn(x), bad = a.find(r => r.q || acBad(r)); if (bad) { const e = $(`#sheet .acr[data-j="${x.rows.indexOf(bad)}"]`); const b = $('#sheet .sbody'); b.scrollTop += e.getBoundingClientRect().top - $('#sheet .acpic').getBoundingClientRect().bottom - 6; return toast(bad.q ? `${bad.n}的金额看不清，点一下核对` : acBad(bad)); }
  d.list.unshift(...a.map(r => ({ n: r.n, m: +r.m || 0, t: r.t, by: ME, day: today() }))); Object.assign(x, { ok: true, n: a.length }); delete x.rows; const next = d.pics.findIndex(p => !p.ok); drawAcct(); if (next < 0) closeSheet(); else acChk(next); toast(a.length ? `记上了 ${a.length} 笔${next < 0 ? '' : '，接着看下一张'}` : '都记过了，照片留着'); };
const acSeen = (r, x, o) => { o.q = ''; r.classList.remove('q'); $('#acTot').innerHTML = acTot(x); }; // 点进去看过、改过了，就不再标
$('#sheet').addEventListener('input', e => { const f = e.target.dataset.f, r = f && e.target.closest('.acr'); if (!r) return; const x = acPicNow(), o = x.rows[r.dataset.j]; o[f] = e.target.value.trim(); if (o.q && f === 'm') acSeen(r, x, o); else $('#acTot').innerHTML = acTot(x); });
$('#sheet').addEventListener('focusin', e => { const r = e.target.closest('.acr'); if (!r) return; const x = acPicNow(), o = x.rows[r.dataset.j], c = o.at;
  $('#sheet').querySelectorAll('.hi').forEach(h => h.classList.toggle('on', +h.dataset.hi === c)); if (o.q && e.target.dataset.f === 'm') acSeen(r, x, o); });

// ---------- 示例（虚构） ----------
{ const L = (s, by, day) => s.split(' ').map(x => { const [n, m, t = ''] = x.split(':'); return { n, m: +m, t, by, day }; }), pg = (s, k) => ({ k, ok: true, n: 8, src: L(s).slice(0, 8).map(x => ({ n: x.n, m: x.m ? String(x.m) : '', t: x.t })) });
  const wed = '周文涛:1000:姑父 王秀梅:1000:姨妈 张建华:800:堂叔 刘志勇:300:爸爸的战友 马建业:500 陈立新:200:爸爸的同事 郭海燕:200:大学同学 宋文斌:300:大学同学 田桂兰:200:邻居 罗永刚:0:暖瓶一对', gone = '赵国栋:100:妹夫 陈桂林:100:奶奶的弟弟 马德山:50:老邻居 刘长河:20:码头工友 孙守业:50 王守义:100:亲家 韩福来:20 郭有田:0:花圈一个';
  BOOKS.zhang.acct = { 'born:p15': { list: L('王秀峰:500:舅爷爷 许国平:1000:外公 张志强:300 周晓雯:200:表姑 许磊:500:舅舅 郭海燕:200:妈妈的同学', 's10', '11-20'), pics: [] }, 'wed:p10+s10': { day: { y: '2011', m: '10', d: '2', l: 0 }, list: L(wed, ME, '12-05'), pics: [pg(wed, 'wed')] }, 'gone:p2': { list: L(gone, 'p6', '12-10'), pics: [pg(gone, 'gone')] } }; }

const acKeep = f => mine(() => { ACC.told = true; const B = BOOKS.zhang, was = structuredClone(B.acct); undo = () => { B.acct = was; if (tab === 'acct') setTab('tree'); }; f(); });
Object.assign(SCENE, {
  acMe: acKeep(() => setTab('me')), acTip: acKeep(() => { ACC.told = false; ACT.acct(ME); }), acBro: mine(() => { ACT.join('p5'); ACT.joinTake(); openSheet('p6'); }), acRow: mine(() => { ACC.told = false; openSheet(ME); }), acWed: acKeep(() => ACT.acct(ME)), acWife: acKeep(() => ACT.acct('s10')), acKid: acKeep(() => ACT.acct('p15')), acGone: acKeep(() => ACT.acct('p2')), acNone: acKeep(() => ACT.acct('p14')),
  acCam: acKeep(() => { ACT.acct(ME); ACT.acctCam(); }), acScan: acKeep(() => { ACT.acct(ME); ACT.acctDemo(); }), acChk: acKeep(() => { ACT.acct(ME); ACT.acctDemo(); acChk(ACC.pi); }), acWait: acKeep(() => { ACT.acct(ME); ACT.acctDemo(); closeSheet(); }),
  acNew: acKeep(() => { ACT.acct('p14'); ACT.acctNew(); }), acFix: acKeep(() => { ACT.acct(ME); ACT.acctNew('4'); }), acDay: acKeep(() => { ACT.acct(ME); ACT.acctDay(); }),
});
