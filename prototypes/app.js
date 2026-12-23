// 族谱小程序预览：手机界面 + 全部交互。review.html（验收页）和根目录 index.html（展示页）共用。
// 页面里放一个 <div id="app"></div>，本脚本把手机界面插进去。
const CHEV = '<svg class="chev" viewBox="0 0 12 12"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg>'; // 能切换族谱的地方都带这个小箭头
document.getElementById('app').outerHTML = `<div class="phone" id="phone">
  <div class="art" id="art"></div>
  <div class="nav"><span class="goback" data-act="bkBack"><svg viewBox="0 0 12 12"><path d="M7.5 2 3.5 6l4 4"/></svg></span><span class="ttl" id="ttl" data-act="books"><svg class="seal-logo" viewBox="0 0 24 24">
      <filter id="sealRough"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6"/></filter>
      <filter id="sealWear"><feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="1" seed="9"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -9 6.2"/><feComposite in2="SourceGraphic" operator="in"/></filter>
      <g filter="url(#sealRough)"><rect x="1.5" y="1.5" width="21" height="21" rx="2.5" fill="#a33a2c"/>
      <text x="12" y="17.6" text-anchor="middle" font-size="15" font-weight="700" fill="#f6efe2" font-family="Songti SC,STSong,serif" id="sealT">张</text></g>
      <rect x="1" y="1" width="22" height="22" fill="#f4eee2" filter="url(#sealWear)" opacity=".55"/>
    </svg><span class="t serif">张氏族谱</span>${CHEV}</span><div class="capsule">···<i></i>◎</div></div>
  <div class="pg on" id="pgTree">
  <div class="head">
    <div class="hall"><b class="serif" id="hallB">清河堂</b><br><span id="hallN"></span></div>
    <div class="tab3" id="tab3"></div>
    <div class="tools">
      <span class="ibtn" id="btnMe" title="放大到我和上下各一代"><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="1.6"/><path d="M8 0.5v2M8 13.5v2M0.5 8h2M13.5 8h2"/></svg></span>
      <span class="ibtn" id="btnFit" title="全览"><svg viewBox="0 0 16 16"><path d="M1.5 5.5v-4h4M10.5 1.5h4v4M14.5 10.5v4h-4M5.5 14.5h-4v-4"/></svg></span>
      <span class="ibtn" id="btnCam" data-act="pages" title="老谱拍照"><svg viewBox="0 0 16 16"><path d="M1.5 5.2a1 1 0 0 1 1-1h2.3l1.1-1.7h4.2l1.1 1.7h2.3a1 1 0 0 1 1 1v7.3a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z"/><circle cx="8" cy="8.7" r="2.6"/></svg></span>
      <span class="ibtn" id="btnSet" title="显示设置"><svg viewBox="0 0 16 16"><path d="M1.5 4h13M1.5 8h13M1.5 12h13"/><circle cx="5" cy="4" r="1.7"/><circle cx="11" cy="8" r="1.7"/><circle cx="7" cy="12" r="1.7"/></svg></span>
    </div>
  </div>
  <div class="stage">
    <div class="view" id="vA"><svg class="pz" id="svgA"><defs><clipPath id="treeClip"><rect id="treeClipR" x="38" y="-99999" width="199999" height="199999"/></clipPath></defs><g clip-path="url(#treeClip)"><g id="gA" class="instant"></g></g></svg></div>
    <div class="view" id="vC"><svg class="pz" id="svgC"><g id="gC"></g></svg></div>
    <span class="ibtn" id="btnOut" data-act="export" title="导出和打印"><svg viewBox="0 0 16 16"><path d="M4.2 5.5v-4h7.6v4M4.2 11.5H2.5a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-1.7"/><path d="M4.2 9.3h7.6v5.2H4.2z"/></svg></span>
  </div>
  <div class="strip" id="strip"></div>
  </div>
  <div class="pg" id="pgFeed"><div class="scroll" id="feed"></div></div>
  <div class="pg" id="pgMe"><div class="scroll" id="mine"></div></div>
  <div class="pg" id="pgBook"></div>
  <div class="pg" id="pgNew"><div class="scroll newbook" id="newbook"></div></div>
  <div class="tabs">
    <div class="tab on" data-tab="tree"><svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M12 7.5v4M6 15.5v-4h12v4"/></svg>族谱</div>
    <div class="tab" data-tab="feed"><svg viewBox="0 0 24 24"><path d="M5 4h14v16H5z"/><path d="M8.5 9h7M8.5 13h7M8.5 17h4"/></svg>动态<i class="badge" id="todo"></i></div>
    <div class="tab" data-tab="me"><svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.5"/><path d="M4.5 20c1.2-4 4-6 7.5-6s6.3 2 7.5 6"/></svg>我的</div>
  </div>
  <div class="mask" id="mask"></div>
  <div class="sheet" id="sheet"></div>
  <div class="toast" id="toast"></div>
</div>`;
// ---------- 示例数据（虚构） ----------
let P = [
  {id:'p1', name:'张德厚', g:'m', b:1902, d:1971, gen:1, spouse:'s1', call:'太爷爷', rank:'长子', place:'山东潍县'},
  {id:'s1', name:'李淑贞', g:'f', b:1905, d:1980, gen:1, call:'太奶奶'},
  {id:'p2', name:'张永福', g:'m', b:1928, d:1999, gen:2, father:'p1', mother:'s1', spouse:'s2', call:'爷爷'},
  {id:'s2', name:'陈桂芳', g:'f', b:1930, d:2008, gen:2, call:'奶奶'},
  {id:'p3', name:'张永禄', g:'m', b:1932, d:2010, gen:2, father:'p1', mother:'s1', spouse:'s3', call:'二爷爷'},
  {id:'s3', name:'刘玉兰', g:'f', b:1935, gen:2, call:'二奶奶'},
  {id:'p4', name:'张秀英', g:'f', b:1936, d:2019, gen:2, father:'p1', mother:'s1', spouse:'s4', call:'姑奶奶'},
  {id:'s4', name:'赵国栋', g:'m', b:1934, d:2001, gen:2, call:'姑爷爷'},
  {id:'p5', name:'张建国', g:'m', b:1953, gen:3, father:'p2', mother:'s2', spouse:'s5', call:'大伯', phone:'13562871034'},
  {id:'s5', name:'孙美华', g:'f', b:1955, gen:3, call:'大伯母'},
  {id:'p6', name:'张建军', g:'m', b:1957, gen:3, father:'p2', mother:'s2', spouse:'s6', call:'爸爸', claimed:true, phone:'13905364471'},
  {id:'s6', name:'王秀兰', g:'f', b:1959, gen:3, call:'妈妈', claimed:true, phone:'13905368820'},
  {id:'p7', name:'张建芳', g:'f', b:1961, gen:3, father:'p2', mother:'s2', spouse:'s7', call:'姑姑'},
  {id:'s7', name:'周文涛', g:'m', b:1960, gen:3, call:'姑父'},
  {id:'p8', name:'张建华', g:'m', b:1958, gen:3, father:'p3', mother:'s3', spouse:'s8', call:'堂叔'},
  {id:'s8', name:'吴丽', g:'f', b:1961, gen:3, call:'堂婶'},
  {id:'p9', name:'张志强', g:'m', b:1978, gen:4, father:'p5', mother:'s5', spouse:'s9', call:'堂哥', claimed:true, phone:'13806361928'},
  {id:'s9', name:'林娜', g:'f', b:1980, gen:4, call:'堂嫂'},
  {id:'p10', name:'张志远', g:'m', b:1985, gen:4, father:'p6', mother:'s6', spouse:'s10', call:'我', claimed:true, me:true, phone:'13853672716'},
  {id:'s10', name:'许静', g:'f', b:1987, gen:4, call:'妻子', claimed:true, phone:'15065312290', place:'山东青岛'},
  {id:'p11', name:'张志红', g:'f', b:1989, gen:4, father:'p6', mother:'s6', call:'妹妹'},
  {id:'p12', name:'张志明', g:'m', b:1990, gen:4, father:'p8', mother:'s8', call:'堂弟'},
  {id:'p13', name:'张宏宇', g:'m', b:2005, gen:5, father:'p9', mother:'s9', call:'堂侄'},
  {id:'p14', name:'张宏博', g:'m', b:2013, gen:5, father:'p10', mother:'s10', call:'儿子'},
  {id:'p15', name:'张宏欣', g:'f', b:2016, gen:5, father:'p10', mother:'s10', call:'女儿'},
];
// 出生月日（虚构）；priv：本人没公开出生日期、没开放拨号
P.forEach((p, i) => { p.bd = [1 + i * 5 % 12, 1 + i * 11 % 28]; if (p.d > 1) p.dd = i ? [1 + i * 7 % 12, 1 + i * 17 % 28] : [12, 23]; }); // dd 忌日
// 亲戚：姑姑、姨、舅舅那边的人，单独放，不算族谱人数。rk = 名下的孩子（按长幼），rp = 挂在谁名下，line = 从妈妈往上数的外公这一条线
let REL = [
  {id:'r1', name:'周晓东', g:'m', b:1988, gen:4, rp:'p7', rk:['r3'], spouse:'r2', call:'表弟'},
  {id:'r2', name:'韩梅', g:'f', b:1989, gen:4, call:'表弟媳'},
  {id:'r3', name:'周子涵', g:'f', b:2015, gen:5, rp:'r1', call:'表侄女'},
  {id:'r4', name:'周晓雯', g:'f', b:1992, gen:4, rp:'p7', call:'表妹'},
  {id:'r5', name:'王守义', g:'m', b:1930, d:2005, gen:2, line:true, rk:['r7', 's6', 'r9'], spouse:'r6', call:'外公'},
  {id:'r6', name:'李桂英', g:'f', b:1933, d:2018, gen:2, call:'外婆'},
  {id:'r7', name:'王秀峰', g:'m', b:1956, gen:3, rp:'r5', rk:['r11'], spouse:'r8', call:'舅舅'},
  {id:'r8', name:'赵红霞', g:'f', b:1957, gen:3, call:'舅妈'},
  {id:'r9', name:'王秀梅', g:'f', b:1963, gen:3, rp:'r5', rk:['r12'], spouse:'r10', call:'姨妈'},
  {id:'r10', name:'高志刚', g:'m', b:1962, gen:3, call:'姨父'},
  {id:'r11', name:'王磊', g:'m', b:1983, gen:4, rp:'r7', call:'表哥'},
  {id:'r12', name:'高媛', g:'f', b:1990, gen:4, rp:'r9', call:'表妹'},
];
REL.forEach(p => { p.rel = true; });
P.find(p => p.id === 'p7').rk = ['r1', 'r4']; P.find(p => p.id === 's6').rp = 'r5';
P.find(p => p.id === 'p15').bd = [12, 28]; P.find(p => p.id === 's10').bd = [1, 9]; P.find(p => p.id === 'p9').priv = true;
const GEN = [...'一二三四五六七八九十']; GEN.slice(0, 9).forEach(c => GEN.push('十' + c)); GEN.push('二十');
const maxGen = () => Math.max(...P.map(p => p.gen));
let byId = Object.fromEntries([...P, ...REL].map(p => [p.id, p]));
let ME = 'p10';
// 当前这本族谱。root 始祖；zb 字辈诗；off = 第一个字辈是从第几世开始的（往上加祖先后会变）
let BOOK = { k: 'zhang', sur: '张', hall: '清河堂', zb: [...'德永建志宏家传忠孝远'], off: 0, root: 'p1', me: ME, P, byId, rel: REL, place: '山东潍坊' };
// 另一本：妻子许静家的，我在里面是女婿
const XU = [
  {id:'x1', name:'许文彬', g:'m', b:1899, d:1968, gen:1, spouse:'y1', call:'妻子的太爷爷', rank:'长子'},
  {id:'y1', name:'周素琴', g:'f', b:1903, d:1979, gen:1, call:'妻子的太奶奶'},
  {id:'x2', name:'许世昌', g:'m', b:1925, d:1996, gen:2, father:'x1', mother:'y1', spouse:'y2', call:'妻子的爷爷'},
  {id:'y2', name:'何玉珍', g:'f', b:1928, d:2011, gen:2, call:'妻子的奶奶'},
  {id:'x3', name:'许世荣', g:'m', b:1931, d:2015, gen:2, father:'x1', mother:'y1', spouse:'y3', call:'妻子的二爷爷'},
  {id:'y3', name:'曹桂英', g:'f', b:1934, gen:2, call:'妻子的二奶奶'},
  {id:'x4', name:'许国平', g:'m', b:1956, gen:3, father:'x2', mother:'y2', spouse:'y4', call:'岳父', claimed:true, phone:'13964270615'},
  {id:'y4', name:'郑秀云', g:'f', b:1958, gen:3, call:'岳母', phone:'13964270628'},
  {id:'x5', name:'许国安', g:'m', b:1960, gen:3, father:'x2', mother:'y2', spouse:'y5', call:'妻子的叔叔'},
  {id:'y5', name:'沈红', g:'f', b:1963, gen:3, call:'妻子的婶婶'},
  {id:'x6', name:'许国英', g:'f', b:1964, gen:3, father:'x2', mother:'y2', spouse:'y6', call:'妻子的姑姑'},
  {id:'y6', name:'丁卫东', g:'m', b:1962, gen:3, call:'妻子的姑父'},
  {id:'x7', name:'许国强', g:'m', b:1966, gen:3, father:'x3', mother:'y3', call:'妻子的堂叔'},
  {...byId.s10, gen:4, father:'x4', mother:'y4', spouse:'p10'},
  {...byId.p10, gen:4, father:'', mother:'', spouse:'', place:'山东潍坊'},
  {id:'x9', name:'许磊', g:'m', b:1991, gen:4, father:'x4', mother:'y4', spouse:'y9', call:'小舅子', claimed:true, phone:'15853291107'},
  {id:'y9', name:'方婷', g:'f', b:1992, gen:4, call:'小舅子的妻子'},
  {id:'x10', name:'许晨曦', g:'m', b:2019, gen:5, father:'x9', mother:'y9', call:'妻子的侄子'},
];
XU.forEach((p, i) => { p.bd = p.bd || [1 + i * 7 % 12, 1 + i * 13 % 28]; if (p.d > 1) p.dd = i === 2 ? [12, 27] : [1 + i * 5 % 12, 1 + i * 11 % 28]; });
const BOOKS = { zhang: BOOK, xu: { k: 'xu', sur: '许', hall: '高阳堂', zb: [...'文世国泰民安'], off: 0, root: 'x1', me: 'p10', P: XU, byId: Object.fromEntries(XU.map(p => [p.id, p])), pages: [], rel: [], place: '山东青岛' } };
// 文字介绍（虚构），不限字数
Object.entries({
  p1: '始祖，1902 年生，世居潍县张家庄，种地为生，农闲时推车贩布。识字不多，却坚持让三个孩子都进学堂。',
  p2: '1928 年生于山东潍县，年轻时在青岛码头做工，1956 年回乡务农，带大了三个孩子。\n在码头的七年，他学会了记账、修船，也认识了不少外地工友。回乡以后，村里修水渠、盖学校都找他帮忙算料，他从不收钱。家里那本旧账本一直留着，前半本是工钱，后半本是谁家借了多少粮。\n他话不多，喜欢早起，天不亮就把院子扫干净。每年除夕，他都要把孩子们叫到堂屋，讲一遍祖上推车贩布的事，讲完才开饭。\n1999 年秋天去世，葬在村北祖坟。',
  s2: '1930 年生，十九岁嫁到张家。手巧，一家人的棉衣棉鞋都是她做的，八十岁前还能穿针。',
  p6: '1957 年生，当过兵，转业后在潍坊机床厂做钳工，2017 年退休。喜欢钓鱼和写毛笔字，家里的春联都是他写的。',
  p10: '1985 年生，家里排行老大。2026 年冬天开始整理这本族谱。',
}).forEach(([id, t]) => { byId[id].bio = t; });
const zi = gen => BOOK.zb[gen - 1 - BOOK.off] || '';
const genText = p => `第${GEN[p.gen - 1]}世${zi(p.gen) ? ` · ${zi(p.gen)}字辈` : ''}`;
const SUR2 = ['欧阳', '司马', '上官', '诸葛', '夏侯', '皇甫', '尉迟', '公孙', '慕容', '令狐', '长孙', '宇文', '司徒', '端木', '东方', '南宫'];
const surOf = n => SUR2.find(x => n.startsWith(x)) || n[0];
const partnerOf = p => p.spouse ? byId[p.spouse] : (p.rel ? REL : P).find(x => x.spouse === p.id);
const isBlood = p => !!p.father || p.id === BOOK.root;
const bloodOf = p => isBlood(p) ? p : partnerOf(p);
const yrs = p => p.priv ? '' : p.d ? (p.d === true ? (p.b ? `${p.b} 年生` : '已故') : `${p.b}–${p.d}`) : (p.b ? `${p.b} 年生` : '');
const mask = s => s ? s.slice(0, 3) + '****' + s.slice(-4) : '未填写';
const ta = p => p.me ? '我' : (p.g === 'm' ? '他' : '她');
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// ＋ 每个方向只管一件事：上 = 父母，左 = 兄弟姐妹，右 = 配偶，下 = 子女。加不了的那边不显示：
// 上面加过人，上边、左边就收掉（另一位从父亲那张卡片加，兄弟姐妹从父亲下边的 ＋ 加）；配偶那张卡片四周都没有；
// 兄弟姐妹挨着的中间也没有，夹在中间的人从详情卡里加配偶；女儿的孩子记在夫家，下边没有
const canAdd = (p, dir) => {
  const dad = byId[p.father];
  if (dir === 'up' || dir === 'left') return !dad;
  if (dir === 'down') return p.g === 'm';
  return !partnerOf(p) && (!dad || arrange(fullKids(dad).filter(k => TS.female || k.g === 'm')).pop() === p);
};
// 同一世的兄弟姐妹从左到右怎么排，三个标签和打印的书共用。age：老大在最左；dx：兄东弟西，老大居中，老二在西（左），老三在东（右），老四再往西……
const OS = { order: 'age' };
const arrange = ks => OS.order === 'dx' ? ks.reduce((a, k, i) => { i % 2 ? a.unshift(k) : a.push(k); return a; }, []) : ks;
const rkOf = p => (p.rk || []).map(i => byId[i]); // 亲戚：名下的孩子
const fullKids = p => P.filter(x => x.father === p.id); // 先后就是长幼
// 定位要看的三代：父母、我、子女，再加上兄弟姐妹（都是本家人，配偶跟着各自的人走）
const near3 = () => { const me = bloodOf(byId[ME]), dad = byId[me.father], core = [dad, me, ...fullKids(me)].filter(Boolean);
  return { core, all: [...core, ...(dad ? fullKids(dad).filter(p => p !== me) : [])] }; };
// 排行按长幼算
const heads = ps => ps.filter(p => !p.blank).length; // 人数不算「待补」的空位
const rankOf = p => { if (!p.father) return p.rank || ''; 
  const i = fullKids(byId[p.father]).filter(x => x.g === p.g).indexOf(p); return ('长次三四五六七八九'[i] || GEN[i]) + (p.g === 'm' ? '子' : '女'); };

// ---------- 宣纸配色 ----------
const T = {
  line: '#b5a58f', band: '#ece4d5', bandInk: '#857a6c', zibei: '#a33a2c', rule: '#e3d8c5',
  cardFill: 'rgba(255,251,243,.86)', cardStroke: '#ddcfb7', deadFill: 'rgba(234,225,210,.86)', name: '#2b2520', nameDead: '#6f655a', sub: '#8b8072', accent: '#a33a2c',
  male: '#55707d', female: '#9c6670', dead: '#aa9e8f', avInk: '#fff',
  cInk: '#2b2520', cSub: '#6f655a', cLine: '#5a4e44', cTitle: '#2b2520' };

