// 族谱小程序预览：手机界面 + 全部交互。review.html（验收页）和根目录 index.html（展示页）共用。
// 页面里放一个 <div id="app"></div>，本脚本把手机界面插进去。
const CHEV = '<svg class="chev" viewBox="0 0 12 12"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg>'; // 能切换族谱的地方都带这个小箭头
// 应季入口：堂号右边的小按钮。正式版放什么由后台配置（图标、文字、点了去哪、哪天挂出来哪天撤下），一次只挂一个，没到日子就空着。
// 过年前后（腊月初一到正月十五）挂灯笼；清明前后打算换成墓地，点开是墓地列表，选一个去导航。demo 里一直挂着灯笼
const SEASON = { text: '拜年怎么叫', act: 'calls', icon: '<svg viewBox="0 0 24 32"><path d="M12 0v3.4" stroke="#c0903f" stroke-width="1.4"/><path d="M12 22.6v8.6M9.9 22.6v6.6M14.1 22.6v6.6" stroke="#b83a2a" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="12" cy="12.6" rx="11" ry="8.4" fill="#bf3b2b"/><path d="M12 4.2v16.8M12 4.2c-7.4 2.6-7.4 14.2 0 16.8M12 4.2c7.4 2.6 7.4 14.2 0 16.8" fill="none" stroke="#f3c987" stroke-width=".9" opacity=".75"/><rect x="7.4" y="3" width="9.2" height="2.6" rx="1" fill="#c99a45"/><rect x="7.4" y="19.8" width="9.2" height="2.6" rx="1" fill="#c99a45"/></svg>' };
document.getElementById('app').outerHTML = `<div class="phone bg-dawn" id="phone">
  <div class="art" id="art"></div>
  <div class="nav"><span class="goback" data-act="bkBack"><svg viewBox="0 0 12 12"><path d="M7.5 2 3.5 6l4 4"/></svg></span><span class="ttl" id="ttl" data-act="books"><svg class="seal-logo" viewBox="0 0 24 24">
      <rect x="1" y="1" width="22" height="22" rx="4" fill="#a33a2c"/><text x="12" y="17.3" text-anchor="middle" font-size="15" font-weight="700" fill="#fbf5e9" id="sealT">张</text>
    </svg><span class="t">张氏族谱</span>${CHEV}</span><span class="exit" data-act="onlyOff"><svg viewBox="0 0 12 12"><path d="M7.5 2 3.5 6l4 4"/></svg>退出全屏</span><div class="capsule"><b data-act="wx" title="微信自己的菜单">···</b><i></i><b>◎</b></div></div>
  <div class="pg on" id="pgTree">
  <div class="head">
    <div class="hall"><b id="hallB">清河堂</b><span class="season open" id="season" data-act="${SEASON.act}" aria-label="${SEASON.text}">${SEASON.icon}<span><u>${SEASON.text}<em>›</em></u></span></span><p id="hallN"></p></div>
    <div class="tab3" id="tab3"></div>
    <div class="tools">
      <span class="ibtn" id="btnZoom"><svg viewBox="0 0 16 16" class="z-all"><path d="M1.5 5.5v-4h4M10.5 1.5h4v4M14.5 10.5v4h-4M5.5 14.5h-4v-4"/></svg><svg viewBox="0 0 16 16" class="z-me"><circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="1.6"/><path d="M8 0.5v2M8 13.5v2M0.5 8h2M13.5 8h2"/></svg></span>
      <span class="ibtn" id="btnCam" data-act="pages" title="老谱拍照"><svg viewBox="0 0 16 16"><path d="M1.5 5.2a1 1 0 0 1 1-1h2.3l1.1-1.7h4.2l1.1 1.7h2.3a1 1 0 0 1 1 1v7.3a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z"/><circle cx="8" cy="8.7" r="2.6"/></svg></span>
      <span class="ibtn" id="btnSet" title="显示设置"><svg viewBox="0 0 16 16"><path d="M1.5 4h13M1.5 8h13M1.5 12h13"/><circle cx="5" cy="4" r="1.7"/><circle cx="11" cy="8" r="1.7"/><circle cx="7" cy="12" r="1.7"/></svg></span>
    </div>
  </div>
  <div class="stage">
    <div class="view" id="vA"><div class="fade mist"><svg class="pz" id="svgB"><g class="gband"></g></svg></div><div class="fade cut"><svg class="pz" id="svgA"><g id="gA" class="instant"></g></svg></div></div>
    <div class="view" id="vC"><div class="fade"><svg class="pz" id="svgC"><g id="gC"></g></svg><svg class="pz" id="svgG"><g id="gG" class="gens off"></g></svg></div></div>
    <span class="ibtn" id="btnTurn" title="横过来看"><svg viewBox="0 0 24 24"><g stroke-width="2.25"><rect x="1.8" y="3.5" width="11.2" height="16.9" rx="1.4"/><path d="M6 15.6h2.8" stroke-width="2"/><path d="M15.7 10.8h5.2a1.2 1.2 0 0 1 1.2 1.2v7.2a1.2 1.2 0 0 1-1.2 1.2h-5.2" stroke-linecap="butt" opacity=".5"/></g></svg></span>
    <span class="ibtn" id="btnOut" data-act="export" title="导出和打印"><svg viewBox="0 0 16 16"><path d="M4.2 5.5v-4h7.6v4M4.2 11.5H2.5a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-1.7"/><path d="M4.2 9.3h7.6v5.2H4.2z"/></svg></span>
  </div>
  <div class="strip" id="strip"></div>
  </div>
  <div class="pg" id="pgFeed"><div class="scroll" id="feed"></div></div>
  <div class="pg" id="pgMe"><div class="scroll" id="mine"></div></div>
  <div class="pg" id="pgBook"></div>
  <div class="pg" id="pgCall"></div>
  <div class="pg" id="pgNote"></div>
  <div class="pg" id="pgXing"></div>
  <div class="pg" id="pgHall"></div>
  <div class="pg" id="pgAcct"></div>
  <div class="pg" id="pgNew"><div class="scroll newbook" id="newbook"></div></div>
  <div class="tabs">
    <div class="tab on" data-tab="tree"><svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M12 7.5v4M6 15.5v-4h12v4"/></svg>族谱</div>
    <div class="tab" data-tab="feed"><svg viewBox="0 0 24 24"><path d="M5 4h14v16H5z"/><path d="M8.5 9h7M8.5 13h7M8.5 17h4"/></svg>动态<i class="badge" id="todo"></i></div>
    <div class="tab" data-tab="me"><svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.5"/><path d="M4.5 20c1.2-4 4-6 7.5-6s6.3 2 7.5 6"/></svg>我的</div>
  </div>
  <div class="mask" id="mask"></div>
  <div class="addtip" id="addTip"></div>
  <div class="sheet" id="sheet"></div>
  <div class="mask" id="mask2" data-act="dpOff"></div>
  <div class="sheet" id="dp"></div>
  <div class="toast" id="toast"></div>
  <div class="guide" id="guide"></div>
  <div class="splash" id="splash"></div>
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
  {id:'s10', name:'许静', g:'f', b:1987, gen:4, call:'妻子', claimed:true, phone:'15065312290', place:['山东省', '青岛市', '', '', '']},
  {id:'p11', name:'张志红', g:'f', b:1989, gen:4, father:'p6', mother:'s6', call:'妹妹'},
  {id:'p12', name:'张志明', g:'m', b:1990, gen:4, father:'p8', mother:'s8', call:'堂弟'},
  {id:'p13', name:'张宏宇', g:'m', b:2005, gen:5, father:'p9', mother:'s9', call:'堂侄'},
  {id:'p14', name:'张宏博', g:'m', b:2013, gen:5, father:'p10', mother:'s10', call:'儿子'},
  {id:'p15', name:'张宏欣', g:'f', b:2016, gen:5, father:'p10', mother:'s10', call:'女儿'},
];
// 出生月日（虚构）；priv：本人没公开出生日期、没开放拨号
// bl / dl：这个日子是按农历记的（'r' = 闰月）。老一辈都按农历
const OLDER = p => { if (p.b < 1965) p.bl = true; if (p.dd) p.dl = true; };
P.forEach((p, i) => { p.bd = [1 + i * 5 % 12, 1 + i * 11 % 28]; if (p.d > 1) p.dd = { p1: [11, 15], p3: [11, 20] }[p.id] || [1 + i * 7 % 12, 1 + i * 17 % 28]; OLDER(p); }); // dd 忌日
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
let BOOK = { k: 'zhang', sur: '张', hall: '清河堂', zb: [...'德永建志宏家传忠孝远'], off: 0, root: 'p1', me: ME, by: ME, gone: {}, P, byId, rel: REL, place: ['山东省', '潍坊市', '临朐县', '五井镇', '张家庄'] }; // place：籍贯，一级一格（area.js）。by：建谱的人，只有他能删人、能退回认错的认领。gone：删掉的人，动态里还要写得出名字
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
  {...byId.p10, gen:4, father:'', mother:'', spouse:'', place:BOOK.place},
  {id:'x9', name:'许磊', g:'m', b:1991, gen:4, father:'x4', mother:'y4', spouse:'y9', call:'小舅子', claimed:true, phone:'15853291107'},
  {id:'y9', name:'方婷', g:'f', b:1992, gen:4, call:'小舅子的妻子'},
  {id:'x10', name:'许晨曦', g:'m', b:2019, gen:5, father:'x9', mother:'y9', call:'妻子的侄子'},
];
XU.forEach((p, i) => { p.bd = p.bd || [1 + i * 7 % 12, 1 + i * 13 % 28]; if (p.d > 1) p.dd = i === 2 ? [11, 19] : [1 + i * 5 % 12, 1 + i * 11 % 28]; OLDER(p); });
const BOOKS = { zhang: BOOK, xu: { k: 'xu', sur: '许', hall: '高阳堂', zb: [...'文世国泰民安'], off: 0, root: 'x1', me: 'p10', by: 's10', P: XU, byId: Object.fromEntries(XU.map(p => [p.id, p])), pages: [], rel: [], place: '山东青岛' } };
BOOK.ci = { open: { p1: { by: 'p6', day: '2026 年清明' }, s1: { by: 'p6', day: '2026 年清明' }, p2: { by: 'p6', day: '2026 年清明' }, s2: { by: 's6', day: '2026 年清明' }, p3: { by: 'p8', day: '12 月 8 日' } } }; // 哪几位先人的祠堂开启了，谁开的。树一画就要用；香火、义捐的记录在 citang.js
// 生平简介（虚构），不限字数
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
const own = p => !!p.me && (!BOOK.gift || !!BOOK.ro); // 真的是我自己。帮别人建的时候，中间那位是他，不是我
const ta = p => own(p) ? '我' : (p.g === 'm' ? '他' : '她');
const callOf = p => p.me && !own(p) ? '本人' : p.say || nthCall(p); // say：在拜年称呼表里自己改过的叫法，只有自己看得到
const clan = (b = BOOK) => b.sur ? b.sur + '氏' : '我家'; // 先加了妈妈或爱人，还不知道这本姓什么时，叫「我家族谱」
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// ＋ 上 = 父母，下 = 子女，左右一样 = 兄弟姐妹、配偶。原则上四边都有，这几种收起来：
// 上面已经有人（两代中间留一个就够，就是上面那位下边的 ＋）；夫妻中间、配偶的上边（夫妻算一个整体，左右在两人外侧，下边在正中间）；没成年的孩子，下边也没有。
// 女儿下边也能加，她的孩子算亲戚，不计入族谱人数，画不画由设置里的「女儿的子女」管。画出来的亲戚也一样四边能加
// 左右两个人挨得近时，中间也只留一个，见家族树里的 sides()
const isKid = p => !!p.b && !p.d && new Date().getFullYear() - p.b < 18; // 没成年的，不提配偶和子女
const maker = () => !!BOOK.gift || BOOK.by === ME; // 我是不是建谱的人
const canInvite = p => !p.d && !p.claimed && !p.blank && !p.rel && !isKid(p); // 能邀请他认领的：在世、成年、还没认领。没成年的不邀请，也不算进「未认领」
const isHost = p => isBlood(p) || !!p.rel && !REL.some(x => x.spouse === p.id), hostOf = p => isHost(p) ? p : partnerOf(p); // ＋ 画在谁身上：本家的人、亲戚里不是嫁娶进来的那位
const canAdd = (p, dir) => BOOK.ro ? false : dir === 'up' ? !byId[p.father || p.rp] : dir === 'down' ? !isKid(p) : true;
const noMate = p => !partnerOf(p) && !isKid(p), mateName = p => !p.g ? '配偶' : p.g === 'm' ? '妻子' : '丈夫'; // 还能加配偶的
// 点了这个 ＋ 能加谁。q：＋ 夹在两个人中间时，右边那位
const addWhat = (p, dir, q) => dir === 'up' ? '父母' : dir === 'down' ? '子女' : '兄弟姐妹' + (dir === 'sib' ? '' : q && noMate(q) ? '或配偶' : noMate(p) ? '或' + mateName(p) : '');
// 同一世的兄弟姐妹从左到右怎么排，三个标签和打印的书共用。age：老大在最左；dx：兄东弟西，老大居中，老二在西（左），老三在东（右），老四再往西……
// 显示设置只有一套，直系、全族、吊线图共用。sub 名字下面写什么：auto 每张图按合适的来（直系称呼、全族生卒年、吊线图不写）/ call 称呼 / yr 生卒年；wai 女儿的子女（算亲戚，三张图都画）；kin 姑姑一家、妈妈的娘家（只画在直系里）；band 左边的「几世 · 字辈」；trad 吊线图用繁体
const TS = { photo: true, sub: 'auto', order: 'age', spouse: true, female: true, wai: true, kin: false, band: true, seal: true, trad: true, bg: 'dawn', ci: '5' }; // ci：祠堂从我往上显示几代，'0' 是全部
// 背景：名字和 app.css 里的 .bg-xxx、图片 bg-xxx.jpg 对应；su 没有图
const BGS = [['dawn', '晨光'], ['qing', '青山'], ['yun', '云海'], ['xia', '晚霞'], ['su', '素纸']];
const drawBg = () => BGS.forEach(([k]) => $('#phone').classList.toggle('bg-' + k, k === TS.bg));
const arrange = ks => TS.order === 'dx' ? ks.reduce((a, k, i) => { i % 2 ? a.unshift(k) : a.push(k); return a; }, []) : ks;
const rkOf = p => (p.rk || []).map(i => byId[i]); // 亲戚：名下的孩子
const relKids = p => rkOf(p).filter(k => k.rel);
const fullKids = p => P.filter(x => x.father === p.id); // 先后就是长幼
// 定位要看的三代：父母、我、子女，再加上兄弟姐妹（都是本家人，配偶跟着各自的人走）
const near3 = () => { const me = bloodOf(byId[ME]), dad = byId[me.father], core = [dad, me, ...fullKids(me)].filter(Boolean);
  return { core, all: [...core, ...(dad ? fullKids(dad).filter(p => p !== me) : [])] }; };
// 排行按长幼算
const fitHall = () => { const h = $('.hall'), n = $('#hallN'), t = $('.tools'), c = h.classList; c.remove('tight', 'tight2', 'tight3'); for (const k of ['tight', 'tight2', 'tight3']) if (n.offsetWidth && n.getBoundingClientRect().right > t.getBoundingClientRect().left - 4) c.add(k); }; // 屏幕窄、人又多：先写短成「认领 5」，还放不下就只写几世几人，再不行就不写
// 祠堂要有家里人开启：本族过世的人，一开始小祠堂都是灰的，谁点了开启才变彩色，全家看到的都一样（外家的人供在他们自己家）。
// ciOk 能开启，ciIn 开启了，ciNear 在「从我往上显示几代」里（只管祠堂页列到哪一代，我算第一代）。人物右上角画一座小祠堂，点它开启或者进去（citang.js）
const ciOk = p => !!p && !!p.d && !p.rel && !p.blank && !BOOK.gift && !BOOK.ro, ciIn = p => ciOk(p) && !!(BOOK.ci && BOOK.ci.open && BOOK.ci.open[p.id]), ciNear = p => TS.ci === '0' || byId[ME].gen - p.gen < +TS.ci;
// 小标记都是提前画好的图片（mark-*.png，由 marks-gen.js 生成），不在卡片上一笔一笔画：人一多，每次重画都要画几百笔，拖动会卡
// 小祠堂：开启的是彩色（hall），还没开启的褪成灰的（hall0）。过世的人只有这两种，认领标记跟他们无关
const DIR = document.currentScript.src.replace(/[^/]*$/, ''), stamp = (k, at) => `<image href="${DIR}mark-${k}.png" ${at}/>`; // DIR：图片和这个脚本放在一起，两个页面都找得到
const ciBadge = (p, x, y) => p.d && !p.blank && !BOOK.gift && !BOOK.ro ? `<g class="node ci" data-id="@${p.id}" transform="translate(${x},${y})"><rect x="-14" y="-14" width="32" height="32" fill="transparent"/>${stamp(ciIn(p) ? 'hall' : 'hall0', 'x="-5.3" y="-2.9" width="18.9" height="16"')}</g>` : '';
const claimed = p => p.claimed && !p.d; // 认领只跟在世的人有关：过世的不用认领；认领过、后来过世的，也不再打勾、不再等本人确认
// 认领标记：认领过的打绿勾，能认领还没认领的是问号。没成年的、过世的、亲戚都不用认领，什么都不打。树上、详情、动态、「我的」用的是同一个
const tickOf = p => BOOK.gift || /^(intro|gift)$/.test(BOOK.ro || '') ? '' : claimed(p) ? 'yes' : canInvite(p) ? 'no' : ''; // 示例和帮别人建的，还说不上谁认没认领，都不打
const tick = k => `<i class="tick ${k}"></i>`; // 详情、动态、「我的」里的，用同一张图（app.css 的 .tick）
const heads = ps => ps.filter(p => !p.blank).length; // 人数不算「待补」的空位
const sibsOf = p => p.father ? fullKids(byId[p.father]) : p.rp ? rkOf(byId[p.rp]) : [];
// 真实排行：p.nth 是选过的第几个（1 起，男女一起排），没选过的不存。中间可以空着，还没录进来的兄弟姐妹先留着位置
// nthsOf：这几个人现在各排第几。没选过的接着前一位往下数；选过的就在那个数上，被前面的人占到了才往后让
const nthsOf = ks => { let n = 0; return ks.map(k => n = Math.max(n + 1, k.nth || 0)); };
const nthNo = p => { const ks = sibsOf(p); return nthsOf(ks)[ks.indexOf(p)] || p.nth || 0; };
const nthGap = p => nthNo(p) !== sibsOf(p).indexOf(p) + 1; // 他前面还有没录进来的：分不清他是第几个儿子，「三哥」「三子」都先不写
const NTH = ['大', ...'二三四五六七八九十', ...[...'一二三四五'].map(c => '十' + c)], posName = n => '老' + (NTH[n - 1] || GEN[n - 1]);
const rankOf = p => { if (!p.father || !p.g) return p.nth ? posName(p.nth) : p.rank || ''; if (nthGap(p)) return posName(nthNo(p));
  const i = fullKids(byId[p.father]).filter(x => x.g === p.g).indexOf(p); return ('长次三四五六七八九'[i] || GEN[i]) + (p.g === 'm' ? '子' : '女'); };
const KIN_SP = { 爸爸: '妈妈', 爷爷: '奶奶', 太爷爷: '太奶奶', 高祖父: '高祖母', 天祖父: '天祖母', 大伯: '大伯母', 伯伯: '伯母', 叔叔: '婶婶', 姑姑: '姑父', 哥哥: '嫂子', 弟弟: '弟媳', 姐姐: '姐夫', 妹妹: '妹夫', 堂哥: '堂嫂', 堂弟: '堂弟媳', 堂姐: '堂姐夫', 堂妹: '堂妹夫', 堂伯: '堂伯母', 堂叔: '堂婶', 堂姑: '堂姑父', 侄子: '侄媳', 侄女: '侄女婿', 堂侄: '堂侄媳', 堂侄女: '堂侄女婿', 儿子: '儿媳', 女儿: '女婿', 孙子: '孙媳', 孙女: '孙女婿', 岳父: '岳母', 公公: '婆婆', 伯爷爷: '伯奶奶', 叔爷爷: '叔奶奶', 姑奶奶: '姑爷爷' };
// 有好几个哥哥时，按长幼叫大哥、二哥（前面还有人没录进来的先不分，都叫哥哥，录全了自己变）；只有一个还叫哥哥。姐姐弟弟妹妹、伯伯叔叔姑姑、舅舅姨妈都一样，他们的爱人跟着叫大嫂、二嫂。排行跟树上的左右是一回事，挪了位置跟着变
const SHORT = { 哥哥: '哥', 姐姐: '姐', 弟弟: '弟', 妹妹: '妹', 嫂子: '嫂', 伯伯: '伯', 叔叔: '叔', 婶婶: '婶', 姑姑: '姑', 舅舅: '舅', 姨妈: '姨' };
const longCall = c => NTH.includes(c.slice(0, -1)) && Object.keys(SHORT).find(k => SHORT[k] === c.slice(-1)) || c; // 大伯 → 伯伯
function nthOf(p) { // 第几个：大、二、三……不用分的是空
  const q = hostOf(p), c = q && q.call && longCall(q.call); if (!SHORT[c] || p !== q && ![KIN_SP[q.call], KIN_SP[c]].includes(p.call)) return '';
  const ks = sibsOf(q); return ks.filter(k => k.call && longCall(k.call) === c).length > 1 && !nthGap(q) ? NTH[ks.filter(k => k.g === q.g).indexOf(q)] || '' : '';
}
const withNth = (n, c) => n && c ? n + (SHORT[c] || c.replace(/^[伯叔](?=爷爷|奶奶|外公|外婆)/, '')) : c;
const plainCall = p => p === hostOf(p) ? longCall(p.call) : KIN_SP[longCall(hostOf(p).call)]; // 不带排行的叫法
const nthCall = p => { const n = nthOf(p); return n ? withNth(n, plainCall(p)) : p.call; };

// ---------- 宣纸配色 ----------
const T = {
  line: 'var(--line)', band: 'var(--band)', bandInk: 'var(--bandInk)', zibei: '#a33a2c', rule: 'var(--rule)', // 跟着背景变的几个颜色写在 app.css「背景」那一段
  cardFill: 'rgba(255,251,242,.94)', cardStroke: 'var(--cardBd)', deadFill: 'var(--dead)', name: '#2b2520', nameDead: '#5f564b', sub: '#74685a', accent: '#a33a2c',
  male: '#55707d', female: '#9c6670', dead: '#887d6f', avInk: '#fff',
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
// 素纸：干净的宣纸面，只有很淡的细颗粒和柔和的深浅。不画纤维、斑点：细线像毛发，点子密了难受
const SU_DATA = svgURI(`<svg xmlns='http://www.w3.org/2000/svg' width='480' height='480'>
  <filter id='g' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='1' seed='11' stitchTiles='stitch'/>
    <feColorMatrix values='0 0 0 0 .47  0 0 0 0 .37  0 0 0 0 .23  0 0 0 ${SOFT ? '.2 -.07' : '.3 -.11'}'/></filter>
  <filter id='c' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.008' numOctaves='2' seed='21' stitchTiles='stitch'/>
    <feColorMatrix values='0 0 0 0 .62  0 0 0 0 .49  0 0 0 0 .30  0 0 0 .34 -.13'/></filter>
  <rect width='480' height='480' fill='#f5eddd'/><rect width='480' height='480' filter='url(#c)'/><rect width='480' height='480' filter='url(#g)'/></svg>`);
// ---------- 进入页：每次打开先看 3.5 秒，盖在最上面；背后同时把要进的那一页准备好 ----------
const SPLASH = 3500; let splashT = 0;
// 口号词库：大字、小字。每次打开换下一条，轮完一圈才重复；第一次打开的人看到的是第一条
const SLOS = [['再远的亲戚，也在一本谱里', '多年没走动，也还是一家人'], ['一家人，一本谱', '全家一起修的电子族谱'], ['我从哪里来，翻开就知道', '一家几代人，一张图看清'],
  ['把家里人，都写进一本谱', '手机上修族谱，全家一起填'], ['修一本谱，留给孩子', '全家一起填，还能印成书'],
  // 从纸上到手机上，接着往下传
  ['老谱在纸上，新谱在手上', '传了几代的族谱，搬进手机里'], ['时代在变，根不变', '手机里的族谱，子孙随时能翻'], ['老传统，有了新写法', '从前用毛笔修谱，现在用手机'],
  ['爷爷用笔写，孙子用手机看', '一本谱，接着往下传'], ['孩子打开手机，就认得祖辈', '太爷爷是谁、从哪来，都写着'], ['纸会旧，族谱不会旧', '存进手机，一代一代传下去']];
const nextSlo = () => { let i = 0; try { i = (+localStorage.slo || 0) % SLOS.length; localStorage.slo = i + 1; } catch (e) {} return SLOS[i]; };
// 加入的家庭和人数：全国、用户所在的市（按网络位置估，不弹授权框；估不出市就用省，都估不出只显示全国）。demo 里是示例数，上线后取真实数字
let JOIN = { all: [12860, 96420], city: '潍坊市', here: [326, 2415] };
const num = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
// 滚动的数字：标签里的字是真的（读屏、复制都对），看得见的是盖在上面的 0～9 长条（app.css 的 .roll）。k 是 all0 / all1 / here0 / here1
const roll = (o, k) => `<var class="roll" data-n="${k}">${digits(rollN(o, k))}</var>`, rollN = (o, k) => num(o[k.slice(0, -1)][k.slice(-1)]), digits = t => t.replace(/\d/g, '<s style="--r:1$&">$&</s>');
// 打开时先转一圈再停到现在的数；停着看的时候，有人加入就往上跳。demo 隔两秒模拟一次，正式版只在服务器的真实数字变了才跳
const ROLL = 2000; let rollT, rollC = 0;
function rollIn(root, o = JOIN, spin = true) {
  clearInterval(rollT);
  const to = (e, row, sec) => { e.style.setProperty('--t', sec + 's'); e.style.setProperty('--r', row); };
  if (spin) { const a = [...root.querySelectorAll('.roll')].map(v => [...v.children]); a.flat().forEach(e => to(e, 0, 0)); root.offsetWidth; a.forEach(v => v.forEach((e, i) => to(e, 10 + +e.textContent, 1 + i * .12))); }
  rollT = setInterval(() => {
    if (!root.classList.contains('on') || !root.querySelector('.roll')) return clearInterval(rollT);
    if (o.still) return; const c = rollC++ % 3; o.all[1] += c + 1; if (c === 1) o.all[0]++; if (c === 2 && o.here[0]) { o.here[1]++; }
    root.querySelectorAll('.roll').forEach(v => { const t = rollN(o, v.dataset.n), d = t.replace(/\D/g, ''), es = [...v.children]; if (d.length !== es.length) return v.innerHTML = digits(t); // 多了一位，直接换
      es.forEach((e, i) => { const a = +e.textContent, b = +d[i]; if (a === b) return; to(e, 10 + a, 0); e.offsetWidth; to(e, (b > a ? 10 : 20) + b, .6); e.textContent = b; }); }); }, ROLL);
}
const joined = o => { const { city, here } = o; return `<div class="joined"><div><i>全国</i><b>${roll(o, 'all0')}<em>个家庭</em></b><span>${roll(o, 'all1')} 人加入</span></div>${!city ? '' : `<div><i><svg viewBox="0 0 16 16"><path d="M8 14.4C5 10.9 3.4 8.6 3.4 6.3a4.6 4.6 0 0 1 9.2 0C12.6 8.6 11 10.9 8 14.4Z"/><circle cx="8" cy="6.3" r="1.6"/></svg>${city}</i>${here[0] ? `<b>${roll(o, 'here0')}<em>个家庭</em></b><span>${roll(o, 'here1')} 人加入</span>` : '<b class="no">还没有家庭加入</b><span>你来做第一个</span>'}</div>`}</div>`; };
function splash(t, join = JOIN) { // t：只看词库里的这一条，停住不收
  if (wantLand) setLand(false); if (isLand()) return splashOff(true); // 进入页只有竖屏：小程序打开时一定是竖着的；只有在浏览器里横着手机打开展示页会碰上，直接进去
  const e = $('#splash'), [big, small] = t || nextSlo(); clearTimeout(splashT); e.className = 'splash on'; seasonNew();
  e.innerHTML = `<div class="capsule"><b data-act="wx">···</b><i></i><b>◎</b></div><div class="hello"><div class="mk${KIDS_ON ? ' wk' : ''}">${logo()}${KIDS_ON ? KIDS : ''}</div><p>${big}</p><span>${small}</span></div>${joined(join)}`; rollIn(e, join);
  const leave = () => { clearTimeout(splashT); e.onclick = null; e.classList.add('off'); splashT = setTimeout(() => splashOff(true), 400); };
  e.onclick = t ? null : ev => { if (!ev.target.closest('.capsule')) leave(); }; // 天天打开的人不用每次等：点一下马上进去
  if (!t) splashT = setTimeout(leave, SPLASH);
}
function splashOff(self) { clearTimeout(splashT); $('#splash').className = 'splash'; $('#splash').innerHTML = ''; guideOff(); if (self === true) guideNew(); seasonRun(); } // self：自己走完的，第一次用就放引导；灯笼上的字等引导收起再数

// ---------- 两根手指缩放的引导：第一次看到族谱时放一次。两根手指往两边拉、往中间收，后面的树真的跟着变，指尖按着的地方一直在指尖底下 ----------
// 点一下就收起；直接用两根手指照着做，引导收起，树马上跟手。只有三五个人的谱一屏就看全了，先不教，等人多了再说
let guideT = 0, guideDone = false, guideBack = null;
const guideSeen = () => { if (!guideDone) try { guideDone = !!localStorage.pinch; } catch (e) {} return guideDone; };
function guideNew() { if (guideT || guideSeen() || tab !== 'tree' || P.length + REL.length < 6 || $('#splash').classList.contains('on')) return;
  guideT = setTimeout(() => { guideT = 0; if (tab === 'tree' && !$('#sheet').classList.contains('on')) guideOn(); else seasonRun(); }, 500); }
// 一根手指：指尖在 (0,0)，往下渐渐隐去；两根绕着看不见的掌心张开、合拢
const FINGER = `<circle r="26" class="ring"/><path d="M-19 150C-19 112 -17 92 -17 60V2A17 17 0 0 1 17 2V60C17 92 19 112 19 150" fill="url(#fgS)" stroke="url(#fgL)" stroke-width="1.8"/><path d="M-10 -2A10 10 0 0 1 10 -2V7Q10 12 5 12H-5Q-10 12 -10 7Z" fill="#fff3ea" stroke="#dfb294" stroke-width="1.1"/><path d="M-9 46Q0 49.5 9 46M-7.5 51Q0 54 7.5 51" fill="none" stroke="#d3a383" stroke-width="1.3" stroke-linecap="round"/>`;
function guideOn() {
  guideOff(); const e = $('#guide'), pz = (cur === 'C' ? C : A).pz, base = { ...pz.st }, ARM = 150, A0 = 15, A1 = 33, wide = a => Math.sin(a * Math.PI / 180), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  e.innerHTML = `<div class="gfg"><svg viewBox="-130 -50 260 220"><defs><linearGradient id="fgS" gradientUnits="userSpaceOnUse" x1="0" y1="84" x2="0" y2="146"><stop stop-color="#f6d8bd"/><stop offset="1" stop-color="#f6d8bd" stop-opacity="0"/></linearGradient><linearGradient id="fgL" gradientUnits="userSpaceOnUse" x1="0" y1="76" x2="0" y2="132"><stop stop-color="#b98766"/><stop offset="1" stop-color="#b98766" stop-opacity="0"/></linearGradient></defs><g>${FINGER}</g><g>${FINGER}</g></svg></div>
    <div class="gcard"><h3>用两根手指</h3><div class="gtx"><p>往两边拉<b>放大</b></p><p>往中间收<b>缩小</b></p></div><div class="sh-btns"><div class="btn pri">知道了</div></div></div>`;
  e.classList.add('on'); const fs = e.querySelectorAll('svg>g'), ps = e.querySelectorAll('.gtx p'), v = $('#v' + cur), b = boxIn(e.querySelector('svg'), v), k = (b.right - b.left) / 260, x = (b.left + b.right) / 2, mid = 50 * k + b.top; // 指尖中点落在树的哪里
  const max = Math.min(wide(A1) / wide(A0), 2 / base.s), say = n => ps.forEach((p, i) => p.classList.toggle('on', i === n || n === 2)); // 正在做哪个，哪个标红
  const at = o => { const n = 1 + (max - 1) * o, a = Math.asin(wide(A0) * (1 + (wide(A1) / wide(A0) - 1) * o)) * 180 / Math.PI; // o：0 合拢，1 张开
    [-a, a].forEach((d, i) => fs[i].setAttribute('transform', `rotate(${d} 0 ${ARM}) `)); pz.zoomAt(base, n, x, mid); };
  guideBack = () => pz.zoomAt(base, 1, x, mid, true);
  const T = [700, 1300, 700, 1300], all = T.reduce((s, t) => s + t), ease = q => (1 - Math.cos(q * Math.PI)) / 2, t0 = performance.now(); at(0); // 停、拉开、停、收拢，一直循环到他点
  if (still) { say(2); at(.5); guideT = 1; return; }
  const step = t => { let r = Math.max(0, t - t0) % all, i = 0; while (r >= T[i]) r -= T[i++]; const q = r / T[i];
    at([0, ease(q), 1, 1 - ease(q)][i]); say(i === 1 || i === 2 && q < .6 || !i && q > .6 ? 0 : 1); guideT = requestAnimationFrame(step); };
  say(0); guideT = requestAnimationFrame(step);
}
function guideOff(keep) { clearTimeout(guideT); cancelAnimationFrame(guideT); guideT = 0; const e = $('#guide'); if (!e.classList.contains('on')) return; // keep：他自己已经在缩放了，树留在他手上
  e.classList.remove('on'); e.innerHTML = ''; if (!keep && guideBack) guideBack(); guideBack = null; }
{ const e = $('#guide'), on = new Map(), seen = () => { guideDone = true; try { localStorage.pinch = 1; } catch (x) {} };
  e.addEventListener('pointerdown', o => { on.set(o.pointerId, o); if (on.size < 2) return; // 第二根手指也按下了：引导收起，两根手指都交给树
    const v = $('#v' + cur); seen(); guideOff(true); on.forEach(q => v.dispatchEvent(new PointerEvent('pointerdown', { pointerId: q.pointerId, clientX: q.clientX, clientY: q.clientY, bubbles: true, pointerType: q.pointerType }))); on.clear(); seasonRun(); });
  e.addEventListener('pointermove', o => { if (on.has(o.pointerId)) on.set(o.pointerId, o); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => e.addEventListener(t, o => on.delete(o.pointerId)));
  e.addEventListener('click', () => { seen(); guideOff(); seasonRun(); }); } // 等到 click 才收，免得这一下又点到底下的东西

// ---------- 应季入口：每次打开小程序，第一次看到族谱时带着字，停 3 秒，文字收进灯笼里，之后就只有灯笼；灯笼一直每 3 秒晃一下（在 app.css 里） ----------
const SEASON_STAY = 3000; let seasonT = 0, seasonDone = false;
function seasonNew() { clearTimeout(seasonT); seasonDone = false; $('#season').classList.add('open'); }
function seasonRun() { // 真看得见了才开始数：进入页还在、在别的页、这本不挂的，都先不算
  const e = $('#season'); if (seasonDone || !e.offsetWidth || $('#splash').classList.contains('on') || guideT) return;
  seasonDone = true; if (e.getBoundingClientRect().left + 36 + $('#season u').scrollWidth > $('.tools').getBoundingClientRect().left - 4) return e.classList.remove('open'); // 堂号太长，字放不下，就直接只挂灯笼
  seasonT = setTimeout(() => e.classList.remove('open'), SEASON_STAY);
}

// ---------- 头像：demo 用画的头像代替照片；没头像（photo:false）时显示名字最后一个字 ----------
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
// 默认头像：按年龄、性别分八类，发型、衣服颜色按人固定
const hasPhoto = p => p.photo !== false;
// 圆脸、短脖子、两点小眼睛、一点小鼻头、笑着的嘴。脸上不打阴影、不画眉毛、眼睛不点白光：一写实就瘆人
const HEAD = 'M10.2,18.4 C10.2,11.8 14,8.4 20,8.4 C26,8.4 29.8,11.8 29.8,18.4 C29.8,24.8 25.8,28.6 20,28.6 C14.2,28.6 10.2,24.8 10.2,18.4Z';
const CAP = { // 盖在额头上的头发
  side: 'M9.7,18.2 C8.4,10.2 12.6,5.2 20.4,5.2 C27.8,5.2 31.6,10.2 30.3,18.2 C29.9,16 29.2,14.4 27.8,13.2 C23.4,13.8 18,12.8 15,10.6 C13.8,13.2 10.8,14.6 9.7,18.2Z',
  crop: 'M9.7,17.8 C8.4,10.2 13,5.4 20,5.4 C27,5.4 31.6,10.2 30.3,17.8 C29.9,15.8 29.3,14.4 28.4,13.4 C23,12 17,12 11.6,13.4 C10.7,14.4 10.1,15.8 9.7,17.8Z',
  thin: 'M9.8,17.6 C8.8,10.4 13,6.2 20,6.2 C27,6.2 31.2,10.4 30.2,17.6 C29.8,14.8 28.8,12.6 27,11.2 C22.6,9.6 17.4,9.6 13,11.2 C11.2,12.6 10.2,14.8 9.8,17.6Z',
  part: 'M9.8,20 C8.6,11.4 12.8,6 20,6 C27.2,6 31.4,11.4 30.2,20 C29.2,15.8 25.4,13.4 20.6,9.8 C17.4,13.4 11.4,15 9.8,20Z',
  sweep: 'M9.8,20 C8.6,11.4 12.8,6 20,6 C27.2,6 31.4,11.4 30.2,20 C29.6,16.4 27.4,13.4 24.4,11 C20.6,14.2 13.2,14.4 9.8,20Z',
  bang: 'M9.8,18.8 C8.8,10.8 13,6 20,6 C27,6 31.2,10.8 30.2,18.8 C29.8,17 29.2,15.8 28.4,15 C23,16.2 17,16.2 11.6,15 C10.8,15.8 10.2,17 9.8,18.8Z' };
const drawAv = (() => {
const pt = (d, c, x = '') => `<path d="${d}" fill="${c}"${x}/>`, ln = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, ball = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
return p => { const h = hash(p.id + 'av'), v = h >>> 5, born = p.b || 1970, age = (p.d > 1 ? p.d : 2026) - born, f = p.g === 'f', past = born < 1935, old = age >= 60 || past, kid = age < 15 && !past, mid = age >= 38 && !old;
  const skin = ['#f6d8bd', '#f3d0b2', '#f8dfc8'][h % 3], hair = old ? ['#d3cdc3', '#c4bdb2'][v % 2] : ['#4a3f3a', '#54463e'][v % 2], bg = f ? '#f0ddd2' : '#dbe3dc', pale = '#fbf4e8';
  const wear = kid ? (f ? ['#dd9c86', '#dcb871'] : ['#8fb0a0', '#86a9bb'])[v % 2] : past ? (f ? '#8f7a83' : '#6f7f8a') : f ? ['#c07d74', '#93a68d', '#c79f69', '#a188a0', '#7a9fa3'][v % 5] : ['#6c8799', '#8aa088', '#ab8a6c', '#7f8a94', '#94a3a4'][v % 5];
  let back = '', cap; // 脑后的头发、额头上的头发
  if (!f) cap = kid ? CAP[v % 2 ? 'bang' : 'side'] : old ? CAP.thin : CAP[v % 2 ? 'crop' : 'side'];
  else if (kid) { cap = CAP.bang; back = v % 2 ? ball(10.6, 8, 4, hair) + ball(29.4, 8, 4, hair) : pt('M10.8,19 C6.4,19.6 4.6,25 6.6,30.4 C10,29.6 12,25.4 12.4,21Z', hair) + pt('M29.2,19 C33.6,19.6 35.4,25 33.4,30.4 C30,29.6 28,25.4 27.6,21Z', hair); }
  else if (past) { cap = CAP.part; back = ball(20, 5.4, 4, hair); }
  else if (old) { cap = CAP.sweep; back = [[10.4, 12.6, 4.4], [9, 18.4, 4], [10.4, 23.6, 3.4], [29.6, 12.6, 4.4], [31, 18.4, 4], [29.6, 23.6, 3.4], [14.6, 8, 4.4], [25.4, 8, 4.4], [20, 6.6, 4.4]].map(a => ball(...a, hair)).join(''); }
  else if (mid) { cap = CAP.sweep; back = v % 2 ? pt('M9.4,25.4 C6.6,12.6 11.4,5 20,5 C28.6,5 33.4,12.6 30.6,25.4 C29.6,27.4 27.4,27.2 26.6,26 H13.4 C12.6,27.2 10.4,27.4 9.4,25.4Z', hair) : ball(20, 4.8, 4.2, hair); }
  else { cap = CAP[['part', 'bang', 'sweep'][v % 3]]; back = v % 3 === 2 ? pt('M27.4,10 C34.6,11.4 36.2,21 32.2,29 C29.4,27.6 28,22 28.6,17Z', hair) : pt(v % 3 ? 'M9.2,27.4 C6,12.4 11,5 20,5 C29,5 34,12.4 30.8,27.4 C29.6,29.2 27.2,28.8 26.4,27.4 H13.6 C12.8,28.8 10.4,29.2 9.2,27.4Z' : 'M8.2,34.6 C6.6,27 6.8,18.4 8.8,13 C10.8,7.6 14.6,5 20,5 C25.4,5 29.2,7.6 31.2,13 C33.2,18.4 33.4,27 31.8,34.6 C28,36.4 12,36.4 8.2,34.6Z', hair); }
  const body = pt(kid ? 'M8.6,42 C8.8,35 12.6,31.6 20,31.6 C27.4,31.6 31.2,35 31.4,42Z' : f ? 'M6.4,42 C6.6,34.4 11.4,31 20,31 C28.6,31 33.4,34.4 33.6,42Z' : 'M4,42 C4.2,34.2 9.8,30.8 20,30.8 C30.2,30.8 35.8,34.2 36,42Z', wear);
  const neck = pt('M16.6,26 H23.4 V31.4 C22.6,33.8 17.4,33.8 16.6,31.4Z', skin), collar = kid || (f && v % 2) ? ln('M15.6,31.4 C16.6,35.2 23.4,35.2 24.4,31.4', pale, 1.7) : f ? '' : pt('M16.2,30.4 L20,34.8 L16.8,37.4 L13.4,31.6Z', pale) + pt('M23.8,30.4 L20,34.8 L23.2,37.4 L26.6,31.6Z', pale);
  const ears = f ? '' : ball(10.4, 19.8, 2, skin) + ball(29.6, 19.8, 2, skin), ey = kid ? 20.4 : 19.8, ink = '#54433b';
  const eyes = [15.9, 24.1].map(x => `<ellipse cx="${x}" cy="${ey}" rx="${kid ? 1.15 : 1}" ry="${kid ? 1.4 : 1.2}" fill="${ink}"/>`).join(''), blush = [13.4, 26.6].map(x => `<ellipse cx="${x}" cy="${ey + 2.8}" rx="1.9" ry="1.2" fill="#f0a48c" fill-opacity="${old ? .4 : .55}"/>`).join('');
  const beard = past && !f ? pt('M11.4,22.6 C13.4,24.4 16.4,22.8 20,23 C23.6,22.8 26.6,24.4 28.6,22.6 C28.6,29 25,32.6 20,32.6 C15,32.6 11.4,29 11.4,22.6Z', '#f3efe7') : '';
  const nose = ln(`M19.4,${ey + 1.9} Q20,${ey + 2.5} 20.6,${ey + 1.9}`, '#dd9f80', .75), smile = ln(`M17.7,${ey + 4.2} Q20,${ey + 6.4} 22.3,${ey + 4.2}`, '#b9664f', .85);
  const glass = !kid && !past && (old ? v % 3 !== 1 : v % 6 === 2) ? `<g fill="#fff" fill-opacity=".35" stroke="#8d7767" stroke-width=".7"><circle cx="15.9" cy="${ey}" r="3"/><circle cx="24.1" cy="${ey}" r="3"/><path d="M18.9,${ey - .3}Q20,${ey - .9} 21.1,${ey - .3}" fill="none"/></g>` : '';
  return `<rect width="40" height="40" fill="${bg}"/><g transform="translate(0 ${kid ? 1.4 : .8})">${back}${body}${neck}${collar}${ears}${pt(HEAD, skin)}${blush}${pt(cap, hair)}${beard}${glass}${eyes}${nose}${smile}</g>`; };
})();
const avatarArt = p => p.face ? `<image href="${p.face}" width="40" height="40" preserveAspectRatio="xMidYMid slice"/>` : drawAv(p); // 上传过照片的用照片
// 进入页 logo 上的两个孩子，不算 logo 的一部分，只在进入页出现：小男生坐左边，手撑在印上，两条腿荡来荡去；小女生坐右边，翘着腿晃脚。两人离印边一样远，中间会互相看一眼（动作在 app.css）
// 脸和头发跟默认头像同一套。1 格 = 印的 1/133；y=0 是印的上边。关节一节套一节（小腿 > 脚），下一节比上一节慢半拍，动起来才顺
const KIDS_ON = false; // 2026-12-26 起先不显示，要放回来改成 true
const KIDS = (() => {
  const pt = (d, c) => `<path d="${d}" fill="${c}"/>`, limb = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, ball = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`, two = (a, f) => a.map(f).join('');
  const SKIN = '#f6d8bd', HAIR = '#4a3f3a', PALE = '#fbf4e8', g = (cls, d) => `<g class="${cls}">${d}</g>`, at = (x, y, d, r = 0) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''}">${d}</g>`;
  // 头：脖子根在 (0,0)，头顶朝上
  const face = g('fc', two([-6.4, 6.4], x => `<ellipse cx="${x}" cy="-5.8" rx="1.9" ry="1.2" fill="#f0a48c" fill-opacity=".55"/>`) + g('ey', two([-4.1, 4.1], x => `<ellipse cx="${x}" cy="-8.6" rx="1.2" ry="1.5" fill="#54433b"/>`)) + limb('M-.6-6.7Q0-6.1 .6-6.7', '#dd9f80', .75) + limb('M-2.5-4.5Q0-2 2.5-4.5', '#b9664f', .95));
  const skull = (back, cap) => g('hd', back + `<g transform="translate(-20 -29)">${pt(HEAD, SKIN)}</g>` + face + `<g transform="translate(-20 -29)">${pt(cap, HAIR)}</g>`);
  // 鞋：脚踝在 (0,0)，脚尖朝右
  const shoe = pt('M-2.6-2.4H2.6V1H-2.6Z', PALE) + pt('M-3 .6H2.8C5.2 .8 7.2 2 7.4 4.4H-3Z', '#38322e');
  const COAT = '#5d8297', SLEEVE = '#4c6f83', PANTS = '#46535d';
  const step = pt('M-2.6-2.6H2.6V.8H-2.6Z', PALE) + pt('M-2.9 0C-1.2 .9 1.2 .9 2.9 0C4 1.6 4 3.8 2.4 4.4H-2.4C-4 3.8-4 1.6-2.9 0Z', '#38322e'); // 正面看的鞋，脚踝在 (0,0)
  const boy = two([-4.6, 4.6], x => at(x, 1.2, g('leg', limb('M0 0V7.4', PANTS, 6.4) + at(0, 9.6, g('toe', step)))))
    + g('sway', two(['M-5.6-16.2C-9.4-12.6-10.8-8-10.6-2.6', 'M5.6-16.2C9.4-12.6 10.8-8 10.6-2.6'], d => limb(d, SLEEVE, 4.8)) + two([-10.6, 10.6], x => ball(x, -1, 2.5, SKIN))
      + pt('M-6.4-18.6C-4.6-20.4 4.6-20.4 6.4-18.6C8.4-14.4 8.6-6 8.3 1.4H-8.3C-8.6-6-8.4-14.4-6.4-18.6Z', COAT) + limb('M0-17.4V-.6', '#48697c', .8) + two([-13.6, -9, -4.4], y => limb(`M-1.8 ${y}H1.8`, PALE, 1))
      + pt('M-3.2-23H3.2V-19C2.4-17-2.4-17-3.2-19Z', SKIN) + limb('M-4-18.8C-3-16 3-16 4-18.8', PALE, 1.7) + at(0, -19.4, skull(two([-9.6, 9.6], x => ball(x, -9, 2, SKIN)), CAP.side)));
  const girl = at(0, 0, limb('M1.6 1.4V8.4', '#6d9385', 6.4) + at(1.6, 10.6, g('toe2', shoe)))
    + g('sway', pt('M-6.4-18.6C-4.6-20.4 4.6-20.4 6.4-18.6C8.6-14.4 9.2-6 8.9 1.4H-8.9C-9.2-6-8.6-14.4-6.4-18.6Z', '#e2b663') + limb('M0-17.4V-3', '#c4964a', .8) + two([-13.6, -9, -4.4], y => limb(`M-1.8 ${y}H1.8`, PALE, 1)))
    + limb('M4.6 .2L-5.4-.8', '#7ea596', 6.8) + at(-5.6, -.8, g('calf2', limb('M0 0L-4.6 5.6', '#7ea596', 6) + at(-5.6, 6.8, g('toe3', `<g transform="scale(-1 1) rotate(20)">${shoe}</g>`))))
    + g('sway', two(['M-6-16C-9.6-12-10-7.4-6.4-3.6', 'M6-16C10.2-11 8.6-5.4 .6-3.4'], d => limb(d, '#d3a350', 4.8)) + two([-4.6, -1.2], x => ball(x, -3, 2.4, SKIN)) + pt('M-3.2-23H3.2V-19C2.4-17-2.4-17-3.2-19Z', SKIN) + limb('M-4-18.8C-3-16 3-16 4-18.8', PALE, 1.7)
      + at(0, -19.4, skull(g('bun', two([-9.8, 9.8], x => ball(x, -20, 4.3, HAIR)) + limb('M-8-16.4L-11.6-15.6M8-16.4L11.6-15.6', '#c1483a', 1.7)), CAP.bang)));
  const put = (cls, x, d) => `<g class="${cls}" transform="translate(${x} 0) scale(1.8)">${d}</g>`;
  return `<svg class="kids" viewBox="0 -90 240 130" aria-hidden="true">${put('boy', 34, boy)}${put('girl', 206, girl)}</svg>`;
})();
// 过世的人：暖黄的老照片色。不用黑白，黑白的像遗像
const OLD = '<feColorMatrix color-interpolation-filters="sRGB" values=".48 .46 .08 0 0  .3 .58 .07 0 0  .22 .38 .26 0 0  0 0 0 1 0"/>';
const AV_DEFS = `<clipPath id="avClip"><circle cx="20" cy="20" r="20"/></clipPath><filter id="avOld">${OLD}</filter>`;
// 树上的默认头像：一样的只画一次，存成图片，以后都是贴图。画一张要二十多笔，过世的还要叠一层滤镜，原来占了整棵树七成的笔画
// PIC：画什么 → { n 编号, card 卡片上半张, dot 缩小时的圆头像, keep 留住解好的图，重画时不会闪一下 }。打开时就开始备，进入页还没收就备好了；新加的人，备好马上贴上
// 正式版：默认头像备成一套图片文件，用户传的照片在上传时就裁好、缩小
const PIC = new Map(), PW = 72, PH = 58; // 卡片上头像那一格的宽、高
function picOf(p) {
  const art = drawAv(p), k = (p.d ? 'old ' : '') + art; if (PIC.has(k)) return PIC.get(k);
  const o = { n: PIC.size, card: '', dot: '', keep: [] }, im = new Image(); PIC.set(k, o);
  const save = (key, w, h, z, draw) => { const v = document.createElement('canvas'), c = v.getContext('2d'); v.width = w * z; v.height = h * z; c.scale(z, z); draw(c);
    v.toBlob(b => { const i = new Image(); i.src = URL.createObjectURL(b); o.keep.push(i); i.decode().catch(() => {}).then(() => { o[key] = i.src; paste($('#gA'), o.n); }); }); };
  im.onload = () => {
    save('card', PW, PH, 4, c => { c.clip(new Path2D(`M1,${PH}V9a8,8 0 0,1 8,-8H${PW - 9}a8,8 0 0,1 8,8V${PH}Z`)); c.drawImage(im, 0, -1, PW, 63); }); // 上面两个角是圆的，跟卡片一样
    save('dot', 40, 40, 3.3, c => { c.beginPath(); c.arc(20, 20, 20, 0, 7); c.clip(); c.drawImage(im, -5 / 1.55, 0, PW / 1.55, 63 / 1.55); c.beginPath(); c.arc(20, 20, 19.6, 0, 7); c.strokeStyle = 'rgba(70,50,30,.18)'; c.stroke(); }); };
  // 画的头像是方的，放进宽一点的相片格子：两边用它自己的底色补上
  im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${PW * 4}" height="${63 * 4}" viewBox="0 -1 ${PW} 63"><filter id="o">${OLD}</filter><g${p.d ? ' filter="url(#o)"' : ''}><rect y="-1" width="${PW}" height="63" fill="${art.match(/fill="([^"]+)"/)[1]}"/><g transform="translate(5 -1) scale(1.55)">${art.replace(/^<rect[^>]*\/>/, '')}</g></g></svg>`);
  return o;
}
const picTag = (p, key, at) => `<image class="face" data-pic="${picOf(p).n}" data-key="${key}" ${at}/>`; // 先占好位置，图由 paste 贴上去
const paste = (g, n) => { const all = [...PIC.values()]; g.querySelectorAll(n === undefined ? '[data-pic]' : `[data-pic="${n}"]`).forEach(e => { const u = all[e.dataset.pic][e.dataset.key]; if (u) e.setAttribute('href', u); }); };
let avN = 0;
const avatarSVG = p => { const k = ++avN;
  return `<svg viewBox="0 0 40 40"><defs><clipPath id="avc${k}"><circle cx="20" cy="20" r="20"/></clipPath><filter id="avo${k}">${OLD}</filter></defs><g clip-path="url(#avc${k})"${p.d ? ` filter="url(#avo${k})"` : ''}>${avatarArt(p)}</g></svg>`; };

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
// 右上角第一个键：正看着整张图时是「定位」，点了放大到我这几代；正看着近处时是「看全图」。用手指缩放，键也跟着变
const isWhole = (s, fit, close) => s <= fit * 1.02 && !(close && Math.abs(s - close) < .005); // close：刚点过定位，家里人少、放到多大都看得全的，也要能点回去
function zoomKey() { if (!cur) return; const w = (cur === 'C' ? C : A).whole(), b = $('#btnZoom'); b.classList.toggle('me', w); b.title = w ? '定位到我' : '看全图'; }
// 横屏（.land）：手机竖着拿、点「横过来看」时，整个画面转 90 度（.rot），手指和元素的位置都要换算回画面自己的方向
const isLand = () => $('#phone').classList.contains('land'), isRot = () => $('#phone').classList.contains('rot');
const within = (el, x, y) => { const r = el.getBoundingClientRect(); return isRot() ? { x: y - r.top, y: r.right - x } : { x: x - r.left, y: y - r.top }; }; // 屏幕上的点，在 el 里的位置
const boxIn = (el, host) => { const r = el.getBoundingClientRect(), a = within(host, r.left, r.top), b = within(host, r.right, r.bottom); return { left: Math.min(a.x, b.x), right: Math.max(a.x, b.x), top: Math.min(a.y, b.y), bottom: Math.max(a.y, b.y) }; };
// 拖动时只挪画好的图（svg 自己是一层，交给显卡挪），不重画；手指缩放时先把画好的图拉大拉小，停手了再按新的大小画一遍，字才清楚。
// o：least 缩到多小为止（正好看全整张图）；box 图占多大；moved 跟着一起挪的层；scaled 大小在变；drawn 按新的大小画好了
function panZoom(svg, g, onTap, o) {
  const host = svg.closest('.view'), st = { s: 1, tx: 0, ty: 0 };
  const pts = new Map(); let snap = null, moved = false, downNode = null, trail = [];
  let drawn = 1, last = 0, wt = 0; // drawn：图现在是按多大画的
  const px = v => Math.round(v * devicePixelRatio) / devicePixelRatio; // 落在屏幕的真实像素上：字不发虚，慢慢拖也不会一跳一跳
  const put = (e, x, y) => { e.style.transform = `translate3d(${px(x)}px,${px(y)}px,0)` + (st.s === drawn ? '' : ` scale(${st.s / drawn})`); };
  const apply = () => { put(svg, st.tx, st.ty); o.moved(st, put); if (st.s !== last) { last = st.s; o.scaled(st.s); } };
  function settle() {
    clearTimeout(wt); const b = o.box(), n = st.s; if (drawn !== n) { drawn = n; g.setAttribute('transform', `scale(${n})`); }
    svg.style.width = Math.ceil(b.x1 * n) + 'px'; svg.style.height = Math.ceil(b.y1 * n) + 'px'; o.drawn(n); apply(); }
  const local = e => within(host, e.clientX, e.clientY);
  const clamp = s => Math.min(2, Math.max(0.25, s)), limit = s => Math.min(2, Math.max(o.least(), s)); // 手指缩放有头：最大 2 倍，最小看全整张
  const takeSnap = () => { trail = []; snap = { s: st.s, tx: st.tx, ty: st.ty, p: [...pts.values()].map(v => ({ ...v })) }; };
  host.addEventListener('pointerdown', e => {
    e.caught = sliding; stop(); // 还在滑的时候点一下，只是让它停住，不算点中了谁
    if (pts.has(e.pointerId)) pts.clear(); // 上一次按下没收到抬起（比如中途切了视图），清掉残留
    if (pts.size === 0) { moved = false; const n = e.target.closest('.node'); downNode = n && !e.caught && n.dataset.id; }
    try { host.setPointerCapture(e.pointerId); } catch (err) {} pts.set(e.pointerId, local(e)); takeSnap();
  });
  host.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, local(e)); const cur = [...pts.values()];
    if (cur.length === 1 && snap.p.length === 1) {
      const c = cur[0], p = snap.p[0]; let dx = c.x - p.x, dy = c.y - p.y;
      if (!moved) { const l = Math.hypot(dx, dy); if (l <= 5) return; moved = true; p.x += dx / l * 5; p.y += dy / l * 5; dx = c.x - p.x; dy = c.y - p.y; } // 动了 5 像素才算拖，从这里接着走，不往前跳
      st.tx = snap.tx + dx; st.ty = snap.ty + dy;
      trail.push({ t: e.timeStamp, ...c }); while (trail.length > 2 && e.timeStamp - trail[0].t > 100) trail.shift();
    } else if (cur.length >= 2 && snap.p.length >= 2) {
      moved = true;
      const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), m = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
      const m0 = m(snap.p[0], snap.p[1]), m1 = m(cur[0], cur[1]);
      const ns = limit(snap.s * d(cur[0], cur[1]) / d(snap.p[0], snap.p[1]));
      st.tx = m1.x - (m0.x - snap.tx) / snap.s * ns; st.ty = m1.y - (m0.y - snap.ty) / snap.s * ns; st.s = ns;
    }
    apply();
  });
  const up = e => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (pts.size) { settle(); return takeSnap(); }
    if (!moved) { if (downNode) onTap(downNode); return; }
    if (drawn !== st.s) settle(); glide(e.timeStamp); // 只是拖动，大小没变，图不用重画
  };
  host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);
  host.addEventListener('lostpointercapture', e => { if (pts.has(e.pointerId)) { pts.delete(e.pointerId); if (pts.size) takeSnap(); else settle(); } });
  host.addEventListener('wheel', e => {
    e.preventDefault(); stop(); const p = local(e), ns = limit(st.s * Math.exp(-e.deltaY * 0.0015));
    st.tx = p.x - (p.x - st.tx) / st.s * ns; st.ty = p.y - (p.y - st.ty) / st.s * ns; st.s = ns; apply(); clearTimeout(wt); wt = setTimeout(settle, 140);
  }, { passive: false });
  let raf = 0, goal = 0, dest = null, sliding = false; // 正在走的镜头动画，和它最后要停在的大小；松手后还在滑；手指一按下、或者有了新的去处，就停掉旧的
  function stop() { cancelAnimationFrame(raf); sliding = false; if (goal) { goal = 0; o.scaled(st.s); } if (drawn !== st.s) settle(); }
  const size = () => { const top = $('#phone').matches('.only') ? 44 : 0; return { w: host.clientWidth, h: host.clientHeight - top, top }; }; // top：全屏时最上面那一行有「退出全屏」和胶囊，摆图的时候让出来；自己拖可以拖到它们下面
  // 松手以后顺着劲再滑一段，慢慢停下。图至少有一边留在屏幕中间，不会滑没了；拖过头的，松手自己回来
  function glide(now) {
    const a = trail[0], b = trail[trail.length - 1], live = trail.length > 2 && b.t > a.t && now - b.t < 60, v = k => live ? Math.max(-3, Math.min(3, (b[k] - a[k]) / (b.t - a.t))) : 0; // 每毫秒几像素
    const vs = size(), bx = o.box(), fast = Math.hypot(v('x'), v('y')) > .15, keep = (t, lo, hi, w) => Math.min(Math.max(t, w / 2 - hi * st.s), w / 2 - lo * st.s);
    const gx = keep(st.tx + (fast ? v('x') * 325 : 0), bx.x0, bx.x1, vs.w), gy = keep(st.ty + (fast ? v('y') * 325 : 0), bx.y0, bx.y1, vs.h), x0 = st.tx, y0 = st.ty;
    if (Math.hypot(gx - x0, gy - y0) < 1) return;
    const t0 = performance.now(), step = t => { const k = Math.exp(-Math.max(0, t - t0) / 325), end = Math.hypot(gx - x0, gy - y0) * k < .4;
      st.tx = end ? gx : gx - (gx - x0) * k; st.ty = end ? gy : gy - (gy - y0) * k; apply(); if (end) sliding = false; else raf = requestAnimationFrame(step); };
    sliding = true; raf = requestAnimationFrame(step);
  }
  function animateTo(s, tx, ty) {
    stop(); goal = s; dest = { s, tx, ty }; o.scaled(st.s);
    const a = { ...st }, t0 = performance.now();
    const step = t => { const k = Math.min(1, Math.max(0, (t - t0) / 450)), e = 1 - Math.pow(1 - k, 3);
      st.s = a.s + (s - a.s) * e; st.tx = a.tx + (tx - a.tx) * e; st.ty = a.ty + (ty - a.ty) * e;
      if (k < 1) { apply(); raf = requestAnimationFrame(step); } else { goal = 0; last = 0; settle(); } };
    raf = requestAnimationFrame(step);
  }
  return {
    st, clamp, settle, size,
    rest: () => goal ? { ...dest } : { ...st }, // 最后停在哪
    set(b) { cancelAnimationFrame(raf); sliding = false; goal = last = 0; Object.assign(st, b); settle(); },
    morph(a, b, t0, done) { stop(); Object.assign(st, a); goal = b.s; dest = b; // t0：两张图一起走，用同一个开始时间，不然慢的手机上会错开几个像素。 从 a 走到 b。图一直按原来画好的那张缩放，中途不重画。快慢和 animateTo 一样
      const step = t => { const k = Math.min(1, Math.max(0, (t - t0) / 450)), e = 1 - Math.pow(1 - k, 3); ['s', 'tx', 'ty'].forEach(i => { st[i] = a[i] + (b[i] - a[i]) * e; });
        if (k < 1) { apply(); raf = requestAnimationFrame(step); } else { goal = last = 0; done ? done() : settle(); } }; step(t0); },
    aim: () => goal || st.s, // 镜头正在动时，按最后要停的大小算，右上角的键才不会中途变来变去
    zoomAt(b, n, x, y, end) { stop(); st.s = b.s * n; st.tx = x - (x - b.tx) * n; st.ty = y - (y - b.ty) * n; if (end) { last = 0; settle(); } else apply(); }, // 从 b 那个样子放大 n 倍，(x, y) 那一点不动
    nudge(dx, dy) { stop(); st.tx += dx; st.ty += dy; apply(); }, // 画面自己换了大小、位置：图留在原来的地方
    pan(dx, dy) { animateTo(st.s, st.tx + dx, st.ty + dy); },
    centerOn(x, y, s, anim) { const r = size(); const tx = r.w / 2 - x * s, ty = r.top + r.h / 2 - y * s;
      if (anim) animateTo(s, tx, ty); else { cancelAnimationFrame(raf); sliding = false; goal = 0; last = 0; st.s = s; st.tx = tx; st.ty = ty; settle(); } },
  };
}

