// 自动检查。CHECK.scenes(从, 到)：每条场景在现在这种屏幕上过一遍；CHECK.random(秒)：像一个乱点的用户，只点页面上真有的键，每一步都查规矩
const CHECK = (() => {
  const box = (p, e) => { const r = e.getBoundingClientRect(), q = p.$('.app').getBoundingClientRect(), z = q.width / p.A.H.P.env.w; return { l: (r.left - q.left) / z, t: (r.top - q.top) / z, r: (r.right - q.left) / z, b: (r.bottom - q.top) / z }; };
  // 画面：弹框没出屏幕，键盘没挡住正在填的那一行，字没被截断，没有漏出来的 undefined
  const look = p => {
    const bad = [], { w, h, top } = p.A.H.P.env, kb = p.kb, low = h - (kb ? kb.offsetHeight : 0);
    for (const s of p.all('.sheet')) { if (/ off/.test(s.className)) continue; const r = box(p, s), n = (s.querySelector('.big,.wname') || s).textContent.slice(0, 14); if (r.t < top) bad.push(`「${n}」顶到状态栏`); if (r.b > low + 1 && !s.nextElementSibling?.className.includes('two')) bad.push(`「${n}」下边露不出来`); const bs = s.querySelector('.btns'); if (bs && box(p, bs).b > low + 1) bad.push(`「${n}」的键被挡住`); const m = s.querySelector('.body'); if (m.clientHeight < 90 && m.scrollHeight > m.clientHeight + 1) bad.push(`「${n}」中间只剩一条缝`); }
    const f = document.activeElement; if (kb && p.el.contains(f) && /INPUT|TEXTAREA/.test(f.tagName)) { const r = box(p, f), b = f.closest('.body') && box(p, f.closest('.body')); if (r.b > low || b && (r.t < b.t - 1 || r.b > b.b + 1)) bad.push(`正在填的「${f.placeholder}」看不全`); }
    for (const e of p.all('.app *')) { if (e.children.length || !e.textContent || e.closest('.wcol,.fakekb')) continue; if (/undefined|NaN|null|\[object/.test(e.textContent)) bad.push('漏出来的字：' + e.textContent); const r = box(p, e); if (r.r > w + 1 && r.l < w && !e.closest('.bandw')) bad.push('伸出屏幕右边：' + e.textContent); const c = e.closest('.btn,.cv,.kn,.kt,.tab,.sg,.lkt,.bw,.bs,.rkw'); if (c && c.scrollWidth > c.clientWidth + 1) bad.push('挤出格子：' + e.textContent); }
    for (const e of p.all('[data-a]')) { const r = box(p, e), x = e.dataset.a; if (/^(no|close|close2|splash)$/.test(x) || e.closest('.wcol') || r.b < 0 || r.t > h) continue; if (r.b - r.t < 22 || r.r - r.l < 22) bad.push(`键太小：${e.textContent || x}`); }
    for (const s of p.all('.sheet')) { const b = s.querySelector('.body'), t = b.previousElementSibling, f = b.firstElementChild; if (/ off/.test(s.className) || !t || !/^(big|sub)$/.test(t.className) || b.scrollTop || !f.offsetHeight) continue; const g = Math.round(box(p, f).t - box(p, t).b); if (Math.abs(g - 12) > 1) bad.push(`「${t.textContent.slice(0, 12)}」下面空了 ${g}，该是 12`); }
    return [...new Set(bad)];
  };
  // 弹框下面还有内容，就有向下的小箭头；没有就不出现。最底下 14 是留白，不算内容
  const arrow = async p => { const s = p.all('.sheet').filter(q => !/ off/.test(q.className)).pop(); if (!s) return []; const b = s.querySelector('.body'), ok = () => (b.scrollHeight - b.clientHeight - b.scrollTop > 15) === !!s.querySelector('.dnb'); for (let i = 0; i < 20 && !ok(); i++) await wait(40); return ok() ? [] : [`向下的小箭头不对：下面还有 ${b.scrollHeight - b.clientHeight - b.scrollTop}`]; };
  // 族谱：人不会少，辈分、父母、配偶都对得上，长幼跟年份不打架
  const book = b => {
    const bad = [], P = b.people, n = q => q.name;
    for (const p of P) { const f = p.father_id && b.byId[p.father_id], g = p.mother_id && b.byId[p.mother_id], m = b.mate(p); if (p.father_id && !f) bad.push(n(p) + ' 的父亲不见了'); if (p.mother_id && !g) bad.push(n(p) + ' 的母亲不见了'); for (const d of [f, g]) if (d && d.gen !== p.gen - 1) bad.push(n(p) + ' 辈分不对'); if (f && f.gender !== 1 || g && g.gender !== 2) bad.push(n(p) + ' 的父母性别反了'); if (f && g && b.mate(f) !== g) bad.push(n(p) + ' 的父母不是夫妻');
      if (m && m.gen !== p.gen) bad.push(n(p) + ' 跟配偶不同辈'); if (m && b.mate(m) !== p) bad.push(n(p) + ' 的配偶不是互相的'); if (m && m.gender === p.gender) bad.push(n(p) + ' 跟配偶性别一样'); if (p.spouse_id && !m) bad.push(n(p) + ' 的配偶不见了');
      const ks = b.kids(p), rs = ks.map(k => k.birth_rank); if (new Set(rs).size !== rs.length) bad.push(n(p) + ' 的孩子老几重了'); const ys = ks.map(k => b.born(k)).filter(Boolean); if (ys.some((y, i) => i && y < ys[i - 1])) bad.push(n(p) + ' 的孩子长幼反了'); for (const k of ks) if (b.born(p) && b.born(k) && b.born(k) <= b.born(p)) bad.push(`${n(k)} 不比${n(p)}小`); }
    if (new Set(P.map(p => p.person_id)).size !== P.length) bad.push('有人重复'); if (b.roots.length > 1) bad.push("树断成了几截：" + b.roots.map(n)); return bad;
  };
  const tree = T => { const bad = [], at = Object.values(T.L.at); if (T.mode === 'all' && at.length !== T.seen.size) bad.push(`树上 ${at.length} 人，该有 ${T.seen.size} 人`); const by = {}; at.forEach(k => (by[k.y] = by[k.y] || []).push(k.x)); for (const y in by) { by[y].sort((a, b) => a - b); if (by[y].some((x, i) => i && x - by[y][i - 1] < T.L.cw - 1)) bad.push('卡片叠在一起'); } return bad; };
  const all = p => p.A ? [...look(p), ...(p.A.at.page === 'book' && p.A.b ? [...book(p.A.b), ...tree(p.A.T)] : [])] : [];
  const still = () => { if ($('#still')) return; const s = document.createElement('style'); s.id = 'still'; s.textContent = '.ph *{animation:none!important;transition:none!important}'; document.head.append(s); }; // 面板在后台时画得很慢，动画走不完会误报

  /** 一条条走。一次走不完的，分几段调：scenes(0, 20)、scenes(20, 40) */
  async function scenes(from = 0, to = 999) {
    const out = [], flat = LIST.flatMap(([, l], i) => l.map((x, j) => [i, j, x[0]])).slice(from, to); still();
    for (const [i, j, t] of flat) { LOGS.length = 0; const bad = []; try { if (!await play(i, j)) bad.push(`结果不对：${ONE.text.slice(0, 90)}｜${ONE.toast}`); } catch (e) { bad.push(e.message); } if (ONE.A) bad.push(...await arrow(ONE)); bad.push(...LOGS, ...all(ONE), ...all(TWO)); if (bad.length) out.push(`✗ ${t}：${bad.join('；')}`); }
    return window.RESULT = { ran: flat.length, bad: out };
  }
  /** 三种屏幕都走一遍，结果在 window.RESULT；跑在后台，不用等 */
  async function every(from = 0, to = 999, which = [0, 1, 2]) { const all = {}; window.DONE = null; for (const k of [...document.querySelectorAll('#size button')].filter((_, i) => which.includes(i))) { size = k.dataset.s.split(',').map(Number); const r = await scenes(from, to); all[k.textContent] = r; window.PART = all; } size = [390, 844, 47, 34]; return window.DONE = all; }
  /** 开着动画，把每条场景最后开着的弹框关掉：只能往下收，不能又升上来一次；底下那层不能动。一半点「取消」，一半点外面 */
  async function shut(from = 0, to = 999) {
    const out = [], flat = LIST.flatMap(([, l], i) => l.map((x, j) => [i, j, x[0]])).slice(from, to), s = $('#still'); if (s) s.remove(); let n = 0;
    const top = e => box(ONE, e).t, name = e => (e.querySelector('.big,.wname') || e).textContent.slice(0, 12);
    for (const [i, j, t] of flat) {
      try { await play(i, j); } catch { continue; } if (!ONE.A) continue; await wait(350);
      for (let g = 0; g < 4; g++) {
        const l = ONE.all('.sheet').filter(e => !/ off/.test(e.className)), e = l.pop(); if (!e || ONE.kb) break; const k = / two/.test(e.className) ? 'close2' : 'close', b = (i + j + g) % 2 ? e.querySelector(`.btns [data-a="${k}"]`) : null, was = name(e), y0 = top(e), under = l.map(q => [q, top(q)]); let y = y0, up = 0, first = null, low = 0;
        (b || ONE.$(`.mask[data-a="${k}"]`)).click(); n++;
        for (const end = performance.now() + 300; performance.now() < end;) { await new Promise(r => requestAnimationFrame(r)); if (!e.isConnected) break; const z = top(e); first ??= z; up = Math.max(up, y - z); y = z; for (const [q, v] of under) if (q.isConnected) low = Math.max(low, Math.abs(top(q) - v)); }
        if (up > 2 || first > y0 + 60) out.push(`✗ ${t}：关「${was}」时又升上来 ${Math.round(up)}，第一下跳到 ${Math.round(first - y0)}`); if (low > 2) out.push(`✗ ${t}：关「${was}」时底下那层动了 ${Math.round(low)}`); await wait(120); if (ONE.all('.sheet').some(q => name(q) === was && q === e)) out.push(`✗ ${t}：「${was}」关不掉`);
      }
    }
    return window.RESULT = { ran: n, bad: out };
  }
  const raw = who => id => fetch(`${API}/api/book/tree?book_id=${id}`, { headers: { 'x-wx-openid': who } }).then(r => r.json()).then(r => r.data);
  const plain = t => JSON.stringify({ ...t, persons: [...t.persons].sort((a, b) => a.person_id - b.person_id) });

  /** 随便点：只点页面上真有的键，每一步查一遍规矩；隔一阵跟数据库里的比一次，两边要一样 */
  async function random(sec = 50, seed = 1, who = 'o-zhiyuan', lean = '') { // lean：多去哪个标签里点，mine 或 feed
    window.RESULT = null; still(); let s = seed; const rnd = n => (s = (s * 48271) % 2147483647) % n, pick = a => a[rnd(a.length)], bad = {}, did = {}, said = {}, no = (t, last) => { bad[t] = bad[t] || last; };
    solo(); offline = false; await fresh(); const a = ONE; await a.open(who); LOGS.length = 0; const from = a.A.b.count, log = [], end = Date.now() + sec * 1000; let steps = 0;
    const put = (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
    while (Date.now() < end) { steps++; let act = ''; const L = a.layer, n0 = a.A.b.count, b0 = a.A.b.info.book_id;
      try {
        if (L.className === 'wxm') { const e = pick([...L.querySelectorAll('.wxb')]); act = '微信:' + e.textContent; e.click(); }
        else if (a.A.at.sheet === 'add' && !a.A.at.two && rnd(4) === 0) { act = 'addSave'; const chip = [...L.querySelectorAll('.chip[data-a^="addRel:"]')]; if (chip.length && !L.querySelector('.chip.on[data-a^="addRel:"]')) { pick(chip).click(); await wait(30); } // 认真填一个，存得进去
          const rk = L.querySelector('[data-a=addRank]'); if (rk) { rk.click(); await wait(30); const free = a.all('.sheet.two .rk:not(.no)'); pick(free.slice(0, 5)).click(); await wait(240); } const nm = a.$('.sheet:not(.two) #f-name input'); put(nm, nm.value.slice(0, 2) + pick([...'国芳平涛敏静丽强磊洋艳勇军杰娟超明刚']) + pick([...'宁安康泰和顺祥瑞'])); const tl = a.$('.sheet:not(.two) #f-tel input'); if (tl) put(tl, ''); await wait(20); a.$('.sheet:not(.two) [data-a=addSave]').click(); }
        else if (L.className.includes('sheet')) { const r = rnd(12), ins = [...L.querySelectorAll('input,textarea')], wh = L.querySelector('.wh'), save = L.querySelector('[data-a=addSave],[data-a=edSave],[data-a=graveSave],[data-a=ziSave],[data-a=moveSave],[data-a=hallSave],[data-a=surSave],[data-a=sayGo],[data-a=riteSave]'), keys = [...L.querySelectorAll('[data-a]')].filter(e => !/^(no|terms|keep|outGo|cardSave)$/.test(e.dataset.a.split(':')[0]) && !/INPUT|TEXTAREA/.test(e.tagName));
          if (ins.length && r < 4) { const e = pick(ins), id = (e.closest('.fld') || {}).id || '话'; act = '填' + id; put(e, id === 'f-tel' ? pick(['', '1380000', '13800001111', '13900002222', 'abc']) : id === 'f-bio' ? pick(['', '在青岛教书', '老实人，'.repeat(40)]) : id === 'f-vill' ? pick(['', '张家庄', '李家沟']) : pick(['张', '张志', '张小雨', '王', '王秀兰', '张志远', 'a', '张@', '张一二三四五六七', '', '赵']) + pick(['', '国', '芳', '平', '涛'])); }
          else if (wh && r < 8) { act = '转滚轮'; a.A.wheel(a.A.at.two, [...wh.querySelectorAll('.wcol')].map(c => rnd(c.children.length))); }
          else if (save && r < 7) { act = save.dataset.a; save.click(); }
          else if (r === 11) { act = '点外面'; a.A.tap(a.A.at.two ? 'close2' : 'close'); }
          else { const e = pick(keys); act = e.dataset.a; e.click(); } }
        else if (lean && a.A.at.tab !== lean && a.key('tab:' + lean) && rnd(3)) { act = 'tab:' + lean; a.key(act).click(); }
        else { const r = rnd(11); if (a.A.at.tab === 'tree' && r === 10) { act = '拖和缩放'; await roam(a, 2, () => rnd(1000) / 1000); } else if (a.A.at.tab === 'tree' && r < 4 && a.A.T.L.plus.length) { const T = a.A.T, q = pick(T.L.plus); act = `＋${q.dir}:${(a.A.b.byId[q.id] || {}).name}`; T.on1({ t: 'tap', x: q.x * T.cam.s + T.cam.tx, y: q.y * T.cam.s + T.cam.ty, ...T.cam }); await wait(620); } else if (a.A.at.tab === 'tree' && r < 7) { const p = pick(a.A.T.L.cards).p; act = '看:' + p.name; a.A.H.show(p.person_id); } else { const e = pick([...L.querySelectorAll('.page [data-a]')]); act = e.dataset.a; e.click(); } }
      } catch (e) { LOGS.push(e.message); }
      await wait(rnd(3) ? 30 : 240); await until(() => !a.A.at.busy, '一直转，没回来', 14000).catch(e => LOGS.push(e.message)); await wait(20);
      log.push(act + (a.toast ? `（${a.toast.slice(0, 16)}）` : '')); if (log.length > 9) log.shift(); const l = log.join(' → '); did[act.split(':')[0].slice(0, 8)] = (did[act.split(':')[0].slice(0, 8)] || 0) + 1; if (a.toast) said[a.toast.replace(/\d+/g, 'N').replace(/[张王赵李周许]\S{1,8}?(?=（|已|的|是|下|真|比|小|大)/g, 'X')] = 1;
      if (!a.A.b) { no('被踢出去了', l); break; } if (a.A.b.info.book_id === b0 && Math.abs(a.A.b.count - n0) > 2) no('人数一下变太多', l); if (a.A.b.info.book_id === b0 && a.A.b.count !== n0 && !/^(addSave|twinNo|delGo)/.test(act)) no('没点添加、删除，人数却变了：' + act, l);
      [...LOGS.splice(0), ...all(a)].forEach(x => no(x, l));
      if (steps % 12 === 0) { const t = await raw(who)(a.A.b.info.book_id); if (plain(t) !== plain(a.A.b.raw)) { const P = new Map(a.A.b.raw.persons.map(p => [p.person_id, p])), d = t.persons.find(p => JSON.stringify(P.get(p.person_id)) !== JSON.stringify(p)); no('手里的跟数据库里的不一样：' + (d ? d.name + JSON.stringify(Object.keys(d).filter(k => JSON.stringify(d[k]) !== JSON.stringify((P.get(d.person_id) || {})[k]))) : '人数'), l); } } }
    return window.RESULT = { who, seed, steps, from, to: a.A.b && a.A.b.count, bad, did, said: Object.keys(said) };
  }

  /** 填错了能改回来：每样改一次、再改回去，数据要跟一开始一模一样 */
  async function undo() {
    still(); solo(); offline = false; await fresh(); const a = ONE, out = []; await a.open('o-zhiyuan'); const id = a.A.b.info.book_id, get = raw('o-zhiyuan'), first = plain(await get(id));
    const same = async t => { await wait(60); const now = plain(await get(id)); if (now !== first) out.push(t + '：改回来以后跟一开始不一样'); if (plain(a.A.b.raw) !== now) out.push(t + '：手里的跟数据库里的不一样'); };
    const ed = async (name, f) => { await a.card(name); await a.tap('编辑'); await until(() => a.$('#f-bio textarea'), '生平没取回来'); await f(); await a.tap('保存'); if (a.A.at.sheet === 'sure') await a.tap('是，过世了'); await a.see('已保存'); await a.shut(); };
    const back = async (t, name, one, two, name2 = name) => { try { await ed(name, one); if (plain(a.A.b.raw) === first) out.push(t + '：没改成'); await ed(name2, two); await same(t); } catch (e) { out.push(t + '：' + e.message); await a.shut(); } };
    const day = async (k, ...v) => { await a.tap('edDay:' + k); await wait(240); await a.roll(...v); await a.tap('确定'); await wait(240); };
    await back('名字', '张志红', () => a.type('name', '张志虹'), () => a.type('name', '张志红'), '张志虹');
    await back('性别', '张志红', () => a.tap('男'), () => a.tap('女'));
    await back('老几', '张志红', async () => { await a.tap('edRank'); await wait(240); await a.tap('老四'); await wait(240); }, async () => { await a.tap('edRank'); await wait(240); await a.tap('老二'); await wait(240); });
    await back('出生日期', '张志红', () => day('b', '1990', '不', '不'), () => day('b', '1989', '5', '25'));
    await back('标已故', '张建国', () => a.tap('已故'), () => a.tap('在世'));
    await back('认领过的标已故', '张建军', () => a.tap('已故'), () => a.tap('在世'));
    await back('手机号', '王秀兰', () => a.type('tel', ''), () => a.type('tel', '13905368820'));
    await back('现住址', '张志红', async () => { await a.tap('edPlace:live'); await wait(240); await a.roll('山东省', '青岛市', '市南区'); await a.tap('确定'); await wait(240); }, async () => { await a.tap('edPlace:live'); await wait(240); await a.roll('不选'); await a.tap('确定'); await wait(240); });
    await back('籍贯', '许静', async () => { await a.tap('edPlace:native'); await wait(240); await a.roll('山东省', '潍坊市', '临朐县', '五井镇'); await a.tap('确定'); await wait(240); }, async () => { await a.tap('edPlace:native'); await wait(240); await a.roll('山东省', '青岛市', '市南区', '不选'); await a.tap('确定'); await wait(240); });
    const add = async (t, f, name) => { try { await f(); await a.see('已添加'); await a.shut(); await a.card(name); await a.tap('编辑'); await a.tap('删除' + name); await wait(200); await a.tap('删除'); await a.see('已删除'); await same(t); } catch (e) { out.push(t + '：' + e.message); await a.shut(); } };
    const nth = async n => { await a.tap('addRank'); await wait(240); await a.tap(n); await wait(240); };
    await add('加弟弟再删', async () => { await a.plus('left', '张志远'); await a.tap('兄弟'); await nth('老三'); await a.type('name', '张志刚'); await a.tap('添加'); }, '张志刚');
    await add('加孩子再删', async () => { await a.card('张志红'); await a.tap('＋ 添加家人'); await wait(200); await a.tap('addTo:' + a.person('张志红').person_id + ':mate'); await a.type('name', '高远'); await a.tap('添加'); }, '高远');
    await add('往上加一代再删', async () => { await a.tap('全族'); await a.plus('up', '张德厚'); await a.tap('父亲'); await nth('老大'); await a.type('name', '张守义'); await a.tap('添加'); }, '张守义');
    // 第二块的：头像、照片、墓地、族谱的几样、管理员。详情里的东西不在树上，单独比
    const detail = async n => JSON.stringify(await fetch(`${API}/api/person/detail?person_id=${a.person(n).person_id}`, { headers: { 'x-wx-openid': 'o-zhiyuan' } }).then(r => r.json()).then(r => r.data));
    const pair = async (t, n, one, two) => { try { const was = n && await detail(n); await one(); await a.shut(); const mid = plain(await get(id)) !== first || n && await detail(n) !== was; if (!mid) out.push(t + '：没改成'); await two(); await a.shut(); if (n && await detail(n) !== was) out.push(t + '：详情里没改回来'); await same(t); } catch (e) { out.push(t + '：' + e.message); await a.shut(); await a.shut(); } };
    const see = async n => { await a.card(n); await until(() => a.text.includes('生平简介') && !a.text.includes('…'), '详情没取回来'); };
    await pair('头像', '张建军', async () => { await see('张建军'); await a.tap('face'); await shoot(a); await a.see('头像'); }, async () => { await see('张建军'); await a.tap('face'); await wait(240); await a.tap('去掉'); await a.see('去掉'); await wait(200); });
    await pair('照片', '张建国', async () => { await see('张建国'); await a.tap('shotAdd'); await shoot(a); await a.see('加了 2 张'); }, async () => { for (let i = 0; i < 2; i++) { await see('张建国'); await until(() => a.$('.pici'), '照片没出来'); await a.tap('shot:0'); await wait(240); await a.tap('去掉'); await a.see('照片去掉了'); await wait(200); await a.shut(); } });
    await pair('墓地', '李淑贞', async () => { await see('李淑贞'); await a.tap('grave'); await a.tap('graveSame'); await a.tap('保存'); await a.see('墓地存好了'); }, async () => { await see('李淑贞'); await a.tap('grave'); await a.tap('修改'); await wait(200); for (const k of ['place', 'way', 'around', 'built']) await a.type(k, ''); await a.tap('graveFace'); await wait(240); await a.tap('不清楚'); await wait(240); await a.tap('gvTile'); await wait(240); await a.tap('去掉'); await wait(240); await a.tap('graveNo'); await a.tap('保存'); await a.see('去掉了'); });
    const book1 = async (key, f) => { await a.tap('tab:mine'); await a.tap('字辈和记录'); await wait(200); await a.tap(key); await wait(200); await f(); await wait(200); };
    const word = (key, y, one, two, save) => [() => book1(key, async () => { await a.type(y, one); await a.tap(save); }), () => book1(key, async () => { await a.type(y, two); await a.tap(save); })];
    await pair('堂号', '', ...word('hall', 'hall', '百忍堂', '清河堂', 'hallSave')); await pair('族谱的姓', '', ...word('sur', 'sur', '章', '张', 'surSave'));
    const zi = t => () => book1('zi', async () => { await a.tap('ziEdit'); await wait(200); await a.type('words', t); await a.tap('ziSave'); await wait(200); }); await pair('字辈表', '', zi('德永建？宏家'), zi('德永建志宏家传忠孝远'));
    await pair('迁徙记录', '', () => book1('moves', async () => { await a.tap('move:'); await wait(200); await a.type('when', '1931 年'); await a.type('route', '张家庄 → 济南'); await a.tap('moveSave'); await wait(200); }), () => book1('moves', async () => { await a.tap('move:1'); await wait(200); await a.tap('moveDel'); await wait(200); }));
    const adm = t => async () => { await see('张建军'); await a.tap('编辑'); await until(() => a.$('#f-bio textarea'), '生平没取回来'); await a.tap(t); await wait(200); await a.tap('admGo'); await wait(200); }; await pair('管理员', '', adm('设为管理员'), adm('取消管理员')); await a.tap('tab:tree');
    return window.RESULT = out;
  }
  /** 调接口的先后，跟序列图一步步对。有几处是同时发的，先后不算 */
  async function order() {
    still(); solo(); offline = false; const a = ONE, out = [], calls = [], real = window.fetch, N = { 'user/me': '3.1', 'user/register': '3.2', 'user/update': '3.3', 'book/create': '4.1', 'book/tree': '4.2', 'book/check-name': '6.3', 'person/claim': '6.1', 'book/find': '6.4', 'apply/add': '6.5', 'apply/list': '6.6', 'apply/handle': '6.7' };
    window.fetch = (u, o) => { const k = String(u).match(/\/api\/([\w/-]+)/); if (k && k[1] !== 'stat/home') calls.push(N[k[1]] || k[1]); // 启动页的家庭数（9.4）跟别的同时取，不排先后
      return real(u, o); };
    const want = async (t, f, ...w) => { await fresh(); calls.length = 0; try { await f(); await wait(250); const got = calls.join(' '); if (!w.includes(got)) out.push(`${t}：应该是 ${w[0]}，实际是 ${got}`); } catch (e) { out.push(t + '：' + e.message); } };
    await want('图一 · 已认领的打开', () => a.open('o-zhiyuan'), '3.1 4.2 6.6');
    await want('图一 · 没注册的打开', () => a.open('o-liming'), '3.1');
    await want('图一 · 注册，没查到', async () => { await reg(a, 'o-liming'); await a.see('家里有人建过'); }, '3.1 3.2 3.1');
    await want('图一 · 建谱', () => build(a), '3.1 3.2 3.1 4.1 3.1 4.2 6.6'); // 4.1 后面多取一次 3.1：以后切换族谱要用，跟 4.2 同时发
    await want('图一 · 手机号录过', async () => { await reg(a, 'o-jianguo'); await a.type('name', '张建国'); await a.tap('确定'); await a.see('认领好了'); }, '3.1 3.2 3.1 6.3 6.1 3.1 4.2 6.6');
    let q; await fresh(); q = await cardOf(a, '张志明'); const card = (t, who, f, ...w) => (async () => { calls.length = 0; try { await f(); await wait(250); if (!w.includes(calls.join(' '))) out.push(`${t}：应该是 ${w[0]}，实际是 ${calls.join(' ')}`); } catch (e) { out.push(t + '：' + e.message); } })();
    await card('图三 · 已经在这本里', 'o-xujing', () => a.open('o-xujing', q), '3.1 4.2 6.6');
    await card('图三 · 没找到名字', 'o-zhiming', async () => { await join(a, 'o-zhiming', q, '张志民'); await a.see('没有找到'); }, '3.1 3.2 3.1 6.3');
    await card('图三 · 认领', 'o-zhiming', async () => { await join(a, 'o-zhiming', q, '张志明'); await a.see('认领好了'); }, '3.1 6.3 6.1 3.1 4.2 6.6'); // 上一条已经注册过
    await want('图二 · 没找到', () => find(a, '张志明', '王五'), '3.1 3.2 3.1 6.4');
    await want('图二 · 申请', () => ask(a), '3.1 3.2 3.1 6.4 3.3 6.5 3.1');
    calls.length = 0; await a.open('o-jianjun'); await a.see('有人申请认领'); await a.tap('不清楚'); await wait(300); if (calls.join(' ') !== '3.1 4.2 6.6') out.push('图二 · 不清楚：' + calls.join(' '));
    calls.length = 0; await a.open('o-zhiyuan'); await a.see('有人申请认领'); await a.tap('是他'); await a.see('加入族谱了'); await wait(200); if (calls.join(' ') !== '3.1 4.2 6.6 6.7 4.2') out.push('图二 · 是他：' + calls.join(' '));
    calls.length = 0; await a.open('o-zhiming'); await wait(200); if (calls.join(' ') !== '3.1 4.2 6.6' || a.A.b.self.name !== '张志明') out.push('图二 · 同意以后打开：' + calls.join(' '));
    window.fetch = real; return window.RESULT = out;
  }
  /** 三个标签连着乱点、中途拖一下：停下来以后，只剩一张图、全显出来、镜头跟手里记的一样；顺便量动画里一帧多久 */
  async function tabs(sec = 20, seed = 1, who = 'o-chen') {
    window.RESULT = null; $('#still')?.remove(); let s = seed; const rnd = n => (s = (s * 48271) % 2147483647) % n, bad = new Set(), gaps = []; solo(); await fresh(); const a = ONE; await a.open(who); LOGS.length = 0; let on = true, last = 0; const tick = t => { if (last) gaps.push(t - last); last = t; if (on) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    const end = Date.now() + sec * 1000; let n = 0;
    while (Date.now() < end) { const log = []; for (let k = 1 + rnd(4); k--;) { const m = ['home', 'all', 'hang'][rnd(3)]; log.push(m); a.A.tap('mode:' + m); await wait([0, 30, 120, 300, 700][rnd(5)]); if (!rnd(5)) { log.push('拖'); await roam(a, 1, () => rnd(1000) / 1000); } } n++; await wait(1500);
      const T = a.A.T, op = e => +getComputedStyle(e).opacity, big = [1, 2].map(i => op(a.$('#b' + i))), g = a.$('#band'), m = new DOMMatrix(getComputedStyle(g).transform), no = t => bad.add(`${t}（${log.join(' → ')}）`);
      if (big.filter(o => o === 1).length !== 1 || big.some(o => o > 0 && o < 1)) no('停下来以后画面不对：' + big); if (op(g) !== 1) no('左边那一栏没显全'); if (Math.abs(m.a - T.cam.s) > .002 || Math.abs(m.f - T.cam.ty) > 1) no(`镜头对不上 ${m.a.toFixed(3)},${m.f.toFixed(1)} / ${T.cam.s.toFixed(3)},${T.cam.ty.toFixed(1)}`); LOGS.splice(0).forEach(no); tree(T).forEach(no); }
    on = false; gaps.sort((x, y) => x - y); return window.RESULT = { rounds: n, bad: [...bad], frame: { mid: gaps[gaps.length >> 1], p95: gaps[Math.floor(gaps.length * .95)], max: gaps[gaps.length - 1] } };
  }
  return { shut, tabs, scenes, every, random, undo, order, look, book, tree, all, still };
})();
