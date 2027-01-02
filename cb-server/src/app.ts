import { Ajv2019 } from 'ajv/dist/2019.js';
import fastify, { LogController } from 'fastify';
import { LOCAL } from './config.ts';
import { Fail, MSG } from './error.ts';
import { addRoutes } from './routes/index.ts';
import { checkWho, whoIs } from './services/guard.ts';
import type { Who } from './services/guard.ts';

const failed = (e: Fail) => ({ code: e.code, msg: e.message, data: e.data ?? null });

export function buildApp(opts: { log?: boolean } = {}) {
  // 日志里记调用来源、路径、返回码，不记姓名、手机号这些内容
  const app = fastify({ logger: opts.log === false ? false : { level: LOCAL ? 'warn' : 'info' }, logController: new LogController({ disableRequestLogging: true }), bodyLimit: 200 * 1024 });
  // 请求体里的类型要对得上；网址上带的都是字，编号转成数字
  const strict = new Ajv2019({ strictTypes: false }), loose = new Ajv2019({ strictTypes: false, coerceTypes: true });
  app.setValidatorCompiler(({ schema, httpPart }) => (httpPart === 'body' ? strict : loose).compile(schema as object));
  for (const k of ['caller', 'who', 'result']) app.decorateRequest(k, null);

  app.setErrorHandler((e: any, req, reply) => {
    reply.status(200);
    if (e instanceof Fail) return reply.send(failed(e));
    if (e.validation) { const v = e.validation[0]; return reply.send({ code: 1004, msg: MSG[1004], data: { field: v.params?.missingProperty ?? v.params?.additionalProperty ?? String(v.instancePath ?? '').slice(1).replaceAll('/', '.') } }); }
    if (e.statusCode && e.statusCode < 500) return reply.send({ code: 1004, msg: MSG[1004], data: null });
    console.error(req.method, req.url.split('?')[0], e); return reply.send({ code: 5000, msg: MSG[5000], data: null });
  });
  app.setNotFoundHandler((_, reply) => reply.status(200).send({ code: 1003, msg: MSG[1003], data: null }));
  app.addHook('onSend', async (req: any, _, body) => { req.result = Number(String(body).match(/^\{"code":(\d+)/)?.[1]); });
  app.addHook('onResponse', async (req: any, reply) => { req.log.info({ from: req.headers['x-client'], path: req.url.split('?')[0], code: req.result, ms: Math.round(reply.elapsedTime) }); });

  addRoutes(app, (who: Who) => ({
    preValidation: async (req: any) => { req.caller = await whoIs(String(req.headers['x-wx-openid'] ?? '')); if (who !== 'all' && !req.caller.user) throw new Fail(1001); },
    preHandler: async (req: any) => { req.who = await checkWho(req.caller, who, (req.method === 'GET' ? req.query : req.body) ?? {}); },
  }));
  return app;
}