const SOFT = devicePixelRatio < 1.5; // 普通清晰度的屏：一个噪点就占一整个像素，会把小字搅花，纸纹减淡一半
// ---------- 宣纸纹理：细纤维噪点 + 长纤维 + 大块深浅不匀，全部是 SVG 滤镜算出来的，不用图片 ----------
const svgURI = s => 'data:image/svg+xml,' + encodeURIComponent(s);
const PAPER_DATA = svgURI(`<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'>
  <filter id='a' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' seed='3' stitchTiles='stitch'/>
    <feColorMatrix values='0 0 0 0 .40  0 0 0 0 .31  0 0 0 0 .20  0 0 0 ${SOFT ? '.28 -.09' : '.55 -.18'}'/></filter>
  <filter id='b' x='0' y='0' width='100%' height='100%'><feTurbulence type='turbulence' baseFrequency='.045' numOctaves='4' seed='8' stitchTiles='stitch'/>
    <feColorMatrix values='0 0 0 0 .50  0 0 0 0 .41  0 0 0 0 .29  0 0 0 1.5 -.62'/></filter>
  <filter id='c' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.012' numOctaves='2' seed='21' stitchTiles='stitch'/>
    <feColorMatrix values='0 0 0 0 .55  0 0 0 0 .45  0 0 0 0 .30  0 0 0 .5 -.2'/></filter>
  <rect width='240' height='240' filter='url(#c)'/><rect width='240' height='240' filter='url(#a)'/></svg>`);
// 远山：几层正弦叠出山脊，主峰加一个隆起；越远越淡，再用位移滤镜把边缘做成笔触
function ridge(w, h, base, amp, seed, peakAt) {
  let d = `M0,${h}`;
  for (let x = 0; x <= w; x += 5) {
    const y = base - amp * (0.45 * Math.sin(x / 47 + seed) + 0.25 * Math.sin(x / 19 + seed * 2.3) + 0.1 * Math.sin(x / 7 + seed * 4.1))
      - amp * 1.3 * Math.exp(-Math.pow((x - w * peakAt) / 60, 2));
    d += ` L${x},${y.toFixed(1)}`;
  }
  return d + ` L${w},${h} Z`;
}
function artSVG(w, h, by) { // by = 飞鸟的高度，在标签行下面，别被标签挡住
  // 远山铺满整屏：五层从上到下，越往上越远越淡，每层山脚都化进下面的雾里
    const L = [[.08, 12, 3.1, .40, '#5e6e70', .09], [.23, 15, 1.3, .78, '#5a6a6c', .11], [.39, 18, 4.2, .22, '#4f5f60', .12],
               [.55, 22, 2.6, .62, '#455455', .13], [.72, 24, 6.1, .30, '#3b4949', .15], [.90, 20, 7.9, .70, '#323e3e', .18]];
    return `<svg width="${w}" height="${h}" style="left:0;top:0" viewBox="0 0 ${w} ${h}">
      <filter id="brush"><feTurbulence type="fractalNoise" baseFrequency=".035 .09" numOctaves="3" seed="5"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter>
      ${L.map(([f, a], i) => { const b = h * f;
        return `<linearGradient id="mf${i}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${b - a * 2.4}" y2="${b + 56}"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <mask id="mm${i}"><rect width="${w}" height="${h + 40}" fill="url(#mf${i})"/></mask>`; }).join('')}
      <g filter="url(#brush)">
        ${L.map(([f, a, s, pk, col, op], i) => `<path d="${ridge(w, h + 40, h * f, a, s, pk)}" fill="${col}" opacity="${op}" mask="url(#mm${i})"/>`).join('')}
      </g>
      <g fill="none" stroke="#3a3530" stroke-width="1.1" stroke-linecap="round" opacity=".4">
        <path d="M${w * .24},${by} q4,-4 8,0 q4,-4 8,0"/><path d="M${w * .24 + 24},${by - 12} q3,-3 6,0 q3,-3 6,0"/><path d="M${w * .24 - 18},${by - 17} q2.5,-2.5 5,0 q2.5,-2.5 5,0"/>
      </g></svg>`;
}
function drawArt() {
  const art = $('#art'), r = art.getBoundingClientRect();
  if (r.width) art.innerHTML = artSVG(r.width, r.height, $('#tab3').getBoundingClientRect().bottom - r.top + 34);
}

// ---------- 头像：demo 用画的头像代替照片；没头像（photo:false）时显示名字最后一个字 ----------
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
// 默认头像：大块外形 + 哑色，五官只点到为止。按年龄、性别分八类，每类两三种发型，发型和衣服颜色按人固定
const SKIN = ['#f2d3b8', '#ecc6a5', '#f4dac6'], AVBG = ['#e7dcc6', '#d5ded8', '#ead6ca', '#d9dde3', '#e3d9bd'],
  WEAR = ['#41566b', '#97583f', '#5d7867', '#4c7180', '#8d6a76', '#a9884a', '#6a5a4e'];
const hasPhoto = p => p.photo !== false;
function avatarArt(p) {
  if (p.face) return `<image href="${p.face}" width="40" height="40" preserveAspectRatio="xMidYMid slice"/>`; // 上传过照片
  const h = hash(p.id + 'av'), born = p.b || 1970, age = (p.d > 1 ? p.d : 2026) - born, f = p.g === 'f', v = h >>> 5, old = age >= 60, mid = !old && age >= 38, kid = age < 15, past = born < 1935; // past：民国出生的老一辈，穿立领、斜襟
  const skin = SKIN[h % 3], bg = AVBG[(h >>> 2) % 5], wear = kid ? ['#c1584a', '#5f8a93', '#c79a4b', '#7d9a78'][v % 4] : WEAR[v % 7], pale = '#f5eee1';
  const hair = old ? ['#dcd8cf', '#cbc6bc'][v % 2] : mid ? '#3d3634' : '#2f2a2b', sheen = old ? '#eeebe4' : mid ? '#544a46' : '#484041', shade = 'rgba(150,84,50,.26)', ink = '#6b4636';
  const P = (d, c, x = '') => `<path d="${d}" fill="${c}"${x}/>`, L = (d, c, w = .9, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
  let back = '', front = '', body, extra = '';
  // 衣服
  const torso = P('M2.5,42 C3,35.6 7.6,33.4 13.4,32.2 L17,30.6 H23 L26.6,32.2 C32.4,33.4 37,35.6 37.5,42Z', wear);
  if (past && !f) body = torso + P('M15.8,30.2 L20,34.4 L24.2,30.2 L24.8,32.6 L20,36.4 L15.2,32.6Z', wear) + P('M15.8,29.8 C17,32 19,33.4 20,34.2 C21,33.4 23,32 24.2,29.8 L25,32 L20,36.2 L15,32Z', 'rgba(255,255,255,.2)') + L('M20,36.4V42', 'rgba(0,0,0,.28)', .7) + L('M18.4,38.6H21.6', pale, .9);
  else if (past || (f && old && v % 2)) body = torso + P('M15.8,29.8 C17,32 19,33.4 20,34.2 C21,33.4 23,32 24.2,29.8 L25,32 L20,36.2 L15,32Z', 'rgba(255,255,255,.22)') + L('M20,36 C24,37 27,38.6 28.6,42', 'rgba(255,255,255,.5)', .8) + L('M22.6,35.9l1.7,1.5M25.9,38l1.5,1.7', pale, .9);
  else if (kid) body = torso + L('M14.8,31.8 C16,35.2 24,35.2 25.2,31.8', pale, 1.5) + (v % 2 ? L('M5,38.6 C14,40.4 26,40.4 35,38.6', 'rgba(255,255,255,.55)', 1.3) : '');
  else if (f) body = torso + (v % 3 === 0 ? P('M14.4,31.6 L20,38.4 L25.6,31.6 L23,30.4 H17Z', skin) + L('M14.2,31.8 L20,38.8 L25.8,31.8', 'rgba(255,255,255,.4)', .8) : v % 3 === 1 ? P('M14,31.4 C15,36 25,36 26,31.4 L23,30.2 H17Z', skin) : P('M15.6,28.6 C17,30.6 23,30.6 24.4,28.6 L25.6,33 C23,35 17,35 14.4,33Z', wear) + P('M15.6,28.6 C17,30.6 23,30.6 24.4,28.6 L25.6,33 C23,35 17,35 14.4,33Z', 'rgba(255,255,255,.16)'));
  else body = torso + (v % 3 === 0 ? P('M15.6,30.4 L20,36 L24.4,30.4 L23,42 H17Z', pale) + P('M15.8,29.6 L20,35.6 L16.6,38 L13.2,31.8Z', wear) + P('M24.2,29.6 L20,35.6 L23.4,38 L26.8,31.8Z', wear) + P('M15.8,29.6 L20,35.6 L16.6,38 L13.2,31.8ZM24.2,29.6 L20,35.6 L23.4,38 L26.8,31.8Z', 'rgba(255,255,255,.16)') : v % 3 === 1 ? P('M15.8,29.8 L20,34.6 L16.8,36.4 L13.8,31.6ZM24.2,29.8 L20,34.6 L23.2,36.4 L26.2,31.6Z', pale) : L('M14.8,31.8 C16,35 24,35 25.2,31.8', 'rgba(255,255,255,.35)', 1.6));
  // 头发
  if (f && old) {
    if (past || v % 2) { back = `<circle cx="26.6" cy="10.4" r="4.4" fill="${hair}"/>` + P('M11.6,20 C10.4,10 14.6,6.6 20,6.6 C25.4,6.6 29.6,10 28.4,20Z', hair) + L('M23.6,13.6 L30.2,7.6', '#a33a2c', 1.1);
      front = P('M12.3,19.4 C11.6,12.4 14.6,8 20,8 C25.4,8 28.4,12.4 27.7,19.4 C27,15.4 24.6,12.6 20.2,11.6 C15.6,12.6 13,15.4 12.3,19.4Z', hair) + L('M20.2,8.6 C17,9.6 14.4,12 13.2,15.4M20.8,8.8 C23.6,9.8 25.6,11.6 26.8,14.8', sheen, .7); }
    else { back = P('M10.2,21.6 C7.8,20.4 8.2,16.8 9.8,15.8 C8.8,12.4 11.4,9.6 13.8,9.4 C15,6.6 18.4,5.8 20.6,6.8 C23.2,5.6 26.4,7 27,9.6 C29.8,10.2 31.4,13 30.2,15.8 C32,17 32,20.4 29.8,21.6 C28.6,23.2 26.6,22.6 26.4,21.4 H13.6 C13.2,22.8 11.2,23 10.2,21.6Z', hair);
      front = P('M12.4,18.4 C11,14.6 13.4,10.6 17,10.2 C19.4,9 24,9.4 25.6,11.4 C28,12.4 28.6,15.8 27.6,18.4 C26.8,16.4 25.6,15.4 24.2,15.4 C22.6,14.2 20.8,13.8 19.4,14.6 C17,14 14.8,15.2 14.2,16.4 C13.2,16.6 12.6,17.4 12.4,18.4Z', hair) + L('M15,12.4c1.4-1.2 2.8-1.2 4-.6M21.4,11.4c1.6-.4 3,.2 3.8,1.4', sheen, .7); }
  } else if (f && mid) {
    back = v % 2 ? P('M10,24.6 C8.4,12.4 12.6,6.4 20.2,6.4 C27.8,6.4 31.6,12.4 30,24.6 C29.4,27.4 26.6,27.6 25.6,26 H14.4 C13.4,27.6 10.6,27.4 10,24.6Z', hair) : P('M10.6,20 C9.6,10.6 13.6,6.2 20,6.2 C26.4,6.2 30.4,10.6 29.4,20 L28,24 H12Z', hair) + `<ellipse cx="20" cy="6.4" rx="4.6" ry="3.4" fill="${hair}"/>`;
    front = P('M12.2,20.4 C11.2,12.6 15,8.4 21.6,8.6 C26.6,8.8 28.8,13.4 27.8,20.4 C27.2,16.6 25.4,14 22.4,12.2 C19.8,14.8 15.4,15.6 13.4,16.4 C12.7,17.6 12.4,19 12.2,20.4Z', hair) + L('M21.8,9.8 C18,10.2 15,11.8 13.8,14.4', sheen, .8);
  } else if (f && kid) {
    back = v % 2 ? `<circle cx="11.6" cy="9.6" r="4" fill="${hair}"/><circle cx="28.4" cy="9.6" r="4" fill="${hair}"/>` + P('M11,20 C10,10.6 14,7 20,7 C26,7 30,10.6 29,20 L27.6,23.4 H12.4Z', hair) + L('M13,12.4l2-1.8M27,12.4l-2-1.8', '#c1483a', 1.5)
      : P('M8.6,19.6 C5.4,21.4 5.2,26.6 7.2,29.4 C9.6,28.4 11.4,25 11.4,20.6ZM31.4,19.6 C34.6,21.4 34.8,26.6 32.8,29.4 C30.4,28.4 28.6,25 28.6,20.6Z', hair) + P('M11,20 C10,10.6 14,7 20,7 C26,7 30,10.6 29,20 L27.6,22 H12.4Z', hair) + `<circle cx="9.8" cy="19.8" r="1.5" fill="#c1483a"/><circle cx="30.2" cy="19.8" r="1.5" fill="#c1483a"/>`;
    front = P('M12,19.4 C11.2,12.4 14.6,8.6 20,8.6 C25.4,8.6 28.8,12.4 28,19.4 C27.6,17.4 27,16.4 26.2,15.8 C22.2,16.8 17.8,16.8 13.8,15.8 C13,16.4 12.4,17.4 12,19.4Z', hair) + L('M16,10.8 C18.4,9.8 21.6,9.8 24,10.8', sheen, .8);
  } else if (f) {
    back = v % 3 === 0 ? P('M9.6,33.4 C9.2,27 8.6,21 10,15.4 C11.4,9.4 15,6.4 20.2,6.4 C25.4,6.4 29,9.6 30.2,15.4 C31.4,21 30.8,27 30.6,33.4 C27.4,34.6 13,34.6 9.6,33.4Z', hair)
      : v % 3 === 1 ? P('M10.8,20 C9.8,10.4 14,6.4 20,6.4 C26,6.4 30.2,10.4 29.2,20 L28,23.4 H12Z', hair) + P('M26.4,20 C31.6,22.4 31.4,29.4 28.6,35.4 C26.4,34.6 24.8,31.4 25,27Z', hair)
      : P('M9.8,25.4 C8.6,12.6 12.8,6.4 20,6.4 C27.2,6.4 31.4,12.6 30.2,25.4 C28.4,26.8 26.8,26.8 25.8,26 H14.2 C13.2,26.8 11.6,26.8 9.8,25.4Z', hair);
    front = v % 2 ? P('M12.1,21 C11.2,13 14.6,8.4 20.4,8.4 C26,8.4 28.8,13 27.9,21 C27.4,17 25.8,14.2 23.4,12.6 C21,15 16.4,16.2 13.4,16.2 C12.6,17.6 12.2,19.2 12.1,21Z', hair) + L('M20.6,9.8 C17,10 14.4,11.6 13.4,14.2', sheen, .8)
      : P('M12.1,21.6 C11.2,13 14.6,8.4 20,8.4 C25.4,8.4 28.8,13 27.9,21.6 C27.4,16.8 25,13.6 20,11.4 C15,13.6 12.6,16.8 12.1,21.6Z', hair) + L('M19.4,9.4 C16.6,10.4 14.6,12.4 13.6,15M20.6,9.4 C23.4,10.4 25.4,12.4 26.4,15', sheen, .7);
  } else if (old) {
    front = past ? P('M12.2,18.6 C11.4,12.4 13.6,8.8 20,8.6 C26.4,8.8 28.6,12.4 27.8,18.6 C27.4,16.4 26.6,14.6 25.4,13.4 C22.4,12.4 17.6,12.4 14.6,13.4 C13.4,14.6 12.6,16.4 12.2,18.6Z', hair)
      : v % 2 ? P('M11.9,19.4 C10.6,13 12.8,8 20.6,7.8 C27.4,7.8 29.4,13 28.1,19.4 C27.6,17 27,15.2 26,13.8 C23,14.2 18.6,13.4 16.4,11.8 C15.4,13.6 13.2,15.2 12.8,16.4 C12.3,17.4 12,18.4 11.9,19.4Z', hair) + L('M18,9.6 C21,9 24.6,9.6 26.4,11.8', sheen, .8)
      : P('M11.9,20 C11,17.6 11.2,14.6 12.6,12.6 C13,14.4 13,17 12.6,20ZM28.1,20 C29,17.6 28.8,14.6 27.4,12.6 C27,14.4 27,17 27.4,20Z', hair) + P('M13,13.4 C14.2,10.2 17,8.8 20,8.8 C23,8.8 25.8,10.2 27,13.4 C24.8,11.6 22.6,11 20,11 C17.4,11 15.2,11.6 13,13.4Z', hair);
    if (past) extra = P('M17,24.6 C18,25.4 22,25.4 23,24.6 C23.4,27.6 22,31.4 20,33 C18,31.4 16.6,27.6 17,24.6Z', '#efece5');
  } else if (mid) {
    front = v % 2 ? P('M12,19 C10.8,12.6 13,7.8 20.4,7.6 C27.4,7.6 29.2,12.6 28,19 C27.6,16.8 27,15.2 26.2,14.2 C22.6,14.4 18,13.8 15.6,11.8 C15.2,13.6 13.6,14.8 13,16 C12.4,17 12.1,18 12,19Z', hair) + L('M17.4,9.4 C20.4,8.6 24.4,9.2 26.4,11.4', sheen, .8)
      : P('M12,19 C11,12.8 13,8 20,7.8 C27,8 29,12.8 28,19 C27.6,16.6 27,14.8 26,13.6 C22.6,12.8 17.4,12.8 14,13.6 C13,14.8 12.4,16.6 12,19Z', hair) + L('M15,10.6 C17.8,9.4 22.2,9.4 25,10.6', sheen, .7);
  } else if (kid) {
    front = v % 2 ? P('M11.8,19.6 C10.4,12 13.6,7.4 20,7.4 C26.4,7.4 29.6,12 28.2,19.6 C27.8,17.6 27.2,16.4 26.2,15.6 C22,16.8 18,16.8 13.8,15.6 C12.8,16.4 12.2,17.6 11.8,19.6Z', hair) + L('M15.6,10 C18.2,8.8 21.8,8.8 24.4,10', sheen, .8)
      : P('M11.8,19.4 C10.6,12.8 13,8.2 18.6,7.8 C18.8,6.4 20.4,5.8 21.4,6.2 C20.8,6.8 20.8,7.4 21.2,7.8 C27.2,8.2 29.4,12.8 28.2,19.4 C27.8,17.2 27.2,15.8 26.2,14.8 C24,15.4 22,14.6 20.6,13.4 C19,15 16,15.6 13.8,15.2 C12.8,16.2 12.2,17.4 11.8,19.4Z', hair);
  } else {
    front = v % 3 === 0 ? P('M11.8,19 C10.2,12 13,6.8 21,6.8 C28,6.8 29.8,12.4 28.2,19 C27.8,16.8 27.2,15.4 26.4,14.4 C24.6,14.2 23.4,13.4 22.6,12.2 C20.8,14.4 16.8,15 14,14.4 C12.8,15.6 12.2,17.2 11.8,19Z', hair) + L('M20.8,8.4 C17.4,8.6 14.8,10 13.6,12.4', sheen, .8)
      : v % 3 === 1 ? P('M12,19 C10.6,12.4 12.6,8 18,7.4 C22.6,5.8 28.2,7.8 28.6,12.6 C28.8,15 28.4,17 28,19 C27.6,16.8 27,15.2 26,14 C22.4,14.6 17.8,13.6 15.8,12 C15,13.6 13.8,14.6 13,15.8 C12.4,16.8 12.1,18 12,19Z', hair) + L('M18.6,8.8 C21.8,7.6 25.4,8.4 26.8,11', sheen, .8)
      : P('M12,18.6 C11,12.4 13.2,7.6 20,7.4 C26.8,7.6 29,12.4 28,18.6 C27.6,16.4 27,14.6 25.8,13.2 L23.6,14.2 L21.8,12.8 L19.6,14.2 L17.6,12.8 L15,14 C13.2,15 12.4,16.6 12,18.6Z', hair);
  }
  const glass = (old && !past && !f && v % 2) || (!old && !kid && v % 5 === 2) || (f && old && !past && v % 3 === 0);
  const eyes = old ? L('M14.9,19.2q1.5,-1.3 3,0M22.1,19.2q1.5,-1.3 3,0', ink, .85) : `<circle cx="16.6" cy="19" r="${kid ? 1.05 : .88}" fill="${ink}"/><circle cx="23.4" cy="19" r="${kid ? 1.05 : .88}" fill="${ink}"/>`;
  const brows = L('M14.9,16.6q1.6,-.8 3.1,-.2M25.1,16.6q-1.6,-.8 -3.1,-.2', old ? '#b9aea2' : ink, .6, ' opacity=".65"');
  const smile = L(kid ? 'M18.2,23.2q1.8,1.7 3.6,0' : 'M17.8,23.3q2.2,1.5 4.4,0', f && !kid && !old ? '#b9584a' : '#b06f55', f && !old && !kid ? 1.05 : .85);
  const face = `<ellipse cx="12.2" cy="19.2" rx="1.5" ry="2.1" fill="${skin}"/><ellipse cx="27.8" cy="19.2" rx="1.5" ry="2.1" fill="${skin}"/>` + P(kid ? 'M12.2,16 C12.2,8.6 27.8,8.6 27.8,16 V19 C27.8,24.4 24,27 20,27 C16,27 12.2,24.4 12.2,19Z' : f ? 'M12.4,15.6 C12.4,8.6 27.6,8.6 27.6,15.6 V19 C27.6,23.8 23.4,27.4 20,27.4 C16.6,27.4 12.4,23.8 12.4,19Z' : 'M12.3,15.4 C12.3,8.6 27.7,8.6 27.7,15.4 V19.4 C27.7,24.4 23.8,27.6 20,27.6 C16.2,27.6 12.3,24.4 12.3,19.4Z', skin);
  const cheeks = f || kid ? '<ellipse cx="14.9" cy="21.8" rx="1.7" ry="1.1" fill="#e08a72" opacity=".32"/><ellipse cx="25.1" cy="21.8" rx="1.7" ry="1.1" fill="#e08a72" opacity=".32"/>' : '';
  const neck = P('M17,24 H23 V31 C22,32.8 18,32.8 17,31Z', skin) + P('M17,26.2 C18.6,28.6 21.4,28.6 23,26.2 V28.4 C21.4,30.4 18.6,30.4 17,28.4Z', shade);
  return `<rect width="40" height="40" fill="${bg}"/><g transform="translate(-2.4 -1.8) scale(1.12)">${back}${torso}${neck}${body.slice(torso.length)}${face}${cheeks}${brows}${eyes}${smile}${front}${extra}${glass ? `<g fill="rgba(255,255,255,.25)" stroke="#54433a" stroke-width=".75"><circle cx="16.4" cy="19" r="2.9"/><circle cx="23.6" cy="19" r="2.9"/><path d="M19.3,18.6h1.4M13.5,18.4l-1.4,-.5M26.5,18.4l1.4,-.5" fill="none"/></g>` : ''}</g>`;
}
const AV_DEFS = `<clipPath id="avClip"><circle cx="20" cy="20" r="20"/></clipPath><filter id="avOld"><feColorMatrix type="saturate" values="0.18"/></filter>`;
let avN = 0;
const avatarSVG = p => { const k = ++avN;
  return `<svg viewBox="0 0 40 40"><defs><clipPath id="avc${k}"><circle cx="20" cy="20" r="20"/></clipPath><filter id="avo${k}"><feColorMatrix type="saturate" values="0.18"/></filter></defs><g clip-path="url(#avc${k})"${p.d ? ` filter="url(#avo${k})"` : ''}>${avatarArt(p)}</g></svg>`; };

// ---------- 通用：按支系排布 ----------
function layoutTree(opt) {
  const pos = {}, kids = opt.kids || fullKids;
  const K = p => arrange(kids(p));
  function measure(p) {
    const ks = K(p), uw = opt.unitW(p);
    let kw = 0; ks.forEach((k, i) => { kw += measure(k) + (i ? opt.gap : 0); });
    pos[p.id] = { w: Math.max(uw, kw), kw, uw };
    return pos[p.id].w;
  }
  function place(p, x0) {
    const ks = K(p), o = pos[p.id];
    o.y = opt.top + (p.gen - (opt.base ?? 1)) * opt.rowH;
    let cx;
    if (ks.length) {
      let x = x0 + (o.w - o.kw) / 2; const cs = [];
      ks.forEach(k => { place(k, x); cs.push(pos[k.id].cx); x += pos[k.id].w + opt.gap; });
      cx = (cs[0] + cs[cs.length - 1]) / 2;
    } else cx = x0 + o.w / 2;
    o.x = Math.min(Math.max(cx - o.uw / 2, x0), x0 + o.w - o.uw);
    o.cx = o.x + o.uw / 2;
  }
  const root = opt.root || byId[BOOK.root]; measure(root); place(root, opt.left);
  return { pos, kids: K, width: pos[root.id].w + opt.left * 2 };
}
// 父 → 子的连线，拐角做成圆角
function elbow(px, py, cx, cy, by) {
  if (Math.abs(cx - px) < 1) return `M${px},${py}V${cy}`;
  const dx = Math.abs(cx - px) / 2, r = Math.min(8, dx, (by - py) / 2), q = Math.min(8, dx, cy - by), s = Math.sign(cx - px);
  return `M${px},${py}V${by - r}Q${px},${by} ${px + s * r},${by}H${cx - s * q}Q${cx},${by} ${cx},${by + q}V${cy}`;
}

// ---------- 通用：拖动 / 双指 / 滚轮缩放，单击回调 ----------
function panZoom(svg, g, onTap, onApply) {
  const st = { s: 1, tx: 0, ty: 0 };
  const pts = new Map(); let snap = null, moved = false, downNode = null;
  const apply = () => { g.setAttribute('transform', `translate(${Math.round(st.tx)},${Math.round(st.ty)}) scale(${st.s})`); // 落在整像素上，字才不发虚
    if (onApply) onApply(st); };
  const local = e => { const r = svg.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const clamp = s => Math.min(2.5, Math.max(0.25, s));
  const takeSnap = () => { snap = { s: st.s, tx: st.tx, ty: st.ty, p: [...pts.values()].map(v => ({ ...v })) }; };
  svg.addEventListener('pointerdown', e => {
    cancelAnimationFrame(raf);
    if (pts.has(e.pointerId)) pts.clear(); // 上一次按下没收到抬起（比如中途切了视图），清掉残留
    if (pts.size === 0) { moved = false; const n = e.target.closest('.node'); downNode = n && n.dataset.id; }
    svg.setPointerCapture(e.pointerId); pts.set(e.pointerId, local(e)); takeSnap();
  });
  svg.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, local(e)); const cur = [...pts.values()];
    if (cur.length === 1 && snap.p.length === 1) {
      const dx = cur[0].x - snap.p[0].x, dy = cur[0].y - snap.p[0].y;
      if (Math.abs(dx) + Math.abs(dy) > 5) moved = true;
      if (moved) { st.tx = snap.tx + dx; st.ty = snap.ty + dy; }
    } else if (cur.length >= 2 && snap.p.length >= 2) {
      moved = true;
      const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), m = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
      const m0 = m(snap.p[0], snap.p[1]), m1 = m(cur[0], cur[1]);
      const ns = clamp(snap.s * d(cur[0], cur[1]) / d(snap.p[0], snap.p[1]));
      st.tx = m1.x - (m0.x - snap.tx) / snap.s * ns; st.ty = m1.y - (m0.y - snap.ty) / snap.s * ns; st.s = ns;
    }
    apply();
  });
  const up = e => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (pts.size === 0) { if (!moved && downNode) onTap(downNode); } else takeSnap();
  };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('lostpointercapture', e => { if (pts.has(e.pointerId)) { pts.delete(e.pointerId); if (pts.size) takeSnap(); } });
  svg.addEventListener('wheel', e => {
    e.preventDefault(); const p = local(e), ns = clamp(st.s * Math.exp(-e.deltaY * 0.0015));
    st.tx = p.x - (p.x - st.tx) / st.s * ns; st.ty = p.y - (p.y - st.ty) / st.s * ns; st.s = ns; apply();
  }, { passive: false });
  let raf = 0; // 正在走的镜头动画；手指一按下、或者有了新的去处，就停掉旧的
  function animateTo(s, tx, ty) {
    cancelAnimationFrame(raf);
    const a = { ...st }, t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 450), e = 1 - Math.pow(1 - k, 3);
      st.s = a.s + (s - a.s) * e; st.tx = a.tx + (tx - a.tx) * e; st.ty = a.ty + (ty - a.ty) * e; apply();
      if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  }
  return {
    st, clamp,
    pan(dx, dy) { animateTo(st.s, st.tx + dx, st.ty + dy); },
    size() { const r = svg.getBoundingClientRect(); return { w: r.width, h: r.height }; },
    centerOn(x, y, s, anim) { const r = this.size(); const tx = r.w / 2 - x * s, ty = r.h / 2 - y * s;
      if (anim) animateTo(s, tx, ty); else { cancelAnimationFrame(raf); st.s = s; st.tx = tx; st.ty = ty; apply(); } },
  };
}

