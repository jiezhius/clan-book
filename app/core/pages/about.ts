// 关于我们、退出登录
import type { Host } from '../host';
import { v } from '../platform';
import { btn, link, note } from '../ui';
import { counter } from './count';

const VERSION = '27.1.2', CO = { name: '一脉相承文化科技有限公司', tel: '400-000-0000', addr: '山东省潍坊市示例路 1 号' }; // 版本号用年月日；公司名、电话、地址是示例，上线前跟营业执照对一遍
const WHY = ['最初，只想给自己家修一本谱。', '亲友用了都说好，一家传一家。', '把老祖宗的族谱搬上手机，代代相传。'];

export function aboutPage(H: Host) {
  const C = counter(H); let more = false; // 两份协议平时收着，点一下再露出来
  H.acts({
    aboutMore() { more = !more; H.over(); },
    about() { C.run(); more = false; H.open({ key: 'about', draw: () => { const s = C.all(); return { title: '', tall: true, to: more ? 'ab-end' : '', body: [
      v('abh', [{ k: 'i', c: 'ablg', src: 'logo.png' }, v('abn', '大家族谱'), v('abv', '版本 ' + VERSION)]),
      v('mis', [v('misb', '让每个家，都有自己的族谱'), v('misp', s ? [v('', '全国'), v('misn', [C.roll(s.family_count, 28, 'f')]), v('', '个家庭'), v('misl'), v('misn', [C.roll(s.person_count, 28, 'p')]), v('', '人加入')] : [])]),
      v('why', WHY.map(t => v('', t))),
      v('abt', [v('fl', [v('abc', CO.name), v('abl', CO.addr)]), v('dialb', [v('ic i-tel'), v('', '拨号')], { a: 'dial:' + CO.tel })]),
      v('lnk more', [v('lkt', '协议和隐私'), v('lks', more ? '收起' : ''), v('ic ' + (more ? 'i-up' : 'i-dn'))], { a: 'aboutMore', y: 'more' }),
      ...(more ? [link('用户协议', '', 'terms:用户协议'), { ...link('隐私政策', '', 'terms:隐私政策'), id: 'ab-end' }] : [])], btns: [btn('完成', 'close', true)] }; } }); },
    /** 只在这台手机上退出：记一下，下次打开不再认他是谁，等他点「重新登录」 */
    out() { H.open({ key: 'out', draw: () => ({ title: '退出登录？', body: [note('退出以后，要重新登录才看得到族谱。族谱和资料都还在。')], btns: [btn('取消', 'close'), btn('退出', 'outGo', true)] }) }); },
    outGo() { H.P.save('out', '1'); H.close(); H.me = null; H.tab = 'tree'; H.go('new'); },
  });
}
