// 真的微信接口：把网络换成假的，查我们怎么看它返回的东西
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { realWx } from '../src/wx/real.ts';

const reply = (j: object) => { globalThis.fetch = (async () => new Response(JSON.stringify(j))) as typeof fetch; };
test('文字检测：违规的拦下，没问题、拿不准的放过', async () => {
  for (const [suggest, want] of [['risky', true], ['pass', false], ['review', false]] as const) { reply({ errcode: 0, result: { suggest } }); assert.equal(await realWx.risky('o', '字'), want, suggest); }
});
test('文字检测：当天次数用完了放过，别的错照样报', async () => {
  reply({ errcode: 45009, errmsg: 'reach max api daily quota limit' }); assert.equal(await realWx.risky('o', '字'), false);
  reply({ errcode: 61010, errmsg: 'code is expired' }); await assert.rejects(realWx.risky('o', '字'), /61010/);
});
test('手机号、图片检测：取对那一项，次数用完了也照样报', async () => {
  reply({ errcode: 0, phone_info: { purePhoneNumber: '13800000001' } }); assert.equal(await realWx.phone('c'), '13800000001');
  reply({ errcode: 0, trace_id: 't1' }); assert.equal(await realWx.image('o', 'https://x/a.jpg'), 't1');
  reply({ errcode: 45009, errmsg: '' }); await assert.rejects(realWx.image('o', 'https://x/a.jpg'), /45009/);
});