// ---------- 家族树：「全族」和「直系」是同一棵树的两种状态 ----------
const A = (() => {
  // CW、CH 卡片宽高；SG = 夫妻之间、GAP = 两家之间、RH - CH = 两代之间，都留出 ＋ 的位置；＋ 离卡片 PO
  let CW, CH, SG, GAP, RH; const TOP = 64, LEFT = 56, BAND = 38, PO = 7;
  const dims = () => { [CW, CH, SG, GAP] = TS.photo ? [PW, 100, 16, 27] : [68, 88, 18, 28]; RH = CH + 38;
    const e = (SG - 6) / 2; svgEl.style.setProperty('--far', `translate(${-e}px,-4px) scale(${(CW + e * 2) / CW},${(CH + 8) / CH})`); };
  const mate = p => TS.spouse ? partnerOf(p) : null;
  const unitW = p => mate(p) ? CW * 2 + SG : CW;
  const svgEl = $('#svgA'), g = $('#gA'), svgB = $('#svgB'), bandG = $('#svgB .gband'), view = $('#vA');
  let nodeEl = {};
  const all = () => [...P, ...REL];
  const avColor = p => p.d || !p.g ? T.dead : (p.g === 'm' ? T.male : T.female);
  // 固定的 ＋，很小很淡，画在本家这位（或亲戚本人）身上，哪边有看 canAdd。有配偶的，下边那个在两人正中间，左右两个在两人外侧
  const pluses = p => {
    if (!isHost(p)) return '';
    const b = (dir, x, y, w, h) => !canAdd(p, dir) ? '' : `<g class="node plus" data-id="+${dir}:${p.id}" transform="translate(${x},${y})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="transparent"/><circle class="ring" r="9"/><path d="M-4,0H4M0,-4V4"/></g>`;
    const w = unitW(p);
    return b('up', CW / 2, -PO, 44, 22) + b('down', w / 2, CH + PO, 44, 24) + b('left', -PO, CH / 2, 28, 48) + b('right', w + PO, CH / 2, 28, 48);
  };
  const card = p => {
    const dead = !!p.d, me = p.me, ink = p.blank ? T.sub : dead ? T.nameDead : T.name;
    // 相片卡：头像铺满上半张，名字最大，称呼（或生卒年）小一号、不用红字；相片右下角是认领标记，过世的人右上角是小祠堂（一个离底边、一个离顶边，都是 4）
    const n = p.name.length, ph = TS.photo, name = esc(p.name), call = callOf(p), cn = call.length, yr = yrs(p), X = CW / 2, small = me ? T.accent : dead ? T.nameDead : T.sub;
    // 没传头像的，显示名字最后一个字
    const init = (w, h, z) => `<rect width="${w}" height="${h}" fill="${avColor(p)}"/><text x="${w / 2}" y="${h / 2 + z * .18}" text-anchor="middle" font-size="${z * .5}" font-weight="600" fill="${T.avInk}">${esc(p.name.slice(-1))}</text>`;
    const clip = (id, inner) => `<g clip-path="url(#${id})"${dead && hasPhoto(p) ? ' filter="url(#avOld)"' : ''}>${inner}</g>`;
    // 用户传的照片本来就是图片；默认头像用备好的图；关了头像的、没有照片的，写名字最后一个字
    const own1 = hasPhoto(p) && p.face, art = hasPhoto(p) && !p.face, shot = (w, h) => `<image href="${p.face}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`;
    const face = (cx, cy, d) => art ? picTag(p, 'dot', `x="${cx - d / 2}" y="${cy - d / 2}" width="${d}" height="${d}"`)
      : `<g class="face" transform="translate(${cx - d / 2},${cy - d / 2}) scale(${d / 40})">${clip('avClip', own1 ? shot(40, 40) : init(40, 40, 40))}${own1 ? '<circle cx="20" cy="20" r="19.6" fill="none" stroke="rgba(70,50,30,.18)"/>' : ''}</g>`;
    const pic = () => (art ? picTag(p, 'card', `width="${CW}" height="${PH}"`) : `<g class="face">${clip('avBox', own1 ? shot(CW, PH) : init(CW, PH, 64))}</g>`) + `<path class="cut" d="M0,${PH}H${CW}" stroke="${T.cardStroke}" stroke-width=".8"/>`;
    const tx = (c, y, size, t, fill, w = 400) => `<text class="${c}" x="${X}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="${w}" fill="${fill}">${t}</text>`;
    const y1 = ph ? 78 : 43, y2 = ph ? 93 : 64;
    // 缩得很小、看整张图时（.far）：头像在左、竖着的大名字在右，卡片撑宽一点（见 app.css 的 .faces）；关了头像就只有大名字
    const big = n > 3 ? Math.floor(83 / n / 1.04) : 27, bx = ph ? CW - 13 : X, y0 = CH / 2 - n * big * 1.04 / 2 + big * .87;
    return `<g class="node" data-id="${p.id}" style="cursor:pointer">
      <rect class="frame" width="${CW}" height="${CH}" rx="9" fill="${dead ? T.deadFill : T.cardFill}" stroke="${me ? T.accent : T.cardStroke}" stroke-width="${me ? 2 : 1}"/>
      ${ph ? pic() : ''}
      ${tx('nm', y1, n > 3 ? Math.floor((CW - 6) / n) : ph ? 18 : 19, name, ink, 600)}
      ${tx('yr', y2, ph ? 11.5 : 12, yr, small)}
      ${tx('cl', y2, cn > 5 ? 11 : 12.5, esc(call), small)}
      ${TS.seal && tickOf(p) ? `${stamp(tickOf(p), `class="tk" x="${CW - 19}" y="${ph ? PH - 19 : 3}" width="16" height="16"`)}` : ''}${ciBadge(p, CW - 17, 6)}
      ${me ? `<rect x="-5" y="-7" width="19" height="15" rx="3" fill="${T.accent}"/><text x="4.5" y="4.3" text-anchor="middle" font-size="10.5" fill="#fff">${ta(p)}</text>` : ''}
      <g class="bn">${ph ? face(20, CH / 2, 44) : ''}${[...p.name].map((c, i) => `<text x="${bx}" y="${y0 + i * big * 1.04}" text-anchor="middle" font-size="${big}" font-weight="600" fill="${me ? T.accent : ink}">${esc(c)}</text>`).join('')}</g>
      ${pluses(p)}</g>`;
  };

  const treeKids = p => fullKids(p).filter(k => TS.female || k.g === 'm'); // 设置里可以不看本族女儿
  // 开了「女儿的子女」：姐妹、女儿的孩子接着往下画。开了「亲戚」：直系里多出姑姑一家、妈妈的娘家；看的是媳妇的直系，就显示她自己的娘家
  function compute(focusId, kin = TS.kin, wai = TS.wai) {
    dims();
    const out = p => p.rel || wai ? relKids(p) : [];
    const opt = { unitW, gap: GAP, rowH: RH, top: TOP, left: LEFT };
    if (!focusId) { const kids = p => [...treeKids(p), ...out(p)]; return { L: layoutTree({ ...opt, kids }), kids }; }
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
    const kids = p => p.rel || aunts.includes(p) ? out(p) : p === gpa && aunts.length ? fullKids(p).filter(k => k === dad || aunts.includes(k)) : [...own(p), ...out(p)];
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
      const o = R.L.pos[id], ks = R.kids(p), px = o.x + unitW(p) / 2, y1 = o.y + CH, cut = 8, plus = isHost(p) && canAdd(p, 'down'); // 线到下边的 ＋ 跟前就断开，不从 ＋ 上穿过去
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
  let spot = {}, lnT = 0; // 每个人现在的位置；连线等卡片走到位再换上的定时器
  const pz = panZoom(svgEl, g, id => {
    if (id[0] === '+') { const [dir, who] = id.slice(1).split(':'); tapPlus(dir, who); } // 先让人看清 ＋ 旁边的提示，再弹表单
    else if (id[0] === '@') ciIn(byId[id.slice(1)]) ? ACT.hall1(id.slice(1)) : ACT.ciAsk(id.slice(1)); // 过世的人卡片上的小祠堂
    else openSheet(id);
  }, {
    least: () => fitS(), box: () => ({ x0: bounds.x0, y0: bounds.y0, x1: bounds.x1 + 20, y1: bounds.y1 + 20 }),
    moved: (st, put) => put(svgB, 0, st.ty), // 「几世 · 字辈」贴在屏幕左边：只跟着上下走，不跟着左右走
    scaled(s) { svgEl.classList.toggle('far', s < .7); svgB.classList.toggle('far', s < .7); zoomKey(); }, // 再小，年份和称呼就看不清了：只留大名字
    drawn(s) {
      g.style.setProperty('--k', Math.min(1, 1 / s)); // 放大看时 ＋ 不跟着变大
      bandG.setAttribute('transform', `scale(${s})`); bandG.querySelectorAll('line').forEach(e => e.setAttribute('x2', Math.ceil($('#phone').clientWidth / s)));
      view.classList.toggle('noband', !TS.band); view.style.setProperty('--bw', (TS.band ? s : 0) + 'px'); }, // 左边那层雾、树在哪里淡出，都按这个大小算
  });

  // ＋ 按下去才亮；表单开着时一直亮，拖动或关掉表单就暗回去
  const light = key => { g.querySelectorAll('.plus').forEach(e => e.classList.toggle('on', e.dataset.id === '+' + key)); if (!key) $('#addTip').classList.remove('on'); };
  let dn = null, tipT = 0;
  // 提示：点哪个 ＋，就在它旁边冒出「添加父母」这样一句，表单开着时一直在，被表单盖住了就收起来
  function tip(el) {
    const [dir, id] = el.dataset.id.slice(1).split(':'), t = $('#addTip'), ph = $('#phone'), c = boxIn(el.querySelector('path'), ph);
    const p = byId[id], q = dir === 'right' && byId[nextTo[id]];
    t.textContent = '添加' + (dir === 'right' && !q && unitW(p) > CW ? (own(p) ? '我' : p.blank ? p.call : p.name) + '的' : '') + addWhat(p, dir, q); // 夫妻右边的 ＋ 挨着配偶，写明是谁的
    const x = (c.left + c.right) / 2 - ph.clientLeft, y = (c.top + c.bottom) / 2 - ph.clientTop, w = t.offsetWidth, h = t.offsetHeight, top = boxIn($('.stage'), ph).top - ph.clientTop;
    const up = dir === 'left' || dir === 'right' ? boxIn(el.parentNode.querySelector('.frame'), ph).top - ph.clientTop - 12 - h : y - 16 - h, flag = up >= top && up < y - 16 - h; // 左右的提示立在卡片上方，用细线连到 ＋，不盖住头像
    const under = dir === 'down' ? y + 16 + h < ph.clientHeight - (isLand() ? 8 : 66) : y - 16 - h < top, left = Math.min(Math.max(8, x - w / 2), ph.clientWidth - w - 8);
    t.style.left = left + 'px'; t.style.top = (under ? y + 16 : flag ? up : y - 16 - h) + 'px'; t.style.setProperty('--tail', (flag && !under ? y - 9 - up - h : 0) + 'px'); t.style.setProperty('--ax', x - left + 'px'); t.classList.toggle('under', under); t.classList.add('on');
  }
  const tapPlus = (dir, who) => { tipT = setTimeout(() => tab === 'tree' && cur === 'A' && byId[who] ? openAdd(who, dir, dir === 'right' ? nextTo[who] : '') : light(''), 550); };
  view.addEventListener('pointerdown', e => { clearTimeout(tipT); const n = !e.caught && e.target.closest('.plus'); light(n ? n.dataset.id.slice(1) : ''); if (n) tip(n); dn = n && [e.clientX, e.clientY]; });
  view.addEventListener('pointermove', e => { if (dn && Math.abs(e.clientX - dn[0]) + Math.abs(e.clientY - dn[1]) > 5) { dn = null; light(''); } });
  view.addEventListener('pointerup', () => { dn = null; });
  view.addEventListener('pointercancel', () => { dn = null; light(''); });
  ['animationend', 'animationcancel'].forEach(k => svgEl.addEventListener(k, e => e.target.classList.remove('fresh'))); // 新加的人只闪这一次，不清掉的话每次切回来都会重放
  // 以某张卡片为中心，但不让画面露出树外的空白
  function around(o, s, anim) {
    const vs = pz.size(), hw = vs.w / 2 / s, hh = vs.h / 2 / s, cl = (v, a, b) => a > b ? (a + b) / 2 : Math.min(Math.max(v, a), b);
    seat(cl(o[0] + CW / 2, bounds.x0 + hw, bounds.x1 - hw), cl(o[1] + CH / 2, bounds.y0 + hh, bounds.y1 - hh), s, anim);
  }
  // 右下角有两个圆键：直系的最后一排刚好压在下面时，整棵树往上让一点。room：最多让多少（看全图时不能把最上面那代顶出去）
  function seat(x, y, s, anim, room = 999) {
    const vs = pz.size(), ks = ['#btnZoom', '#btnTurn', '#btnOut'].map($).filter(k => k.offsetParent === $('.stage')), kx = Math.min(...ks.map(k => k.offsetLeft)), ky = Math.min(...ks.map(k => k.offsetTop)), end = Math.max(...ks.map(k => k.offsetTop + k.offsetHeight));
    const up = mode !== 'focus' || !ks.length ? 0 : Math.max(0, ...Object.values(spot).filter(o => o[1] + CH + 18 >= bounds.y1).map(o => { const r = (o[0] + CW - x) * s + vs.w / 2, t = (o[1] - y) * s + vs.top + vs.h / 2, d = t + CH * s; return r > kx && t < end && d > ky ? d - ky + 5 : 0; }));
    pz.centerOn(x, y + Math.min(up, Math.max(0, room)) / s, s, anim);
  }
  // 某个人（连同四边的 ＋）有一部分在屏幕外、或被顶上的「已添加」提示盖住时，把树挪一点露出来
  function reveal(id) {
    const at = spot[id]; if (!at) return;
    const { w, h: h0, top } = pz.size(), h = h0 + top, { s, tx, ty } = pz.st, m = 18, x0 = TS.band ? BAND * s : 0, y0 = 44;
    const l = (at[0] - m) * s + tx, r = (at[0] + CW + m) * s + tx, t = (at[1] - m) * s + ty, b = (at[1] + CH + m) * s + ty;
    const dx = r > w ? w - r : l < x0 ? x0 - l : 0, dy = b > h ? h - b : t < y0 ? y0 - t : 0;
    if (dx || dy) pz.pan(dx, dy);
  }

  // 左右的 ＋：同一排里两个人挨得近，两个 ＋ 会挤在一起，中间只留一个，归左边那位，也能给右边那位加配偶
  let nextTo = {};
  function sides(pos) {
    nextTo = {}; const rows = {};
    Object.entries(pos).forEach(([id, o]) => { if (byId[id]) (rows[o.y] = rows[o.y] || []).push({ p: byId[id], x: o.x, w: unitW(byId[id]) }); });
    const put = (u, dir, x) => { const e = nodeEl[u.p.id].querySelector(`.plus[data-id="+${dir}:${u.p.id}"]`); if (!e) return; e.style.display = x === null ? 'none' : ''; if (x !== null) e.setAttribute('transform', `translate(${x},${CH / 2})`); };
    Object.values(rows).forEach(us => { us.sort((a, b) => a.x - b.x).forEach((u, i) => {
      const n = us[i + 1], gap = n ? n.x - u.x - u.w : 999, one = gap < 44 && isHost(u.p) && isHost(n.p);
      if (!i) put(u, 'left', -PO);
      put(u, 'right', one ? u.w + gap / 2 : u.w + PO); if (one) nextTo[u.p.id] = n.p.id;
      if (n) put(n, 'left', one ? null : -PO); }); });
  }
  function render() {
    const W = FULL.L.width + 20, H = TOP + maxGen() * RH + 40;
    let band = '';
    for (let i = 0; i < maxGen(); i++) {
      const y = TOP + i * RH;
      if (i) band += `<line x1="0" x2="${W}" y1="${y - 13}" y2="${y - 13}" stroke="${T.rule}" stroke-dasharray="2 5"/>`;
      band += `<text x="${BAND / 2}" y="${y + CH / 2 - 6}" text-anchor="middle" font-size="13" fill="${T.bandInk}" class="bs">${GEN[i]}世</text>
        <text x="${BAND / 2}" y="${y + CH / 2 + 13}" text-anchor="middle" font-size="15" font-weight="600" fill="${T.zibei}" class="bs">${zi(i + 1)}</text>
        <text x="${BAND / 2}" y="${y + CH / 2 + 10}" text-anchor="middle" font-size="28" font-weight="600" fill="${T.zibei}" class="bn">${zi(i + 1) || GEN[i]}</text>`;
    }
    bandG.innerHTML = band; svgB.style.height = H + 'px'; svgEl.classList.toggle('faces', TS.photo);
    g.innerHTML = `<defs>${AV_DEFS}<clipPath id="avBox"><path d="M1,${PH}V9a8,8 0 0,1 8,-8H${CW - 9}a8,8 0 0,1 8,8V${PH}Z"/></clipPath></defs><path id="lnH" class="ln" fill="none"/><path id="lnA" class="ln" stroke="${T.line}" stroke-width="1.2" fill="none"/>
      <path id="lnK" class="ln" stroke="${T.line}" stroke-width="1.1" stroke-dasharray="3 4" fill="none"/>` + all().map(card).join('');
    nodeEl = {};
    all().forEach(p => { nodeEl[p.id] = g.querySelector(`.node[data-id="${p.id}"]`); }); paste(g);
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
    spot = place; sides(R.L.pos);
    const pale = p => p.rel || (R.aunts || []).some(a => a === p || partnerOf(a) === p);
    all().forEach(p => {
      const el = nodeEl[p.id], at = place[p.id];
      if (at) el.style.transform = `translate(${at[0]}px,${at[1]}px)`;
      el.classList.toggle('pale', pale(p)); el.style.opacity = at ? 1 : 0; el.style.visibility = at ? '' : 'hidden'; el.style.pointerEvents = at ? '' : 'none';
      const isF = m === 'focus' && p.id === focusId && !p.me, fr = el.querySelector('.frame');
      fr.setAttribute('stroke', p.me || isF ? T.accent : T.cardStroke); fr.setAttribute('stroke-width', p.me ? 2 : isF ? 1.8 : 1); fr.setAttribute('stroke-dasharray', isF || p.blank ? '5 3' : '');
    });
    // 名字下面：自动 = 直系显示称呼、全族显示生卒年
    svgEl.classList.toggle('callmode', TS.sub === 'call' || (TS.sub === 'auto' && m !== 'all'));
    const ln = [$('#lnA'), $('#lnK'), $('#lnH')], d = lineD(R); d[2] = d[0] + d[1]; // lnH 是连线下面的浅色衬边，压在深色的山上也看得清
    const swap = () => ln.forEach((e, i) => { e.setAttribute('d', d[i]); e.style.opacity = 1; });
    clearTimeout(lnT); // 上一次的连线还没换上就又切了，别让它晚到盖掉这次的
    if (anim) { ln.forEach(e => { e.style.opacity = 0; }); lnT = setTimeout(swap, 380); } else swap();
    const xs = [], ys = [];
    Object.values(place).forEach(([x, y]) => { xs.push(x, x + CW); ys.push(y, y + CH); });
    bounds = { x0: 0, x1: Math.max(...xs) + 18, y0: Math.min(...ys) - 18, y1: Math.max(...ys) + 18 }; // 四周留出 ＋ 的位置
    if (!keepCam) {
      close = 0;
      if (m !== 'all') {
        const f = place[focusId] || place[bloodOf(byId[focusId]).id], vs = pz.size(); // 配偶被设置隐藏时，以血亲本人为中心
        const fw = vs.w / (bounds.x1 - bounds.x0), fitS = Math.min(fw, vs.h / (bounds.y1 - bounds.y0));
        const s = Math.max(Math.min(1.1, fitS), Math.min(1.05, Math.max(.9, fw))); // 左右撑满屏幕，字大一点；上下装不下的，往上拖看长辈
        if (fitS >= s) seat((bounds.x0 + bounds.x1) / 2, (bounds.y0 + bounds.y1) / 2, s, anim); else if (isLand() && byId[focusId].me) near(anim); else around(f, s, anim); // 横过来矮，先看父母、我、子女三代
      } else if (roomy()) fit(anim); else if (centerId) around(place[centerId], Math.max(.75, fitS()), anim);
    }
    else pz.settle();
    updateNav();
  }
  // 定位：镜头放大到我和上下各一代，别的人都还在，往上往下拖就能看到
  let close = 0; // 刚点过定位：记着放到了多大
  const fitS = () => { const vs = pz.size(), b = bounds; return pz.clamp(Math.min(1.1, vs.w / (b.x1 - b.x0 + 10), vs.h / (b.y1 - b.y0 + 20))); };
  function near(anim) {
    if (mode === 'focus' && focusId !== ME) setMode('focus', ME, anim, null, true); // 正看着别人的直系，先回到我的
    const { core, all } = near3(), vs = pz.size(), bw = TS.band ? BAND : 0;
    const frame = ps => { // 把这些人（连同配偶）框满屏幕，左边让出字辈栏
      const at = ps.flatMap(p => [p, mate(p)]).map(p => p && spot[p.id]).filter(Boolean), xs = at.map(a => a[0]), ys = at.map(a => a[1]);
      const x0 = Math.min(...xs) - 18, x1 = Math.max(...xs) + CW + 18, y0 = Math.min(...ys) - 18, y1 = Math.max(...ys) + CH + 18;
      return [(x0 + x1 - bw) / 2, (y0 + y1) / 2, Math.min(1.6, vs.w / (x1 - x0 + bw), vs.h / (y1 - y0))];
    };
    let f = frame(all); if (f[2] < 1.1) f = frame(core); // 兄弟姐妹多、放不大的，只保证父母、我和子女看得全
    close = f[2]; pz.centerOn(...f, anim);
  }
  const roomy = () => isLand() && fitS() >= .45; // 横过来：全族整张都看得清名字，就直接看整张
  const fit = anim => { close = 0; const b = bounds, s = fitS(); seat((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, s, anim, (pz.size().h - (b.y1 - b.y0) * s) / 2); };
  const drawn = (p, R) => !!R.L.pos[hostOf(p).id] && (isHost(p) || TS.spouse); // 这样排的时候，有没有画他
  render();
  return {
    light, near,
    tapPlus(dir, who) { light(dir + ':' + who); tip(nodeEl[who].querySelector(`.plus[data-id="+${dir}:${who}"]`)); clearTimeout(tipT); tapPlus(dir, who); }, // 验收页里演示点一下
    // 加了一个人：重排，画面跟到他那里。当前画面里没有他的，切到「全族」。返回要补充说的话
    added(id) {
      const again = close; FULL = compute(null); render();
      const p = byId[id], here = drawn(p, mode === 'all' ? FULL : compute(focusId));
      if (!here && !drawn(p, FULL)) { setMode(mode, focusId, false, ME, true); return this.hidden(p) || '，显示设置里关掉了，没显示'; }
      setMode(here ? mode : 'all', focusId, false, id); if (here && again) near(false); // 正放大看三代的，加完还是放大的
      reveal(id); nodeEl[id].classList.add('fresh'); return here ? '' : '，在「全族」里';
    },
    reset() { FULL = compute(null); render(); setMode('focus', ME, false); }, // 换了一本族谱
    hidden(p) { // 新加的亲戚，现在的设置下树上看不到：告诉他打开哪个开关。打开也不画的（比如舅妈的父母），不说
      const see = (kin, wai) => drawn(p, compute(ME, kin, wai)) || drawn(p, compute(null, kin, wai)), k = see(TS.kin, TS.wai) ? '' : see(TS.kin, true) ? '女儿的子女' : see(true, true) ? '亲戚' : '';
      return k && `，打开设置里的「${k}」，树上也能看到`; },
    setMode, get mode() { return mode; }, nudge: pz.nudge, pz, at: id => spot[id] && { x: spot[id][0] + CW / 2, y: spot[id][1] + CH / 2 },
    sync() { FULL = compute(null); render(); setMode(mode, focusId, false, ME, true); }, // 数据变了，镜头不动
    count(fid) { const R = compute(fid, false, false); return Object.keys(R.L.pos).filter(id => !byId[id].rel).reduce((n, id) => n + (byId[id].blank ? 0 : 1) + (mate(byId[id]) ? 1 : 0), 0); }, get focusId() { return focusId; },
    redraw() { // 设置改了：重排、重新取景
      FULL = compute(null); render(); setMode(mode, focusId, false);
      if (mode === 'all' && !roomy()) { const o = FULL.L.pos[ME]; around([o.x, o.y], Math.max(.85, fitS()), false); } },
    fit, zoom(s) { const o = spot[ME]; around(o, s, true); }, // 验收页里演示放大到头
    whole: () => isWhole(pz.aim(), fitS(), close),
  };
})();

// ---------- 传统吊线图（按「显示设置」画） ----------
const tr = s => TS.trad ? toHant(s) : s;
const cnYear = y => [...String(y)].map(d => '〇一二三四五六七八九'[d]).join('');
const vstep = size => Math.round(size * 1.12); // 竖排时一个字占的高
const vtext = (s, x, y, size, fill, weight) => [...s].map((ch, i) =>
  `<text x="${x}" y="${y + i * vstep(size)}" text-anchor="middle" font-size="${size}" fill="${fill}" font-weight="${weight || 400}">${esc(ch)}</text>`).join('');
// 竖排的名字和连线，屏幕上的吊线图、打印的书共用。o：UW 名字占的宽，RH 行高，spouse / years / call 显示哪些，f 繁简，c 颜色，nm 名字怎么写，tail 名字最下面补的话；fs / ss / ys 名字、配偶、生卒年的字号；
// rank 名字上面的「长子」「次女」，rh 排行横着写（字能大些）；mate 配偶怎么写
function hang(L, o) {
  const c = o.c, nm = o.nm || (p => p.name), dash = [], fs = o.fs || 20, ss = o.ss || 12, ys = o.ys || 9.5, yx = Math.round(ys * .6 * 2) / 2, rs = o.rs || ss, up = o.rank ? (o.rh ? rs + 5 : vstep(rs) * 2 + 2) : 0; let body = '', lines = '';
  Object.keys(L.pos).map(id => byId[id]).forEach(p => {
    const at = L.pos[p.id], sp = partnerOf(p), x = at.cx, y0 = at.y + up + fs - 2, t0 = o.f(nm(p)), rk = o.rank ? o.f(o.rank(p)) : '';
    if (rk) body += o.rh ? `<text x="${x}" y="${at.y + rs}" text-anchor="middle" font-size="${rs}" fill="${c.sub}">${rk}</text>` : vtext(rk, x, at.y + rs, rs, c.sub);
    body += vtext(t0, x, y0, fs, p.me && c.me ? c.me : p.rel && c.rel || c.ink, 600);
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
    if (o.call && !p.blank) { const t = o.f(callOf(p)); body += vtext(t, x, bottom + 18, ss, T.accent); bottom += 18 + t.length * vstep(ss) - 8; } // 称呼是「我」叫的，只在屏幕上写，不印
    const tail = o.tail && o.tail(p);
    if (tail) { body += tail(x, bottom + 16); bottom += 30; }
    at.bot = bottom + 6;
    body += `<rect class="node" data-id="${p.id}" x="${x - o.UW / 2}" y="${at.y}" width="${o.UW}" height="${at.bot - at.y}" fill="transparent" style="cursor:pointer"/>`;
    const ks = L.kids(p);
    if (ks.length) {
      const by = at.y + o.RH - (o.drop || 18), xs = ks.map(k => L.pos[k.id].cx);
      const l = `M${x},${bottom + 6}V${by}M${Math.min(x, ...xs)},${by}H${Math.max(x, ...xs)}` + ks.map(k => `M${L.pos[k.id].cx},${by}V${L.pos[k.id].y + 2}`).join('');
      if (c.rel && ks[0].rel) dash.push(l); else lines += l; // 屏幕上：女儿的子女用虚线、浅色
    }
  });
  return `<path d="${lines}" stroke="${c.line}" stroke-width="1.1" fill="none" shape-rendering="crispEdges"/>${dash.length ? `<path d="${dash.join('')}" stroke="${c.line}" stroke-width="1.1" stroke-dasharray="3 3" fill="none" shape-rendering="crispEdges"/>` : ''}` + body;
}
const C = (() => {
  // 字号都按 1:1 显示时定（名字 18、配偶 12），一打开就是 1:1；缩到看不清小字时（far）只留放大的名字
  const UW = 30, TOP = 96, RIGHT = 26, GX = 32, left = () => TS.band ? 50 : RIGHT; // 左边留出「几世 · 字辈」一栏，GX 是这一栏的正中
  let Y, pos, W, H, far = false;
  const head = () => clan() + '世系图', sub = () => (BOOK.hall ? BOOK.hall + ' · ' : '') + (byId[BOOK.root].g === 'm' && !byId[BOOK.root].blank ? `自始祖${byId[BOOK.root].name.slice(BOOK.sur.length)}公起` : '');
  function lay(gap, rank) {
    // 行高随显示项变：排行在名字上面，配偶、生卒年竖排在名字下面
    const kids = p => p.rel ? relKids(p) : [...fullKids(p).filter(k => TS.female || k.g === 'm'), ...(TS.wai && !rank ? relKids(p) : [])]; // 女儿的子女不入谱，只在屏幕上看，不印
    const ps = []; (function walk(p) { ps.push(p); kids(p).forEach(walk); })(byId[BOOK.root]);
    const long = Math.max(3, ...ps.map(p => p.name.length)), RH = 44 + long * 20 + (rank ? 28 : 0) + (TS.spouse ? 40 : 0) + (TS.sub === 'yr' ? 72 : TS.sub === 'call' && !rank ? 18 + 14 * Math.max(...ps.map(p => callOf(p).length)) : 0); // long：名字最长几个字
    const at = l => layoutTree({ unitW: () => UW, gap, rowH: RH, top: TOP, left: l, kids });
    let L = at(left()); const w = L.width - left() + RIGHT, pad = rank ? 0 : Math.max(0, (Math.max(head().length * 26 + 50, sub().length * 14 + 46) - w) / 2); // 人少的时候图很窄，两边补一样宽，标题才不会碰到边框
    if (pad) L = at(left() + pad);
    return { L, RH, rank, W: w + pad * 2, H: TOP + Math.max(maxGen(), ...ps.map(p => p.gen)) * RH + 10, big: Math.min(30, Math.max(18, Math.floor((RH - 44) / long / 1.12))) };
  }
  const svgG = $('#svgG'), gG = $('#gG');
  const pz = panZoom($('#svgC'), $('#gC'), id => openSheet(id), {
    least: () => fitS(), box: () => ({ x0: 0, y0: 0, x1: W, y1: H }),
    moved(st, put) { // 往右看的时候，「几世 · 字辈」跟着贴在屏幕左边，和直系、全族一样
      const d = Math.min(Math.max(0, -st.tx / st.s - 17), W - 80); put(svgG, st.tx + d * st.s, st.ty); if (gG.classList.contains('off') === !!d) gG.classList.toggle('off', !d); },
    scaled(s) { if (s < .75 !== far) { far = !far; paint(); } zoomKey(); },
    drawn(s) { gG.setAttribute('transform', `scale(${s})`); svgG.style.width = GX * 2 * s + 'px'; svgG.style.height = H * s + 'px'; },
  });
  function paint() { const d = draw(Y, far); $('#gC').innerHTML = d.main; gG.innerHTML = d.gens; }
  let close = 0;
  const fitS = () => { const vs = pz.size(); return pz.clamp(Math.min(1.3, vs.w / (W + 6), vs.h / (H + 8))); };
  // W、H 比图本身大时（打印），版框撑满整张纸，树放在正中
  function draw({ L, RH, rank, big, W: w, H: h }, far, W = w, H = h) {
    const dx = (W - w) / 2, dy = (H - h) / 2, print = !!rank;
    const body = `<g transform="translate(${dx},${dy})">` + hang(L, { UW, RH, spouse: TS.spouse && !far, years: TS.sub === 'yr' && !far, call: TS.sub === 'call' && !far && !print, rank: rank && rankOf, fs: far ? big : 18, ss: 12, ys: 10.5, f: tr, c: { ink: T.cInk, sub: T.cSub, line: T.cLine, me: print ? '' : T.accent, rel: print ? '' : T.cSub } }) + '</g>';
    // 版框：外线 + 一圈回纹 + 内线，四角压一个"回"字方块（导出 PDF 时就是这个样子）
    const hc = T.zibei;
    const band = (tf, len) => `<g transform="${tf}"><rect width="${len}" height="8" fill="url(#huiC)"/></g>`;
    const corner = (x, y) => `<rect x="${x}" y="${y}" width="12" height="12" fill="#f4eee2" stroke="${hc}" stroke-width="1"/><rect x="${x + 3.5}" y="${y + 3.5}" width="5" height="5" fill="none" stroke="${hc}" stroke-width="1"/>`;
    let deco = (print ? '' : `<rect x="2" y="2" width="${W - 4}" height="${H - 4}" class="sheetBg" fill="var(--sheet)" fill-opacity=".9"/>`) + `<defs><pattern id="huiC" patternUnits="userSpaceOnUse" width="12" height="8"><path d="M0 7.5H12M10 7.5V.5H2V5H7.5V3H4.5" fill="none" stroke="${hc}" stroke-width="1"/></pattern></defs>
      <rect x="2" y="2" width="${W - 4}" height="${H - 4}" fill="none" stroke="${hc}" stroke-width="1.6"/>
      <g opacity=".8">${band(`translate(16,5)`, W - 32)}${band(`translate(16,${H - 5}) scale(1,-1)`, W - 32)}
      ${band(`translate(5,${H - 16}) rotate(-90)`, H - 32)}${band(`translate(${W - 5},16) rotate(90)`, H - 32)}
      ${corner(3, 3)}${corner(W - 15, 3)}${corner(3, H - 15)}${corner(W - 15, H - 15)}</g>
      <rect x="17" y="17" width="${W - 34}" height="${H - 34}" fill="none" stroke="${hc}" stroke-width=".6"/>
      <text x="${W / 2}" y="${far ? 58 : 50}" text-anchor="middle" font-size="${far ? 30 : 20}" fill="${T.cTitle}" font-weight="600" letter-spacing="6">${esc(tr(head()))}</text>
      ${far ? '' : `<text x="${W / 2}" y="72" text-anchor="middle" font-size="12" fill="${T.cSub}" letter-spacing="2">${esc(tr(sub()))}</text>`}`;
    let gens = print ? '' : `<defs><linearGradient id="genG"><stop stop-color="var(--sheet)" stop-opacity=".985"/><stop offset="${((GX * 2 - 34) / (GX * 2 - 12)).toFixed(2)}" stop-color="var(--sheet)" stop-opacity=".985"/><stop offset="1" stop-color="var(--sheet)" stop-opacity="0"/></linearGradient></defs><path d="M17,17.5H${GX * 2 + 5}V${H - 17.5}H17z" fill="url(#genG)"/>`; // 底色只在贴到屏幕左边时出现
    if (TS.band) for (let i = 0; i < maxGen(); i++) {
      const y = TOP + i * RH + dy, n = tr(GEN[i] + '世'), z = far ? 18 : 12, y1 = y + (far ? 20 : 16);
      deco += `<line x1="17" x2="${W - 17}" y1="${y - 10}" y2="${y - 10}" stroke="${print ? '#e3d8c5' : T.rule}" stroke-width=".8"/>`;
      gens += vtext(n, GX, y1, z, print ? '#5e4f3d' : T.bandInk) + vtext(tr(zi(i + 1)), GX, y1 + n.length * vstep(z) + z * .6, z + 4, T.zibei, 600);
    }
    const main = deco + body;
    return print ? main + (TS.band ? `<g class="gens">${gens}</g>` : '') : { main, gens: TS.band ? gens : '' };
  }
  const render = () => { Y = lay(10); pos = Y.L.pos; W = Y.W; H = Y.H; paint(); };
  render();
  return {
    render() { render(); pz.settle(); },
    sheet(k) { // 印成一整张：k 是纸的长边比短边。留白摊进各家之间；人多、比高还宽的自动横放
      let y = lay(10, true); const wide = y.W > y.H, r = wide ? 1 / k : k, n = (y.W - RIGHT - left() + 10) / (UW + 10), want = y.H / r;
      if (n > 1 && want > y.W) y = lay(10 + Math.min(46, (want - y.W) / (n - 1)), true);
      const w = Math.max(y.W, y.H / r), h = w * r;
      return { w, h, wide, svg: draw(y, false, w, h).replaceAll('huiC', 'huiX'), mm: (short, long) => 18 * (wide ? long : short) / w }; }, // mm：印在这么大的纸上，名字有几毫米高
    near(anim) { // 定位：在这张图里放大到我和上下各一代
      const at = near3().all.map(p => pos[p.id]).filter(Boolean), xs = at.map(o => o.cx), m = UW / 2 + 18, vs = pz.size();
      const x0 = Math.min(...xs) - m, x1 = Math.max(...xs) + m, y0 = Math.min(...at.map(o => o.y)) - 14, y1 = Math.max(...at.map(o => o.bot)) + 14;
      close = Math.min(1.6, vs.w / (x1 - x0), vs.h / (y1 - y0)); pz.centerOn((x0 + x1) / 2, (y0 + y1) / 2, close, anim); },
    open() { // 一打开：装得下就整张看；装不下就按看得清的大小，从始祖往下看
      const vs = pz.size(), s = Math.min(vs.w / (W + 6), vs.h / (H + 8)); if (s >= 1) return this.fit(); close = 0;
      const x = W <= vs.w ? W / 2 : Math.min(Math.max(pos[BOOK.root].cx, vs.w / 2 - 4), W + 4 - vs.w / 2);
      pz.centerOn(x, vs.h / 2 - 4, 1); },
    fit(anim) { close = 0; pz.centerOn(W / 2, H / 2, fitS(), anim); },
    nudge: pz.nudge, pz, at: id => pos[id] && { x: pos[id].cx, y: (pos[id].y + pos[id].bot) / 2 },
    pan(id) { close = 0; pz.centerOn(pos[id].cx, pos[id].y + 130, 1.3, false); }, // 验收页里演示：放大看某个人那一片
    whole: () => isWhole(pz.aim(), fitS(), close),
  };
})();
let setMore = false; // 「更多」展开了没有，关掉弹框就收回去
function openSettings() {
  const sw = k => `<span class="sw2${TS[k] ? ' on' : ''}" data-set="${k}"></span>`;
  const seg = (k, opts) => `<span class="seg">${opts.map(([v, t]) => `<i data-set="${k}" data-v="${v}" class="${String(TS[k]) === v ? 'on' : ''}">${t}</i>`).join('')}</span>`;
  const row = (t, d, ctl) => `<div class="set-row"><div><b>${t}</b><span>${d}</span></div>${ctl}</div>`;
  const rows = `<div class="set-t">显示设置<small>直系、全族、吊线图一起变</small></div>
    <div class="set-row skins"><div><b>背景</b><span>只换你自己手机上的，所有页面一起变</span></div><p>${BGS.map(([k, t]) => `<i data-set="bg" data-v="${k}" class="bg-${k}${TS.bg === k ? ' on' : ''}"><em></em>${t}</i>`).join('')}</p></div>
    ${row('名字下面', '自动：每张图写合适的', seg('sub', [['auto', '自动'], ['call', '称呼'], ['yr', '生卒年']]))}
    ${row('亲戚', '姑姑一家、妈妈的娘家，画在「直系」里', sw('kin'))}
    ${row('兄弟排序', TS.order === 'dx' ? '老四、老二、老大、老三' : '老大、老二、老三、老四', seg('order', [['age', '从左到右'], ['dx', '兄东弟西']]))}
    <div class="lnk more1${setMore ? ' on' : ''}" data-act="setMore"><b>更多</b><span>${setMore ? '收起' : '祠堂、头像、配偶、字体等'}</span>${CHEV}</div>
    ${!setMore ? '' : row('祠堂', '祠堂里，从你往上显示几代', seg('ci', [['5', '五代'], ['8', '八代'], ['10', '十代'], ['0', '全部']]))
    + row('头像', '关掉后，卡片上只显示名字；吊线图不画头像', sw('photo'))
    + row('配偶', '关掉只看本族血亲，图更紧凑', sw('spouse'))
    + row('本族女儿', '姑奶奶、姑姑、妹妹、女儿等', sw('female'))
    + row('女儿的子女', '外孙、外甥这些，浅色画出，不算族谱人数', sw('wai'))
    + row('世代栏', '左边那条「几世 · 字辈」', sw('band'))
    + row('认领标记', '卡片上的绿勾、问号，和左上角的已认领人数', sw('seal'))
    + row('吊线图字体', '繁体更像老谱', seg('trad', [['true', '繁体'], ['false', '简体']]))}`;
  show(rows + btns(['完成', 'close', 1])); $('#mask').classList.add('clear'); // 后面不压暗，改了什么马上看得清
}

// ---------- 详情卡 ----------
const topKey = (act, pic, t, cls = '') => `<span class="topk ${cls}" data-act="${act}"><i>${pic}</i>${t}</span>`, markPic = k => `<img src="${DIR}mark-${k}.png" alt="">`; // 右上角的键，底下带字。在世的：账本、打电话，红底白线（pri）；过世的：账本、祠堂，不要底色，直接放彩图，祠堂就是树上那张
const homeBook = p => myBooks().find(b => b !== BOOK && !b.gift && b.P.some(q => q.name === p.name && (q.father || q.id === b.root))); // 他自己姓的那一本：点我的配偶，能直接打开他家的；在他家的谱里点我自己，能回我家的
function openSheet(id) {
  const p = byId[id], blood = isBlood(p), sp = partnerOf(p), hid = p.me ? false : p.priv, bare1 = !!(BOOK.gift || BOOK.ro);
  if (p.blank) return BOOK.ro ? undefined : p.me ? ACT.meFill() : p.rel ? ACT.kinAdd(id + ':fill') : openAdd(id, 'fill'); // 空位：直接补名字
  const born = hid ? '本人没公开' : birthOf(p);
  const cell = (t, v, wide, act, go) => `<div class="sh-cell${wide ? ' wide' : ''}${go ? ' go' : ''}"${act ? ` data-act="${act}"` : ''}><em>${t}</em>${v}</div>`;
  // 一屏放下，不用往下滑：世代、排行写在名字下面，账本、电话、祠堂放右上角，短的两样并排
  const place = wide => cell('籍贯', esc(areaText(homeOf(p))) || '未填写', wide), live = p.live && !p.d ? cell('现住址', hid ? '本人没公开' : esc(areaText(p.live)), true) : '';
  const tel = wide => cell('手机号', (p.me ? p.phone : mask(p.phone)) + (p.phone && hid ? '<small>没开放拨号</small>' : ''), wide); // 自己看自己是完整的；看别人打码
  const g = p.d && GRAVES[graveKey(id)];
  const after = p.d ? cell('墓地', g ? (g.dir >= 0 ? DIRS[g.dir] + ' · ' : '') + '可导航' : '去添加', false, 'grave:' + id, 1) + cell('立碑修墓', SV.done ? '已登记' : '登记', false, 'serve', 1) : '';
  const bio = p.bio ? `<div class="bio"><em>生平简介<b data-act="bioAll">展开全文</b><u data-act="bio:${id}">修改</u></em><p>${esc(p.bio)}</p></div>`
    : `<div class="lnk" data-act="bio:${id}"><b>生平简介</b><span>去填写</span><em>›</em></div>`;
  const kinBook = (p.me ? !blood : !!sp && sp.me) && !bare1 && homeBook(p), hers = kinBook ? `<div class="tr hers" data-act="book:${kinBook.k}"><i class="tm">${esc(kinBook.sur[0])}</i><div><b>${esc(clan(kinBook))}族谱</b><span>${ta(p)}家的${kinBook.hall ? ' · ' + esc(kinBook.hall) : ''} · ${heads(kinBook.P)} 人</span></div><em>切换</em></div>`
    : !p.me && sp && sp.me && !bare1 && !full2() ? `<div class="tr hers add1" data-act="newBook"><i class="tm">＋</i><div><b>${ta(p)}家的族谱</b><span>还没有，去建一本</span></div><em>新建</em></div>` : '';
  const edit = ['编辑', 'edit:' + id], wait = p.wait ? `<div class="note wait">${p.wait}改了，等${ta(p)}${/在世/.test(p.wait) ? '家里人' : '本人'}确认后生效</div>` : '';
  const says = BOOK.anon ? '' : own(p) ? '这是我' : p.me ? `这是${ta(p)}本人` : `${BOOK.gift && !BOOK.ro ? esc(byId[ME].name) : '我'}叫${ta(p)}「${esc(callOf(p))}」`, bare = !!(BOOK.gift || BOOK.ro); // bare：帮别人建的、只给看的，不能换头像、不能拨号
  const tops = bare ? '' : acTop(p) + (p.d ? ciTop(p) : p.phone && !p.me && !hid ? topKey('dial:' + id, icon('tel'), '打电话', 'pri') : ''), rank = blood ? rankOf(p) : '';
  const head = (st, more = []) => `<div class="sh-head"><div class="avw"${bare ? '' : ` data-act="face:${id}"`}>${hasPhoto(p) ? `<div class="av">${avatarSVG(p)}</div>` : `<div class="av" style="background:${p.d ? T.dead : (p.g === 'm' ? T.male : T.female)};color:${T.avInk}">${esc(p.name.slice(-1))}</div>`}${bare ? '' : `<i>${CAM}</i>`}</div>
    <div class="sh-who"><div class="sh-name">${esc(p.name)}${st ? `<small>${st}</small>` : ''}</div>${says ? `<div class="sh-st">${says}</div>` : ''}${more.length ? `<div class="sh-st">${more.filter(Boolean).map(t => `<i>${t}</i>`).join(' · ')}</div>` : ''}</div>${tops ? `<div class="tops">${tops}</div>` : ''}</div>`;
  const life = cell(p.d ? '生卒' : '出生日期', p.d ? (p.d === true && !p.dd ? `${birthOf(p)}（已故）` : `<i>${p.b ? birthOf(p) : '生年不详'} –</i> <i>${dated(p.d === true ? '' : p.d, p.dd, p.dl)}</i>`) : born, !!p.d, bare || hid ? '' : `edit:${id}:day`), mateCell = cell('配偶', sp ? esc(sp.name) : '未填写', p.rel && !!p.d), gens = [`${GEN[p.gen - 1]}世`, blood ? zi(p.gen) && zi(p.gen) + '字辈' : '配偶', rank];
  if (bare) return show(head(p.rel ? '亲戚' : p.d ? '已故' : '', p.rel ? [] : gens) + `<div class="sh-grid">${BOOK.gift ? cell('配偶', sp ? esc(sp.name) : '未填写', true) : life + mateCell}</div>${BOOK.ro ? '' : famLine(p)}` + (BOOK.ro ? btns(['完成', 'close', 1]) : btns(edit, ['完成', 'close', 1])));
  if (p.rel) { // 亲戚：不认领、不算世代，只看生卒、手机号、家人、生平简介
    show(head((p.d ? '已故 · ' : '') + '亲戚') + `<div class="sh-grid">${life}${isKid(p) ? tel() : mateCell}${p.phone && !p.d && !isKid(p) ? tel(true) : ''}</div>${famLine(p)}${bio}` + btns(edit, ['完成', 'close', 1])); return fitBio(); }
  show(head(p.d ? '已故' : p.claimed ? tick('yes') + '已认领' : isKid(p) ? '未成年' : tick('no') + '未认领', gens) + wait + newsRow(p) + hers + `
    <div class="sh-grid">${life}${p.d ? place() + mateCell + after : isKid(p) ? tel() + place(true) : mateCell + place() + tel()}${live}</div>
    ${famLine(p)}${bio}` + btns(edit, [`看${ta(p)}的直系`, 'focus:' + id], ...(canInvite(p) ? [[`邀请${ta(p)}认领`, 'invite:' + id, 1]] : [])));
  fitBio();
}
// 生平简介写多长都行（正式做的时候，输入框的 maxlength 要设成 -1，微信默认只让写 140 个字）：详情卡里先露三行，放得下的不出「展开全文」
function fitBio() { const e = $('#sheet .bio p'); if (e && e.scrollHeight <= e.clientHeight + 2) e.parentNode.classList.add('all'); moreBelow(); }
function closeSheet() { if (DRAFT) { bind(DRAFT.from); DRAFT = null; } spot = {}; setMore = false; A.light(''); ['#mask', '#sheet', '#mask2', '#dp'].forEach(s => $(s).classList.remove('on')); }
$('#mask').addEventListener('click', closeSheet);
$('#sheet').addEventListener('click', e => {
  const c = e.target.closest('[data-set]');
  if (c) { const k = c.dataset.set, v = c.dataset.v;
    TS[k] = v === undefined ? !TS[k] : v === 'true' ? true : v === 'false' ? false : v;
    if (k === 'bg') drawBg(); else redrawAll(); // 换背景不动图的位置和大小
    if (k === 'kin' && TS.kin && cur === 'A') A.fit(false);
    openSettings(); return; }
  if (e.target.closest('[data-done]')) { closeSheet(); return; }
  const m = e.target.closest('.mini[data-t]'); if (m) return toast('demo：' + m.dataset.t);
  const b = e.target.closest('.btn'); if (!b) return;
  if (!b.dataset.t) return;
  toast('demo：' + b.dataset.t);
});
let tt; function toast(s, up) { // up：放在顶部标签的下面，不遮住标签
  const t = $('#toast'); t.textContent = s; t.classList.toggle('up', !!up);
  t.style.top = up ? (only ? boxIn($('.nav .capsule'), $('#phone')) : boxIn($('#tab3'), $('#phone'))).bottom + 10 - $('#phone').clientTop + 'px' : ''; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200 + Math.max(0, s.length - 14) * 110); } // 字多的多停一会儿，看得完

// ---------- 弹层和动作：按钮写 data-act="名字:参数"，点了就调 ACT[名字](参数, 元素) ----------
// 弹框最高占屏幕六成：标题和最下面的按钮（.pin 的说明也算）固定，中间一段（.sbody）自己滚
let spot = {}; // 弹框开着时，每个弹框滚到了哪：点了里面的开关、去下一层再返回，都停在原来的位置
function show(html) {
  $('#mask').classList.remove('clear'); $('#toast').classList.remove('on'); const s = $('#sheet'), old = $('#sheet .sbody');
  if (old && s.classList.contains('on')) spot[s.dataset.t] = old.scrollTop;
  s.innerHTML = '<div class="grab"></div>' + html; s.classList.toggle('tall', /class="(poster|acpic|big-t ab)/.test(html)); // 有大图的、关于我们，弹框高一点
  const k = [...s.children].slice(1), b = document.createElement('div'); b.className = 'sbody';
  let i = 0, j = k.length; while (i < j && k[i].matches('.big-t,.big-s,.set-t,.sh-head')) i++; while (j > i && k[j - 1].matches('.sh-btns,.pin')) j--;
  if (j > i) { s.insertBefore(b, k[j] || null); b.append(...k.slice(i, j)); b.insertAdjacentHTML('afterend', '<div class="dn"><i data-act="down"><svg viewBox="0 0 16 16"><path d="M3.5 6l4.5 4.5L12.5 6"/></svg></i></div>'); }
  s.style.maxHeight = ''; const o = b.scrollHeight - b.clientHeight; if (o > 0 && o <= 28) s.style.maxHeight = 'none'; // 只差一点就全露出来，不为几个像素去滚
  s.dataset.t = i ? k[0].textContent : ''; b.scrollTop = spot[s.dataset.t] || 0; $('#mask').classList.add('on'); s.classList.add('on'); moreBelow();
}
function moreBelow() { const b = $('#sheet .sbody'); if (b) b.classList.toggle('more', b.scrollTop + b.clientHeight < b.scrollHeight - 4); } // 下面还有内容时，底边渐隐，露出向下的小箭头
['scroll', 'load'].forEach(t => $('#sheet').addEventListener(t, moreBelow, true));
const title = (t, sub) => `<div class="big-t">${t}</div>${sub ? `<div class="big-s">${sub}</div>` : ''}`;
const btns = (...b) => `<div class="sh-btns">${b.map(([t, act, pri, cls]) => `<div class="btn${pri ? ' pri' : ''}${cls ? ' ' + cls : ''}" data-act="${act}">${t}</div>`).join('')}</div>`;
const chips = (act, opts, on) => `<div class="chips">${opts.map(([v, t]) => `<span class="${(Array.isArray(on) ? on.includes(v) : on === v) ? 'on' : ''}" data-act="${act}:${v}">${t}</span>`).join('')}</div>`;
const field = (label, inner) => `<div class="fld"><label>${label}</label>${inner}</div>`;
const input = (id, v, ph, more = '') => `<input id="${id}" value="${esc(v || '')}" placeholder="${ph}" autocomplete="off" ${more}>`;
const val = id => { const e = $('#' + id); return e ? e.value.trim() : ''; };
const ACT = {};
// 把里面的一行滚到中间：只动弹框或页面里能滚的那一层。用 scrollIntoView 会连手机壳一起推上去，底下露白
const toMid = e => { let b = e && e.parentElement; while (b && !(b.scrollHeight > b.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(b).overflowY))) b = b.parentElement; if (b) b.scrollTop += e.getBoundingClientRect().top - b.getBoundingClientRect().top - (b.clientHeight - e.offsetHeight) / 2; };
ACT.down = () => { const b = $('#sheet .sbody'); b.scrollBy({ top: b.clientHeight * .8, behavior: 'smooth' }); };
$('#phone').addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const [k, ...a] = el.dataset.act.split(':'); ACT[k](a.join(':'), el);
});
ACT.close = () => closeSheet();
ACT.setMore = () => { setMore = !setMore; openSettings(); const b = $('#sheet .sbody'); if (setMore) b.scrollTop = $('#sheet .more1').getBoundingClientRect().top - b.getBoundingClientRect().top + b.scrollTop - 4; };
ACT.who = id => openSheet(id);
ACT.bioAll = (_, el) => { el.closest('.bio').classList.add('all'); moreBelow(); };
ACT.bio = id => { const p = byId[id]; show(title(own(p) ? '写写我自己' : `${esc(p.name)}的生平简介`, '经历、性格、做过的事，写多长都行') + `<textarea id="bioT" rows="10" placeholder="例如：哪年出生，在哪里读书做工，家里人都记得的一件事……">${esc(p.bio || '')}</textarea>` + btns(['返回', 'who:' + id], ['保存', 'bioSave:' + id, 1])); };
ACT.bioSave = id => { const p = byId[id], t = val('bioT'); if (t !== (p.bio || '')) { p.bio = t; } openSheet(id); toast('生平简介已保存' + tell(p)); };
ACT.toast = s => toast('demo：' + s);
ACT.focus = id => { closeSheet(); if (cur !== 'A' || tab !== 'tree') go('A'); A.setMode('focus', id, true); };

