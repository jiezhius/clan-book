// 需求文档、技术文档两个网页共用：去读上一层的 md，排好版，按章、按节切换。文档内容只在 md 里，改内容不用动这里
// 改了这个文件或 reader.css，两个网页里引用它们的 ?v= 都要加一，不然外网有十分钟是新旧混着的
const slug = t => t.replace(/\[(.*?)\]\(.*?\)/g, '$1').trim().toLowerCase().replace(/[^\p{L}\p{N}_\- ]/gu, '').replace(/ /g, '-');
// 两份文档之间互相引用，跳到对方的网页（新开一页）；同一份里的 #xx 就在本页跳
const link = (m, t, u) => { if (u[0] === '#') return `<a href="${u}">${t}</a>`; const h = /^http/.test(u) ? u : '../' + u.replace(/^(requirements|tech-design)\.md/, '$1/'); return `<a target="_blank" href="${h}">${t}</a>`; };
const inl = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\\\*/g, '&#42;').replace(/!\[(.*?)\]\((.*?)\)/g, '<img alt="$1" src="../$2">').replace(/\[(.*?)\]\((.*?)\)/g, link).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/~~(.+?)~~/g, '<s>$1</s>').replace(/`(.+?)`/g, (m, c) => `<code${c.length > 60 ? ' class="long"' : ''}>${c}</code>`);
const LI = /^(\s*)(-|\d+\.) (.*)/, row = (l, g) => `<tr>${l.trim().slice(1, -1).split('|').map(x => `<${g}>${inl(x.trim())}</${g}>`).join('')}</tr>`;
// 一行行往下认：代码块、标题、引用、表格、能套着写的列表、普通段落
function md(L) { let o = '', i = 0; while (i < L.length) { const l = L[i], h = l.match(/^(#+) (.*)/), m = l.match(LI);
  if (!l.trim()) i++;
  else if (/^\s*```/.test(l)) { const c = []; while (++i < L.length && !/^\s*```/.test(L[i])) c.push(L[i]); i++; o += `<pre>${c.join('\n').replace(/&/g, '&amp;').replace(/</g, '&lt;')}</pre>`; }
  else if (h) { o += `<h${h[1].length} id="${slug(h[2])}">${inl(h[2])}</h${h[1].length}>`; i++; }
  else if (/^-{3,}\s*$/.test(l)) { o += '<hr>'; i++; }
  else if (l[0] === '>') { const c = []; while (i < L.length && L[i][0] === '>') c.push(inl(L[i++].slice(1))); o += `<blockquote>${c.join('<br>')}</blockquote>`; }
  else if (/^\s*\|/.test(l)) { const c = []; while (i < L.length && /^\s*\|/.test(L[i])) c.push(L[i++]); o += `<table>${row(c[0], 'th')}${c.slice(2).map(x => row(x, 'td')).join('')}</table>`; }
  else if (m) { const n = m[1].length, g = m[2] === '-' ? 'ul' : 'ol'; o += `<${g}${g === 'ol' ? ` start="${parseInt(m[2])}"` : ''}>`;
    for (let q; i < L.length && (q = L[i].match(LI)) && q[1].length === n && (q[2] === '-') === (g === 'ul');) { const c = []; i++; while (i < L.length && (L[i].trim() ? L[i].match(/^\s*/)[0].length > n : L[i + 1] && L[i + 1].match(/^\s*/)[0].length > n)) c.push(L[i++]); o += `<li>${inl(q[3])}${md(c)}</li>`; }
    o += `</${g}>`; }
  else { const c = [l]; i++; while (i < L.length && L[i].trim() && !/^(#|>|\s*\||\s*```)/.test(L[i]) && !LI.test(L[i])) c.push(L[i++]); o += `<p>${inl(c.join(' '))}</p>`; } } return o; }
const get = async f => (await (await fetch(`../${f}.md`, { cache: 'no-store' })).text()).replace(/<!--.*?-->/gs, '').split('\n');
// 键上写的字：去掉标题里的日期和记号；5.8 这样编号打头的节，冒号、括号后面的说明也不要
const short = t => t.replace(/（[^）]*\d-\d\d[^）]*）/g, '').replace(/[✅💡🔲⚠\uFE0F]/gu, '').trim(), brief = t => short(t.replace(/^(\d+\.\d+ .+?)[（：].*/, '$1'));
// 按章（##）、按节（###）切换着看，最后一个键是全文。names：章的标题开头 → [键上写的, 地址里 # 后面的名字]，没写的就用标题
function tabs(doc, names = {}) {
  const nav = document.querySelector('nav'), main = document.querySelector('main');
  const a = (q, t, on) => `<a href="#${q}" class="${on ? 'on' : ''}">${t}</a>`;
  const mid = e => { const on = e && e.querySelector('.on'); if (on) e.scrollLeft = on.offsetLeft - (e.clientWidth - on.offsetWidth) / 2; };   // 手机上键排成一行，把选中的挪到中间
  onhashchange = async () => {
    const h = decodeURIComponent(location.hash.slice(1)), all = await get(doc);
    const C = [], S = [{ t: '', L: [] }], at = {};   // C：章；S：全部小节，按先后排；at：每个标题在第几节
    let code = false, n = 0;                         // n：这一章开头，第一节之前有几行话
    for (const l of all) {
      if (/^\s*```/.test(l)) code = !code;
      const m = !code && l.match(/^(#+) (.*)/); let s = S[S.length - 1];
      if (m && m[1] === '##') {
        const [t, id] = names[Object.keys(names).find(x => m[2].startsWith(x))] || [], c = { t: t || short(m[2]), id: id || slug(m[2]) };
        if (C.length) S.push(s = { t: '', L: [] });
        C.push(c); s.c = c; at[c.id] = S.length - 1; n = 0;
      } else if (m && m[1] === '###') {              // 开头只有几行，跟第一节放一起；长的单独成一节「概述」
        if (!s.t && n > 5) { s.t = '概述'; s.own = true; }
        if (s.t) S.push(s = { c: s.c, t: m[2], L: [] }); else s.t = m[2];
      } else if (l.trim()) n++;
      s.L.push(l); if (m) at[slug(m[2])] = S.length - 1;
    }
    const whole = h === 'all', i = at[h] ?? 0, s = S[i], mine = S.filter(x => x.c === s.c), id = x => x.t && !x.own ? slug(x.t) : x.c.id;
    nav.innerHTML = C.map(c => a(c.id, c.t, !whole && c === s.c)).join('') + a('all', '全文', whole);
    if (whole) main.innerHTML = md(all);
    else {
      const h4 = s.L.filter(l => /^#### /.test(l)).map(l => l.slice(5)), turn = (x, back) => x ? x.c === s.c ? [id(x), brief(x.t)] : back ? [id(x), x.c.t + (x.t ? ' · ' + brief(x.t) : '')] : [x.c.id, x.c.t] : null, p = turn(S[i - 1], true), q = turn(S[i + 1]);
      main.innerHTML = (mine.length > 1 ? `<div class="sec">${mine.map(x => a(id(x), brief(x.t), x === s)).join('')}</div>` : '') + (h4.length > 1 ? `<p class="toc">${h4.map(t => a(slug(t), short(t))).join('')}</p>` : '') + md(s.L)
        + `<div class="turn"><span>${p ? a(p[0], '← ' + p[1]) : ''}</span><span>${q ? a(q[0], q[1] + ' →') : ''}</span></div>`;
    }
    mid(nav); mid(main.querySelector('.sec'));
    document.documentElement.style.scrollPaddingTop = nav.offsetHeight + 10 + 'px';   // 跳到小标题时，别被顶上的键盖住
    const e = document.getElementById(h); e && e.tagName === 'H4' ? e.scrollIntoView() : scrollTo(0, 0);
  };
  onhashchange();
}
