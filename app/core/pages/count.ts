// 多少个家庭、多少人加入：打开时查一次，数字转一圈，先停在少两个，过 1 秒、2 秒各加一个，然后停住。启动页、关于我们用同一份
import type { Stat } from '../api';
import type { Host } from '../host';
import { N, v } from '../platform';

const TURN = 900, STEP = 1000, LINE = Array.from({ length: 30 }, (_, i) => i % 10).join('\n'); // 一位数字是一条 0～9 写三遍的长条，往上挪到那个数
const num = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');

export function counter(H: Host) {
  let got: Stat[] = [], at = 0, n = 0;
  return {
    /** 查一次。city：再多查这个市的。没查到就什么都不显示 */
    run(city = '') { const me = ++n, go = (k: number, ms: number) => H.P.later(() => { if (me === n) { at = k; H.over(); } }, ms); got = []; H.api.stat(city).then(r => { if (me !== n) return; got = r.stats; at = 0; H.over(); go(1, 40); go(2, TURN + STEP); go(3, TURN + STEP * 2); }, () => {}); },
    all: () => got[0], city: () => got[1],
    /** 一个会转的数。h：一行多高 */
    roll(x: number, h: number, y: string): N {
      const steps = [x - 2, x - 1, x].map(q => num(Math.max(0, q))), now = steps[Math.max(0, at - 1)];
      return v('roll', [...now].map((c, i) => { const r = now.length - i; if (c === ',') return v('rcom', c, { y: 'c' + r, s: `line-height:${h}px` }); let row = 0;
        if (at) for (let k = 0; k < at; k++) { const d = +steps[k][steps[k].length - r], was = k ? +steps[k - 1][steps[k - 1].length - r] : NaN; row = was === was ? row + (d - was + 10) % 10 : 10 + d; } // 只往上转，不倒回来
        return v('rdig', [v('rstrip', LINE, { s: `line-height:${h}px;transform:translateY(-${row * h}px);transition:transform ${at > 1 ? .5 : at ? TURN / 1000 : 0}s ease-out` })], { y: 'd' + r, s: `height:${h}px` }); }), { y });
    },
  };
}
