// 族谱小程序预览：手机界面 + 全部交互。review.html（验收页）和根目录 index.html（展示页）共用。
// 页面里放一个 <div id="app"></div>，本脚本把手机界面插进去。
document.getElementById('app').outerHTML = `<div class="phone" id="phone">
  <div class="art" id="art"></div>
  <div class="nav"><span class="ttl"><svg class="seal-logo" viewBox="0 0 24 24">
      <filter id="sealRough"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6"/></filter>
      <filter id="sealWear"><feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="1" seed="9"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -9 6.2"/><feComposite in2="SourceGraphic" operator="in"/></filter>
      <g filter="url(#sealRough)"><rect x="1.5" y="1.5" width="21" height="21" rx="2.5" fill="#a33a2c"/>
      <text x="12" y="17.6" text-anchor="middle" font-size="15" font-weight="700" fill="#f6efe2" font-family="Songti SC,STSong,serif">张</text></g>
      <rect x="1" y="1" width="22" height="22" fill="#f4eee2" filter="url(#sealWear)" opacity=".55"/>
    </svg><span class="t serif">张氏族谱</span></span><div class="capsule">···<i></i>◎</div></div>
  <div class="pg on" id="pgTree">
  <div class="head">
    <div class="hall"><b class="serif">清河堂</b><br>五世 · 25 人 · 已认领 5 人</div>
    <div class="tab3" id="tab3"></div>
    <div class="tools">
      <span class="ibtn" id="btnSet" title="显示设置"><svg viewBox="0 0 16 16"><path d="M1.5 4h13M1.5 8h13M1.5 12h13"/><circle cx="5" cy="4" r="1.7"/><circle cx="11" cy="8" r="1.7"/><circle cx="7" cy="12" r="1.7"/></svg></span>
      <span class="ibtn" id="btnMe" title="回到我"><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="1.6"/><path d="M8 0.5v2M8 13.5v2M0.5 8h2M13.5 8h2"/></svg></span>
      <span class="ibtn" id="btnFit" title="全览"><svg viewBox="0 0 16 16"><path d="M1.5 5.5v-4h4M10.5 1.5h4v4M14.5 10.5v4h-4M5.5 14.5h-4v-4"/></svg></span>
    </div>
  </div>
  <div class="stage">
    <div class="view" id="vA"><svg class="pz" id="svgA"><defs><clipPath id="treeClip"><rect id="treeClipR" x="38" y="-99999" width="199999" height="199999"/></clipPath></defs><g clip-path="url(#treeClip)"><g id="gA" class="instant"></g></g></svg></div>
    <div class="view" id="vC"><svg class="pz" id="svgC"><g id="gC"></g></svg></div>
  </div>
  <div class="hint" id="hint"></div>
  </div>
  <div class="pg" id="pgFeed"><div class="scroll" id="feed"></div></div>
  <div class="pg" id="pgMe"><div class="scroll" id="mine"></div></div>
  <div class="tabs">
    <div class="tab on" data-tab="tree"><svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M12 7.5v4M6 15.5v-4h12v4"/></svg>族谱</div>
    <div class="tab" data-tab="feed"><svg viewBox="0 0 24 24"><path d="M5 4h14v16H5z"/><path d="M8.5 9h7M8.5 13h7M8.5 17h4"/></svg>动态</div>
    <div class="tab" data-tab="me"><svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.5"/><path d="M4.5 20c1.2-4 4-6 7.5-6s6.3 2 7.5 6"/></svg>我的</div>
  </div>
  <div class="mask" id="mask"></div>
  <div class="sheet" id="sheet"></div>
  <div class="toast" id="toast"></div>
</div>`;
// ---------- 示例数据（虚构） ----------
const P = [
  {id:'p1', name:'张德厚', g:'m', b:1902, d:1971, gen:1, spouse:'s1', call:'太爷爷', rank:'长子', place:'山东潍县'},
  {id:'s1', name:'李淑贞', g:'f', b:1905, d:1980, gen:1, call:'太奶奶'},
  {id:'p2', name:'张永福', g:'m', b:1928, d:1999, gen:2, father:'p1', mother:'s1', spouse:'s2', call:'爷爷', rank:'长子'},
  {id:'s2', name:'陈桂芳', g:'f', b:1930, d:2008, gen:2, call:'奶奶'},
  {id:'p3', name:'张永禄', g:'m', b:1932, d:2010, gen:2, father:'p1', mother:'s1', spouse:'s3', call:'二爷爷', rank:'次子'},
  {id:'s3', name:'刘玉兰', g:'f', b:1935, gen:2, call:'二奶奶'},
  {id:'p4', name:'张秀英', g:'f', b:1936, d:2019, gen:2, father:'p1', mother:'s1', spouse:'s4', call:'姑奶奶', rank:'长女'},
  {id:'s4', name:'赵国栋', g:'m', b:1934, d:2001, gen:2, call:'姑爷爷'},
  {id:'p5', name:'张建国', g:'m', b:1953, gen:3, father:'p2', mother:'s2', spouse:'s5', call:'大伯', rank:'长子', phone:'13562871034'},
  {id:'s5', name:'孙美华', g:'f', b:1955, gen:3, call:'大伯母'},
  {id:'p6', name:'张建军', g:'m', b:1957, gen:3, father:'p2', mother:'s2', spouse:'s6', call:'爸爸', rank:'次子', claimed:true, phone:'13905364471'},
  {id:'s6', name:'王秀兰', g:'f', b:1959, gen:3, call:'妈妈', claimed:true, phone:'13905368820'},
  {id:'p7', name:'张建芳', g:'f', b:1961, gen:3, father:'p2', mother:'s2', spouse:'s7', call:'姑姑', rank:'长女'},
  {id:'s7', name:'周文涛', g:'m', b:1960, gen:3, call:'姑父'},
  {id:'p8', name:'张建华', g:'m', b:1958, gen:3, father:'p3', mother:'s3', spouse:'s8', call:'堂叔', rank:'长子'},
  {id:'s8', name:'吴丽', g:'f', b:1961, gen:3, call:'堂婶'},
  {id:'p9', name:'张志强', g:'m', b:1978, gen:4, father:'p5', mother:'s5', spouse:'s9', call:'堂哥', rank:'长子', claimed:true, phone:'13806361928'},
  {id:'s9', name:'林娜', g:'f', b:1980, gen:4, call:'堂嫂'},
  {id:'p10', name:'张志远', g:'m', b:1985, gen:4, father:'p6', mother:'s6', spouse:'s10', call:'我', rank:'长子', claimed:true, me:true, phone:'13853672716'},
  {id:'s10', name:'许静', g:'f', b:1987, gen:4, call:'妻子', claimed:true, phone:'15065312290'},
  {id:'p11', name:'张志红', g:'f', b:1989, gen:4, father:'p6', mother:'s6', call:'妹妹', rank:'长女'},
  {id:'p12', name:'张志明', g:'m', b:1990, gen:4, father:'p8', mother:'s8', call:'堂弟', rank:'长子'},
  {id:'p13', name:'张宏宇', g:'m', b:2005, gen:5, father:'p9', mother:'s9', call:'堂侄', rank:'长子'},
  {id:'p14', name:'张宏博', g:'m', b:2013, gen:5, father:'p10', mother:'s10', call:'儿子', rank:'长子'},
  {id:'p15', name:'张宏欣', g:'f', b:2016, gen:5, father:'p10', mother:'s10', call:'女儿', rank:'长女'},
];
const GEN = ['一','二','三','四','五'], ZIBEI = ['德','永','建','志','宏'];
const byId = Object.fromEntries(P.map(p => [p.id, p]));
const ME = 'p10';
const partnerOf = p => p.spouse ? byId[p.spouse] : P.find(x => x.spouse === p.id);
const isBlood = p => !!p.father || p.id === 'p1';
const bloodOf = p => isBlood(p) ? p : partnerOf(p);
const yrs = p => p.d ? `${p.b}–${p.d}` : `${p.b} 年生`;
const mask = s => s ? s.slice(0, 3) + '****' + s.slice(-4) : '未填写';
const ta = p => p.me ? '我' : (p.g === 'm' ? '他' : '她');
const $ = s => document.querySelector(s);
const fullKids = p => P.filter(x => x.father === p.id).sort((a, b) => a.b - b.b);

