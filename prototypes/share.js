// 发到群里：图和要说的话都提前备好，点一下就能发。拜年、生日、忌日、节日、报喜、讣告、姓氏来历都走这一个弹框。
// 微信里发图不能同时带字：祝福写进图里；要说的话在点「发送家人」时先复制好，图发出去以后到群里粘贴。

const CD = { key: '', i: 0 }; let NOW = new Date(2026, 11, 20, 12); // 示例数据的「今天」，和动态里的日期对得上
const WORDS = {
  nian: ['{羊}年大吉，阖家安康', '新春快乐，万事如意', '福满家门，岁岁平安', '人丁兴旺，家和万事兴', '身体健康，恭喜发财'],
  old: ['福如东海，寿比南山', '身体硬朗，笑口常开', '儿孙满堂，福寿安康'], adult: ['平安顺遂，事事如意', '身体健康，工作顺利', '岁岁平安，万事顺心'], kid: ['健康长大，天天开心', '平安喜乐，学习进步', '快快长高，笑口常开'],
  death: ['音容犹在，思念常存', '您在的日子，我们都记得', '一家人都好，请您放心'], born: ['平平安安，健康长大', '聪明伶俐，茁壮成长', '母女平安，全家欢喜'], gone: ['深切怀念，永在心中', '音容宛在，风范长存', '一路走好，家人永远怀念您'],
};
// 节日。zu：祭祖的日子；early：提前几天提醒。清明按节气算，其他按农历
const qingming = y => new Date(y, 3, Math.floor(y % 100 * .2422 + 4.81) - Math.floor(y % 100 / 4), 12);
const FEST = {
  qing: { t: '清明节', zu: 1, early: 7, on: qingming, w: ['慎终追远，不忘来处', '山河远阔，思念常在', '春风又起，想念家人'], say: d => `${d}清明节，今年扫墓定在哪天合适？能回来的在群里说一声。回不来的也别急，心意到了就好。`, tip: '跟家里人定一下哪天去扫墓' },
  zhong: { t: '中元节', zu: 1, on: y => solOf(y, [7, 15], 1), w: ['心中有念，灯火长明', '慎终追远，家风长存', '一盏灯火，一份思念'], say: d => `${d}中元节，想念走了的亲人。回不了老家的，在家点一盏灯、说说他们的故事，也是心意。外面祭扫的注意防火。`, tip: '想念先人，祭扫注意防火' },
  han: { t: '寒衣节', zu: 1, on: y => solOf(y, [10, 1], 1), w: ['天凉添衣，思念如故', '秋去冬来，念念不忘', '一年又冬，想念您'], say: d => `${d}寒衣节，天凉了。想念走了的亲人，家里的老人也记得加衣服。`, tip: '天凉了，想念先人，老人加衣' },
  chun: { t: '春节', on: y => solOf(y, [1, 1], 1), w: ['新春快乐，阖家安康', '岁岁平安，年年有余', '辞旧迎新，万事如意'], say: d => `${d}过年，大家哪天到家？在群里报个日子，好备年夜饭。`, tip: '问问家里人哪天到家' },
  xiao: { t: '元宵节', on: y => solOf(y, [1, 15], 1), w: ['花好月圆，阖家团圆', '灯火可亲，团团圆圆', '月圆人圆，事事圆满'], say: d => `${d}元宵节，祝大家团团圆圆，记得吃汤圆。`, tip: '给家里人说声团圆' },
  duan: { t: '端午节', on: y => solOf(y, [5, 5], 1), w: ['端午安康，粽叶飘香', '平安喜乐，万事顺意', '艾叶青青，阖家安康'], say: d => `${d}端午节，祝大家端午安康，粽子别贪多。`, tip: '给家里人说声端午安康' },
  qiu: { t: '中秋节', on: y => solOf(y, [8, 15], 1), w: ['月圆人团圆', '千里共婵娟', '花好月圆，阖家安康'], say: d => `${d}中秋节，能回家的早点回，回不来的打个电话，月亮是同一个。`, tip: '问问谁能回家吃团圆饭' },
  yang: { t: '重阳节', on: y => solOf(y, [9, 9], 1), w: ['岁岁重阳，敬老安康', '健康长寿，笑口常开', '登高望远，福寿绵长'], say: d => `${d}重阳节，祝家里的老人身体硬朗。记得去看看，去不了的打个电话。`, tip: '去看看老人，或者打个电话' },
};
const festOn = f => [0, 1].map(i => f.on(NOW.getFullYear() + i)).find(t => t && t >= NOW), daysTo = t => Math.round((t - NOW) / 864e5), mdText = t => `${t.getMonth() + 1} 月 ${t.getDate()} 日`;
const festNext = () => Object.entries(FEST).filter(([, f]) => f.zu || DAYS.fest.to === 'all').map(([k, f]) => ({ k, f, t: festOn(f) })).sort((a, b) => a.t - b.t);
// 动态里的节日卡片：和生日、忌日一样，快到了（一个月内）才出现，平时不占地方
const festCard = () => { const a = festNext().filter(x => daysTo(x.t) <= 30).slice(0, 2); return !a.length ? '' : `<div class="card fest"><div class="ch">节日<small>${DAYS.fest.opts[DAYS.fest.to || 'zu']}</small><span class="mini" data-remind="fest">${DAYS.fest.to ? '已打开提醒' : '提醒我'}</span></div>${a.map(({ k, f, t }) =>
  `<div class="rm"><i class="fdi">${icon('fest')}</i><div class="rb"><div><strong>${f.t}</strong></div><span>${mdText(t)} · 还有\u00a0${daysTo(t)}\u00a0天</span></div><span class="mini" data-act="card:fest:${k}">发送家人</span></div>`).join('')}</div>`; };

