// 导出和打印：纸质的（装订成书、大单页）和布艺的（布挂图）。书的内容、排版、翻页预览、下单都在这里。接在 app.js 后面加载。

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
  ['xun', '家训', 'write', '留给后人的话'], ['photo', '老照片', 'photo', '全家福、老照片'], ['tu', '世系图', 'auto', '五代一张，排不下的接下一页'], ['zhuan', '家人小传', 'auto', '每个人的生卒、配偶、子女和生平简介'], ['old', '老谱影印', 'photo', '拍下来的老谱，原样印出来'],
  ['grave', '墓地', 'more', '位置、坐向和怎么走'], ['kin', '亲戚录', 'more', '姑姑、姨、舅舅的小家庭'], ['hou', '后记', 'write', '修完谱想说的话'], ['list', '修谱名单', 'auto', '谁参加了，这是第几本'], ['xuye', '续谱页', 'auto', '留两页空白，以后手写补上']];
const STY = { lan: ['蓝布精装', '横排简体，左页看图、右页看人，最好读', '蓝布硬壳'], gu: ['古籍线装', '竖排繁体，从右往左翻', '宣纸线装'], zhu: ['朱红锦面', '红底金字，喜庆大方', '锦面精装'], shan: ['淡墨山水', '素净，每人配小头像', '布面精装'], xiang: ['现代相册', '头像、照片放得大', '硬壳精装'] };
const FONT = { hei: '黑体', song: '宋体', kai: '楷体' };
const fontOf = k => k === 'book' ? bk().font : PR.font[k];
const fontRow = k => `<div class="br"><div><b>字体</b><span>默认跟手机上看到的一样</span></div><span class="seg">${Object.entries(FONT).map(([v, t]) => `<i class="fs-${v}${fontOf(k) === v ? ' on' : ''}" data-act="font:${k}:${v}">${t}</i>`).join('')}</span></div>`; // 每个名字就用它自己的字体写
const bk = () => Object.assign(BOOK.bk = BOOK.bk || {}, { text: {}, off: {}, on: {}, style: 'lan', font: 'hei', big: false, wai: false, title: clan() + '族谱', date: '2026 年冬修', ...BOOK.bk });
const pics = () => BOOK.photos = BOOK.photos || [];
const graves = () => P.filter(p => GRAVES[p.id]);
const kinHosts = () => [...P.filter(p => (p.rk || []).length || p.rp), ...REL.filter(p => p.rp && REL.some(x => x.spouse === p.id))]; // 后一半：舅妈、姨父自己的父母家
const secHas = k => { const b = bk(), has = { move: () => (BOOK.moves || []).length, zi: () => BOOK.zb.length, photo: () => pics().length, old: () => PAGES.length, grave: () => graves().length, kin: () => kinHosts().length,
  xu: () => b.text.xu, yuan: () => b.text.yuan, xun: () => b.text.xun, hou: () => b.text.hou }[k]; return !has || !!has(); };
const secOn = ([k, , t]) => !!secHas(k) && (t === 'more' ? !!bk().on[k] : !bk().off[k]);

// ---------- 每一部分的内容 → 一块一块的文字，交给下面的分页去排 ----------
// 块：h2 大标题 / h3 小标题 / h4 人名（都不会单独留在页尾）；p 段落，太长会拆到下一页；b 不能拆的一块；f 独占一页
const mateWord = (p, gu) => p.g === 'm' ? (gu ? '配' : '妻子') : (gu ? '适' : '丈夫');
const gong = p => p.g === 'm' && p.d ? '公' : ''; // 过世的男性长辈才称「公」
const given = p => p.name.startsWith(BOOK.sur) ? p.name.slice(BOOK.sur.length) : p.name;
const span = p => p.priv || !p.b ? (p.d ? '已故' : '') : p.d > 1 ? `${p.b}–${p.d}` : p.d ? `${p.b} 年生，已故` : `${p.b} 年生`;
// 女儿的孩子：默认不进书（按父系入谱），「选内容」里可以打开
const waiHas = () => P.some(p => p.father && p.g === 'f' && (p.rk || []).length), wai = () => bk().wai && waiHas();
const kidsOf = p => [...fullKids(p), ...(wai() && p.g === 'f' ? rkOf(p) : [])], upOf = p => byId[p.father] || (p.rel && byId[p.rp]);
const rankIn = p => { const up = upOf(p); if (!up) return ''; const i = kidsOf(up).filter(x => x.g === p.g).indexOf(p); return ('长次三四五六七八九'[i] || GEN[i]) + (p.g === 'm' ? '子' : '女'); };
// 生卒：过世的印到几月几日，在世的只印年份；葬在哪里取墓地那句路线的开头
const life = p => p.priv ? '' : [p.b && `生于 ${p.d > 1 ? dated(p.b, p.bd, p.bl) : p.b + ' 年'}`, p.d > 1 ? `卒于 ${dated(p.d, p.dd, p.dl)}` : p.d ? '已故' : ''].filter(Boolean).join('，');
const buried = p => { const g = p.d && GRAVES[graveKey(p.id)]; return g && g.way ? '葬于' + g.way.split(/[，,。；]/)[0] : ''; };
const kidList = (p, g) => kidsOf(p).filter(k => !k.blank && k.g === g).map(given);
const whose = (p, gu) => { const up = upOf(p); return up ? `${up.blank ? '父亲待补' : given(up)}${up.blank ? '' : gu ? gong(up) : '的'}${rankIn(p)}` : '始祖'; };
function facts(p, gu) { // 小传的第一段：谁的第几个孩子、生卒、配偶、子女
  const sp = partnerOf(p), kids = (g, w) => { const a = kidList(p, g); return a.length ? `${gu ? w[0] + cnNum(a.length) : w[1]}：${a.join('、')}` : ''; };
  return [whose(p, gu), [life(p), buried(p)].filter(Boolean).join('，'), sp && !sp.blank ? `${mateWord(p, gu)}${gu ? '' : ' '}${sp.name}${span(sp) ? `（${span(sp)}）` : ''}` : '', [kids('m', ['子', '儿子']), kids('f', ['女', '女儿'])].filter(Boolean).join('；')].filter(Boolean);
}
function sentence(p) { // 蓝布精装：一个人连成一段话，名字单独加粗放在最前面
  const sp = partnerOf(p), kids = [['m', '子'], ['f', '女']].map(([g, w]) => { const a = kidList(p, g); return a.length ? `生${w}${cnNum(a.length)}：${a.join('、')}` : ''; }).filter(Boolean).join('；');
  return [['', whose(p, true), life(p), buried(p)].filter((x, i) => !i || x).join('，'), sp && !sp.blank ? [(p.g === 'm' ? '妻' : '夫') + sp.name, life(sp)].filter(Boolean).join('，') : '', kids].filter(Boolean).join('。') + '。';
}
const lineage = () => { const out = []; let ps = [byId[BOOK.root]]; while (ps.length) { out.push(ps.filter(p => !p.blank)); ps = ps.flatMap(kidsOf); } return out; }; // 一世一组，按长幼
const paras = t => String(t).split(/\n+/).filter(x => x.trim()).map(p => ({ p: p.trim() }));
const face = p => hasPhoto(p) ? avatarSVG(p) : `<svg viewBox="0 0 40 40"><rect width="40" height="40" fill="${p.g === 'm' ? T.male : T.female}"/><text x="20" y="27" text-anchor="middle" font-size="19" fill="#fff">${esc(p.name.slice(-1))}</text></svg>`;
// 示例的全家福：前排长辈和孩子，后排站着
function famPhoto() {
  const ps = near3().all.flatMap(p => [p, partnerOf(p)]).filter(p => p && !p.d && !p.blank && !p.face), age = p => 2026 - (p.b || 1980);
  const front = ps.filter(p => age(p) > 60 || age(p) < 18), back = ps.filter(p => !front.includes(p));
  const row = (r, y, s) => r.map((p, i) => `<g transform="translate(${150 - r.length * 25 * s / 1.5 + i * 50 * s / 1.5 - (40 * s - 50 * s / 1.5) / 2},${y}) scale(${s})">${avatarArt(p).replace(/^<rect[^>]*\/>/, '')}</g>`).join('');
  return `<svg viewBox="0 0 300 200"><rect width="300" height="200" fill="#d9cbb2"/><rect y="0" width="300" height="150" fill="#e6dcc8"/><path d="M40,0V150M260,0V150" stroke="#cdbd9f" stroke-width="3"/><rect x="118" y="14" width="64" height="26" fill="#a33a2c"/><text x="150" y="33" text-anchor="middle" font-size="17" fill="#f3dfae">家和</text>${row(back, 79, 1.7)}${row(front, 112, 2.2)}</svg>`;
}
const photoArt = f => f.url ? `<img src="${f.url}" alt="">` : f.k === 'fam' ? famPhoto() : oldPhoto(f.k).replace(' class="ph"', '');