// ---------- 家族树：「全族」和「直系」是同一棵树的两种状态 ----------
// 家族树显示设置（「直系」「全族」共用）
const TS = { sub: 'auto', spouse: true, female: true, kin: false, photo: true, seal: true, band: true };
const A = (() => {
  // SG = 夫妻之间、GAP = 两家之间、RH - CH = 两代之间，都留出 ＋ 的位置；＋ 离卡片 PO
  const CW = 68, CH = 88, SG = 18, GAP = 28, RH = 126, TOP = 64, LEFT = 56, BAND = 38, PO = 7;
  const mate = p => TS.spouse ? partnerOf(p) : null;
  const unitW = p => mate(p) ? CW * 2 + SG : CW;
  const svgEl = $('#svgA'), g = $('#gA');
  let nodeEl = {};
  const all = () => [...P, ...REL];
  const avColor = p => p.d ? T.dead : (p.g === 'm' ? T.male : T.female);
  // 固定的 ＋，很小很淡，只有本家这位身上有，哪边有看 canAdd。有配偶的，下边那个在两人正中间
  const pluses = p => {
    if (!isBlood(p)) return '';
    const b = (dir, x, y, w, h) => !canAdd(p, dir) ? '' : `<g class="node plus" data-id="+${dir}:${p.id}" transform="translate(${x},${y})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="transparent"/><circle class="ring" r="9"/><path d="M-4,0H4M0,-4V4"/></g>`;
    const w = unitW(p);
    return b('up', CW / 2, -PO, 44, 22) + b('down', w / 2, CH + PO, 44, 24) + b('left', -PO, CH / 2, 28, 48) + b('right', w + PO, CH / 2, 28, 48);
  };
  const card = p => {
    const dead = !!p.d, me = p.me, ink = p.blank ? T.sub : dead ? T.nameDead : T.name;
    const n = p.name.length, big = n > 3 ? Math.floor(80 / n) : 27, y0 = CH / 2 - n * big * 1.04 / 2 + big * .87; // 缩得很小时：卡片里只留竖着的大名字
    const av = hasPhoto(p) && TS.photo
      ? `<g class="face" transform="translate(${CW / 2 - 17},10) scale(.85)"><g clip-path="url(#avClip)"${dead ? ' filter="url(#avOld)"' : ''}>${avatarArt(p)}</g><circle cx="20" cy="20" r="19.6" fill="none" stroke="rgba(70,50,30,.18)"/></g>`
      : `<circle cx="${CW / 2}" cy="27" r="17" fill="${avColor(p)}"/><text x="${CW / 2}" y="32.5" text-anchor="middle" font-size="15" fill="${T.avInk}" class="serif">${p.name.slice(-1)}</text>`;
    return `<g class="node" data-id="${p.id}" style="cursor:pointer">
      <rect class="frame" width="${CW}" height="${CH}" rx="10" fill="${dead ? T.deadFill : T.cardFill}" stroke="${me ? T.accent : T.cardStroke}" stroke-width="${me ? 2 : 1}"/>
      ${av}
      <text x="${CW / 2}" y="62" text-anchor="middle" font-size="${p.name.length > 3 ? 15 : 16}" font-weight="600" fill="${ink}" class="serif nm">${esc(p.name)}</text>
      <text class="yr" x="${CW / 2}" y="79" text-anchor="middle" font-size="12" fill="${T.sub}">${yrs(p)}</text>
      <text class="cl" x="${CW / 2}" y="79" text-anchor="middle" font-size="${p.call.length > 5 ? 10 : p.call.length > 4 ? 12 : 14}" font-weight="600" fill="${T.accent}">${esc(p.call)}</text>
      ${p.claimed && TS.seal ? `<rect x="${CW - 17}" y="4" width="13" height="13" rx="2" fill="${T.accent}"/><text x="${CW - 10.5}" y="13.8" text-anchor="middle" font-size="9" fill="#fff" class="serif">认</text>` : ''}
      ${me ? `<rect x="-5" y="-7" width="19" height="15" rx="3" fill="${T.accent}"/><text x="4.5" y="4.3" text-anchor="middle" font-size="10.5" fill="#fff" class="serif">我</text>` : ''}
      <g class="bn">${[...p.name].map((c, i) => `<text x="${CW / 2}" y="${y0 + i * big * 1.04}" text-anchor="middle" font-size="${big}" font-weight="600" fill="${me ? T.accent : ink}" class="serif">${esc(c)}</text>`).join('')}</g>
      ${pluses(p)}</g>`;
  };

  const treeKids = p => fullKids(p).filter(k => TS.female || k.g === 'm'); // 设置里可以不看本族女儿
  // 开了「亲戚」时，直系里多出来的：姑姑一家、姐妹和女儿的孩子、妈妈的娘家。看的是媳妇的直系，就显示她自己的娘家
  function compute(focusId, kin = TS.kin) {
    const opt = { unitW, gap: GAP, rowH: RH, top: TOP, left: LEFT };
    if (!focusId) return { L: layoutTree({ ...opt, kids: treeKids }), kids: treeKids };
    const fb = bloodOf(byId[focusId]);
    const pathChild = {}; let q = fb;
    while (q.father) { pathChild[q.father] = q.id; q = byId[q.father]; }
    // 直系只留：通到焦点的祖辈、焦点的同父兄弟姐妹、焦点的子孙；旁系直接不显示
    const desc = new Set([fb.id]);
    const own = p => {
      const all = treeKids(p);
      if (desc.has(p.id)) { all.forEach(k => desc.add(k.id)); return all; }
      if (p.id === fb.father) return fullKids(p).filter(k => k === fb || TS.female || k.g === 'm'); // 看的是女儿本人时，她自己总要在
      if (pathChild[p.id]) return fullKids(p).filter(k => k.id === pathChild[p.id]);
      return [];
    };
    const x = byId[focusId], dad = byId[fb.father], gpa = dad && byId[dad.father];
    const aunts = kin && gpa && isBlood(x) ? fullKids(gpa).filter(k => k.g === 'f' && k !== dad) : [];
    const kids = !kin ? own : p => p.rel || aunts.includes(p) ? rkOf(p).filter(k => k.rel) : p === gpa ? fullKids(p).filter(k => k === dad || aunts.includes(k)) : [...own(p), ...rkOf(p)];
    const L = layoutTree({ ...opt, kids }), w = isBlood(x) ? dad && partnerOf(dad) : x, nat = kin && TS.spouse && w && w.rp ? w : null;
    if (nat) { // 娘家另排一棵，放在右边，和她同一代的对齐
      let top = nat; while (top.rp) top = byId[top.rp];
      const N = layoutTree({ ...opt, kids, root: top, left: L.width - LEFT + 44 });
      Object.assign(L.pos, N.pos);
    }
    return { L, kids, nat, aunts };
  }
  function lineD(R) { // 返回 [本家的线, 亲戚的线]
    let d = '', kd = '';
    Object.keys(R.L.pos).forEach(id => {
      const p = byId[id]; if (!p) return;
      const o = R.L.pos[id], ks = R.kids(p), px = o.x + unitW(p) / 2, y1 = o.y + CH, cut = 8, plus = isBlood(p) && canAdd(p, 'down'); // 线到下边的 ＋ 跟前就断开，不从 ＋ 上穿过去
      const add = (s, kin) => { if (kin) kd += s; else d += s; }, y2 = plus ? y1 + PO + cut : y1, pale = p.rel || (R.aunts || []).includes(p);
      if (mate(p)) add(`M${o.x + CW},${o.y + CH / 2}h${SG}`, pale);
      const w = R.nat && R.nat.rp === id ? R.L.pos[bloodOf(R.nat).id] : null;
      if (!ks.length && !w) return;
      if (mate(p)) add(`M${px},${o.y + CH / 2}V${plus ? y1 + PO - cut : y1}`, !ks.some(k => !k.rel));
      ks.forEach(k => { const kp = R.L.pos[k.id]; add(elbow(px, y2, kp.x + CW / 2, kp.y, y1 + 21), k.rel || (R.aunts || []).includes(k)); });
      if (w) add(elbow(px, y2, w.x + CW + SG + CW / 2, w.y, y1 + 30), true); // 外公外婆连到妈妈，走低一点，和本家的横线错开
    });
    return [d, kd];
  }
  let FULL = compute(null);
  let mode = 'focus', focusId = ME, bounds = null;
  // "几世 · 字辈"竖栏贴在屏幕左边：跟着上下拖动和缩放，不跟着左右拖走
  const bandG = document.createElementNS('http://www.w3.org/2000/svg', 'g'); svgEl.appendChild(bandG);
  let spot = {}, lnT = 0; // 每个人现在的位置；连线等卡片走到位再换上的定时器
  const pz = panZoom(svgEl, g, id => {
    if (id[0] === '+') { const [dir, who] = id.slice(1).split(':'); setTimeout(() => openAdd(who, dir), 160); } // 先让人看到 ＋ 亮了，再弹表单
    else openSheet(id);
  }, st => {
    svgEl.classList.toggle('far', st.s < .7); // 再小，年份和称呼就看不清了：只留大名字
    g.style.setProperty('--k', Math.min(1, 1 / st.s)); // 放大看时 ＋ 不跟着变大
    bandG.setAttribute('transform', `translate(0,${st.ty}) scale(${st.s})`); bandG.style.display = TS.band ? '' : 'none';
    // 字辈栏是半透明的（透出远山），树拖到栏下面的部分剪掉，免得和字辈叠在一起
    $('#treeClipR').setAttribute('x', TS.band ? BAND * st.s : 0); });

  // ＋ 按下去才亮；表单开着时一直亮，拖动或关掉表单就暗回去
  const light = key => g.querySelectorAll('.plus').forEach(e => e.classList.toggle('on', e.dataset.id === '+' + key));
  let dn = null;
  svgEl.addEventListener('pointerdown', e => { const n = e.target.closest('.plus'); light(n ? n.dataset.id.slice(1) : ''); dn = n && [e.clientX, e.clientY]; });
  svgEl.addEventListener('pointermove', e => { if (dn && Math.abs(e.clientX - dn[0]) + Math.abs(e.clientY - dn[1]) > 5) { dn = null; light(''); } });
  svgEl.addEventListener('pointerup', () => { dn = null; });
  svgEl.addEventListener('pointercancel', () => { dn = null; light(''); });
  // 以某张卡片为中心，但不让画面露出树外的空白
  function around(o, s, anim) {
    const vs = pz.size(), hw = vs.w / 2 / s, hh = vs.h / 2 / s, cl = (v, a, b) => a > b ? (a + b) / 2 : Math.min(Math.max(v, a), b);
    pz.centerOn(cl(o[0] + CW / 2, bounds.x0 + hw, bounds.x1 - hw), cl(o[1] + CH / 2, bounds.y0 + hh, bounds.y1 - hh), s, anim);
  }
  // 某个人（连同四边的 ＋）有一部分在屏幕外、或被顶上的「已添加」提示盖住时，把树挪一点露出来
  function reveal(id) {
    const at = spot[id]; if (!at) return;
    const { w, h } = pz.size(), { s, tx, ty } = pz.st, m = 18, x0 = TS.band ? BAND * s : 0, y0 = 44;
    const l = (at[0] - m) * s + tx, r = (at[0] + CW + m) * s + tx, t = (at[1] - m) * s + ty, b = (at[1] + CH + m) * s + ty;
    const dx = r > w ? w - r : l < x0 ? x0 - l : 0, dy = b > h ? h - b : t < y0 ? y0 - t : 0;
    if (dx || dy) pz.pan(dx, dy);
  }

  function render() {
    const W = FULL.L.width + 20, H = TOP + maxGen() * RH + 40;
    let deco = '', band = `<rect x="0" y="-3000" width="${BAND}" height="${H + 6000}" fill="${T.band}" fill-opacity=".38"/>
      <line x1="${BAND}" x2="${BAND}" y1="-3000" y2="${H + 3000}" stroke="${T.rule}"/>`;
    for (let i = 0; i < maxGen(); i++) {
      const y = TOP + i * RH;
      if (i) deco += `<line x1="-2000" x2="${W + 2000}" y1="${y - 13}" y2="${y - 13}" stroke="${T.rule}" stroke-dasharray="2 5"/>`;
      band += `<text x="${BAND / 2}" y="${y + CH / 2 - 6}" text-anchor="middle" font-size="13" fill="${T.bandInk}" class="serif bs">${GEN[i]}世</text>
        <text x="${BAND / 2}" y="${y + CH / 2 + 13}" text-anchor="middle" font-size="15" font-weight="600" fill="${T.zibei}" class="serif bs">${zi(i + 1)}</text>
        <text x="${BAND / 2}" y="${y + CH / 2 + 10}" text-anchor="middle" font-size="28" font-weight="600" fill="${T.zibei}" class="serif bn">${zi(i + 1) || GEN[i]}</text>`;
    }
    bandG.innerHTML = band;
    g.innerHTML = `<defs>${AV_DEFS}</defs>` + deco + `<path id="lnA" class="fade" stroke="${T.line}" stroke-width="1.2" fill="none"/>
      <path id="lnK" class="fade" stroke="${T.line}" stroke-width="1.1" stroke-dasharray="3 4" fill="none"/>` + all().map(card).join('');
    nodeEl = {};
    all().forEach(p => { nodeEl[p.id] = g.querySelector(`.node[data-id="${p.id}"]`); });
  }

  function setMode(m, fid, anim, centerId, keepCam) {
    mode = m; focusId = m === 'all' ? null : fid;
    const R = m === 'all' ? FULL : compute(focusId);
    const place = {};
    Object.entries(R.L.pos).forEach(([id, o]) => {
      const p = byId[id]; if (!p) return;
      place[id] = [o.x, o.y];
      const sp = mate(p); if (sp) place[sp.id] = [o.x + CW + SG, o.y];
    });
    g.classList.toggle('instant', !anim);
    spot = place;
    const pale = p => p.rel || (R.aunts || []).some(a => a === p || partnerOf(a) === p);
    all().forEach(p => {
      const el = nodeEl[p.id], at = place[p.id];
      if (at) el.style.transform = `translate(${at[0]}px,${at[1]}px)`;
      el.classList.toggle('pale', pale(p)); el.style.opacity = at ? 1 : 0; el.style.pointerEvents = at ? '' : 'none';
      const isF = m === 'focus' && p.id === focusId && !p.me, fr = el.querySelector('.frame');
      fr.setAttribute('stroke', p.me || isF ? T.accent : T.cardStroke); fr.setAttribute('stroke-width', p.me ? 2 : isF ? 1.8 : 1); fr.setAttribute('stroke-dasharray', isF || p.blank ? '5 3' : '');
    });
    // 名字下面：自动 = 直系显示称呼、全族显示生卒年
    svgEl.classList.toggle('callmode', TS.sub === 'call' || (TS.sub === 'auto' && m !== 'all'));
    const ln = [$('#lnA'), $('#lnK')], d = lineD(R);
    const swap = () => ln.forEach((e, i) => { e.setAttribute('d', d[i]); e.style.opacity = 1; });
    clearTimeout(lnT); // 上一次的连线还没换上就又切了，别让它晚到盖掉这次的
    if (anim) { ln.forEach(e => { e.style.opacity = 0; }); lnT = setTimeout(swap, 380); } else swap();
    const xs = [], ys = [];
    Object.values(place).forEach(([x, y]) => { xs.push(x, x + CW); ys.push(y, y + CH); });
    bounds = { x0: 0, x1: Math.max(...xs) + 18, y0: Math.min(...ys) - 18, y1: Math.max(...ys) + 18 }; // 四周留出 ＋ 的位置
    if (!keepCam) {
      close = false;
      if (m !== 'all') {
        const f = place[focusId] || place[bloodOf(byId[focusId]).id], vs = pz.size(); // 配偶被设置隐藏时，以血亲本人为中心
        const fw = vs.w / (bounds.x1 - bounds.x0), fitS = Math.min(fw, vs.h / (bounds.y1 - bounds.y0));
        const s = Math.max(Math.min(1.1, fitS), Math.min(1.05, Math.max(.9, fw))); // 左右撑满屏幕，字大一点；上下装不下的，往上拖看长辈
        if (fitS >= s) pz.centerOn((bounds.x0 + bounds.x1) / 2, (bounds.y0 + bounds.y1) / 2, s, anim); else around(f, s, anim);
      } else if (centerId) around(place[centerId], 0.75, anim);
    }
    updateNav();
  }
  // 定位：镜头放大到我和上下各一代，别的人都还在，往上往下拖就能看到
  let close = false;
  function near(anim) {
    if (mode === 'focus' && focusId !== ME) setMode('focus', ME, anim, null, true); // 正看着别人的直系，先回到我的
    const { core, all } = near3(), vs = pz.size(), bw = TS.band ? BAND : 0;
    const frame = ps => { // 把这些人（连同配偶）框满屏幕，左边让出字辈栏
      const at = ps.flatMap(p => [p, mate(p)]).map(p => p && spot[p.id]).filter(Boolean), xs = at.map(a => a[0]), ys = at.map(a => a[1]);
      const x0 = Math.min(...xs) - 18, x1 = Math.max(...xs) + CW + 18, y0 = Math.min(...ys) - 18, y1 = Math.max(...ys) + CH + 18;
      return [(x0 + x1 - bw) / 2, (y0 + y1) / 2, Math.min(1.6, vs.w / (x1 - x0 + bw), vs.h / (y1 - y0))];
    };
    let f = frame(all); if (f[2] < 1.1) f = frame(core); // 兄弟姐妹多、放不大的，只保证父母、我和子女看得全
    pz.centerOn(...f, anim); close = true;
  }
  render();
  return {
    light, near,
    // 加了一个人：重排，画面跟到他那里。当前画面里没有他的，切到「全族」。返回要补充说的话
    added(id) {
      const again = close; FULL = compute(null); render();
      const p = byId[id], inR = R => !!R.L.pos[bloodOf(p).id] && (isBlood(p) || TS.spouse);
      if (!inR(FULL)) { setMode(mode, focusId, false, ME, true); return '，显示设置里关掉了，没显示'; }
      const here = mode === 'all' || inR(compute(focusId));
      setMode(here ? mode : 'all', focusId, false, id); if (here && again) near(false); // 正放大看三代的，加完还是放大的
      reveal(id); nodeEl[id].classList.add('fresh'); return here ? '' : '，在「全族」里';
    },
    reset() { FULL = compute(null); render(); setMode('focus', ME, false); }, // 换了一本族谱
    setMode, get mode() { return mode; },
    sync() { FULL = compute(null); render(); setMode(mode, focusId, false, ME, true); }, // 数据变了，镜头不动
    count(fid) { const R = compute(fid, false); return Object.keys(R.L.pos).reduce((n, id) => n + (byId[id].blank ? 0 : 1) + (mate(byId[id]) ? 1 : 0), 0); }, get focusId() { return focusId; },
    redraw() { // 设置改了：重排、重新取景
      FULL = compute(null); render(); setMode(mode, focusId, false);
      if (mode === 'all') { const o = FULL.L.pos[ME]; around([o.x, o.y], 0.85, false); } },
    fit(anim) { close = false; const vs = pz.size(), b = bounds;
      const s = pz.clamp(Math.min(vs.w / (b.x1 - b.x0 + 10), vs.h / (b.y1 - b.y0 + 20)));
      pz.centerOn((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, s, anim); },
  };
})();

// ---------- 传统吊线图（可在「显示设置」里配置） ----------
const CS = { female: true, spouse: true, years: false, gen: true, trad: true };
const tr = s => CS.trad ? toHant(s) : s;
const cnYear = y => [...String(y)].map(d => '〇一二三四五六七八九'[d]).join('');
const vstep = size => Math.round(size * 1.12); // 竖排时一个字占的高
const vtext = (s, x, y, size, fill, weight) => [...s].map((ch, i) =>
  `<text x="${x}" y="${y + i * vstep(size)}" text-anchor="middle" font-size="${size}" fill="${fill}" font-weight="${weight || 400}" class="serif">${esc(ch)}</text>`).join('');
// 竖排的名字和连线，屏幕上的吊线图、打印的书共用。o：UW 名字占的宽，RH 行高，spouse / years 显示哪些，f 繁简，c 颜色，nm 名字怎么写，tail 名字最下面补的话；fs / ss / ys 名字、配偶、生卒年的字号；
// rank 名字上面的「长子」「次女」，rh 排行横着写（字能大些）；mate 配偶怎么写
function hang(L, o) {
  const c = o.c, nm = o.nm || (p => p.name), fs = o.fs || 20, ss = o.ss || 12, ys = o.ys || 9.5, yx = Math.round(ys * .6 * 2) / 2, rs = o.rs || ss, up = o.rank ? (o.rh ? rs + 5 : vstep(rs) * 2 + 2) : 0; let body = '', lines = '';
  Object.keys(L.pos).map(id => byId[id]).forEach(p => {
    const at = L.pos[p.id], sp = partnerOf(p), x = at.cx, y0 = at.y + up + fs - 2, t0 = o.f(nm(p)), rk = o.rank ? o.f(o.rank(p)) : '';
    if (rk) body += o.rh ? `<text x="${x}" y="${at.y + rs}" text-anchor="middle" font-size="${rs}" fill="${c.sub}" class="serif">${rk}</text>` : vtext(rk, x, at.y + rs, rs, c.sub);
    body += vtext(t0, x, y0, fs, p.me && c.me ? c.me : c.ink, 600);
    let bottom = y0 + t0.length * vstep(fs) - Math.round(fs * .7);
    if (sp && o.spouse) {
      const t = o.f(o.mate ? o.mate(p, sp) : p.g === 'm' ? '配' + surOf(sp.name) + '氏' : '适' + sp.name);
      body += vtext(t, x, bottom + 18, ss, sp.me && c.me ? c.me : c.sub);
      bottom += 18 + t.length * vstep(ss) - 8;
    }
    if (o.years && p.b && !p.priv) { // 双行小注：右行生年，左行卒年，汉字数字
      body += vtext('生' + cnYear(p.b), p.d > 1 ? x + yx : x, bottom + 16, ys, c.sub); // 在世的只有一行，居中
      if (p.d > 1) body += vtext('卒' + cnYear(p.d), x - yx, bottom + 16, ys, c.sub);
      bottom += 16 + 5 * vstep(ys) - 6;
    }
    const tail = o.tail && o.tail(p);
    if (tail) { body += tail(x, bottom + 16); bottom += 30; }
    at.bot = bottom + 6;
    body += `<rect class="node" data-id="${p.id}" x="${x - o.UW / 2}" y="${at.y}" width="${o.UW}" height="${at.bot - at.y}" fill="transparent" style="cursor:pointer"/>`;
    const ks = L.kids(p);
    if (ks.length) {
      const by = at.y + o.RH - (o.drop || 18), xs = ks.map(k => L.pos[k.id].cx);
      lines += `M${x},${bottom + 6}V${by}M${Math.min(x, ...xs)},${by}H${Math.max(x, ...xs)}`;
      ks.forEach(k => { lines += `M${L.pos[k.id].cx},${by}V${L.pos[k.id].y + 2}`; });
    }
  });
  return `<path d="${lines}" stroke="${c.line}" stroke-width="1.1" fill="none" shape-rendering="crispEdges"/>` + body;
}
const C = (() => {
  // 字号都按 1:1 显示时定（名字 18、配偶 12），一打开就是 1:1；缩到看不清小字时（far）只留放大的名字
  const UW = 30, TOP = 96, LEFT = 26;
  let Y, pos, W, H, far = false;
  function lay(gap, rank) {
    // 行高随显示项变：排行在名字上面，配偶、生卒年竖排在名字下面
    const long = Math.max(3, ...P.map(p => p.name.length)), RH = 44 + long * 20 + (rank ? 28 : 0) + (CS.spouse ? 40 : 0) + (CS.years ? 72 : 0); // long：名字最长几个字
    const L = layoutTree({ unitW: () => UW, gap, rowH: RH, top: TOP, left: LEFT, kids: p => fullKids(p).filter(k => CS.female || k.g === 'm') });
    return { L, RH, rank, W: L.width + 36, H: TOP + maxGen() * RH + 10, big: Math.min(30, Math.max(18, Math.floor((RH - 44) / long / 1.12))) };
  }
  const pz = panZoom($('#svgC'), $('#gC'), id => openSheet(id), st => { const f = st.s < .75; if (f !== far) { far = f; $('#gC').innerHTML = draw(Y, far); } });
  // W、H 比图本身大时（打印），版框撑满整张纸，树放在正中
  function draw({ L, RH, rank, big, W: w, H: h }, far, W = w, H = h) {
    const dx = (W - w) / 2, dy = (H - h) / 2, print = !!rank;
    const body = `<g transform="translate(${dx},${dy})">` + hang(L, { UW, RH, spouse: CS.spouse && !far, years: CS.years && !far, rank: rank && rankOf, fs: far ? big : 18, ss: 12, ys: 10.5, f: tr, c: { ink: T.cInk, sub: T.cSub, line: T.cLine, me: print ? '' : T.accent } }) + '</g>';
    // 版框：外线 + 一圈回纹 + 内线，四角压一个"回"字方块（导出 PDF 时就是这个样子）
    const hc = T.zibei;
    const band = (tf, len) => `<g transform="${tf}"><rect width="${len}" height="8" fill="url(#huiC)"/></g>`;
    const corner = (x, y) => `<rect x="${x}" y="${y}" width="12" height="12" fill="#f4eee2" stroke="${hc}" stroke-width="1"/><rect x="${x + 3.5}" y="${y + 3.5}" width="5" height="5" fill="none" stroke="${hc}" stroke-width="1"/>`;
    let deco = `<defs><pattern id="huiC" patternUnits="userSpaceOnUse" width="12" height="8"><path d="M0 7.5H12M10 7.5V.5H2V5H7.5V3H4.5" fill="none" stroke="${hc}" stroke-width="1"/></pattern></defs>
      <rect x="2" y="2" width="${W - 4}" height="${H - 4}" fill="none" stroke="${hc}" stroke-width="1.6"/>
      <g opacity=".8">${band(`translate(16,5)`, W - 32)}${band(`translate(16,${H - 5}) scale(1,-1)`, W - 32)}
      ${band(`translate(5,${H - 16}) rotate(-90)`, H - 32)}${band(`translate(${W - 5},16) rotate(90)`, H - 32)}
      ${corner(3, 3)}${corner(W - 15, 3)}${corner(3, H - 15)}${corner(W - 15, H - 15)}</g>
      <rect x="17" y="17" width="${W - 34}" height="${H - 34}" fill="none" stroke="${hc}" stroke-width=".6"/>
      <text x="${W / 2}" y="${far ? 58 : 50}" text-anchor="middle" font-size="${far ? 30 : 20}" fill="${T.cTitle}" font-weight="600" class="serif" letter-spacing="6">${esc(tr(BOOK.sur + '氏世系图'))}</text>
      ${far ? '' : `<text x="${W / 2}" y="72" text-anchor="middle" font-size="12" fill="${T.cSub}" class="serif" letter-spacing="2">${BOOK.hall ? esc(tr(BOOK.hall)) + ' · ' : ''}${byId[BOOK.root].g === 'm' && !byId[BOOK.root].blank ? `自始祖${esc(byId[BOOK.root].name.slice(BOOK.sur.length))}公起` : ''}</text>`}`;
    if (CS.gen) for (let i = 0; i < maxGen(); i++) {
      const y = TOP + i * RH + dy;
      deco += `<line x1="17" x2="${W - 17}" y1="${y - 10}" y2="${y - 10}" stroke="${T.rule}" stroke-width=".8"/>`;
      deco += vtext(GEN[i] + '世', W - 29, y + (far ? 20 : 16), far ? 18 : 12, T.zibei);
      if (print && zi(i + 1)) deco += vtext(tr(zi(i + 1)), W - 29, y + 50, 16, T.zibei, 600); // 印出来的带上字辈
    }
    return deco + body;
  }
  const render = () => { Y = lay(10); pos = Y.L.pos; W = Y.W; H = Y.H; $('#gC').innerHTML = draw(Y, far); };
  render();
  return {
    render,
    sheet(k) { // 印成一整张：k 是纸的长边比短边。留白摊进各家之间；人多、比高还宽的自动横放
      let y = lay(10, true); const wide = y.W > y.H, r = wide ? 1 / k : k, n = (y.W - 36 - LEFT * 2 + 10) / (UW + 10), want = y.H / r;
      if (n > 1 && want > y.W) y = lay(10 + Math.min(46, (want - y.W) / (n - 1)), true);
      const w = Math.max(y.W, y.H / r), h = w * r;
      return { w, h, wide, svg: draw(y, false, w, h).replaceAll('huiC', 'huiX'), mm: (short, long) => 18 * (wide ? long : short) / w }; }, // mm：印在这么大的纸上，名字有几毫米高
    near(anim) { // 定位：在这张图里放大到我和上下各一代
      const at = near3().all.map(p => pos[p.id]).filter(Boolean), xs = at.map(o => o.cx), m = UW / 2 + 18, vs = pz.size();
      const x0 = Math.min(...xs) - m, x1 = Math.max(...xs) + m, y0 = Math.min(...at.map(o => o.y)) - 14, y1 = Math.max(...at.map(o => o.bot)) + 14;
      pz.centerOn((x0 + x1) / 2, (y0 + y1) / 2, Math.min(1.6, vs.w / (x1 - x0), vs.h / (y1 - y0)), anim); },
    open() { // 一打开：装得下就整张看；装不下就按看得清的大小，从始祖往下看
      const vs = pz.size(), s = Math.min(vs.w / (W + 6), vs.h / (H + 8)); if (s >= 1) return this.fit();
      const x = W <= vs.w ? W / 2 : Math.min(Math.max(pos[BOOK.root].cx, vs.w / 2 - 4), W + 4 - vs.w / 2);
      pz.centerOn(x, vs.h / 2 - 4, 1); },
    fit(anim) { const vs = pz.size(); pz.centerOn(W / 2, H / 2, pz.clamp(Math.min(vs.w / (W + 6), vs.h / (H + 8))), anim); },
  };
})();
function openSettings() {
  const S = cur === 'C' ? CS : TS;
  const sw = k => `<span class="sw2${S[k] ? ' on' : ''}" data-set="${k}"></span>`;
  const seg = (k, opts) => `<span class="seg">${opts.map(([v, t]) => `<i data-set="${k}" data-v="${v}" class="${String(S[k]) === v ? 'on' : ''}">${t}</i>`).join('')}</span>`;
  const row = (t, d, ctl) => `<div class="set-row"><div><b>${t}</b><span>${d}</span></div>${ctl}</div>`;
  const orderRow = row('兄弟排序', OS.order === 'dx' ? '老四、老二、老大、老三' : '老大、老二、老三、老四', `<span class="seg">${[['age', '从左到右'], ['dx', '兄东弟西']].map(([v, t]) => `<i data-set="order" data-v="${v}" class="${OS.order === v ? 'on' : ''}">${t}</i>`).join('')}</span>`);
  const rows = cur === 'C' ? `<div class="set-t serif">吊线图显示设置</div>
    ${row('本族女儿', '姑奶奶、姑姑、妹妹、女儿等', sw('female'))}
    ${row('配偶', '名字下面的「配李氏」「适赵国栋」', sw('spouse'))}
    ${row('生卒年', '名字下面双行小字：生一九〇二 · 卒一九七一', sw('years'))}
    ${row('世代标尺', '右侧的「一世、二世……」和分隔横线', sw('gen'))}
    ${row('字体', '繁体更像老谱', seg('trad', [['true', '繁体'], ['false', '简体']]))}
    ${orderRow}`
  : `<div class="set-t serif">家族树显示设置<small>「直系」「全族」通用</small></div>
    ${row('名字下面', '自动：按标签页选合适的', seg('sub', [['auto', '自动'], ['call', '称呼'], ['yr', '生卒年']]))}
    ${orderRow}
    ${row('亲戚', '姑姑、姨、舅舅的小家庭，画在「直系」里', sw('kin'))}
    ${row('配偶', '关掉只看本族血亲，树更紧凑', sw('spouse'))}
    ${row('本族女儿', '姑奶奶、姑姑、妹妹、女儿等', sw('female'))}
    ${row('头像', '关掉只显示名字最后一个字', sw('photo'))}
    ${row('认领标记', '卡片上的「认」字和左上角的已认领人数', sw('seal'))}
    ${row('字辈栏', '左侧的「几世 · 字辈」竖栏', sw('band'))}`;
  show(rows + btns(['完成', 'close', 1]));
}

// ---------- 详情卡 ----------
function openSheet(id) {
  const p = byId[id], blood = isBlood(p), sp = partnerOf(p), hid = p.me ? false : p.priv;
  if (p.blank) return p.rel ? ACT.kinAdd(id + ':fill') : openAdd(id, 'fill'); // 空位：直接补名字
  const kid = p.b && !p.d && new Date().getFullYear() - p.b < 18;
  const born = hid ? '本人没公开' : birthOf(p);
  const cells = [
    ['世代', blood ? genText(p) : `第${GEN[p.gen - 1]}世 · 配偶`],
    ['排行', rankOf(p) || '未填写'],
    ['配偶', sp ? esc(sp.name) : blood && !kid ? `<b class="addm" data-act="addMate:${id}">＋ 添加${p.g === 'm' ? '妻子' : '丈夫'}</b>` : '未填写'],
    ['籍贯', p.place || (p.added ? '未填写' : BOOK.place)],
  ];
  // 手机号：自己看自己是完整的；看别人打码，可以拨号
  const tel = p.d ? '' : `<div class="tel"><div><em>电话</em>${p.me ? p.phone : mask(p.phone)}</div>${p.phone && !p.me ? (hid ? '<span class="off">本人没开放拨号</span>' : `<span class="dial" data-act="dial:${id}">${icon('tel')}拨号</span>`) : ''}</div>`;
  const g = p.d && GRAVES[graveKey(id)];
  const after = p.d ? `<div class="lnk" data-act="grave:${id}"><b>墓地</b><span>${g ? (g.dir >= 0 ? DIRS[g.dir] + ' · ' : '') + '可导航' : '去添加'}</span><em>›</em></div>` : '';
  const serve = p.d ? `<div class="alt" data-act="serve">${SV.done ? '立碑修墓：已登记，等商家联系 ›' : '需要立碑、修墓？登记一下 ›'}</div>` : '';
  const bio = p.bio ? `<div class="bio"><em>介绍${p.bioNew ? `<small>等${ta(p)}本人确认</small>` : ''}<u data-act="bio:${id}">修改</u></em><p>${esc(p.bio)}</p><span data-act="bioAll">展开全文</span></div>`
    : `<div class="lnk" data-act="bio:${id}"><b>介绍</b><span>去添加</span><em>›</em></div>`;
  const edit = p.claimed && !p.me ? ['编辑', `toast:${p.name}已认领，你改完要等${ta(p)}本人确认才生效`] : ['编辑', p.me ? 'toast:编辑自己的信息，直接生效' : 'toast:树上的人都可以改'];
  const head = st => `<div class="sh-head"><div class="avw" data-act="face:${id}">${hasPhoto(p) ? `<div class="av">${avatarSVG(p)}</div>` : `<div class="av serif" style="background:${p.d ? T.dead : (p.g === 'm' ? T.male : T.female)};color:${T.avInk}">${esc(p.name.slice(-1))}</div>`}<i>${CAM}</i></div>
    <div><div class="sh-name serif">${esc(p.name)}</div><div class="sh-st">${p.me ? '这是我' : `我叫${ta(p)}「${esc(p.call)}」`} · ${st}</div></div></div>`;
  const life = `<div class="sh-cell wide"><em>${p.d ? '生卒' : '出生日期'}</em>${p.d ? (p.d === true ? `${birthOf(p)}（已故）` : `${p.b ? birthOf(p) : '生年不详'} – ${dated(p.d, p.dd)}`) : born}</div>`;
  if (p.rel) { // 亲戚：不认领、不算世代，只看生卒、电话、家人、介绍
    show(head((p.d ? '已故 · ' : '') + '亲戚') + `<div class="sh-grid">${life}</div>${p.phone ? tel : ''}${famRow(p)}${bio}` + btns(['编辑', 'toast:改亲戚的姓名和生卒'], ['完成', 'close', 1])); return fitBio(); }
  show(head(p.d ? '已故' : (p.claimed ? '<i class="seal serif">认</i>已认领' : '未认领')) + `
    <div class="sh-grid">${life}${cells.map(c => `<div class="sh-cell"><em>${c[0]}</em>${c[1]}</div>`).join('')}</div>
    ${tel}${after}${famRow(p)}${bio}`
    + serve + btns(edit, [`看${ta(p)}的直系`, 'focus:' + id], ...(!p.d && !p.claimed ? [[`邀请${ta(p)}认领`, `toast:生成分享卡片：「${byId[ME].name}邀请你加入${BOOK.sur}氏族谱」`, 1]] : [])));
  fitBio();
}
// 介绍写多长都行：详情卡里先露三行，放得下的不出「展开全文」
function fitBio() { const e = $('#sheet .bio p'); if (e && e.scrollHeight <= e.clientHeight + 2) e.parentNode.classList.add('all'); moreBelow(); }
function closeSheet() { spot = {}; A.light(''); $('#mask').classList.remove('on'); $('#sheet').classList.remove('on'); }
$('#mask').addEventListener('click', closeSheet);
$('#sheet').addEventListener('click', e => {
  const c = e.target.closest('[data-set]');
  if (c) { const k = c.dataset.set, v = c.dataset.v;
    const S = k === 'order' ? OS : cur === 'C' ? CS : TS;
    S[k] = v === undefined ? !S[k] : (v === 'true' ? true : v === 'false' ? false : v);
    if (k === 'order') { C.render(); A.sync(); } // 三个标签一起变
    if (cur === 'C') { C.render(); C.open(); } else { A.redraw(); if (k === 'kin' && S.kin) A.fit(false); }
    openSettings(); return; }
  if (e.target.closest('[data-done]')) { closeSheet(); return; }
  const m = e.target.closest('.mini[data-t]'); if (m) return toast('demo：' + m.dataset.t);
  const b = e.target.closest('.btn'); if (!b) return;
  if (!b.dataset.t) return;
  toast('demo：' + b.dataset.t);
});
let tt; function toast(s, up) { // up：放在顶部标签的下面，不遮住标签
  const t = $('#toast'), r = $('#tab3').getBoundingClientRect(); t.textContent = s; t.classList.toggle('up', !!up);
  t.style.top = up ? r.bottom + 10 - $('#phone').getBoundingClientRect().top - $('#phone').clientTop + 'px' : ''; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200); }