// ---------- 每种图上写什么、话怎么说 ----------
const mine9 = p => p.me ? '我' : p.gen < byId[ME].gen ? callOf(p) : `${callOf(p)}${p.name}`; // 长辈只写称呼，平辈、晚辈带上名字
const pav = p => `<div class="pav">${hasPhoto(p) ? avatarSVG(p) : `<i style="background:${p.d ? T.dead : p.g === 'm' ? T.male : T.female}">${esc(p.name.slice(-1))}</i>`}</div>`;
const face9 = p => `${pav(p)}<b class="pn9">${esc(p.name)}</b>`;
const both = (y, md, l) => { if (!md) return y ? `${y} 年` : ''; const s = l ? solOf(y, md, l) : new Date(y, md[0] - 1, md[1], 12), n = s && lunOf(s); return s ? `${s.getFullYear()} 年 ${mdText(s)}${n ? `（农历${n}）` : ''}` : dated(y, md, l); }; // 公历、农历都写
const KIN9 = { 爸爸: '父亲', 妈妈: '母亲', 岳父: '岳父', 岳母: '岳母', 公公: '公公', 婆婆: '婆婆' };
const line9 = (...a) => `<div class="pls">${a.filter(x => x && x[1]).map(([t, v]) => `<p><em>${t}</em><span>${v}</span></p>`).join('')}</div>`;
const LAMP = SEASON.icon.replace('<svg', '<svg class="lamp"');
const CARDS = {
  nian: () => ({ t: '拜年', h: '恭贺新春', w: WORDS.nian.map(x => x.replace('{羊}', nextYear().slice(-2, -1))), top: `<div class="lamps">${LAMP}<div>${logo()}</div>${LAMP}</div>`, body: callTable(callData()), foot: ['每家的叫法不一样', '扫一扫，看你家该怎么叫'], say: w => `给大家拜年了！祝大家${w}。见了面该怎么叫，都在图里。` }),
  birth: id => { const p = byId[id], n = p.b ? NOW.getFullYear() - p.b : 40; return { t: `祝${esc(mine9(p))}生日快乐`, h: '生日快乐', w: WORDS[n >= 60 ? 'old' : n < 18 ? 'kid' : 'adult'], top: face9(p), say: w => `祝${mine9(p)}生日快乐！${w}！` }; },
  death: id => { const p = byId[id], r = (BOOK.death || []).find(x => x.id === id), n = p.d > 1 ? NOW.getFullYear() - p.d : 0, day = p.dl && p.dd ? `农历${lunar(p.dd, p.dl)}${r ? `（${r.date}）` : ''}` : r ? r.date : '';
    return { t: `${esc(mine9(p))}的忌日`, h: '追思', grey: 1, w: WORDS.death, top: face9(p), body: line9(['生卒', yrs(p)], ['忌日', day]), say: w => `${day}是${callOf(p)}${p.name}的忌日${n ? `，${ta(p)}走了 ${n} 年了` : ''}。${w}。有空的，跟孩子讲讲${ta(p)}的事。` }; },
  fest: k => { const f = FEST[k], t = festOn(f); return { t: f.t, h: f.t, grey: f.zu, w: f.w, body: `<p class="pday">${mdText(t)} 星期${'日一二三四五六'[t.getDay()]}${k === 'qing' ? '' : `<br>农历${lunOf(t)}`}</p>${f.zu ? `<div class="pfl">${flower}${flower}${flower}</div>` : ''}`, say: () => f.say(mdText(t)) }; },
  born: id => { const p = byId[id], dad = byId[p.father], mom = byId[p.mother], g = p.g === 'f', w = WORDS.born.map(x => g ? x : x.replace('母女', '母子')), on = both(p.b, p.bd, p.bl), ps = [dad, mom].filter(x => x && !x.blank);
    return { t: '给家里人报个喜', h: g ? '喜得千金' : '喜添贵子', w, top: face9(p), body: line9(['出生', on], ['爸爸', dad && !dad.blank && esc(dad.name)], ['妈妈', mom && !mom.blank && esc(mom.name)], ['世代', p.rel ? '' : genText(p)]), say: x => `报个喜！${ps.sort((a, b) => !!b.me - !!a.me).map(q => q.me ? '我' : q.name).join('和') || '家里'}添了个${g ? '女儿' : '儿子'}，取名${p.name}${on ? `，${on}出生` : ''}。祝宝宝${x}！`.replace(/祝宝宝(母[女子]平安)/, '$1') }; },
  gone: id => { const p = byId[id], r = (BOOK.rites || {})[id] || {}, who9 = KIN9[p.call] ? `我的${KIN9[p.call]}${p.name}` : p.me ? p.name : `${callOf(p)}${p.name}`, age = p.b && p.d > 1 ? p.d - p.b : 0, on = both(p.d > 1 ? p.d : 0, p.dd, p.dl), rite = [r.at, r.where].filter(Boolean).join('，');
    return { t: '告诉亲友', h: '讣告', grey: 1, w: WORDS.gone, top: face9(p), body: line9(['生卒', yrs(p)], ['去世', on], ['享年', age ? `${age} 岁` : ''], ['告别仪式', esc(rite)], ['联系', esc(r.tel || '')]), more: ['告别仪式', rite ? '已填' : '填时间、地点', 'riteForm:' + id],
      say: w => `${who9}${on ? `于 ${on}` : ''}去世${age ? `，享年 ${age} 岁` : ''}。${rite ? `告别仪式：${rite}。` : ''}${r.tel ? `联系电话：${r.tel}。` : ''}${w}。` }; },
  xing: s => { const x = XING[s]; return { t: `${s}姓的来历`, h: `${s}姓的来历`, w: [x.one], top: `<i class="xs">${s}</i>`, body: xingLine(s), say: () => `我们${s}姓是怎么来的？${x.line[0].p}从上古到后来搬到哪里，都写在图里。`, foot: ['查查你家的姓从哪来', '扫一扫，看自己的姓'] }; },
};
const cardNow = () => { const [k, id] = CD.key.split(':'), c = CARDS[k](id); return { ...c, k, word: c.w[CD.i % c.w.length] }; };
const poster = c => `<div class="poster k-${c.k}${c.grey ? ' grey' : ''}">${c.top || ''}<h4>${c.h}</h4><p class="pw">${c.word}</p>${c.body || ''}<div class="pq">${wxCode()}<div><b>${(c.foot || [NAME])[0]}</b><span>${(c.foot || ['', '一家人一起修的族谱'])[1]}</span></div></div></div>`;
ACT.card = (key, el, i = 0) => { Object.assign(CD, { key, i }); const c = cardNow();
  show(title(c.t) + `<div class="say"><textarea id="cdT" rows="1">${esc(c.say(c.word))}</textarea><p>${c.w.length > 1 ? '<u data-act="cardNext">换一句</u>' : ''}${/^(birth|death|born|gone)$/.test(c.k) ? '<u data-act="cardFace">换照片</u>' : ''}<u data-act="cardCopy">复制这段话</u></p></div>${c.more ? `<div class="lnk" data-act="${c.more[2]}"><b>${c.more[0]}</b><span>${c.more[1]}</span><em>›</em></div>` : ''}${poster(c)}` + btns(['存到手机', 'cardSave'], [c.k === 'gone' ? '发送亲友' : '发送家人', 'cardSend', 1])); const e = $('#cdT'); e.style.height = e.scrollHeight + 2 + 'px'; moreBelow(); }; // 有几行字就多高
