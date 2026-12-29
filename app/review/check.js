// 自动检查。CHECK.scenes()：每条场景在现在这种屏幕上过一遍；CHECK.random(秒)：像一个乱点的用户，只点页面上真有的键，每一步都查规矩。结果都在 window.RESULT
window.CHECK = (() => {
  const errs = []; window.addEventListener('error', e => errs.push(e.message)); window.addEventListener('unhandledrejection', e => errs.push(String(e.reason && e.reason.message || e.reason)));
  const all = s => [...document.querySelectorAll('#ph ' + s)], ph = () => document.getElementById('ph');
  const box = e => { const r = e.getBoundingClientRect(), p = document.querySelector('#ph .app').getBoundingClientRect(), z = p.width / size[0]; return { l: (r.left - p.left) / z, t: (r.top - p.top) / z, r: (r.right - p.left) / z, b: (r.bottom - p.top) / z }; };
  // 画面：弹框没出屏幕，键盘没挡住正在填的那一行，字没被截断，没有漏出来的 undefined
  const look = () => {
    const bad = [], [w, h, top] = size, kb = document.querySelector('#ph .fakekb'), low = h - (kb ? kb.offsetHeight : 0);
    for (const s of all('.sheet')) { if (s.className.includes(' off')) continue; const r = box(s), n = s.querySelector('.big').textContent; if (r.t < top) bad.push(`「${n}」顶到状态栏`); if (r.b > low + 1 && !s.className.includes('two')) bad.push(`「${n}」下边露不出来`); const bs = s.querySelector('.btns'); if (bs && box(bs).b > low + 1) bad.push(`「${n}」的键被挡住`); const m = s.querySelector('.body'); if (m.clientHeight < 90 && m.scrollHeight > m.clientHeight + 1) bad.push(`「${n}」中间只剩一条缝`); }
    const f = document.activeElement; if (kb && f && f.tagName === 'INPUT') { const r = box(f), b = box(f.closest('.body')); if (r.b > low || r.t < b.t - 1 || r.b > b.b + 1) bad.push(`正在填的「${f.placeholder}」看不全`); }
    for (const e of all('.app *')) { if (e.children.length || !e.textContent || e.closest('.wcol,.fakekb')) continue; if (/undefined|NaN|\[object/.test(e.textContent)) bad.push('漏出来的字：' + e.textContent); if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow === 'hidden') bad.push('字没显示全：' + e.textContent); const r = box(e); if (r.r > w + 1 && r.l < w && !e.closest('.bandw')) bad.push('伸出屏幕右边：' + e.textContent); }
    return bad;
  };
  // 族谱：人不会少，辈分、父母、配偶都对得上，长幼跟年份不打架，卡片不重叠
  const book = b => {
    const bad = [], P = b.people;
    for (const p of P) { const d = p.father && b.byId[p.father], m = b.mate(p); if (p.father && !d) bad.push(p.name + ' 的父亲不见了'); if (d && d.gen !== p.gen - 1) bad.push(p.name + ' 辈分不对'); if (m && m.gen !== p.gen) bad.push(p.name + ' 跟配偶不同辈'); if (m && b.mate(m) !== p) bad.push(p.name + ' 的配偶不是互相的'); if (m && m.g === p.g) bad.push(p.name + ' 跟配偶性别一样');
      if (d && d.b && p.b && p.b - d.b < 12) bad.push(`${p.name} 跟父亲只差 ${p.b - d.b} 岁`); const ys = b.kids(p).filter(k => k.b).map(k => k.b); if (ys.some((y, i) => i && y < ys[i - 1])) bad.push(p.name + ' 的孩子长幼反了'); }
    if (new Set(P.map(p => p.id)).size !== P.length) bad.push('有人重复'); return bad;
  };
  const tree = T => { const bad = [], c = T.L.cards.map(q => T.L.at[q.id || q.p?.id || q]).filter(Boolean), at = Object.values(T.L.at); if (T.mode === 'all' && at.length !== T.b.people.length) bad.push(`树上 ${at.length} 人，谱里 ${T.b.people.length} 人`); const by = {}; at.forEach(k => (by[k.y] = by[k.y] || []).push(k.x)); for (const y in by) { by[y].sort((a, b) => a - b); if (by[y].some((x, i) => i && x - by[y][i - 1] < 70)) bad.push('卡片叠在一起'); } return bad; };

  const still = () => { if (document.getElementById('still')) return; const s = document.createElement('style'); s.id = 'still'; s.textContent = '#ph *{animation:none!important;transition:none!important}'; document.head.append(s); }; // 面板在后台时画得很慢，动画走不完会误报
  async function scenes() { const out = []; window.RESULT = null; still(); for (const [g, l] of LIST) for (const x of l) { errs.length = 0; try { await boot(); await x[2](); await wait(650); if (x[3] && !x[3]()) errs.push('结果不对'); } catch (e) { errs.push(e.message); } const bad = [...errs, ...look(), ...book(A.b), ...tree(A.T)]; out.push((bad.length ? '✗ ' : '✓ ') + x[0] + (bad.length ? '：' + bad.join('；') : '')); } return window.RESULT = out; }

  async function random(sec = 45, seed = 1) {
    window.RESULT = null; still(); let s = seed; const rnd = n => (s = (s * 48271) % 2147483647) % n, pick = a => a[rnd(a.length)], bad = {}, did = {}, no = (t, last) => { bad[t] = bad[t] || last; }; let added = 0, refused = {}, steps = 0; const end = Date.now() + sec * 1000;
    await boot(); errs.length = 0; const save = A.b.count; let ids = A.b.people.map(p => p.id), log = [];
    while (Date.now() < end) { steps++; let act = ''; const n0 = A.b.count, open = all('.sheet').filter(e => !e.className.includes(' off'));
      try {
        if (!open.length) { const r = rnd(10); if (r < 6) { const q = pick(A.T.L.plus); act = `＋${q.dir}:${q.id}`; press(q.dir, q.id); await wait(620); } else if (r < 8) { act = 'who'; A.tap('who:' + pick(A.b.people).id); await wait(20); } else { const e = pick(all('.page [data-a]')); act = e.dataset.a; e.click(); await wait(30); } }
        else { const top = open[open.length - 1], keys = [...top.querySelectorAll('[data-a]')].filter(e => !['no', 'face', 'copy'].includes(e.dataset.a) && e.tagName !== 'INPUT'), name = top.querySelector('#f-name input'), wh = top.querySelector('.wh'); const r = rnd(10);
          if (name && r < 3) { act = '填姓名'; name.value = pick(['李', '李建', '李小雨', '王', '王秀兰', '李明', 'a', '李@', '李一二三四五六七', '']) + pick(['', '国', '芳', '平', '涛']); name.dispatchEvent(new Event('input')); }
          else if (name && r < 4 && top.querySelector('#f-tel input')) { act = '填手机号'; const t = top.querySelector('#f-tel input'); t.value = pick(['', '1380000', '13800001111', 'abc']); t.dispatchEvent(new Event('input')); }
          else if (wh && r < 6) { act = '转滚轮'; const cs = [...wh.querySelectorAll('.wcol')]; A.wheel(cs.length > 1 ? 'day' : 'pos', cs.map(c => rnd(c.children.length))); }
          else if (name && r < 7) { act = 'save'; top.querySelector('[data-a=save]').click(); }
          else { const e = pick(keys); act = e.dataset.a; e.click(); } await wait(rnd(4) ? 12 : 240); }
      } catch (e) { errs.push(e.message); }
      log.push(act); if (log.length > 9) log.shift(); const L = log.join(' → '); did[act.split(':')[0]] = (did[act.split(':')[0]] || 0) + 1; const t = all('.toast')[0], say = t ? t.textContent : ''; if (/^save|twinNo/.test(act)) { if (A.b.count > n0) added++; else refused[say.replace(/[\d]+/g, 'N')] = 1; } else if (A.b.count !== n0) no('没点添加，人数却变了', L);
      if (A.b.count - n0 > 1) no('一次加了不止一个', L); const now = new Set(A.b.people.map(p => p.id)); if (ids.some(i => !now.has(i))) no('有人不见了', L); ids = [...now];
      [...errs.splice(0), ...book(A.b), ...tree(A.T), ...look()].forEach(x => no(x, L)); if (all('.sheet').filter(e => !/ off| two/.test(e.className)).length > 1) no('两个弹框叠着', L); }
    return window.RESULT = { steps, added, from: save, to: A.b.count, bad, refused: Object.keys(refused), did };
  }
  return { scenes, random, look, book, tree };
})();
