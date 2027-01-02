import { LOCAL } from '../config.ts';
import { fakeWx } from './fake.ts';
import { realWx } from './real.ts';

/** 用到的微信接口就这几个。本机用假的，正式环境用真的 */
export interface Wx {
  /** 手机号按钮给的 code，换成手机号 */
  phone(code: string): Promise<string>;
  /** 文字检测，true 是违规 */
  risky(openid: string, text: string): Promise<boolean>;
}
export const wx: Wx = LOCAL ? fakeWx : realWx;