// ---------- 宣纸配色 ----------
const T = {
  line: '#b5a58f', band: '#ece4d5', bandInk: '#857a6c', zibei: '#a33a2c', rule: '#e3d8c5',
  cardFill: 'rgba(255,251,243,.86)', cardStroke: '#ddcfb7', deadFill: 'rgba(234,225,210,.86)', name: '#2b2520', nameDead: '#6f655a', sub: '#8b8072', accent: '#a33a2c',
  male: '#55707d', female: '#9c6670', dead: '#aa9e8f', avInk: '#fff',
  cInk: '#2b2520', cSub: '#6f655a', cLine: '#5a4e44', cTitle: '#2b2520' };

// ---------- 宣纸纹理：细纤维噪点 + 长纤维 + 大块深浅不匀，全部是 SVG 滤镜算出来的，不用图片 ----------
const svgURI = s => 'data:image/svg+xml,' + encodeURIComponent(s);
const PAPER_DATA = svgURI(`<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'>
  <filter id='a'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' seed='3' stitchTiles='stitch'/>
    <feColorMatrix values='0 0 0 0 .40  0 0 0 0 .31  0 0 0 0 .20  0 0 0 .55 -.18'/></filter>
  <filter id='b'><feTurbulence type='turbulence' baseFrequency='.045' numOctaves='4' seed='8' stitchTiles='stitch'/>
    <feColorMatrix values='0 0 0 0 .50  0 0 0 0 .41  0 0 0 0 .29  0 0 0 1.5 -.62'/></filter>
  <filter id='c'><feTurbulence type='fractalNoise' baseFrequency='.012' numOctaves='2' seed='21' stitchTiles='stitch'/>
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
function artSVG(w, h) {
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
        <path d="M${w * .5},${h * .19} q4,-4 8,0 q4,-4 8,0"/><path d="M${w * .5 + 24},${h * .19 - 12} q3,-3 6,0 q3,-3 6,0"/><path d="M${w * .5 - 18},${h * .19 - 17} q2.5,-2.5 5,0 q2.5,-2.5 5,0"/>
      </g></svg>`;
}
function drawArt() {
  const art = $('#art'), r = art.getBoundingClientRect();
  art.innerHTML = artSVG(r.width, r.height);
}

// ---------- 头像：demo 用画的头像代替照片；没头像（photo:false）时显示名字最后一个字 ----------
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const SKIN = ['#f1d4ba', '#ecc9a9', '#e5bf9d'], CLOTH = ['#4f6372', '#8a5a44', '#5d6e5a', '#6f6a63', '#7a4a52', '#3f4f5f'], AVBG = ['#e8e1d4', '#dfe4e0', '#ecdfd8', '#e4dccb'];
const hasPhoto = p => p.photo !== false;
function avatarArt(p) { // 40×40，外面裁成圆
  const h = hash(p.id), age = (p.d || 2026) - p.b, kid = age < 16, old = age >= 62, f = p.g === 'f';
  const skin = SKIN[h % 3], cloth = CLOTH[h % CLOTH.length], bg = AVBG[h % AVBG.length];
  const hair = old ? '#cdc7bd' : (age >= 50 ? '#57504a' : '#2e2925');
  let back = '', front, extra = '';
  if (f && old) { // 老太太：短发，脑后挽个髻
    back = `<circle cx="20" cy="8.6" r="4.3" fill="${hair}"/>`;
    front = `<path d="M11.2,19.5 Q10.4,9.6 20,9.6 Q29.6,9.6 28.8,19.5 Q27.4,13.6 20,13.9 Q12.6,13.6 11.2,19.5Z" fill="${hair}"/>`;
  } else if (f && kid) { // 小姑娘：两个小辫
    back = `<circle cx="10.2" cy="16.5" r="3.5" fill="${hair}"/><circle cx="29.8" cy="16.5" r="3.5" fill="${hair}"/>`;
    front = `<path d="M11.4,19 Q11,9.8 20,9.8 Q29,9.8 28.6,19 Q26,13.5 20,15 Q14,13.5 11.4,19Z" fill="${hair}"/>`;
  } else if (f) { // 成年女性：披肩长发
    back = `<path d="M10.4,19 Q10,8.8 20,8.8 Q30,8.8 29.6,19 L31,32 L9,32Z" fill="${hair}"/>`;
    front = `<path d="M11.4,18.5 Q12,10.4 20,10.4 Q28,10.4 28.6,18.5 Q25.5,12.8 19,14.6 Q14.5,15.2 11.4,18.5Z" fill="${hair}"/>`;
  } else { // 男性：短发；老人一半戴眼镜
    front = old
      ? `<path d="M11.7,18.2 Q11.4,10.2 20,10 Q28.6,10.2 28.3,18.2 Q27.6,14.6 26,13.6 Q20,12.6 14,13.6 Q12.4,14.6 11.7,18.2Z" fill="${hair}"/>`
      : `<path d="M11.6,18 Q11,9.2 20,9.2 Q29,9.2 28.4,18 Q27.6,13.2 20,13.5 Q12.4,13.2 11.6,18Z" fill="${hair}"/>`;
    if (old && h % 2) extra = `<g fill="none" stroke="#4a4038" stroke-width=".8"><circle cx="16.8" cy="20" r="2.5"/><circle cx="23.2" cy="20" r="2.5"/><path d="M19.3,20H20.7"/></g>`;
  }
  const blush = f || kid ? `<circle cx="14.8" cy="23" r="1.5" fill="#e6a493" opacity=".45"/><circle cx="25.2" cy="23" r="1.5" fill="#e6a493" opacity=".45"/>` : '';
  return `<rect width="40" height="40" fill="${bg}"/>${back}
    <path d="M4,42 Q5,30.5 20,30 Q35,30.5 36,42Z" fill="${cloth}"/><path d="M16.6,30.3 L20,34.2 L23.4,30.3" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1"/>
    <rect x="17.2" y="25" width="5.6" height="6" fill="${skin}"/>
    <ellipse cx="11.7" cy="20.6" rx="1.3" ry="2" fill="${skin}"/><ellipse cx="28.3" cy="20.6" rx="1.3" ry="2" fill="${skin}"/>
    <ellipse cx="20" cy="19.6" rx="8.2" ry="${kid ? 8.6 : 9.2}" fill="${skin}"/>${front}${blush}
    <circle cx="16.8" cy="20" r=".95" fill="#3a302a"/><circle cx="23.2" cy="20" r=".95" fill="#3a302a"/>
    <path d="M18,24 Q20,25.4 22,24" stroke="#a0644f" stroke-width=".9" fill="none" stroke-linecap="round"/>${extra}`;
}
// 已故的人：褪色成老照片
const AV_DEFS = `<clipPath id="avClip"><circle cx="20" cy="20" r="20"/></clipPath><filter id="avOld"><feColorMatrix type="saturate" values="0.12"/></filter>`;
let avN = 0;
const avatarSVG = p => { const k = ++avN;
  return `<svg viewBox="0 0 40 40"><defs><clipPath id="avc${k}"><circle cx="20" cy="20" r="20"/></clipPath><filter id="avo${k}"><feColorMatrix type="saturate" values="0.12"/></filter></defs><g clip-path="url(#avc${k})"${p.d ? ` filter="url(#avo${k})"` : ''}>${avatarArt(p)}</g></svg>`; };