// ---------- 两个添加表单（本家、亲戚）共用：姓名旁边传头像，最下面填手机号，都可以不填 ----------
let FM = null; // 正开着的是哪张表单：AD 或 KA，头像和手机号先记在它身上，改别的选项重画时不丢
const CAM = '<svg viewBox="0 0 16 16"><path d="M1.5 5.2a1 1 0 0 1 1-1h2.3l1.1-1.7h4.2l1.1 1.7h2.3a1 1 0 0 1 1 1v7.3a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z"/><circle cx="8" cy="8.6" r="2.6"/></svg>';
const lite = () => !!BOOK.gift || AD.dir === 'me' && AD.gift; // 帮别人建：只填姓名和关系，生日、手机号、照片留给他自己
const nameRow = (S, inner) => { FM = S; if (lite()) return field('姓名', inner); return `<div class="nmrow">${field('姓名', inner)}<div class="fld"><label>头像</label><span class="upf${S.face ? ' on' : ''}" data-act="face">${S.face ? `<img src="${S.face}" alt="">` : CAM}</span></div></div>`; };
const telRow = (S, tip) => S.dead || lite() ? '' : field('手机号（可以不填）', input('fTel', S.tel, '11 位手机号', 'inputmode="tel" maxlength="13"') + `<small>${tip}</small>`);
const keepTel = () => { if ($('#fTel')) FM.tel = val('fTel'); };
const telOf = S => S.dead ? '' : S.tel.replace(/[\s-]/g, '');
const telBad = S => { const t = telOf(S), who = t && [...P, ...REL].find(p => p.phone === t && p.id !== S.id); // 只收手机号，粘贴进来带空格、横线的也认
  return !t ? '' : !/^1[3-9]\d{9}$/.test(t) ? '手机号没填对，应该是 11 位' : who ? `这个号码已经是${own(who) ? '你' : who.name}的了` : ''; };
