// 导出和打印：一张挂图、一本书。书的内容、排版、翻页预览、下单都在这里。接在 app.js 后面加载。

// ---------- 书里的字：古籍样式整本用繁体、汉字数字 ----------
const cnNum = n => { const d = '〇一二三四五六七八九'; return n > 99 ? [...String(n)].map(c => d[c]).join('') : n < 10 ? d[n] : (n < 20 ? '' : d[n / 10 | 0]) + '十' + (n % 10 ? d[n % 10] : ''); };
const cnText = s => String(s).replace(/(\d)\s*[–-]\s*(\d)/g, '$1至$2').replace(/\d+/g, m => cnNum(+m)).replace(/ /g, '');
const trText = s => toHant(s).replace(/([生卒葬遷由對關至居出位終建寫修])于/g, '$1於').replace(/([家夜心手村譜書這那哪屋鄉])里/g, '$1裡').replace(/关系|關系/g, '關係');

// ---------- 示例内容（虚构） ----------
BOOKS.zhang.moves = [['1949 年', '永福公由山东潍县迁到青岛，在码头做工'], ['1956 年', '永福公一家回到潍县张家庄']];
BOOKS.zhang.photos = [{ k: 'fam', t: '全家福，2026 年春节' }, { k: 1, t: '太爷爷德厚公，约 1960 年' }, { k: 0, t: '爷爷奶奶结婚照，1951 年' }, { k: 2, t: '在青岛码头，1954 年' }];
BOOKS.zhang.bk = { text: {
  xu: '家有谱，就像树有根。\n我们张家从始祖德厚公算起，到今天已经五代。老人在的时候，谁是谁的孩子、哪年从哪里来，张口就能说清楚；老人一走，这些事就跟着模糊了。小时候听爷爷讲太爷爷推车贩布，讲完才许动筷子，当时只觉得饿，现在想再听一遍，已经听不到了。\n所以趁父母这一辈还记得，把能问到的都记下来。名字、生年、去过的地方、做过的事，记得多少写多少，不清楚的先空着，等知道的人来补。\n这本谱是全家人一起修的。愿后来的孩子翻开它，知道自己从哪里来，也愿意接着往下写。',
  yuan: '相传张姓出自黄帝的孙子挥。他看到天上的弧矢星，造出了弓箭，受封掌管弓箭的制作，后代就以张为姓。\n张姓最有名的郡望是清河，所以许多张家用「清河堂」作堂号，我们这一支也是。\n德厚公以前的世系，家里没有留下文字，只听老人说祖上是从外地迁到潍县的。以后如果找到老谱，再往前补。',
  xun: '孝敬父母，友爱兄弟。\n勤俭持家，诚实待人。\n读书明理，量力助人。\n遇事商量，家和为先。',
} };

// ---------- 一本书由哪些部分组成，按印出来的先后排 ----------
// 类别：auto 自动排好；write 自己写，没写不印；photo 照片；more 默认不印
const SEC = [['xu', '谱序', 'write', '为什么修这本谱'], ['fan', '凡例', 'auto', '收录哪些人、怎么写的说明'], ['yuan', '姓氏来源', 'write', '这个姓从哪里来'], ['move', '迁徙', 'auto', '哪一年从哪里搬到哪里'], ['zi', '字辈', 'auto', '一代一个字'],
  ['xun', '家训', 'write', '留给后人的话'], ['photo', '老照片', 'photo', '全家福、老照片'], ['tu', '世系图', 'auto', '五代一张，排不下的接下一页'], ['zhuan', '家人小传', 'auto', '每个人的生卒、配偶、子女和介绍'], ['old', '老谱影印', 'photo', '拍下来的老谱，原样印出来'],
  ['grave', '墓地', 'more', '位置、坐向和怎么走'], ['kin', '亲戚录', 'more', '姑姑、姨、舅舅的小家庭'], ['hou', '后记', 'write', '修完谱想说的话'], ['list', '修谱名单', 'auto', '谁参加了，这是第几本'], ['xuye', '续谱页', 'auto', '留两页空白，以后手写补上']];
const STY = { gu: ['古籍线装', '竖排繁体，从右往左翻', '宣纸线装'], zhu: ['朱红锦面', '红底金字，喜庆大方', '锦面精装'], shan: ['淡墨山水', '素净，每人配小头像', '布面精装'], xiang: ['现代相册', '头像、照片放得大', '硬壳精装'] };
const bk = () => Object.assign(BOOK.bk = BOOK.bk || {}, { text: {}, off: {}, on: {}, style: 'gu', big: false, title: BOOK.sur + '氏族谱', date: '2026 年冬修', ...BOOK.bk });
const pics = () => BOOK.photos = BOOK.photos || [];
const graves = () => P.filter(p => GRAVES[p.id]);
const kinHosts = () => P.filter(p => (p.rk || []).length || p.rp);
const secHas = k => { const b = bk(), has = { move: () => (BOOK.moves || []).length, zi: () => BOOK.zb.length, photo: () => pics().length, old: () => PAGES.length, grave: () => graves().length, kin: () => kinHosts().length,
  xu: () => b.text.xu, yuan: () => b.text.yuan, xun: () => b.text.xun, hou: () => b.text.hou }[k]; return !has || !!has(); };
const secOn = ([k, , t]) => !!secHas(k) && (t === 'more' ? !!bk().on[k] : !bk().off[k]);

