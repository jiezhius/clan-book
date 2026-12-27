// 农历和日期控件。添加家人、添加自己、编辑，凡是填生日、忌日的地方都点开这一个控件。引用顺序：hant → app → date → edit → bainian → book

// ---------- 农历：老一辈的生日、忌日多半记农历 ----------
const LM = [...'正二三四五六七八九十冬腊'], LD = [...Array(30).keys()].map(i => i === 19 ? '二十' : i === 29 ? '三十' : ['初', '十', '廿'][i / 10 | 0] + '一二三四五六七八九十'[i % 10]);
const lunar = (md, l) => (l === 'r' ? '闰' : '') + LM[md[0] - 1] + '月' + LD[md[1] - 1];
const dated = (y, md, l) => (y ? `${y} 年` : '') + (md ? l ? '农历' + lunar(md, l) : `${y ? ' ' : ''}${md[0]} 月 ${md[1]} 日` : '');
// 农历表，1900～2049 年，一年一个十六进制数：最后一位 = 闰几月（0 = 没有），中间三位 = 正月到腊月谁是大月，最前一位 = 闰月是不是大月。
// 不用浏览器自带的中国历：朔日离零点只差几分钟的年份它会算错一天（2027 年春节算成 2 月 7 日，其实是 2 月 6 日），小程序里也没有。这张表用天文算法核对过
const LT = ('04bd8 04ae0 0a570 054d5 0d260 0d950 16554 056a0 09ad0 055d2 04ae0 0a5b6 0a4d0 0d250 1d255 0b540 0d6a0 0ada2 095b0 14977 04970 0a4b0 0b4b5 06a50 06d40 '
  + '1ab54 02b60 09570 052f2 04970 06566 0d4a0 0ea50 16a95 05ad0 02b60 186e3 092e0 1c8d7 0c950 0d4a0 1d8a6 0b550 056a0 1a5b4 025d0 092d0 0d2b2 0a950 0b557 '
  + '06ca0 0b550 15355 04da0 0a5b0 14573 052b0 0a9a8 0e950 06aa0 0aea6 0ab50 04b60 0aae4 0a570 05260 0f263 0d950 05b57 056a0 096d0 04dd5 04ad0 0a4d0 0d4d4 '
  + '0d250 0d558 0b540 0b6a0 195a6 095b0 049b0 0a974 0a4b0 0b27a 06a50 06d40 0af46 0ab60 09570 04af5 04970 064b0 074a3 0ea50 06b58 05ac0 0ab60 096d5 092e0 '
  + '0c960 0d954 0d4a0 0da50 07552 056a0 0abb7 025d0 092d0 0cab5 0a950 0b4a0 0baa4 0ad50 055d9 04ba0 0a5b0 15176 052b0 0a930 07954 06aa0 0ad50 05b52 04b60 '
  + '0a6e6 0a4e0 0d260 0ea65 0d530 05aa0 076a3 096d0 04afb 04ad0 0a4d0 1d0b6 0d250 0d520 0dd45 0b5a0 056d0 055b2 049b0 0a577 0a4b0 0aa50 1b255 06d20 0ada0').split(' ').map(x => parseInt(x, 16)), LY = {};
function lunYear(y) { // 农历 y 年的每个月：几月、闰不闰、公历哪天开始、有几天。表里没有的年份返回空
  if (LY[y] || !(LT[y - 1900] > 0)) return LY[y] || [];
  const len = v => [...Array(12).keys()].flatMap(i => { const m = i + 1, a = [{ m, leap: false, n: v >> 15 - i & 1 ? 30 : 29 }]; return (v & 15) === m ? [...a, { m, leap: true, n: v >> 16 ? 30 : 29 }] : a; });
  let d = 31 + LT.slice(0, y - 1900).flatMap(len).reduce((s, x) => s + x.n, 0); // 1900 年正月初一是公历 1 月 31 日
  return LY[y] = len(LT[y - 1900]).map(x => { const t = new Date(1900, 0, d, 12); d += x.n; return { ...x, t }; });
}
function nextDay(md, l) { // 从今天算，下一次是公历哪天。没有这个闰月的年份，按平常那个月过；腊月三十遇上小月，按廿九过
  const now = new Date(); now.setHours(0, 0, 0, 0);
  for (let y = now.getFullYear() - 1; y < now.getFullYear() + 3; y++) {
    const ms = lunYear(y).filter(x => x.m === md[0]), k = ms.find(x => x.leap === (l === 'r')) || ms[0]; if (!k) continue;
    const t = new Date(k.t); t.setDate(t.getDate() + Math.min(md[1], k.n) - 1); t.setHours(0, 0, 0, 0);
    if (t >= now) return `${t.getFullYear()} 年 ${t.getMonth() + 1} 月 ${t.getDate()} 日`;
  }
  return '';
}
const solOf = (y, md, l) => { const x = lunYear(y).find(x => x.m === md[0] && x.leap === (l === 'r')); if (!x) return null; const t = new Date(x.t); t.setDate(t.getDate() + md[1] - 1); return t; }; // 农历这天是公历哪天，表里没有的年份返回空
const lunOf = t => { // 公历这天是农历几月几日
  for (const y of [t.getFullYear(), t.getFullYear() - 1]) { const x = lunYear(y).filter(x => x.t <= t).pop(); if (x) return lunar([x.m, Math.round((t - x.t) / 864e5) + 1], x.leap ? 'r' : 1); }
  return ''; };

