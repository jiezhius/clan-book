// 意见反馈：选类型、写几句、附截图、留手机号，客服打电话回。没有族谱的人也能提。这一块用「您」
import type { Host } from '../host';
import { Kid0, N, v } from '../platform';
import { cleanPhone, phoneForm } from '../rules/check';
import { Box, btn, field, input, link, pick } from '../ui';
import { tiles } from './photo';

const TYPES: [string, string][] = [['1', '出错了、打不开'], ['2', '不好用、不会用'], ['3', '想要新功能'], ['4', '称呼、辈分不对'], ['5', '进不了族谱、认领不了'], ['6', '手机号、管理员要改'], ['7', '照片、资料有问题'], ['8', '泄露隐私、不想被写进族谱'], ['9', '一家建了两本'], ['99', '其他']];
const SHOTS = 3, MOST = 1000;
/** 还没有族谱的人看不到「我的」，新建页、点卡片那一页最下面放这一行 */
const helpLine = (): N => v('red help', '遇到问题？告诉我们 ›', { a: 'say', y: 'help' });
/** 还没进族谱的几页：占满一屏，上面是正文，「遇到问题」在最下面 */
export const fullPage = (H: Host, c: string, x: Kid0[], y?: string): N => { const e = H.P.env; return v(c, [...x, helpLine()], { s: `min-height:${Math.round(e.h - e.top - e.nav - 36)}px`, ...(y ? { y } : {}) }); }; // 36：滚动区上下留的空

export function sayPage(H: Host) {
  let type = '', text = '', tel = '', pics: string[] = [];
  const box = (): Box => ({ title: '意见反馈', sub: '哪里不好用，您说我听。今天说，下个工作日回您', body: [
    field('type', '哪一类', [pick((TYPES.find(t => t[0] === type) || [])[1] || '', '请选择', 'sayType', 'i-dn')]),
    field('text', '想说什么', [{ k: 'm', y: 'in', a: 'say.text', c: 'area', v: text, p: '哪里不好用，想要什么，都可以写。哪张照片、谁的资料有问题，也可以告诉我们' }]),
    field('shots', '截图（可以不传）', [tiles(pics, 'sayShot', pics.length < SHOTS ? 'sayAdd' : '', '＋ 截图')]),
    field('tel', '手机号（可以不填）', [input('say.tel', tel, '11 位手机号', { tel: 1 })], '我们给您回电话'),
    { ...link('不想打字？直接跟我们聊', '', 'service'), b: 'service' },
  ], btns: [btn('取消', 'close'), btn('提交', 'sayGo', true)] });
  H.acts({
    say() { type = text = ''; pics = []; tel = H.me && H.me.user ? H.me.user.phone : ''; H.open({ key: 'say', draw: box }); },
    sayType() { H.pickOne({ title: '哪一类', opts: TYPES, now: type, ok: k => { type = k; } }); },
    sayAdd() { H.pickPhotos(SHOTS - pics.length, us => { pics = [...pics, ...us].slice(0, SHOTS); H.over(); }); },
    sayShot(a) { const i = +a; H.viewPhoto(pics[i], '截图', { swap: () => H.pickPhotos(1, us => { pics[i] = us[0]; H.close2(); }), drop() { pics.splice(i, 1); H.over(); } }); },
    sayGo() { const content = text.trim(), phone = cleanPhone(tel), t = !content ? '请先写几个字' : content.length > MOST ? `太长了，最多 ${MOST} 个字` : phoneForm(phone); if (t) return H.toast(t);
      H.run(async () => { await H.api.feedback({ type: +type || 99, content, ...(phone ? { phone } : {}), ...(pics.length ? { images: pics } : {}) }); H.open({ key: 'said', draw: () => ({ title: '收到了，谢谢您', sub: `我们会认真看${phone ? '，下个工作日给您回电话' : ''}`, body: [], btns: [btn('好的', 'close', true)] }) }); }); },
  });
  H.takes({ 'say.text': s => { text = s; }, 'say.tel': s => { tel = s; } });
}