// 世系图：最多五代一张；人太多就少画一代，剩下的另起一页，两边互相注明页码。{{p5}} 这种记号排完页再换成页码
// 每个名字上面标「长子」「次女」；一边留一栏写几世和字辈（横排的在左，古籍在右）。小传也印时，配偶在小传里写，图上只留名字，字能大些
function charts(S) {
  const MAX = S.big ? 6 : 9, out = [], queue = [byId[BOOK.root]], c = S.gu ? { ink: '#1f1a16', sub: '#4d443b', line: '#4a3f35' } : S.lan ? { ink: '#1d1b19', sub: '#4a4540', line: '#4a4540' } : { ink: '#2b2520', sub: '#6f655a', line: S.k === 'zhu' ? '#a8503f' : '#8b8072' };
  const mates = !secOn(SEC.find(x => x[0] === 'zhuan')), COL = 44, box = S.lan ? 288 / 448 : 0, FS = 24, RS = S.gu ? 14 : 17;
  while (queue.length) {
    const root = queue.shift(), leaves = (p, d) => d < 2 ? 1 : kidsOf(p).reduce((n, k) => n + leaves(k, d - 1), 0) || 1, depth = (p, d) => d >= deep ? 1 : 1 + Math.max(0, ...kidsOf(p).map(k => depth(k, d + 1)));
    let deep = 5; while (deep > 2 && leaves(root, deep) > MAX) deep--;
    const lv = p => p.gen - root.gen + 1, cut = p => lv(p) === deep && kidsOf(p).length > 0, rows = depth(root, 1), kids = p => lv(p) < deep ? kidsOf(p) : [], shown = []; (function walk(p) { shown.push(p); kids(p).forEach(walk); })(root);
    const long = Math.max(3, ...shown.map(p => p.name.length)), n = leaves(root, deep), last = shown.some(cut) ? 20 : 0;
    let RH = 52 + long * 27 + (S.gu ? 12 : 0) + (mates ? 74 : 0), H = rows * RH + 16 + last;
    if (box) { const h = Math.min((n * 50 + COL) / box, H * 1.35); if (h > H) { RH += (h - H) / rows; H = h; } } // 图占满整页，几世那一栏上下通到边框
    const gap = Math.max(14, Math.min(56, (H * (box || .74) - COL - 20 - n * 36) / Math.max(1, n - 1)));
    const L = layoutTree({ unitW: () => 36, gap, rowH: RH, top: 14, left: 10, base: root.gen, root, kids }), w = L.width + COL, W = box ? Math.max(w, H * box) : w, full = box ? W / box : H, dy = (full - H) / 2;
    const g = hang(L, { UW: 36, RH, fs: FS, rs: RS, rh: !S.gu, drop: 15, rank: rankIn, spouse: mates, ss: 15, mate: S.gu ? null : (p, sp) => (p.g === 'm' ? '妻' : '夫') + sp.name, f: S.tr, c, nm: p => p.blank ? '□□' : p.name, tail: p => cut(p) ? (x, y) => `<text x="${x}" y="${y + 2}" text-anchor="middle" font-size="15" fill="${T.zibei}">${S.tr('接')}{{${p.id}}}${S.tr('页')}</text>` : null });
    const X = S.gu ? W - COL : COL, cx = S.gu ? W - COL / 2 : COL / 2, col = [...Array(rows).keys()].map(i => { const z = zi(root.gen + i), y = dy + i * RH + (RH - (z ? 72 : 42)) / 2 + 24;
      return `${i ? `<path d="M${S.gu ? X : 0},${dy + i * RH + 6}h${COL}" stroke="${c.line}" stroke-width=".9"/>` : ''}${vtext(GEN[root.gen - 1 + i] + '世', cx, y, 19, c.ink, 600)}${z ? vtext(S.tr(z), cx, y + 48, 19, S.lan ? c.sub : T.zibei) : ''}`; }).join('');
    queue.push(...shown.filter(cut));
    out.push({ id: root.id, who: new Set(shown.filter(p => !cut(p))), f: `${S.lan ? '' : `<h2>${S.tr(out.length ? `${given(root)}${gong(root)}一支` : clan() + '世系图')}</h2>`}<svg class="ct" viewBox="0 0 ${W} ${full}"><path d="M${X},0V${full}" stroke="${c.line}" stroke-width=".9"/>${col}<g transform="translate(${(S.gu ? 0 : COL) + (W - w) / 2},${dy})">${g}</g></svg>` });
  }
  return out;
}
const kinWalk = (p, d, gu) => rkOf(p).flatMap(k => { const m = partnerOf(k); return [{ p: `${'　'.repeat(d)}${k.g === 'm' ? '子' : '女'} ${k.name}${span(k) ? `（${span(k)}）` : ''}${!k.rel ? `，见第${GEN[k.gen - 1]}世` : m ? `，${mateWord(k, gu)}${gu ? '' : ' '}${m.name}` : ''}`, c: 'l1' }, ...(k.rel ? kinWalk(k, d + 1, gu) : [])]; });