ACT.cardNext = () => ACT.card(CD.key, 0, CD.i + 1);
ACT.cardFace = () => { const { key, i } = CD; ACT.face(key.split(':')[1], 0, () => ACT.card(key, 0, i)); };
ACT.cardCopy = () => toast('复制好了，到群里粘贴');
ACT.cardSave = () => toast('demo：图片已存到手机相册');
ACT.cardSend = () => { closeSheet(); toast('demo：打开微信选群，那段话已复制好'); };
ACT.callPic = () => ACT.card('nian');
// 告别仪式：时间、地点、电话，都可以不填
ACT.riteForm = id => { const r = (BOOK.rites || {})[id] || {}; show(title('告别仪式', '没定下来的先空着') + field('时间', input('rtA', r.at, '例如 12 月 28 日上午 9 点', 'maxlength="24"')) + field('地点', input('rtW', r.where, '例如 潍坊市殡仪馆 2 号厅', 'maxlength="24"')) + field('联系电话', input('rtT', r.tel, '给谁打电话', 'maxlength="20" inputmode="tel"')) + btns(['返回', 'card:gone:' + id], ['保存', 'riteSave:' + id, 1])); };
ACT.riteSave = id => { BOOK.rites = { ...BOOK.rites, [id]: { at: val('rtA'), where: val('rtW'), tel: val('rtT') } }; ACT.card('gone:' + id); };
// 刚出生、刚去世（一百天内）的人：详情里第一行就是报喜、讣告
const justNow = (y, md, l) => { const t = new Date(); if (!(y > 1)) return false; if (!md) return y === t.getFullYear(); const s = l ? solOf(y, md, l) : new Date(y, md[0] - 1, md[1], 12), n = s ? (t - s) / 864e5 : 999; return n > -2 && n < 100; };
const newsRow = p => BOOK.gift || BOOK.ro || p.blank ? '' : justNow(p.d, p.dd, p.dl) ? `<div class="lnk news grey" data-act="card:gone:${p.id}"><b>告诉亲友</b><span>讣告已经写好</span><em>›</em></div>` : !p.d && justNow(p.b, p.bd, p.bl) ? `<div class="lnk news" data-act="card:born:${p.id}"><b>给家里人报喜</b><span>喜报已经写好</span><em>›</em></div>` : '';

