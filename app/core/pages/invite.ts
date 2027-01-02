// 发邀请卡片：发给一个人，或者发到家族群。卡片链接里带着哪本、谁发的、什么时候发的
import type { Host } from '../host';
import { Card, v } from '../platform';
import { clanOf, worldNo } from '../rules/book';
import type { Ctx } from '../tree/paint';
import { Box, btn, dots, field, ta } from '../ui';
import { INTRO } from './recom';
import { SLOS } from './splash';

/** 卡片上的图：只画树的样子，不写名字，中间盖那一姓的印，下面一句口号。5:4 */
function sketch(c: Ctx, sur: string, say: string) {
  const box = (x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); };
  c.fillStyle = '#f1e9da'; c.fillRect(0, 0, 100, 80); c.fillStyle = 'rgba(217,205,184,.6)'; c.beginPath(); c.moveTo(0, 80); c.lineTo(0, 68); c.quadraticCurveTo(20, 57, 38, 65); c.quadraticCurveTo(56, 73, 76, 61); c.quadraticCurveTo(90, 54, 100, 66); c.lineTo(100, 80); c.closePath(); c.fill();
  c.save(); c.translate(10, -1.5); c.scale(.8, .8);
  c.strokeStyle = '#b5a58f'; c.lineWidth = 1; c.beginPath(); for (const l of [[50, 21, 50, 57], [24, 38, 24, 29, 76, 29, 76, 38], [24, 50, 24, 57], [15, 64, 15, 57, 33, 57, 33, 64]]) { c.moveTo(l[0], l[1]); for (let i = 2; i < l.length; i += 2) c.lineTo(l[i], l[i + 1]); } c.stroke();
  for (const [x, y] of [[43, 7], [17, 37], [69, 37], [9, 62], [27, 62]]) { box(x, y, 14, 14, 2.5); c.fillStyle = '#fffbf3'; c.fill(); c.strokeStyle = '#ddcfb7'; c.lineWidth = .7; c.stroke(); box(x + .5, y + .5, 13, 8, 2); c.fillStyle = '#e4d9c6'; c.fill(); }
  box(41, 36, 18, 18, 2.5); c.fillStyle = '#a33a2c'; c.fill(); c.fillStyle = '#f6efe2'; c.font = '600 11px "Microsoft YaHei",-apple-system,"PingFang SC",sans-serif'; c.textAlign = 'center'; c.fillText(sur, 50, 49); c.restore();
  c.fillStyle = '#8c2d21'; c.font = '600 6.4px "Microsoft YaHei",-apple-system,"PingFang SC",sans-serif'; c.textAlign = 'center'; c.fillText(say, 50, 73.5);
}
export function invitePage(H: Host) {
  let pic = '', of = '', to = 0, say = SLOS[0][0];
  const words = () => { const b = H.book, p = to ? b.byId[to] : undefined; return `${b.self.name}邀请你加入${clanOf(b.info)}${p && p.kind < 5 ? `，你在第${worldNo(b.world(p.gen))}世` : ''}`; }; // 群发不写第几世；女儿的子女不算世代，也不写
  const prep = () => { say = SLOS[Math.floor(Math.random() * SLOS.length)][0]; const s = H.book.info.surname[0], k = s + say; if (of === k && pic) return; of = k; pic = ''; H.P.sketch(500, 400, c => { c.scale(5, 5); sketch(c, s, say); }, src => { if (of === k) { pic = src; H.over(); } }); }; // 每次打开换一句
  const view = () => v('share', [pic ? { k: 'i', c: 'shi', src: pic, y: 'pic' } : v('shi', undefined, { y: 'no' }), v('fl', [v('sht', words()), v('shs', [{ k: 'i', c: 'shl', src: 'logo.png' }, v('', say)])])]);
  const send = (t: string) => btn(t, 'send', true, { b: 'share' });
  const one = (): Box | null => { const p = H.book.byId[to]; if (!p) return null; const w = ta(p); return { title: `邀请${p.name}认领`, body: [view(), dots(`${w}点开，填上自己的名字就加入族谱了`, '名字要跟族谱上写的一样', '卡片 15 天内有效')], btns: [btn('返回', 'who:' + to), send(`发给${w}`)] }; };
  const all = (): Box => { const ps = H.book.people.filter(p => H.book.canInvite(p)), show = ps.slice(0, 60); return { title: '邀请家人', sub: `还有 ${ps.length} 人没认领`, body: [view(), dots('发到家族群，每个人点开，填自己的名字', '卡片 15 天内有效'), field('one', '也可以只发给一个人', [v('names', show.map(p => v('nm', p.name, { a: 'invite:' + p.person_id, y: 'n' + p.person_id })))], ps.length > show.length ? `这里列了 ${show.length} 位，别的人在树上点开，也能邀请` : '')], btns: [btn('取消', 'close'), send('发到家族群')] }; };
  /** 卡片里带着哪本、谁发的、什么时候发的 */
  const share = (): Card => ({ title: words(), image: pic || INTRO.image, query: { b: String(H.book.info.book_id), n: H.book.self.name, c: clanOf(H.book.info), t: String(Date.now()) } });
  H.acts({ invite(a) { to = +a; prep(); H.share = share; H.open({ key: 'invite', draw: one }); }, inviteAll() { const b = H.book; if (!b.people.some(p => b.canInvite(p))) return H.toast(b.count > 1 ? '成年的家人都认领了' : '先加上家里人，再邀请他们'); to = 0; prep(); H.share = share; H.open({ key: 'inviteAll', draw: all }); } });
  H.takes({ send() { H.close(); } });
}
