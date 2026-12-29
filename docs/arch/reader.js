// 需求文档、技术文档两个网页共用：去读上一层的 md，排好版。文档内容只在 md 里，改内容不用动这里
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
const get = async f => (await (await fetch(`../${f}.md`, { cache: 'no-store' })).text()).split('\n');
