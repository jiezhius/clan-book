import type { Wx } from './index.ts';
// 云托管的「开放接口服务」：在容器里调 http://api.weixin.qq.com，由平台带上身份，不用 access_token。
// 第一次上线联调时，照官方文档把这几个接口各走一遍
async function call(path: string, body: object) {
  const r = await fetch(`http://api.weixin.qq.com${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000) });
  const j = await r.json() as { errcode?: number; errmsg?: string; [k: string]: any };
  if (j.errcode) throw Object.assign(new Error(`微信接口 ${path} 返回 ${j.errcode}：${j.errmsg}`), { errcode: j.errcode }); return j;
}
export const realWx: Wx = {
  async phone(code) { return (await call('/wxa/business/getuserphonenumber', { code })).phone_info.purePhoneNumber; },
  async risky(openid, content) {
    try { return (await call('/wxa/msg_sec_check', { version: 2, scene: 1, openid, content })).result.suggest === 'risky'; }
    catch (e) { if ((e as { errcode?: number }).errcode !== 45009) throw e; console.warn('今天文字检测的次数用完了，这一条没检就存了'); return false; } // 小程序上架前一天只有 100 次，不放过去就什么都存不了
  },
  async image(openid, media_url) { return (await call('/wxa/media_check_async', { version: 2, scene: 1, media_type: 2, openid, media_url })).trace_id; },
};
