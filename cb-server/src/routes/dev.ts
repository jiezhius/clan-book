import type { FastifyInstance } from 'fastify';
import { PEOPLE, seed } from '../../db/seed.ts';
import { pool } from '../repositories/db.ts';

/** 只有本机才有的接口：验收页用来换人、把测试数据恢复成一开始的样子。手机号、违规检测的假接口在 wx/fake.ts */
export function addDev(app: FastifyInstance) {
  app.addHook('onRequest', async (req, reply) => { // 网页和后端不是同一个端口，浏览器要先问一声让不让调
    const from = req.headers.origin; if (from && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(from)) reply.header('access-control-allow-origin', from).header('access-control-allow-headers', 'content-type,x-wx-openid,x-client').header('access-control-max-age', '600');
    if (req.method === 'OPTIONS') return reply.status(204).send();
  });
  app.options('/*', async (_, reply) => reply.status(204).send());
  app.get('/dev/people', async () => ({ code: 0, msg: '', data: { people: PEOPLE } }));
  app.post('/dev/reset', async () => { await seed(pool); return { code: 0, msg: '', data: null }; });
}