const extra = S => ({ ...(S.face ? { face: S.face, photo: true } : {}), ...(telOf(S) ? { phone: telOf(S) } : {}) });
// 选好的照片裁成正方形，偏上取景，脸不容易被切掉
function square(url, ok) { const im = new Image(); im.onerror = () => toast('这张图打不开，换一张试试');
  im.onload = () => { const n = Math.min(im.width, im.height), c = document.createElement('canvas'); c.width = c.height = 240; c.getContext('2d').drawImage(im, (im.width - n) / 2, (im.height - n) * .3, n, n, 0, 0, 240, 240); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .85)); }; im.src = url; }
ACT.face = (id, _, after = openSheet) => { pickFor = us => square(us[0].url, f => { // 不带 id：正在填的表单；带 id：详情卡里点头像换
    if (!id) { keepTel(); FM.face = f; return FM.again(); }
    const p = byId[id]; p.face = f; p.photo = true; C.render(); A.sync(); renderFeed(); renderMe(); after(id); toast('头像换好了' + tell(p)); }); ACT.pick('one'); };

// ---------- 添加家人：上父母，下子女，左右兄弟姐妹和配偶 ----------
const AD = { target: null, next: '', from: '', dir: '', rel: '', mine: '', gift: false, dead: false, pre: '', pos: null, page: null, face: '', tel: '', b: {}, e: {}, again: () => drawForm(val('fName')) }; // mine = 我还没填、先加孩子时，我是爸爸还是妈妈；gift = 正在填帮别人建的第一步。给谁加、next = ＋ 夹在两人中间时右边那位、from = 从谁的详情卡点进来的（加完回到他的「家人」）、点的哪个 ＋、pos = 自己选的长幼、page = 正对着哪页老谱录入
const refStrip = () => AD.page === null ? '' : `<div class="ref" data-act="pageView:${AD.page}">${pageImg(AD.page)}<span>对着第 ${AD.page + 1} 页录入，点图可放大</span></div>`;
const relOpts = () => {
  const t = byId[AD.target];
  if (AD.dir === 'me') return [['m', '男'], ['f', '女']].filter(o => !t || !t.g || t.g === o[0]); // 加爱人、孩子时已经知道的，不再问
  const mate = t.g ? [['spouse', mateName(t)]] : [['wife', '妻子'], ['husb', '丈夫']], dad = byId[t.father], has = g => dad && [dad, partnerOf(dad)].some(x => x && !x.blank && x.g === g);
  return { fill: [['fill', t.call]], up: [['father', '父亲'], ['mother', '母亲']].filter((o, i) => !has('mf'[i])), mate, down: [['son', '儿子'], ['dau', '女儿']] }[AD.dir]
    || [['obro', '哥哥'], ['osis', '姐姐'], ['ybro', '弟弟'], ['ysis', '妹妹'], ...(AD.dir !== 'sib' && noMate(t) ? mate : [])]; // 左右一样；sib 是详情卡里的「兄弟姐妹」
};
const nextMate = S => { const q = byId[S.next]; return q && q.g && noMate(q) ? q : null; }; // 夹在两人中间的 ＋，也能给右边那位加配偶，选中时 rel = 'mate:那位的 id'
const goal = S => S.rel.startsWith('mate:') ? [byId[S.rel.slice(5)], 'spouse'] : [byId[S === KA ? KA.to : AD.target], S.rel];
const put = (rel, t, o, pos) => t.rel || t.g === 'f' && !SIB[rel] && REL_G[rel] && rel !== 'father' ? addKin(rel, t, o, pos).id : addPerson(rel, t, o, pos); // 亲戚的家人、女儿的孩子算亲戚
// 表单标题下面一行：四个方向各加谁，正在加的那个标红
const guide = t => { const k = { up: 0, down: 1, left: 2, right: 2 }[AD.dir]; if (k === undefined || AD.from) return '';
  const a = [canAdd(t, 'up') ? '上面父母' : '', canAdd(t, 'down') ? '下面子女' : '', '左右兄弟姐妹' + (noMate(t) ? '、' + mateName(t) : '')].map((x, i) => x && i === k ? `<b>${x}</b>` : x).filter(Boolean);
  return a.length > 1 ? a.join(' · ') : ''; };
