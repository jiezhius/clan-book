// 发给家人的图和话：拜年、生日、忌日、节日、报喜、讣告、姓的来历，都走这一个弹框。上面是要说的话，能改；下面是图。微信里发图不能带字，所以先把话复制好，图发出去以后到群里粘贴
import type { Host } from '../host';
import { N, v } from '../platform';
import { Person, worldNo } from '../rules/book';
import { fromToday, mdText, nearFests, nextDay } from '../rules/days';
import { callOf } from '../rules/kin';
import { dateText, lunar, lunOf, solOf } from '../rules/lunar';
import { nextYear } from '../rules/meet';
import { rankOf } from '../rules/order';
import { ROOTS } from '../rules/roots';
import { picOf } from '../tree/atlas';
import { Box, btn, field, input, link, ta } from '../ui';
import { plan, Poster, WIDE, wrap } from './poster';

const W = {
  nian: ['{羊}年大吉，阖家安康', '新春快乐，万事如意', '福满家门，岁岁平安', '人丁兴旺，家和万事兴', '身体健康，恭喜发财'],
  old: ['福如东海，寿比南山', '身体硬朗，笑口常开', '儿孙满堂，福寿安康'], adult: ['平安顺遂，事事如意', '身体健康，工作顺利', '岁岁平安，万事顺心'], kid: ['健康长大，天天开心', '平安喜乐，学习进步', '快快长高，笑口常开'],
  death: ['音容犹在，思念常存', '您在的日子，我们都记得', '一家人都好，请您放心'], born: ['平平安安，健康长大', '聪明伶俐，茁壮成长', '母女平安，全家欢喜'], gone: ['深切怀念，永在心中', '音容宛在，风范长存', '一路走好，家人永远怀念您'],
};
/** 节日。zu：祭祖的日子，用灰的 */
const FEST: Record<string, { zu?: boolean; w: string[]; say(d: string): string }> = {
  清明节: { zu: true, w: ['慎终追远，不忘来处', '山河远阔，思念常在', '春风又起，想念家人'], say: d => `${d}清明节，今年扫墓定在哪天合适？能回来的在群里说一声。回不来的也别急，心意到了就好。` },
  中元节: { zu: true, w: ['心中有念，灯火长明', '慎终追远，家风长存', '一盏灯火，一份思念'], say: d => `${d}中元节，想念走了的亲人。回不了老家的，在家点一盏灯、说说他们的故事，也是心意。外面祭扫的注意防火。` },
  寒衣节: { zu: true, w: ['天凉添衣，思念如故', '秋去冬来，念念不忘', '一年又冬，想念您'], say: d => `${d}寒衣节，天凉了。想念走了的亲人，家里的老人也记得加衣服。` },
  春节: { w: ['新春快乐，阖家安康', '岁岁平安，年年有余', '辞旧迎新，万事如意'], say: d => `${d}过年，大家哪天到家？在群里报个日子，好备年夜饭。` },
  元宵节: { w: ['花好月圆，阖家团圆', '灯火可亲，团团圆圆', '月圆人圆，事事圆满'], say: d => `${d}元宵节，祝大家团团圆圆，记得吃汤圆。` },
  端午节: { w: ['端午安康，粽叶飘香', '平安喜乐，万事顺意', '艾叶青青，阖家安康'], say: d => `${d}端午节，祝大家端午安康，粽子别贪多。` },
  中秋节: { w: ['月圆人团圆', '千里共婵娟', '花好月圆，阖家安康'], say: d => `${d}中秋节，能回家的早点回，回不来的打个电话，月亮是同一个。` },
  重阳节: { w: ['岁岁重阳，敬老安康', '健康长寿，笑口常开', '登高望远，福寿绵长'], say: d => `${d}重阳节，祝家里的老人身体硬朗。记得去看看，去不了的打个电话。` },
};
const KIN: Record<string, string> = { 爸爸: '父亲', 妈妈: '母亲', 岳父: '岳父', 岳母: '岳母', 公公: '公公', 婆婆: '婆婆' }, FOOT: [string, string] = ['大家族谱', '一家人一起修的族谱'], NEWS = 100; // 出生、去世多少天以内，详情卡上有报喜、讣告
interface Make { t: string; words: string[]; say(w: string): string; pic: Omit<Poster, 'word' | 'foot'> & { foot?: [string, string] }; who?: Person; rite?: boolean; home?: boolean } // home：发送亲友
interface Rite { at: string; where: string; tel: string }

