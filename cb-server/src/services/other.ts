import { addFeedback } from '../repositories/feedback.ts';
import { countAll } from '../repositories/book.ts';
import { pool } from '../repositories/db.ts';
import type { Caller } from '../types.ts';

/** 9.2 提交反馈：没注册也能提 */
export const feedback = async (c: Caller, p: { type: number; content: string; phone?: string | null; images?: string[] | null }) => { await addFeedback(pool, { user_id: c.user?.user_id ?? null, type: p.type, content: p.content, phone: p.phone ?? null, images: p.images?.length ? p.images : null }); };
/** 9.4 取家庭数、人数：第一项是全国，后面一个市一项 */
export const stat = async (codes?: string) => ({ stats: await Promise.all([null, ...(codes ? codes.split(',') : [])].map(async city_code => ({ city_code, ...await countAll(pool, city_code) }))) });
