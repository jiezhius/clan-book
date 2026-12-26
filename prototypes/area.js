// 地址：籍贯、现住址、立碑登记的「在哪里」共用。引用顺序在 date 后面，滚轮用的是日期控件那一套（date.js 的 DP、dpOpts、dpFill）。
// 存成五级 [省, 市, 县（区）, 乡镇（街道）, 村（社区）]，不知道的空着，知道几级存几级。老地名（比如「潍县」）选不出来，仍可以是一句话。
// 前四级滚着选，村自己填：官方的区划代码只编到乡镇，没有公开的村名单。家里人填过的整条能直接点，一个村的人只用填一次。
// 默认停在用户所在的市：和进入页是同一个（JOIN.city，按网络估的，不弹授权框）。
// 正式做的时候用 picker-view，名单按县一点点取，不整份装进小程序。下面是示例，只放了几个地方
const AREA = (() => {
  const T = `山东省
潍坊市
潍城区 城关街道 南关街道 西关街道 北关街道 于河街道 望留街道
寒亭区 寒亭街道 开元街道 固堤街道 高里街道 朱里街道
坊子区 凤凰街道 坊城街道 坊安街道 九龙街道 黄旗堡街道
奎文区 东关街道 大虞街道 梨园街道 廿里堡街道 潍州路街道 北苑街道 广文街道
临朐县 城关街道 东城街道 五井镇 寺头镇 九山镇 柳山镇 蒋峪镇 沂山镇
昌乐县 宝都街道 宝城街道 朱刘街道 五图街道 乔官镇 红河镇 营丘镇 鄌郚镇
青州市 王府街道 益都街道 云门山街道 黄楼街道 弥河镇 王坟镇 庙子镇 邵庄镇 高柳镇 何官镇 东夏镇 谭坊镇
诸城市 密州街道 龙都街道 舜王街道 枳沟镇 贾悦镇 石桥子镇 相州镇 昌城镇 百尺河镇 辛兴镇 林家村镇 桃林镇 皇华镇
寿光市 圣城街道 文家街道 古城街道 洛城街道 孙家集街道 化龙镇 营里镇 台头镇 田柳镇 上口镇 侯镇 纪台镇 稻田镇 羊口镇
安丘市 兴安街道 新安街道 景芝镇 官庄镇 石埠子镇 柘山镇 辉渠镇 吾山镇 大盛镇 郚山镇 金冢子镇
高密市 朝阳街道 醴泉街道 密水街道 柏城镇 夏庄镇 姜庄镇 大牟家镇 阚家镇 井沟镇 柴沟镇
昌邑市 奎聚街道 都昌街道 围子街道 柳疃镇 龙池镇 卜庄镇 饮马镇 北孟镇 下营镇
青岛市
市南区 八大湖街道 香港中路街道 云南路街道
市北区 台东街道 辽宁路街道
崂山区 中韩街道 沙子口街道 王哥庄街道 北宅街道
城阳区 城阳街道 流亭街道
胶州市 阜安街道 李哥庄镇 洋河镇
平度市 东阁街道 南村镇 蓼兰镇
莱西市 水集街道 姜山镇 南墅镇
济南市
历下区 千佛山街道 解放路街道
市中区 大观园街道 杆石桥街道
福建省
莆田市
城厢区 龙桥街道 华亭镇
涵江区 涵东街道 江口镇
荔城区 镇海街道 黄石镇
秀屿区 笏石镇 东庄镇
仙游县 鲤城街道 榜头镇 枫亭镇
北京市
北京市
海淀区 中关村街道 上地街道
朝阳区 三里屯街道 望京街道`.split('\n');
  const o = {}; let p, c; T.forEach((l, i) => { const [k, ...v] = l.split(' '); if (v.length) o[p][c][k] = v; else if (T[i + 1].includes(' ')) { c = k; o[p][c] = {}; } else o[p = k] = {}; }); return o;
})();
const AC = ['ap', 'ac', 'ax', 'at'], areaShort = s => s.replace(/(省|市|自治区|特别行政区)$/, '');
const areaText = v => !Array.isArray(v) ? v || '' : [...new Set(v.slice(0, 2).filter(Boolean).map(areaShort)), ...v.slice(2)].filter(Boolean).join(''); // 省市不带「省」「市」，北京不写两遍
const areaCity = v => areaText(Array.isArray(v) ? v.slice(0, 2) : v); // 修改记录里只写到市
const areaHere = () => { const p = Object.keys(AREA).find(p => AREA[p][JOIN.city]); return p ? [p, JOIN.city, '', '', ''] : ['', '', '', '', '']; };
const areaOf = v => { if (Array.isArray(v)) return v; if (!v) return areaHere(); // 从前写的一句话，能认出省、市的先停过去
  const p = Object.keys(AREA).find(k => v.startsWith(areaShort(k))), r = p && v.slice(areaShort(p).length), c = p && Object.keys(AREA[p]).find(k => r.startsWith(areaShort(k))); return p ? [p, c || '', '', '', ''] : areaHere(); };