// ---------- 通用：按支系排布// ---------- 通用：按支系排布 ----------
function layoutTree(opt) {
  const pos = {}, kids = opt.kids || fullKids;
  const K = p => { const k = kids(p); return opt.reverse ? k.slice().reverse() : k; };
  function measure(p) {
    const ks = K(p), uw = opt.unitW(p);
    let kw = 0; ks.forEach((k, i) => { kw += measure(k) + (i ? opt.gap : 0); });
    pos[p.id] = { w: Math.max(uw, kw), kw, uw };
    return pos[p.id].w;
  }
  function place(p, x0) {
    const ks = K(p), o = pos[p.id];
    o.y = opt.top + (p.gen - 1) * opt.rowH;
    let cx;
    if (ks.length) {
      let x = x0 + (o.w - o.kw) / 2; const cs = [];
      ks.forEach(k => { place(k, x); cs.push(pos[k.id].cx); x += pos[k.id].w + opt.gap; });
      cx = (cs[0] + cs[cs.length - 1]) / 2;
    } else cx = x0 + o.w / 2;
    o.x = Math.min(Math.max(cx - o.uw / 2, x0), x0 + o.w - o.uw);
    o.cx = o.x + o.uw / 2;
  }
  measure(byId.p1); place(byId.p1, opt.left);
  return { pos, kids: K, width: pos.p1.w + opt.left * 2 };
}
// 父 → 子的连线，拐角做成圆角
function elbow(px, py, cx, cy, by) {
  if (Math.abs(cx - px) < 1) return `M${px},${py}V${cy}`;
  const r = Math.min(8, Math.abs(cx - px) / 2, (by - py) / 2), s = Math.sign(cx - px);
  return `M${px},${py}V${by - r}Q${px},${by} ${px + s * r},${by}H${cx - s * r}Q${cx},${by} ${cx},${by + r}V${cy}`;
}