// ---------- 每一部分的内容 → 一块一块的文字，交给下面的分页去排 ----------
// 块：h2 大标题 / h3 小标题 / h4 人名（都不会单独留在页尾）；p 段落，太长会拆到下一页；b 不能拆的一块；f 独占一页
const mateWord = (p, gu) => p.g === 'm' ? (gu ? '配' : '妻子') : (gu ? '适' : '丈夫');
const gong = p => p.g === 'm' && p.d ? '公' : ''; // 过世的男性长辈才称「公」
const given = p => p.name.startsWith(BOOK.sur) ? p.name.slice(BOOK.sur.length) : p.name;
const span = p => p.priv || !p.b ? (p.d ? '已故' : '') : p.d > 1 ? `${p.b}–${p.d}` : p.d ? `${p.b} 年生，已故` : `${p.b} 年生`;
function facts(p, gu) { // 小传的第一段：谁的第几个孩子、生卒、配偶、子女。在世的只写出生年份
  const sp = partnerOf(p), dad = byId[p.father], ks = fullKids(p).filter(k => !k.blank), of = g => ks.filter(k => k.g === g), paren = x => span(x) ? `（${span(x)}）` : '';
  const kids = (g, w) => of(g).length ? `${gu ? w[0] + cnNum(of(g).length) : w[1]}：${of(g).map(given).join('、')}` : '';
  return [dad ? `${dad.blank ? '父亲待补' : given(dad)}${dad.blank ? '' : gu ? gong(dad) : '的'}${rankOf(p)}` : '始祖', p.priv ? '' : p.d > 1 ? `生于 ${p.b} 年，卒于 ${p.d} 年` : p.b ? `生于 ${p.b} 年${p.d ? '，已故' : ''}` : p.d ? '已故' : '',
    sp && !sp.blank ? `${mateWord(p, gu)}${gu ? '' : ' '}${sp.name}${paren(sp)}` : '', [kids('m', ['子', '儿子']), kids('f', ['女', '女儿'])].filter(Boolean).join('；')].filter(Boolean);
}
const lineage = () => { const out = []; let ps = [byId[BOOK.root]]; while (ps.length) { out.push(ps.filter(p => !p.blank)); ps = ps.flatMap(fullKids); } return out; }; // 一世一组，按长幼
const paras = t => String(t).split(/\n+/).filter(x => x.trim()).map(p => ({ p: p.trim() }));
const face = p => hasPhoto(p) ? avatarSVG(p) : `<svg viewBox="0 0 40 40"><rect width="40" height="40" fill="${p.g === 'm' ? T.male : T.female}"/><text x="20" y="27" text-anchor="middle" font-size="19" fill="#fff" class="serif">${esc(p.name.slice(-1))}</text></svg>`;
// 示例的全家福：前排长辈和孩子，后排站着
function famPhoto() {
  const ps = near3().all.flatMap(p => [p, partnerOf(p)]).filter(p => p && !p.d && !p.blank), age = p => 2026 - (p.b || 1980);
  const front = ps.filter(p => age(p) > 60 || age(p) < 18), back = ps.filter(p => !front.includes(p));
  const row = (r, y, s) => r.map((p, i) => `<g transform="translate(${150 - r.length * 25 * s / 1.5 + i * 50 * s / 1.5 - (40 * s - 50 * s / 1.5) / 2},${y}) scale(${s})">${avatarArt(p).replace(/^<rect[^>]*\/>/, '')}</g>`).join('');
  return `<svg viewBox="0 0 300 200"><rect width="300" height="200" fill="#d9cbb2"/><rect y="0" width="300" height="150" fill="#e6dcc8"/><path d="M40,0V150M260,0V150" stroke="#cdbd9f" stroke-width="3"/><rect x="118" y="14" width="64" height="26" fill="#a33a2c"/><text x="150" y="33" text-anchor="middle" font-size="17" fill="#f3dfae" class="serif">家和</text>${row(back, 54, 1.7)}${row(front, 112, 2.2)}</svg>`;
}
const photoArt = f => f.url ? `<img src="${f.url}" alt="">` : f.k === 'fam' ? famPhoto() : oldPhoto(f.k).replace(' class="ph"', '');

// 世系图：最多五代一张；人太多就少画一代，剩下的另起一页，两边互相注明页码。{{p5}} 这种记号排完页再换成页码
function charts(S) {
  const MAX = S.big ? 6 : 9, out = [], queue = [byId[BOOK.root]], c = S.gu ? { ink: '#1f1a16', sub: '#4d443b', line: '#4a3f35' } : { ink: '#2b2520', sub: '#6f655a', line: S.k === 'zhu' ? '#a8503f' : '#8b8072' };
  while (queue.length) {
    const root = queue.shift(), leaves = (p, d) => d < 2 ? 1 : fullKids(p).reduce((n, k) => n + leaves(k, d - 1), 0) || 1;
    let deep = 5; while (deep > 2 && leaves(root, deep) > MAX) deep--;
    const lv = p => p.gen - root.gen + 1, cut = p => lv(p) === deep && fullKids(p).length > 0, rows = Math.max(...P.filter(p => { let x = p; while (x && x !== root) x = byId[x.father]; return x === root; }).map(lv).filter(l => l <= deep));
    const RH = 158, n = leaves(root, deep), H = rows * RH + 24, gap = Math.max(16, (H * .8 - 60 - n * 34) / n), L = layoutTree({ unitW: () => 34, gap, rowH: RH, top: 16, left: 14, base: root.gen, root, kids: p => lv(p) < deep ? fullKids(p) : [] }), W = L.width + 34;
    const g = hang(L, { UW: 34, RH, spouse: true, f: S.tr, c, nm: p => p.blank ? '□□' : p.name, tail: p => cut(p) ? (x, y) => `<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="12" fill="${T.zibei}" class="serif">${S.tr('接')}{{${p.id}}}${S.tr('页')}</text>` : null });
    const gens = [...Array(rows).keys()].map(i => `${i ? `<line x1="0" x2="${W}" y1="${16 + i * RH - 8}" y2="${16 + i * RH - 8}" stroke="${c.line}" stroke-opacity=".25"/>` : ''}${vtext(GEN[root.gen - 1 + i] + '世', W - 12, 16 + i * RH + 16, 13, T.zibei)}`).join('');
    queue.push(...Object.keys(L.pos).map(id => byId[id]).filter(cut));
    out.push({ id: root.id, f: `<h2>${S.tr(out.length ? `${given(root)}${gong(root)}一支` : BOOK.sur + '氏世系图')}</h2><svg class="ct" viewBox="0 0 ${W} ${H}">${gens}${g}</svg>` });
  }
  return out;
}
const kinWalk = (p, d, gu) => rkOf(p).flatMap(k => { const m = partnerOf(k); return [{ p: `${'　'.repeat(d)}${k.g === 'm' ? '子' : '女'} ${k.name}${span(k) ? `（${span(k)}）` : ''}${!k.rel ? `，见第${GEN[k.gen - 1]}世` : m ? `，${mateWord(k, gu)}${gu ? '' : ' '}${m.name}` : ''}`, c: 'l1' }, ...(k.rel ? kinWalk(k, d + 1, gu) : [])]; });