// 长幼顺序：加孩子、加兄弟姐妹、编辑时用同一个下拉框，选他真实排老几，到老十五（男女一起排）。填了年份就按年份排，没填就自己选。S 是哪张表单（AD、KA、ED），S.pos 是自己选的老几
// posIn：ks = 跟谁排，lo 到 hi = 跟选的「哥哥」「弟弟」对得上的位置，near = 没填年份时先放哪，t = 给谁加的，me = 改的是谁
const posIn = S => {
  if (S === ED) { const me = byId[ED.id], all = sibsOf(me), ks = all.filter(k => k !== me); return { ks, lo: 0, hi: ks.length, near: Math.max(0, all.indexOf(me)), me }; }
  const t = byId[S === KA ? KA.to : AD.target], side = SIB[S.rel], sibs = side ? sibsOf(t) : [], ks = side ? sibs.length ? sibs : [t] : !t ? [] : S === KA ? KA.grp === 'kid' ? rkOf(t) : [] : AD.dir === 'down' ? fullKids(t) : [], i = ks.indexOf(t);
  return { ks, side, t, lo: side === 'young' ? i + 1 : 0, hi: side === 'old' ? i : ks.length, near: side === 'young' ? i + 1 : side === 'old' ? i : ks.length };
};
const refNs = S => { const { ks, me, near } = posIn(S), ns = nthsOf(ks); if (!me) return ns; // 改老几时跟谁比：往前改，本来比他小的还是比他小；前面空着位置的人往后改，跟着他数的人一起往后
  const back = S.pos > nthNo(me), gap = nthGap(me); let set = false; return ns.map((x, j) => { if (j < near) return x; set = set || !!ks[j].nth; return !back || gap && !set ? Infinity : x; }); };
const kidPos = (S, y) => { const { ks, lo, hi, near } = posIn(S), up = ks.findIndex(k => k.b > y), b = up < 0 ? ks.length : up; // 插到第几位：自己选的看老几，没选的看年份
  if (S.pos === null) return !y || S === ED && y === byId[ED.id].b ? near : Math.min(hi, Math.max(lo, b));
  const n = refNs(S).filter(x => x < S.pos).length, a = y ? ks.reduce((r, k, i) => k.b && k.b < y ? i + 1 : r, 0) : 0, l = Math.max(lo, a), h = y ? Math.min(hi, b) : hi;
  return l > h ? Math.min(hi, Math.max(lo, n)) : Math.min(h, Math.max(l, n)); };
const kidNth = (S, y) => { if (S.pos !== null) return S.pos; const { ks, side, me, near } = posIn(S), i = kidPos(S, y), ns = nthsOf(ks), a = ns[i - 1] || 0; // 显示成老几
  return me && i === near ? nthNo(me) : side === 'old' && ns[i] > a + 1 ? ns[i] - 1 : a + 1; };
const nthOut = (S, y) => { const n = kidNth(S, y); return S.pos !== null || n !== (nthsOf(posIn(S).ks)[kidPos(S, y) - 1] || 0) + 1 ? n : undefined; }; // 存到人身上：接着往下数就能数出来的不存
const posNm = k => own(k) ? '我' : k.blank ? k.call : esc(k.name.slice(surOf(k.name).length));
const posSay = S => { const { ks } = posIn(S), i = kidPos(S, +S.b.y); return [ks[i - 1] && `比${posNm(ks[i - 1])}小`, ks[i] && `比${posNm(ks[i])}大`].filter(Boolean).join('，'); }; // 标题右边的小字：挨着的两位是谁
const posPush = S => { if (S.pos === null) return ''; const { ks, me } = posIn(S), i = kidPos(S, +S.b.y), was = nthsOf(ks), now = nthsOf([...ks.slice(0, i), { nth: S.pos }, ...ks.slice(i)]); now.splice(i, 1); // 选的位置有人了：说清楚谁往后让
  const up = ks.map((k, j) => [k, now[j], me ? nthNo(k) : was[j]]).filter(([, a, b]) => a > b); const m = up.find(x => own(x[0])) || up.length === 1 && up[0]; return m ? `${posNm(m[0])}改成${posName(m[1])}` : up.length ? `${posNm(up[0][0])}等 ${up.length} 人往后排` : ''; }; // 有我就只说我
const posField = S => { const { ks, side, me } = posIn(S), kid = S === KA ? KA.grp === 'kid' : S === AD && AD.dir === 'down', n = kidNth(S, +S.b.y); if (!me && !side && !(kid && (ks.length || !lite()))) return '';
  return field(`长幼顺序<em id="fPosT">${posSay(S)}</em>`, `<select id="fPos" onchange="ACT.addPos(this.value)">${n ? '' : '<option value="">没填</option>'}${[...Array(Math.max(15, n, ...nthsOf(ks).map(x => x + 1))).keys()].map(i => `<option value="${i + 1}"${i + 1 === n ? ' selected' : ''}>${posName(i + 1)}</option>`).join('')}</select><small id="fPosN">${posPush(S)}</small>`); };
const posBad = (S, y) => { if (!y || S === ED && S.pos === null) return ''; // 选的大小、老几和年份对不上：跟所有兄弟姐妹都比一遍，中间隔着没填年份的也算
  const { ks } = posIn(S), i = kidPos(S, y), up = ks.slice(0, i).find(k => k.b > y), dn = ks.slice(i).find(k => k.b && k.b < y), w = up || dn;
  if (w) return `${y} 年生的比${own(w) ? '你' : w.name}${up ? '大' : '小'}，${SIB[S.rel] && S.pos === null ? `请选「${REL_N[FLIP[S.rel]]}」` : '请重选长幼顺序'}`; if (S.pos === null) return '';
  const ns = nthsOf(ks), a = ks[i - 1], b = ks[i], bad = a && ns[i - 1] >= S.pos ? a : b && b.nth && b.nth < S.pos ? b : null;
  return bad ? `${y} 年生的比${own(bad) ? '你' : bad.name}${bad === a ? '小' : '大'}，请重选长幼顺序` : ''; };
// 本家的人自动带出姓和字辈
const namePre = rel => {
  if (AD.dir === 'me') return AD.target ? BOOK.sur + zi(byId[AD.target].gen) : '';
  if (['spouse', 'wife', 'husb', 'mother'].includes(rel) || !rel || rel.startsWith('mate:')) return '';
  const t = byId[AD.target]; if (AD.dir === 'down' && (t.g || AD.mine) !== 'm') return ''; // 孩子随父亲姓
  const gen = t.gen + (AD.dir === 'down' ? 1 : AD.dir === 'up' ? -1 : 0);
  return (t.blank ? BOOK.sur : surOf(t.name)) + zi(gen);
};
const clearTip = () => { const t = $('#addTip'), ph = $('#phone'); if (t.offsetTop + t.offsetHeight > ph.clientHeight - $('#sheet').offsetHeight - 6) t.classList.remove('on'); }; // 提示会被表单盖住的，收起来
function openAdd(id, dir, next = '', from = '') { // dir：up / down / left / right 是四边的 ＋；sib、mate 是详情卡里的「兄弟姐妹」「配偶」；fill 补「待补」的名字
  A.light(from ? '' : dir + ':' + id);
  const p = byId[id], grp = { up: 'par', down: 'kid', left: 'side', right: 'side' }[dir];
  if (grp && (p.rel || dir === 'down' && p.g === 'f')) { if (dir === 'down' && famBook(p, false)) return ACT.fam(id); ACT.kinAdd(`${id}:${grp}`); KA.plus = true; KA.next = next; KA.again(); return clearTip(); }
  Object.assign(AD, { target: id, next, from, dir, same: '', dead: false, pos: null, face: '', tel: '', mine: '', gift: false, b: dayOf(), e: dayOf() });
  const o = relOpts();
  AD.rel = o.length === 1 ? o[0][0] : ''; AD.pre = namePre(AD.rel); drawForm(AD.pre);
  clearTip();
}
function drawForm(name) {
  const t = byId[AD.dir === 'down' && AD.from || AD.target], o = relOpts(), me = AD.dir === 'me', fill = AD.dir === 'fill', name0 = p => own(p) ? '我' : esc(p.blank ? p.call : p.name), whose = me ? '' : name0(t), q = nextMate(AD), sib = SIB[AD.rel];
  show(title(me ? AD.gift ? '先写他本人' : AD.target ? '补上我自己' : '添加我自己' : fill ? `补上${whose}的名字` : o.length === 1 ? `添加${whose}的${o[0][1]}` : q ? '添加同辈的家人' : `添加${whose}的${addWhat(t, AD.dir)}`, me ? AD.gift ? '建好以后送给他' : '' : guide(t)) + refStrip()
    + (sib && !t.father ? '<div class="note">上面会先给父亲留个位置，名字以后再补。</div>' : AD.rel === 'father' && !AD.from ? '<div class="note">加好父亲，点他左边或右边的 ＋ 就能加母亲。</div>' : AD.rel === 'mother' && !t.father ? '<div class="note">旁边会先给父亲留个位置，名字以后再补。</div>' : '')
    + (o.length > 1 ? field(me ? '性别' : `是${q ? whose : ta(t)}的`, chips('addRel', o, AD.rel)) : '') + (q ? field(`是${name0(q)}的`, chips('addRel', [['mate:' + q.id, mateName(q)]], AD.rel)) : '')
    + posField(AD)
    + (AD.dir === 'down' && !t.g ? field('我是', chips('addMine', [['m', '爸爸'], ['f', '妈妈']], AD.mine)) : '')
    + nameRow(AD, input('fName', name, '请输入姓名', 'maxlength="6"') + (AD.pre ? `<small>已带出${AD.pre.length > BOOK.sur.length ? '姓和字辈，补上后面的字' : '姓，补上名字'}就行</small>` : ''))
    + (lite() ? '' : dayRow('b', '出生日期（可以不填）'))
    + (me || lite() ? '' : field('是否在世', chips('addD', [['0', '在世'], ['1', '已故']], AD.dead ? '1' : '0')) + (AD.dead ? dayRow('e', '去世日期（可以不填）') : '')) + (me && AD.gift ? '<div class="note">只填姓名和关系。生日、手机号、照片，留给他自己填。</div>' : '')
    + (me ? '' : telRow(AD, '填了的话，本人用这个手机号登录就能直接认领'))
    + btns(AD.from ? ['返回', 'fam:' + AD.from] : ['取消', 'close'], [fill || me && AD.target ? '保存' : me && AD.gift ? '开始建' : '添加', 'addSave', 1]));
}
ACT.addRel = v => { keepTel(); const old = AD.pre, n = val('fName'); AD.rel = v; AD.pos = null; AD.pre = namePre(v); drawForm(!n || n === old ? AD.pre : n); };
ACT.addMine = v => { keepTel(); const old = AD.pre, n = val('fName'); AD.mine = v; AD.pre = namePre(AD.rel); drawForm(!n || n === old ? AD.pre : n); };
const REL_N = { obro: '哥哥', osis: '姐姐', ybro: '弟弟', ysis: '妹妹' };
const FLIP = { obro: 'ybro', osis: 'ysis', ybro: 'obro', ysis: 'osis' };
ACT.addPos = v => { FM === ED ? keepEd() : keepTel(); FM.pos = +v || null; const { ks, t, side } = posIn(FM), n = side ? nthsOf(ks)[ks.indexOf(t)] : 0; // 两处永远对得上：
  if (side === 'old' && t.nth && FM.pos > n || side === 'young' && FM.pos && FM.pos <= n) FM.rel = FLIP[FM.rel]; // 选的数比他还靠前，「弟弟」就变「哥哥」；「哥哥」选得靠后，是他往后让，只有他自己的老几已经定过，才变「弟弟」
  FM.again(); };
const yearMoved = () => { const e = $('#fPos'); if (!e) return; e.value = kidNth(FM, +FM.b.y) || ''; $('#fPosT').textContent = posSay(FM); $('#fPosN').textContent = posPush(FM); }; // 选了年份，长幼跟着变
ACT.addTo = a => { const [id, dir, from] = a.split(':'); openAdd(id, dir, '', from); };
ACT.addD = v => { keepTel(); AD.dead = v === '1'; AD.again(); };
const sibBad = (t, rel, y) => { const old = SIB[rel] === 'old'; return SIB[rel] && y && t.b && (old ? y > t.b : y < t.b) ? `${y} 年生的比${own(t) ? '你' : t.name}${old ? '小' : '大'}，请选「${{ obro: '弟弟', osis: '妹妹', ybro: '哥哥', ysis: '姐姐' }[rel]}」` : ''; }; // 选的大小和年份对不上
// 年份和家里人对得上：孩子不能比父母还大；父母去世以后不会再有孩子（父亲去世第二年还可能有遗腹子）；当了父母、结了婚的不会还没成年
const upsOf = p => { const d = byId[p.father || p.rp]; return d ? [d, partnerOf(d)].filter(Boolean) : []; }, kidsOfAll = p => { const h = kidHost(p) || p; return [...fullKids(h), ...rkOf(h)]; };
const around = S => { if (S === ED) { const p = byId[ED.id]; return [upsOf(p), kidsOfAll(p), !!partnerOf(p)]; } // 这张表单里的人：上面是谁、下面有谁、有没有配偶
  const [t, rel] = goal(S); if (!t) return [[], [], false]; if (rel === 'fill' || S.dir === 'me') return [upsOf(t), kidsOfAll(t), !!partnerOf(t)];
  return SIB[rel] ? [upsOf(t), [], false] : rel === 'son' || rel === 'dau' ? [[t, partnerOf(t)].filter(Boolean), [], false] : rel === 'father' || rel === 'mother' ? [rel === 'father' && byId[t.father || t.rp] ? upsOf(byId[t.father || t.rp]) : [], sibsOf(t).length ? sibsOf(t) : [t], true] : [[], kidsOfAll(t), true]; };
const yearBad = S => { const y = +S.b.y || 0, d = S.dead ? +S.e.y || 0 : 0, [ups, kids, mate] = around(S), nm = p => own(p) ? '你' : p.name, end = '，看看是不是选错了';
  for (const q of ups) if (y && q.b && y <= q.b) return `${nm(q)}是 ${q.b} 年生的，孩子不会是 ${y} 年生${end}`; else if (y && q.d > 1 && y > q.d + (q.g === 'm' ? 1 : 0)) return `${nm(q)} ${q.d} 年就去世了，孩子不会是 ${y} 年生${end}`;
  for (const k of kids) if (k.b && y && k.b <= y) return `${nm(k)}是 ${k.b} 年生的，父母不会是 ${y} 年生${end}`; else if (k.b && d && k.b > d + 1) return `${nm(k)}是 ${k.b} 年生的，父母不会 ${d} 年就去世${end}`;
  return y && !S.dead && new Date().getFullYear() - y < 18 && (mate || kids.length) ? `${y} 年生的还没成年，不会已经有${kids.length ? '孩子' : '配偶'}${end}` : ''; };
// 名字已经有了：好几个人一起录，最容易把同一个人录两遍。先问一句，不是同一个人就接着加
const twin = (S, name, go) => { const [t] = goal(S), p = S.same === name || S.dir === 'me' && !S.target ? null : [...P, ...REL].find(x => x !== t && !x.blank && x.name === name); if (!p) return false;
  keepTel(); FM = S; S.twin = [name, go]; show(title(`已经有一位${esc(name)}`, own(p) ? '就是你自己' : [callOf(p), p.b ? `${p.d || !p.priv ? p.b + ' 年生' : ''}` : ''].filter(Boolean).join(' · ')) + dots('是同一个人，就不用再加了', '只是同名，可以接着加') + btns(['只是同名', 'twinNo'], ['是同一个人', 'who:' + p.id, 1])); return true; };
ACT.twinNo = () => { const S = FM, [name, go] = S.twin; S.same = name; S === KA ? drawKin(name) : drawForm(name); ACT[go](); };
// 补上「待补」的人：填了年份，在兄弟姐妹里重新排，叫法跟着变
const fillIn = (p, o) => recall(() => { Object.assign(p, o, { blank: false }); resort(p); });
ACT.addSave = () => {
  const name = val('fName'), y = AD.b.y;
  if (!AD.rel) return toast(AD.dir === 'me' ? '请选一下性别' : '请先选是谁');
  if (AD.dir === 'down' && !byId[AD.target].g && !AD.mine) return toast('请选一下你是爸爸还是妈妈');
  if (name.length < 2 || name === AD.pre) return toast('请把姓名填完整');
  const off = dayBad(AD); if (off) return toast(off);
  let [t, rel] = goal(AD); const sib = SIB[rel], hadDad = !!t && !!t.father, pos = posIn(AD).ks.length ? kidPos(AD, +y) : undefined;
  const wrong = sibBad(t, rel, +y) || posBad(AD, +y) || yearBad(AD); if (wrong) return toast(wrong);
  keepTel(); const bad = telBad(AD); if (bad) return toast(bad);
  if (twin(AD, name, 'addSave')) return;
  const o = { name, ...dayOut(AD), ...extra(AD), nth: nthOut(AD, +y) };
  if (AD.dir === 'me') return AD.target ? fillMe(o) : AD.gift ? giftMake(o) : createBook(o);
  if (rel === 'wife' || rel === 'husb') { t.g = rel === 'wife' ? 'm' : 'f'; rel = 'spouse'; } else if (AD.mine) t.g = AD.mine; // 我还没填，从这里先知道性别
  const fill = AD.dir === 'fill', id = fill ? t.id : put(rel, t, o, pos), hole = sib && !hadDad ? '，上面给父亲留了位置' : rel === 'mother' && !hadDad ? '，旁边给父亲留了位置' : '';
  if (fill) { fillIn(t, o); learnSur(); }
  if (DRAFT) return draftDone(id);
  const seen = tab === 'tree' && cur === 'A'; // 在吊线图或动态里点开详情加的，加完还留在原来那页
  closeSheet(); C.render();
  const more = seen ? A.added(id) : (A.reset(), A.inited = false, updateNav(), '');
  toast(`${fill ? '已补上' : '已添加'}：${name}（${nthCall(byId[id])}）${more || hole}`, tab === 'tree');
  if (AD.from) ACT.fam(AD.from + ':' + id); // 从详情卡加的，回到「家人」，接着加
};
let addN = 0;
const REL_G = { father: 'm', obro: 'm', ybro: 'm', son: 'm', osis: 'f', ysis: 'f', dau: 'f' };
const SIB = { obro: 'old', osis: 'old', ybro: 'young', ysis: 'young' }; // 哥哥姐姐排在左边，弟弟妹妹排在右边
function addPerson(rel, t, o, pos) { // pos = 排在第几个孩子的位置
  if (rel === 'father' && t.father) { fillIn(byId[t.father], o); learnSur(); return t.father; } // 父亲原来是「待补」，直接补上
  if ((SIB[rel] || rel === 'mother') && !t.father) addPerson('father', t, { name: '待补', blank: true }); // 还没有父亲：先占个位置，兄弟姐妹、母亲才连得起来
  if (rel === 'mother') { t = byId[t.father]; rel = 'spouse'; }
  const p = Object.assign({ id: 'n' + (++addN), photo: false, added: true, g: REL_G[rel] || (t.g === 'm' ? 'f' : 'm') }, o);
  let before = null; // 插到哪位兄弟姐妹前面，决定长幼
  if (rel === 'father') { // 往上加一世：后面所有人的世代顺延，字辈跟着人走
    [...P, ...REL].forEach(x => { x.gen++; }); p.gen = 1; t.father = p.id; BOOK.root = p.id; BOOK.off++;
  } else if (rel === 'spouse') { p.gen = t.gen; t.spouse = p.id; if (p.g === 'f') fullKids(t).forEach(k => { k.mother = k.mother || p.id; });
  } else {
    const dad = SIB[rel] ? byId[t.father] : t, mom = partnerOf(dad);
    if (SIB[rel] && pos === undefined) { // 兄弟姐妹没说排第几：知道年份的按年份排，不知道的挨着他放；哥哥姐姐总在他前面，弟弟妹妹总在他后面
      const ks = fullKids(dad), i = ks.indexOf(t), y = o.b ? ks.findIndex(k => k.b > o.b) : -1, old = SIB[rel] === 'old';
      pos = !o.b ? (old ? i : i + 1) : old ? Math.min(y < 0 ? i : y, i) : Math.max(y < 0 ? ks.length : y, i + 1);
    }
    before = fullKids(dad)[pos] || null;
    p.father = dad.id; if (mom) p.mother = mom.id; p.gen = dad.gen + 1;
  }
  P.splice(before ? P.indexOf(before) : P.length, 0, p); byId[p.id] = p; p.call = kin(p); learnSur(); return p.id;
}
// 新加的人我该怎么叫：从"我"往上找共同祖先，u = 我往上几代，d = 再往下几代
const KIN = { '0,1': ['儿子', '女儿'], '0,2': ['孙子', '孙女'], '0,3': ['曾孙', '曾孙女'], '1,0': ['爸爸'], '2,0': ['爷爷'], '3,0': ['太爷爷'], '4,0': ['高祖父'], '5,0': ['天祖父'],
  '1,2': ['侄子', '侄女'], '1,3': ['侄孙', '侄孙女'], '2,3': ['堂侄', '堂侄女'], '3,4': ['堂侄', '堂侄女'], '2,4': ['堂侄孙', '堂侄孙女'], '3,5': ['堂侄孙', '堂侄孙女'] };
// 比我（或我那一支的长辈）大 / 小：亲兄弟姐妹看左右，隔房的看出生年份；都不知道就不猜
const KIN_AGE = { '1,1': ['哥哥', '姐姐', '弟弟', '妹妹', '兄弟', '姐妹'], '2,1': ['伯伯', '姑姑', '叔叔', '姑姑', '叔伯', '姑姑'], '2,2': ['堂哥', '堂姐', '堂弟', '堂妹', '堂兄弟', '堂姐妹'],
  '3,1': ['伯爷爷', '姑奶奶', '叔爷爷', '姑奶奶', '叔伯爷爷', '姑奶奶'], '3,2': ['堂伯', '堂姑', '堂叔', '堂姑', '堂叔伯', '堂姑'], '3,3': ['堂哥', '堂姐', '堂弟', '堂妹', '堂兄弟', '堂姐妹'] };
// 我是嫁进来的、女婿：爱人和自己的孩子照实叫，公婆、岳父母、爱人的兄弟姐妹有专门的叫法，其他人前面加「丈夫的」「妻子的」
const KIN_LAW = { m: { '1,0': ['岳父'], '1,1': ['大舅子', '大姨子', '小舅子', '小姨子'] }, f: { '1,0': ['公公'], '1,1': ['大伯子', '大姑子', '小叔子', '小姑子'] } };
function kin(p) {
  const i = p.g === 'm' ? 0 : 1;
  const self = byId[ME], pre = isBlood(self) ? '' : self.g === 'm' ? '妻子的' : '丈夫的'; // 我在这本里是女婿 / 儿媳：从爱人那边算
  if (!isBlood(p)) { const b = partnerOf(p), c = b.call.replace(pre, ''); return b.me ? (i ? '妻子' : '丈夫') : KIN_SP[c] ? (b.call === c ? '' : pre) + KIN_SP[c] : b.call + '的' + (i ? '妻子' : '丈夫'); }
  const up = []; for (let x = bloodOf(self); x; x = byId[x.father]) up.push(x);
  let d = 0, x = p; while (!up.includes(x)) { x = byId[x.father]; d++; }
  const u = up.indexOf(x), k = u + ',' + d;
  if (pre && k === '0,0') return i ? '妻子' : '丈夫';
  const law = pre && KIN_LAW[self.g][k];
  if (law && !law[1]) return law[0];
  if (KIN[k]) return (u ? pre : '') + (KIN[k][i] || KIN[k][0]);
  if (KIN_AGE[k]) {
    const same = up[u - d], all = d === 1 ? fullKids(x) : [], old = p.b && same.b ? p.b < same.b : d === 1 ? all.indexOf(p) < all.indexOf(same) : null;
    return law && old !== null ? law[(old ? 0 : 2) + i] : pre + KIN_AGE[k][(old === null ? 4 : old ? 0 : 2) + i];
  }
  return pre + (d < u ? '本家长辈' : d > u ? '本家晚辈' : '本家' + (i ? '姐妹' : '兄弟'));
}
// ---------- 添加家人：详情卡里只有一行，点了再选父母、兄弟姐妹、配偶还是子女 ----------
// 本家的人加进族谱；女儿的孩子、媳妇和女婿那边的父母兄弟姐妹、亲戚的家人，都算亲戚，一层层点下去想录几层都行
const kidHost = p => p.rel ? REL.find(x => x.spouse === p.id) || p : isBlood(p) ? p : partnerOf(p); // 夫妻的孩子记在谁名下
// 这边在另一本族谱里已经有了（比如妻子的娘家就是许氏那本），不重复录，直接过去看
const famBook = (p, up) => p.rel ? null : Object.values(BOOKS).find(b => { const x = b !== BOOK && b.byId[p.id]; return x && !x.rel && (!!x.father || b.root === x.id) === up; });
// 四类家人，每类 { t 叫什么, ps 已经有谁, add 点了加谁（加不了就空着）, book 已经在哪本族谱里 }
function famRows(p) {
  const blood = isBlood(p), dad = byId[blood ? p.father : p.rp], sp = partnerOf(p), h = kidHost(p), own = !h.rel && h.g === 'm';
  const to = (t, dir) => `addTo:${t.id}:${dir}:${p.id}`, kinTo = (t, grp) => `kinAdd:${t.id}:${grp}:${p.id}`;
  const par = [dad, dad && partnerOf(dad)].filter(x => x && !x.blank), home = !blood && famBook(p, true), away = !own && famBook(h, false);
  return [...(home ? [{ t: p.g === 'f' ? '娘家' : '父母家', book: home }] : [
      { t: '父母', ps: par, add: par.length > 1 ? '' : blood ? to(p, 'up') : dad && !dad.rel ? dad.blank ? 'who:' + dad.id : noMate(dad) ? to(dad, 'mate') : '' : kinTo(p, 'par') },
      { t: '兄弟姐妹', ps: dad ? (blood ? fullKids(dad) : rkOf(dad)).filter(x => x !== p && !x.blank) : [], add: blood ? to(p, 'sib') : kinTo(p, 'sib') }]),
    { t: mateName(p), ps: sp ? [sp] : [], add: noMate(p) ? (p.rel ? kinTo(p, 'mate') : to(p, 'mate')) : '' },
    away ? { t: '子女', book: away } : { t: '子女', ps: (own ? fullKids(h) : rkOf(h)).filter(x => !x.blank), add: isKid(p) ? '' : own ? to(h, 'down') : kinTo(h, 'kid') },
  ].filter(x => x.book || x.add || x.ps.length);
}
const famLine = p => { const can = famRows(p).filter(x => x.add).map(x => x.t); // 右边写着还能加哪几类
  return `<div class="lnk" data-act="fam:${p.id}"><b class="${can.length ? 'red' : ''}">${can.length ? '＋ 添加家人' : '家人'}</b><span>${can.join('、')}</span><em>›</em></div>`; };
ACT.fam = a => { const [id, fresh] = a.split(':'), p = byId[id], rows = famRows(p); // fresh：刚加的人，名字标红
  show(title(`${own(p) ? '我' : esc(p.name)}的家人`, rows.some(x => x.add) ? `要给${own(p) ? '自己' : ta(p)}加哪一类？` : '') + rows.map(x => `<div class="kr${x.add || x.book ? '' : ' full'}" ${x.add || x.book ? `data-act="${x.add || 'book:' + x.book.k}"` : ''}><em>${x.t}</em><div>${(x.ps || []).map(q => `<span class="${q.id === fresh ? 'on' : ''}" data-act="who:${q.id}">${esc(q.name)}</span>`).join('')}</div>${x.add ? '<u>＋ 添加</u>' : x.book ? `<u>${clan(x.book)}族谱 ›</u>` : ''}</div>`).join('')
    + btns(['返回', 'who:' + id], ['完成', 'close', 1])); };
function redrawAll() { // 显示设置改了：三张图一起变，正看着的重新取景，没看着的等切过去再取景
  drawBg();
  C.render(); C.inited = tab === 'tree' && cur === 'C'; if (C.inited) C.open();
  if (tab === 'tree' && cur === 'A') A.redraw(); else treeSync();
}
function treeSync() { A.sync(); if (tab !== 'tree' || cur !== 'A') A.inited = false; }
const KA = { to: '', next: '', plus: false, from: '', grp: '', rel: '', dead: false, pre: '', pos: null, face: '', tel: '', b: {}, e: {}, again: () => drawKin(val('kName')) }; // 给谁加、next 同 AD、plus = 从树上的 ＋ 点进来的、从谁的详情卡点进来的、加哪一类、具体是谁
const kaOpts = () => { const t = byId[KA.to], dad = byId[t.rp], has = g => dad && [dad, partnerOf(dad)].some(x => x && !x.blank && x.g === g);
  const sib = [['obro', '哥哥'], ['osis', '姐姐'], ['ybro', '弟弟'], ['ysis', '妹妹']];
  return { side: [...sib, ...(noMate(t) ? [['spouse', mateName(t)]] : [])], sib, kid: [['son', '儿子'], ['dau', '女儿']], par: [['father', '父亲'], ['mother', '母亲']].filter(o => !has(REL_G[o[0]] || 'f')),
    mate: [['spouse', t.g === 'm' ? '妻子' : '丈夫']], fill: [['fill', t.call]] }[KA.grp]; };
const kaPre = () => { const t = byId[KA.to], m = partnerOf(t); // 姓先带出来：孩子随父亲，外公、舅舅、姨随妈妈
  if (KA.grp === 'kid') { const f = t.g === 'm' ? t : m; return f && !f.blank ? surOf(f.name) : ''; }
  if (KA.grp === 'fill') return surOf((rkOf(t)[0] || t).name);
  return SIB[KA.rel] || KA.grp === 'sib' || KA.rel === 'father' ? surOf(t.name) : ''; };
