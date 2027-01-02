import { run } from './db.ts';
import type { Conn } from './db.ts';
export const addFeedback = (q: Conn, r: { user_id: number | null; type: number; phone: string | null; content: string; images: string[] | null }) =>
  run(q, 'INSERT INTO cb_feedback (user_id, type, phone, content, images) VALUES (?, ?, ?, ?, ?)', [r.user_id, r.type, r.phone, r.content, r.images ? JSON.stringify(r.images) : null]);
