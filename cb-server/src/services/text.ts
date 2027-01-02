import { Fail } from '../error.ts';
import { wx } from '../wx/index.ts';

/** 文字检测：进事务之前先调，一项检一次。违规的返回 1006，调不通的返回 5000 */
export async function checkText(openid: string, items: Record<string, string | null | undefined>) {
  const ks = Object.keys(items).filter(k => items[k]);
  const bad = await Promise.all(ks.map(k => wx.risky(openid, items[k]!))).catch(e => { console.error(e); throw new Fail(5000); });
  const i = bad.indexOf(true); if (i >= 0) throw new Fail(1006, undefined, { field: ks[i] });
}
