import type { FastifyInstance } from 'fastify';
import { randomBytes } from 'node:crypto';
import { createReadStream, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { config } from '../config.ts';
import { PEOPLE, seed } from '../../db/seed.ts';
import { pool } from '../repositories/db.ts';
import { lastWaiting } from '../repositories/image.ts';
import { push } from '../services/image.ts';

const DIR = fileURLToPath(new URL(`../../.uploads/${config.port}/`, import.meta.url)), DB = fileURLToPath(new URL('../../db/', import.meta.url)), TYPE: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png' };
/** 只有本机才有的接口：验收页用来换人、恢复测试数据、假装传图和微信推检测结果。手机号、违规检测的假接口在 wx/fake.ts */
export function addDev(app: FastifyInstance) {
  app.addHook('onRequest', async (req, reply) => { // 网页和后端不是同一个端口，浏览器要先问一声让不让调
    const from = req.headers.origin; if (from && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(from)) reply.header('access-control-allow-origin', from).header('access-control-allow-headers', 'content-type,x-wx-openid,x-client').header('access-control-max-age', '600');
    if (req.method === 'OPTIONS') return reply.status(204).send();
  });
  const ok = (data: object | null = null) => ({ code: 0, msg: '', data });
  app.options('/*', async (_, reply) => reply.status(204).send());
  app.get('/dev/people', async () => ok({ people: PEOPLE }));
  app.post('/dev/reset', async () => { if (existsSync(DIR)) for (const f of readdirSync(DIR)) rmSync(DIR + f); await seed(pool); return ok(); });
  // 代替对象存储：图片存在 .uploads/ 里，名字随机
  app.addContentTypeParser(/^image\//, { parseAs: 'buffer', bodyLimit: 2 * 1024 * 1024 }, (_, body, done) => done(null, body));
  app.post('/dev/upload', { bodyLimit: 2 * 1024 * 1024 }, async req => { const t = String(req.headers['content-type']).includes('png') ? 'png' : 'jpg', name = `${randomBytes(12).toString('hex')}.${t}`; mkdirSync(DIR, { recursive: true }); writeFileSync(DIR + name, req.body as Buffer); return ok({ url: `http://127.0.0.1:${config.port}/dev/files/${name}` }); });
  app.get<{ Params: { name: string } }>('/dev/files/:name', async (req, reply) => { const n = req.params.name, f = n === 'notice.png' ? DB + n : n.startsWith('sample_') ? DB + n.replace('_', '/') : DIR + n; // sample_ 开头的是测试数据自带的几张
     if (!/^\w+\.(jpg|png)$/.test(n) || !existsSync(f)) return reply.status(404).send(); return reply.type(TYPE[n.slice(-3)]).header('access-control-allow-origin', '*').header('cache-control', 'max-age=3600').send(createReadStream(f)); });
  // 代替微信：说最新传的那张图违规
  app.post('/dev/risky', async () => { const r = await lastWaiting(pool); if (r) await push({ trace_id: r.trace_id, errcode: 0, result: { suggest: 'risky' } }); return ok({ done: !!r }); });
}