// ---------- 弹层和动作：按钮写 data-act="名字:参数"，点了就调 ACT[名字](参数, 元素) ----------
// 弹框最高占屏幕六成：标题和最下面的按钮固定，中间一段（.sbody）自己滚
let spot = {}; // 弹框开着时，每个弹框滚到了哪：点了里面的开关、去下一层再返回，都停在原来的位置
function show(html) {
  $('#toast').classList.remove('on'); const s = $('#sheet'), old = $('#sheet .sbody');
  if (old && s.classList.contains('on')) spot[s.dataset.t] = old.scrollTop;
  s.innerHTML = '<div class="grab"></div>' + html;
  const k = [...s.children].slice(1), b = document.createElement('div'); b.className = 'sbody';
  let i = 0, j = k.length; while (i < j && k[i].matches('.big-t,.big-s,.set-t,.sh-head')) i++; while (j > i && k[j - 1].matches('.sh-btns')) j--;
  if (j > i) { s.insertBefore(b, k[j] || null); b.append(...k.slice(i, j)); b.insertAdjacentHTML('afterend', '<div class="dn"><i data-act="down"><svg viewBox="0 0 16 16"><path d="M3.5 6l4.5 4.5L12.5 6"/></svg></i></div>'); }
  s.style.maxHeight = ''; const o = b.scrollHeight - b.clientHeight; if (o > 0 && o <= 28) s.style.maxHeight = 'none'; // 只差一点就全露出来，不为几个像素去滚
  s.dataset.t = i ? k[0].textContent : ''; b.scrollTop = spot[s.dataset.t] || 0; $('#mask').classList.add('on'); s.classList.add('on'); moreBelow();
}
function moreBelow() { const b = $('#sheet .sbody'); if (b) b.classList.toggle('more', b.scrollTop + b.clientHeight < b.scrollHeight - 4); } // 下面还有内容时，底边渐隐，露出向下的小箭头
['scroll', 'load'].forEach(t => $('#sheet').addEventListener(t, moreBelow, true));
const title = (t, sub) => `<div class="big-t serif">${t}</div>${sub ? `<div class="big-s">${sub}</div>` : ''}`;
const btns = (...b) => `<div class="sh-btns">${b.map(([t, act, pri]) => `<div class="btn${pri ? ' pri' : ''}" data-act="${act}">${t}</div>`).join('')}</div>`;
const chips = (act, opts, on, cls = '') => `<div class="chips${cls}">${opts.map(([v, t]) => `<span class="${(Array.isArray(on) ? on.includes(v) : on === v) ? 'on' : ''}" data-act="${act}:${v}">${t}</span>`).join('')}</div>`;
const field = (label, inner) => `<div class="fld"><label>${label}</label>${inner}</div>`;
const input = (id, v, ph, more = '') => `<input id="${id}" value="${esc(v || '')}" placeholder="${ph}" autocomplete="off" ${more}>`;
const val = id => { const e = $('#' + id); return e ? e.value.trim() : ''; };
const ACT = {};
ACT.down = () => { const b = $('#sheet .sbody'); b.scrollBy({ top: b.clientHeight * .8, behavior: 'smooth' }); };
$('#phone').addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const [k, ...a] = el.dataset.act.split(':'); ACT[k](a.join(':'), el);
});
ACT.close = () => closeSheet();
ACT.who = id => openSheet(id);
ACT.bioAll = (_, el) => { el.parentNode.classList.add('all'); moreBelow(); };
ACT.bio = id => { const p = byId[id]; show(title(p.me ? '写写我自己' : `${esc(p.name)}的介绍`, '经历、性格、做过的事，写多长都行') + `<textarea id="bioT" rows="10" placeholder="例如：哪年出生，在哪里读书做工，家里人都记得的一件事……">${esc(p.bio || '')}</textarea>` + btns(['返回', 'who:' + id], ['保存', 'bioSave:' + id, 1])); };
ACT.bioSave = id => { const p = byId[id], t = val('bioT'); if (t !== (p.bio || '')) { p.bio = t; p.bioNew = !!t && p.claimed && !p.me; } openSheet(id); toast(p.bioNew ? `已提交，等${p.name}本人确认` : '介绍已保存'); };
ACT.toast = s => toast('demo：' + s);
ACT.focus = id => { closeSheet(); if (cur !== 'A' || tab !== 'tree') go('A'); A.setMode('focus', id, true); };

