// 有人申请认领：家里任何一位打开、切回来都会问。一条一条问；「不清楚」只关掉，这次打开不再问
import type { Apply } from '../api';
import { Code } from '../api';
import type { Host } from '../host';
import { v } from '../platform';
import { callOf } from '../rules/kin';
import { Box, btn, mask, ta } from '../ui';
import { face } from './face';

export function applyPage(H: Host) {
  let list: Apply[] = [], one: Apply | null = null; const skip = new Set<number>();
  const next = () => { one = list.find(q => !skip.has(q.apply_id) && H.book.byId[q.person_id]) || null; if (one) H.open({ key: 'apply' + one.apply_id, draw }); };
  function draw(): Box | null {
    const q = one, p = q && H.book.byId[q.person_id]; if (!q || !p) return null;
    return { title: `有人申请认领「${p.name}」`, sub: `是${ta(p)}本人吗？${p === H.book.self ? '' : `你叫${ta(p)}「${callOf(H.book, p)}」`}`, body: [
      v('apr', [q.avatar ? { k: 'i', c: 'apa', src: q.avatar } : face(H.book, p, 56), v('fl', [v('bs', `${ta(p)}的微信头像和手机号`), v('bw', mask(q.phone))]), v('topk', [v('tki', [v('ic i-tel')]), v('tkt', '打电话')], { a: 'dial:' + q.phone })]), v('note', '看着不眼熟的，先打过去问一声'),
    ], btns: [btn('不清楚', 'apSkip'), btn('不是', 'apNo'), btn(`是${ta(p)}`, 'apYes', true)] };
  }
  const end = (yes: boolean) => { const q = one; if (!q) return; const p = H.book.byId[q.person_id];
    H.run(async () => { await H.api.handle(q.apply_id, yes); skip.add(q.apply_id); H.close(); if (yes) { H.saved(); await H.pull(); } H.toast(yes ? `好，${p.name}加入族谱了` : '好，这次申请没通过', true); H.P.later(next, 600); },
      e => { if (e.code !== Code.gone && e.code !== Code.full) return; skip.add(q.apply_id); H.close(); H.toast(e.code === Code.gone ? '别的家人已经处理过了' : e.message); H.pull().catch(() => {}); return true; }); };
  H.acts({ apYes: () => end(true), apNo: () => end(false), apSkip() { if (one) skip.add(one.apply_id); H.close(); H.P.later(next, 300); } });
  /** 看到族谱树以后取一次；没有申请的，什么都不弹 */
  const askApplies = () => { const id = H.book.info.book_id; H.api.applies(id).then(r => { if (!H.book || H.book.info.book_id !== id) return; list = r.applies; if (!H.idle) return; next(); }, () => {}); };
  return { askApplies };
}