export function cardPage(H: Host) {
  let key = '', at = 0, say = '', src = '', tall = 0, job = 0, big: { id: number; src: string } | null = null, R: Rite = { at: '', where: '', tel: '' };
  const b = () => H.book, load = (id: number): Rite => { try { return { at: '', where: '', tel: '', ...JSON.parse(H.P.load('rite:' + id) || '{}') }; } catch { return { at: '', where: '', tel: '' }; } }; // 告别仪式只写在图上，存在这台手机里
  /** 长辈只写称呼；平辈、晚辈带上名字 */
  const nick = (p: Person) => p === b().self ? '我' : p.gen < b().self.gen ? callOf(b(), p) : callOf(b(), p) + p.name;
  /** 公历、农历都写 */
  const both = (cal: number | null, date: string | null) => { const [y, m, d] = (date || '').split('-').map(Number); if (!y || !m || !d) return y ? `${y} 年` : ''; const t = cal === 1 ? new Date(y, m - 1, d, 12) : solOf(y, m, d, cal === 3); return t ? `${t.getFullYear()} 年 ${mdText(t)}（农历${lunOf(t)}）` : dateText(cal, date); };
  const two = (t: string) => t.replace('（', '\n').replace('）', ''); // 图上公历、农历各写一行
  const years = (p: Person) => `${b().born(p) || '不详'} – ${b().died(p) || '不详'}`, face = (p: Person) => ({ src: big && big.id === p.person_id ? big.src : p.avatar_small || 'avatars.png', cell: p.avatar_small ? null : picOf(b(), p), name: p.name });

  function make(): Make | null {
    const [k, a] = key.split(':'), B = b(), now = H.today(), p = B.byId[+a];
    if (k === 'nian') { const c = H.calls(); return { t: '拜年', words: W.nian.map(x => x.replace('{羊}', nextYear(now).slice(-2, -1))), say: w => `给大家拜年了！祝大家${w}。见了面该怎么叫，都在图里。`, pic: { h: '恭贺新春', lamps: true, calls: c, sub: `拜年称呼表 · ${B.self.name}${c.who !== '我' || c.kids ? '一家' : ''} · ${nextYear(now)}`, foot: ['每家的叫法不一样', '扫一扫，看你家该怎么叫'] } }; }
    if (k === 'fest') { const f = FEST[a], r = nearFests(now, 400, 99).find(x => x.t === a); if (!f || !r) return null; return { t: a, words: f.w, say: () => f.say(mdText(r.on)), pic: { h: a, grey: f.zu, view: true, big: true, flowers: f.zu, day: [`${mdText(r.on)} 星期${'日一二三四五六'[r.on.getDay()]}`, a === '清明节' ? '' : `农历${lunOf(r.on)}`].filter(Boolean) } }; }
    if (k === 'root') { const x = ROOTS[a]; return x && { t: `${a}姓的来历`, words: [x.one], say: () => `我们${a}姓是怎么来的？${x.line[0].p}从上古到后来搬到哪里，都写在图里。`, pic: { h: `${a}姓的来历`, seal: a, story: x.line, foot: ['查查你家的姓从哪来', '扫一扫，看自己的姓'] } }; }
    if (!p) return null;
    if (k === 'birth') { const y = B.born(p), n = y ? now.getFullYear() - y : 40; return { t: `祝${nick(p)}生日快乐`, who: p, words: W[n >= 60 ? 'old' : n < 18 ? 'kid' : 'adult'], say: w => `祝${nick(p)}生日快乐！${w}！`, pic: { h: '生日快乐', view: true, face: face(p) } }; }
    if (k === 'death') { const on = nextDay(p, 'death', now), y = B.died(p), n = y && on ? on.getFullYear() - y : 0, [, m, d] = (p.death_date || '').split('-').map(Number), day = !on ? '' : p.death_cal === 1 ? `${mdText(on)}（农历${lunOf(on)}）` : `农历${lunar(m, d, p.death_cal === 3)}（${mdText(on)}）`;
      return { t: `${nick(p)}的忌日`, who: p, words: W.death, say: w => `${day}是${callOf(B, p)}${p.name}的忌日${n ? `，${ta(p)}走了 ${n} 年了` : ''}。${w}。有空的，跟孩子讲讲${ta(p)}的事。`, pic: { h: '追思', grey: true, view: true, face: face(p), lines: [['生卒', years(p)], ['忌日', day]] } }; }
    if (k === 'born') { const ps = B.ups(p), dad = ps.find(q => q.gender === 1), mom = ps.find(q => q.gender === 2), girl = p.gender === 2, on = both(p.birth_cal, p.birth_date), us = [...ps].sort((x, y) => +(y === B.self) - +(x === B.self)).map(q => q === B.self ? '我' : q.name).join('和') || '家里';
      return { t: '给家里人报个喜', who: p, words: W.born.map(x => girl ? x : x.replace('母女', '母子')), say: w => `报个喜！${us}添了个${girl ? '女儿' : '儿子'}，取名${p.name}${on ? `，${on}出生` : ''}。${/^母/.test(w) ? '' : '祝宝宝'}${w}！`, pic: { h: girl ? '喜得千金' : '喜添贵子', view: true, face: face(p), lines: ([['出生', two(on)], ['爸爸', dad ? dad.name : ''], ['妈妈', mom ? mom.name : ''], ['世代', p.kind === 5 ? '' : [`${worldNo(B.world(p.gen))}世`, B.zi(p.gen) && B.zi(p.gen) + '字辈', rankOf(B, p)].filter(Boolean).join(' · ')]] as [string, string][]).filter(x => x[1]) } }; }
    if (k === 'gone') { const r = load(p.person_id), c = callOf(B, p), y = B.born(p), z = B.died(p), age = y && z ? z - y : 0, on = both(p.death_cal, p.death_date), rite = [r.at, r.where].filter(Boolean).join('，'), me = KIN[c] ? `我的${KIN[c]}${p.name}` : c + p.name;
      return { t: '告诉亲友', who: p, home: true, rite: true, words: W.gone, say: w => `${me}${on ? `于 ${on}` : ''}去世${age ? `，享年 ${age} 岁` : ''}。${rite ? `告别仪式：${rite}。` : ''}${r.tel ? `联系电话：${r.tel}。` : ''}${w}。`, pic: { h: '讣告', grey: true, view: true, face: face(p), lines: ([['生卒', years(p)], ['去世', two(on)], ['享年', age ? `${age} 岁` : ''], ['告别仪式', rite], ['联系', r.tel]] as [string, string][]).filter(x => x[1]) } }; }
    return null;
  }
  const size = () => Math.min(WIDE, Math.round(H.P.env.w > H.P.env.h ? Math.min(380, H.P.env.w * .58) : H.P.env.w) - 36);
  const box = (): Box | null => { const c = make(); if (!c) return null; const w = size(), rows = wrap(say, 16, w - 30).length, h = tall ? Math.round(w * tall / WIDE) : 300; return { title: c.t, body: [
    { k: 'm', y: 'say', a: 'cd.say', c: 'area saya', v: say, p: '想说的话', s: `height:${rows * 25 + 24}px` }, v('sayk', [c.words.length > 1 && v('red', '换一句', { a: 'cardNext' }), !!c.who && v('red', '换照片', { a: 'cardFace' }), v('red', '复制这段话', { a: 'cardCopy' })], { y: 'sayk' }),
    c.rite && link('告别仪式', load(c.who!.person_id).at || load(c.who!.person_id).where ? '已填' : '填时间、地点', 'rite'),
    v('pst', [src ? { k: 'i', c: 'psti', src, s: `width:${w}px;height:${h}px` } : v('note mid', '正在画…')], { y: 'pst', s: `height:${h}px` }),
  ], btns: [btn('存到手机', 'cardSave'), btn(c.home ? '发送亲友' : '发送家人', 'cardSend', true)] }; };
  /** 画图：传过头像的，先取大的那张，印出来清楚 */
  function paint() {
    const c = make(), n = ++job; if (!c) return; const go = () => { const d = make(); if (!d || n !== job) return; const q = plan({ ...d.pic, word: d.words[at % d.words.length], foot: d.pic.foot || FOOT }), z = Math.min(3, 4096 / q.h); tall = q.h;
      H.P.sketch(Math.round(WIDE * z), Math.round(q.h * z), (g, im) => { g.scale(z, z); q.draw(g, im); }, s => { if (n === job) { src = s; H.over(); } }, q.pics); };
    const p = c.who; if (p && p.avatar_small && !(big && big.id === p.person_id)) H.api.detail(p.person_id).then(d => { big = { id: p.person_id, src: d.avatar_big || p.avatar_small! }; go(); }, go); else go();
  }
  const fresh = () => { const c = make(); if (!c) return; say = c.say(c.words[at % c.words.length]); paint(); }, show = () => H.open({ key: 'card', draw: box });
  const rite = (): Box | null => { const p = b().byId[+key.split(':')[1]]; return p ? { title: '告别仪式', sub: '没定下来的先空着', body: [field('at', '时间', [input('rt.at', R.at, '例如 12 月 28 日上午 9 点')]), field('where', '地点', [input('rt.where', R.where, '例如 潍坊市殡仪馆 2 号厅')]), field('tel', '联系电话', [input('rt.tel', R.tel, '给谁打电话', { tel: 1 })])], btns: [btn('返回', 'riteBack'), btn('保存', 'riteSave', true)] } : null; };

  H.acts({
    card(a) { key = a; at = 0; src = ''; tall = 0; big = null; fresh(); show(); }, cardNext() { at++; fresh(); H.over(); }, // 图和话一起换
    cardFace() { const c = make(), p = c && c.who; if (p) H.pickFace(async (avatar_big, avatar_small) => { await H.setFace(p.person_id, avatar_big, avatar_small); big = { id: p.person_id, src: avatar_big }; paint(); }); },
    cardCopy() { H.P.copy(say, () => H.toast('复制好了，到群里粘贴')); }, cardSave() { const c = make(); if (!src || !c) return H.toast('图还没画好，等一下'); H.P.keep(src, c.t, () => H.toast('图片存到手机相册了'), t => t && H.toast(t)); },
    cardSend() { if (!src) return H.toast('图还没画好，等一下'); const go = () => H.P.post(src, () => { H.close(); H.toast('发出去了。那段话复制好了，到群里粘贴一下'); }, t => t && H.toast(t)); if (say.trim()) H.P.copy(say, go); else go(); },
    rite() { R = load(+key.split(':')[1]); H.open({ key: 'rite', draw: rite }); }, riteBack: show, riteSave() { const o = { at: R.at.trim(), where: R.where.trim(), tel: R.tel.trim() }; if ([o.at, o.where].some(t => t.length > 40)) return H.toast('写短一点，最多 40 个字'); H.P.save('rite:' + key.split(':')[1], JSON.stringify(o)); fresh(); show(); },
  });
  H.takes({ 'cd.say': s => { say = s; }, 'rt.at': s => { R.at = s; }, 'rt.where': s => { R.where = s; }, 'rt.tel': s => { R.tel = s; } });
  /** 详情卡第一行：刚出生的报喜，刚过世的告诉亲友 */
  H.news = (p): N | false => { const n = fromToday(p.is_dead ? p.death_cal : p.birth_cal, p.is_dead ? p.death_date : p.birth_date, H.today()); return n !== null && n >= 0 && n < NEWS && v('lnk news' + (p.is_dead ? ' grey' : ''), [v('lkt', p.is_dead ? '告诉亲友' : '给家里人报喜'), v('lks', p.is_dead ? '讣告已经写好' : '喜报已经写好'), v('go', '›')], { a: `card:${p.is_dead ? 'gone' : 'born'}:${p.person_id}`, y: 'news' }); };
}