// ---------- 两个添加表单（本家、亲戚）共用：姓名旁边传头像，最下面填电话，都可以不填 ----------
let FM = null; // 正开着的是哪张表单：AD 或 KA，头像和电话先记在它身上，改别的选项重画时不丢
const CAM = '<svg viewBox="0 0 16 16"><path d="M1.5 5.2a1 1 0 0 1 1-1h2.3l1.1-1.7h4.2l1.1 1.7h2.3a1 1 0 0 1 1 1v7.3a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z"/><circle cx="8" cy="8.6" r="2.6"/></svg>';
const nameRow = (S, inner) => { FM = S; return `<div class="nmrow">${field('姓名', inner)}<div class="fld"><label>头像</label><span class="upf${S.face ? ' on' : ''}" data-act="face">${S.face ? `<img src="${S.face}" alt="">` : CAM}</span></div></div>`; };
const telRow = (S, tip) => S.dead ? '' : field('电话（可以不填）', input('fTel', S.tel, '手机号或座机', 'inputmode="tel" maxlength="16"') + `<small>${tip}</small>`);
const keepTel = () => { if ($('#fTel')) FM.tel = val('fTel'); };
const telOf = S => S.dead ? '' : S.tel.replace(/[\s-]/g, '');
const telBad = S => { const t = telOf(S), who = t && [...P, ...REL].find(p => p.phone === t); // 手机 11 位，座机带区号
  return !t ? '' : !/^(1[3-9]\d{9}|0\d{9,11})$/.test(t) ? '电话没填对：手机号 11 位，座机要带区号' : who ? `这个号码已经是${who.me ? '你' : who.name}的了` : ''; };
const extra = S => ({ ...(S.face ? { face: S.face, photo: true } : {}), ...(telOf(S) ? { phone: telOf(S) } : {}) });
// 选好的照片裁成正方形，头像都是圆的，偏上取景，脸不容易被切掉
function square(url, ok) { const im = new Image(); im.onerror = () => toast('这张图打不开，换一张试试');
  im.onload = () => { const n = Math.min(im.width, im.height), c = document.createElement('canvas'); c.width = c.height = 240; c.getContext('2d').drawImage(im, (im.width - n) / 2, (im.height - n) * .3, n, n, 0, 0, 240, 240); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .85)); }; im.src = url; }
ACT.face = id => { pickFor = us => square(us[0].url, f => { // 不带 id：正在填的表单；带 id：详情卡里点头像换
    if (!id) { keepTel(); FM.face = f; return FM.again(); }
    const p = byId[id]; if (p.claimed && !p.me) return toast(`已提交，等${p.name}本人确认后换上`);
    p.face = f; p.photo = true; C.render(); A.sync(); renderFeed(); renderMe(); openSheet(id); toast('头像换好了'); }); ACT.pick('one'); };

// ---------- 添加家人：上父母，左兄弟姐妹，右配偶，下子女 ----------
const AD = { target: null, dir: '', rel: '', dead: false, pre: '', pos: null, page: null, face: '', tel: '', again: () => drawForm(val('fName'), val('fYear')) }; // 给谁加、点的哪个 ＋、pos = 自己选的长幼、page = 正对着哪页老谱录入
const refStrip = () => AD.page === null ? '' : `<div class="ref" data-act="pageView:${AD.page}">${pageImg(AD.page)}<span>对着第 ${AD.page + 1} 页录入，点图可放大</span></div>`;
const relOpts = () => {
  if (AD.dir === 'me') return [['m', '男'], ['f', '女']];
  const t = byId[AD.target];
  return { fill: [['fill', t.call]], up: [['father', '父亲'], ['mother', '母亲']], right: [['spouse', t.g === 'm' ? '妻子' : '丈夫']], down: [['son', '儿子'], ['dau', '女儿']],
    left: [['obro', '哥哥'], ['osis', '姐姐'], ['ybro', '弟弟'], ['ysis', '妹妹']] }[AD.dir];
};
// 长幼：已经有孩子了，新加的排在哪。填了年份就按年份排，也可以自己点
const kidPos = y => { if (AD.pos !== null) return AD.pos; const ks = fullKids(byId[AD.target]), i = y ? ks.findIndex(k => k.b > y) : -1; return i < 0 ? ks.length : i; };
const posField = year => { const ks = AD.dir === 'down' ? fullKids(byId[AD.target]) : [], n = ks.length; if (!n) return '';
  const nm = k => k.me ? '我' : k.blank ? k.call : esc(k.name.slice(surOf(k.name).length));
  const o = n === 1 ? [`比${nm(ks[0])}大`, `比${nm(ks[0])}小`] : ['最大', ...ks.slice(0, -1).map(k => nm(k) + '后面'), '最小'];
  return field('长幼', chips('addPos', o.map((t, i) => [String(i), t]), String(kidPos(+year)), n > 2 ? ' many' : '')); };
// 本家的人自动带出姓和字辈
const namePre = rel => {
  if (AD.dir === 'me' || rel === 'spouse' || rel === 'mother' || !rel) return '';
  const t = byId[AD.target], gen = t.gen + (AD.dir === 'down' ? 1 : AD.dir === 'up' ? -1 : 0);
  return (t.blank ? BOOK.sur : surOf(t.name)) + zi(gen);
};
function openAdd(id, dir) {
  A.light(dir + ':' + id);
  Object.assign(AD, { target: id, dir, dead: false, pos: null, face: '', tel: '' });
  const o = relOpts();
  AD.rel = o.length === 1 ? o[0][0] : ''; AD.pre = namePre(AD.rel); drawForm(AD.pre, '');
}
function drawForm(name, year) {
  const t = byId[AD.target], o = relOpts(), me = AD.dir === 'me', fill = AD.dir === 'fill', whose = me ? '' : t.me ? '我' : esc(t.blank ? t.call : t.name);
  show(title(me ? '添加我自己' : fill ? `补上${whose}的名字` : o.length === 1 ? `添加${whose}的${o[0][1]}` : `给${whose}添加家人`) + refStrip()
    + (AD.dir === 'left' ? '<div class="note">上面会先给父亲留个位置，名字以后再补。</div>' : AD.rel === 'father' ? '<div class="note">加好父亲，点他右边的 ＋ 就能加母亲。</div>' : AD.rel === 'mother' ? '<div class="note">旁边会先给父亲留个位置，名字以后再补。</div>' : '')
    + (o.length > 1 ? field(me ? '性别' : `是${t.me ? '我' : ta(t)}的`, chips('addRel', o, AD.rel)) : '')
    + nameRow(AD, input('fName', name, '请输入姓名', 'maxlength="6"') + (AD.pre ? `<small>已带出${AD.pre.length > BOOK.sur.length ? '姓和字辈，补上后面的字' : '姓，补上名字'}就行</small>` : ''))
    + (me ? '' : field('是否在世', chips('addD', [['0', '在世'], ['1', '已故']], AD.dead ? '1' : '0')))
    + field('出生年份（不清楚可以不填）', input('fYear', year, '例如 1960', 'inputmode="numeric" maxlength="4"')) + posField(year)
    + (me ? '' : telRow(AD, '填了的话，本人用这个手机号登录就能直接认领'))
    + btns(['取消', 'close'], [fill ? '保存' : '添加', 'addSave', 1]));
}
ACT.addRel = v => { keepTel(); const old = AD.pre, n = val('fName'); AD.rel = v; AD.pre = namePre(v); drawForm(!n || n === old ? AD.pre : n, val('fYear')); };
ACT.addPos = v => { keepTel(); AD.pos = +v; AD.again(); };
$('#sheet').addEventListener('input', e => { // 填着年份，长幼跟着变
  if (e.target.id !== 'fYear' || AD.dir !== 'down' || AD.pos !== null) return;
  const y = e.target.value.length === 4 ? +e.target.value : 0; document.querySelectorAll('[data-act^="addPos"]').forEach((el, i) => el.classList.toggle('on', i === kidPos(y)));
});
ACT.addMate = id => openAdd(id, 'right');
ACT.addD = v => { keepTel(); AD.dead = v === '1'; AD.again(); };
ACT.addSave = () => {
  const name = val('fName'), y = val('fYear');
  if (!AD.rel) return toast(AD.dir === 'me' ? '请选一下性别' : '请先选是谁');
  if (name.length < 2 || name === AD.pre) return toast('请把姓名填完整');
  if (y && !(+y >= 1000 && +y <= new Date().getFullYear())) return toast('出生年份请填 4 位数字，例如 1960');
  const t = byId[AD.target], sib = SIB[AD.rel], ks = AD.dir === 'down' ? fullKids(t) : [], pos = ks.length ? kidPos(+y) : 0;
  if (sib && y && t.b && (sib === 'old' ? +y > t.b : +y < t.b)) return toast(`${y} 年生的比${t.me ? '你' : t.name}${sib === 'old' ? '小' : '大'}，请选「${{ obro: '弟弟', osis: '妹妹', ybro: '哥哥', ysis: '姐姐' }[AD.rel]}」`);
  if (y && AD.pos !== null) { // 自己点的长幼和年份对不上
    const a = ks.slice(0, pos).reverse().find(k => k.b), b = ks.slice(pos).find(k => k.b), bad = a && a.b > +y ? a : b && b.b < +y ? b : null;
    if (bad) return toast(`${y} 年生的比${bad.me ? '你' : bad.name}${bad === a ? '大' : '小'}，请重选长幼`);
  }
  keepTel(); const bad = telBad(AD); if (bad) return toast(bad);
  const o = { name, b: y ? +y : undefined, d: AD.dead ? true : undefined, ...extra(AD) };
  if (AD.dir === 'me') return createBook(o);
  const fill = AD.dir === 'fill', id = fill ? t.id : addPerson(AD.rel, t, o, pos), hole = sib ? '，上面给父亲留了位置' : AD.rel === 'mother' ? '，旁边给父亲留了位置' : '';
  if (fill) Object.assign(t, o, { blank: false });
  const seen = tab === 'tree' && cur === 'A'; // 在吊线图或动态里点开详情加的，加完还留在原来那页
  closeSheet(); C.render();
  const more = seen ? A.added(id) : (A.reset(), A.inited = false, updateNav(), '');
  toast(`${fill ? '已补上' : '已添加'}：${name}（${byId[id].call}）${more || hole}`, tab === 'tree');
};
let addN = 0;
const REL_G = { father: 'm', obro: 'm', ybro: 'm', son: 'm', osis: 'f', ysis: 'f', dau: 'f' };
const SIB = { obro: 'old', osis: 'old', ybro: 'young', ysis: 'young' }; // 哥哥姐姐排在左边，弟弟妹妹排在右边
function addPerson(rel, t, o, pos) { // pos = 排在第几个孩子的位置
  if (SIB[rel] || rel === 'mother') addPerson('father', t, { name: '待补', blank: true }); // 还没有父亲：先占个位置，兄弟姐妹、母亲才连得起来
  if (rel === 'mother') { t = byId[t.father]; rel = 'spouse'; }
  const p = Object.assign({ id: 'n' + (++addN), photo: false, added: true, g: REL_G[rel] || (t.g === 'm' ? 'f' : 'm') }, o);
  let before = null; // 插到哪位兄弟姐妹前面，决定长幼
  if (rel === 'father') { // 往上加一世：后面所有人的世代顺延，字辈跟着人走
    [...P, ...REL].forEach(x => { x.gen++; }); p.gen = 1; t.father = p.id; BOOK.root = p.id; BOOK.off++;
  } else if (rel === 'spouse') { p.gen = t.gen; t.spouse = p.id; if (p.g === 'f') fullKids(t).forEach(k => { k.mother = k.mother || p.id; });
  } else {
    const dad = SIB[rel] ? byId[t.father] : t, mom = partnerOf(dad);
    before = fullKids(dad)[SIB[rel] ? (SIB[rel] === 'old' ? 0 : 1) : pos] || null;
    p.father = dad.id; if (mom) p.mother = mom.id; p.gen = dad.gen + 1;
  }
  P.splice(before ? P.indexOf(before) : P.length, 0, p); byId[p.id] = p; p.call = kin(p); return p.id;
}
// 新加的人我该怎么叫：从"我"往上找共同祖先，u = 我往上几代，d = 再往下几代
const KIN = { '0,1': ['儿子', '女儿'], '0,2': ['孙子', '孙女'], '0,3': ['曾孙', '曾孙女'], '1,0': ['爸爸'], '2,0': ['爷爷'], '3,0': ['太爷爷'], '4,0': ['高祖父'], '5,0': ['天祖父'],
  '1,2': ['侄子', '侄女'], '1,3': ['侄孙', '侄孙女'], '2,3': ['堂侄', '堂侄女'], '3,4': ['堂侄', '堂侄女'] };