const MAKE = {
  xu: () => [...paras(bk().text.xu), { p: `${byId[ME].name}　${bk().date.replace('修', '')}`, c: 'sign' }], yuan: () => paras(bk().text.yuan), xun: () => bk().text.xun.split(/\n+/).filter(Boolean).map(p => ({ p, c: 'motto' })), hou: () => paras(bk().text.hou),
  fan: S => { const r = byId[BOOK.root]; return [`本谱从始祖${r.blank ? '' : given(r)}${r.blank ? '' : gong(r)}记起，共 ${maxGen()} 世 ${heads(P)} 人。`, `按父系入谱：本姓男子和配偶、本姓女儿都记；${wai() ? '女儿的孩子也记上，写明是谁的孩子' : '女儿的孩子记在夫家'}。`,
    `世系图上的兄弟姐妹，${TS.order === 'dx' ? '老大居中，老二在西，老三在东，依次往两边排' : '从左到右，由长到幼'}。`, '世系图五代一张，排不下的注明接第几页。', '过世的人印生卒日期和葬在哪里，在世的人只印出生年份，手机号、住址都不印。', '没有查清的地方留空，等后人补上。'].map((p, i) => ({ p: `${GEN[i]}、${p}`, c: 'li' })); },
  move: () => BOOK.moves.flatMap(([y, t]) => [{ h: 'h4', t: y }, { p: t }]),
  zi: S => [{ f: `<h2>${S.tr('字辈')}</h2><div class="zg">${BOOK.zb.map((c, i) => `<div class="${i < maxGen() - BOOK.off ? '' : 'un'}"><b>${S.tr(c)}</b><span>${GEN[i + BOOK.off]}世</span></div>`).join('')}</div><small>${S.tr('一代一个字，浅色的留给以后的子孙')}</small>` }],
  photo: S => pics().reduce((a, f, i) => { const s = `<figure>${photoArt(f)}<figcaption>${esc(S.f(f.t || ''))}</figcaption></figure>`; if (i % 2) a[a.length - 1].f += s; else a.push({ f: s }); return a; }, []),
  tu: S => charts(S),
  tuZhuan: (S, who) => lineage().flatMap((ps, i) => ps.filter(p => !who || who.has(p)).flatMap(p => { const g = GEN[i] + '世', sp = partnerOf(p);
    return [{ p: sentence(p), lead: given(p), c: 'per', g }, ...paras(p.bio || '').map(b => ({ ...b, g })), ...(sp && sp.bio ? paras(`${sp.name}：${sp.bio}`).map(b => ({ ...b, g })) : [])]; })),
  zhuan: S => S.lan ? MAKE.tuZhuan(S) : lineage().flatMap((ps, i) => !ps.length ? [] : [{ h: 'h3', t: `第${GEN[i]}世${zi(i + 1) ? `　${zi(i + 1)}字辈` : ''}` }, ...ps.flatMap(p => { const f = facts(p, S.gu), sp = partnerOf(p), more = [...paras(p.bio || ''), ...(sp && sp.bio ? paras(`${sp.name}：${sp.bio}`) : [])];
    return [...(S.gu || S.k === 'zhu' ? [{ h: 'h4', t: p.name }, { p: f.join('。') + '。' }] : [{ b: `<div class="pc1"><i>${face(p)}</i><div><b>${esc(p.name)}</b>${f.map(x => `<span>${esc(x)}</span>`).join('')}</div></div>`, keep: more.length }]), ...more]; })]),
  old: S => PAGES.map((_, i) => ({ f: `<h2>${S.tr('老谱影印')}</h2><div class="op">${pageImg(i)}</div><small>${S.f(`第 ${i + 1} 页`)}</small>` })),
  grave: S => graves().map(p => { const g = GRAVES[p.id], sp = partnerOf(p); return { f: `<h2>${esc(S.tr(p.name))}${S.tr('墓')}</h2>${mapSVG(g)}<div class="gi">${[sp && sp.d ? `与${sp.name}合葬` : '', g.dir >= 0 ? DIRS[g.dir] : '', g.env, g.way, g.year].filter(Boolean).map(t => `<span>${esc(S.f(t))}</span>`).join('')}</div>` }; }),
  kin: S => kinHosts().flatMap(p => { if (!p.rp) return [{ h: 'h4', t: `${p.name}一家` }, { p: `${p.name}，${mateWord(p, S.gu)}${partnerOf(p) ? partnerOf(p).name : '（待补）'}`, c: 'l1' }, ...kinWalk(p, 1, S.gu)];
    let top = p; while (top.rp) top = byId[top.rp]; const m = partnerOf(top); return [{ h: 'h4', t: `${p.name}的${p.g === 'f' ? '娘家' : '父母家'}` }, { p: `${top.blank ? '父亲待补' : top.name}${span(top) ? `（${span(top)}）` : ''}${m ? `，${mateWord(top, S.gu)}${S.gu ? '' : ' '}${m.name}` : ''}`, c: 'l1' }, ...kinWalk(top, 1, S.gu)]; }),
  list: S => { const cl = P.filter(p => p.claimed && !p.me).map(p => p.name); return [...(byId[ME].blank ? [] : [{ p: `发起：${byId[ME].name}`, c: 'l1' }]), ...(cl.length ? [{ p: `参加：${cl.join('、')}`, c: 'l1' }] : []), { p: `时间：${bk().date}`, c: 'l1' }, { h: 'h4', t: '领谱' }, { p: '本谱共印＿＿＿本，这是第＿＿＿本。', c: 'l1' }, { p: '领谱人＿＿＿＿＿＿', c: 'l1' }, { p: '日　期＿＿＿＿＿＿', c: 'l1' }]; },
  xuye: S => [0, 1].map(() => ({ f: `<h2>${S.tr('续谱')}</h2><div class="xy">${[0, 1, 2].map(() => ['姓名', '父亲', '生卒', '配偶', '子女'].map(t => `<p><span>${S.tr(t)}</span></p>`).join('')).join('<hr>')}</div>` })),
};

