// 调后端接口。编号是技术文档「接口设计」里的。出错统一成 ApiError，msg 能直接给用户看
import type { Platform } from '../platform';
import type { ViewSet } from '../rules/view';
import type { Gender, Move, Person, Place, Tree } from '../rules/book';

export const Code = { offline: -1, noUser: 1001, denied: 1002, gone: 1003, badField: 1004, risky: 1006, full: 1007, taken: 1009, phoneUsed: 1010, noName: 1011, refused: 1012 } as const;
export class ApiError extends Error { constructor(public code: number, msg: string, public field = '') { super(msg); } }

export interface MyBook { book_id: number; name: string | null; surname: string; hall_name: string | null; person_count: number; person_kind: number; person_status: number; native_place: Partial<Place> }
export interface Me { user: { phone: string; settings: { seen?: string[]; view?: Partial<ViewSet> }; apply_status: number | null; book_id_last: number | null } | null; books: MyBook[] }
export interface Same { person_id: number; gender: Gender; person_name_parent: string | null; person_name_spouse: string | null }
export interface Found { book_id: number; name: string | null; surname: string; native_place: Partial<Place>; persons: Same[] }
export interface Apply { apply_id: number; person_id: number; avatar: string | null; phone: string }
export interface Grave { lat: number; lng: number; place: string; photo: string; way: string; facing: string; around: string; built: string }
export interface Detail { avatar_big: string | null; bio: string | null; photos: string[]; grave: Partial<Grave> | null }
export interface LogItem { field: string; from?: string | null; to?: string | null; add?: number }
export interface Log { log_id: number; action: number; person_id_operator: number; person_name_operator: string; person_id: number | null; person_name: string | null; detail: { items: LogItem[] } | null; created_at: string }
export type NewPerson = Pick<Person, 'name' | 'gender' | 'kind' | 'birth_rank'> & Partial<Pick<Person, 'birth_cal' | 'birth_date' | 'is_dead' | 'death_cal' | 'death_date' | 'phone' | 'avatar_small'>> & { avatar_big?: string | null };
export type Change = Partial<Pick<Person, 'name' | 'gender' | 'kind' | 'birth_rank' | 'birth_cal' | 'birth_date' | 'is_dead' | 'death_cal' | 'death_date' | 'phone' | 'native_place' | 'live_place' | 'avatar_small'>> & { avatar_big?: string | null; bio?: string | null; photos?: string[] | null; grave?: Partial<Nulls<Grave>> | null };
type Nulls<T> = { [K in keyof T]: T[K] | null };

export interface BookChange { surname?: string; native_place?: Place; hall_name?: string | null; gen_words?: string | null; gen_words_start?: number | null; moves?: Move[] }
export interface Stat { city_code: string | null; family_count: number; person_count: number }

const WAIT = 12000;
export class Api {
  constructor(private P: Platform) {}
  private once<T>(m: 'GET' | 'POST', path: string, data: object): Promise<T> {
    return new Promise((ok, no) => { const off = () => no(new ApiError(Code.offline, '网络不好，请再试一次')), t = this.P.later(off, WAIT), end = <A>(f: (a: A) => void) => (a: A) => { this.P.cancel(t); f(a); };
      this.P.request(m, '/api' + path, data, end((r: any) => !r || typeof r.code !== 'number' ? off() : r.code ? no(new ApiError(r.code, r.msg, r.data && r.data.field || '')) : ok(r.data)), () => end(off)(0)); });
  }
  /** 只查不改的，网络不好时自己再试一次；要存东西的不重发，免得存两遍 */
  private get<T>(path: string, data: object = {}) { return this.once<T>('GET', path, data).catch(e => { if (e.code !== Code.offline) throw e; return this.once<T>('GET', path, data); }); }
  private post<T = null>(path: string, data: object) { return this.once<T>('POST', path, data); }

  me() { return this.get<Me>('/user/me'); } // 3.1
  register(code: string) { return this.post('/user/register', { code }); } // 3.2
  saveMe(d: { avatar?: string; book_id_last?: number; settings?: { seen?: string[]; view?: Record<string, unknown> } }) { return this.post('/user/update', d); } // 3.3
  createBook(d: { surname: string; native_place: Place; persons: (NewPerson & { is_me: number })[] }) { return this.post<{ book_id: number }>('/book/create', d); } // 4.1
  tree(book_id: number) { return this.get<Tree>('/book/tree', { book_id }); } // 4.2
  saveBook(book_id: number, d: BookChange) { return this.post('/book/update', { book_id, ...d }); } // 4.3
  logs(book_id: number, before_log_id?: number) { return this.get<{ logs: Log[]; has_more: boolean }>('/book/logs', { book_id, ...(before_log_id ? { before_log_id } : {}) }); } // 4.4
  admin(person_id: number, on: boolean) { return this.post('/book/admin', { person_id, is_admin: on ? 1 : 0 }); } // 4.6
  addPerson(d: NewPerson & { book_id: number; add_type: number; person_id_target: number; gen: number; father_id?: number | null; mother_id?: number | null; spouse_id?: number | null }) { return this.post<{ person_id: number }>('/person/add', d); } // 5.1
  detail(person_id: number) { return this.get<Detail>('/person/detail', { person_id }); } // 5.2
  savePerson(person_id: number, d: Change) { return this.post('/person/update', { person_id, ...d }); } // 5.3
  deletePerson(person_id: number) { return this.post('/person/delete', { person_id }); } // 5.5
  claim(person_id: number, name: string) { return this.post('/person/claim', { person_id, name }); } // 6.1
  unclaim(person_id: number) { return this.post('/person/unclaim', { person_id }); } // 6.2
  checkName(book_id: number, name: string) { return this.get<{ persons: Same[] }>('/book/check-name', { book_id, name }); } // 6.3
  find(name: string, person_name_family: string) { return this.get<{ books: Found[] }>('/book/find', { name, person_name_family }); } // 6.4
  apply(person_id: number) { return this.post('/apply/add', { person_id }); } // 6.5
  applies(book_id: number) { return this.get<{ applies: Apply[] }>('/apply/list', { book_id }); } // 6.6
  handle(apply_id: number, yes: boolean) { return this.post('/apply/handle', { apply_id, status: yes ? 2 : 3 }); } // 6.7
  feedback(d: { type: number; content: string; phone?: string; images?: string[] }) { return this.post('/feedback/add', d); } // 9.2
  stat(city = '') { return this.get<{ stats: Stat[] }>('/stat/home', city ? { city_codes: city } : {}); } // 9.4
}