// 比我（或我那一支的长辈）大 / 小：亲兄弟姐妹看左右，隔房的看出生年份；都不知道就不猜
const KIN_AGE = { '1,1': ['哥哥', '姐姐', '弟弟', '妹妹', '兄弟', '姐妹'], '2,1': ['伯伯', '姑姑', '叔叔', '姑姑', '叔伯', '姑姑'], '2,2': ['堂哥', '堂姐', '堂弟', '堂妹', '堂兄弟', '堂姐妹'],
  '3,1': ['伯爷爷', '姑奶奶', '叔爷爷', '姑奶奶', '叔伯爷爷', '姑奶奶'], '3,2': ['堂伯', '堂姑', '堂叔', '堂姑', '堂叔伯', '堂姑'], '3,3': ['堂哥', '堂姐', '堂弟', '堂妹', '堂兄弟', '堂姐妹'] };
const KIN_SP = { 爸爸: '妈妈', 爷爷: '奶奶', 太爷爷: '太奶奶', 高祖父: '高祖母', 天祖父: '天祖母', 大伯: '大伯母', 伯伯: '伯母', 叔叔: '婶婶', 姑姑: '姑父', 哥哥: '嫂子', 弟弟: '弟媳', 姐姐: '姐夫', 妹妹: '妹夫', 堂哥: '堂嫂', 堂弟: '堂弟媳', 堂姐: '堂姐夫', 堂妹: '堂妹夫', 堂伯: '堂伯母', 堂叔: '堂婶', 堂姑: '堂姑父', 侄子: '侄媳', 侄女: '侄女婿', 堂侄: '堂侄媳', 堂侄女: '堂侄女婿', 儿子: '儿媳', 女儿: '女婿', 孙子: '孙媳', 孙女: '孙女婿', 伯爷爷: '伯奶奶', 叔爷爷: '叔奶奶', 姑奶奶: '姑爷爷' };
function kin(p) {
  const i = p.g === 'm' ? 0 : 1;
  const self = byId[ME], pre = isBlood(self) ? '' : self.g === 'm' ? '妻子的' : '丈夫的'; // 我在这本里是女婿 / 儿媳：从爱人那边算
  if (!isBlood(p)) { const b = partnerOf(p), c = b.call.replace(pre, ''); return b.me ? (i ? '妻子' : '丈夫') : KIN_SP[c] ? pre + KIN_SP[c] : b.call + '的' + (i ? '妻子' : '丈夫'); }
  const up = []; for (let x = bloodOf(self); x; x = byId[x.father]) up.push(x);
  let d = 0, x = p; while (!up.includes(x)) { x = byId[x.father]; d++; }
  const u = up.indexOf(x), k = u + ',' + d;
  if (KIN[k]) return pre + (KIN[k][i] || KIN[k][0]);
  if (KIN_AGE[k]) {
    const same = up[u - d], all = d === 1 ? fullKids(x) : [], old = p.b && same.b ? p.b < same.b : d === 1 ? all.indexOf(p) < all.indexOf(same) : null;
    return pre + KIN_AGE[k][(old === null ? 4 : old ? 0 : 2) + i];
  }
  return pre + (d < u ? '本家长辈' : d > u ? '本家晚辈' : '本家' + (i ? '姐妹' : '兄弟'));
}
// ---------- 亲戚：姑姑、姨、舅舅的小家庭 ----------
// 从详情卡录：女儿的卡片里是「小家庭」，媳妇的卡片里是「娘家」，亲戚自己的卡片里是「家人」，一层层点下去，想录几层都行
const upward = p => p.rel ? !!p.line : p.g === 'f' && !isBlood(p); // 能往上加父母、兄弟姐妹的：媳妇，和她往上数的外公那条线
const famOf = p => p.rel && !p.rp && !p.line ? partnerOf(p) : p; // 舅妈、姨父：跟着舅舅、姨看
const famParts = p => { const dad = byId[p.rp], up = upward(p), mate = partnerOf(p);
  return { par: up && dad ? [dad, partnerOf(dad)].filter(Boolean) : [], sib: up && dad ? rkOf(dad).filter(k => k !== p) : [], mate: up && !p.rel ? [] : [mate].filter(Boolean), kid: rkOf(p) }; };
const famName = p => p.rel ? '家人' : upward(p) ? '娘家' : '小家庭';
// 她在另一本族谱里已经有了（比如妻子的娘家就是许氏那本），不重复录，直接过去看
const famBook = p => p.rel ? null : Object.values(BOOKS).find(b => { const x = b !== BOOK && b.byId[p.id]; return x && !x.rel && (!!x.father || b.root === x.id) === upward(p); });
function famRow(p) {
  if (p.g !== 'f' && !p.rel) return '';
  if (!p.rel && !upward(p) && p.b && !p.d && new Date().getFullYear() - p.b < 18) return ''; // 自家还没成年的女儿
  const b = famBook(p), q = famOf(p), f = famParts(q), n = new Set([q, ...f.par, ...f.sib, ...f.mate, ...f.kid].filter(x => x !== p && !x.blank)).size;
  return `<div class="lnk" data-act="${b ? 'book:' + b.k : 'fam:' + q.id}"><b>${p.me ? '我' : ta(p)}的${famName(p)}</b><span>${b ? b.sur + '氏族谱' : n ? n + ' 人' : '去添加'}</span><em>›</em></div>`;
}
ACT.fam = id => { const p = byId[id], f = famParts(p), up = upward(p);
  const line = x => `<div class="tr" data-act="who:${x.id}">${fav(x.id, 38)}<div><b class="${x.blank ? 'no' : ''}">${esc(x.name)}</b><span>${[esc(x.call), yrs(x)].filter(Boolean).join(' · ')}</span></div><em>›</em></div>`;
  const add = (t, k) => `<div class="tr add" data-act="${k}">＋ ${t}</div>`, sec = (t, ps, a) => `<div class="fam"><em>${t}</em>${ps.map(line).join('')}${a}</div>`;
  const real = f.par.filter(x => !x.blank);
  show(title(`${p.me ? '我' : esc(p.name)}的${famName(p)}`, '亲戚不算族谱人数，想录几层都行')
    + (up ? sec('父母', real, real.length < 2 ? add(real.length ? `添加${real[0].g === 'm' ? '母亲' : '父亲'}` : '添加父亲或母亲', `kinAdd:${id}:par`) : '') + sec('兄弟姐妹', f.sib, add('添加兄弟姐妹', `kinAdd:${id}:sib`)) : '')
    + (!up || p.rel ? sec(p.g === 'm' ? '妻子' : '丈夫', f.mate, f.mate.length ? '' : add(`添加${p.g === 'm' ? '妻子' : '丈夫'}`, p.rel ? `kinAdd:${id}:mate` : `addMate:${id}`)) + sec('孩子', f.kid, add('添加孩子', `kinAdd:${id}:kid`)) : '')
    + `<div class="set-row"><div><b>在「直系」里显示亲戚</b></div><span class="sw2${TS.kin ? ' on' : ''}" data-act="kinSw:${id}"></span></div>` + btns(['返回', 'who:' + id], ['完成', 'close', 1])); };
ACT.kinSw = id => { TS.kin = !TS.kin; treeSync(TS.kin); ACT.fam(id); };
function treeSync(fit) { A.sync(); if (tab !== 'tree' || cur !== 'A') A.inited = false; else if (fit) A.fit(false); }
const KA = { to: '', grp: '', rel: '', dead: false, pre: '', face: '', tel: '', again: () => drawKin(val('kName'), val('kYear')) }; // 给谁加、加哪一类、具体是谁
const kaOpts = () => { const t = byId[KA.to], dad = byId[t.rp], has = g => upward(t) && dad && [dad, partnerOf(dad)].some(x => x && !x.blank && x.g === g);
  return { kid: [['son', '儿子'], ['dau', '女儿']], par: [['father', '父亲'], ['mother', '母亲']].filter(o => !has(REL_G[o[0]] || 'f')), sib: [['obro', '哥哥'], ['osis', '姐姐'], ['ybro', '弟弟'], ['ysis', '妹妹']],
    mate: [['spouse', t.g === 'm' ? '妻子' : '丈夫']], fill: [['fill', t.call]] }[KA.grp]; };
const kaPre = () => { const t = byId[KA.to], m = partnerOf(t); // 姓先带出来：孩子随父亲，外公、舅舅、姨随妈妈
  if (KA.grp === 'kid') { const f = t.g === 'm' ? t : m; return f && !f.blank ? surOf(f.name) : ''; }
  if (KA.grp === 'fill') return surOf((rkOf(t)[0] || t).name);
  return KA.grp === 'sib' || KA.rel === 'father' ? surOf(t.name) : ''; };
ACT.kinAdd = a => { const [to, grp] = a.split(':'); Object.assign(KA, { to, grp, rel: '', dead: false, face: '', tel: '' }); const o = kaOpts(); if (o.length === 1) KA.rel = o[0][0]; KA.pre = kaPre(); drawKin(KA.pre, ''); };
function drawKin(name, year) {
  const t = byId[KA.to], o = kaOpts(), whose = t.me ? '我' : esc(t.blank ? t.call : t.name);
  show(title(KA.grp === 'fill' ? `补上${whose}的名字` : o.length === 1 ? `添加${whose}的${o[0][1]}` : `添加${whose}的${{ kid: '孩子', par: '父亲或母亲', sib: '兄弟姐妹' }[KA.grp]}`)
    + (o.length > 1 ? field(`是${t.me ? '我' : ta(t)}的`, chips('kaRel', o, KA.rel)) : '') + nameRow(KA, input('kName', name, '请输入姓名', 'maxlength="6"'))
    + field('是否在世', chips('kaD', [['0', '在世'], ['1', '已故']], KA.dead ? '1' : '0')) + field('出生年份（不清楚可以不填）', input('kYear', year, '例如 1960', 'inputmode="numeric" maxlength="4"')) + telRow(KA, '填了的话，在详情里点一下就能拨号')
    + btns(['返回', KA.grp === 'fill' ? 'close' : 'fam:' + KA.to], [KA.grp === 'fill' ? '保存' : '添加', 'kinSave', 1]));
}
ACT.kaRel = v => { keepTel(); const old = KA.pre, n = val('kName'); KA.rel = v; KA.pre = kaPre(); drawKin(!n || n === old ? KA.pre : n, val('kYear')); };
ACT.kaD = v => { keepTel(); KA.dead = v === '1'; KA.again(); };
ACT.kinSave = () => {
  const name = val('kName'), y = +val('kYear') || 0, t = byId[KA.to];
  if (!KA.rel) return toast('请先选是谁');
  if (name.length < 2 || name === KA.pre) return toast('请把姓名填完整');
  if (y && !(y >= 1000 && y <= new Date().getFullYear())) return toast('出生年份请填 4 位数字，例如 1960');
  keepTel(); const bad = telBad(KA); if (bad) return toast(bad);
  const o = { name, b: y || undefined, d: KA.dead ? true : undefined, ...extra(KA) };
  const p = KA.grp === 'fill' ? Object.assign(t, o, { blank: false }) : addKin(KA.rel, t, o);
  treeSync(TS.kin); ACT.fam(KA.grp === 'fill' ? rkOf(p).find(k => !k.rel || k.line).id : t.id); toast(`已添加：${name}（${p.call}）`);
};
function addKin(rel, t, o) {
  const dad = byId[t.rp], up = rel === 'father' || rel === 'mother';
  if (up && dad && dad.blank && rel === 'father') return Object.assign(dad, o, { blank: false }); // 外公原来是「待补」，直接补上
  if (SIB[rel] && !dad) addKin('father', t, { name: '待补', blank: true }); // 还没有外公，先占个位置，舅舅、姨才连得起来
  const p = Object.assign({ id: 'k' + (++addN), rel: true, photo: false, added: true, g: REL_G[rel] || (rel === 'mother' || t.g === 'm' ? 'f' : 'm') }, o), host = byId[t.rp];
  const put = (q, near) => { // 按出生年份排长幼，不知道年份的按说的大小挨着放
    const ks = rkOf(q), i = p.b ? ks.findIndex(k => k.b > p.b) : near; q.rk = q.rk || []; q.rk.splice(i < 0 ? ks.length : i, 0, p.id); p.rp = q.id; p.gen = q.gen + 1; };
  REL.push(p); byId[p.id] = p;
  if (rel === 'spouse') { p.gen = t.gen; t.spouse = p.id; p.call = kinSp(t);
  } else if (up) {
    if (host) { p.gen = host.gen; host.spouse = p.id; } else { p.gen = t.gen - 1; p.line = true; p.rk = [t.id]; t.rp = p.id; }
    p.call = kinUp(t, p.g);
  } else if (SIB[rel]) { const i = host.rk.indexOf(t.id); put(host, SIB[rel] === 'old' ? i : i + 1); p.call = kinSib(t, p);
  } else { put(t, -1); const c = rkOf(t).find(k => k !== p && (k.line || !k.rel)); p.call = c && t.line ? kinSib(c, p) : kinKid(t, p); } // 外公的孩子：从妈妈那边叫
  return p;
}
// 亲戚怎么叫：表里有的用表里的，没有的就照实说，比如「表哥的儿子」
const COUSIN = ['表哥', '表姐', '表弟', '表妹', '表兄弟', '表姐妹'];
const REL_KID = { 姑姑: COUSIN, 舅舅: COUSIN, 姨妈: COUSIN, 姑奶奶: ['表叔', '表姑'], 我: ['儿子', '女儿'], 女儿: ['外孙', '外孙女'], 孙女: ['曾外孙', '曾外孙女'], 外孙: ['曾外孙', '曾外孙女'], 外孙女: ['曾外孙', '曾外孙女'], 侄女: ['侄外孙', '侄外孙女'] };
[['姐姐 妹妹 姐妹', '外甥'], ['堂姐 堂妹 堂姐妹', '堂外甥'], ['表哥 表弟 表兄弟', '表侄'], ['表姐 表妹 表姐妹', '表外甥']].forEach(([ks, v]) => ks.split(' ').forEach(k => { REL_KID[k] = [v, v + '女']; }));
Object.assign(KIN_SP, { 舅舅: '舅妈', 姨妈: '姨父', 外公: '外婆', 外婆: '外公', 太外公: '太外婆', 表哥: '表嫂', 表弟: '表弟媳', 表姐: '表姐夫', 表妹: '表妹夫', 外甥: '外甥媳', 外甥女: '外甥女婿', 外孙: '外孙媳', 外孙女: '外孙女婿', 表叔: '表婶', 表姑: '表姑父', 表侄: '表侄媳', 表侄女: '表侄女婿' });
const kinPre = () => { const s = byId[ME]; return isBlood(s) ? '' : s.g === 'm' ? '妻子的' : '丈夫的'; };
const kinBase = q => { const c = q.call.startsWith(kinPre()) ? q.call.slice(kinPre().length) : q.call; return { 岳母: '妈妈', 婆婆: '妈妈' }[c] || c; };
const kinSay = (hit, q, word) => hit ? (q.me ? '' : kinPre()) + hit : `${q.call}的${word}`;
const kinSp = q => kinSay(KIN_SP[kinBase(q)], q, q.g === 'm' ? '妻子' : '丈夫');
const kinUp = (q, g) => kinSay(({ 妈妈: ['外公', '外婆'], 我: ['爸爸', '妈妈'], 外公: ['太外公', '太外婆'] }[kinBase(q)] || [])[g === 'm' ? 0 : 1], q, g === 'm' ? '父亲' : '母亲');
function kinSib(q, p) { const ks = byId[p.rp].rk, w = (ks.indexOf(p.id) < ks.indexOf(q.id) ? ['哥哥', '姐姐'] : ['弟弟', '妹妹'])[p.g === 'm' ? 0 : 1];
  return kinBase(q) === '妈妈' ? kinPre() + (p.g === 'm' ? '舅舅' : '姨妈') : q.me ? w : `${q.call}的${w}`; }
function kinKid(q, p) { const i = p.g === 'm' ? 0 : 1, k = REL_KID[kinBase(q)], me = bloodOf(byId[ME]);
  return kinSay(k === COUSIN ? k[(p.b && me.b ? (p.b < me.b ? 0 : 2) : 4) + i] : k && k[i], q, i ? '女儿' : '儿子'); }

// ---------- 多本族谱：点最上面的名字，弹框里切换或新建 ----------
const bookSub = b => { const m = b.byId[b.me], w = !m.father && m.id !== b.root && b.P.find(x => x.spouse === m.id);
  return [w && `${w.g === 'f' ? '妻子' : '丈夫'}${esc(w.name)}家`, esc(b.hall), heads(b.P) + ' 人'].filter(Boolean).join(' · '); };
ACT.books = v => { if (!v && tab !== 'tree' && tab !== 'feed') return; // 「我的」、新建页最上面不是谱名，点了不弹
  show(title('切换族谱') + `<div class="books">${Object.values(BOOKS).map(b => `<div class="tr${b === BOOK ? ' cur' : ''}" data-act="${b === BOOK ? 'close' : 'book:' + b.k}"><i class="tm serif">${esc(b.sur[0])}</i><div><b>${esc(b.sur)}氏族谱</b><span>${bookSub(b)}</span></div><em>${b === BOOK ? '正在看' : '切换'}</em></div>`).join('')}
    <div class="tr add" data-act="newBook">＋ 新建族谱</div></div>`); };