// ---------- 微信「服务通知」里收到的样子。一项最多 20 个字，这是微信的限制 ----------
const NOTES = () => { const a = festOn(FEST.qing), b = festOn(FEST.zhong), early = (t, n) => { const d = new Date(t); d.setDate(d.getDate() - n); return (d.getFullYear() > NOW.getFullYear() ? d.getFullYear() + ' 年 ' : '') + mdText(d); }; // 和微信里一样，早的在上面
  return [['12 月 20 日', '忌日提醒', [['先人', '太爷爷 张德厚'], ['时间', '12 月 23 日 农历冬月十五'], ['提示', '跟家里人说一声，一起想想他']], 'card:death:p1'], ['12 月 25 日', '家人生日提醒', [['家人', '女儿 张宏欣'], ['时间', '3 天后'], ['提示', '祝福备好了，点开就能发']], 'card:birth:p15'],
    [early(a, 7), '节日提醒', [['节日', '清明节'], ['时间', `${mdText(a)} 星期${'日一二三四五六'[a.getDay()]}`], ['提示', FEST.qing.tip]], 'card:fest:qing'], [early(b, 3), '节日提醒', [['节日', '中元节'], ['时间', `${mdText(b)} 农历七月十五`], ['提示', FEST.zhong.tip]], 'card:fest:zhong']]; };