ACT.kinAdd = a => { const [to, grp, from = ''] = a.split(':'); Object.assign(KA, { to, grp, from, same: '', next: '', plus: false, rel: '', dead: false, pos: null, face: '', tel: '', b: dayOf(), e: dayOf() }); const o = kaOpts(); if (o.length === 1) KA.rel = o[0][0]; KA.pre = kaPre(); drawKin(KA.pre); };
function drawKin(name) {
  const t = byId[KA.grp === 'kid' && KA.from || KA.to], o = kaOpts(), name0 = p => own(p) ? '我' : esc(p.blank ? p.call : p.name), whose = name0(t), q = nextMate(KA);
  show(title(KA.grp === 'fill' ? `补上${whose}的名字` : o.length === 1 ? `添加${whose}的${o[0][1]}` : q ? '添加同辈的家人' : `添加${whose}的${{ kid: '子女', par: '父母', sib: '兄弟姐妹', side: addWhat(t, 'left') }[KA.grp]}`, '算亲戚，不计入族谱人数')
    + (o.length > 1 ? field(`是${q ? whose : ta(t)}的`, chips('kaRel', o, KA.rel)) : '') + (q ? field(`是${name0(q)}的`, chips('kaRel', [['mate:' + q.id, mateName(q)]], KA.rel)) : '') + posField(KA) + nameRow(KA, input('kName', name, '请输入姓名', 'maxlength="6"'))
    + (lite() ? '' : dayRow('b', '出生日期（可以不填）')) + (lite() ? '' : field('是否在世', chips('kaD', [['0', '在世'], ['1', '已故']], KA.dead ? '1' : '0')) + (KA.dead ? dayRow('e', '去世日期（可以不填）') : '')) + telRow(KA, '填了的话，在详情里点一下就能拨号')
    + btns(KA.from ? ['返回', 'fam:' + KA.from] : ['取消', 'close'], [KA.grp === 'fill' ? '保存' : '添加', 'kinSave', 1]));
}
ACT.kaRel = v => { keepTel(); const old = KA.pre, n = val('kName'); KA.rel = v; KA.pos = null; KA.pre = kaPre(); drawKin(!n || n === old ? KA.pre : n); };
ACT.kaD = v => { keepTel(); KA.dead = v === '1'; KA.again(); };
ACT.kinSave = () => {
  const name = val('kName'), y = +KA.b.y || 0;
  if (!KA.rel) return toast('请先选是谁');
  const [t, rel] = goal(KA);
  if (name.length < 2 || name === KA.pre) return toast('请把姓名填完整');
  const off = dayBad(KA); if (off) return toast(off);
  keepTel(); const bad = sibBad(t, rel, y) || posBad(KA, y) || yearBad(KA) || telBad(KA), pos = posIn(KA).ks.length ? kidPos(KA, y) : undefined; if (bad) return toast(bad);
  if (twin(KA, name, 'kinSave')) return;
  const o = { name, ...dayOut(KA), ...extra(KA), nth: nthOut(KA, y) };
  const p = KA.grp === 'fill' ? (fillIn(t, o), t) : byId[KA.grp === 'kid' || t.rel || !KA.next ? addKin(rel, t, o, pos).id : addPerson(rel, t, o, 0)];
  if (KA.plus) { closeSheet(); C.render(); return toast(`已添加：${name}（${nthCall(p)}）${A.added(p.id)}`, true); } // 从树上加的：画面跟到他那里
  treeSync(); KA.from ? ACT.fam(KA.from + ':' + p.id) : openSheet(p.id); toast(`已添加：${name}（${nthCall(p)}）${A.hidden(p)}`, tab === 'tree');
};
function addKin(rel, t, o, pos) {
  const dad = byId[t.rp], up = rel === 'father' || rel === 'mother';
  if (up && dad && dad.blank && rel === 'father') { fillIn(dad, o); return dad; } // 外公原来是「待补」，直接补上
  if (SIB[rel] && !dad) addKin('father', t, { name: '待补', blank: true }); // 还没有外公，先占个位置，舅舅、姨才连得起来
  const p = Object.assign({ id: 'k' + (++addN), rel: true, photo: false, added: true, g: REL_G[rel] || (rel === 'mother' || t.g === 'm' ? 'f' : 'm') }, o), host = byId[t.rp];
  const put = (q, near) => { // 按出生年份排长幼，不知道年份的按说的大小挨着放
    const ks = rkOf(q), i = pos ?? (p.b ? ks.findIndex(k => k.b > p.b) : near); q.rk = q.rk || []; q.rk.splice(i < 0 ? ks.length : i, 0, p.id); p.rp = q.id; p.gen = q.gen + 1; };
  REL.push(p); byId[p.id] = p;
  if (rel === 'spouse') { p.gen = t.gen; t.spouse = p.id; p.call = kinSp(t);
  } else if (up) {
    if (host) { p.gen = host.gen; host.spouse = p.id; } else { p.gen = t.gen - 1; p.line = true; p.via = t.id; p.rk = [t.id]; t.rp = p.id; }
    p.call = host && t.rel && !t.line && host.via !== t.id ? kinSp(host) : kinUp(t, p.g);
  } else if (SIB[rel]) { const i = host.rk.indexOf(t.id); put(host, SIB[rel] === 'old' ? i : i + 1); p.call = kidCall(host, p);
  } else { put(t, -1); p.call = kidCall(t, p); }
  return p;
}
// 外公的孩子从妈妈那边叫，舅妈的兄弟从舅妈那边叫；其他的跟着父母叫
function kidCall(q, p) { const c = q.line && rkOf(q).find(k => k !== p && (k.id === q.via || k.line || !k.rel)); return c ? kinSib(c, p) : kinKid(q, p); }
// 亲戚怎么叫：表里有的用表里的，没有的就照实说，比如「表哥的儿子」
const COUSIN = ['表哥', '表姐', '表弟', '表妹', '表兄弟', '表姐妹'];
const REL_KID = { 姑姑: COUSIN, 舅舅: COUSIN, 姨妈: COUSIN, 堂姑: COUSIN, 表叔: COUSIN, 表姑: COUSIN, 外甥: ['外甥孙', '外甥孙女'], 外甥女: ['外甥孙', '外甥孙女'], 姑奶奶: ['表叔', '表姑'], 我: ['儿子', '女儿'], 女儿: ['外孙', '外孙女'], 孙女: ['曾外孙', '曾外孙女'], 外孙: ['曾外孙', '曾外孙女'], 外孙女: ['曾外孙', '曾外孙女'], 侄女: ['侄外孙', '侄外孙女'] };
[['姐姐 妹妹 姐妹', '外甥'], ['堂姐 堂妹 堂姐妹', '堂外甥'], ['表哥 表弟 表兄弟', '表侄'], ['表姐 表妹 表姐妹', '表外甥']].forEach(([ks, v]) => ks.split(' ').forEach(k => { REL_KID[k] = [v, v + '女']; }));
Object.assign(KIN_SP, { 舅舅: '舅妈', 姨妈: '姨父', 外公: '外婆', 外婆: '外公', 太外公: '太外婆', 表哥: '表嫂', 表弟: '表弟媳', 表姐: '表姐夫', 表妹: '表妹夫', 外甥: '外甥媳', 外甥女: '外甥女婿', 外孙: '外孙媳', 外孙女: '外孙女婿', 表叔: '表婶', 表姑: '表姑父', 表侄: '表侄媳', 表侄女: '表侄女婿', 堂外甥: '堂外甥媳', 堂外甥女: '堂外甥女婿', 表外甥: '表外甥媳', 表外甥女: '表外甥女婿' });
const kinPre = () => { const s = byId[ME]; return isBlood(s) ? '' : s.g === 'm' ? '妻子的' : '丈夫的'; };
const kinBase = q => { const c = q.call.startsWith(kinPre()) ? q.call.slice(kinPre().length) : q.call; return { 岳父: '爸爸', 公公: '爸爸', 岳母: '妈妈', 婆婆: '妈妈', 大舅子: '哥哥', 大伯子: '哥哥', 小舅子: '弟弟', 小叔子: '弟弟', 大姨子: '姐姐', 大姑子: '姐姐', 小姨子: '妹妹', 小姑子: '妹妹' }[c] || c; };
const kinSay = (hit, q, word) => hit ? (q.me ? '' : kinPre()) + hit : `${q.call}的${word}`;
const kinSp = q => kinSay(KIN_SP[kinBase(q)], q, q.g === 'm' ? '妻子' : '丈夫');
const kinUp = (q, g) => kinSay(({ 妈妈: ['外公', '外婆'], 我: ['爸爸', '妈妈'], 外公: ['太外公', '太外婆'] }[kinBase(q)] || [])[g === 'm' ? 0 : 1], q, g === 'm' ? '父亲' : '母亲');
function kinSib(q, p) { const ks = byId[p.rp].rk, w = (ks.indexOf(p.id) < ks.indexOf(q.id) ? ['哥哥', '姐姐'] : ['弟弟', '妹妹'])[p.g === 'm' ? 0 : 1];
  return kinBase(q) === '妈妈' ? kinPre() + (p.g === 'm' ? '舅舅' : '姨妈') : q.me ? w : `${q.call}的${w}`; }
function kinKid(q, p) { const i = p.g === 'm' ? 0 : 1, k = REL_KID[kinBase(q)], me = bloodOf(byId[ME]);
  return kinSay(k === COUSIN ? k[(p.b && me.b ? (p.b < me.b ? 0 : 2) : 4) + i] : k && k[i], q, i ? '女儿' : '儿子'); }

// ---------- 多本族谱：点最上面的名字，弹框里切换或新建 ----------
const bookSub = b => { if (b.gift) return giftSub(b); const m = b.byId[b.me], w = !m.father && m.id !== b.root && b.P.find(x => x.spouse === m.id);
  return [w && `${w.g === 'f' ? '妻子' : '丈夫'}${esc(w.name)}家`, esc(b.hall), heads(b.P) + ' 人'].filter(Boolean).join(' · '); };
ACT.books = v => { if (solo() || !v && tab !== 'tree' && tab !== 'feed') return; // 「我的」、新建页最上面不是谱名，点了不弹
  show(title('切换族谱') + `<div class="books">${myBooks().map(b => `<div class="tr${b === BOOK ? ' cur' : ''}" data-act="${b === BOOK ? 'close' : 'book:' + b.k}"><i class="tm">${esc((b.sur || '家')[0])}</i><div><b>${esc(clan(b))}族谱</b><span>${bookSub(b)}</span></div><em>${b === BOOK ? '正在看' : '切换'}</em></div>`).join('')}
    ${full2() ? '<div class="tr add" data-act="giftNew">＋ 帮别人建一本</div><div class="note mid">自己家、爱人家都有了，一个人最多两本</div>' : '<div class="tr add" data-act="newBook">＋ 新建族谱</div>'}${HIS ? '<div class="tr add quiet" data-act="hisEnd">演示到这里，回到张志远的手机</div>' : ''}</div>`); };
const full2 = () => myBooks().filter(b => !b.gift && !b.ro).length > 1; // 自己家一本、爱人家一本，满了
ACT.newBook = () => setTab('new');
const meForm = o => { Object.assign(AD, { target: null, next: '', from: '', dir: 'me', same: '', rel: '', mine: '', gift: false, dead: false, pre: '', pos: null, face: '', tel: '', b: dayOf(), e: dayOf() }, o); drawForm(AD.pre); };
ACT.newMe = () => { AD.page = null; meForm(); };
// 新建页：中间是「我」，四边和树上的 ＋ 一样，点哪边就先加哪边的家人
function renderNew() {
  const p = (d, t) => `<div class="pl ${d}" data-act="newSide:${d}"><i>＋</i><b>${t}</b></div>`;
  $('#newbook').innerHTML = `${title('从你自己开始', '建一本家里的族谱，先加谁都行')}
    <div class="star">${p('up', '父母')}${p('left', '兄弟姐妹<br>配偶')}<div class="first" data-act="newMe"><em>＋</em><b>添加我自己</b></div>${p('right', '兄弟姐妹<br>配偶')}${p('down', '子女')}</div>
    <div class="peek" data-act="introPeek:new">${demoPic()}<div><b>看看示例族谱</b><span>建好就是这个样子</span></div><em>›</em></div>
    ${mine1() ? '<div class="big-s">家里已经有人建了？让他发个邀请给你</div>' : '<div class="lend1" data-act="find">家里已经有人建了？查一下 ›</div>'}
    <div class="lend1" data-act="giftNew">帮别人建一本，建好送给他 ›</div>${mine1() ? '' : giftRows()}
    ${HIS ? '<div class="tr add quiet" data-act="hisEnd">演示到这里，回到张志远的手机</div>' : ''}`;
}
function newBook(k, o, more) {
  const me = Object.assign({ id: 'n' + (++addN), gen: 1, call: '我', me: true, claimed: true, photo: false, added: true, phone: '13853672716' }, o);
  return { k, sur: me.blank ? '' : surOf(me.name), hall: '', zb: [], off: 0, root: me.id, me: me.id, by: me.id, P: [me], byId: { [me.id]: me }, pages: [], rel: [], his: !!HIS, ...more };
}
function makeBook(k, o, more) { BOOKS[k] = newBook(k, o, more); go('A'); useBook(k); A.setMode('focus', ME, false); }
function createBook(o) { if (HIS) HIS = o.name; makeBook('b' + (++addN), { ...o, g: AD.rel }); toast('建好了，点四边的 ＋ 加家人'); }
// 先加家人：「我」先留一张虚线的「待补」卡片。存在 DRAFT 里，填完保存了才算建好，取消就当没发生
let DRAFT = null;
ACT.newSide = (dir, _, k = 'b' + (++addN)) => { DRAFT = { from: BOOK, b: newBook(k, { name: '待补', blank: true, claimed: false, g: '' }) }; bind(DRAFT.b); AD.page = null; openAdd(ME, dir); };
function draftDone(id) {
  const { from, b } = DRAFT; bind(from); DRAFT = null; BOOKS[b.k] = b; go('A'); useBook(b.k); A.setMode('focus', ME, false);
  toast(`已添加：${byId[id].name}（${byId[id].call}）。点「待补」填上自己`, true);
}
ACT.meFill = () => { const me = byId[ME]; meForm({ target: ME, rel: me.g || '', pre: BOOK.sur + zi(me.gen) }); };
function fillMe(o) {
  const me = byId[ME], seen = tab === 'tree' && cur === 'A';
  Object.assign(me, o, { g: me.g || AD.rel, blank: false, claimed: true }); resort(me); learnSur();
  [false, true].forEach(sp => P.forEach(p => { if (p.added && p !== me && isBlood(p) !== sp) p.call = kin(p); })); // 知道我哪年生的了，堂兄弟谁大谁小重新算；爱人的叫法跟着本人，后算
  closeSheet(); C.render(); if (seen) A.added(ME); else { A.reset(); A.inited = false; updateNav(); }
  if (tab === 'me') renderMe(); toast('填好了', tab === 'tree');
}
// 这本姓什么：第一位填了名字的本家人姓什么就是什么
function learnSur() { const q = !BOOK.sur && P.find(p => !p.blank && isBlood(p)); if (!q) return; BOOK.sur = surOf(q.name); if (BOOK.bk && BOOK.bk.title === '我家族谱') BOOK.bk.title = clan() + '族谱'; }
function bind(b) { BOOK = b; b.gone = b.gone || {}; P = b.P; REL = b.rel; byId = b.byId; ME = b.me; PAGES = b.pages; }
let HOME = 'zhang'; // 自己的、最后看的那本：从帮别人建的、示例谱里退出来，回到这本
function useBook(k) {
  const all = cur === 'A' && A.mode === 'all';
  bind(BOOKS[k]); AD.page = null; if (!BOOK.gift && !BOOK.ro) HOME = k; bars();
  C.render(); C.inited = false; A.reset(); A.inited = cur === 'A' && tab === 'tree'; // 没显示出来的，等看到时再取景
  if (all) A.setMode('all', null, false, ME);
  if (cur === 'C') { C.open(); C.inited = tab === 'tree'; }
  updateNav(); drawTodo();
}
ACT.book = k => { if (tab === 'tree') setOnly(false); useBook(k); setTab(BOOK.gift ? 'tree' : tab); }; // 在哪一页切的，切完还在哪一页

// ---------- 推荐给朋友：发个介绍，或者先帮他建好再送给他 ----------
// 帮别人建的那本：b.gift = { sent 发出去没有 }，中间那位是他本人；他收下以后归他，我这边就没有了，也不算在我的两本里
// b.ro 只给看：'gift' 他点开卡片看到的，'join' 家人点开邀请卡片看到的（edit.js），'intro' 介绍里的示例谱。HIS：演示正走到朋友的手机上
let HIS = '';
const SELF = () => HIS || BOOKS.zhang.byId[BOOKS.zhang.me].name;
const myBooks = () => Object.values(BOOKS).filter(b => b.ro !== 'intro' && !!b.his === !!HIS);
const gifts = () => myBooks().filter(b => b.gift);
const mine1 = () => myBooks().some(b => !b.gift); // 有没有自己的族谱
const goHome = () => mine1() ? ACT.book(HOME) : setTab('new'); // 回到自己那本，还没有就回新建页
const giftNow = () => { const g = gifts(), n = g.filter(b => !b.gift.sent).length; return n ? `${n} 本还没送出` : g.length ? `${g.length} 本等着收下` : ''; }; // 「我的」里那一行右边的字
const giftSub = b => `帮${esc(b.byId[b.me].name)}建的 · ${heads(b.P)} 人 · ${b.gift.sent ? '等' + (b.byId[b.me].g === 'm' ? '他' : '她') + '收下' : '还没送出'}`;
const solo = () => tab === 'tree' ? !!(BOOK.gift || BOOK.ro) : tab === 'new' && !mine1(); // 只做这一件事的页面：收起底栏，左上角返回；还没有族谱时，新建页就是第一页，没有返回
function bars() { // 上下两条跟着变
  const on = solo(), ph = $('#phone'); ph.classList.toggle('full', ['book', 'call', 'note', 'xing', 'hall', 'acct'].includes(tab) || on); ph.classList.toggle('lend', tab === 'tree' && on); ph.classList.toggle('look', tab === 'tree' && !!BOOK.ro); ph.classList.toggle('start', tab === 'new');
  $('#ttl').classList.toggle('sw', !on && (tab === 'tree' || tab === 'feed')); // 小箭头只跟着能切换的谱名
  drawStrip();
}
const dots = (...a) => `<ul class="dots">${a.map(t => `<li>${t}</li>`).join('')}</ul>`;
// 微信里那张分享卡片的样子。图上只画树的样子，不写名字；中间盖那一姓的印，介绍自己时盖我们的 logo
const shareCard = (t, seal) => `<div class="share"><svg viewBox="0 0 100 80"><rect width="100" height="80" fill="#f1e9da"/><path d="M0 80V68Q20 57 38 65T76 61T100 66V80Z" fill="#d9cdb8" opacity=".6"/><path d="M50 21V29M24 38V29H76V38M50 29V38M24 50V57M15 64V57H33V64" fill="none" stroke="#b5a58f"/><g fill="#fffbf3" stroke="#ddcfb7" stroke-width=".7">${[[43, 7], [17, 37], [69, 37], [9, 62], [27, 62]].map(([x, y]) => `<rect x="${x}" y="${y}" width="14" height="14" rx="2.5"/><path d="M${x + .4},${y + 8.5}V${y + 2.5}a2.1,2.1 0 0,1 2.1,-2.1h9a2.1,2.1 0 0,1 2.1,2.1v6Z" fill="#e4d9c6" stroke="none"/>`).join('')}</g>${seal ? `<rect x="41" y="36" width="18" height="18" rx="2.5" fill="#a33a2c"/><text x="50" y="49" text-anchor="middle" font-size="11" font-weight="600" fill="#f6efe2">${esc(seal)}</text>` : logo('x="36" y="30" width="28" height="28"')}</svg><div><b>${t.replace(/(\S氏)?族谱，?/g, '<i>$&</i>')}</b><span>${logo()}${NAME} · 小程序</span></div></div>`;
const INTRO = '一家人一起修的族谱，来建一本你家的';
const giftRows = () => gifts().map(b => `<div class="tr" data-act="book:${b.k}"><i class="tm">${esc(b.sur[0])}</i><div><b>${esc(clan(b))}族谱</b><span>${giftSub(b)}</span></div><em>打开</em></div>`).join('');
ACT.recom = () => show(title('推荐给朋友') + `<div class="rows"><div class="bigrow" data-act="intro"><b>发个介绍给他</b><span>他先看示例，再建自己家的</span></div><div class="bigrow" data-act="giftNew"><b>先帮他建好，再送给他</b><span>你填姓名和关系，他点开接着用</span></div></div>`
  + giftRows() + btns(['取消', 'close']));
ACT.intro = () => show(title('发个介绍给他') + shareCard(INTRO) + dots('他看到的是示例，人物都是虚构的', '你家的谱不会发出去')
  + `<div class="lnk" data-act="introPeek"><b>看看他点开是什么样</b><span></span><em>›</em></div>` + btns(['返回', 'recom'], ['发给他', 'toast:打开微信，选要发给谁', 1]));
// 微信右上角的「···」是微信自己的菜单，每一页都有。正式做的时候每个页面写上 onShareAppMessage，里面就会出现「发送给朋友」；发出去的固定是下面这张介绍卡片，不带当前页，自家的真谱不会被转走。demo 里仿一个给人看
ACT.wx = () => { splashOff(); show(title('微信的菜单', '点右上角「···」弹出来的，是微信自己的') + '<div class="rows"><div class="bigrow" data-act="wxSend"><b>发送给朋友</b><span>发到群里，或者发给一个人</span></div></div>' + btns(['取消', 'close'])); };
ACT.wxSend = () => show(title('发到群里是这样') + shareCard(INTRO) + dots('在哪一页点，发出去的都是这一张', '他先看到首页，再看示例族谱', '你家的谱不会发出去')
  + '<div class="lnk" data-act="wxOpen"><b>看看他点开是什么样</b><span></span><em>›</em></div>' + btns(['返回', 'wx'], ['选一个群发送', 'toast:打开微信，选要发到哪个群', 1]));
ACT.wxOpen = () => { his('朋友'); ACT.introPeek(); splash(); };
let peekBy = ''; // 示例从哪点开的：new 新建页，空的是「推荐给朋友」里看他点开的样子
const toNew = () => { if (mine1()) useBook(HOME); setTab('new'); };
ACT.introPeek = by => { peekBy = by || ''; if (!BOOKS.demo) BOOKS.demo = demoBook(); useBook('demo'); setTab('tree'); if (cur !== 'A') go('A'); };
ACT.introGo = () => { if (!HIS && !peekBy) his('朋友'); toNew(); };
ACT.giftNew = () => { AD.page = null; meForm({ gift: true }); };
function giftMake(o, k = 'b' + (++addN)) { makeBook(k, { name: o.name, g: AD.rel, claimed: false, phone: '' }, { gift: { sent: false } }); toast(`点四边的 ＋，加${o.name}的家人`); }
ACT.giftSend = () => { const m = byId[ME], w = ta(m); show(title(`送给${esc(m.name)}`) + shareCard(`${SELF()}帮你建好了一本${esc(clan())}族谱`, BOOK.sur[0])
  + dots(`${w}收下以后，这本归${w}管，你这边就没有了`, '30 天没人收，自动删掉')
  + `<div class="lnk" data-act="giftPeek"><b>看看${w}点开是什么样</b><span></span><em>›</em></div><div class="lnk" data-act="giftOff"><b>不送了，删掉这本</b><span></span><em>›</em></div>` + btns(['取消', 'close'], [`发给${w}`, 'giftGo', 1])); };
ACT.giftGo = () => { BOOK.gift.sent = true; closeSheet(); drawStrip(); toast('demo：打开微信，选要发给谁'); };
ACT.giftOff = () => show(title('删掉这本族谱？', '删了就找不回来了') + btns(['先不删', 'giftSend'], ['删掉', 'giftOff2', 1]));
ACT.giftOff2 = () => { const k = BOOK.k; delete BOOKS[k]; goHome(); toast('已删掉'); };
ACT.giftPeek = () => { BOOK.ro = 'gift'; useBook(BOOK.k); setTab('tree'); if (cur !== 'A') go('A'); };
ACT.giftNo = () => toast(`demo：会告诉${SELF()}，发错人了`);
ACT.giftYes = () => show(title('收下这本族谱', '用手机号登录，换了手机也找得到') + dots('收下以后归你管，名字都能改、能删', `${SELF()}不会再看到这本`) + btns(['再看看', 'close'], ['手机号一键登录', 'giftTake', 1]));
ACT.giftTake = () => { const m = byId[ME], from = SELF(); his(GOT = m.name); Object.values(BOOKS).forEach(b => { if (b.his && b !== BOOK) delete BOOKS[b.k]; }); Object.assign(m, { claimed: true, phone: '13800138000' });
  Object.assign(BOOK, { gift: null, ro: '', his: true, by: ME, born: '12 月 24 日', feed: [{ day: '今天', items: [{ by: ME, time: '刚刚', text: `收下了${from}帮忙建的族谱`, seal: true }] }] });
  useBook(BOOK.k); setTab('tree'); toast('收下了，这本归你了。点 ＋ 接着加', true); };
// 还没有族谱的人，用手机号查家人录过他没有：查到直接进那本，人也认领好；已经有族谱的早就登录过了，不用查
ACT.find = () => show(title('看看家里有没有建过', '家人填过你的手机号，就能直接进那本') + btns(['取消', 'close'], ['手机号一键登录', 'findGo', 1]));
ACT.findGo = () => { const b = BOOKS.found = foundBook(); his(b.byId[b.me].name); go('A'); useBook('found'); A.setMode('focus', ME, false); setTab('tree'); toast('找到了，是你堂哥陈磊建的', true); };
ACT.findNo = () => show(title('没查到你的手机号', '家人可能还没加你，或者没填手机号') + dots('问问家人，让他发个邀请给你', '家里还没人建，就从你自己开始') + btns(['知道了', 'close', 1]));
// 演示走到朋友的手机上：他只看得到自己的族谱和订单
let KEEP = null, GOT = ''; // GOT：收下了我建的那本的人
function his(name) { if (!HIS) { KEEP = ORDERS; ORDERS = []; } HIS = name; }
function hisOff() { if (!HIS) return; ORDERS = KEEP; HIS = ''; if (BOOK.his || BOOK.ro) useBook('zhang'); Object.values(BOOKS).forEach(b => { if (b.his) delete BOOKS[b.k]; }); if (!BOOKS[HOME]) HOME = 'zhang'; GOT = ''; }
ACT.hisEnd = () => { const t = GOT; hisOff(); setTab('tree'); if (t) toast(`${t}收下以后，那本就不在你这边了`, true); };
// 左上角的返回：做书的回到原来那页；帮别人建的先存着；看朋友那边、看家人点开卡片的，回到刚才的弹框；从新建页看示例的，回新建页
ACT.bkBack = () => {
  if (tab === 'book') return setTab(BK.from);
  if (tab === 'acct') { if (ACC.me) return setTab('me'); setTab(SUB.acct || 'tree'); return openSheet(ACC.id); } // 从「我的」进来的回「我的」，从谁的详情进来的回到谁的详情
  if (SUB[tab]) return setTab(SUB[tab]);
  if (BOOK.ro === 'join') { const { anon, me } = BOOK; ACT.book(HOME); return anon ? ACT.inviteAll() : ACT.invite(me); }
  if (BOOK.ro === 'gift') { BOOK.ro = ''; useBook(BOOK.k); return ACT.giftSend(); }
  if (BOOK.ro) { if (!mine1() || peekBy) return toNew(); ACT.book(HOME); setTab('me'); return ACT.intro(); }
  const n = byId[ME].name; goHome(); toast(`帮${n}建的先存着了，${mine1() ? '在「切换族谱」里' : '在这一页下面'}`, mine1());
};
// 示例谱（虚构），系统预设，只能看：介绍里发出去的、新建页上看到的，都是它。demoPic 是新建页上的小图
const demoPic = () => { const c = (x, y, n, f, me) => `<rect x="${x}" y="${y}" width="21" height="23" rx="2.5" fill="#fffbf3" stroke="${me ? T.accent : '#ddcfb7'}" stroke-width="${me ? 1.2 : .7}"/><path d="M${x + .6},${y + 14}V${y + 2.5}a1.9,1.9 0 0,1 1.9,-1.9H${x + 18.5}a1.9,1.9 0 0,1 1.9,1.9V${y + 14}Z" fill="${f ? '#ead9cd' : '#d6dbd6'}"/><path d="M${x + 4.6},${y + 14}c0,-3.2 2.4,-4.6 5.9,-4.6s5.9,1.4 5.9,4.6Z" fill="${f ? T.female : T.male}"/><circle cx="${x + 10.5}" cy="${y + 6}" r="3.1" fill="${f ? T.female : T.male}"/><text x="${x + 10.5}" y="${y + 20.4}" text-anchor="middle" font-size="5.5" font-weight="600" fill="${T.name}">${n}</text>`;
  return `<svg viewBox="0 0 164 116"><path d="M79 15H85M82 15V28H47V32M82 28H130V32M46 43H49M129 43H132M47.5 43V56H18V60M47.5 56H74V60M130.5 43V60M29 71H32M30.5 71V84H18V88M30.5 84H45V88" fill="none" stroke="${T.line}" stroke-width=".9"/>${[[58, 3, '林茂山'], [85, 3, '黄秀珍', 1], [25, 32, '林国栋'], [49, 32, '吴丽娟', 1], [108, 32, '林国梁'], [132, 32, '郑美玲', 1], [8, 60, '林晓峰', 0, 1], [32, 60, '苏婷', 1], [63, 60, '林晓燕', 1], [120, 60, '林晓东'], [8, 88, '林子墨'], [35, 88, '林子涵', 1]].map(a => c(...a)).join('')}</svg>`; };
const tinyBook = (rows, me, on, more) => { // rows：编号 姓名 性别 生年 世代 称呼 配偶 父亲 卒年；on：已认领的
  const P = rows.map(([id, name, g, b, gen, call, spouse, father, d]) => ({ id, name, g, b, gen, call, ...(spouse ? { spouse } : {}), ...(father ? { father } : {}), ...(d ? { d } : {}), ...(id === me ? { me: true } : {}), ...(on.includes(id) ? { claimed: true } : {}), photo: false }));
  return { sur: P[0].name[0], hall: '', zb: [], off: 0, root: P[0].id, me, P, byId: Object.fromEntries(P.map(x => [x.id, x])), pages: [], rel: [], ...more };
};
const demoBook = () => tinyBook([['d1', '林茂山', 'm', 1925, 1, '爷爷', 'e1', '', 1998], ['e1', '黄秀珍', 'f', 1928, 1, '奶奶', '', '', 2012], ['d2', '林国栋', 'm', 1952, 2, '爸爸', 'e2', 'd1'], ['e2', '吴丽娟', 'f', 1954, 2, '妈妈'], ['d3', '林国梁', 'm', 1956, 2, '叔叔', 'e3', 'd1'], ['e3', '郑美玲', 'f', 1958, 2, '婶婶'],
  ['d4', '林晓峰', 'm', 1982, 3, '我', 'e4', 'd2'], ['e4', '苏婷', 'f', 1984, 3, '妻子'], ['d5', '林晓燕', 'f', 1986, 3, '妹妹', '', 'd2'], ['d6', '林晓东', 'm', 1985, 3, '堂弟', '', 'd3'], ['d7', '林子墨', 'm', 2010, 4, '儿子', '', 'd4'], ['d8', '林子涵', 'f', 2014, 4, '女儿', '', 'd4']],
  'd4', ['d4'], { k: 'demo', ro: 'intro', hall: '九牧堂', place: '福建莆田' });