ACT.newBook = () => setTab('new');
ACT.newMe = () => { Object.assign(AD, { target: null, dir: 'me', rel: '', dead: false, pre: '', page: null }); drawForm('', ''); };
function renderNew() {
  $('#newbook').innerHTML = `${title('从你自己开始', '建一本家里的族谱')}<div class="first" data-act="newMe"><em>＋</em><b>添加我自己</b></div>
    <div class="big-s">家里已经有人建了？让他发个邀请给你</div>`;
}
function makeBook(k, o) {
  const me = Object.assign({ id: 'n' + (++addN), gen: 1, call: '我', me: true, claimed: true, photo: false, added: true, phone: '13853672716' }, o);
  BOOKS[k] = { k, sur: surOf(me.name), hall: '', zb: [], off: 0, root: me.id, me: me.id, P: [me], byId: { [me.id]: me }, pages: [], rel: [] };
  go('A'); useBook(k); A.setMode('focus', ME, false);
}
function createBook(o) { makeBook('b' + (++addN), { ...o, g: AD.rel }); toast('建好了，点四边的 ＋ 加家人'); }
function useBook(k) {
  const all = cur === 'A' && A.mode === 'all';
  BOOK = BOOKS[k]; P = BOOK.P; REL = BOOK.rel; byId = BOOK.byId; ME = BOOK.me; PAGES = BOOK.pages; AD.page = null; drawStrip();
  C.render(); C.inited = false; A.reset(); A.inited = cur === 'A' && tab === 'tree'; // 没显示出来的，等看到时再取景
  if (all) A.setMode('all', null, false, ME);
  if (cur === 'C') { C.open(); C.inited = tab === 'tree'; }
  updateNav(); drawTodo();
}
ACT.book = k => { useBook(k); setTab(tab); }; // 在哪一页切的，切完还在哪一页

// ---------- 墓地：位置、坐向、现场照片 ----------
const DIRS = ['坐北朝南', '坐东北朝西南', '坐东朝西', '坐东南朝西北', '坐南朝北', '坐西南朝东北', '坐西朝东', '坐西北朝东南']; // 第 i 个：朝向 = 180 + 45i 度
const GRAVES = { p1: { x: 214, y: 74, dir: 0, way: '张家庄村北，土路走到头，老槐树往东 50 米', env: '背靠山坡，前面是小河', year: '1998 年清明立碑', photos: 2 } };
const graveKey = id => { const sp = partnerOf(byId[id]); return GRAVES[id] ? id : (sp && sp.d && GRAVES[sp.id] ? sp.id : id); }; // 夫妻合葬共用一条
const geo = g => `北纬 ${(36.72 - g.y * 2e-4).toFixed(4)}°，东经 ${(119.08 + g.x * 2e-4).toFixed(4)}°`;
const mapSVG = (g, act) => `<svg class="map" viewBox="0 0 340 180"${act ? ' id="gmap"' : ''}>
  <rect width="340" height="180" fill="#ebe6d6"/>
  <g fill="none" stroke="#b9b594" stroke-width="1"><path d="M150,-5 Q190,60 270,48 T345,20"/><path d="M175,-5 Q205,42 265,32 T345,6"/><path d="M200,-5 Q220,24 262,17 T320,-5"/></g>
  <path d="M-5,128 Q80,104 170,126 T345,104" fill="none" stroke="#a9c3c6" stroke-width="9"/>
  <path d="M60,185 Q92,150 128,112 T200,86" fill="none" stroke="#fff" stroke-width="6"/><path d="M-5,160 H345" stroke="#fff" stroke-width="8"/>
  <g fill="#d3c8b0"><rect x="34" y="136" width="15" height="11"/><rect x="54" y="132" width="13" height="11"/><rect x="30" y="118" width="13" height="11"/><rect x="82" y="166" width="16" height="10"/></g>
  <g font-size="12" fill="#6f655a"><text x="14" y="110">张家庄</text><text x="262" y="100">小河</text><text x="272" y="62">北山</text></g>
  <circle cx="188" cy="80" r="7" fill="#8fa27c"/><text x="150" y="70" font-size="11" fill="#6f655a">老槐树</text>
  ${g ? `<g transform="translate(${g.x},${g.y})"><path d="M0,0 C-4,-9 -11,-13 -11,-21 A11,11 0 1 1 11,-21 C11,-13 4,-9 0,0Z" fill="#a33a2c" stroke="#fff" stroke-width="1.5"/><circle cy="-21" r="4" fill="#fff"/></g>` : ''}</svg>`;
const compass = i => `<svg class="cps" viewBox="0 0 84 84"><circle cx="42" cy="42" r="40" fill="#fffaf1" stroke="#c9b89a"/><circle cx="42" cy="42" r="25" fill="none" stroke="#e2d5bf"/>
  <g font-size="11" text-anchor="middle" fill="#6f655a" class="serif"><text x="42" y="14">北</text><text x="42" y="78">南</text><text x="75" y="46">东</text><text x="9" y="46">西</text></g>
  <g transform="rotate(${180 + 45 * i} 42 42)"><path d="M42,20 L48,42 H36Z" fill="#a33a2c"/><path d="M42,64 L48,42 H36Z" fill="#cbbfa9"/></g></svg>`;
const gravePhoto = i => `<svg viewBox="0 0 100 70"><rect width="100" height="70" fill="${i ? '#d9dccb' : '#dfe0d2'}"/><path d="M0,40 Q30,${i ? 14 : 24} 60,34 T100,28 V70 H0Z" fill="#a9b394"/>${i ? '<path d="M0,56 Q50,46 100,58 V64 Q50,52 0,62Z" fill="#a9c3c6"/>' : '<path d="M30,60 Q50,30 70,60Z" fill="#8d8a6c"/><rect x="43" y="34" width="14" height="26" rx="2" fill="#8b8680"/><path d="M50,39V54" stroke="#e8e2d6" stroke-width="2"/>'}</svg>`;
const DEAD = p => esc(p.name);
function openGrave(id) {
  const p = byId[id], g = GRAVES[graveKey(id)], sp = partnerOf(p);
  if (!g) return ACT.graveEdit(id);
  show(title(`${DEAD(p)}的墓地`, `${sp && sp.d ? `与${esc(sp.name)}合葬 · ` : ''}只有本族人能看到`) + mapSVG(g) + `<div class="geo">${geo(g)}</div>
    ${g.way ? `<div class="ln"><em>怎么走</em><b>${esc(g.way)}</b></div>` : ''}
    ${g.dir >= 0 || g.env ? `<div class="ln cp"><div><em>坐向和周围</em>${g.dir >= 0 ? `<b>${DIRS[g.dir]}</b>` : ''}<span>${esc([g.env, g.year].filter(Boolean).join('；'))}</span></div>${g.dir >= 0 ? compass(g.dir) : ''}</div>` : ''}
    ${g.photos ? `<div class="pics">${[...Array(g.photos).keys()].map(gravePhoto).join('')}</div>` : ''}`
    + btns(['修改', 'graveEdit:' + id], ['导航去这里', 'toast:打开地图，导航到墓地', 1]));
}
ACT.grave = openGrave;
let GE = null; // 正在编辑的墓地
ACT.graveEdit = id => { GE = Object.assign({ dir: -1, way: '', env: '', year: '', photos: 0 }, GRAVES[graveKey(id)], { id }); drawGraveEdit(); };
function drawGraveEdit() {
  show(title(`记录${DEAD(byId[GE.id])}的墓地`, '在地图上点一下墓地的位置') + mapSVG(GE.x === undefined ? null : GE, true)
    + `<div class="geo">${GE.x === undefined ? '还没选位置' : geo(GE)}<span class="lk" data-act="graveHere">我就在坟前</span></div>`
    + field('怎么走（选填）', input('gWay', GE.way, '例如：村北老槐树往东 50 米'))
    + field('坐向（选填）', `<select id="gDir"><option value="-1">不清楚</option>${DIRS.map((d, i) => `<option value="${i}"${i === GE.dir ? ' selected' : ''}>${d}</option>`).join('')}</select>`)
    + field('周围和立碑时间（选填）', input('gEnv', GE.env, '例如：背靠山坡，前面是小河'))
    + field('现场照片', `<div class="pics">${[...Array(GE.photos).keys()].map(i => gravePhoto(i % 2)).join('')}<span class="padd" data-act="gravePic">＋ 拍照</span></div>`)
    + btns(['取消', 'close'], ['保存', 'graveSave', 1]));
}
const keepGrave = () => { GE.way = val('gWay'); GE.env = val('gEnv'); GE.dir = +$('#gDir').value; };
$('#sheet').addEventListener('click', e => { const m = e.target.closest('#gmap'); if (!m) return; const r = m.getBoundingClientRect(); keepGrave(); GE.x = Math.round((e.clientX - r.left) / r.width * 340); GE.y = Math.round((e.clientY - r.top) / r.height * 180); drawGraveEdit(); });
ACT.graveHere = () => { keepGrave(); GE.x = 214; GE.y = 74; drawGraveEdit(); toast('demo：用手机定位到当前位置'); };
ACT.gravePic = () => { keepGrave(); GE.photos = Math.min(3, GE.photos + 1); drawGraveEdit(); };
ACT.graveSave = () => { if (GE.x === undefined) return toast('请先在地图上点一下位置'); keepGrave(); const { id, ...g } = GE; GRAVES[graveKey(id)] = g; openGrave(id); toast('墓地已保存'); };

// ---------- 立碑修墓：只登记，信息转给商家，由商家线下联系 ----------
const SV = { need: [], ok: false, done: false };
ACT.serve = () => SV.done ? serveDone() : drawServe('山东潍坊', byId[ME].name, byId[ME].phone);
function drawServe(area, who, tel) {
  show(title('立碑修墓登记', '由合作商家打电话联系你，我们不参与商谈和收费')
    + field('需要什么（可多选）', chips('serveNeed', [['刻碑', '立碑刻字'], ['修墓', '修墓'], ['白事', '白事']], SV.need))
    + field('在哪里', input('vArea', area, '省、市、县')) + field('怎么称呼你', input('vWho', who, '姓名')) + field('你的手机号', input('vTel', tel, '商家会打这个电话', 'inputmode="tel" maxlength="11"'))
    + `<div class="agree${SV.ok ? ' on' : ''}" data-act="serveOk"><i></i><span>同意把上面填的内容交给<b>【合作商家名称 · 电话，签约后写明】</b>，只用于联系我办这件事</span></div>
    <div class="note">不会提供逝者和族谱里任何人的信息。</div>` + btns(['取消', 'close'], ['提交登记', 'serveSend', 1]));
}
const reServe = () => drawServe(val('vArea'), val('vWho'), val('vTel'));
ACT.serveNeed = v => { SV.need = SV.need.includes(v) ? SV.need.filter(x => x !== v) : [...SV.need, v]; reServe(); };
ACT.serveOk = () => { SV.ok = !SV.ok; reServe(); };
ACT.serveSend = () => {
  if (!SV.need.length) return toast('请选一下需要什么');
  if (!val('vArea') || !val('vWho')) return toast('请把地区和称呼填上');
  if (!/^1\d{10}$/.test(val('vTel'))) return toast('请填 11 位手机号');
  if (!SV.ok) return toast('请先勾选同意，我们才能把信息交给商家');
  SV.done = true; SV.tel = val('vTel'); serveDone();
};
const serveDone = () => show(title('登记好了', `商家会打 ${esc(SV.tel)} 联系你`) + `<div class="ln"><em>登记的内容</em><b>${SV.need.join('、')}</b></div><div class="note">商家联系你之前，可以随时撤回。</div>` + btns(['撤回登记', 'serveUndo'], ['知道了', 'close', 1]));
ACT.serveUndo = () => { SV.done = SV.ok = false; SV.need = []; closeSheet(); toast('已撤回，信息不会交给商家'); };

// ---------- 老谱拍照 ----------
const oldPage = i => `<svg viewBox="0 0 90 120"><rect width="90" height="120" fill="${i % 2 ? '#dcc9a3' : '#e3d2b0'}"/><rect x="6" y="6" width="78" height="108" fill="none" stroke="#7d6646"/><path d="${[...Array(6).keys()].map(k => `M${17 + k * 11},6V114`).join('')}" stroke="#7d6646" stroke-width=".4"/>
  <g font-size="8" fill="#43341f" class="serif" text-anchor="middle">${['始祖德厚公', '配李氏生子二', '長子永福', '配陳氏', '次子永祿', '配劉氏', '清河堂'].map((t, k) => [...(i % 2 ? t.split('').reverse().join('') : t)].map((c, j) => `<text x="${78.5 - k * 11}" y="${18 + j * 10 + (k % 3) * 8}">${c}</text>`).join('')).join('')}</g></svg>`;
let PAGES = BOOK.pages = [{ svg: 0 }, { svg: 1 }];
const pageImg = i => PAGES[i].url ? `<img src="${PAGES[i].url}" alt="老谱第 ${i + 1} 页">` : oldPage(PAGES[i].svg);
ACT.pages = () => show(title('老谱拍照', '把家里的纸质族谱一页页拍下来存好') + `<div class="pgs">${PAGES.map((_, i) => `<div data-act="pageView:${i}">${pageImg(i)}<small>第 ${i + 1} 页</small></div>`).join('')}
  <div class="padd" data-act="pageAdd"><em>＋</em>拍照上传</div></div><div class="note">只有本族人能看到。</div>` + btns(['完成', 'close', 1]));
let pickFor = null; // 选好的照片交给谁；空 = 老谱
ACT.pageAdd = () => { pickFor = null; show(title('拍照上传', '尽量拍正、拍清楚，一页一张') + `<div class="rows"><div class="bigrow" data-act="pick:camera"><b>拍照</b></div><div class="bigrow" data-act="pick:album"><b>从手机相册选</b><span>一次最多 20 张</span></div></div>` + btns(['返回', 'pages'])); };
// demo 里选的照片只在本机显示，不上传
const pick = document.createElement('input'); pick.type = 'file'; pick.accept = 'image/*'; pick.id = 'pick'; pick.hidden = true; $('#phone').appendChild(pick);
ACT.pick = k => { if (k === 'camera') { pick.setAttribute('capture', 'environment'); pick.multiple = false; } else { pick.removeAttribute('capture'); pick.multiple = k === 'album'; } pick.value = ''; pick.click(); };
pick.addEventListener('change', () => { const f = [...pick.files].filter(x => x.type.startsWith('image/')).slice(0, 20); if (!f.length) return; const us = f.map(x => ({ url: URL.createObjectURL(x) })); if (pickFor) return pickFor(us); PAGES.push(...us); ACT.pages(); toast(`已添加 ${f.length} 页`); });
ACT.pageView = i => show(title(`老谱 · 第 ${+i + 1} 页`) + `<div class="pbig">${pageImg(+i)}</div>` + btns(['返回', 'pages'], ['对着它录入', 'pageType:' + i, 1]));
// 回到树上，下面一条一直挂着这页老谱；那一条出现、消失会改变画面高度，要重新取景
ACT.pageType = i => { go('A'); AD.page = +i; drawStrip(); A.setMode(A.mode, A.focusId, false, ME); };
ACT.pageEnd = () => { AD.page = null; drawStrip(); A.setMode(A.mode, A.focusId, false, ME); };

const row3 = (t, d, act, tag) => `<div class="bigrow" data-act="${act}"><b>${t}${tag ? `<i>${tag}</i>` : ''}</b><span>${d}</span></div>`;

// ---------- 打赏 / 反馈 / 隐私 / 字辈和记录 ----------
let tip = '6';
ACT.tip = v => { if (v) tip = v;
  show(title('支持我们', '金额随意。不打赏，所有功能也照常用') + `<div class="tips">${['1', '6', '18', '66', '100'].map(n => `<span class="${tip === n ? 'on' : ''}" data-act="tip:${n}">${n} 元</span>`).join('')}<span class="${tip === 'x' ? 'on' : ''}" data-act="tip:x">其他</span></div>`
    + (tip === 'x' ? field('自己填（整数）', input('tipN', '', '例如 20', 'inputmode="numeric" maxlength="4"')) : '') + btns(['下次吧', 'close'], ['打赏', 'tipPay', 1])); };
ACT.tipPay = () => { const n = tip === 'x' ? val('tipN') : tip; if (!/^[1-9]\d{0,3}$/.test(n)) return toast('请填整数金额，最少 1 元'); toast(`demo：调起微信支付 ${n} 元`); };
let fbPic = 0;
ACT.feedback = () => { fbPic = 0; drawFb(''); };
const drawFb = t => show(title('意见反馈', '哪里不好用、想要什么，都可以说') + `<textarea id="fbT" rows="5" maxlength="500" placeholder="请写在这里">${esc(t)}</textarea>
  <div class="pics">${[...Array(fbPic).keys()].map(() => '<i class="shot">截图</i>').join('')}<span class="padd" data-act="fbPic">＋ 截图</span></div>`
  + `<div class="alt" data-act="toast:打开微信客服聊天">不想打字？直接找客服聊 ›</div>` + btns(['提交', 'fbSend', 1]));
ACT.fbPic = () => { const t = val('fbT'); fbPic = Math.min(3, fbPic + 1); drawFb(t); };
ACT.fbSend = () => { if (!val('fbT')) return toast('请先写几个字'); show(title('收到了，谢谢你', '有回复会用微信通知你') + btns(['好的', 'close', 1])); };
const PV = { birth: true, call: true };
ACT.pv = k => { PV[k] = !PV[k]; ACT.privacy(); };
const dated = (y, md) => `${y} 年${md ? ` ${md[0]} 月 ${md[1]} 日` : ''}`;
const birthOf = p => p.b ? dated(p.b, p.bd) : '未填写';
ACT.privacy = () => { const m = byId[ME], r = (k, t) => `<div class="set-row"><div><b>${t}</b></div><span class="sw2${PV[k] ? ' on' : ''}" data-act="pv:${k}"></span></div>`;
  show(title('隐私') + r('birth', '族人能看到我的出生日期') + r('call', '族人能给我打电话')
    + `<div class="ln"><em>别人看到的你</em><b>${PV.birth ? birthOf(m) : '出生日期没公开'}</b><b>${mask(m.phone)}${PV.call ? '（可以拨号）' : '（不能拨号）'}</b></div>
    <div class="note">拨号时，对方的手机上会显示你的完整号码。动态里你的出生日期和手机号始终打码。</div><div class="alt" data-act="toast:提交申请：把我从族谱里移除">申请把我从族谱里移除 ›</div>` + btns(['完成', 'close', 1])); };
ACT.records = () => show(title('字辈和记录') + `<div class="rows">${row3('堂号', esc(BOOK.hall) || '还没填，可以不填', 'hall')}${row3('字辈表', BOOK.zb.join('') || '还没填', 'zibei')}${row3('迁徙记录', BOOK.move || '还没有记录', 'toast:查看迁徙记录')}${row3('修改记录', '谁改了什么都留着，能回退', 'history')}</div>` + btns(['完成', 'close', 1]));
// 堂号：选填，写在首页左上角和吊线图标题下面；没填的显示「某氏」
ACT.hall = () => show(title('堂号', '家族这一支的名号，没有可以不填') + field('堂号', input('fHall', BOOK.hall, '例如 清河堂', 'maxlength="6"')) + btns(['返回', 'records'], ['保存', 'hallSave', 1]));
ACT.hallSave = () => { BOOK.hall = val('fHall'); updateNav(); C.render(); ACT.records(); }; // 回到列表，第一行就是新堂号
ACT.zibei = () => openZibei(); ACT.history = () => openHistory();
ACT.dial = id => toast(`demo：调起手机拨号盘，打给${byId[id].name}`);

