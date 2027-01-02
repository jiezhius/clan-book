import type { FastifyInstance } from 'fastify';
import { badField } from '../error.ts';
import * as apply from '../services/apply.ts';
import * as book from '../services/book.ts';
import * as claim from '../services/claim.ts';
import type { Who } from '../services/guard.ts';
import * as image from '../services/image.ts';
import * as other from '../services/other.ts';
import * as person from '../services/person.ts';
import * as user from '../services/user.ts';
import type { Caller, Member } from '../types.ts';
import * as s from './schema.ts';

/** 一个接口：方法、路径、谁能调、入参的样子、做什么。谁能调由 app.ts 统一查，查完才进来 */
type Route = ['GET' | 'POST', string, Who, object, (c: any, p: any) => Promise<object | void>];
const { obj, id, text } = s, one = obj(['person_id'], { person_id: id });
const pair = (p: Record<string, unknown>) => { for (const k of ['birth', 'death']) if (`${k}_date` in p && (p[`${k}_date`] === null) !== (p[`${k}_cal`] === null)) throw badField(`${k}_date`); };

const ROUTES: Route[] = [
  ['GET', '/api/user/me', 'all', obj([], {}), (c: Caller) => user.me(c)], // 3.1
  ['POST', '/api/user/register', 'all', obj(['code'], { code: text(200) }), (c: Caller, p) => user.register(c, p.code)], // 3.2
  ['POST', '/api/user/update', 'user', s.updateUser, (c: Caller, p) => user.update(c.user!, p)], // 3.3
  ['POST', '/api/book/create', 'user', s.createBook, (c: Caller, p) => { p.persons.forEach(pair); return book.create(c, p); }], // 4.1
  ['GET', '/api/book/tree', 'member', obj(['book_id'], { book_id: id }), (m: Member) => book.tree(m)], // 4.2
  ['POST', '/api/book/update', 'member', s.updateBook, (m: Member, p) => { const { book_id: _, ...x } = p; return book.update(m, x); }], // 4.3
  ['GET', '/api/book/logs', 'member', obj(['book_id'], { book_id: id, before_log_id: id }), (m: Member, p) => book.logs(m, p.before_log_id)], // 4.4
  ['POST', '/api/book/admin', 'admin', obj(['person_id', 'is_admin'], { person_id: id, is_admin: { enum: [0, 1] } }), (m: Member, p) => person.setAdmin(m, p.person_id, p.is_admin)], // 4.6
  ['POST', '/api/person/add', 'member', s.addPerson, (m: Member, p) => { pair(p); return person.add(m, p); }], // 5.1
  ['GET', '/api/person/detail', 'member', one, (_: Member, p) => person.detail(p.person_id)], // 5.2
  ['POST', '/api/person/update', 'member', s.updatePerson, (m: Member, p) => { pair(p); return person.update(m, p); }], // 5.3
  ['POST', '/api/person/delete', 'admin', one, (m: Member, p) => person.remove(m, p.person_id)], // 5.5
  ['POST', '/api/person/claim', 'user', obj(['person_id', 'name'], { person_id: id, name: text(30) }), (c: Caller, p) => claim.claim(c.user!, p.person_id, p.name)], // 6.1
  ['POST', '/api/person/unclaim', 'admin', one, (m: Member, p) => claim.unclaim(m, p.person_id)], // 6.2
  ['GET', '/api/book/check-name', 'user', obj(['book_id', 'name'], { book_id: id, name: text(30) }), (_: Caller, p) => claim.checkName(p.book_id, p.name)], // 6.3
  ['GET', '/api/book/find', 'user', obj(['name', 'person_name_family'], { name: text(30), person_name_family: text(30) }), (_: Caller, p) => apply.find(p.name, p.person_name_family)], // 6.4
  ['POST', '/api/apply/add', 'user', one, (c: Caller, p) => apply.add(c.user!, p.person_id)], // 6.5
  ['GET', '/api/apply/list', 'member', obj(['book_id'], { book_id: id }), (m: Member) => apply.list(m)], // 6.6
  ['POST', '/api/apply/handle', 'member', obj(['apply_id', 'status'], { apply_id: id, status: { enum: [2, 3] } }), (m: Member, p) => apply.handle(m, p.apply_id, p.status)], // 6.7
  ['POST', '/api/feedback/add', 'all', s.feedback, (c: Caller, p) => other.feedback(c, p)], // 9.2
  ['GET', '/api/stat/home', 'all', obj([], { city_codes: s.cities }), (_: Caller, p) => other.stat(p.city_codes)], // 9.4
];

export function addRoutes(app: FastifyInstance, checked: (who: Who) => object) {
  for (const [method, url, who, schema, f] of ROUTES) {
    const get = method === 'GET';
    app.route({ method, url, schema: { [get ? 'querystring' : 'body']: schema }, ...checked(who), handler: async req => ({ code: 0, msg: '', data: (await f((req as any).who, get ? req.query : req.body)) ?? null }) });
  }
  app.post('/api/wx/push', async (req, reply) => { await image.push((req.body ?? {}) as object); return reply.type('text/plain').send('success'); }); // 9.5 微信推来的，正文就要 success 这几个字
}