const NOA = ['', '不填'], opt2 = o => [NOA, ...(Array.isArray(o) ? o : Object.keys(o || {})).map(k => [k, k])];
Object.assign(dpOpts, { ap: () => opt2(AREA).map(([k, t]) => [k, k ? areaShort(t) : t]), ac: o => opt2(AREA[o.ap]).map(([k, t]) => [k, k ? areaShort(t) : t]), ax: o => opt2((AREA[o.ap] || {})[o.ac]), at: o => opt2(((AREA[o.ap] || {})[o.ac] || {})[o.ax]) });
function areaFix() { AC.slice(1).forEach(c => { if (!dpOpts[c](DP).some(x => x[0] === DP[c])) DP[c] = ''; dpFill(c); });
  const e = $('#aVil'), here = AC.map(c => DP[c]).join() === DP.v0.slice(0, 4).join(), v = DP.v0[4]; if (v && !here && e.value === v) e.value = ''; else if (v && here && !e.value) e.value = v; } // 省换了，市、县、乡镇重新选；村是原来那个乡镇的，也清掉，转回去再填上

const areaRow = (k, label) => field(label, `<div class="dayf ar" id="${k}A" data-act="areaPick:${k}">${areaFill(k)}</div>`);
const PIN = '<svg viewBox="0 0 16 16"><path d="M8 14.4C5 10.9 3.4 8.6 3.4 6.3a4.6 4.6 0 0 1 9.2 0C12.6 8.6 11 10.9 8 14.4Z"/><circle cx="8" cy="6.3" r="1.6"/></svg>';
const areaFill = k => { const t = areaText(FM[k]); return (t ? `<span>${esc(t)}</span>` : '<span class="no">点这里选，到村就行</span>') + PIN; };
const areaUsed = v => { const s = new Map(); [...P, ...REL].forEach(p => [p.live, p.place].forEach(a => { if (Array.isArray(a) && a[2]) s.set(areaText(a), a); })); if (Array.isArray(BOOK.place) && BOOK.place[2]) s.set(areaText(BOOK.place), BOOK.place); s.delete(areaText(v)); return [...s.values()].slice(0, 2); };
let areaHints = [];
ACT.areaPick = k => { const v = areaOf(FM[k]); areaHints = areaUsed(FM[k]); Object.assign(DP, { k, fix: areaFix, v0: v }); AC.forEach((c, i) => { DP[c] = v[i]; });
  $('#dp').innerHTML = `<div class="grab"></div>${title({ place: '籍贯', live: '现住址' }[k] || '在哪里')}${areaHints.length ? `<div class="aus"><em>家里人填过的，点一下就行</em>${areaHints.map((a, i) => `<span data-act="areaUse:${i}">${esc(areaText(a))}</span>`).join('')}</div>` : ''}
    <div class="whs four">${AC.map(c => `<div class="wh" data-c="${c}"></div>`).join('')}</div><div class="avl"><label for="aVil">村、社区</label>${input('aVil', v[4], '自己填，例如 张家庄', 'maxlength="12"')}</div>` + btns(['取消', 'dpOff'], ['确定', 'areaOk', 1]);
  document.activeElement.blur(); dpFill('ap'); areaFix(); $('#mask2').classList.add('on'); $('#dp').classList.add('on'); };
const areaSet = v => { FM[DP.k] = v; $(`#${DP.k}A`).innerHTML = areaFill(DP.k); ACT.dpOff(); moreBelow(); };
ACT.areaUse = i => areaSet([...areaHints[i]]);
ACT.areaOk = () => { AC.forEach(dpRead); const v = [...AC.map(c => DP[c]), DP.at ? val('aVil') : '']; if (val('aVil') && !DP.at) return toast('先选好乡镇，再填村'); areaSet(v[0] ? v : ''); };