// ---------- 动态 / 我的（示例数据，时间按 2026-12-20 写） ----------
const PEND = { by: 'p9', field: '出生年份', from: '1985', to: '1986' }; // 待我确认的修改
const REMIND = [
  { id: 'p1', kind: '忌日', date: '12 月 23 日', left: 3 },
  { id: 'p15', kind: '生日' }, // 在世的人不写日期和岁数
  { id: 's10', kind: '生日' },
];
const FEED = [
  { day: '今天', items: [
    { by: 'p9', time: '10:24', text: '认领了自己', seal: true },
    { by: 's6', time: '09:10', text: t => `给${t('p2')}写了介绍`, quote: '1928 年生于山东潍县，年轻时在青岛码头做工，1956 年回乡务农，带大了三个孩子……' },
  ] },
  { day: '昨天', items: [
    { by: 'p6', time: '20:31', text: t => `给${t('p1')}上传了 3 张老照片`, photos: 3 },
    { by: ME, time: '15:02', text: t => `邀请${t('p5')}认领`, note: '等他点开分享卡片确认' },
  ] },
  { day: '12 月 17 日', items: [
    { by: 's10', time: '21:15', text: t => `修改了${t('p15')}的出生日期`, note: '**** 年 ** 月 ** 日（已打码）' },
    { by: 'p9', time: '11:40', text: t => `新增了${t('p13')}` },
  ] },
  { day: '12 月 16 日', items: [
    { by: ME, time: '19:08', text: '创建了张氏族谱 · 清河堂' },
  ] },
];
const HISTORY = [
  { day: '12-17', by: 's10', who: 'p15', what: '出生日期', from: '**** 年 ** 月 ** 日', to: '**** 年 ** 月 ** 日' },
  { day: '12-15', by: 'p9', who: 'p8', what: '籍贯', from: '山东潍坊', to: '山东青岛' },
  { day: '12-14', by: 's6', who: 'p2', what: '介绍', from: '（空）', to: '1928 年生于山东潍县……' },
];
Object.assign(BOOKS.zhang, { feed: FEED, remind: REMIND, hist: HISTORY, pending: [PEND], born: '12 月 16 日', move: '1949 年由山东潍县迁到青岛 · 共 2 条' });
Object.assign(BOOKS.xu, { born: '12 月 18 日', remind: [{ id: 'x2', kind: '忌日', date: '12 月 27 日', left: 7 }], feed: [
  { day: '今天', items: [{ by: 'x4', time: '08:47', text: '认领了自己', seal: true }] },
  { day: '昨天', items: [{ by: 'x9', time: '19:20', text: t => `新增了${t('x10')}` }] },
  { day: '12 月 18 日', items: [{ by: 's10', time: '20:05', text: '创建了许氏族谱 · 高阳堂' }] },
] });
const todo = () => BOOK.pending || [];
function drawTodo() { $('#todo').textContent = todo().length || ''; } // 底部「动态」上的红色数字
const fav = (id, size) => { const p = byId[id], ph = hasPhoto(p);
  return `<span class="fav serif" data-pid="${id}" style="width:${size}px;height:${size}px${ph ? '' : `;line-height:${size}px;font-size:${size * .45}px;text-align:center;color:#fff;background:${p.g === 'm' ? T.male : T.female}`}">${ph ? avatarSVG(p) : esc(p.name.slice(-1))}</span>`; };
const who = id => id === ME ? `<b data-pid="${id}">你</b>` : `<span class="rel">${byId[id].call}</span><b data-pid="${id}">${byId[id].name}</b>`;
// 老照片缩略图：泛黄底色上两个人影
const oldPhoto = i => `<svg viewBox="0 0 56 44" class="ph"><rect width="56" height="44" rx="3" fill="${['#cbb38c', '#bfa57d', '#d2bd98'][i]}"/><rect x="3" y="3" width="50" height="38" fill="none" stroke="#f3e9d6" stroke-width="1.4"/>
  ${(i === 1 ? [28] : [20, 36]).map((x, j) => `<circle cx="${x}" cy="${17 - j}" r="4.2" fill="#6b5640" opacity=".75"/><path d="M${x - 7},41 Q${x - 7},25 ${x},25 Q${x + 7},25 ${x + 7},41Z" fill="#6b5640" opacity=".75"/>`).join('')}</svg>`;
const ICON = {
  tel: '<path d="M7 4l3 4-2 2c1 2.6 3.4 5 6 6l2-2 4 3c0 2-1.5 3.5-3.5 3.5C9.5 20 4 14.5 3.5 7.5 3.5 5.5 5 4 7 4z"/>',
  say: '<path d="M4 5h16v11H11l-4 4v-4H4z"/><path d="M8 9h8M8 12.5h5"/>',
  tip: '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.5 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  invite: '<circle cx="10" cy="8.5" r="3.5"/><path d="M3.5 20c1-3.6 3.4-5.5 6.5-5.5 1.5 0 2.8.4 3.9 1.2M18 13v6M15 16h6"/>',
  hist: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
  bell: '<path d="M6.5 16V11a5.5 5.5 0 0 1 11 0v5l1.5 2h-14z"/><path d="M10 20.5h4"/>',
  lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="1.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
};
const icon = k => `<svg viewBox="0 0 24 24" class="ico">${ICON[k]}</svg>`;
let remindOn = false;

function renderFeed() {
  if (!BOOK.feed) { $('#feed').innerHTML = '<div class="card"><div class="note" style="margin:10px 0">还没有动态。家人补了信息、认领了自己，都会出现在这里。</div></div>'; return; }
  const t = id => who(id);
  const items = BOOK.feed.map(g => `<div class="day">${g.day}</div>` + g.items.map(it => `<div class="fi">${fav(it.by, 36)}<div class="fb">
      <div class="ft">${who(it.by)}${typeof it.text === 'function' ? it.text(t) : it.text}${it.seal ? '<i class="seal-s serif">认</i>' : ''}</div>
      ${it.quote ? `<div class="fq serif">${it.quote}</div>` : ''}
      ${it.photos ? `<div class="fp">${[0, 1, 2].map(oldPhoto).join('')}</div>` : ''}
      ${it.note ? `<div class="fn">${it.note}</div>` : ''}
      <div class="fm">${it.time}</div></div></div>`).join('')).join('');
  $('#feed').innerHTML = `
    ${todo().length ? `<div class="card"><div class="ch serif">待我确认<i class="badge">${todo().length}</i></div>${todo().map((c, i) => `<div class="pc">${fav(c.by, 38)}<div class="rb"><div>${who(c.by)}修改了你的${c.field}</div><span><s>${c.from}</s> → <b>${c.to}</b></span></div></div>
      <div class="pbtn"><span class="btn" data-no="${i}">不同意</span><span class="btn pri" data-ok="${i}">同意</span></div>`).join('')}</div>` : ''}
    <div class="card"><div class="ch serif">近期提醒</div>${BOOK.remind.map(r => `<div class="rm">${fav(r.id, 34)}<div class="rb"><div>${who(r.id)} <span class="kind">${r.kind}</span></div><span>${r.date ? `${r.date} · 还有 ${r.left} 天` : '** 月 ** 日 · 快到了'}</span></div><span class="mini" data-remind="1">${remindOn ? '已订阅' : '提醒我'}</span></div>`).join('')}</div>
    <div class="card feedlist">${items}</div>
    <div class="end">— ${esc(BOOK.sur)}氏族谱 ${BOOK.born}创建 —</div>`;
}
function renderMe() {
  const me = byId[ME], n = P.filter(p => !p.d && !p.claimed && !p.blank).length;
  const row = (k, t, act, d = '') => `<div class="mr" data-act="${act}">${icon(k)}<b>${t}</b><span>${d}</span><em>›</em></div>`;
  $('#mine').innerHTML = `
    <div class="card prof">${fav(ME, 58)}<div class="pb"><div class="pn serif">${esc(me.name)}<i class="seal-s serif">认</i></div>
      <span>${isBlood(me) ? genText(me) + (rankOf(me) ? ' · ' + rankOf(me) : '') : `第${GEN[me.gen - 1]}世 · ${esc(partnerOf(me).name)}的${me.g === 'm' ? '丈夫' : '妻子'}`}</span><span>${me.phone}</span></div>
      <span class="mini" data-act="toast:编辑自己的信息，直接生效">编辑</span></div>
    <div class="card"><div class="ch serif pick" data-act="books:1">${esc(BOOK.sur)}氏族谱${CHEV}</div>
      ${row('invite', '邀请家人', 'toast:生成分享卡片，发到家族群', `${n} 人未认领`)}${row('hist', '字辈和记录', 'records')}</div>
    <div class="card"><div class="ch serif">其他</div>
      <div class="mr">${icon('bell')}<b>生日、忌日提醒</b><span></span><span class="sw2${remindOn ? ' on' : ''}" data-remind="1"></span></div>
      ${row('lock', '隐私', 'privacy')}${row('say', '意见反馈', 'feedback')}${row('tip', '支持我们', 'tip', '打赏')}</div>`;
}
function openZibei() {
  if (!BOOK.zb.length) return toast('demo：填写字辈表，一代一个字');
  const meGen = byId[ME].gen, n = maxGen() - BOOK.off;
  show(`<div class="set-t serif">字辈表<small>一代一个字，新录入的人自动带出</small></div>
    <div class="zb">${BOOK.zb.map((c, i) => { const gen = i + 1 + BOOK.off; return `<div class="${i < n ? 'used' : ''}${gen === meGen ? ' me' : ''}"><b class="serif">${c}</b><span>${GEN[gen - 1]}世${gen === meGen ? ' · 我' : ''}</span></div>`; }).join('')}</div>
    <div class="zb-note">已用到第${GEN[maxGen() - 1]}世「${zi(maxGen())}」字辈，后面的字留给以后的子孙。</div>
    <div class="sh-btns"><div class="btn" data-t="编辑字辈表：改了之后，还没手改过字辈的人会跟着更新">编辑字辈表</div><div class="btn pri" data-done="1">完成</div></div>`);
}
function openHistory() {
  show(`<div class="set-t serif">修改记录<small>人人能改，所以每一笔都留着</small></div>
    ${BOOK.hist ? '' : '<div class="note">还没有修改记录。</div>'}${(BOOK.hist || []).map(h => `<div class="hr"><div class="hd">${h.day}</div><div class="rb"><div>${who(h.by)}改了${who(h.who)}的${h.what}</div><span><s>${h.from}</s> → ${h.to}</span></div>
      <span class="mini" data-t="${byId[h.who].name}的${h.what}恢复成改之前的，并通知${byId[h.by].name}">回退</span></div>`).join('')}
    <div class="sh-btns"><div class="btn pri" data-done="1">完成</div></div>`);
}
// 动态、我的两页里的点击：点人看详情、打开字辈表 / 修改记录、确认修改、订阅提醒
['#feed', '#mine'].forEach(sel => $(sel).addEventListener('click', e => {
  const el = e.target.closest('[data-pid],[data-ok],[data-no],[data-remind],[data-t]'); if (!el) return;
  const d = el.dataset;
  if (d.pid) return openSheet(d.pid);
  if (d.ok !== undefined || d.no !== undefined) {
    const c = todo().splice(+(d.ok ?? d.no), 1)[0];
    toast(d.ok !== undefined ? `已同意：你的${c.field}改成 ${c.to}` : `已拒绝：${c.field}保持 ${c.from}，会告诉${byId[c.by].name}`);
    drawTodo(); return renderFeed();
  }
  if (d.remind) { remindOn = !remindOn; toast(remindOn ? '已订阅：生日、忌日提前 3 天提醒你' : '已关闭生日 / 忌日提醒'); return tab === 'feed' ? renderFeed() : renderMe(); }
  if (d.t) toast('demo：' + d.t);
}));

// ---------- 切换 ----------
let cur = null, tab = 'tree';
const TITLE = { me: '我的', new: '新建族谱', book: '做一本书' };
function setTab(t) {
  if (t !== tab) $('#toast').classList.remove('on'); // 换页了，上一页的提示不跟过来
  tab = t; closeSheet();
  [['tree', '#pgTree'], ['feed', '#pgFeed'], ['me', '#pgMe'], ['new', '#pgNew'], ['book', '#pgBook']].forEach(([k, sel]) => $(sel).classList.toggle('on', k === t));
  document.querySelectorAll('.tab').forEach(el => el.classList.toggle('on', el.dataset.tab === t));
  $('.nav .t').textContent = TITLE[t] || BOOK.sur + (t === 'feed' ? '氏动态' : '氏族谱');
  $('#ttl').classList.toggle('sw', t === 'tree' || t === 'feed'); // 小箭头只跟着谱名
  $('.seal-logo').style.display = TITLE[t] ? 'none' : ''; // 只有谱名前面挂印
  $('#phone').classList.toggle('full', t === 'book'); // 做书的时候收起底栏，左上角返回
  $('#art').style.display = t === 'tree' && cur !== 'C' ? '' : 'none'; // 远山只在家族树
  if (t === 'tree') { drawArt(); 
    if (cur === 'A' && !A.inited && $('#vA').classList.contains('on')) { A.setMode(A.mode, A.focusId, false, ME); A.inited = true; }
    if (cur === 'C' && !C.inited && $('#vC').classList.contains('on')) { C.open(); C.inited = true; } }
  if (t === 'feed') renderFeed();
  if (t === 'me') renderMe();
  if (t === 'new') renderNew();
  if (t === 'book') drawBook();
  mark(t === 'tree' ? cur : t);
}
// 堂号下面一整行：直系 / 全族 / 吊线图。看的是别人的，前面带上称呼，比如「妻子直系」
function updateNav() {
  const inA = cur === 'A', m = A.mode, nAll = A.count(null);
  const fp = bloodOf(byId[m === 'focus' ? A.focusId : ME]), nF = A.count(fp.id);
  if (tab === 'tree') $('.nav .t').textContent = BOOK.sur + '氏族谱';
  $('#sealT').textContent = BOOK.sur[0]; $('#hallB').textContent = BOOK.hall || BOOK.sur + '氏';
  $('#hallN').innerHTML = `${GEN[maxGen() - 1]}世 · ${heads(P)} 人${TS.seal ? `<em>（已认领 ${P.filter(p => p.claimed).length} 人）</em>` : ''}`; // 认领标记关了，人数也不显示
  $('#tab3').innerHTML = `<i data-t="focus" class="${inA && m === 'focus' ? 'on' : ''}">${fp.me ? '' : fp.call}直系<small>${nF}人</small></i>`
    + `<i data-t="all" class="${inA && m === 'all' ? 'on' : ''}">全族<small>${nAll}人</small></i>`
    + `<i data-t="C" class="${cur === 'C' ? 'on' : ''}">吊线图</i>`;
}
// 树下面细细一条：平时没有；对着老谱录入时是那一页
function drawStrip() {
  $('#strip').innerHTML = cur === 'A' && AD.page !== null ? `<u data-act="pageView:${AD.page}">${pageImg(AD.page)}</u><span>对着第 ${AD.page + 1} 页，点 ＋ 录入</span><i data-act="pageEnd">结束</i>` : '';
}
// 验收页直达的场景
const inTree = f => () => { closeSheet(); if (cur !== 'A' || tab !== 'tree') go('A'); f(); };
const mine = f => inTree(() => { AD.page = null; drawStrip(); A.setMode('focus', ME, false); f(); });
const inMe = f => () => { if (tab !== 'me') setTab('me'); f(); };
const tryBook = f => () => { makeBook('tmp', { name: '李明', g: 'm', b: 1965 }); const add = (rel, t, name, b, pos) => byId[addPerson(rel, t, { name, b }, pos)]; f(byId[ME], add); C.render(); A.reset(); }; // 临时建一本，换别的场景就删
const kids = (me, add) => { add('spouse', me, '王芳', 1967); add('son', me, '李强', 1990, 0); add('dau', me, '李婷', 1993, 1); };
const fourBro = f => () => { OS.order = 'dx'; undo = () => { OS.order = 'age'; }; tryBook((me, add) => { const dad = add('father', me, '李国富', 1938); ['李亮 1968', '李强 1971', '李伟 1975'].forEach((t, i) => add('son', dad, ...t.split(' ').map((x, j) => j ? +x : x), i + 1)); setTimeout(f); })(); };
const withKin = f => mine(() => { TS.kin = true; undo = () => { TS.kin = false; A.sync(); }; A.redraw(); A.fit(false); f(); });
let undo = null; // 场景临时改过的设置，换场景时还原
const SCENE = {
  boxSet: mine(() => openSettings()), boxCard: mine(() => openSheet('p2')), boxAdd: mine(() => openAdd('p6', 'down')), boxMap: mine(() => ACT.map()),
  bro: fourBro(() => {}), broC: fourBro(() => { go('C'); mark('broC'); }), kinOn: withKin(() => {}), kinAunt: mine(() => ACT.fam('p7')), kinMom: mine(() => ACT.fam('s6')), kinDeep: mine(() => ACT.fam('r11')), bio: mine(() => { openSheet('p2'); $('#sheet .sbody').scrollTop = 999; }), bioEdit: mine(() => ACT.bio('p2')),
  first: tryBook(() => {}), firstUp: tryBook((me, add) => add('father', me, '李国富', 1938)), upPick: tryBook(me => setTimeout(() => openAdd(me.id, 'up'))), upMom: tryBook((me, add) => add('mother', me, '赵英', 1940)), firstLeft: tryBook(me => setTimeout(() => openAdd(me.id, 'left'))),
  tabMe: mine(() => {}), wifeNo: mine(() => {}), kidsNo: tryBook(kids), mateCard: tryBook((me, add) => { kids(me, add); setTimeout(() => openSheet(P.find(p => p.name === '李强').id)); }), order: mine(() => openAdd('p6', 'down')),
  hall: inMe(() => ACT.hall()), head: mine(() => {}), meCam: inMe(closeSheet), added: mine(() => { closeSheet(); toast('已添加：张建民（叔叔）', true); }), camKey: mine(() => {}), hideDau: inTree(() => A.setMode('all', null, false, 'p7')),
  add: mine(() => {}), addDown: mine(() => openAdd(ME, 'down')), addUp: mine(() => openAdd(BOOK.root, 'up')),
  big: mine(() => {}), openC: () => { closeSheet(); go('C'); C.open(); }, fitC: () => { closeSheet(); go('C'); C.fit(true); }, fitA: inTree(() => { A.setMode('all', null, false, ME); A.fit(true); }),
  addTel: mine(() => { openAdd(ME, 'down'); const b = $('#sheet .sbody'); b.scrollTop = b.scrollHeight; }), addMate: mine(() => openAdd('p8', 'right')), addKin: mine(() => ACT.kinAdd('s6:sib')),
  near: mine(() => A.near(true)), nearC: () => { closeSheet(); go('C'); C.near(true); }, cam: mine(() => ACT.pages()),
  empty: () => ACT.newBook(), books: mine(() => ACT.books()), xu: inTree(() => useBook('xu')), todo: () => { BOOK.pending = [PEND]; drawTodo(); setTab('feed'); }, dead: inTree(() => openSheet('p1')), grave: inTree(() => openGrave('p1')), graveNew: inTree(() => ACT.graveEdit('p2')), serve: inTree(() => ACT.serve()),
  priv: inTree(() => openSheet('p9')), privacy: inMe(() => ACT.privacy()), pages: mine(() => ACT.pages()),
  tip: inMe(() => ACT.tip()), feedback: inMe(() => ACT.feedback()),
};
function go(v) {
  if (v === 'feed' || v === 'me') return setTab(v);
  if (SCENE[v]) { SCENE[v](); mark(v); return; }
  if (v === 'sheet') { if (cur !== 'A' || tab !== 'tree') go('A'); openSheet('p5'); mark('sheet'); return; }
  if (v === 'Cset' || v === 'Aset') { go(v[0]); openSettings(); mark(v); return; }
  if (v === 'focusMe' || v === 'focusP5') { closeSheet(); if (cur !== 'A' || tab !== 'tree') go('A'); A.setMode('focus', v === 'focusMe' ? ME : 'p5', true); mark(v); return; }
  closeSheet(); cur = v;
  if (tab !== 'tree') setTab('tree');
  document.querySelectorAll('.view').forEach(el => el.classList.toggle('on', el.id === 'v' + v));
  $('#phone').classList.toggle('cur-A', v === 'A'); $('#phone').classList.toggle('cur-C', v === 'C');
  mark(v); drawStrip(); // 先定下面那一条有没有，画面高度才准
  if (v === 'A' && !A.inited) { A.setMode('focus', ME, false); A.inited = true; } // 一打开就是我的直系
  if (v === 'C' && !C.inited) { C.open(); C.inited = true; }
  $('#art').style.display = v === 'C' ? 'none' : ''; drawArt();
  updateNav();
}
function mark(v) { document.querySelectorAll('[data-go]').forEach(el => el.classList.toggle('on', el.dataset.go === v)); }
document.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', () => { if (BOOK.k !== 'zhang') useBook('zhang'); delete BOOKS.tmp; if (undo) { undo(); undo = null; } go(el.dataset.go); })); // 验收页的场景都在张氏这本里看
window.addEventListener('resize', drawArt);
$('#tab3').addEventListener('click', e => {
  const i = e.target.closest('i'); if (!i) return;
  if (i.dataset.t === 'C') return go('C');
  if (cur !== 'A') go('A');
  if (i.dataset.t === 'all' && A.mode !== 'all') A.setMode('all', null, true, A.focusId);
  if (i.dataset.t === 'focus' && A.mode !== 'focus') A.setMode('focus', ME, true);
});
$('#btnSet').addEventListener('click', openSettings);
document.querySelectorAll('.tab').forEach(el => el.addEventListener('click', () => setTab(el.dataset.tab)));
// 定位、全览都在当前这张图里生效，不切标签
$('#btnMe').addEventListener('click', () => (cur === 'C' ? C : A).near(true));
$('#btnFit').addEventListener('click', () => (cur === 'C' ? C : A).fit(true));
$('#phone').style.setProperty('--paperImg', `url("${PAPER_DATA}")`);
$('#ttl').classList.add('sw'); drawTodo();
updateNav(); // 先把顶部标签行画出来，舞台高度才是最终的，第一次取景才不会算错
go('A');