// ---------- 通用：拖动 / 双指 / 滚轮缩放，单击回调 ----------
function panZoom(svg, g, onTap, onApply) {
  const st = { s: 1, tx: 0, ty: 0 };
  const pts = new Map(); let snap = null, moved = false, downNode = null;
  const apply = () => { g.setAttribute('transform', `translate(${st.tx},${st.ty}) scale(${st.s})`); if (onApply) onApply(st); };
  const local = e => { const r = svg.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const clamp = s => Math.min(2.5, Math.max(0.25, s));
  const takeSnap = () => { snap = { s: st.s, tx: st.tx, ty: st.ty, p: [...pts.values()].map(v => ({ ...v })) }; };
  svg.addEventListener('pointerdown', e => {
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
  function animateTo(s, tx, ty) {
    const a = { ...st }, t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 450), e = 1 - Math.pow(1 - k, 3);
      st.s = a.s + (s - a.s) * e; st.tx = a.tx + (tx - a.tx) * e; st.ty = a.ty + (ty - a.ty) * e; apply();
      if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  return {
    st, clamp,
    size() { const r = svg.getBoundingClientRect(); return { w: r.width, h: r.height }; },
    centerOn(x, y, s, anim) { const r = this.size(); const tx = r.w / 2 - x * s, ty = r.h / 2 - y * s;
      if (anim) animateTo(s, tx, ty); else { st.s = s; st.tx = tx; st.ty = ty; apply(); } },
  };
}

// ---------- 家族树：「全族」和「直系」是同一棵树的两种状态 ----------
// 家族树显示设置（「我的直系」「全族」共用）
const TS = { sub: 'auto', spouse: true, female: true, photo: true, seal: true, band: true };
const A = (() => {
  const CW = 68, CH = 88, SG = 10, RH = 134, TOP = 64, LEFT = 56, BAND = 38;
  const unitW = p => isBlood(p) && partnerOf(p) && TS.spouse ? CW * 2 + SG : CW;
  const svgEl = $('#svgA'), g = $('#gA');
  let nodeEl = {};
  const avColor = p => p.d ? T.dead : (p.g === 'm' ? T.male : T.female);
  const card = p => {
    const dead = !!p.d, me = p.me;
    const av = hasPhoto(p) && TS.photo
      ? `<g transform="translate(${CW / 2 - 17},10) scale(.85)"><g clip-path="url(#avClip)"${dead ? ' filter="url(#avOld)"' : ''}>${avatarArt(p)}</g><circle cx="20" cy="20" r="19.6" fill="none" stroke="rgba(70,50,30,.18)"/></g>`
      : `<circle cx="${CW / 2}" cy="27" r="17" fill="${avColor(p)}"/><text x="${CW / 2}" y="32.5" text-anchor="middle" font-size="15" fill="${T.avInk}" class="serif">${p.name.slice(-1)}</text>`;
    return `<g class="node" data-id="${p.id}" style="cursor:pointer">
      <rect class="frame" width="${CW}" height="${CH}" rx="10" fill="${dead ? T.deadFill : T.cardFill}" stroke="${me ? T.accent : T.cardStroke}" stroke-width="${me ? 2 : 1}"/>
      ${av}
      <text x="${CW / 2}" y="62" text-anchor="middle" font-size="13.5" font-weight="600" fill="${dead ? T.nameDead : T.name}" class="serif">${p.name}</text>
      <text class="yr" x="${CW / 2}" y="78" text-anchor="middle" font-size="10" fill="${T.sub}">${yrs(p)}</text>
      <text class="cl" x="${CW / 2}" y="79" text-anchor="middle" font-size="11.5" font-weight="600" fill="${T.accent}">${p.call}</text>
      ${p.claimed && TS.seal ? `<rect x="${CW - 17}" y="4" width="13" height="13" rx="2" fill="${T.accent}"/><text x="${CW - 10.5}" y="13.8" text-anchor="middle" font-size="9" fill="#fff" class="serif">认</text>` : ''}
      ${me ? `<rect x="-5" y="-7" width="19" height="15" rx="3" fill="${T.accent}"/><text x="4.5" y="4.3" text-anchor="middle" font-size="10.5" fill="#fff" class="serif">我</text>` : ''}
    </g>`;
  };

  const treeKids = p => fullKids(p).filter(k => TS.female || k.g === 'm'); // 设置里可以不看本族女儿
  function compute(focusId) {
    if (!focusId) return { L: layoutTree({ unitW, kids: treeKids, gap: 18, rowH: RH, top: TOP, left: LEFT }), kids: treeKids };
    const fb = bloodOf(byId[focusId]);
    const pathChild = {}; let q = fb;
    while (q.father) { pathChild[q.father] = q.id; q = byId[q.father]; }
    // 直系只留：通到焦点的祖辈、焦点的同父兄弟姐妹、焦点的子孙；旁系直接不显示
    const desc = new Set([fb.id]);
    const kids = p => {
      const all = treeKids(p);
      if (desc.has(p.id)) { all.forEach(k => desc.add(k.id)); return all; }
      if (p.id === fb.father) return fullKids(p).filter(k => k === fb || TS.female || k.g === 'm'); // 看的是女儿本人时，她自己总要在
      if (pathChild[p.id]) return fullKids(p).filter(k => k.id === pathChild[p.id]);
      return [];
    };
    return { L: layoutTree({ unitW, kids, gap: 18, rowH: RH, top: TOP, left: LEFT }), kids };
  }
  function lineD(R) {
    let d = '';
    Object.keys(R.L.pos).forEach(id => {
      const p = byId[id]; if (!p) return;
      const o = R.L.pos[id], sp = TS.spouse && partnerOf(p), ks = R.kids(p);
      const midY = o.y + CH / 2;
      if (sp) d += `M${o.x + CW},${midY}H${o.x + CW + SG}`;
      if (!ks.length) return;
      const px = sp ? o.x + CW + SG / 2 : o.x + CW / 2, py = sp ? midY : o.y + CH + 2, by = o.y + CH + 22;
      ks.forEach(k => {
        const kp = R.L.pos[k.id];
        d += elbow(px, py, kp.x + CW / 2, kp.y, by);
      });
    });
    return d;
  }
  let FULL = compute(null);
  let mode = 'focus', focusId = ME, bounds = null;
  // "几世 · 字辈"竖栏贴在屏幕左边：跟着上下拖动和缩放，不跟着左右拖走
  const bandG = document.createElementNS('http://www.w3.org/2000/svg', 'g'); svgEl.appendChild(bandG);
  const pz = panZoom(svgEl, g, id => {
    openSheet(id);
  }, st => { bandG.setAttribute('transform', `translate(0,${st.ty}) scale(${st.s})`); bandG.style.display = TS.band ? '' : 'none';
    // 字辈栏是半透明的（透出远山），树拖到栏下面的部分剪掉，免得和字辈叠在一起
    $('#treeClipR').setAttribute('x', TS.band ? BAND * st.s : 0); });

  function render() {
    const W = FULL.L.width + 20, H = TOP + 5 * RH + 40;
    let deco = '', band = `<rect x="0" y="-3000" width="${BAND}" height="${H + 6000}" fill="${T.band}" fill-opacity=".38"/>
      <line x1="${BAND}" x2="${BAND}" y1="-3000" y2="${H + 3000}" stroke="${T.rule}"/>`;
    for (let i = 0; i < 5; i++) {
      const y = TOP + i * RH;
      if (i) deco += `<line x1="-2000" x2="${W + 2000}" y1="${y - 23}" y2="${y - 23}" stroke="${T.rule}" stroke-dasharray="2 5"/>`;
      band += `<text x="${BAND / 2}" y="${y + CH / 2 - 6}" text-anchor="middle" font-size="12" fill="${T.bandInk}" class="serif">${GEN[i]}世</text>
        <text x="${BAND / 2}" y="${y + CH / 2 + 12}" text-anchor="middle" font-size="13" font-weight="600" fill="${T.zibei}" class="serif">${ZIBEI[i]}</text>`;
    }
    bandG.innerHTML = band;
    g.innerHTML = `<defs>${AV_DEFS}</defs>` + deco + `<path id="lnA" class="fade" stroke="${T.line}" stroke-width="1.2" fill="none"/>
` + P.map(card).join('');
    nodeEl = {};
    P.forEach(p => { nodeEl[p.id] = g.querySelector(`.node[data-id="${p.id}"]`); });
  }

  function setMode(m, fid, anim, centerId, keepCam) {
    mode = m; focusId = m === 'focus' ? fid : null;
    const R = m === 'focus' ? compute(focusId) : FULL;
    const place = {};
    Object.entries(R.L.pos).forEach(([id, o]) => {
      const p = byId[id]; if (!p) return;
      place[id] = [o.x, o.y];
      const sp = partnerOf(p); if (sp && TS.spouse) place[sp.id] = [o.x + CW + SG, o.y];
    });
    g.classList.toggle('instant', !anim);
    P.forEach(p => {
      const el = nodeEl[p.id], at = place[p.id];
      if (at) el.style.transform = `translate(${at[0]}px,${at[1]}px)`;
      el.style.opacity = at ? 1 : 0; el.style.pointerEvents = at ? '' : 'none';
      const isF = m === 'focus' && p.id === focusId && !p.me;
      const fr = el.querySelector('.frame');
      fr.setAttribute('stroke', p.me || isF ? T.accent : T.cardStroke); fr.setAttribute('stroke-width', p.me ? 2 : (isF ? 1.8 : 1)); fr.setAttribute('stroke-dasharray', isF ? '5 3' : '');
    });
    // 名字下面：自动 = 直系显示称呼、全族显示生卒年
    svgEl.classList.toggle('callmode', TS.sub === 'call' || (TS.sub === 'auto' && m === 'focus'));
    const ln = $('#lnA'), d = lineD(R);
    const swap = () => { ln.setAttribute('d', d); ln.style.opacity = 1; };
    if (anim) { ln.style.opacity = 0; setTimeout(swap, 380); } else swap();
    const xs = [], ys = [];
    Object.values(place).forEach(([x, y]) => { xs.push(x, x + CW); ys.push(y, y + CH); });
    bounds = { x0: 0, x1: Math.max(...xs) + 14, y0: Math.min(...ys) - 24, y1: Math.max(...ys) + 20 };
    if (!keepCam) {
      if (m === 'focus') {
        const f = place[focusId] || place[bloodOf(byId[focusId]).id], vs = pz.size(); // 配偶被设置隐藏时，以血亲本人为中心
        const fitS = Math.min(vs.w / (bounds.x1 - bounds.x0), vs.h / (bounds.y1 - bounds.y0));
        if (fitS >= 0.62) pz.centerOn((bounds.x0 + bounds.x1) / 2, (bounds.y0 + bounds.y1) / 2, Math.min(0.9, fitS), anim);
        else { // 放不下就以焦点为中心，但不让画面露出树外的空白
          const s = 0.8, hw = vs.w / 2 / s, hh = vs.h / 2 / s;
          const cl = (v, a, b) => a > b ? (a + b) / 2 : Math.min(Math.max(v, a), b);
          pz.centerOn(cl(f[0] + CW / 2, bounds.x0 + hw, bounds.x1 - hw), cl(f[1] + CH / 2, bounds.y0 + hh, bounds.y1 - hh), s, anim);
        }
      } else if (centerId) { const o = place[centerId]; pz.centerOn(o[0] + CW / 2, o[1] + CH / 2 + RH / 2, 0.75, anim); }
    }
    updateNav();
  }
  render();
  return {
    setMode, get mode() { return mode; },
    count(fid) { const R = compute(fid); let n = 0; Object.keys(R.L.pos).forEach(id => { const p = byId[id]; if (p) n += partnerOf(p) && TS.spouse ? 2 : 1; }); return n; }, get focusId() { return focusId; },
    redraw() { // 设置改了：重排、重新取景
      FULL = compute(null); render(); setMode(mode, focusId, false);
      if (mode === 'all') { const o = FULL.L.pos[ME]; pz.centerOn(o.x + CW / 2, o.y + CH / 2, 0.85, false); } },
    me(anim) { if (mode === 'focus') return setMode('focus', ME, anim);
      const o = FULL.L.pos[ME]; pz.centerOn(o.x + CW / 2, o.y + CH / 2, 0.85, anim); },
    fit(anim) { const vs = pz.size(), b = bounds;
      const s = pz.clamp(Math.min(vs.w / (b.x1 - b.x0 + 10), vs.h / (b.y1 - b.y0 + 20)));
      pz.centerOn((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, s, anim); },
  };
})();

// ---------- 传统吊线图（可在「显示设置」里配置） ----------
const CS = { female: true, spouse: true, years: false, gen: true, trad: true, order: 'right' };
const TR = { 张:'張', 禄:'祿', 国:'國', 军:'軍', 华:'華', 强:'強', 远:'遠', 红:'紅', 陈:'陳', 刘:'劉', 赵:'趙', 栋:'棟', 孙:'孫', 涛:'濤', 吴:'吳', 许:'許', 适:'適', 图:'圖', 兰:'蘭', 贞:'貞', 静:'靜', 丽:'麗' };
const tr = s => CS.trad ? [...s].map(c => TR[c] || c).join('') : s;
const cnYear = y => [...String(y)].map(d => '〇一二三四五六七八九'[d]).join('');
const C = (() => {
  const UW = 34, TOP = 110, LEFT = 34;
  let L, pos, W, H, RH;
  function layout() {
    // 行高随显示项变：配偶、生卒年都竖排在名字下面
    RH = 120 + (CS.spouse ? 36 : 0) + (CS.years ? 72 : 0);
    L = layoutTree({ unitW: () => UW, gap: 16, rowH: RH, top: TOP, left: LEFT, reverse: CS.order === 'right',
      kids: p => fullKids(p).filter(k => CS.female || k.g === 'm') });
    pos = L.pos; W = L.width + 52; H = TOP + 5 * RH + 10;
  }
  const vtext = (s, x, y, size, fill, weight) => [...s].map((ch, i) =>
    `<text x="${x}" y="${y + i * size * 1.12}" text-anchor="middle" font-size="${size}" fill="${fill}" font-weight="${weight || 400}" class="serif">${ch}</text>`).join('');
  const pz = panZoom($('#svgC'), $('#gC'), id => openSheet(id));
  function render() {
    layout();
    let body = '', lines = '';
    Object.keys(pos).map(id => byId[id]).forEach(p => {
      const o = pos[p.id], sp = partnerOf(p), x = o.cx, y0 = o.y + 18;
      const nameH = p.name.length * 20 * 1.12;
      body += vtext(tr(p.name), x, y0, 20, p.me ? T.accent : T.cInk, 600);
      let bottom = y0 + nameH - 14;
      if (sp && CS.spouse) {
        const t = tr(p.g === 'm' ? '配' + sp.name[0] + '氏' : '适' + sp.name);
        body += vtext(t, x, bottom + 18, 12, T.cSub);
        bottom += 18 + t.length * 12 * 1.12 - 8;
      }
      if (CS.years) { // 双行小注：右行生年，左行卒年，汉字数字
        body += vtext('生' + cnYear(p.b), p.d ? x + 5.5 : x, bottom + 16, 9.5, T.cSub); // 在世的只有一行，居中
        if (p.d) body += vtext('卒' + cnYear(p.d), x - 5.5, bottom + 16, 9.5, T.cSub);
        bottom += 16 + 5 * 9.5 * 1.12 - 6;
      }
      body += `<rect class="node" data-id="${p.id}" x="${x - UW / 2}" y="${o.y}" width="${UW}" height="${bottom - o.y + 6}" fill="transparent" style="cursor:pointer"/>`;
      const ks = L.kids(p);
      if (ks.length) {
        const by = o.y + RH - 18, xs = ks.map(k => pos[k.id].cx);
        lines += `M${x},${bottom + 6}V${by}M${Math.min(x, ...xs)},${by}H${Math.max(x, ...xs)}`;
        ks.forEach(k => { lines += `M${pos[k.id].cx},${by}V${pos[k.id].y + 2}`; });
      }
    });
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
      <text x="${W / 2}" y="54" text-anchor="middle" font-size="20" fill="${T.cTitle}" font-weight="600" class="serif" letter-spacing="6">${tr('张氏世系图')}</text>
      <text x="${W / 2}" y="76" text-anchor="middle" font-size="11" fill="${T.cSub}" class="serif" letter-spacing="3">清河堂 · 自始祖德厚公起</text>`;
    if (CS.gen) for (let i = 0; i < 5; i++) {
      const y = TOP + i * RH;
      deco += `<line x1="17" x2="${W - 17}" y1="${y - 10}" y2="${y - 10}" stroke="${T.rule}" stroke-width=".8"/>`;
      deco += vtext(GEN[i] + '世', W - 30, y + 16, 12, T.zibei);
    }
    $('#gC').innerHTML = deco + `<path d="${lines}" stroke="${T.cLine}" stroke-width="1.1" fill="none"/>` + body;
  }
  render();
  return {
    render,
    me(anim) { const o = pos[ME]; pz.centerOn(o.cx, o.y + 60, 1.2, anim); },
    fit(anim) { const vs = pz.size(); pz.centerOn(W / 2, H / 2, pz.clamp(Math.min(vs.w / (W + 16), vs.h / (H + 16))), anim); },
  };
})();
function openSettings() {
  const S = cur === 'C' ? CS : TS;
  const sw = k => `<span class="sw2${S[k] ? ' on' : ''}" data-set="${k}"></span>`;
  const seg = (k, opts) => `<span class="seg">${opts.map(([v, t]) => `<i data-set="${k}" data-v="${v}" class="${String(S[k]) === v ? 'on' : ''}">${t}</i>`).join('')}</span>`;
  const row = (t, d, ctl) => `<div class="set-row"><div><b>${t}</b><span>${d}</span></div>${ctl}</div>`;
  const rows = cur === 'C' ? `<div class="set-t serif">吊线图显示设置</div>
    ${row('本族女儿', '姑奶奶、姑姑、妹妹、女儿等；关掉只看男丁一脉', sw('female'))}
    ${row('配偶', '名字下面的「配李氏」「适赵国栋」', sw('spouse'))}
    ${row('生卒年', '名字下面双行小字：生一九〇二 · 卒一九七一', sw('years'))}
    ${row('世代标尺', '右侧的「一世、二世……」和分隔横线', sw('gen'))}
    ${row('字体', '繁体更像老谱', seg('trad', [['true', '繁体'], ['false', '简体']]))}
    ${row('排行方向', '老谱从右往左读，长子在最右', seg('order', [['right', '长子在右'], ['left', '长子在左']]))}`
  : `<div class="set-t serif">家族树显示设置<small>「我的直系」「全族」通用</small></div>
    ${row('名字下面', '自动：直系显示称呼，全族显示生卒年', seg('sub', [['auto', '自动'], ['call', '称呼'], ['yr', '生卒年']]))}
    ${row('配偶', '关掉只看本族血亲，树更紧凑', sw('spouse'))}
    ${row('本族女儿', '姑奶奶、姑姑、妹妹、女儿等', sw('female'))}
    ${row('头像', '关掉只显示名字最后一个字', sw('photo'))}
    ${row('认领标记', '卡片右上角的朱红「认」字', sw('seal'))}
    ${row('字辈栏', '左侧的「几世 · 字辈」竖栏', sw('band'))}`;
  $('#sheet').innerHTML = `<div class="grab"></div>${rows}<div class="sh-btns"><div class="btn pri" data-done="1">完成</div></div>`;
  $('#mask').classList.add('on'); $('#sheet').classList.add('on');
}

// ---------- 详情卡 ----------
function openSheet(id) {
  const p = byId[id], blood = isBlood(p), sp = partnerOf(p);
  const cells = [
    ['世代', blood ? `第${GEN[p.gen - 1]}世 · ${ZIBEI[p.gen - 1]}字辈` : `第${GEN[p.gen - 1]}世 · 配偶`],
    ['排行', p.rank || '—'],
    [p.d ? '生卒' : '出生', p.d ? `${p.b} – ${p.d}` : `${p.b} 年`],
    ['配偶', sp ? sp.name : '—'],
    ['籍贯', p.place || '山东潍坊'],
    ['手机', p.d ? '—' : mask(p.phone)],
  ];
  let btns;
  if (p.claimed && !p.me) btns = `<div class="btn" data-t="${p.name}已认领：你改完要等${ta(p)}本人确认才生效">编辑（需本人确认）</div>`;
  else if (!p.d && !p.claimed) btns = `<div class="btn pri" data-t="生成分享卡片：「${byId[ME].name}邀请你加入张氏族谱」，发到家族群">邀请认领</div><div class="btn" data-t="还没人认领：树上的人都可以直接改">编辑</div>`;
  else btns = `<div class="btn" data-t="${p.me ? '编辑自己的信息，直接生效' : '已故长辈：树上的人都可以改'}">编辑</div>`;
  btns += `<div class="btn" data-focus="${id}">看${ta(p)}的直系</div>`;
  const st = p.d ? '已故' : (p.claimed ? '<i class="seal serif">认</i>本人已认领' : '未认领 · 家人代录');
  $('#sheet').innerHTML = `<div class="grab"></div><div class="sh-head">${hasPhoto(p) ? `<div class="av">${avatarSVG(p)}</div>` : `<div class="av serif" style="background:${p.d ? T.dead : (p.g === 'm' ? T.male : T.female)};color:${T.avInk}">${p.name.slice(-1)}</div>`}
    <div><div class="sh-name serif">${p.name}<span class="sh-call">${p.me ? '我' : '我叫' + ta(p) + '「' + p.call + '」'}</span></div><div class="sh-st">${st}</div></div></div>
    <div class="sh-grid">${cells.map(c => `<div class="sh-cell"><em>${c[0]}</em>${c[1]}</div>`).join('')}</div>
    <div class="sh-btns">${btns}</div>`;
  $('#mask').classList.add('on'); $('#sheet').classList.add('on');
}
function closeSheet() { $('#mask').classList.remove('on'); $('#sheet').classList.remove('on'); }
$('#mask').addEventListener('click', closeSheet);
$('#sheet').addEventListener('click', e => {
  const c = e.target.closest('[data-set]');
  if (c) { const k = c.dataset.set, v = c.dataset.v;
    const S = cur === 'C' ? CS : TS;
    S[k] = v === undefined ? !S[k] : (v === 'true' ? true : v === 'false' ? false : v);
    if (cur === 'C') { C.render(); C.fit(true); } else A.redraw();
    openSettings(); return; }
  if (e.target.closest('[data-done]')) { closeSheet(); return; }
  const m = e.target.closest('.mini[data-t]'); if (m) return toast('demo：' + m.dataset.t);
  const b = e.target.closest('.btn'); if (!b) return;
  if (b.dataset.focus) { const id = b.dataset.focus; closeSheet(); if (cur !== 'A' || tab !== 'tree') go('A'); A.setMode('focus', id, true); return; }
  toast('demo：' + b.dataset.t);
});
let tt; function toast(s) { const t = $('#toast'); t.textContent = s; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200); }

// ---------- 动态 / 我的（示例数据，时间按 2026-12-20 写） ----------
const ZIBEI_POEM = '德永建志宏家传忠孝远'; // 字辈诗：前五个字已经用到第五世
const pending = [{ by: 'p9', field: '出生年份', from: '1985', to: '1986' }]; // 待我确认的修改
const REMIND = [
  { id: 'p1', kind: '忌日', date: '12 月 23 日', left: 3 },
  { id: 'p15', kind: '10 岁生日', date: '12 月 28 日', left: 8 },
  { id: 's10', kind: '生日', date: '1 月 9 日', left: 20 },
];
const FEED = [
  { day: '今天', items: [
    { by: 'p9', time: '10:24', text: '认领了自己', seal: true },
    { by: 's6', time: '09:10', text: t => `给${t('p2')}补了生平`, quote: '1928 年生于山东潍县，年轻时在青岛码头做工，1956 年回乡务农，带大了三个孩子……' },
  ] },
  { day: '昨天', items: [
    { by: 'p6', time: '20:31', text: t => `给${t('p1')}上传了 3 张老照片`, photos: 3 },
    { by: ME, time: '15:02', text: t => `邀请${t('p5')}认领`, note: '等他点开分享卡片确认' },
  ] },
  { day: '12 月 17 日', items: [
    { by: 's10', time: '21:15', text: t => `修改了${t('p15')}的出生日期`, diff: ['2016-03-02', '2016-12-28'] },
    { by: 'p9', time: '11:40', text: t => `新增了${t('p13')}` },
  ] },
  { day: '12 月 16 日', items: [
    { by: ME, time: '19:08', text: '创建了张氏族谱 · 清河堂' },
  ] },
];
const HISTORY = [
  { day: '12-17', by: 's10', who: 'p15', what: '出生日期', from: '2016-03-02', to: '2016-12-28' },
  { day: '12-15', by: 'p9', who: 'p8', what: '籍贯', from: '山东潍坊', to: '山东青岛' },
  { day: '12-14', by: 's6', who: 'p2', what: '生平', from: '（空）', to: '1928 年生于山东潍县……' },
];
const fav = (id, size) => `<span class="fav" data-pid="${id}" style="width:${size}px;height:${size}px">${avatarSVG(byId[id])}</span>`;
const who = id => id === ME ? `<b data-pid="${id}">你</b>` : `<span class="rel">${byId[id].call}</span><b data-pid="${id}">${byId[id].name}</b>`;
// 老照片缩略图：泛黄底色上两个人影
const oldPhoto = i => `<svg viewBox="0 0 56 44" class="ph"><rect width="56" height="44" rx="3" fill="${['#cbb38c', '#bfa57d', '#d2bd98'][i]}"/><rect x="3" y="3" width="50" height="38" fill="none" stroke="#f3e9d6" stroke-width="1.4"/>
  ${(i === 1 ? [28] : [20, 36]).map((x, j) => `<circle cx="${x}" cy="${17 - j}" r="4.2" fill="#6b5640" opacity=".75"/><path d="M${x - 7},41 Q${x - 7},25 ${x},25 Q${x + 7},25 ${x + 7},41Z" fill="#6b5640" opacity=".75"/>`).join('')}</svg>`;
const ICON = {
  pdf: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 16.5h6"/>',
  img: '<rect x="3.5" y="5" width="17" height="14" rx="1.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4.5 4 3.5 3-2.5 4 3.5"/>',
  invite: '<circle cx="10" cy="8.5" r="3.5"/><path d="M3.5 20c1-3.6 3.4-5.5 6.5-5.5 1.5 0 2.8.4 3.9 1.2M18 13v6M15 16h6"/>',
  zibei: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M12 9v8M9 13h6"/>',
  move: '<circle cx="6" cy="17" r="2"/><circle cx="18" cy="7" r="2"/><path d="M8 17h4a3 3 0 0 0 3-3v-2a3 3 0 0 1 3-3"/>',
  hist: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
  bell: '<path d="M6.5 16V11a5.5 5.5 0 0 1 11 0v5l1.5 2h-14z"/><path d="M10 20.5h4"/>',
  lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="1.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
};
const icon = k => `<svg viewBox="0 0 24 24" class="ico">${ICON[k]}</svg>`;
let remindOn = false;

function renderFeed() {
  const t = id => who(id);
  const items = FEED.map(g => `<div class="day">${g.day}</div>` + g.items.map(it => `<div class="fi">${fav(it.by, 36)}<div class="fb">
      <div class="ft">${who(it.by)}${typeof it.text === 'function' ? it.text(t) : it.text}${it.seal ? '<i class="seal-s serif">认</i>' : ''}</div>
      ${it.quote ? `<div class="fq serif">${it.quote}</div>` : ''}
      ${it.photos ? `<div class="fp">${[0, 1, 2].map(oldPhoto).join('')}</div>` : ''}
      ${it.diff ? `<div class="fd"><s>${it.diff[0]}</s> → <b>${it.diff[1]}</b><span class="lk" data-open="history">修改记录</span></div>` : ''}
      ${it.note ? `<div class="fn">${it.note}</div>` : ''}
      <div class="fm">${it.time}</div></div></div>`).join('')).join('');
  $('#feed').innerHTML = `
    <div class="card"><div class="ch serif">近期提醒</div>${REMIND.map(r => `<div class="rm">${fav(r.id, 34)}<div class="rb"><div>${who(r.id)} <span class="kind">${r.kind}</span></div><span>${r.date} · 还有 ${r.left} 天</span></div><span class="mini" data-remind="1">${remindOn ? '已订阅' : '提醒我'}</span></div>`).join('')}</div>
    ${pending.length ? `<div class="notice" data-tab="me">${who(pending[0].by)}改了你的${pending[0].field}，等你确认<em>›</em></div>` : ''}
    <div class="card feedlist">${items}</div>
    <div class="end">— 张氏族谱 12 月 16 日创建 —</div>`;
}
function renderMe() {
  const me = byId[ME];
  const unclaimed = P.filter(p => !p.d && !p.claimed).length;
  const row = (k, t, d, attr) => `<div class="mr" ${attr}>${icon(k)}<div><b>${t}</b><span>${d}</span></div><em>›</em></div>`;
  $('#mine').innerHTML = `
    <div class="card prof">${fav(ME, 58)}<div class="pb"><div class="pn serif">${me.name}<i class="seal-s serif">认</i></div>
      <span>张氏族谱 · 第${GEN[me.gen - 1]}世 · ${ZIBEI[me.gen - 1]}字辈 · ${me.rank}</span><span>${mask(me.phone)}</span></div>
      <span class="mini" data-t="编辑自己的信息，直接生效">编辑</span></div>
    <div class="card"><div class="ch serif">待我确认${pending.length ? `<i class="badge">${pending.length}</i>` : ''}</div>
      ${pending.length ? pending.map((c, i) => `<div class="pc">${fav(c.by, 34)}<div class="rb"><div>${who(c.by)}修改了你的${c.field}</div><span><s>${c.from}</s> → <b>${c.to}</b></span></div></div>
        <div class="pbtn"><span class="btn" data-no="${i}">不同意</span><span class="btn pri" data-ok="${i}">同意</span></div>`).join('')
      : '<div class="empty">没有等你确认的修改。别人改了你的信息，会先到这里，你同意了才生效。</div>'}</div>
    <div class="card"><div class="ch serif">我的族谱</div>
      <div class="tr"><i class="tm serif">张</i><div><b>张氏族谱 · 清河堂</b><span>25 人 · 你在第四世</span></div><em class="cur">当前</em></div>
      <div class="tr" data-t="切换到许氏族谱（妻子许静家），在那棵树里你是「许静的配偶」"><i class="tm serif" style="background:#55707d">许</i><div><b>许氏族谱</b><span>18 人 · 你是许静的配偶</span></div><em>切换</em></div>
      <div class="tr add" data-t="新建一本族谱，或者扫家人发来的邀请卡片加入">＋ 新建或加入族谱</div></div>
    <div class="card"><div class="ch serif">导出与分享</div>
      ${row('pdf', '导出吊线图 PDF', '按吊线图当前的显示设置，五世一页，可直接打印', 'data-t="生成 PDF：张氏世系图，五世一页，页脚注明接第几页"')}
      ${row('img', '生成长图', '整棵树拼成一张图，发到家族群', 'data-t="生成长图：25 人全族树，可保存或转发到群里"')}
      ${row('invite', '邀请家人认领', `还有 ${unclaimed} 位在世的家人没认领`, 'data-t="生成分享卡片：「张志远邀请你加入张氏族谱」，不带任何隐私信息"')}</div>
    <div class="card"><div class="ch serif">族谱资料</div>
      ${row('zibei', '字辈表', ZIBEI_POEM.slice(0, 5) + ' ' + ZIBEI_POEM.slice(5), 'data-open="zibei"')}
      ${row('move', '迁徙记录', '1949 年 由山东潍县迁到青岛 · 共 2 条', 'data-t="迁徙记录：1949 年张永福一支从山东潍县迁到青岛；1983 年张建华一家迁到济南"')}
      ${row('hist', '修改记录', '谁改了什么都留着，随时能回退', 'data-open="history"')}</div>
    <div class="card"><div class="ch serif">设置</div>
      <div class="mr">${icon('bell')}<div><b>生日 / 忌日提醒</b><span>提前 3 天，用微信服务通知提醒你</span></div><span class="sw2${remindOn ? ' on' : ''}" data-remind="1"></span></div>
      ${row('lock', '隐私', '手机号打码显示 · 申请把我从族谱里移除', 'data-t="隐私：别人只能看到打码的手机号；你可以随时申请把自己从族谱里移除"')}</div>
    <div class="end">族谱 · 预览版</div>`;
}
function openZibei() {
  const meGen = byId[ME].gen;
  $('#sheet').innerHTML = `<div class="grab"></div><div class="set-t serif">字辈表<small>一代一个字，新录入的人自动带出</small></div>
    <div class="zb">${[...ZIBEI_POEM].map((c, i) => `<div class="${i < 5 ? 'used' : ''}${i + 1 === meGen ? ' me' : ''}"><b class="serif">${c}</b><span>第${'一二三四五六七八九十'[i]}世${i + 1 === meGen ? ' · 你' : ''}</span></div>`).join('')}</div>
    <div class="zb-note">已用到第五世「宏」字辈；后面五个字留给以后的子孙。</div>
    <div class="sh-btns"><div class="btn" data-t="编辑字辈表：改了之后，还没手改过字辈的人会跟着更新">编辑字辈表</div><div class="btn pri" data-done="1">完成</div></div>`;
  $('#mask').classList.add('on'); $('#sheet').classList.add('on');
}
function openHistory() {
  $('#sheet').innerHTML = `<div class="grab"></div><div class="set-t serif">修改记录<small>人人能改，所以每一笔都留着</small></div>
    ${HISTORY.map(h => `<div class="hr"><div class="hd">${h.day}</div><div class="rb"><div>${who(h.by)}改了${who(h.who)}的${h.what}</div><span><s>${h.from}</s> → ${h.to}</span></div>
      <span class="mini" data-t="回退后${byId[h.who].name}的${h.what}恢复成「${h.from}」，并通知${byId[h.by].name}">回退</span></div>`).join('')}
    <div class="sh-btns"><div class="btn pri" data-done="1">完成</div></div>`;
  $('#mask').classList.add('on'); $('#sheet').classList.add('on');
}
// 动态、我的两页里的点击：点人看详情、打开字辈表 / 修改记录、确认修改、订阅提醒
['#feed', '#mine'].forEach(sel => $(sel).addEventListener('click', e => {
  const el = e.target.closest('[data-pid],[data-tab],[data-open],[data-ok],[data-no],[data-remind],[data-t]'); if (!el) return;
  const d = el.dataset;
  if (d.pid) return openSheet(d.pid);
  if (d.tab) return setTab(d.tab);
  if (d.open === 'zibei') return openZibei();
  if (d.open === 'history') return openHistory();
  if (d.ok !== undefined || d.no !== undefined) {
    const c = pending.splice(+(d.ok ?? d.no), 1)[0];
    toast(d.ok !== undefined ? `已同意：你的${c.field}改成 ${c.to}` : `已拒绝：${c.field}保持 ${c.from}，会告诉${byId[c.by].name}`);
    return renderMe();
  }
  if (d.remind) { remindOn = !remindOn; toast(remindOn ? '已订阅：生日、忌日提前 3 天提醒你' : '已关闭生日 / 忌日提醒'); return tab === 'feed' ? renderFeed() : renderMe(); }
  if (d.t) toast('demo：' + d.t);
}));

// ---------- 切换 ----------
let cur = null, tab = 'tree';
const TITLE = { tree: '张氏族谱', feed: '家族动态', me: '我的' };
function setTab(t) {
  tab = t; closeSheet();
  [['tree', '#pgTree'], ['feed', '#pgFeed'], ['me', '#pgMe']].forEach(([k, sel]) => $(sel).classList.toggle('on', k === t));
  document.querySelectorAll('.tab').forEach(el => el.classList.toggle('on', el.dataset.tab === t));
  $('.nav .t').textContent = TITLE[t];
  $('.seal-logo').style.display = t === 'me' ? 'none' : ''; // 「我的」跨好几本族谱，不挂张家的印
  $('#art').style.display = t === 'tree' && cur !== 'C' ? '' : 'none'; // 远山只在家族树
  if (t === 'feed') renderFeed();
  if (t === 'me') renderMe();
  mark(t === 'tree' ? cur : t);
}
// 堂号下面一整行：我的直系 / 全族 / 吊线图（都带人数）
function updateNav() {
  const inA = cur === 'A', m = A.mode, nAll = A.count(null);
  const fp = bloodOf(byId[m === 'focus' ? A.focusId : ME]), nF = A.count(fp.id);
  $('#tab3').innerHTML = `<i data-t="focus" class="${inA && m === 'focus' ? 'on' : ''}">${fp.me ? '我' : fp.call}的直系<small>${nF}人</small></i>`
    + `<i data-t="all" class="${inA && m === 'all' ? 'on' : ''}">全族<small>${nAll}人</small></i>`
    + `<i data-t="C" class="${cur === 'C' ? 'on' : ''}">吊线图</i>`;
}
function go(v) {
  if (v === 'feed' || v === 'me') return setTab(v);
  if (v === 'sheet') { if (cur !== 'A' || tab !== 'tree') go('A'); openSheet('p5'); mark('sheet'); return; }
  if (v === 'Cset' || v === 'Aset') { go(v[0]); openSettings(); mark(v); return; }
  if (v === 'focusMe' || v === 'focusP5') { closeSheet(); if (cur !== 'A' || tab !== 'tree') go('A'); A.setMode('focus', v === 'focusMe' ? ME : 'p5', true); mark(v); return; }
  closeSheet(); cur = v;
  if (tab !== 'tree') setTab('tree');
  document.querySelectorAll('.view').forEach(el => el.classList.toggle('on', el.id === 'v' + v));
  $('#phone').classList.toggle('cur-A', v === 'A'); $('#phone').classList.toggle('cur-C', v === 'C');
  mark(v);
  if (v === 'A' && !A.inited) { A.setMode('focus', ME, false); A.inited = true; } // 一打开就是我的直系
  if (v === 'C' && !C.inited) { C.fit(false); C.inited = true; }
  $('#art').style.display = v === 'C' ? 'none' : '';
  $('#hint').textContent = v === 'C' ? '拖动查看 · 双指缩放 · 点名字看详情' : '拖动查看 · 双指缩放 · 点人看详情';
  updateNav();
}
function mark(v) { document.querySelectorAll('[data-go]').forEach(el => el.classList.toggle('on', el.dataset.go === v)); }
document.querySelectorAll('[data-go]').forEach(el => el.addEventListener('click', () => go(el.dataset.go)));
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
$('#btnMe').addEventListener('click', () => { if (cur === 'A') A.me(true); else C.me(true); });
$('#btnFit').addEventListener('click', () => { if (cur === 'A') A.fit(true); else C.fit(true); });
$('#phone').style.setProperty('--paperImg', `url("${PAPER_DATA}")`); drawArt();
updateNav(); // 先把顶部标签行画出来，舞台高度才是最终的，第一次取景才不会算错
go('A');
