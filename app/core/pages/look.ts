// 显示设置：三张图共用一套，跟着账号走，只管自己看到的。点一下马上变，弹框后面不压暗
import type { Host } from '../host';
import { N, v } from '../platform';
import { VIEW0, viewOf, ViewSet } from '../rules/view';
import { THEMES } from '../tree/theme';
import { btn } from '../ui';

export function lookPage(H: Host) {
  let more = false; // 「更多」展开了没有，关掉弹框就收回去
  const row = (t: string, d: string, ctl: N) => v('srow', [v('fl', [v('swt1', t), v('sws', d)]), ctl], { y: t });
  const sw = (k: keyof ViewSet) => v('sw' + (H.V[k] ? ' on' : ''), [v('swk')], { a: `set:${k}:${H.V[k] ? 0 : 1}` });
  const seg = (k: keyof ViewSet, o: [string, string][]) => v('sseg', o.map(([x, t]) => v('ss' + (H.V[k] === x ? ' on' : ''), t, { a: `set:${k}:${x}`, y: x })));
  const draw = () => ({ title: '', head: v('shead', [v('sht1', '显示设置'), v('shs1', '我家、全族、吊线图一起变')]), body: [
    v('skins', [v('swt1', '背景'), v('sws', '只换你自己手机上的，所有页面一起变'), v('skr', (Object.keys(THEMES) as ViewSet['bg'][]).map(k => v('sk' + (H.V.bg === k ? ' on' : ''), [v('skp', [{ k: 'i', c: 'ski', src: THEMES[k].pic }]), v('skn', THEMES[k].label)], { a: 'set:bg:' + k, y: k })))]),
    row('名字下面', '自动：每张图写合适的', seg('sub', [['auto', '自动'], ['kin', '称呼'], ['years', '生卒年']])),
    row('兄弟排序', H.V.order === 'mid' ? '老四、老二、老大、老三' : '老大、老二、老三、老四', seg('order', [['ltr', '从左到右'], ['mid', '兄东弟西']])),
    v('lnk more', [v('lkt', '更多'), v('lks', more ? '收起' : '头像、配偶、女儿、字体等'), v('ic ' + (more ? 'i-up' : 'i-dn'))], { a: 'setMore' }),
    ...(more ? [row('头像', '关掉后，卡片上只显示名字；吊线图不画头像', sw('avatar')), row('配偶', '关掉只看本族血亲，图更紧凑', sw('spouse')), row('本族女儿', '姑奶奶、姑姑、妹妹、女儿等', sw('daughter')), row('女儿的子女', '外孙、外甥这些', sw('daughter_kids')),
      row('世代栏', '左边那条「几世 · 字辈」', sw('gen_bar')), row('认领标记', '卡片上的绿勾、问号，和左上角的已认领人数', sw('claim_mark')), row('吊线图字体', '繁体更像老谱', seg('font', [['hant', '繁体'], ['hans', '简体']]))] : []),
  ], btns: [btn('完成', 'close', true)] });
  let job: any, want: Record<string, unknown> = {};
  H.acts({
    look() { more = false; H.open({ key: 'look', draw, clear: true }); },
    setMore() { more = !more; H.over(); },
    /** 先变样子，停手半秒再存：连着点几下只存一次。跟默认一样的存成空，以后默认值改了也跟着变 */
    set(a) { const i = a.indexOf(':'), k = a.slice(0, i) as keyof ViewSet, x = a.slice(i + 1), val = typeof VIEW0[k] === 'number' ? +x : x; if (H.V[k] === val) return; const u = H.me!.user!;
      want[k] = val === VIEW0[k] ? null : val; u.settings.view = { ...viewOf(u.settings.view), [k]: val } as ViewSet; H.look();
      H.P.cancel(job); job = H.P.later(() => { const view = want; want = {}; H.api.saveMe({ settings: { view } }).catch(e => { want = { ...view, ...want }; H.toast(e.message); }); }, 500); },
  });
}
