// 推荐给朋友：发一张固定的介绍，不带谁家的姓，也不带家里人的名字
import type { Host } from '../host';
import { Card, v } from '../platform';
import { btn, dots } from '../ui';

export const INTRO: Card = { title: '一家人一起修的族谱，来建一本你家的', image: 'share.png', query: {} };
export function recomPage(H: Host) {
  H.acts({ recom() { H.share = () => INTRO; H.open({ key: 'recom', draw: () => ({ title: '推荐给朋友', body: [v('share', [{ k: 'i', c: 'shi', src: INTRO.image }, v('fl', [v('sht', INTRO.title), v('shs', [{ k: 'i', c: 'shl', src: 'logo.png' }, v('', '大家族谱')])])]), dots('他点开，就能给自己家建一本', '你家的族谱不会发出去')], btns: [btn('取消', 'close'), btn('发给朋友', 'send', true, { b: 'share' })] }) }); } });
}