// 用手机号查到的那本（虚构）：堂哥建的，录他的时候填了手机号
function foundBook() {
  const b = tinyBook([['f1', '陈福生', 'm', 1936, 1, '爷爷', 'g1', '', 2015], ['g1', '刘桂芬', 'f', 1939, 1, '奶奶'], ['f2', '陈卫东', 'm', 1960, 2, '大伯', 'g2', 'f1'], ['g2', '何玉兰', 'f', 1962, 2, '伯母'], ['f3', '陈卫民', 'm', 1963, 2, '爸爸', 'g3', 'f1'], ['g3', '赵丽华', 'f', 1965, 2, '妈妈'],
    ['f4', '陈磊', 'm', 1987, 3, '堂哥', '', 'f2'], ['f5', '陈浩', 'm', 1990, 3, '我', '', 'f3']], 'f5', ['f4', 'f5'], { k: 'found', his: true, by: 'f4', born: '12 月 20 日' });
  b.byId.f5.phone = '13800138000';
  b.feed = [{ day: '今天', items: [{ by: 'f5', time: '刚刚', text: '认领了自己', seal: true }] }, { day: '12 月 20 日', items: [{ by: 'f4', time: '19:40', text: '创建了陈氏族谱' }] }];
  return b;
}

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
  <g font-size="11" text-anchor="middle" fill="#6f655a"><text x="42" y="14">北</text><text x="42" y="78">南</text><text x="75" y="46">东</text><text x="9" y="46">西</text></g>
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
$('#sheet').addEventListener('click', e => { const m = e.target.closest('#gmap'); if (!m) return; const r = within(m, e.clientX, e.clientY), b = boxIn(m, m); keepGrave(); GE.x = Math.round(r.x / b.right * 340); GE.y = Math.round(r.y / b.bottom * 180); drawGraveEdit(); });
ACT.graveHere = () => { keepGrave(); GE.x = 214; GE.y = 74; drawGraveEdit(); toast('demo：用手机定位到当前位置'); };
ACT.gravePic = () => { keepGrave(); GE.photos = Math.min(3, GE.photos + 1); drawGraveEdit(); };
ACT.graveSave = () => { if (GE.x === undefined) return toast('请先在地图上点一下位置'); keepGrave(); const { id, ...g } = GE; GRAVES[graveKey(id)] = g; openGrave(id); toast('墓地已保存'); };

// ---------- 立碑修墓：只登记，信息转给商家，由商家线下联系 ----------
const SV = { need: [], ok: false, done: false, area: '' };
ACT.serve = () => SV.done ? serveDone() : (SV.area = SV.area || byId[ME].live || areaHere(), drawServe(byId[ME].blank ? '' : byId[ME].name, byId[ME].phone));
function drawServe(who, tel) {
  FM = SV; show(title('立碑修墓登记', '由合作商家打电话联系你，我们不参与商谈和收费')
    + field('需要什么（可多选）', chips('serveNeed', [['刻碑', '立碑刻字'], ['修墓', '修墓'], ['白事', '白事']], SV.need))
    + areaRow('area', '在哪里') + field('怎么称呼你', input('vWho', who, '姓名')) + field('你的手机号', input('vTel', tel, '商家会打这个电话', 'inputmode="tel" maxlength="11"'))
    + `<div class="agree${SV.ok ? ' on' : ''}" data-act="serveOk"><i></i><span>同意把上面填的内容交给<b>【合作商家名称 · 电话，签约后写明】</b>，只用于联系我办这件事</span></div>
    <div class="note">不会提供逝者和族谱里任何人的信息。</div>` + btns(['取消', 'close'], ['提交登记', 'serveSend', 1]));
}
const reServe = () => drawServe(val('vWho'), val('vTel'));
ACT.serveNeed = v => { SV.need = SV.need.includes(v) ? SV.need.filter(x => x !== v) : [...SV.need, v]; reServe(); };
ACT.serveOk = () => { SV.ok = !SV.ok; reServe(); };
ACT.serveSend = () => {
  if (!SV.need.length) return toast('请选一下需要什么');
  if (!areaText(SV.area) || !val('vWho')) return toast('请把地区和称呼填上');
  if (!/^1\d{10}$/.test(val('vTel'))) return toast('请填 11 位手机号');
  if (!SV.ok) return toast('请先勾选同意，我们才能把信息交给商家');
  SV.done = true; SV.tel = val('vTel'); serveDone();
};
const serveDone = () => show(title('登记好了', `商家会打 ${esc(SV.tel)} 联系你`) + `<div class="ln"><em>登记的内容</em><b>${SV.need.join('、')}</b></div><div class="note">商家联系你之前，可以随时撤回。</div>` + btns(['撤回登记', 'serveUndo'], ['知道了', 'close', 1]));
ACT.serveUndo = () => { SV.done = SV.ok = false; SV.need = []; closeSheet(); toast('已撤回，信息不会交给商家'); };

// ---------- 老谱拍照 ----------
const oldPage = i => `<svg viewBox="0 0 90 120"><rect width="90" height="120" fill="${i % 2 ? '#dcc9a3' : '#e3d2b0'}"/><rect x="6" y="6" width="78" height="108" fill="none" stroke="#7d6646"/><path d="${[...Array(6).keys()].map(k => `M${17 + k * 11},6V114`).join('')}" stroke="#7d6646" stroke-width=".4"/>
  <g font-size="8" fill="#43341f" class="fs-kai" text-anchor="middle">${['始祖德厚公', '配李氏生子二', '長子永福', '配陳氏', '次子永祿', '配劉氏', '清河堂'].map((t, k) => [...(i % 2 ? t.split('').reverse().join('') : t)].map((c, j) => `<text x="${78.5 - k * 11}" y="${18 + j * 10 + (k % 3) * 8}">${c}</text>`).join('')).join('')}</g></svg>`;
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
// 使命：打赏页和关于我们都放在最上面；数字和进入页是同一份（JOIN）
const mission = () => `<div class="mis"><b>让每个家，都有自己的族谱</b><p>全国 <i>${roll(JOIN, 'all0')}</i> 个家庭<u></u><i>${roll(JOIN, 'all1')}</i> 人加入</p></div>`;
let tip = '6';
ACT.tip = v => { const again = v && $('#sheet').classList.contains('on') && !!$('#sheet .tips'); if (v) tip = v; // again：在弹框里换金额，数字不用再转一圈
  show(title('支持我们') + mission() + `<div class="why">从自己家用，到一家传一家。你的支持，能让它走进更多家庭。</div><div class="tips">${['1', '6', '18', '66', '100'].map(n => `<span class="${tip === n ? 'on' : ''}" data-act="tip:${n}">${n} 元</span>`).join('')}<span class="${tip === 'x' ? 'on' : ''}" data-act="tip:x">其他</span></div><div class="note">金额随意。不打赏，所有功能也照常用</div>`
    + (tip === 'x' ? field('自己填（整数）', input('tipN', '', '例如 20', 'inputmode="numeric" maxlength="4"')) : '') + btns(['下次吧', 'close'], ['打赏', 'tipPay', 1])); rollIn($('#sheet'), JOIN, !again); };
ACT.tipPay = () => { const n = tip === 'x' ? val('tipN') : tip; if (!/^[1-9]\d{0,3}$/.test(n)) return toast('请填整数金额，最少 1 元'); toast(`demo：调起微信支付 ${n} 元`); };
// 公司介绍：电话、地址是示例，等真实资料
const VER = '26.12.26', CO = { name: '一脉相承文化科技有限公司', tel: '400-000-0000', addr: '山东省潍坊市示例路 1 号',
  text: ['最初，只想给自己家修一本谱。', '亲友用了都说好，一家传一家。', '把老祖宗的族谱搬上手机，代代相传。'] };
ACT.about = () => { show(`<div class="big-t ab">${logo()}<b>${NAME}</b></div><div class="big-s">版本 ${VER}</div>` + mission()  + `<div class="co">${CO.text.map(t => `<p>${t}</p>`).join('')}</div>
  <div class="tel"><div><em>电话</em>${CO.tel}</div><span class="dial" data-act="toast:拨打 ${CO.tel}">${icon('tel')}拨号</span></div><div class="ln"><em>${CO.name}</em><b>${CO.addr}</b></div>
  ${['用户协议', '隐私政策'].map(t => `<div class="lnk" data-act="toast:打开《${t}》"><b>${t}</b><span></span><em>›</em></div>`).join('')}` + btns(['完成', 'close', 1])); rollIn($('#sheet')); };
let fbPic = 0;
ACT.feedback = () => { fbPic = 0; drawFb(''); };
const drawFb = t => show(title('意见反馈', '哪里不好用，您说我听。今天说，明天就回您') + `<textarea id="fbT" rows="5" maxlength="500" placeholder="想到什么写什么，几个字也行">${esc(t)}</textarea>
  <div class="pics">${[...Array(fbPic).keys()].map(() => '<i class="shot">截图</i>').join('')}<span class="padd" data-act="fbPic">＋ 截图</span></div>`
  + `<div class="alt" data-act="toast:打开微信客服聊天">不想打字？直接跟我们聊 ›</div>` + btns(['提交', 'fbSend', 1]));
ACT.fbPic = () => { const t = val('fbT'); fbPic = Math.min(3, fbPic + 1); drawFb(t); };
ACT.fbSend = () => { if (!val('fbT')) return toast('请先写几个字'); show(title('收到了，谢谢您', '我们会认真看，明天在微信里回您') + btns(['好的', 'close', 1])); };
const PV = { birth: true, call: true };
ACT.pv = k => { PV[k] = !PV[k]; ACT.privacy(); };
const birthOf = p => p.b || p.bd ? dated(p.b, p.bd, p.bl) : '未填写';
ACT.privacy = () => { const m = byId[ME], r = (k, t) => `<div class="set-row"><div><b>${t}</b></div><span class="sw2${PV[k] ? ' on' : ''}" data-act="pv:${k}"></span></div>`;
  show(title('隐私') + r('birth', '族人能看到我的出生日期') + r('call', '族人能给我打电话')
    + `<div class="ln"><em>别人看到的你</em><b>${PV.birth ? birthOf(m) : '出生日期没公开'}</b><b>${mask(m.phone)}${PV.call ? '（可以拨号）' : '（不能拨号）'}</b></div>
    <div class="note">拨号时，对方的手机上会显示你的完整号码。动态和修改记录里，不会写你的出生日期和手机号。</div><div class="alt" data-act="quit">退出${esc(clan())}族谱 ›</div>` + btns(['完成', 'close', 1])); };
// 退出：人还留在树上，只是不再是他的号。建谱的人先交给一位认领过的家人，不然以后没人能删人、退回认错的
ACT.quit = () => { const ps = P.filter(p => claimed(p) && !p.me); if (!maker() || !ps.length) return ACT.quitTo('');
  show(title('先选一位家人接着管', '这本是你建的。只有管的人能删人、能退回认错的') + names(ps, 'quitTo') + btns(['取消', 'privacy'])); };
ACT.quitTo = id => show(title(`退出${esc(clan())}族谱？`) + dots('你就看不到这本族谱了', '你的手机号、生日、照片都清掉，树上只留名字', id ? `以后由${esc(byId[id].name)}来管` : maker() ? '这本只有你一个人在用，退出以后就没人看得到了' : `名字也不想留，跟建谱的${esc(byId[BOOK.by].name)}说一声`, '想回来，让家里人再邀请你') + btns(['取消', 'privacy'], ['退出', 'quitGo', 1]));
ACT.quitGo = () => { closeSheet(); toast('demo：退出了，这本不再出现在你的族谱里'); };
ACT.records = () => show(title('字辈和记录') + `<div class="rows">${row3('堂号', esc(BOOK.hall) || '还没填，可以不填', 'hall')}${row3('字辈表', BOOK.zb.join('') || '还没填', 'zibei')}${row3('迁徙记录', movesText() || '还没有记录', 'moves')}${row3('修改记录', '谁改了什么都留着，能回退', 'history')}</div>` + btns(['完成', 'close', 1]));
// 堂号：选填，写在首页左上角和吊线图标题下面；没填的显示「某氏」
ACT.hall = () => show(title('堂号', '家族这一支的名号，没有可以不填') + field('堂号', input('fHall', BOOK.hall, '例如 清河堂', 'maxlength="6"')) + btns(['返回', 'records'], ['保存', 'hallSave', 1]));
ACT.hallSave = () => { BOOK.hall = val('fHall'); updateNav(); C.render(); ACT.records(); }; // 回到列表，第一行就是新堂号
ACT.zibei = () => openZibei(); ACT.history = () => openHistory();
ACT.dial = id => toast(`demo：调起手机拨号盘，打给${byId[id].name}`);

// ---------- 动态 / 我的（示例数据，时间按 2026-12-20 写） ----------
const PEND = { by: 'p9', field: '出生年份', from: '1985', to: '1986' }; // 待我确认的修改
// 生日、忌日是两个独立的功能：各有各的卡片和开关，不混在一起
const DAYS = {
  birth: { t: '生日', icon: 'cake', to: '', of: () => BOOK.birth, line: () => '生日快到了' }, // 在世的人不写日期和岁数，点名字看得到
  death: { t: '忌日', icon: 'candle', to: '', of: () => BOOK.death, line: r => { const p = byId[r.id]; return `${p.dl ? `农历${lunar(p.dd, p.dl)}（${r.date}）<br>` : r.date + ' · '}还有 ${r.left} 天`; } },
  fest: { t: '节日', icon: 'fest', to: '', opts: { '': '关', zu: '祭祖', all: '全部' } }, // 祭祖：清明、中元、寒衣节；全部再加春节、元宵、端午、中秋、重阳（share.js）
};
// 提醒谁：生日、忌日各选各的，to 是 '' 关、near 直系、all 全族。直系和「直系」图上是同一批人。「动态」里的卡片也按各自的范围列人，没打开的按直系列
const DAYTO = { '': '关', near: '直系', all: '全族' };
const nearIds = () => { const me = bloodOf(byId[ME]), s = new Set(), add = p => { if (!p) return; s.add(p.id); const w = partnerOf(p); if (w) s.add(w.id); }, down = p => { add(p); fullKids(p).forEach(down); };
  for (let q = byId[me.father]; q; q = byId[q.father]) add(q);
  if (me.father) fullKids(byId[me.father]).forEach(add);
  down(me); return s; };
const daysOf = k => { const a = (DAYS[k].of() || []).filter(r => byId[r.id] && !byId[r.id].me), s = nearIds(); return DAYS[k].to === 'all' ? a : a.filter(r => s.has(r.id)); };
const dayCard = k => { const D = DAYS[k], a = daysOf(k); return !a.length ? '' : `<div class="card ${k}"><div class="ch">${D.t}<small>${DAYTO[D.to || 'near']}</small><span class="mini" data-remind="${k}">${D.to ? '已打开提醒' : '提醒我'}</span></div>${a.map(r => `<div class="rm">${fav(r.id, 42)}<div class="rb"><div>${who(r.id)}</div><span>${D.line(r)}</span></div><span class="mini" data-act="card:${k}:${r.id}">${k === 'birth' ? '发祝福' : '发送家人'}</span></div>`).join('')}</div>`; };
const FEED = [
  { day: '今天', items: [
    { by: 'p9', time: '10:24', text: '认领了自己', seal: true },
    { by: 's6', time: '09:10', text: t => `给${t('p2')}写了生平简介`, quote: '1928 年生于山东潍县，年轻时在青岛码头做工，1956 年回乡务农，带大了三个孩子……' },
  ] },
  { day: '昨天', items: [
    { by: 'p6', time: '20:31', text: t => `给${t('p1')}上传了 3 张老照片`, photos: 3 },
    { by: ME, time: '15:02', text: t => `邀请${t('p5')}认领`, note: '等他点开分享卡片确认' },
  ] },
  { day: '12 月 17 日', items: [
    { by: 's10', time: '21:15', text: t => `修改了${t('p15')}的出生日期` },
    { by: 'p9', time: '11:40', text: t => `新增了${t('p13')}` },
  ] },
  { day: '12 月 16 日', items: [
    { by: ME, time: '19:08', text: '创建了张氏族谱 · 清河堂' },
  ] },
];
const HISTORY = [
  { day: '12-17', by: 's10', who: 'p15', what: '出生日期', sec: true },
  { day: '12-15', by: 'p9', who: 'p8', what: '籍贯', from: '山东潍坊', to: '山东青岛' },
  { day: '12-14', by: 's6', who: 'p2', what: '生平简介', from: '（空）', to: '1928 年生于山东潍县……' },
];
Object.assign(BOOKS.zhang, { feed: FEED, birth: [{ id: 'p15' }, { id: 'p9' }, { id: 's10' }], death: [{ id: 'p1', date: '12 月 23 日', left: 3 }, { id: 'p3', date: '12 月 28 日', left: 8 }], hist: HISTORY, pending: [PEND], born: '12 月 16 日' });
Object.assign(BOOKS.xu, { born: '12 月 18 日', death: [{ id: 'x2', date: '12 月 27 日', left: 7 }], feed: [
  { day: '今天', items: [{ by: 'x4', time: '08:47', text: '认领了自己', seal: true }] },
  { day: '昨天', items: [{ by: 'x9', time: '19:20', text: t => `新增了${t('x10')}` }] },
  { day: '12 月 18 日', items: [{ by: 's10', time: '20:05', text: '创建了许氏族谱 · 高阳堂' }] },
] });
const todo = () => BOOK.pending || [];
function drawTodo() { $('#todo').textContent = todo().length || ''; } // 底部「动态」上的红色数字
const fav = (id, size) => { const p = byId[id] || BOOK.gone[id], ph = hasPhoto(p);
  return `<span class="fav" data-pid="${id}" style="width:${size}px;height:${size}px${ph ? '' : `;line-height:${size}px;font-size:${size * .5}px;font-weight:600;text-align:center;color:#fff;background:${!p.g ? T.dead : p.g === 'm' ? T.male : T.female}`}">${ph ? avatarSVG(p) : p.blank ? '我' : esc(p.name.slice(-1))}</span>`; };
const who = id => { const p = byId[id] || BOOK.gone[id]; return id === ME ? `<b data-pid="${id}">你</b>` : `<span class="rel">${esc(callOf(p))}</span><b${byId[id] ? ` data-pid="${id}"` : ''}>${esc(p.name)}</b>`; }; // 动态里提到的人后来被删了，还写得出名字
// 老照片缩略图：泛黄底色上两个人影
const oldPhoto = i => `<svg viewBox="0 0 56 44" class="ph"><rect width="56" height="44" rx="3" fill="${['#cbb38c', '#bfa57d', '#d2bd98'][i]}"/><rect x="3" y="3" width="50" height="38" fill="none" stroke="#f3e9d6" stroke-width="1.4"/>
  ${(i === 1 ? [28] : [20, 36]).map((x, j) => `<circle cx="${x}" cy="${17 - j}" r="4.2" fill="#6b5640" opacity=".75"/><path d="M${x - 7},41 Q${x - 7},25 ${x},25 Q${x + 7},25 ${x + 7},41Z" fill="#6b5640" opacity=".75"/>`).join('')}</svg>`;
const ICON = {
  tel: '<path d="M7 4l3 4-2 2c1 2.6 3.4 5 6 6l2-2 4 3c0 2-1.5 3.5-3.5 3.5C9.5 20 4 14.5 3.5 7.5 3.5 5.5 5 4 7 4z"/>',
  acct: '<path d="M5 3.5h12.2A1.8 1.8 0 0 1 19 5.3v13.4a1.8 1.8 0 0 1-1.8 1.8H5zM8.2 3.5v17"/><path d="M12 11V9.7a1.7 1.7 0 0 1 3.4 0V11"/><path d="M11.4 11h4.6v3.7h-4.6z" fill="currentColor"/>',
  say: '<path d="M4 5h16v11H11l-4 4v-4H4z"/><path d="M8 9h8M8 12.5h5"/>',
  fest: '<path d="M4.5 6h15v14h-15zM4.5 10.5h15M8.5 3.8v4M15.5 3.8v4"/><path d="M12 12.8l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2-1.45-1.4 2-.3z"/>',
  hall: '<path d="M8 4.2h8c1 2.7 3 4 6 3.5-.4 2.2-1.4 3.3-3 3.3H5c-1.6 0-2.6-1.1-3-3.3 3 .5 5-.8 6-3.5zM5.6 11v9M18.4 11v9M3.5 20h17M9.6 20v-4.3a2.4 2.4 0 0 1 4.8 0V20"/>', // 和树上的小祠堂（mark-hall.png）是同一座，这里是线条的
  root: '<path d="M12 3.5v9M12 12.5c-1.5 3.5-4.5 4-7 4.6M12 12.5c1.5 3.5 4.5 4 7 4.6M12 12.5V20.5"/><path d="M12 8.5C9.5 8.5 7.8 7 7.5 4.5 10 4.5 11.7 6 12 8.5zM12 8.5c2.5 0 4.2-1.5 4.5-4-2.5 0-4.2 1.5-4.5 4z"/>',
  tip: '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.5 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  invite: '<circle cx="10" cy="8.5" r="3.5"/><path d="M3.5 20c1-3.6 3.4-5.5 6.5-5.5 1.5 0 2.8.4 3.9 1.2M18 13v6M15 16h6"/>',
  gift: '<path d="M4 11h16v9H4zM3 7.5h18V11H3zM12 7.5V20"/><path d="M12 7.5C9 7.5 7.2 6.4 7.2 5c0-1.2.9-1.8 1.9-1.8C10.8 3.2 12 5 12 7.5zM12 7.5c3 0 4.8-1.1 4.8-2.5 0-1.2-.9-1.8-1.9-1.8C13.2 3.2 12 5 12 7.5z"/>',
  box: '<path d="M4 7.8l8-4 8 4v8.6l-8 4-8-4z"/><path d="M4 7.8l8 4 8-4M12 11.8v8.6M8 5.8l8 4"/>',
  nian: '<path d="M12 1.8v2.7M9 4.5h6v2H9zM9 16.5h6v2H9z"/><path d="M9 6.5h6c3.2 1 4.8 2.8 4.8 5s-1.6 4-4.8 5H9c-3.2-1-4.8-2.8-4.8-5s1.6-4 4.8-5z"/><path d="M12 6.5v10M10.2 18.5v3.7M13.8 18.5v3.7"/>',
  hist: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
  cake: '<path d="M4.5 20v-6.5a1.5 1.5 0 0 1 1.5-1.5h12a1.5 1.5 0 0 1 1.5 1.5V20z"/><path d="M4.5 15.5c1.9 1.7 3.1 1.7 5 0 1.9 1.7 3.1 1.7 5 0 1.9 1.7 3.1 1.7 5 0M12 12V8.5M12 5v.6"/>',
  candle: '<path d="M9 20v-8.5h6V20M6 20h12M12 11.5V9.3"/><path d="M12 3.2c1.5 1.7 2 2.7 2 3.7a2 2 0 0 1-4 0c0-1 .5-2 2-3.7z"/>',
  co: '<path d="M4.5 20V4.5h9V20M13.5 10h6v10M2.5 20h19M7.5 8.5h3M7.5 12h3M7.5 15.5h3M16.5 13.5v0M16.5 16.5v0"/>',
  lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="1.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
};
const icon = k => `<svg viewBox="0 0 24 24" class="ico">${ICON[k]}</svg>`;

function renderFeed() {
  if (!BOOK.feed) { $('#feed').innerHTML = '<div class="card"><div class="note" style="margin:10px 0">还没有动态。家人补了信息、认领了自己，都会出现在这里。</div></div>'; return; }
  const t = id => who(id);
  const items = BOOK.feed.map(g => `<div class="day">${g.day}</div>` + g.items.map(it => `<div class="fi">${fav(it.by, 42)}<div class="fb">
      <div class="ft">${who(it.by)}${typeof it.text === 'function' ? it.text(t) : it.text}${it.seal ? tick('yes') : ''}</div>
      ${it.quote ? `<div class="fq">${it.quote}</div>` : ''}
      ${it.photos ? `<div class="fp">${[0, 1, 2].map(oldPhoto).join('')}</div>` : ''}
      ${it.note ? `<div class="fn">${it.note}</div>` : ''}
      <div class="fm">${it.time}${it.off ? ' · 已退回' : it.seal && it.by !== ME && maker() && byId[it.by] && claimed(byId[it.by]) ? `<u data-act="unclaim:${it.by}">不是本人？</u>` : ''}</div></div></div>`).join('')).join('');
  $('#feed').innerHTML = `
    ${todo().length ? `<div class="card"><div class="ch">待我确认<i class="badge">${todo().length}</i></div>${todo().map((c, i) => `<div class="pc">${fav(c.by, 42)}<div class="rb"><div>${who(c.by)}修改了你的${c.field}</div><span><s>${c.from}</s> → <b>${c.to}</b></span></div></div>
      <div class="pbtn"><span class="btn" data-no="${i}">不同意</span><span class="btn pri" data-ok="${i}">同意</span></div>`).join('')}</div>` : ''}
    ${dayCard('birth')}${dayCard('death')}${festCard()}
    <div class="card feedlist">${items}</div>
    <div class="end">— ${esc(clan())}族谱 ${BOOK.born}创建 —</div>`;
}
function renderMe() {
  const me = byId[ME], n = P.filter(canInvite).length;
  const row = (k, t, act, d = '') => `<div class="mr" data-act="${act}">${icon(k)}<b>${t}</b><span>${d}</span><em>›</em></div>`;
  $('#mine').innerHTML = `
    <div class="card prof">${fav(ME, 64)}<div class="pb"><div class="pn">${me.blank ? '还没填名字' : `${esc(me.name)}${tick('yes')}`}</div>
      <span>${isBlood(me) ? genText(me) + (rankOf(me) ? ' · ' + rankOf(me) : '') : `第${GEN[me.gen - 1]}世 · ${esc(partnerOf(me).name)}的${me.g === 'm' ? '丈夫' : '妻子'}`}</span><span>${me.phone}</span></div>
      <span class="mini" data-act="${me.blank ? 'meFill' : 'edit:' + ME + ':me'}">${me.blank ? '去填' : '编辑'}</span></div>
    <div class="card">${acMine(me).length ? row('acct', '私密账本', `acct:${ME}::me`, acNote(me)) : ''}${row('box', '我的订单', 'orders', ordNow())}${row('nian', '拜年称呼表', 'calls', '见面该怎么叫')}${row('gift', '推荐给朋友', 'recom', giftNow())}</div>
    <div class="card"><div class="ch pick" data-act="books:1">${esc(clan())}族谱${CHEV}</div>
      ${row('invite', '邀请家人', 'inviteAll', n ? `${n} 人未认领` : '')}${row('hall', '祠堂', 'hall1', P.some(ciIn) ? `${P.filter(ciIn).length} 位先人` : P.some(ciOk) ? '还没开启' : '')}${BOOK.sur ? row('root', `${esc(BOOK.sur)}姓的来历`, 'xing', '从哪来，怎么搬的') : ''}${row('hist', '字辈和记录', 'records')}</div>
    <div class="card"><div class="ch">其他</div>
      ${Object.entries(DAYS).map(([k, D]) => `<div class="mr">${icon(D.icon)}<b>${D.t}提醒</b><div class="seg">${Object.entries(D.opts || DAYTO).map(([v, t]) => `<i data-remind="${k}" data-to="${v}" class="${D.to === v ? 'on' : ''}">${t}</i>`).join('')}</div></div>`).join('')}
      ${row('lock', '隐私', 'privacy')}${row('say', '意见反馈', 'feedback')}${row('tip', '支持我们', 'tip', '打赏')}${row('co', '关于我们', 'about', '公司介绍')}</div>`;
}
function openZibei() {
  if (!BOOK.zb.length) return ACT.zbEdit();
  const meGen = byId[ME].gen, n = maxGen() - BOOK.off;
  show(`<div class="set-t">字辈表<small>一代一个字，新录入的人自动带出</small></div>
    <div class="zb">${BOOK.zb.map((c, i) => { const gen = i + 1 + BOOK.off; return `<div class="${i < n ? 'used' : ''}${gen === meGen ? ' me' : ''}"><b>${c}</b><span>${GEN[gen - 1]}世${gen === meGen ? ' · 我' : ''}</span></div>`; }).join('')}</div>
    <div class="zb-note">已用到第${GEN[maxGen() - 1]}世「${zi(maxGen())}」字辈，后面的字留给以后的子孙。</div>
    <div class="sh-btns"><div class="btn" data-act="zbEdit">修改</div><div class="btn pri" data-done="1">完成</div></div>`);
}
// 填字辈表：一口气写下来就行。第一个字从第几世起，按家里人的名字自己对，对得不准能改
const ZB = { t: '', off: 0 };
const zbFit = a => { let best = [0, BOOK.off]; for (let o = 0; o < maxGen(); o++) { const n = P.filter(p => isBlood(p) && !p.blank && a[p.gen - 1 - o] && p.name.slice(surOf(p.name).length).includes(a[p.gen - 1 - o])).length; if (n > best[0]) best = [n, o]; } return best[1]; };
const zbHan = t => [...t].filter(c => /\p{Script=Han}/u.test(c));
ACT.zbEdit = () => { ZB.t = BOOK.zb.join(''); ZB.off = BOOK.off; drawZb(); };
const drawZb = () => { const a = zbHan(ZB.t); show(title('字辈表', '一代一个字，照着老谱往下写') + field('字辈', input('zbT', ZB.t, '例如 德永建志宏家传忠孝远', 'maxlength="60"')) + (a.length && maxGen() > 1 ? field(`第一个字「${a[0]}」是第几世`, chips('zbOff', [...Array(maxGen()).keys()].map(i => [String(i), GEN[i] + '世']), String(ZB.off))) : '') + btns(['取消', BOOK.zb.length ? 'zibei' : 'close'], ['保存', 'zbSave', 1]));
  $('#zbT').addEventListener('change', e => { ZB.t = e.target.value; ZB.off = zbFit(zbHan(ZB.t)); drawZb(); }); };
ACT.zbOff = v => { ZB.t = val('zbT'); ZB.off = +v; drawZb(); };
ACT.zbSave = () => { const t = val('zbT'), a = zbHan(t); if (!a.length) return toast('请写上字辈，一代一个字'); if (t !== ZB.t) ZB.off = zbFit(a); BOOK.zb = a; BOOK.off = ZB.off; redrawAll(); subAgain(); openZibei(); toast('字辈表存好了'); };
// 迁徙记录：哪一年、从哪搬到哪。做书、姓氏的来历都用这一份
const movesText = () => { const a = BOOK.moves || []; return a.length ? `${esc(a[0][0])}，${esc(a[0][1].length > 12 ? a[0][1].slice(0, 12) + '…' : a[0][1])}${a.length > 1 ? ` · 共 ${a.length} 条` : ''}` : ''; };
const subAgain = () => { if (tab === 'book') drawBook(); if (tab === 'xing') drawXing(); }; // 从做书、姓氏的来历那两页进来填的，填完跟着变
ACT.moves = () => { const a = BOOK.moves || []; if (!a.length) return ACT.moveEdit('');
  show(title('迁徙记录', '祖上从哪里搬到哪里') + `<div class="rows">${a.map(([t, p], i) => row3(esc(t), esc(p), 'moveEdit:' + i)).join('')}<div class="tr add" data-act="moveEdit">＋ 加一条</div></div>` + btns(['完成', 'close', 1])); };
ACT.moveEdit = i => { const has = i !== undefined && i !== '', [t, p] = has ? BOOK.moves[i] : ['', '']; show(title(has ? '改这一条' : '记一次搬家', has ? '' : '祖上从哪里搬到哪里，知道多少写多少') + field('什么时候', input('mvT', t, '例如 1949 年，或者 清朝末年', 'maxlength="12"')) + field('从哪搬到哪', `<textarea id="mvP" rows="3" maxlength="100" placeholder="例如 从山东潍县搬到青岛，在码头做工">${esc(p)}</textarea>`)
  + (has ? `<div class="alt" data-act="moveDel:${i}">删掉这一条 ›</div>` : '') + btns(['取消', (BOOK.moves || []).length ? 'moves' : 'close'], ['保存', 'moveSave:' + (has ? i : ''), 1])); };
const yearOf = t => +(/\d{3,4}/.exec(t) || [0])[0]; // 写了年份的按先后排，没写年份的（清朝末年）放在原来的地方
ACT.moveSave = i => { const t = val('mvT'), p = val('mvP'); if (!t || !p) return toast(t ? '请写上从哪搬到哪' : '请写上什么时候，大概也行'); const a = BOOK.moves = [...(BOOK.moves || [])]; if (i !== '') a.splice(i, 1); const y = yearOf(t), at = i !== '' && !y ? +i : a.findIndex(x => y && yearOf(x[0]) > y); a.splice(at < 0 ? a.length : at, 0, [t, p]); subAgain(); ACT.moves(); toast('记下了'); };
ACT.moveDel = i => { BOOK.moves = BOOK.moves.filter((_, k) => k !== +i); subAgain(); BOOK.moves.length ? ACT.moves() : closeSheet(); toast('删掉了'); };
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
  if (d.remind) { const D = DAYS[d.remind]; D.to = d.to ?? (D.to ? '' : D.opts ? 'zu' : 'near'); toast(!D.to ? `已关闭${D.t}提醒` : D.opts ? `${D.to === 'zu' ? '清明、中元、寒衣节' : '祭祖和过年过节'}，提前几天发到微信` : `${D.to === 'all' ? '全族' : '长辈、配偶、兄弟姐妹、子女'}的${D.t}，提前 3 天发到微信`); return tab === 'feed' ? renderFeed() : renderMe(); }
  if (d.t) toast('demo：' + d.t);
}));