// ---------- 分页：先在看不见的页面里排，放不下就换页 ----------
function build(style, big, font = bk().font) {
  const S = { k: style, big, font, gu: style === 'gu', lan: style === 'lan' }; S.cn = S.gu || S.lan; S.tr = S.gu ? trText : s => String(s); S.f = S.gu ? s => trText(cnText(s)) : S.lan ? cnText : s => String(s); // cn：汉字数字，书口印书名和页码
  const host = document.createElement('div'); host.className = `bk ${style} fs-${font}${big ? ' big' : ''} odd ghost`; host.innerHTML = '<div class="bd"></div>'; $('#phone').appendChild(host);
  const bd = host.firstChild, fits = a => { bd.innerHTML = join(a); return bd.scrollHeight <= bd.clientHeight + 1 && bd.scrollWidth <= bd.clientWidth + 1; };
  const para = (t, b, more) => `<p class="${b.c || ''}${more ? ' more' : ''}">${b.lead && !more ? `<b>${esc(b.lead)}</b>` : ''}${esc(t)}</p>`;
  // 带 g 的（蓝布精装的小传）排成表：左边一格写几世，右边一人一格
  const join = a => { let h = '', g = ''; a.forEach(x => { if (x.g !== g) { if (g) h += '</div></div>'; g = x.g || ''; if (g) h += `<div class="gn"><i>${[...g].map(c => `<b>${c}</b>`).join('')}</i><div>`; } h += x.s; }); return h + (g ? '</div></div>' : ''); };
  function flow(blocks) {
    const tb = !!(blocks[0] || {}).g; bd.className = tb ? 'bd tb' : 'bd';
    const out = []; let cur = [];
    const turn = () => { let k = cur.length; while (k && cur[k - 1].keep) k--; const carry = k ? cur.slice(k) : []; const now = k ? cur.slice(0, k) : cur; if (now.length) out.push({ s: join(now), tb }); cur = carry; }; // 标题不单独留在页尾
    blocks.forEach((b, i) => {
      if (b.f) { turn(); out.push({ s: b.f, flat: true, id: b.id }); return; }
      if (b.h || b.b) { const x = { s: b.b || `<${b.h}>${esc(S.f(b.t))}</${b.h}>`, keep: b.h || b.keep }; if (!fits([...cur, x])) turn(); cur.push(x); return; }
      let t = S.f(b.p), more = false;
      while (!fits([...cur, { s: para(t, b, more), g: b.g }])) {
        let lo = 0, hi = t.length; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (fits([...cur, { s: para(t.slice(0, m), b, more), g: b.g }])) lo = m; else hi = m - 1; }
        while (lo > 1 && '，。；：、！？）」'.includes(t[lo])) lo--; // 标点不放在下一页开头
        if (lo < 12 && cur.length) { const n = cur.length; turn(); if (cur.length < n) continue; } // 剩的地方太小，整段放下一页
        lo = Math.max(lo, 1); cur.push({ s: para(t.slice(0, lo), b, more), g: b.g }); turn(); t = t.slice(lo); more = true;
      }
      cur.push({ s: para(t, b, more), g: b.g, keep: (blocks[i + 1] || {}).c === 'sign' }); // 落款不单独占一页，带着上一段一起走
    });
    if (cur.length) out.push({ s: join(cur), tb });
    return out;
  }
  const body = [], toc = [], at = {}; // at：世系图里每一支在第几页
  const on = SEC.filter(secOn), pair = S.lan && ['tu', 'zhuan'].every(k => on.some(x => x[0] === k)), add = (ps, n) => ps.forEach(p => { body.push({ ...p, sec: n }); if (p.id) at[p.id] = body.length; });
  on.forEach(([k, n]) => {
    if (pair && k === 'zhuan') return; // 和世系图排在一起了
    if (pair && k === 'tu') { // 蓝布精装：左页一张世系图，右页接着写图上这些人
      charts(S).forEach((c, j) => {
        if (!j && body.length % 2 === 0) add([{ flat: true, s: `<div class="tp"><b>世系</b><span>左页看图，右页看人</span></div>` }], n); // 让第一张图落在左页
        if (!j) toc.push([n, body.length + 1, k]); add([{ s: c.f, flat: true, ct: true, id: c.id }], n);
        if (!j) toc.push(['家人小传', body.length + 1, 'zhuan']); add(flow(MAKE.tuZhuan(S, c.who)), '家人小传'); });
      return; }
    const bs = MAKE[k](S), own = bs[0] && bs[0].f && k !== 'photo', all = own ? bs : k === 'photo' ? bs.map((b, i) => i ? b : { f: `<h2>${S.tr(n)}</h2>${b.f}` }) : [{ h: 'h2', t: n }, ...bs];
    let ps = flow(all); const last = ps[ps.length - 1];
    if (ps.length > 1 && !last.flat && last.s.replace(/<[^>]*>/g, '').length < 60) { // 最后一页只剩一两行：行距收紧一点，能省下这一页就用紧的
      host.classList.add('tight'); const t = flow(all); host.classList.remove('tight'); if (t.length < ps.length) ps = t.map(p => ({ ...p, tight: true })); }
    toc.push([n, body.length + 1, k]); add(ps.map(p => S.lan && k === 'tu' ? { ...p, ct: true } : p), n);
  });
  host.remove();
  const no = n => S.cn ? cnNum(n) : n, b = bk();
  body.forEach((p, i) => { p.no = i + 1; p.s = p.s.replace(/\{\{(\w+)\}\}/g, (_, id) => no(at[id])); });
  const front = [{ cover: 1 }, { flat: true, half: true, s: `<div class="tp"><b>${esc(S.f(b.title))}</b>${BOOK.hall ? `<span>${esc(S.tr(BOOK.hall))}</span>` : ''}<em>${esc(S.f(b.date))}</em></div>` },
    { s: `<h2>${S.tr('目录')}</h2><div class="toc">${toc.map(([n, p]) => `<div data-act="bkTo:${p + 2}"><b>${S.tr(n)}</b><i></i><span>${no(p)}</span></div>`).join('')}</div>`, sec: '目录', toc: true }];
  return { S, toc, num: Object.fromEntries(SEC.map(([k, n]) => [k, body.filter(p => p.sec === n).length])), pages: [...front, ...body, { back: 1 }] };
}
// 一页的完整样子。正面（封面、扉页、单数页）和背面（双数页）的书口在两边交替：横排的书正面在右手边，古籍在左手边
const front = (B, i) => !i || (i % 2 === 1 && i < B.pages.length - 1);
function pageHTML(B, i, mark = true) {
  const p = B.pages[i], S = B.S, cls = `bk ${S.k} fs-${S.font}${S.big ? ' big' : ''} ${front(B, i) ? 'odd' : 'even'}${p.tight ? ' tight' : ''}`, wm = mark && !bk().paid ? `<div class="wm">${`<span>${esc(bk().title)}　预览</span>`.repeat(6)}</div>` : '';
  if (p.cover || p.back) return `<div class="${cls} cv">${p.cover ? coverSVG(S) : backSVG(S)}${wm}</div>`;
  const t = esc(S.f(bk().title)), n = p.no ? (S.cn ? cnNum(p.no) : p.no) : '', head = p.half ? '' : S.cn ? `<div class="gs"><b>${t}</b><i></i><span>${S.tr(p.sec || '')}</span><em>${n}</em></div>` : `<div class="rh"><span>${t}</span><span>${p.sec || ''}</span></div><div class="fo">${n}</div>`;
  return `<div class="${cls}${p.half ? ' half' : ''}"><div class="fr"></div>${head}<div class="bd${p.flat ? ' flat' : ''}${p.toc ? ' tc' : ''}${p.tb ? ' tb' : ''}${p.ct ? ' cp1' : ''}">${p.s}</div>${wm}</div>`;
}
// 封面上的山脊：几层正弦叠出来，主峰加一个隆起
function ridge(w, h, base, amp, seed, peakAt) {
  let d = `M0,${h}`;
  for (let x = 0; x <= w; x += 5) {
    const y = base - amp * (0.45 * Math.sin(x / 47 + seed) + 0.25 * Math.sin(x / 19 + seed * 2.3) + 0.1 * Math.sin(x / 7 + seed * 4.1))
      - amp * 1.3 * Math.exp(-Math.pow((x - w * peakAt) / 60, 2));
    d += ` L${x},${y.toFixed(1)}`;
  }
  return d + ` L${w},${h} Z`;
}
// ---------- 封面、封底 ----------
const BK_HILL = (() => { const w = 370, h = 520, L = [[.60, 16, 3.1, .34, '#8b9896', .5], [.71, 22, 1.3, .72, '#6d7c7b', .5], [.84, 24, 4.2, .24, '#4d5b5b', .55]];
  return `${L.map(([f, a], i) => `<linearGradient id="bkh${i}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${h * f - a * 2.4}" y2="${h * f + 90}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="bkm${i}"><rect width="${w}" height="${h}" fill="url(#bkh${i})"/></mask>`).join('')}${L.map(([f, a, s, pk, col, op], i) => `<path d="${ridge(w, h, h * f, a, s, pk)}" fill="${col}" opacity="${op}" mask="url(#bkm${i})"/>`).join('')}`; })();
$('#phone').style.setProperty('--bkHill', `url("${svgURI(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 370 520'>${BK_HILL}</svg>`)}")`);
const cvText = (s, x, y0, y1, size, fill) => { const cs = [...s], z = Math.min(size, (y1 - y0) / cs.length / 1.18); return cs.map((c, i) => `<text x="${x}" y="${y0 + z + i * z * 1.18}" text-anchor="middle" font-size="${z}" font-weight="600" fill="${fill}">${esc(c)}</text>`).join(''); };
const CLOTH2 = `<pattern id="bkC" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 1H4M1 0V4" stroke="#fff" stroke-opacity=".07"/><path d="M0 3H4M3 0V4" stroke="#000" stroke-opacity=".1"/></pattern>`;
const BROCADE = `<pattern id="bkB" width="44" height="44" patternUnits="userSpaceOnUse"><g fill="none" stroke="#d9a94f" stroke-opacity=".3" stroke-width="1.1"><path d="M22 2 42 22 22 42 2 22Z"/><path d="M22 10 34 22 22 34 10 22Z"/><circle cx="22" cy="22" r="4.5"/><path d="M0 8 8 0M36 0l8 8M0 36l8 8M44 36l-8 8"/><circle r="5"/><circle cx="44" r="5"/><circle cy="44" r="5"/><circle cx="44" cy="44" r="5"/></g></pattern>`;
const NAVY = BROCADE.replaceAll('#d9a94f', '#9db4cf').replace('bkB', 'bkN').replace('.3"', '.2"');
function coverSVG(S) {
  const b = bk(), t = S.f(b.title), d = S.f(b.date), hall = S.tr(BOOK.hall || ''), svg = s => `<svg viewBox="0 0 370 520">${s}</svg>`;
  if (S.k === 'lan') { const z = Math.min(50, 250 / [...t].length); return svg(`<defs>${NAVY}</defs><rect width="370" height="520" fill="#22364f"/><rect width="370" height="520" fill="url(#bkN)"/><path d="M26 0V520" stroke="#0f1c2c" stroke-width="3" opacity=".55"/><path d="M29 0V520" stroke="#fff" stroke-width="1" opacity=".12"/>
    <g fill="none" stroke="#d9b56a"><path d="M66 150H332M66 ${168 + z * 1.5}H332" stroke-width="1.6"/><path d="M66 155H332M66 ${163 + z * 1.5}H332" stroke-width=".6"/></g><text x="${199 + z * .09}" y="${159 + z * 1.12}" text-anchor="middle" font-size="${z}" letter-spacing="${z * .18}" fill="#ecca82">${esc(t)}</text>
    <text x="201" y="452" text-anchor="middle" font-size="16" letter-spacing="4" fill="#d9b56a">${esc(hall)}</text><text x="200" y="476" text-anchor="middle" font-size="13" letter-spacing="2" fill="#d9b56a">${esc(d)}</text>`); }
  if (S.k === 'gu') return svg(`<defs>${CLOTH2}</defs><rect width="370" height="520" fill="#2c4054"/><rect width="370" height="520" fill="url(#bkC)"/>
    <rect x="34" y="34" width="78" height="330" fill="#f2e8d2"/><rect x="39" y="39" width="68" height="320" fill="none" stroke="#2b2520" stroke-width="1.6"/><rect x="43" y="43" width="60" height="312" fill="none" stroke="#2b2520" stroke-width=".6"/>${cvText(t, 73, 62, 338, 44, '#1f1a16')}
    <g stroke="#e9dfc9" stroke-width="1.6"><path d="M340 0V520M340 44H370M340 188H370M340 332H370M340 476H370M340 18H370M340 502H370"/></g>`);
  if (S.k === 'zhu') return svg(`<defs>${BROCADE}</defs><rect width="370" height="520" fill="#8f2a20"/><rect width="370" height="520" fill="url(#bkB)"/><rect x="18" y="18" width="334" height="484" fill="none" stroke="#d9a94f" stroke-width="1.5"/>
    <rect x="130" y="78" width="110" height="330" fill="#7c2119" stroke="#d9a94f" stroke-width="2"/><rect x="137" y="85" width="96" height="316" fill="none" stroke="#d9a94f" stroke-width=".8"/>${cvText(t, 185, 104, 384, 52, '#efc878')}<text x="185" y="456" text-anchor="middle" font-size="15" letter-spacing="4" fill="#efc878">${esc(hall || d)}</text>`);
  if (S.k === 'shan') return svg(`<rect width="370" height="520" fill="#f3eee3"/>${BK_HILL}<circle cx="104" cy="118" r="30" fill="#b9563f" opacity=".5"/>${cvText(t, 282, 60, 300, 46, '#2b2520')}
    <rect x="268" y="318" width="28" height="28" rx="3" fill="#a33a2c"/><text x="282" y="338.5" text-anchor="middle" font-size="18" fill="#f6efe2">${esc((BOOK.sur || '家')[0])}</text><text x="44" y="478" font-size="13" letter-spacing="2" fill="#4a4540">${esc([hall, d].filter(Boolean).join(' · '))}</text>`);
  const fam = pics()[0]; const ys = P.map(p => p.b).filter(Boolean);
  return `<div class="xc"><div class="xp">${fam ? photoArt(fam) : famPhoto()}</div><b>${esc(t)}</b><span>${GEN[maxGen() - 1]}代 ${heads(P)} 人${ys.length ? ` · ${Math.min(...ys)} 年至今` : ''}</span><em>${esc([hall, d].filter(Boolean).join(' · '))}</em></div>`;
}
const backSVG = S => `<svg viewBox="0 0 370 520"><defs>${CLOTH2}${BROCADE}${NAVY}</defs>${{ lan: '<rect width="370" height="520" fill="#22364f"/><rect width="370" height="520" fill="url(#bkN)"/><path d="M344 0V520" stroke="#0f1c2c" stroke-width="3" opacity=".55"/>', gu: '<rect width="370" height="520" fill="#2c4054"/><rect width="370" height="520" fill="url(#bkC)"/><g stroke="#e9dfc9" stroke-width="1.6"><path d="M30 0V520M30 44H0M30 188H0M30 332H0M30 476H0M30 18H0M30 502H0"/></g>', zhu: '<rect width="370" height="520" fill="#8f2a20"/><rect width="370" height="520" fill="url(#bkB)"/><rect x="18" y="18" width="334" height="484" fill="none" stroke="#d9a94f" stroke-width="1.5"/>',
  shan: `<rect width="370" height="520" fill="#f3eee3"/>${BK_HILL}`, xiang: '<rect width="370" height="520" fill="#f4f1ec"/><rect x="165" y="250" width="40" height="2" fill="#a33a2c"/>' }[S.k]}</svg>`;

// ---------- 做一本书：选内容 → 选样式 → 翻页看 ----------
const BK = { step: 1, i: 0, zoom: false, from: 'tree', B: null };
const rebuild = () => { const b = bk(); BK.B = build(b.style, b.big); BK.i = Math.min(BK.i, BK.B.pages.length - 1); return BK.B; };
ACT.book1 = () => { BK.from = tab === 'book' ? BK.from : tab; BK.step = 1; BK.i = 0; BK.zoom = false; setTab('book'); };
ACT.bkStep = n => { BK.step = +n; BK.zoom = false; drawBook(); };
function drawBook() {
  const y = $('#pgBook .scroll')?.scrollTop || 0, same = $('#pgBook').dataset.step === String(BK.step); $('#pgBook').dataset.step = BK.step;
  $('#pgBook').innerHTML = `<div class="steps">${['选内容', '选样式', '翻页看'].map((t, i) => `<span class="${BK.step === i + 1 ? 'on' : ''}" data-act="bkStep:${i + 1}"><i>${i + 1}</i>${t}</span>`).join('')}</div>${[bkPick, bkStyle, bkView][BK.step - 1]()}`;
  if (same && $('#pgBook .scroll')) $('#pgBook .scroll').scrollTop = y;
  if (BK.step === 2) fitThumbs($('#pgBook')); if (BK.step === 3) showPage(0);
}
function bkPick() {
  const b = bk(), B = rebuild(), num = B.num;
  const go2 = { move: 'moves', zi: 'zibei', photo: 'bkPhotos', old: 'pages', grave: 'bkAsk:grave', kin: 'bkAsk:kin' };
  const row = x => { const [k, n, t, d] = x, has = secHas(k), on = secOn(x), edit = t === 'write' ? 'bkWrite:' + k : t === 'photo' ? go2[k] : '';
    return `<div class="br"><div${edit ? ` data-act="${edit}"` : ''}><b>${n}</b><span>${on ? `${num[k]} 页 · ${d}` : d}</span></div>${!has ? `<u data-act="${edit || go2[k]}">${t === 'write' ? '写一篇' : '去添加'} ›</u>` : `${edit ? `<u data-act="${edit}">${t === 'write' ? '修改' : '管理'}</u>` : ''}<span class="sw2${on ? ' on' : ''}" data-act="bkSw:${k}"></span>`}</div>`; };
  const card = (t, k) => `<div class="card"><div class="ch">${t}</div>${k === 'auto' ? `<div class="br"><div data-act="bkCover"><b>封面和目录</b><span>${esc(b.title)} · ${esc(b.date)}</span></div><u data-act="bkCover">修改</u></div>` : ''}${SEC.filter(x => x[2] === k).map(row).join('')}</div>`;
  return `<div class="scroll">${card('自动排好的', 'auto')}${card('自己写的，没写就不印', 'write')}${card('照片', 'photo')}${card('默认不印，要印就打开', 'more').replace(/<\/div>$/, `<div class="br"><div><b>女儿的孩子</b><span>${waiHas() ? '画进世系图，也写小传' : '有的话画进世系图，也写小传'}</span></div>${waiHas() ? `<span class="sw2${b.wai ? ' on' : ''}" data-act="bkWai"></span>` : '<u data-act="bkAsk:wai">去添加 ›</u>'}</div></div>`)}</div><div class="bfoot">${btns([`下一步：选样式（共 ${B.pages.length} 页）`, 'bkStep:2', 1])}</div>`;
}
ACT.bkSw = k => { const b = bk(), x = SEC.find(s => s[0] === k), m = x[2] === 'more' ? b.on : b.off; m[k] = !m[k]; drawBook(); };
// 书里缺的，直接选人去填：墓地选先人，亲戚选姑姑、妈妈、妻子，女儿的孩子选女儿
const ASK = { grave: ['给谁记墓地？', p => p.d && !p.blank, 'graveEdit'], kin: ['加谁家的亲戚？', p => !p.blank && !isKid(p) && p.g === 'f' && (isBlood(p) || byId[ME].mother === p.id || partnerOf(p) === byId[ME]), 'fam'], wai: ['加谁的孩子？', p => !p.blank && !isKid(p) && p.g === 'f' && isBlood(p), 'fam'] };
ACT.bkAsk = k => { const [t, f, act] = ASK[k], ps = P.filter(f); if (!ps.length) return toast('先在树上把人加上'); show(title(t) + names(ps, `bkFill:${act}`) + btns(['取消', 'close'])); };
ACT.bkFill = a => { const [act, id] = a.split(':'); closeSheet(); setTab('tree'); if (cur !== 'A') go('A'); ACT[act](id); };
ACT.bkWai = () => { bk().wai = !bk().wai; drawBook(); };
ACT.bkCover = () => show(title('封面') + field('书名', input('bkT', bk().title, '例如 张氏族谱', 'maxlength="10"')) + field('落款', input('bkD', bk().date, '例如 2026 年冬修', 'maxlength="14"')) + btns(['取消', 'close'], ['保存', 'bkCoverSave', 1]));
ACT.bkCoverSave = () => { if (!val('bkT')) return toast('书名不能空着'); bk().title = val('bkT'); bk().date = val('bkD'); closeSheet(); drawBook(); };
// 范文：填好自家的姓、始祖，改几个字就能用
const SAMPLE = { xu: () => `家有谱，就像树有根。\n我们${BOOK.sur}家从始祖${byId[BOOK.root].blank ? '' : given(byId[BOOK.root])}算起，到今天已经${GEN[maxGen() - 1]}代。趁家里老人还记得，把能问到的都记下来，不清楚的先空着，等知道的人来补。\n愿后来的孩子翻开它，知道自己从哪里来，也愿意接着往下写。`,
  yuan: () => `${BOOK.sur || '我们'}姓的来历，老人是这样说的：\n（写上听来的说法，或者从老谱里抄下来）\n我们这一支${BOOK.hall ? `堂号「${BOOK.hall}」，` : ''}祖上从＿＿＿迁来，到现在大约＿＿＿年。`, xun: () => '孝敬父母，友爱兄弟。\n勤俭持家，诚实待人。\n读书明理，量力助人。\n遇事商量，家和为先。',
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
  const card = (k, [n, d, z]) => { const B = build(k, b.big), at = t => B.pages.findIndex(p => p.sec === t && (t !== '世系图' || p.ct || k !== 'lan')), th = i => `<div class="th">${pageHTML(B, Math.max(i, 1), false)}</div>`, w = k === 'lan';
    return `<div class="${w ? 'wide' : ''}${b.style === k ? ' on' : ''}" data-act="bkSty:${k}">${w ? `<div class="three"><div class="th">${pageHTML(B, 0, false)}</div><div class="open">${th(at('世系图'))}${th(at('家人小传'))}</div></div>` : `<div class="two">${th(at('家人小传'))}<div class="th">${pageHTML(B, 0, false)}</div></div>`}<b>${n}</b><span>${d}</span><span>${z}</span></div>`; };
  return `<div class="scroll"><div class="sty">${Object.entries(STY).map(([k, v]) => card(k, v)).join('')}</div>
    <div class="card">${fontRow('book')}<div class="br"><div><b>字的大小</b><span>大字版给老人看，页数会多一些</span></div><span class="seg">${[['', '标准'], ['1', '大字']].map(([v, t]) => `<i class="${!!v === b.big ? 'on' : ''}" data-act="bkBig:${v}">${t}</i>`).join('')}</span></div></div></div>
    <div class="bfoot">${btns(['下一步：翻开看看', 'bkStep:3', 1])}</div>`;
}
const fitThumbs = el => el.querySelectorAll('.th').forEach(t => { t.firstChild.style.transform = `scale(${t.clientWidth / 370})`; });
ACT.bkSty = k => { bk().style = k; BK.i = 0; document.querySelectorAll('.sty>div').forEach(e => e.classList.toggle('on', e.dataset.act === 'bkSty:' + k)); };
ACT.font = a => { const [k, v] = a.split(':'); if (k !== 'book') { PR.font[k] = v; return k === 'map' ? ACT.map() : ACT.cloth(); } bk().font = v; $('#sheet').classList.contains('on') ? ACT.bkPrint() : drawBook(); };
ACT.bkBig = v => { bk().big = !!v; BK.i = 0; drawBook(); };

function bkView() {
  const B = rebuild(), rtl = B.S.gu, pv = `<span data-act="bkGo:-1" id="bkPrev">上一页</span>`, nx = `<span data-act="bkGo:1" id="bkNext">下一页</span>`;
  return `<div class="bstage" id="bst"></div><div class="bbar"><u data-act="bkToc">目录</u>${rtl ? nx : pv}<em id="bkNo"></em>${rtl ? pv : nx}<u data-act="bkZoom" id="bkZ">放大</u></div>
    <div class="bfoot">${btns([bk().paid ? '保存 PDF' : '存整本 PDF', 'bkPdf'], ['印成书寄到家', 'bkPrint', 1])}</div>`;
}
function showPage(dir) { // dir：往后翻 1，往前翻 -1，0 不带动画
  const B = BK.B, st = $('#bst'), rtl = B.S.gu, r = st.getBoundingClientRect(), s = Math.min((r.width - 28) / 370, (r.height - 20) / 520) * (BK.zoom ? 1.9 : 1);
  st.classList.toggle('zoom', BK.zoom); st.innerHTML = `<div class="bfit${dir ? (dir > 0) === rtl ? ' inL' : ' inR' : ''}" style="width:${370 * s}px;height:${520 * s}px">${pageHTML(B, BK.i)}<div class="sp ${front(B, BK.i) === rtl ? 'r' : 'l'}"></div></div>`;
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
// 三种：纸质的装订成书、纸质的大单页、布艺的布挂图。后两种印的都是一整张吊线图，显示什么跟着「显示设置」走（称呼不印）
const paperSVG = () => { const s = C.sheet(1.414); return `<svg class="pp fs-${PR.font.map}" viewBox="0 0 ${s.w} ${s.h}">${s.svg}</svg>`; };
function clothSVG() { // 布挂图：上下两根木杆，上面一根挂绳
  const s = C.sheet(1.5), w = s.w, h = s.h, u = w / 100, rod = (y, t) => `<rect x="${-5 * u}" y="${y}" width="${w + 10 * u}" height="${t}" rx="${t / 2}" fill="#6a4326"/><rect x="${-5 * u}" y="${y + t * .18}" width="${w + 10 * u}" height="${t * .16}" fill="#fff" opacity=".22"/>`;
  return `<svg class="cl2 fs-${PR.font.cloth}" viewBox="${-7 * u} ${-22 * u} ${w + 14 * u} ${h + 28 * u}"><defs><pattern id="clothW" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 1.2H5M1.2 0V5" stroke="#8a6a3c" stroke-opacity=".2"/><path d="M0 3.7H5M3.7 0V5" stroke="#fff" stroke-opacity=".28"/></pattern></defs>
    <path d="M${12 * u} ${-2 * u}L${w / 2} ${-20 * u}L${w - 12 * u} ${-2 * u}" fill="none" stroke="#8c2f22" stroke-width="${1.1 * u}" stroke-linejoin="round"/><rect width="${w}" height="${h}" fill="#ecdfc2"/><rect width="${w}" height="${h}" fill="url(#clothW)"/>
    <g transform="translate(${w * .035} ${h * .035}) scale(.93)">${s.svg.replaceAll('#f4eee2', '#ecdfc2')}</g>${rod(-3.4 * u, 5 * u)}${rod(h - 1.6 * u, 6 * u)}</svg>`;
}
ACT.export = () => { const B = build(bk().style, bk().big), n = ORDERS.length;
  show(title('导出和打印') + `<div class="kindT">纸质</div><div class="two2"><div data-act="book1"><div class="pic"><div class="th">${pageHTML(B, 0, false)}</div></div><b>装订成书</b><span>世系图加小传</span></div>
    <div data-act="map"><div class="pic">${paperSVG()}</div><b>大单页</b><span>全家在一张大纸上</span></div></div>
    <div class="kindT">布艺</div><div class="one1" data-act="cloth"><div class="pic">${clothSVG()}</div><div><b>布挂图</b><span>配木杆和挂绳，过年挂出来，平时卷起来收好</span></div></div>${n ? `<div class="lnk" data-act="orders"><b>我的订单</b><span>${ordNow() || n + ' 笔'}</span><em>›</em></div>` : ''}`); fitThumbs($('#sheet')); };
ACT.map = () => show(title('大单页', '全家人在一张大纸上') + fontRow('map') + `<div class="prev">${paperSVG()}</div><div class="rows">
  ${row3('保存高清图片', '存到手机相册，可以发给家人', 'toast:高清图片已存到手机相册', '免费')}
  ${row3('保存打印文件', 'PDF，拿去打印店就能印', 'toast:PDF 已生成，可以转发或下载', '免费')}
  ${row3('帮我印好寄到家', '选纸的大小和份数', 'print')}</div>` + btns(['返回', 'export']));
// 纸和布的大小：[名字, 短边, 长边（毫米）, 说明]。布的尺寸先按常见整数写，等和印厂定
const SIZES = { map: [['A3', 297, 420, '两张 A4 纸大'], ['A2', 420, 594, '四张 A4 纸大'], ['A1', 594, 841, '八张 A4 纸大']], cloth: [['小幅', 600, 900, '60×90 厘米'], ['中幅', 800, 1200, '80×120 厘米'], ['大幅', 1000, 1500, '100×150 厘米']] };
const UNIT = { book: '本', map: '份', cloth: '幅' };
const PR = { kind: 'map', size: {}, font: { map: 'hei', cloth: 'hei' }, n: 1, addr: false };
// 每种大小印出来名字有多高；推荐最小的、名字够 1 厘米的那种，人越多推荐得越大
const sizes = k => { const s = C.sheet(k === 'cloth' ? 1.5 : 1.414), a = SIZES[k].map(([n, w, h, d]) => ({ n, w, h, d, mm: s.mm(w, h) })), best = a.find(x => x.mm >= 10) || a[a.length - 1]; return { wide: s.wide, a, best, now: a.find(x => x.n === PR.size[k]) || best }; };
const sizeRows = k => { const { wide, a, best, now } = sizes(k), z = 40 / a[2].h; return `<div class="mats">${a.map(x => { const w = x.w * z, h = x.h * z; return `<div class="${x === now ? 'on' : ''}" data-act="size:${x.n}"><i><u class="${k === 'cloth' ? 'cloth' : ''}" style="width:${wide ? h : w}px;height:${wide ? w : h}px"></u></i><div><b>${x.n}${x === best ? '<em>推荐</em>' : ''}</b><span>${x.d}，名字 ${(x.mm / 10).toFixed(1)} 厘米高</span></div></div>`; }).join('')}</div>`; };
ACT.print = () => { PR.kind = 'map'; show(title('选纸的大小') + sizeRows('map') + cntRow('印几份') + btns(['返回', 'map'], ['下一步', 'addr', 1])); };
ACT.cloth = () => { PR.kind = 'cloth'; show(title('布挂图', '配好木杆和挂绳，寄到就能挂') + fontRow('cloth') + `<div class="prev">${clothSVG()}</div>` + sizeRows('cloth') + cntRow('做几幅') + `<div class="alt" data-act="toast:PDF 已生成，可以转发或下载">想自己找店做？免费存打印文件 ›</div>` + btns(['返回', 'export'], ['下一步', 'addr', 1])); };
const again = () => ({ book: ACT.bkPrint, map: ACT.print, cloth: ACT.cloth })[PR.kind]();
ACT.size = n => { PR.size[PR.kind] = n; again(); };
const cntRow = t => `<div class="cnt"><b>${t}</b><span data-act="cnt:-1">－</span><em>${PR.n}</em><span data-act="cnt:1">＋</span></div>`;
ACT.cnt = d => { PR.n = Math.min(99, Math.max(1, PR.n + +d)); again(); };
ACT.bkPrint = () => { PR.kind = 'book'; const b = bk(), B = build(b.style, b.big), [n, , z] = STY[b.style]; show(title('印成书寄到家') + `<div class="ord"><div class="th">${pageHTML(B, 0, false)}</div><div><b>${esc(b.title)}</b><span>${n} · ${z}</span><span>16 开，${B.pages.length} 页${b.big ? '，大字版' : ''}</span></div></div>` + fontRow('book') + cntRow('印几本') + btns(['返回', 'close'], ['下一步', 'addr', 1])); fitThumbs($('#sheet')); };
const whats = () => PR.kind === 'book' ? [`《${bk().title}》`, `${STY[bk().style][0]} · ${FONT[bk().font]} · ${PR.n} 本`] : [`${clan()}世系图`, `${PR.kind === 'cloth' ? '布挂图' : '大单页'} ${sizes(PR.kind).now.n} · ${FONT[PR.font[PR.kind]]} · ${PR.n} ${UNIT[PR.kind]}`], what = () => whats().join(' ');
const PRICE = '<div class="ln"><em>价格</em><b>待定</b></div>';
ACT.addr = () => show(title('寄到哪里', esc(what())) + `<div class="rows near">${PR.addr ? row3(esc(byId[ME].name) + ' ' + byId[ME].phone, ME_ADDR, 'addrPick') : row3('＋ 选择收货地址', '用微信里存好的地址', 'addrPick')}</div>
  <div class="ln duo"><div><em>价格</em><b>待定</b></div><div><em>付款后多久寄出</em><b>待定</b></div></div>
  <div class="note pin">按现在的内容印。开印前可以取消；开印后不能退，印坏、寄坏免费重印。</div>` + btns(['返回', { book: 'bkPrint', map: 'print', cloth: 'cloth' }[PR.kind]], ['去付款', 'printPay', 1]));
ACT.addrPick = () => { PR.addr = true; ACT.addr(); };
// ---------- 我的订单：跟着人走，不跟着哪一本族谱走。没付款的不算下单，所以只有四步 ----------
const STEP = ['已付款', '印刷中', '已寄出', '已收到'], today = () => VER.slice(3).replace('.', '-');
const ME_ADDR = '山东省潍坊市示例路 1 号';
// k 印的什么，u 哪一本族谱，y 书的样式，z 大小，f 字体，at 每一步的日子（有几个就走到第几步），off 取消了
const seedOrders = () => [
  { no: '261214001', k: 'book', u: 'zhang', y: 'lan', t: '《张氏族谱》', f: 'hei', d: '蓝布精装 · 黑体 · 2 本', at: ['12-14', '12-16', '12-22'] },
  { no: '261221001', k: 'cloth', u: 'zhang', z: '中幅', t: '张氏世系图', f: 'hei', d: '布挂图 中幅 · 黑体 · 1 幅', at: ['12-21', '12-23'] },
  { no: '261102001', k: 'map', u: 'zhang', z: 'A2', t: '张氏世系图', f: 'hei', d: '大单页 A2 · 黑体 · 1 份', at: ['11-02', '11-03', '11-06', '11-09'] },
];
let ORDERS = seedOrders();
const ordSt = o => o.k === 'pdf' ? '已完成' : o.off ? '已取消' : STEP[o.at.length - 1];
const ordNow = () => { const n = s => ORDERS.filter(o => ordSt(o) === s).length, a = n('已寄出'), b = n('已付款') + n('印刷中'); return a ? `${a} 件已寄出` : b ? `${b} 件在做` : ''; }; // 「我的」里那一行右边的字：有寄出的先说寄出的
const order = o => { const d = today(), n = ORDERS.filter(x => x.no.startsWith('26' + d.replace('-', ''))).length + 1; ORDERS.unshift({ no: '26' + d.replace('-', '') + String(n).padStart(3, '0'), u: BOOK.k, at: [d], ...o }); };
const CV = { lan: ['#22364f', '#ecca82'], gu: ['#2c4054', '#f2e8d2'], zhu: ['#8f2a20', '#efc878'], shan: ['#f3eee3', '#a33a2c'], xiang: ['#fff', '#8a7a66'] };
const TREE = '<path d="M22 14V19M12 24V19H32V24M12 30V35M7 40V35H17V40M32 30V40" fill="none" stroke="#a89a86" stroke-width="1"/><g fill="#a33a2c"><rect x="18" y="8" width="8" height="6" rx="1"/><rect x="8" y="24" width="8" height="6" rx="1"/><rect x="28" y="24" width="8" height="6" rx="1"/><rect x="4" y="40" width="6" height="6" rx="1"/><rect x="14" y="40" width="6" height="6" rx="1"/><rect x="29" y="40" width="6" height="6" rx="1"/></g>';
const ordPic = o => `<svg class="opic" viewBox="0 0 44 56">${o.k === 'map' ? `<rect x="1" y="2" width="42" height="52" fill="#fbf7ee" stroke="#d8ccb6"/>${TREE}` : o.k === 'cloth' ? `<path d="M10 5L22 .8L34 5" fill="none" stroke="#8c2f22"/><rect x="3" y="5" width="38" height="47" fill="#ecdfc2"/>${TREE}<rect y="3.6" width="44" height="3" rx="1.5" fill="#6a4326"/><rect y="50.5" width="44" height="3.4" rx="1.7" fill="#6a4326"/>`
  : (([a, b]) => `<rect x="2" y="1" width="40" height="54" rx="1.5" fill="${a}" stroke="#d8ccb6" stroke-width=".6"/><path d="M6.5 1V55" stroke="#000" stroke-opacity=".25"/><path d="M13 16H37M13 31H37" stroke="${b}" stroke-width=".9"/><text x="25" y="28" text-anchor="middle" font-size="12" font-weight="600" fill="${b}">${esc(o.t[1])}</text>`)(CV[o.y])}</svg>`;
ACT.orders = () => show(title('我的订单') + (ORDERS.length ? ORDERS.map(o => `<div class="od" data-act="ord:${o.no}">${ordPic(o)}<div><b>${esc(o.t)}</b><span>${esc(o.d)}</span></div><u class="${ordSt(o) === '已寄出' ? 'hot' : ''}">${ordSt(o)}</u><em>›</em></div>`).join('') : '<div class="note">还没有订单。印书、印大单页、做布挂图寄到家，或者买整本 PDF，都会记在这里。</div>')
  + (tab !== 'tree' ? btns(...(ORDERS.length ? [['完成', 'close', 1]] : [['完成', 'close'], ['去看看', 'export', 1]])) : btns(['返回', 'export'], ['完成', 'close', 1])));
const ordOf = no => ORDERS.find(o => o.no === no);
const ordShow = () => { if (tab === 'me') renderMe(); }; // 状态变了，「我的」那一行跟着变
const more = (t, d, act) => `<div class="lnk" data-act="${act}"><b>${t}</b><span>${d}</span><em>›</em></div>`;
ACT.ord = no => { const o = ordOf(no), n = o.at.length, pdf = o.k === 'pdf';
  const [h, sub] = pdf ? ['PDF 做好了', '随时可以再存一次'] : o.off ? ['已取消', '钱会原路退回微信'] : [['等着开印', '开印了会用微信通知你'], ['正在印', '寄出时会用微信通知你'], ['已经寄出', '收到以后，点一下「确认收到」'], ['已经收到', '印坏、寄坏的，找客服免费重印']][n - 1];
  show(title(h, sub) + (pdf || o.off ? '' : `<div class="stp">${STEP.map((t, i) => `<div class="${i < n ? 'on' : ''}${i === n - 1 ? ' now' : ''}"><i></i><b>${t}</b><span>${o.at[i] || ''}</span></div>`).join('')}</div>`)
    + `<div class="od flat">${ordPic(o)}<div><b>${esc(o.t)}</b><span>${esc(o.d)}</span></div></div>`
    + (n === 3 && !pdf ? more('看快递到哪了', '示例快递 尾号 0001', 'toast:打开快递进度') : '') + (n === 1 && !pdf && !o.off ? more('取消订单', '开印前可以，全额退款', 'ordOff:' + no) : '')
    + (pdf || o.off ? '' : `<div class="ln"><em>寄到</em><b>${esc(BOOKS.zhang.byId[BOOKS.zhang.me].name)} ${mask(BOOKS.zhang.byId[BOOKS.zhang.me].phone)}</b><span>${ME_ADDR}</span></div>`)
    + more('找客服', '自动带上这笔订单', 'toast:打开微信客服聊天，已带上这笔订单')
    + `<div class="note">价格待定 · ${o.at[0].replace('-', ' 月 ').replace(/^0/, '').replace(' 0', ' ')} 日付款 · 订单号 ${no}</div>`
    + btns(['返回', 'orders'], ...(pdf ? [['再存一次', 'ordPdf', 1]] : o.off ? [['重新下单', 'ordAgain:' + no, 1]] : n === 3 ? [['确认收到', 'ordGot:' + no, 1]] : n === 4 ? [['再印一份', 'ordAgain:' + no, 1]] : [['知道了', 'close', 1]]))); };
ACT.ordGot = no => { ordOf(no).at.push(today()); ordShow(); ACT.ord(no); toast('已确认收到'); }; // 正式版先弹微信自己的确认收货框，确认了才算
ACT.ordOff = no => show(title('取消这笔订单？', '钱会原路退回微信') + `<div class="ln"><b>${esc(ordOf(no).t)}</b><span>${esc(ordOf(no).d)}</span></div>` + btns(['先不取消', 'ord:' + no], ['取消订单', 'ordOff2:' + no, 1]));
ACT.ordOff2 = no => { ordOf(no).off = true; ordShow(); ACT.ord(no); };
ACT.ordPdf = () => pdfDone();
ACT.ordAgain = no => { const o = ordOf(no); if (BOOK.k !== o.u) ACT.book(o.u); PR.kind = o.k; PR.n = 1; if (o.k === 'book') Object.assign(bk(), { style: o.y, font: o.f }); else { PR.size[o.k] = o.z; PR.font[o.k] = o.f; } again(); }; // 按族谱现在的内容重新印
ACT.printPay = () => { if (!PR.addr) return toast('请先选择收货地址'); const [t, d] = whats(); order({ k: PR.kind, t, d, f: fontOf(PR.kind), ...(PR.kind === 'book' ? { y: bk().style } : { z: sizes(PR.kind).now.n }) }); ordShow(); show(title('下单好了', '开印、寄出时用微信通知你') + `<div class="ln"><em>要印的</em><b>${esc(what())}</b></div>` + `<div class="note">在「我的」→「我的订单」里，随时能看做到哪一步了。</div>` + btns(['看订单', 'ord:' + ORDERS[0].no], ['知道了', 'close', 1])); };
ACT.bkPdf = () => bk().paid ? pdfDone() : show(title('存整本 PDF', '去掉每页的水印，自己存着或拿去打印') + `<div class="ln"><em>要存的</em><b>《${esc(bk().title)}》${STY[bk().style][0]}，${BK.B.pages.length} 页</b></div>${PRICE}` + btns(['取消', 'close'], ['去付款', 'pdfPay', 1]));
const pdfDone = () => show(title('PDF 做好了', '水印已经去掉') + `<div class="rows">${row3('存到手机', '文件比较大，建议连着 Wi-Fi', 'toast:PDF 已保存到手机')}${row3('发给家人', '在微信里转发', 'toast:选择要转发的聊天')}</div>` + btns(['完成', 'close', 1]));
ACT.pdfPay = () => { bk().paid = true; order({ k: 'pdf', y: bk().style, f: bk().font, t: `《${bk().title}》`, d: `整本 PDF · ${STY[bk().style][0]} · ${FONT[bk().font]}` }); ordShow(); drawBook(); pdfDone(); };

// ---------- 验收页直达的场景 ----------
document.addEventListener('click', e => { if (e.target.closest('[data-go]')) { PR.font = { map: 'hei', cloth: 'hei' }; if (BOOKS.zhang.bk) BOOKS.zhang.bk.font = 'hei'; } }, true); // 点别的场景，字体先回到默认
const fontAt = (k, f) => () => { if (k === 'book') { SCENE.bk2(); ACT.font('book:' + f); $('#pgBook .scroll').scrollTop = 1e4; } else mine(() => ACT.font(k + ':' + f))(); };
const inBook = f => mine(() => { ACT.book1(); f(); });
const bookAt = (k, sec, big) => inBook(() => { const b = bk(); b.style = k; b.big = !!big; BK.step = 3; drawBook(); if (sec) { const t = BK.B.toc.find(x => x[0] === sec); BK.i = t ? t[1] + 2 : 0; showPage(0); } });
const withOrd = (f, a) => () => { closeSheet(); ORDERS = a ? a() : seedOrders(); undo = () => { ORDERS = seedOrders(); }; setTab('me'); f(); };
const ordAt = (at, off) => () => [{ ...seedOrders()[0], no: '261224001', at, off }, ...seedOrders()];
Object.assign(SCENE, {
  fontBook: fontAt('book', 'hei'), fontSong: fontAt('book', 'song'), fontMap: fontAt('map', 'hei'), fontKai: fontAt('cloth', 'kai'), fontOrd: inBook(() => { BK.step = 3; drawBook(); ACT.bkPrint(); }),
  ordRow: withOrd(() => {}), orders: withOrd(() => ACT.orders()), ordNew: withOrd(() => ACT.ord('261224001'), ordAt(['12-24'])), ordMade: withOrd(() => ACT.ord('261221001')), ordSent: withOrd(() => ACT.ord('261214001')), ordDone: withOrd(() => ACT.ord('261102001')), ordOff: withOrd(() => ACT.ordOff('261224001'), ordAt(['12-24'])), ordNone: withOrd(() => ACT.orders(), () => []), ordPay: mine(() => { PR.kind = 'cloth'; PR.addr = true; PR.n = 1; ACT.addr(); }),
  outKey: mine(() => {}), export: mine(() => ACT.export()), map: mine(() => ACT.map()), print: mine(() => ACT.print()), cloth: mine(() => ACT.cloth()), bk1: inBook(() => {}), bk2: inBook(() => { BK.step = 2; drawBook(); }), bkLan: bookAt('lan'), bkLanTu: bookAt('lan', '世系图'), bkLanRen: bookAt('lan', '家人小传'), bkWai: inBook(() => { const b = bk(), w = b.wai; b.wai = true; undo = () => { b.wai = w; }; b.style = 'lan'; b.big = false; BK.step = 3; drawBook(); BK.i = BK.B.toc.find(x => x[0] === '世系图')[1] + 2; showPage(0); }), bkGu: bookAt('gu'), bkGuTu: bookAt('gu', '世系图'), bkZhu: bookAt('zhu', '谱序'), bkShan: bookAt('shan', '家人小传'), bkXiang: bookAt('xiang', '家人小传'),
  bkTu: bookAt('zhu', '世系图'), bkBig: bookAt('gu', '世系图', true), bkWrite: inBook(() => ACT.bkWrite('hou')), bkBuy: inBook(() => { bk().style = 'gu'; BK.step = 3; drawBook(); ACT.bkPrint(); }), bkPdf: inBook(() => { bk().paid = false; BK.step = 3; drawBook(); ACT.bkPdf(); }),
});