ACT.notice = () => openSub('note');
const drawNote = () => { $('#pgNote').innerHTML = `<div class="scroll">${NOTES().map(([d, t, rows, act]) => `<div class="nt-d">${d} 09:00</div><div class="nt" data-act="${act}"><div class="nt-h">${logo()}<b>${NAME}</b></div><h5>${t}</h5>${rows.map(([k, v]) => `<p><em>${k}</em><span>${v}</span></p>`).join('')}<div class="nt-g">进入小程序查看<i>›</i></div></div>`).join('')}</div>`; };

const born9 = f => keepP(() => { const d = new Date(); d.setDate(d.getDate() - 6); const p = byId[addPerson('dau', byId[ME], { name: '张宏悦', b: d.getFullYear(), bd: [d.getMonth() + 1, d.getDate()] }, 2)]; C.render(); A.reset(); f(p.id); });
const gone9 = f => keepP(() => { const d = new Date(); d.setDate(d.getDate() - 2); Object.assign(byId.s3, { d: d.getFullYear(), dd: [d.getMonth() + 1, d.getDate()], dl: 0 }); C.render(); A.reset(); f('s3'); });
const inFeed = f => () => { if (BOOK.k !== 'zhang') useBook('zhang'); setTab('feed'); f(); };
Object.assign(SCENE, {
  callPic: inMe(() => { ACT.calls(); ACT.callPic(); }), nianCard: inMe(() => ACT.card('nian')), nianNext: inMe(() => { ACT.calls(); ACT.card('nian', 0, 2); }),
  dayBirth: inFeed(() => ACT.card('birth:p15')), dayOld: inFeed(() => ACT.card('birth:s6')), dayDeath: inFeed(() => ACT.card('death:p1')), feedFest: inFeed(() => { const t = NOW, B = BOOK, { birth, death } = B; undo = () => { NOW = t; Object.assign(B, { birth, death }); DAYS.fest.to = ''; }; NOW = new Date(2027, 2, 30, 12); Object.assign(B, { birth: [], death: [] }); renderFeed(); $('.card.fest').scrollIntoView({ block: 'center' }); }),
  festSet: inMe(() => { closeSheet(); renderMe(); undo = () => { DAYS.fest.to = ''; }; $('#mine').scrollTop = 999; }), festQing: inFeed(() => ACT.card('fest:qing')), festZhong: inFeed(() => ACT.card('fest:zhong')), notice: inMe(() => ACT.notice()),
  bornRow: born9(id => openSheet(id)), born: born9(id => ACT.card('born:' + id)), goneRow: gone9(id => openSheet(id)), gone: gone9(id => ACT.card('gone:' + id)), rite: gone9(id => ACT.riteForm(id)),
});
Object.assign(SCENE, { logo: () => { go('A'); splash(SLOS[1]); }, mateBook: mine(() => openSheet('s10')), mateBack: inTree(() => { useBook('xu'); openSheet('p10'); }) });