// ---------- 表单里的一格：点一下弹出日期控件 ----------
// 日期记在正开着的那张表单（FM）身上：b 出生、e 去世，{ y 年, m 月（6r = 闰六月）, d 日, l 1 = 农历 }，不清楚的空着
const dayOf = (y, md, l) => ({ y: y > 1 ? String(y) : '', m: md ? md[0] + (l === 'r' ? 'r' : '') : '', d: md ? String(md[1]) : '', l: l ? 1 : 0 });
const mdOf = o => [parseInt(o.m), +o.d], leapOf = o => /r/.test(o.m) ? 'r' : 1;
const dayFill = k => { const o = FM[k], t = dated(o.y, o.m && mdOf(o), o.l && leapOf(o)); return `<span class="${t ? '' : 'no'}">${t || '点这里选，公历农历都行'}</span>${CAL}`; };
const dayTip = k => { const o = FM[k], t = o.l && o.m && !(k === 'b' && FM.dead) && nextDay(mdOf(o), leapOf(o)); return t ? `按农历提醒，下次是 ${t}` : ''; };
const dayRow = (k, label) => field(label, `<div class="dayf" id="${k}F" data-act="dayPick:${k}">${dayFill(k)}</div><small id="${k}T">${dayTip(k)}</small>`);
const CAL = '<svg viewBox="0 0 16 16"><path d="M2 3.5h12v10.5H2zM2 6.8h12M5 1.8v3M11 1.8v3"/></svg>';
const dayBad = S => S.dead && S.b.y && S.e.y && +S.e.y < +S.b.y ? '去世的年份比出生还早，看看是不是选错了' : '';
const dayOut = S => { // 存到人身上：b bd bl 出生的年、月日、是不是农历，d dd dl 去世的
  const f = (o, k) => ({ [k]: +o.y || undefined, [k + 'd']: o.m ? mdOf(o) : undefined, [k + 'l']: o.m && o.l ? leapOf(o) === 'r' ? 'r' : true : undefined });
  return { ...f(S.b, 'b'), ...(S.dead ? { ...f(S.e, 'd'), d: +S.e.y || true } : { d: undefined, dd: undefined, dl: undefined }) }; };

