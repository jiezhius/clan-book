import type { Wx } from './index.ts';
// 本机的假接口。code 里直接写着手机号，如 fake:13800000001；文字里有「违规」两个字的算违规；写「检测不通」的当作微信接口调不通
export const fakeWx: Wx = {
  async phone(code) { const m = code.match(/^fake:(\d{11})$/); if (!m) throw new Error('假的 code 要写成 fake:手机号'); return m[1]; },
  async risky(_openid, text) { if (text.includes('检测不通')) throw new Error('假装微信接口调不通'); return text.includes('违规'); },
};