const MAKE = {
  xu: () => [...paras(bk().text.xu), { p: `${byId[ME].name}　${bk().date.replace('修', '')}`, c: 'sign' }], yuan: () => paras(bk().text.yuan), xun: () => bk().text.xun.split(/\n+/).filter(Boolean).map(p => ({ p, c: 'motto' })), hou: () => paras(bk().text.hou),
  fan: S => { const r = byId[BOOK.root]; return [`本谱从始祖${r.blank ? '' : given(r)}${r.blank ? '' : gong(r)}记起，共 ${maxGen()} 世 ${heads(P)} 人。`, '按父系入谱：本姓男子和配偶、本姓女儿都记，女儿的孩子记在夫家。',
    `世系图上的兄弟姐妹，${OS.order === 'dx' ? '老大居中，老二在西，老三在东，依次往两边排' : '从左到右，由长到幼'}。`, '世系图五代一张，排不下的注明接第几页。', '在世的人只印出生年份，手机号、住址都不印。', '没有查清的地方留空，等后人补上。'].map((p, i) => ({ p: `${GEN[i]}、${p}`, c: 'li' })); },
  move: () => BOOK.moves.flatMap(([y, t]) => [{ h: 'h4', t: y }, { p: t }]),
  zi: S => [{ f: `<h2>${S.tr('字辈')}</h2><div class="zg">${BOOK.zb.map((c, i) => `<div class="${i < maxGen() - BOOK.off ? '' : 'un'}"><b>${S.tr(c)}</b><span>${GEN[i + BOOK.off]}世</span></div>`).join('')}</div><small>${S.tr('一代一个字，浅色的留给以后的子孙')}</small>` }],
  photo: S => pics().reduce((a, f, i) => { const s = `<figure>${photoArt(f)}<figcaption>${esc(S.f(f.t || ''))}</figcaption></figure>`; if (i % 2) a[a.length - 1].f += s; else a.push({ f: s }); return a; }, []),
  tu: S => charts(S),
  zhuan: S => lineage().flatMap((ps, i) => !ps.length ? [] : [{ h: 'h3', t: `第${GEN[i]}世${zi(i + 1) ? `　${zi(i + 1)}字辈` : ''}` }, ...ps.flatMap(p => { const f = facts(p, S.gu), sp = partnerOf(p), more = [...paras(p.bio || ''), ...(sp && sp.bio ? paras(`${sp.name}：${sp.bio}`) : [])];
    return [...(S.gu || S.k === 'zhu' ? [{ h: 'h4', t: p.name }, { p: f.join('。') + '。' }] : [{ b: `<div class="pc1"><i>${face(p)}</i><div><b>${esc(p.name)}</b>${f.map(x => `<span>${esc(x)}</span>`).join('')}</div></div>`, keep: more.length }]), ...more]; })]),
  old: S => PAGES.map((_, i) => ({ f: `<h2>${S.tr('老谱影印')}</h2><div class="op">${pageImg(i)}</div><small>${S.f(`第 ${i + 1} 页`)}</small>` })),
  grave: S => graves().map(p => { const g = GRAVES[p.id], sp = partnerOf(p); return { f: `<h2>${esc(S.tr(p.name))}${S.tr('墓')}</h2>${mapSVG(g)}<div class="gi">${[sp && sp.d ? `与${sp.name}合葬` : '', g.dir >= 0 ? DIRS[g.dir] : '', g.env, g.way, g.year].filter(Boolean).map(t => `<span>${esc(S.f(t))}</span>`).join('')}</div>` }; }),
  kin: S => kinHosts().flatMap(p => { if (!p.rp) return [{ h: 'h4', t: `${p.name}一家` }, { p: `${p.name}，${mateWord(p, S.gu)}${partnerOf(p) ? partnerOf(p).name : '（待补）'}`, c: 'l1' }, ...kinWalk(p, 1, S.gu)];
    let top = p; while (top.rp) top = byId[top.rp]; const m = partnerOf(top); return [{ h: 'h4', t: `${p.name}的娘家` }, { p: `${top.blank ? '父亲待补' : top.name}${span(top) ? `（${span(top)}）` : ''}${m ? `，${mateWord(top, S.gu)}${S.gu ? '' : ' '}${m.name}` : ''}`, c: 'l1' }, ...kinWalk(top, 1, S.gu)]; }),
  list: S => { const cl = P.filter(p => p.claimed && !p.me).map(p => p.name); return [{ p: `发起：${byId[ME].name}`, c: 'l1' }, ...(cl.length ? [{ p: `参加：${cl.join('、')}`, c: 'l1' }] : []), { p: `时间：${bk().date}`, c: 'l1' }, { h: 'h4', t: '领谱' }, { p: '本谱共印＿＿＿本，这是第＿＿＿本。', c: 'l1' }, { p: '领谱人＿＿＿＿＿＿', c: 'l1' }, { p: '日　期＿＿＿＿＿＿', c: 'l1' }]; },
  xuye: S => [0, 1].map(() => ({ f: `<h2>${S.tr('续谱')}</h2><div class="xy">${[0, 1, 2].map(() => ['姓名', '父亲', '生卒', '配偶', '子女'].map(t => `<p><span>${S.tr(t)}</span></p>`).join('')).join('<hr>')}</div>` })),
};