// ---------- 日期控件：上面选公历还是农历，下面滚年、月、日 ----------
// 正式做的时候滚轮用微信自带的 picker-view（能嵌在自己的弹框里，三列内容我们给），不自己写；我们只做公历农历的切换和农历表。
// 微信的 picker mode="date" 是整个弹出来的，返回 YYYY-MM-DD，只有公历，也放不进切换按钮，所以不用它。网页里没有这些控件，demo 才仿了一个
const DP = { k: '', y: '', m: '', d: '', l: 0 }, WH = 42; // WH：一格多高，和样式里的一致
const NO = ['', '不清楚'];
const dpOpts = { // 每一栏能选什么：[存的值, 显示的字]。闰月、大小月跟着年份走
  y: () => [...[...Array(new Date().getFullYear() - 999).keys()].map(i => [String(1000 + i), `${1000 + i} 年`]), NO],
  m: o => { const ms = o.l ? lunYear(+o.y) : []; return [NO, ...(ms.length ? ms.map(x => [x.m + (x.leap ? 'r' : ''), (x.leap ? '闰' : '') + LM[x.m - 1] + '月']) : LM.map((c, i) => [String(i + 1), o.l ? c + '月' : `${i + 1} 月`]))]; },
  d: o => { if (!o.m) return [NO]; const m = parseInt(o.m), k = o.l && lunYear(+o.y).find(x => x.m === m && x.leap === /r/.test(o.m)), n = o.l ? k ? k.n : 30 : new Date(+o.y || 2000, m, 0).getDate();
    return [...Array(n).keys()].map(i => [String(i + 1), o.l ? LD[i] : `${i + 1} 日`]); },
};
function guessY(k) { // 还没填过：从一个差不多的年份开始滚，父母往前推、子女往后推
  if (FM.guess) return Math.min(new Date().getFullYear(), FM.guess);
  const now = new Date().getFullYear(); if (k === 'e') return +FM.b.y ? Math.min(now, +FM.b.y + 75) : now;
  const p = byId[ED.id], t = FM === KA ? byId[KA.to] : byId[AD.target], [q, n] = FM === ED ? [partnerOf(p) && partnerOf(p).b ? partnerOf(p) : byId[p.father], partnerOf(p) && partnerOf(p).b ? 0 : 26] : [t, { up: -26, par: -26, down: 26, kid: 26 }[FM === KA ? KA.grp : AD.dir] || 0];
  return Math.min(now, q && q.b ? q.b + n : 1980);
}
const wheel = c => $(`#dp .wh[data-c="${c}"]`), dpAt = {};
function dpFill(c) { // 这一栏的字变了才重画，正在滚的不打断
  const a = dpOpts[c](DP), w = wheel(c), h = a.map(x => `<i>${x[1]}</i>`).join(''); dpAt[c] = a;
  if (w.dataset.h !== h) { w.innerHTML = h; w.dataset.h = h; }
  const i = Math.max(0, a.findIndex(x => x[0] === DP[c])); if (Math.round(w.scrollTop / WH) !== i) w.scrollTop = i * WH;
}
function dpFix() { // 年、月变了，后面的跟着对上：没有这个闰月就用平常那个月，没有三十就用廿九
  if (!dpOpts.m(DP).some(x => x[0] === DP.m)) DP.m = String(parseInt(DP.m) || '');
  DP.d = DP.m ? String(Math.min(+DP.d || 1, dpOpts.d(DP).length)) : ''; dpFill('m'); dpFill('d');
  const sun = DP.l && DP.y && DP.m && solOf(+DP.y, mdOf(DP), leapOf(DP)), moon = !DP.l && DP.y && DP.m && lunOf(new Date(+DP.y, DP.m - 1, +DP.d, 12));
  $('#dpT').textContent = sun ? `就是公历 ${dated(sun.getFullYear(), [sun.getMonth() + 1, sun.getDate()])}` : moon ? `就是农历${moon}` : DP.m ? '' : DP.y ? '只知道年份也行，直接点确定' : '都不清楚，就先空着';
}
function dpRead(c) { const a = dpAt[c], v = a[Math.max(0, Math.min(a.length - 1, Math.round(wheel(c).scrollTop / WH)))][0]; if (v !== DP[c]) { DP[c] = v; (DP.fix || dpFix)(); } } // fix：滚的是地址时，用 area.js 的
ACT.dayPick = k => { const o = FM[k]; Object.assign(DP, o, { k, fix: null, y: o.y || (o.m ? '' : String(guessY(k))) });
  $('#dp').innerHTML = `<div class="grab"></div>${title(FM.what || (k === 'b' ? '出生日期' : '去世日期'))}<div class="seg cal">${['公历', '农历'].map((t, i) => `<i data-act="dpCal:${i}" class="${DP.l === i ? 'on' : ''}">${t}</i>`).join('')}</div>
    <div class="whs">${['y', 'm', 'd'].map(c => `<div class="wh" data-c="${c}"></div>`).join('')}</div><div class="dpt" id="dpT"></div>` + btns(['取消', 'dpOff'], ['确定', 'dpOk', 1]);
  document.activeElement.blur(); dpFill('y'); dpFix(); $('#mask2').classList.add('on'); $('#dp').classList.add('on'); };
const dpNow = () => ['y', 'm', 'd'].forEach(dpRead); // 还没停稳就点了按钮，也按现在的位置算
ACT.dpCal = l => { dpNow(); DP.l = +l; document.querySelectorAll('#dp .cal i').forEach((e, i) => e.classList.toggle('on', i === DP.l)); dpFix(); }; // 换历法不换算，数字留着：多半是选完才发现该用农历
ACT.dpOff = () => ['#mask2', '#dp'].forEach(s => $(s).classList.remove('on'));
ACT.dpOk = () => { dpNow(); const { k, y, m, d, l } = DP, t = y && m && (l ? solOf(+y, mdOf(DP), leapOf(DP)) : new Date(+y, m - 1, +d, 12)), end = new Date(); end.setHours(23);
  if (t && t > end) return toast('这一天还没到，看看是不是选错了');
  FM[k] = { y, m, d, l }; $(`#${k}F`).innerHTML = dayFill(k); $(`#${k}T`).textContent = dayTip(k); if (k === 'b') yearMoved(); ACT.dpOff(); moreBelow(); };
{ // 滚停了再读；点一格就滚到那格；电脑上能用鼠标拖
  const dp = $('#dp'), wait = {}; let g = null;
  dp.addEventListener('scroll', e => { const c = e.target.dataset && e.target.dataset.c; if (c) { clearTimeout(wait[c]); wait[c] = setTimeout(() => dpRead(c), 90); } }, true);
  dp.addEventListener('pointerdown', e => { const w = e.target.closest('.wh'); g = w && { w, y: e.clientY, s: w.scrollTop, mouse: e.pointerType === 'mouse', far: false }; });
  window.addEventListener('pointermove', e => { if (!g || !g.mouse || !e.buttons) return; const n = e.clientY - g.y; if (Math.abs(n) > 4) g.far = true; if (g.far) { g.w.classList.add('drag'); g.w.scrollTop = g.s - n; } });
  window.addEventListener('pointerup', () => { if (!g || !g.far) return; g.w.classList.remove('drag'); g.w.scrollTo({ top: Math.round(g.w.scrollTop / WH) * WH, behavior: 'smooth' }); });
  dp.addEventListener('click', e => { const i = e.target.closest('.wh i'); if (i && !(g && g.far)) i.parentNode.scrollTo({ top: [...i.parentNode.children].indexOf(i) * WH, behavior: 'smooth' }); });
}