// ---------- 切换 ----------
let cur = null, tab = 'tree';
const TITLE = { me: '我的', new: '新建族谱', book: '做一本书', call: '拜年称呼表', note: '服务通知', xing: () => XG.s + '姓的来历', hall: () => clan() + '祠堂', acct: () => (own(byId[ACC.id]) ? '我' : byId[ACC.id].name) + '的账本' };
const SUB = {}, openSub = t => { if (tab !== t) SUB[t] = tab; setTab(t); }; // 从别的页点进去的整页：记住从哪来的，左上角返回
// ---------- 横过来看：只有族谱这一页有。右下角的键点一下横过来，再点竖回来；展示页在手机上打开时，手机真的转过去也会自动变 ----------
const FLAT = matchMedia('(min-width:560px) and (max-height:500px) and (orientation:landscape)'), UPRIGHT = matchMedia('(max-width:660px) and (orientation:portrait)');
let wantLand = false;
function turn() {
  const ph = $('#phone'), flat = FLAT.matches && !!$('.intro'), on = tab === 'tree' && (wantLand || flat), was = ph.className;
  ph.classList.toggle('flat', flat); ph.classList.toggle('land', on); ph.classList.toggle('rot', on && !flat && UPRIGHT.matches); document.body.classList.toggle('land', on);
  if (was === ph.className) return;
  $('#btnTurn').title = on ? '竖回来' : '横过来看'; closeSheet(); $('#toast').classList.remove('on'); guideOff(); if (on && $('#splash').classList.contains('on')) splashOff(true); onlyIs(on); // 弹框的位置不一样，先收起来
  A.inited = C.inited = false; if (tab !== 'tree') return;
  if (cur === 'C') { C.open(); C.inited = true; } else { A.redraw(); A.inited = true; }
}
const setLand = on => { wantLand = on; turn(); };
// ---------- 只看族谱（.only）：点放大键就进来，堂号、标签、底栏、谱名都收起，地方全留给树；左上角「退出全屏」和右边的胶囊一样高。横过来时自动这样。用手指缩放不会进出，免得画面跳 ----------
let only = false;
function onlyIs(on) { only = on; $('#phone').classList.toggle('only', on); (on ? $('.stage') : $('.tools')).prepend($('#btnZoom')); if (!on && tab === 'tree') fitHall(); }
function setOnly(on, anim) { if (on === only) return; const V = cur === 'C' ? C : A, w = V.whole(), v = $('#v' + cur), ph = $('#phone'), a = boxIn(v, ph); onlyIs(on); const b = boxIn(v, ph);
  V.nudge(a.left - b.left, a.top - b.top); if (!on && w) V.fit(anim); } // 本来看着整张的，退出来地方小了，重新放成整张
ACT.onlyOff = () => setOnly(false, true);
FLAT.addEventListener('change', turn); UPRIGHT.addEventListener('change', turn);
$('#btnTurn').addEventListener('click', () => setLand(!isLand()));
function setTab(t) {
  if (t !== tab) $('#toast').classList.remove('on'); // 换页了，上一页的提示不跟过来
  closeSheet(); if (t !== 'tree' && t !== 'new' && (BOOK.gift || BOOK.ro)) useBook(HOME); // 动态、我的说的是自己那本
  if (t !== 'tree') { wantLand = false; if (tab === 'tree' && !isLand()) setOnly(false); } tab = t;
  [['tree', '#pgTree'], ['feed', '#pgFeed'], ['me', '#pgMe'], ['new', '#pgNew'], ['book', '#pgBook'], ['call', '#pgCall'], ['note', '#pgNote'], ['xing', '#pgXing'], ['hall', '#pgHall'], ['acct', '#pgAcct']].forEach(([k, sel]) => $(sel).classList.toggle('on', k === t));
  document.querySelectorAll('.tab').forEach(el => el.classList.toggle('on', el.dataset.tab === t));
  const T1 = TITLE[t]; $('.nav .t').textContent = (typeof T1 === 'function' ? T1() : T1) || clan() + (t === 'feed' ? '动态' : '族谱');
  $('.seal-logo').style.display = TITLE[t] ? 'none' : ''; // 只有谱名前面挂印
  bars();
  $('#phone').classList.toggle('calm', t !== 'tree'); // 山在族谱页最清楚，别的页面退到雾里
  turn(); if (t === 'tree') { 
    if (cur === 'A' && !A.inited && $('#vA').classList.contains('on')) { A.setMode(A.mode, A.focusId, false, ME); A.inited = true; }
    if (cur === 'C' && !C.inited && $('#vC').classList.contains('on')) { C.open(); C.inited = true; } }
  if (t === 'feed') renderFeed();
  if (t === 'me') renderMe();
  if (t === 'new') renderNew();
  if (t === 'book') drawBook();
  if (t === 'call') drawCalls(); if (t === 'note') drawNote(); if (t === 'xing') drawXing(); if (t === 'hall') drawHall(); if (t === 'acct') drawAcct();
  mark(t === 'tree' ? cur : t); guideNew(); seasonRun();
}
// 堂号下面一整行：直系 / 全族 / 吊线图。看的是别人的，前面带上称呼，比如「妻子直系」
function updateNav() {
  const inA = cur === 'A', m = A.mode, nAll = A.count(null);
  const fp = bloodOf(byId[m === 'focus' ? A.focusId : ME]), nF = A.count(fp.id), nC = P.filter(claimed).length;
  if (tab === 'tree') $('.nav .t').textContent = clan() + '族谱';
  $('#sealT').textContent = (BOOK.sur || '家')[0]; $('#hallB').textContent = BOOK.hall || clan();
  $('#hallN').innerHTML = `${GEN[maxGen() - 1]}世 · ${heads(P)} 人${TS.seal && !BOOK.gift && !BOOK.ro && nC ? `<em> · <i>已</i>认领 ${nC}<i> 人</i></em>` : ''}`; fitHall(); if (BOOK.gift) drawStrip(); // 认领标记关了，人数也不显示
  $('#season').hidden = !!(BOOK.gift || BOOK.ro) || P.length < 2; seasonRun(); // 看别人的、只有自己一个人的，不挂应季入口
  $('#tab3').innerHTML = `${BOOK.anon ? '' : `<i data-t="focus" class="${inA && m === 'focus' ? 'on' : ''}">${fp.me ? '' : esc(callOf(fp))}直系<small>${nF}人</small></i>`}`
    + `<i data-t="all" class="${inA && m === 'all' ? 'on' : ''}">全族<small>${nAll}人</small></i>`
    + `<i data-t="C" class="${cur === 'C' ? 'on' : ''}">吊线图</i>`;
  zoomKey();
}
// 树下面细细一条：平时没有；对着老谱录入时是那一页；帮别人建的、只给看的，是下一步该点什么
function drawStrip() {
  const el = $('#strip'), m = byId[ME], go1 = (t, act) => `<i class="go" data-act="${act}">${t}</i>`; el.classList.toggle('tall', BOOK.ro === 'gift' || BOOK.ro === 'join' && !BOOK.anon);
  el.innerHTML = BOOK.ro === 'intro' ? '<span>这是示例，人物都是虚构的</span>' + go1('建我家的', 'introGo')
    : BOOK.anon ? `<span>${esc(BOOK.from)}邀请你加入</span>` + go1('选自己是谁', 'joinWho')
    : BOOK.ro === 'join' ? `<span>${esc(BOOK.from)}邀请你加入。你是<b>${esc(m.name)}</b>吗？</span><div class="sh-btns"><div class="btn" data-act="joinWho">不是我</div><div class="btn pri" data-act="joinYes">是我</div></div>`
    : BOOK.ro ? `<span>${SELF()}帮你建好的。你是<b>${esc(m.name)}</b>吗？</span><div class="sh-btns"><div class="btn" data-act="giftNo">不是我</div><div class="btn pri" data-act="giftYes">是我，收下</div></div>`
    : BOOK.gift ? (BOOK.gift.sent ? `<span>已发给${esc(m.name)}，等${ta(m)}收下</span>` + go1('再发一次', 'giftSend') : `<span>帮${esc(m.name)}建的 · ${heads(P)} 人</span>` + go1(`送给${ta(m)}`, 'giftSend'))
    : cur === 'A' && AD.page !== null ? `<u data-act="pageView:${AD.page}">${pageImg(AD.page)}</u><span>对着第 ${AD.page + 1} 页，点 ＋ 录入</span><i data-act="pageEnd">结束</i>` : '';
}
// 验收页直达的场景
const inTree = f => () => { closeSheet(); if (cur !== 'A' || tab !== 'tree') go('A'); f(); };
const mine = f => inTree(() => { AD.page = null; drawStrip(); A.setMode('focus', ME, false); f(); });
const toArea = () => { const b = $('#sheet .sbody'); b.scrollTop = $('#placeA').getBoundingClientRect().top - b.getBoundingClientRect().top - 40; };
const toEnd = () => { const b = $('#sheet .sbody'); b.scrollTop = b.scrollHeight; };
const inMe = f => () => { if (tab !== 'me') setTab('me'); f(); };
const tryBook = f => () => { makeBook('tmp', { name: '李明', g: 'm', b: 1965 }); const add = (rel, t, name, b, pos) => byId[addPerson(rel, t, { name, b }, pos)]; f(byId[ME], add); C.render(); A.reset(); }; // 临时建一本，换别的场景就删
// 250 人的大家族，试拖动顺不顺：「我」是第五世，从高祖往下，每家三儿一女
const crowd = (me, add) => { let k = 0; const pick = s => s[k++ * 7 % s.length], man = () => '李' + pick('文建国志明春海永家福德新') + pick('军强华平林峰成波涛亮东');
  const set = (p, b) => { Object.assign(p, { b, photo: true }); if (b < 1945) p.d = b + 78; else p.claimed = k % 3 > 0; return p; }, q = [set(me, 1985)];
  for (let i = 0; i < 4; i++) q[0] = set(add('father', q[0], man()), q[0].b - 25);
  while (q.length && P.length < 250) { const t = q.shift(), had = P.filter(p => p.father === t.id); set(add('spouse', t, pick('王张刘陈杨赵') + pick('芳兰英梅秀玲')), t.b + 1); q.push(...had);
    for (let i = had.length; i < 4 && P.length < 250; i++) { const c = set(i < 3 ? add('son', t, man(), 0, i) : add('dau', t, '李' + pick('春秋小晓雅') + pick('红霞燕娟婷敏'), 0, i), t.b + 25 + i * 2); if (i < 3) q.push(c); } } };
// 新建页上先加某一边的家人；帮李伟建一本
const plant = (dir, rel, name, f) => () => { ACT.newBook(); ACT.newSide(dir, 0, 'tmp'); if (!rel) return; AD.rel = rel; drawForm(name, ''); ACT.addSave(); if (f) f(); };
const tryGift = f => () => { AD.rel = 'm'; giftMake({ name: '李伟' }, 'tmp'); const add = (rel, t, name, pos) => byId[addPerson(rel, t, { name }, pos)], me = byId[ME], dad = add('father', me, '李国富');
  add('spouse', dad, '赵英'); add('ybro', me, '李强'); add('spouse', me, '王芳'); add('son', me, '李浩', 0); $('#toast').classList.remove('on'); C.render(); A.reset(); updateNav(); f(); };
const kids = (me, add) => { add('spouse', me, '王芳', 1967); add('son', me, '李强', 1990, 0); add('dau', me, '李婷', 1993, 1); };
const bros = (me, add, wives = true) => { add('father', me, '李国富', 1938); const a = add('obro', me, '李志明'), b = add('obro', me, '李志强'), c = add('ybro', me, '李志远'); if (wives) { add('spouse', a, '王秀兰'); add('spouse', b, '陈芳'); } return [a, b, c]; }; // 两个哥哥，都没填年份
const press = (dir, id) => { clearTimeout(pressT); pressT = setTimeout(() => { if (byId[id] && tab === 'tree' && cur === 'A') A.tapPlus(dir, id); }, 700); }; let pressT = 0; // 演示点一下 ＋：等画面停稳再点
const fourBro = f => () => { TS.order = 'dx'; undo = () => { TS.order = 'age'; redrawAll(); }; tryBook((me, add) => { const dad = add('father', me, '李国富', 1938); ['李亮 1968', '李强 1971', '李伟 1975'].forEach((t, i) => add('son', dad, ...t.split(' ').map((x, j) => j ? +x : x), i + 1)); setTimeout(f); })(); };
const setting = (o, f) => mine(() => { const old = { ...TS }; Object.assign(TS, o); undo = () => { Object.assign(TS, old); redrawAll(); }; redrawAll(); f(); }); // 临时换一套显示设置，换别的场景就还原
const withKin = f => setting({ kin: true }, () => { A.fit(false); f(); });
const dayOff = () => { DAYS.birth.to = DAYS.death.to = DAYS.fest.to = ''; };
let undo = null; // 场景临时改过的设置，换场景时还原
const newbie = f => () => { his('朋友'); setTab('new'); f(); }; // 还没有族谱的人
const SCENE = {
  bgC: inTree(() => go('C')), bgFew: newbie(() => { ACT.findGo(); go('C'); }), bgFresh: newbie(() => {}), bgLand: mine(() => setLand(true)), bgEdge: inTree(() => A.setMode('all', null, false, ME)), bgSet: setting({}, () => openSettings()), ...Object.fromEntries(BGS.map(([k]) => ['bg_' + k, setting({ bg: k }, () => {})])),
  boxSet: mine(() => openSettings()), boxCard: mine(() => openSheet('p2')), boxAdd: mine(() => openAdd('p6', 'down')), boxMap: mine(() => ACT.map()),
  bro: fourBro(() => {}), broC: fourBro(() => { go('C'); mark('broC'); }), kinOn: withKin(() => {}), kinAunt: mine(() => ACT.fam('p7')), kinMom: mine(() => ACT.fam('s6')), kinDeep: mine(() => ACT.fam('r11')), bio: mine(() => { openSheet('p2'); $('#sheet .sbody').scrollTop = 999; }), bioEdit: mine(() => ACT.bio('p2')),
  first: tryBook(() => {}), firstUp: tryBook((me, add) => add('father', me, '李国富', 1938)), upPick: tryBook(me => setTimeout(() => openAdd(me.id, 'up'))), upMom: tryBook((me, add) => add('mother', me, '赵英', 1940)), firstLeft: tryBook(me => setTimeout(() => { openAdd(me.id, 'left'); ACT.addRel('obro'); })),
  bro2: tryBook((me, add) => { add('father', me, '李国富', 1938); add('obro', me, '李志明'); setTimeout(() => { openAdd(me.id, 'left'); ACT.addRel('obro'); $('#fName').value = '李志强'; }); }), bro2Tree: tryBook((me, add) => { const b = bros(me, add, false)[1]; setTimeout(() => A.setMode('focus', ME, false, b.id)); }), bro2Edit: tryBook((me, add) => { const b = bros(me, add)[1]; setTimeout(() => { ACT.edit(b.id); const q = $('#sheet .sbody'); q.scrollTop = $('#fPos').getBoundingClientRect().top - q.getBoundingClientRect().top - 100; }); }), bro2Call: tryBook((me, add) => { const w = bros(me, add)[0].name; ACT.calls(); setTimeout(() => toMid([...$('#phone').querySelectorAll('*')].filter(e => !e.children.length && e.textContent === w).pop())); }),
  tabMe: mine(() => {}), order: mine(() => openAdd('p6', 'down')),
  deadCard: mine(() => openSheet('p2')), hall: inMe(() => ACT.hall()), head: mine(() => {}), meCam: inMe(closeSheet), meDays: inMe(() => { closeSheet(); renderMe(); $('#mine').scrollTop = 999; }), meAll: inMe(() => { closeSheet(); DAYS.birth.to = 'near'; DAYS.death.to = 'all'; undo = dayOff; renderMe(); $('#mine').scrollTop = 999; }), feedAll: mine(() => { DAYS.birth.to = 'near'; DAYS.death.to = 'all'; undo = dayOff; setTab('feed'); }), added: mine(() => { closeSheet(); toast('已添加：张建民（叔叔）', true); }), camKey: mine(() => {}), hideDau: inTree(() => A.setMode('all', null, false, 'p7')),
  sideL: tryBook(me => press('left', me.id)), sideR: tryBook(me => press('right', me.id)), tipUp: tryBook(me => press('up', me.id)), tipDown: mine(() => press('down', 'p6')), couple: mine(() => press('right', 'p6')),
  between: tryBook(kids), betweenAdd: tryBook((me, add) => { kids(me, add); press('right', P.find(p => p.name === '李强').id); }),
  add: mine(() => {}), addDown: mine(() => openAdd(ME, 'down')), addUp: mine(() => openAdd(BOOK.root, 'up')),
  faceOff: setting({ photo: false }, () => {}), mateOff: setting({ spouse: false }, () => {}), mateOffC: setting({ spouse: false }, () => { go('C'); mark('mateOffC'); }), callC: setting({ sub: 'call' }, () => { go('C'); mark('callC'); }), yrC: setting({ sub: 'yr' }, () => { go('C'); mark('yrC'); }),
  big: mine(() => {}), openC: () => { closeSheet(); go('C'); C.open(); }, fitC: () => { closeSheet(); go('C'); C.fit(true); }, fitA: inTree(() => { A.setMode('all', null, false, ME); A.fit(true); }), fitF: mine(() => A.fit(true)),
  addTel: mine(() => { openAdd(ME, 'down'); toEnd(); }), addKinTel: mine(() => { ACT.kinAdd('s6:sib:s6'); toEnd(); }), addMate: mine(() => openAdd('p12', 'mate', '', 'p12')), addKin: mine(() => ACT.kinAdd('s6:sib:s6')),
  famMe: mine(() => openSheet(ME)), famPick: mine(() => ACT.fam('p12')), famAdd: mine(() => openAdd('p12', 'mate', '', 'p12')), famWife: mine(() => ACT.fam('s6')), famDau: mine(() => ACT.fam('p11')), famKid: mine(() => ACT.fam('p14')), about: inMe(() => ACT.about()),
  posSib: mine(() => { openAdd(ME, 'left'); ACT.addRel('obro'); }), posMany: mine(() => { openAdd(ME, 'left'); ACT.addRel('obro'); ACT.addPos(4); }), posFlip: mine(() => { openAdd(ME, 'left'); ACT.addRel('ybro'); ACT.addPos(1); }), posKid: mine(() => { openAdd(ME, 'down'); ACT.addRel('son'); ACT.addPos(2); }), posKin: mine(() => { ACT.kinAdd('s6:sib:s6'); ACT.kaRel('obro'); }),
  posYear: tryBook((me, add) => { const a = add('obro', me, '李强', 1958); add('obro', me, '李刚', 1961); add('ybro', me, '李军', 1968); setTimeout(() => { ACT.edit(a.id); ED.b = dayOf(1963); ACT.edSave(); }); }),
  posMe: () => { SCENE.solo(); setTimeout(() => { ACT.edit(ME); ACT.addPos(3); }); }, solo: tryBook(() => {}), posHole: tryBook((me, add) => { Object.assign(add('obro', me, '李强', 1958), { nth: 2 }); Object.assign(add('obro', me, '李刚', 1961), { nth: 4 }); }), posFull: tryBook((me, add) => { [1951, 1953, 1955, 1956, 1957, 1958, 1959, 1960, 1961, 1962, 1963, 1964].forEach((b, i) => add('obro', me, '李' + '建国安民立新文武双全福寿'[i], b)); }),
  areaEdit: mine(() => { ACT.edit('p6'); toArea(); }), areaPick: mine(() => { ACT.edit('p6'); toArea(); ACT.areaPick('live'); }), areaCard: () => { SCENE.areaKeep(); }, areaSv: mine(() => ACT.serve()),
  swap: mine(() => { const next = ([t, ...rest], ms) => { pressT = setTimeout(() => { $(`#tab3 [data-t="${t}"]`).click(); if (rest.length) next(rest, 1500); }, ms); }; next(['C', 'focus', 'C', 'all', 'C', 'focus'], 800); }), // 自己来回切一遍
  onlyAll: mine(() => $('#btnZoom').click()), onlyNear: inTree(() => { A.setMode('all', null, false, ME); $('#btnZoom').click(); setTimeout(() => $('#btnZoom').click(), 900); }), onlyC: () => { go('C'); $('#btnZoom').click(); }, landKeys: inTree(() => { A.setMode('all', null, false, ME); setLand(true); pressT = setTimeout(() => ACT.onlyOff(), 700); }), onlyLand: inTree(() => { A.setMode('all', null, false, ME); setLand(true); }), pinch: mine(() => setTimeout(guideOn, 300)), pinch1: mine(() => { guideDone = false; try { localStorage.removeItem('pinch'); } catch (e) {} splash(); }), // 当成第一次打开，从头走一遍
 
  wx: mine(() => ACT.wx()), wxSend: mine(() => ACT.wxSend()), wxOpen: () => ACT.wxOpen(), bioEdit2: mine(() => { ACT.edit('p6'); toEnd(); }),
  many: tryBook((me, add) => { crowd(me, add); setTimeout(() => A.setMode('all', null, false, ME)); }), shareLogo: inMe(() => ACT.intro()),
  zoomMax: mine(() => A.zoom(2)), zoomMin: inTree(() => { A.setMode('all', null, false, ME); A.fit(false); }), landBtn: mine(() => {}), landAll: inTree(() => { A.setMode('all', null, false, ME); setLand(true); }), landF: mine(() => setLand(true)), landC: () => { closeSheet(); go('C'); setLand(true); mark('landC'); }, landCard: mine(() => { setLand(true); openSheet('p6'); }), landAdd: mine(() => { setLand(true); press('down', 'p11'); }),
  dauAdd: mine(() => press('down', 'p11')), waiAll: inTree(() => A.setMode('all', null, false, 'p7')), waiC: () => { closeSheet(); go('C'); C.pan('p7'); mark('waiC'); }, waiOff: setting({ wai: false }, () => A.setMode('all', null, false, 'p7')), waiSet: mine(() => { setMore = true; openSettings(); toMid($('#sheet [data-set=wai]')); }),
  genC: () => { closeSheet(); go('C'); C.open(); mark('genC'); }, genPan: () => { closeSheet(); go('C'); C.pan('p8'); mark('genPan'); }, noPhoto: tryBook(kids), flash: tryBook((me, add) => { const p = add('son', me, '李强', 1990, 0); clearTimeout(pressT); pressT = setTimeout(() => { if (byId[p.id]) A.added(p.id); }, 400); }),
  near: mine(() => A.near(true)), nearC: () => { closeSheet(); go('C'); C.near(true); }, cam: mine(() => ACT.pages()), records: inMe(() => ACT.records()), zbEdit: inMe(() => ACT.zbEdit()), moves: inMe(() => ACT.moves()), quit: inMe(() => ACT.quit()), quit2: inMe(() => ACT.quitTo('p9')),
  cardNew: mine(() => A.setMode('focus', ME, false)), tickCard: mine(() => {}), tickAll: inTree(() => A.setMode('all', null, false, ME)), hallTop: inTree(() => A.setMode('all', null, false, 'p2')), tickNo: mine(() => openSheet('p11')),
  cardAll: inTree(() => A.setMode('all', null, false, ME)), cardFar: inTree(() => { A.setMode('all', null, false, ME); A.fit(false); }), cardNoAv: setting({ photo: false }, () => A.setMode('focus', ME, false)),
  splash: () => { go('A'); splash(); mark('splash'); }, splashNew: newbie(() => splash()), fresh: newbie(() => {}), freshPeek: () => { his('朋友'); ACT.introPeek(); }, freshCard: () => { his('朋友'); ACT.introPeek(); openSheet('d2'); },
  ...Object.fromEntries(SLOS.map((t, i) => ['slo' + i, () => splash(t)])), joinFirst: () => splash(SLOS[0], { ...JOIN, here: [0, 0] }), joinOne: () => splash(SLOS[0], { all: [1, 1], city: JOIN.city, here: [1, 1], still: true }), joinNone: () => splash(SLOS[0], { ...JOIN, city: '' }),
  find: newbie(() => ACT.find()), findGo: newbie(() => ACT.findGo()), findNo: newbie(() => ACT.findNo()), few: newbie(() => { ACT.findGo(); go('C'); }),
  empty: () => ACT.newBook(), peekOwn: () => { ACT.newBook(); ACT.introPeek('new'); }, newUp: plant('up'), newUpOk: plant('up', 'father', '李国富'), newFill: plant('up', 'father', '李国富', () => ACT.meFill()), newKid: plant('down'), newMom: plant('up', 'mother', '赵英'),
  recomRow: () => setTab('me'), recom: inMe(() => ACT.recom()), intro: inMe(() => ACT.intro()), introPeek: () => ACT.introPeek(), 
  giftNew: () => { ACT.newBook(); ACT.giftNew(); }, giftTree: tryGift(() => {}), giftCard: tryGift(() => openSheet(byId[ME].father)), giftSend: tryGift(() => ACT.giftSend()), giftPeek: tryGift(() => ACT.giftPeek()), giftYes: tryGift(() => { ACT.giftPeek(); ACT.giftYes(); }),
  giftTake: tryGift(() => { ACT.giftPeek(); ACT.giftTake(); }), giftBack: tryGift(() => { ACT.giftGo(); ACT.book('zhang'); ACT.books(); }), giftOff: tryGift(() => ACT.giftOff()), books: mine(() => ACT.books()), xu: inTree(() => useBook('xu')), todo: () => { BOOK.pending = [PEND]; drawTodo(); setTab('feed'); }, dead: inTree(() => openSheet('p1')), grave: inTree(() => openGrave('p1')), graveNew: inTree(() => ACT.graveEdit('p2')), serve: inTree(() => ACT.serve()),
  priv: inTree(() => openSheet('p9')), privacy: inMe(() => ACT.privacy()), pages: mine(() => ACT.pageType(0)),
  tip: inMe(() => ACT.tip()), tipX: inMe(() => ACT.tip('x')), feedback: inMe(() => ACT.feedback()), fbDone: inMe(() => { ACT.feedback(); $('#fbT').value = '字能不能再大一点'; ACT.fbSend(); }),
};
// 直系、全族 ↔ 吊线图：两张图不一样，没法像直系、全族那样把卡片挪过去，就让两张图的镜头一起动：同一个人叠在一起，去吊线图是一起缩小，回来是一起放大，旧的淡出、新的淡入
let swapEnd = null; // 还没走完就又切了：先把上一次的收好
function swapTo(t) {
  if (swapEnd) swapEnd(); const was = cur, X = was === 'C' ? C : A, xs = X.pz.rest(); go(t === 'C' ? 'C' : 'A');
  if (t === 'all' && A.mode !== 'all') A.setMode('all', null, false, A.focusId); if (t === 'focus' && A.mode !== 'focus') A.setMode('focus', ME, false);
  const Y = cur === 'C' ? C : A, ye = Y.pz.rest(), id = [A.focusId, ME, BOOK.root].find(i => i && A.at(i) && C.at(i)); if (!id || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const xs9 = V => { const a = [...P, ...REL].filter(p => A.at(p.id) && C.at(p.id)).map(p => V.at(p.id).x); return Math.max(...a) - Math.min(...a); }, w = xs9(C); // 同样这些人，家族树比吊线图宽几倍，两边就差几倍
  const n = Math.min(2.4, Math.max(1.5, w ? xs9(A) / w : 2)), r = cur === 'C' ? n : 1 / n, p = X.at(id), q = Y.at(id);
  const over = (c, a, b, s) => ({ s, tx: a.x * c.s + c.tx - b.x * s, ty: a.y * c.s + c.ty - b.y * s }); // 另一张图放到 s 倍时，怎么摆才和现在这张叠上
  const vx = $('#v' + was), vy = $('#v' + cur); vx.classList.add('leave'); vy.classList.add('enter');
  swapEnd = () => { swapEnd = null; vx.classList.remove('leave'); vy.classList.remove('enter'); X.pz.set(xs); }; // 离开的那张停回原处，回来还是刚才的样子
  const t0 = performance.now(); Y.pz.morph(over(xs, p, q, xs.s * r), ye, t0); X.pz.morph(xs, over(ye, q, p, ye.s / r), t0, () => swapEnd && swapEnd());
}
function go(v) {
  if (swapEnd) swapEnd();
  clearTimeout(pressT); // 上一个场景里演示点 ＋ 的，还没点就换了场景：不点了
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
  updateNav();
}
function mark(v) { document.querySelectorAll('[data-go]').forEach(el => el.classList.toggle('on', el.dataset.go === v)); }
document.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', () => { guideDone = true; splashOff(); closeSheet(); hisOff(); if (BOOK.k !== 'zhang') useBook('zhang'); delete BOOKS.tmp; if (undo) { undo(); undo = null; } setLand(false); if (tab === 'tree') setOnly(false); go(el.dataset.go); })); // 验收页的场景都在张氏这本里看
$('#tab3').addEventListener('click', e => {
  const i = e.target.closest('i'); if (!i) return;
  if ((i.dataset.t === 'C') !== (cur === 'C')) return swapTo(i.dataset.t); if (cur === 'C') return;
  if (i.dataset.t === 'all' && A.mode !== 'all') A.setMode('all', null, true, A.focusId);
  if (i.dataset.t === 'focus' && A.mode !== 'focus') A.setMode('focus', ME, true);
});
$('#btnSet').addEventListener('click', openSettings);
$('#season').addEventListener('click', e => { clearTimeout(seasonT); seasonDone = true; e.currentTarget.classList.remove('open'); }); // 已经知道能点了，回来只有灯笼
document.querySelectorAll('.tab').forEach(el => el.addEventListener('click', () => setTab(el.dataset.tab)));
// 在当前这张图里生效，不切标签
$('#btnZoom').addEventListener('click', () => { const V = cur === 'C' ? C : A, w = V.whole(); setOnly(true); w ? V.near(true) : V.fit(true); });
$('#phone').style.setProperty('--paperImg', `url("${PAPER_DATA}")`); $('#phone').style.setProperty('--suImg', `url("${SU_DATA}")`);
$('#ttl').classList.add('sw'); drawTodo();
updateNav(); // 先把顶部标签行画出来，舞台高度才是最终的，第一次取景才不会算错
go('A'); turn();
splash(); // 有自己的族谱：背后已经是上次看的那本