// ---------- 分页：先在看不见的页面里排，放不下就换页 ----------
function build(style, big) {
  const S = { k: style, big, gu: style === 'gu' }; S.tr = S.gu ? trText : s => String(s); S.f = S.gu ? s => trText(cnText(s)) : s => String(s);
  const host = document.createElement('div'); host.className = `bk ${style}${big ? ' big' : ''} odd ghost`; host.innerHTML = '<div class="bd"></div>'; $('#phone').appendChild(host);
  const bd = host.firstChild, fits = a => { bd.innerHTML = a.map(x => x.s).join(''); return bd.scrollHeight <= bd.clientHeight + 1 && bd.scrollWidth <= bd.clientWidth + 1; };
  const para = (t, c, more) => `<p class="${c || ''}${more ? ' more' : ''}">${esc(t)}</p>`;
  function flow(blocks) {
    const out = []; let cur = [];
    const turn = () => { let k = cur.length; while (k && cur[k - 1].keep) k--; const carry = k ? cur.slice(k) : []; const now = k ? cur.slice(0, k) : cur; if (now.length) out.push({ s: now.map(x => x.s).join('') }); cur = carry; }; // 标题不单独留在页尾
    blocks.forEach((b, i) => {
      if (b.f) { turn(); out.push({ s: b.f, flat: true, id: b.id }); return; }
      if (b.h || b.b) { const x = { s: b.b || `<${b.h}>${esc(S.f(b.t))}</${b.h}>`, keep: b.h || b.keep }; if (!fits([...cur, x])) turn(); cur.push(x); return; }
      let t = S.f(b.p), more = false;
      while (!fits([...cur, { s: para(t, b.c, more) }])) {
        let lo = 0, hi = t.length; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (fits([...cur, { s: para(t.slice(0, m), b.c, more) }])) lo = m; else hi = m - 1; }
        while (lo > 1 && '，。；：、！？）」'.includes(t[lo])) lo--; // 标点不放在下一页开头
        if (lo < 12 && cur.length) { const n = cur.length; turn(); if (cur.length < n) continue; } // 剩的地方太小，整段放下一页
        lo = Math.max(lo, 1); cur.push({ s: para(t.slice(0, lo), b.c, more) }); turn(); t = t.slice(lo); more = true;
      }
      cur.push({ s: para(t, b.c, more), keep: (blocks[i + 1] || {}).c === 'sign' }); // 落款不单独占一页，带着上一段一起走
    });
    if (cur.length) out.push({ s: cur.map(x => x.s).join('') });
    return out;
  }
  const body = [], toc = [], at = {}; // at：世系图里每一支在第几页
  SEC.filter(secOn).forEach(([k, n]) => {
    const bs = MAKE[k](S), own = bs[0] && bs[0].f && k !== 'photo', all = own ? bs : k === 'photo' ? bs.map((b, i) => i ? b : { f: `<h2>${S.tr(n)}</h2>${b.f}` }) : [{ h: 'h2', t: n }, ...bs];
    let ps = flow(all); const last = ps[ps.length - 1];
    if (ps.length > 1 && !last.flat && last.s.replace(/<[^>]*>/g, '').length < 60) { // 最后一页只剩一两行：行距收紧一点，能省下这一页就用紧的
      host.classList.add('tight'); const t = flow(all); host.classList.remove('tight'); if (t.length < ps.length) ps = t.map(p => ({ ...p, tight: true })); }
    toc.push([n, body.length + 1, k]); ps.forEach(p => { body.push({ ...p, sec: n }); if (p.id) at[p.id] = body.length; });
  });
  host.remove();
  const no = n => S.gu ? cnNum(n) : n, b = bk();
  body.forEach((p, i) => { p.no = i + 1; p.s = p.s.replace(/\{\{(\w+)\}\}/g, (_, id) => no(at[id])); });
  const front = [{ cover: 1 }, { flat: true, half: true, s: `<div class="tp"><b>${esc(S.f(b.title))}</b>${BOOK.hall ? `<span>${esc(S.tr(BOOK.hall))}</span>` : ''}<em>${esc(S.f(b.date))}</em></div>` },
    { s: `<h2>${S.tr('目录')}</h2><div class="toc">${toc.map(([n, p]) => `<div data-act="bkTo:${p + 2}"><b>${S.tr(n)}</b><i></i><span>${no(p)}</span></div>`).join('')}</div>`, sec: '目录', toc: true }];
  return { S, toc, pages: [...front, ...body, { back: 1 }] };
}
// 一页的完整样子。奇数页、偶数页的书口在两边交替
function pageHTML(B, i, mark = true) {
  const p = B.pages[i], S = B.S, cls = `bk ${S.k}${S.big ? ' big' : ''} ${i % 2 ? 'even' : 'odd'}${p.tight ? ' tight' : ''}`, wm = mark && !bk().paid ? `<div class="wm">${`<span>${esc(bk().title)}　预览</span>`.repeat(6)}</div>` : '';
  if (p.cover || p.back) return `<div class="${cls} cv">${p.cover ? coverSVG(S) : backSVG(S)}${wm}</div>`;
  const t = esc(S.f(bk().title)), n = p.no ? (S.gu ? cnNum(p.no) : p.no) : '', head = p.half ? '' : S.gu ? `<div class="gs"><b>${t}</b><i></i><span>${S.tr(p.sec || '')}</span><em>${n}</em></div>` : `<div class="rh"><span>${t}</span><span>${p.sec || ''}</span></div><div class="fo">${n}</div>`;
  return `<div class="${cls}${p.half ? ' half' : ''}"><div class="fr"></div>${head}<div class="bd${p.flat ? ' flat' : ''}${p.toc ? ' tc' : ''}">${p.s}</div>${wm}</div>`;
}
// ---------- 封面、封底 ----------
const BK_HILL = (() => { const w = 370, h = 520, L = [[.60, 16, 3.1, .34, '#8b9896', .5], [.71, 22, 1.3, .72, '#6d7c7b', .5], [.84, 24, 4.2, .24, '#4d5b5b', .55]];
  return `${L.map(([f, a], i) => `<linearGradient id="bkh${i}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${h * f - a * 2.4}" y2="${h * f + 90}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="bkm${i}"><rect width="${w}" height="${h}" fill="url(#bkh${i})"/></mask>`).join('')}${L.map(([f, a, s, pk, col, op], i) => `<path d="${ridge(w, h, h * f, a, s, pk)}" fill="${col}" opacity="${op}" mask="url(#bkm${i})"/>`).join('')}`; })();
$('#phone').style.setProperty('--bkHill', `url("${svgURI(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 370 520'>${BK_HILL}</svg>`)}")`);
const cvText = (s, x, y0, y1, size, fill) => { const cs = [...s], z = Math.min(size, (y1 - y0) / cs.length / 1.18); return cs.map((c, i) => `<text x="${x}" y="${y0 + z + i * z * 1.18}" text-anchor="middle" font-size="${z}" font-weight="600" fill="${fill}" class="serif">${esc(c)}</text>`).join(''); };
const CLOTH2 = `<pattern id="bkC" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 1H4M1 0V4" stroke="#fff" stroke-opacity=".07"/><path d="M0 3H4M3 0V4" stroke="#000" stroke-opacity=".1"/></pattern>`;
const BROCADE = `<pattern id="bkB" width="44" height="44" patternUnits="userSpaceOnUse"><g fill="none" stroke="#d9a94f" stroke-opacity=".3" stroke-width="1.1"><path d="M22 2 42 22 22 42 2 22Z"/><path d="M22 10 34 22 22 34 10 22Z"/><circle cx="22" cy="22" r="4.5"/><path d="M0 8 8 0M36 0l8 8M0 36l8 8M44 36l-8 8"/><circle r="5"/><circle cx="44" r="5"/><circle cy="44" r="5"/><circle cx="44" cy="44" r="5"/></g></pattern>`;
function coverSVG(S) {
  const b = bk(), t = S.f(b.title), d = S.f(b.date), hall = S.tr(BOOK.hall || ''), svg = s => `<svg viewBox="0 0 370 520">${s}</svg>`;
  if (S.k === 'gu') return svg(`<defs>${CLOTH2}</defs><rect width="370" height="520" fill="#2c4054"/><rect width="370" height="520" fill="url(#bkC)"/>
    <rect x="34" y="34" width="78" height="330" fill="#f2e8d2"/><rect x="39" y="39" width="68" height="320" fill="none" stroke="#2b2520" stroke-width="1.6"/><rect x="43" y="43" width="60" height="312" fill="none" stroke="#2b2520" stroke-width=".6"/>${cvText(t, 73, 62, 338, 44, '#1f1a16')}
    <g stroke="#e9dfc9" stroke-width="1.6"><path d="M340 0V520M340 44H370M340 188H370M340 332H370M340 476H370M340 18H370M340 502H370"/></g>`);
  if (S.k === 'zhu') return svg(`<defs>${BROCADE}</defs><rect width="370" height="520" fill="#8f2a20"/><rect width="370" height="520" fill="url(#bkB)"/><rect x="18" y="18" width="334" height="484" fill="none" stroke="#d9a94f" stroke-width="1.5"/>
    <rect x="130" y="78" width="110" height="330" fill="#7c2119" stroke="#d9a94f" stroke-width="2"/><rect x="137" y="85" width="96" height="316" fill="none" stroke="#d9a94f" stroke-width=".8"/>${cvText(t, 185, 104, 384, 52, '#efc878')}<text x="185" y="456" text-anchor="middle" font-size="15" letter-spacing="4" fill="#efc878" class="serif">${esc(hall || d)}</text>`);
  if (S.k === 'shan') return svg(`<rect width="370" height="520" fill="#f3eee3"/>${BK_HILL}<circle cx="104" cy="118" r="30" fill="#b9563f" opacity=".5"/>${cvText(t, 282, 60, 300, 46, '#2b2520')}
    <rect x="268" y="318" width="28" height="28" rx="3" fill="#a33a2c"/><text x="282" y="338.5" text-anchor="middle" font-size="18" fill="#f6efe2" class="serif">${esc(BOOK.sur[0])}</text><text x="44" y="478" font-size="13" letter-spacing="2" fill="#4a4540" class="serif">${esc([hall, d].filter(Boolean).join(' · '))}</text>`);
  const fam = pics()[0]; const ys = P.map(p => p.b).filter(Boolean);
  return `<div class="xc"><div class="xp">${fam ? photoArt(fam) : famPhoto()}</div><b>${esc(t)}</b><span>${GEN[maxGen() - 1]}代 ${heads(P)} 人${ys.length ? ` · ${Math.min(...ys)} 年至今` : ''}</span><em>${esc([hall, d].filter(Boolean).join(' · '))}</em></div>`;
}
const backSVG = S => `<svg viewBox="0 0 370 520"><defs>${CLOTH2}${BROCADE}</defs>${{ gu: '<rect width="370" height="520" fill="#2c4054"/><rect width="370" height="520" fill="url(#bkC)"/><g stroke="#e9dfc9" stroke-width="1.6"><path d="M30 0V520M30 44H0M30 188H0M30 332H0M30 476H0M30 18H0M30 502H0"/></g>', zhu: '<rect width="370" height="520" fill="#8f2a20"/><rect width="370" height="520" fill="url(#bkB)"/><rect x="18" y="18" width="334" height="484" fill="none" stroke="#d9a94f" stroke-width="1.5"/>',
  shan: `<rect width="370" height="520" fill="#f3eee3"/>${BK_HILL}`, xiang: '<rect width="370" height="520" fill="#f4f1ec"/><rect x="165" y="250" width="40" height="2" fill="#a33a2c"/>' }[S.k]}</svg>`;

// ---------- 做一本书：选内容 → 选样式 → 翻页看 ----------
const BK = { step: 1, i: 0, zoom: false, from: 'tree', B: null };
const rebuild = () => { const b = bk(); BK.B = build(b.style, b.big); BK.i = Math.min(BK.i, BK.B.pages.length - 1); return BK.B; };
ACT.book1 = () => { BK.from = tab === 'book' ? BK.from : tab; BK.step = 1; BK.i = 0; BK.zoom = false; setTab('book'); };
ACT.bkBack = () => setTab(BK.from);
ACT.bkStep = n => { BK.step = +n; BK.zoom = false; drawBook(); };
function drawBook() {
  const y = $('#pgBook .scroll')?.scrollTop || 0, same = $('#pgBook').dataset.step === String(BK.step); $('#pgBook').dataset.step = BK.step;
  $('#pgBook').innerHTML = `<div class="steps">${['选内容', '选样式', '翻页看'].map((t, i) => `<span class="${BK.step === i + 1 ? 'on' : ''}" data-act="bkStep:${i + 1}"><i>${i + 1}</i>${t}</span>`).join('')}</div>${[bkPick, bkStyle, bkView][BK.step - 1]()}`;
  if (same && $('#pgBook .scroll')) $('#pgBook .scroll').scrollTop = y;
  if (BK.step === 2) fitThumbs($('#pgBook')); if (BK.step === 3) showPage(0);
}
function bkPick() {
  const b = bk(), B = rebuild(), num = Object.fromEntries(B.toc.map(([, p, k], i) => [k, (B.toc[i + 1] ? B.toc[i + 1][1] : B.pages.length - 3) - p]));
  const go2 = { move: 'toast:填写迁徙记录', zi: 'zibei', photo: 'bkPhotos', old: 'pages', grave: 'toast:在已故的人的详情卡里记录墓地', kin: 'toast:在姑姑、妈妈的详情卡里添加' };
  const row = x => { const [k, n, t, d] = x, has = secHas(k), on = secOn(x), edit = t === 'write' ? 'bkWrite:' + k : t === 'photo' ? go2[k] : '';
    return `<div class="br"><div${edit ? ` data-act="${edit}"` : ''}><b>${n}</b><span>${on ? `${num[k]} 页 · ${d}` : d}</span></div>${!has ? `<u data-act="${edit || go2[k]}">${t === 'write' ? '写一篇' : '去添加'} ›</u>` : `${edit ? `<u data-act="${edit}">${t === 'write' ? '修改' : '管理'}</u>` : ''}<span class="sw2${on ? ' on' : ''}" data-act="bkSw:${k}"></span>`}</div>`; };
  const card = (t, k) => `<div class="card"><div class="ch serif">${t}</div>${k === 'auto' ? `<div class="br"><div data-act="bkCover"><b>封面和目录</b><span>${esc(b.title)} · ${esc(b.date)}</span></div><u data-act="bkCover">修改</u></div>` : ''}${SEC.filter(x => x[2] === k).map(row).join('')}</div>`;
  return `<div class="scroll">${card('自动排好的', 'auto')}${card('自己写的，没写就不印', 'write')}${card('照片', 'photo')}${card('默认不印，要印就打开', 'more')}</div><div class="bfoot">${btns([`下一步：选样式（共 ${B.pages.length} 页）`, 'bkStep:2', 1])}</div>`;
}
ACT.bkSw = k => { const b = bk(), x = SEC.find(s => s[0] === k), m = x[2] === 'more' ? b.on : b.off; m[k] = !m[k]; drawBook(); };
ACT.bkCover = () => show(title('封面') + field('书名', input('bkT', bk().title, '例如 张氏族谱', 'maxlength="10"')) + field('落款', input('bkD', bk().date, '例如 2026 年冬修', 'maxlength="14"')) + btns(['取消', 'close'], ['保存', 'bkCoverSave', 1]));
ACT.bkCoverSave = () => { if (!val('bkT')) return toast('书名不能空着'); bk().title = val('bkT'); bk().date = val('bkD'); closeSheet(); drawBook(); };
// 范文：填好自家的姓、始祖，改几个字就能用
const SAMPLE = { xu: () => `家有谱，就像树有根。\n我们${BOOK.sur}家从始祖${byId[BOOK.root].blank ? '' : given(byId[BOOK.root])}算起，到今天已经${GEN[maxGen() - 1]}代。趁家里老人还记得，把能问到的都记下来，不清楚的先空着，等知道的人来补。\n愿后来的孩子翻开它，知道自己从哪里来，也愿意接着往下写。`,
  yuan: () => `${BOOK.sur}姓的来历，老人是这样说的：\n（写上听来的说法，或者从老谱里抄下来）\n我们这一支${BOOK.hall ? `堂号「${BOOK.hall}」，` : ''}祖上从＿＿＿迁来，到现在大约＿＿＿年。`, xun: () => '孝敬父母，友爱兄弟。\n勤俭持家，诚实待人。\n读书明理，量力助人。\n遇事商量，家和为先。',
  hou: () => `这本谱从动手到印成，前后用了＿＿＿。谢谢每一位帮忙回忆、翻找老照片的家人。\n难免有记错、漏记的地方，请看到的人告诉我们，下一次重印时改过来。\n${byId[ME].name}` };
ACT.bkWrite = k => { const x = SEC.find(s => s[0] === k); show(title(x[1], x[3] + '，写多长都行') + `<textarea id="bkW" rows="11" placeholder="请写在这里">${esc(bk().text[k] || '')}</textarea><div class="alt" data-act="bkSample:${k}">不知道怎么写？用范文改 ›</div>` + btns(['取消', 'close'], ['保存', 'bkWriteSave:' + k, 1])); };
ACT.bkSample = k => { if (val('bkW')) return toast('先清空现在写的，再用范文'); $('#bkW').value = SAMPLE[k](); };
ACT.bkWriteSave = k => { const b = bk(); b.text[k] = val('bkW'); b.off[k] = false; closeSheet(); drawBook(); };
// 老照片
ACT.bkPhotos = () => show(title('老照片', '点照片改说明') + `<div class="pgs ph2">${pics().map((f, i) => `<div data-act="bkPhoto:${i}">${photoArt(f)}<small>${esc(f.t || '点这里写说明')}</small></div>`).join('')}<div class="padd" data-act="bkPhotoAdd"><em>＋</em>添加照片</div></div>` + btns(['完成', 'bkDone', 1]));
ACT.bkDone = () => { closeSheet(); if (tab === 'book') drawBook(); };
ACT.bkPhotoAdd = () => { pickFor = us => { pics().push(...us.map(u => ({ ...u, t: '' }))); ACT.bkPhotos(); toast(`已添加 ${us.length} 张`); }; ACT.pick('album'); };
ACT.bkPhoto = i => show(title('照片说明') + `<div class="pbig">${photoArt(pics()[i])}</div>` + field('谁、在哪、哪一年', input('bkP', pics()[i].t, '例如 全家福，2026 年春节')) + btns(['删掉这张', 'bkPhotoDel:' + i], ['保存', 'bkPhotoSave:' + i, 1]));
ACT.bkPhotoSave = i => { pics()[i].t = val('bkP'); ACT.bkPhotos(); };
ACT.bkPhotoDel = i => { pics().splice(+i, 1); ACT.bkPhotos(); };

function bkStyle() {
  const b = bk();
  return `<div class="scroll"><div class="sty">${Object.entries(STY).map(([k, [n, d, z]]) => { const B = build(k, b.big), j = B.pages.findIndex(p => p.sec === '家人小传'); return `<div class="${b.style === k ? 'on' : ''}" data-act="bkSty:${k}"><div class="two"><div class="th">${pageHTML(B, j < 0 ? 1 : j, false)}</div><div class="th">${pageHTML(B, 0, false)}</div></div><b>${n}</b><span>${d}</span><span>${z}</span></div>`; }).join('')}</div>
    <div class="card"><div class="br"><div><b>字的大小</b><span>大字版给老人看，页数会多一些</span></div><span class="seg">${[['', '标准'], ['1', '大字']].map(([v, t]) => `<i class="${!!v === b.big ? 'on' : ''}" data-act="bkBig:${v}">${t}</i>`).join('')}</span></div></div></div>
    <div class="bfoot">${btns(['下一步：翻开看看', 'bkStep:3', 1])}</div>`;
}
const fitThumbs = el => el.querySelectorAll('.th').forEach(t => { t.firstChild.style.transform = `scale(${t.clientWidth / 370})`; });
ACT.bkSty = k => { bk().style = k; BK.i = 0; document.querySelectorAll('.sty>div').forEach(e => e.classList.toggle('on', e.dataset.act === 'bkSty:' + k)); };
ACT.bkBig = v => { bk().big = !!v; BK.i = 0; drawBook(); };

function bkView() {
  const B = rebuild(), rtl = B.S.gu, pv = `<span data-act="bkGo:-1" id="bkPrev">上一页</span>`, nx = `<span data-act="bkGo:1" id="bkNext">下一页</span>`;
  return `<div class="bstage" id="bst"></div><div class="bbar"><u data-act="bkToc">目录</u>${rtl ? nx : pv}<em id="bkNo"></em>${rtl ? pv : nx}<u data-act="bkZoom" id="bkZ">放大</u></div>
    <div class="bfoot">${btns([bk().paid ? '保存 PDF' : '存整本 PDF', 'bkPdf'], ['印成书寄到家', 'bkPrint', 1])}</div>`;
}
function showPage(dir) { // dir：往后翻 1，往前翻 -1，0 不带动画
  const B = BK.B, st = $('#bst'), rtl = B.S.gu, r = st.getBoundingClientRect(), s = Math.min((r.width - 28) / 370, (r.height - 20) / 520) * (BK.zoom ? 1.9 : 1);
  st.classList.toggle('zoom', BK.zoom); st.innerHTML = `<div class="bfit${dir ? (dir > 0) === rtl ? ' inL' : ' inR' : ''}" style="width:${370 * s}px;height:${520 * s}px">${pageHTML(B, BK.i)}<div class="sp ${(BK.i % 2 === 0) === rtl ? 'r' : 'l'}"></div></div>`;
  st.querySelector('.bk').style.transform = `scale(${s})`; st.scrollTop = 0; st.scrollLeft = BK.zoom && rtl ? 9999 : 0;
  $('#bkNo').textContent = `${BK.i + 1} / ${B.pages.length}`; $('#bkPrev').classList.toggle('no', !BK.i); $('#bkNext').classList.toggle('no', BK.i === B.pages.length - 1); $('#bkZ').textContent = BK.zoom ? '还原' : '放大';
}
ACT.bkGo = d => { const i = BK.i + +d; if (i < 0 || i >= BK.B.pages.length) return; BK.i = i; showPage(+d); };
ACT.bkTo = i => { closeSheet(); if (BK.step !== 3) return; BK.i = +i; showPage(1); };
ACT.bkZoom = () => { BK.zoom = !BK.zoom; showPage(0); };
ACT.bkToc = () => show(title('目录') + `<div class="tocs">${[['封面', -2], ...BK.B.toc].map(([n, p]) => `<div data-act="bkTo:${p + 2}"><b>${n}</b><span>${p > 0 ? `第 ${p} 页` : ''}</span></div>`).join('')}</div>`);
// 翻页：点左半边、右半边，或者左右滑。古籍从右往左翻，方向相反
let sw = null;
$('#pgBook').addEventListener('pointerdown', e => { sw = e.target.closest('#bst') && !BK.zoom ? [e.clientX, e.clientY] : null; });
$('#pgBook').addEventListener('pointerup', e => { if (!sw) return; const dx = e.clientX - sw[0], dy = e.clientY - sw[1], rtl = BK.B.S.gu, r = $('#bst').getBoundingClientRect(); sw = null;
  if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) return ACT.bkGo((dx < 0) !== rtl ? 1 : -1);
  if (Math.abs(dx) + Math.abs(dy) < 8 && !e.target.closest('[data-act]')) ACT.bkGo((e.clientX > r.left + r.width / 2) !== rtl ? 1 : -1); });
window.addEventListener('resize', () => { if (tab === 'book' && BK.step === 3) showPage(0); });

// ---------- 导出和打印：右下角的键 ----------
ACT.export = () => { const B = build(bk().style, bk().big), n = (BOOK.orders || []).length;
  show(title('导出和打印') + `<div class="two2"><div data-act="book1"><div class="pic"><div class="th">${pageHTML(B, 0, false)}</div></div><b>一本书</b><span>封面、世系图、每个人的小传，整本印出来</span><em>免费预览</em></div>
    <div data-act="map"><div class="pic">${C.svg()}</div><b>一张挂图</b><span>全家人都在一张吊线图上，可以挂起来</span><em>图片免费</em></div></div>${n ? `<div class="lnk" data-act="orders"><b>我的订单</b><span>${n} 笔</span><em>›</em></div>` : ''}`); fitThumbs($('#sheet')); };
ACT.map = () => show(title('一张挂图') + `<div class="prev">${C.svg()}</div><div class="rows">
  ${row3('保存高清图片', '存到手机相册，可以发给家人', 'toast:高清图片已存到手机相册', '免费')}
  ${row3('保存打印文件', 'PDF，拿去打印店就能印', 'toast:PDF 已生成，可以转发或下载', '免费')}
  ${row3('帮我印好寄到家', '可以选纸张或布面', 'print')}</div>` + btns(['返回', 'export']));
const PR = { kind: 'map', mat: 'A3', n: 1, addr: false };
const MATS = [['A4', 'A4 纸', '像书本大小', 34, 24], ['A3', 'A3 纸', '两张 A4 大，看得更清', 48, 34], ['布', '布面', '像老谱，可以挂起来', 56, 40]];
const cntRow = t => `<div class="cnt"><b>${t}</b><span data-act="cnt:-1">－</span><em>${PR.n}</em><span data-act="cnt:1">＋</span></div>`;
ACT.print = () => { PR.kind = 'map'; show(title('选材质') + `<div class="mats">${MATS.map(([k, t, d, w, h]) => `<div class="${PR.mat === k ? 'on' : ''}" data-act="mat:${k}"><i><u class="${k === '布' ? 'cloth' : ''}" style="width:${w}px;height:${h}px"></u></i><div><b>${t}</b><span>${d}</span></div></div>`).join('')}</div>` + cntRow('印几份') + btns(['返回', 'map'], ['下一步', 'addr', 1])); };
ACT.mat = k => { PR.mat = k; ACT.print(); };
ACT.cnt = d => { PR.n = Math.min(99, Math.max(1, PR.n + +d)); PR.kind === 'book' ? ACT.bkPrint() : ACT.print(); };
ACT.bkPrint = () => { PR.kind = 'book'; const b = bk(), B = build(b.style, b.big), [n, , z] = STY[b.style]; show(title('印成书寄到家') + `<div class="ord"><div class="th">${pageHTML(B, 0, false)}</div><div><b>${esc(b.title)}</b><span>${n} · ${z}</span><span>16 开，${B.pages.length} 页${b.big ? '，大字版' : ''}</span></div></div>` + cntRow('印几本') + btns(['返回', 'close'], ['下一步', 'addr', 1])); fitThumbs($('#sheet')); };
const what = () => PR.kind === 'book' ? `《${bk().title}》${STY[bk().style][0]} · ${PR.n} 本` : `${BOOK.sur}氏世系图 · ${MATS.find(m => m[0] === PR.mat)[1]} · ${PR.n} 份`;
const PRICE = '<div class="ln"><em>价格</em><b>待定</b></div>';
ACT.addr = () => show(title('寄到哪里') + `<div class="rows">${PR.addr ? row3(esc(byId[ME].name) + ' ' + byId[ME].phone, '山东省潍坊市示例路 1 号', 'addrPick') : row3('＋ 选择收货地址', '用微信里存好的地址', 'addrPick')}</div>
  <div class="ln"><em>要印的</em><b>${esc(what())}</b></div>${PRICE}` + btns(['返回', PR.kind === 'book' ? 'bkPrint' : 'print'], ['去付款', 'printPay', 1]));
ACT.addrPick = () => { PR.addr = true; ACT.addr(); };
const order = (t, s) => (BOOK.orders = BOOK.orders || []).unshift({ t, s });
ACT.printPay = () => { if (!PR.addr) return toast('请先选择收货地址'); order(what(), '等印刷厂接单'); show(title('下单好了', '印好、寄出时用微信通知你') + `<div class="ln"><em>要印的</em><b>${esc(what())}</b></div>` + btns(['看订单', 'orders'], ['知道了', 'close', 1])); };
ACT.bkPdf = () => bk().paid ? pdfDone() : show(title('存整本 PDF', '去掉每页的水印，自己存着或拿去打印') + `<div class="ln"><em>要存的</em><b>《${esc(bk().title)}》${STY[bk().style][0]}，${BK.B.pages.length} 页</b></div>${PRICE}` + btns(['取消', 'close'], ['去付款', 'pdfPay', 1]));
const pdfDone = () => show(title('PDF 做好了', '水印已经去掉') + `<div class="rows">${row3('存到手机', '文件比较大，建议连着 Wi-Fi', 'toast:PDF 已保存到手机')}${row3('发给家人', '在微信里转发', 'toast:选择要转发的聊天')}</div>` + btns(['完成', 'close', 1]));
ACT.pdfPay = () => { bk().paid = true; order(`《${bk().title}》整本 PDF`, '已完成'); drawBook(); pdfDone(); };
ACT.orders = () => show(title('我的订单') + (BOOK.orders || []).map(o => `<div class="ln"><b>${esc(o.t)}</b><span>${o.s}</span></div>`).join('') + btns(['返回', tab === 'book' ? 'close' : 'export'], ['完成', 'close', 1]));

// ---------- 验收页直达的场景 ----------
const inBook = f => mine(() => { ACT.book1(); f(); });
const bookAt = (k, sec, big) => inBook(() => { const b = bk(); b.style = k; b.big = !!big; BK.step = 3; drawBook(); if (sec) { const t = BK.B.toc.find(x => x[0] === sec); BK.i = t ? t[1] + 2 : 0; showPage(0); } });
Object.assign(SCENE, {
  outKey: mine(() => {}), export: mine(() => ACT.export()), map: mine(() => ACT.map()), print: mine(() => ACT.print()), bk1: inBook(() => {}), bk2: inBook(() => { BK.step = 2; drawBook(); }), bkGu: bookAt('gu'), bkZhu: bookAt('zhu', '谱序'), bkShan: bookAt('shan', '家人小传'), bkXiang: bookAt('xiang', '家人小传'),
  bkTu: bookAt('zhu', '世系图'), bkBig: bookAt('gu', '世系图', true), bkWrite: inBook(() => ACT.bkWrite('hou')), bkBuy: inBook(() => { bk().style = 'gu'; BK.step = 3; drawBook(); ACT.bkPrint(); }), bkPdf: inBook(() => { bk().paid = false; BK.step = 3; drawBook(); ACT.bkPdf(); }),
});
