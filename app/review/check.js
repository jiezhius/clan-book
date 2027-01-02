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
    return [...new Set(bad)];
  };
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
    for (const [i, j, t] of flat) { LOGS.length = 0; const bad = []; try { if (!await play(i, j)) bad.push(`结果不对：${ONE.text.slice(0, 90)}｜${ONE.toast}`); } catch (e) { bad.push(e.message); } bad.push(...LOGS, ...all(ONE), ...all(TWO)); if (bad.length) out.push(`✗ ${t}：${bad.join('；')}`); }
    return window.RESULT = { ran: flat.length, bad: out };
  }
  /** 三种屏幕都走一遍，结果在 window.RESULT；跑在后台，不用等 */
  async function every(from = 0, to = 999, which = [0, 1, 2]) { const all = {}; window.DONE = null; for (const k of [...document.querySelectorAll('#size button')].filter((_, i) => which.includes(i))) { size = k.dataset.s.split(',').map(Number); const r = await scenes(from, to); all[k.textContent] = r; window.PART = all; } size = [390, 844, 47, 34]; return window.DONE = all; }
  const raw = who => id => fetch(`${API}/api/book/tree?book_id=${id}`, { headers: { 'x-wx-openid': who } }).then(r => r.json()).then(r => r.data);
  const plain = t => JSON.stringify({ ...t, persons: [...t.persons].sort((a, b) => a.person_id - b.person_id) });

  /** 随便点：只点页面上真有的键，每一步查一遍规矩；隔一阵跟数据库里的比一次，两边要一样 */
  async function random(sec = 50, seed = 1, who = 'o-zhiyuan') {
    window.RESULT = null; still(); let s = seed; const rnd = n => (s = (s * 48271) % 2147483647) % n, pick = a => a[rnd(a.length)], bad = {}, did = {}, said = {}, no = (t, last) => { bad[t] = bad[t] || last; };
    solo(); offline = false; await dev('/dev/reset', 'POST'); const a = ONE; await a.open(who); LOGS.length = 0; const from = a.A.b.count, log = [], end = Date.now() + sec * 1000; let steps = 0;
    const put = (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
    while (Date.now() < end) { steps++; let act = ''; const L = a.layer, n0 = a.A.b.count, b0 = a.A.b.info.book_id;
      try {
        if (L.className === 'wxm') { const e = pick([...L.querySelectorAll('.wxb')]); act = '微信:' + e.textContent; e.click(); }
        else if (a.A.at.sheet === 'add' && !a.A.at.two && rnd(4) === 0) { act = 'addSave'; const chip = [...L.querySelectorAll('.chip[data-a^="addRel:"]')]; if (chip.length && !L.querySelector('.chip.on[data-a^="addRel:"]')) { pick(chip).click(); await wait(30); } // 认真填一个，存得进去
          const rk = L.querySelector('[data-a=addRank]'); if (rk) { rk.click(); await wait(30); const free = a.all('.sheet.two .rk:not(.no)'); pick(free.slice(0, 5)).click(); await wait(240); } const nm = a.$('.sheet:not(.two) #f-name input'); put(nm, nm.value.slice(0, 2) + pick([...'国芳平涛敏静丽强磊洋艳勇军杰娟超明刚']) + pick([...'宁安康泰和顺祥瑞'])); const tl = a.$('.sheet:not(.two) #f-tel input'); if (tl) put(tl, ''); await wait(20); a.$('.sheet:not(.two) [data-a=addSave]').click(); }
        else if (L.className.includes('sheet')) { const r = rnd(12), ins = [...L.querySelectorAll('input,textarea')], wh = L.querySelector('.wh'), save = L.querySelector('[data-a=addSave],[data-a=edSave]'), keys = [...L.querySelectorAll('[data-a]')].filter(e => !/^(no|terms|keep)$/.test(e.dataset.a.split(':')[0]) && !/INPUT|TEXTAREA/.test(e.tagName));
          if (ins.length && r < 4) { const e = pick(ins), id = e.closest('.fld').id; act = '填' + id; put(e, id === 'f-tel' ? pick(['', '1380000', '13800001111', '13900002222', 'abc']) : id === 'f-bio' ? pick(['', '在青岛教书', '老实人，'.repeat(40)]) : id === 'f-vill' ? pick(['', '张家庄', '李家沟']) : pick(['张', '张志', '张小雨', '王', '王秀兰', '张志远', 'a', '张@', '张一二三四五六七', '', '赵']) + pick(['', '国', '芳', '平', '涛'])); }
          else if (wh && r < 8) { act = '转滚轮'; a.A.wheel(a.A.at.two, [...wh.querySelectorAll('.wcol')].map(c => rnd(c.children.length))); }
          else if (save && r < 7) { act = save.dataset.a; save.click(); }
          else if (r === 11) { act = '点外面'; a.A.tap(a.A.at.two ? 'close2' : 'close'); }
          else { const e = pick(keys); act = e.dataset.a; e.click(); } }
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
    still(); solo(); offline = false; await dev('/dev/reset', 'POST'); const a = ONE, out = []; await a.open('o-zhiyuan'); const id = a.A.b.info.book_id, get = raw('o-zhiyuan'), first = plain(await get(id));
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
    return window.RESULT = out;
  }
  /** 调接口的先后，跟序列图一步步对。有几处是同时发的，先后不算 */
  async function order() {
    still(); solo(); offline = false; const a = ONE, out = [], calls = [], real = window.fetch, N = { 'user/me': '3.1', 'user/register': '3.2', 'user/update': '3.3', 'book/create': '4.1', 'book/tree': '4.2', 'book/check-name': '6.3', 'person/claim': '6.1', 'book/find': '6.4', 'apply/add': '6.5', 'apply/list': '6.6', 'apply/handle': '6.7' };
    window.fetch = (u, o) => { const k = String(u).match(/\/api\/([\w/-]+)/); if (k) calls.push(N[k[1]] || k[1]); return real(u, o); };
    const want = async (t, f, ...w) => { await dev('/dev/reset', 'POST'); calls.length = 0; try { await f(); await wait(250); const got = calls.join(' '); if (!w.includes(got)) out.push(`${t}：应该是 ${w[0]}，实际是 ${got}`); } catch (e) { out.push(t + '：' + e.message); } };
    await want('图一 · 已认领的打开', () => a.open('o-zhiyuan'), '3.1 4.2 6.6');
    await want('图一 · 没注册的打开', () => a.open('o-liming'), '3.1');
    await want('图一 · 注册，没查到', async () => { await reg(a, 'o-liming'); await a.see('家里有人建过'); }, '3.1 3.2 3.1');
    await want('图一 · 建谱', () => build(a), '3.1 3.2 3.1 4.1 3.1 4.2 6.6'); // 4.1 后面多取一次 3.1：以后切换族谱要用，跟 4.2 同时发
    await want('图一 · 手机号录过', async () => { await reg(a, 'o-jianguo'); await a.type('name', '张建国'); await a.tap('确定'); await a.see('认领好了'); }, '3.1 3.2 3.1 6.3 6.1 3.1 4.2 6.6');
    let q; await dev('/dev/reset', 'POST'); q = await cardOf(a, '张志明'); const card = (t, who, f, ...w) => (async () => { calls.length = 0; try { await f(); await wait(250); if (!w.includes(calls.join(' '))) out.push(`${t}：应该是 ${w[0]}，实际是 ${calls.join(' ')}`); } catch (e) { out.push(t + '：' + e.message); } })();
    await card('图三 · 已经在这本里', 'o-xujing', () => a.open('o-xujing', q), '3.1 4.2 6.6');
    await card('图三 · 没找到名字', 'o-zhiming', async () => { await join(a, 'o-zhiming', q, '张志民'); await a.see('没有找到'); }, '3.1 3.2 3.1 6.3');
    await card('图三 · 认领', 'o-zhiming', async () => { await join(a, 'o-zhiming', q, '张志明'); await a.see('认领好了'); }, '3.1 6.3 6.1 3.1 4.2 6.6'); // 上一条已经注册过
    await want('图二 · 没找到', () => find(a, '张志明', '王五'), '3.1 3.2 3.1 6.4');
    await want('图二 · 申请', () => ask(a), '3.1 3.2 3.1 6.4 3.3 6.5 3.1');
    calls.length = 0; await a.open('o-jianjun'); await a.see('有人申请认领'); await a.tap('不清楚'); await wait(300); if (calls.join(' ') !== '3.1 4.2 6.6') out.push('图二 · 不清楚：' + calls.join(' '));
    calls.length = 0; await a.open('o-zhiyuan'); await a.see('有人申请认领'); await a.tap('是他'); await a.see('能进来了'); await wait(200); if (calls.join(' ') !== '3.1 4.2 6.6 6.7 4.2') out.push('图二 · 是他：' + calls.join(' '));
    calls.length = 0; await a.open('o-zhiming'); await wait(200); if (calls.join(' ') !== '3.1 4.2 6.6' || a.A.b.self.name !== '张志明') out.push('图二 · 同意以后打开：' + calls.join(' '));
    window.fetch = real; return window.RESULT = out;
  }
  return { scenes, every, random, undo, order, look, book, tree, all, still };
})();
