/** 枚举都跟表里一样，见技术文档「表设计」 */
export const PersonStatus = { free: 1, claimed: 2, deleted: 3 } as const;
export const BookStatus = { ok: 1, off: 2 } as const;
export const ApplyStatus = { waiting: 1, agreed: 2, refused: 3 } as const;
export const Kind = { man: 1, mate: 2, woman: 3, womanMate: 4, womanKids: 5 } as const;
export const AddType = { parent: 1, mate: 2, sibling: 3, child: 4 } as const;
export const CheckStatus = { waiting: 1, pass: 2, risky: 3, unsure: 4 } as const;
export const Action = { createBook: 1, addPerson: 2, updatePerson: 3, deletePerson: 4, claim: 5, unclaim: 6, admin: 7, updateBook: 8 } as const;

export interface Place {
  province_code: string | null; province_name: string | null; city_code: string | null; city_name: string | null;
  county_code: string | null; county_name: string | null; town_code: string | null; town_name: string | null; village: string | null;
}
export interface UserRow {
  user_id: number; phone: string; openid: string | null; avatar: string | null; book_id_last: number | null; settings: Record<string, unknown> | null;
}
export interface BookRow { book_id: number; name: string | null; surname: string; hall_name: string | null; status: number; gen_words: string | null; gen_words_start: number | null; moves: unknown[] | null; [k: string]: unknown }
export interface PersonRow {
  person_id: number; book_id: number; user_id: number | null; status: number; is_admin: number;
  name: string; gender: number; birth_cal: number | null; birth_date: string | null; phone: string | null;
  kind: number; gen: number; father_id: number | null; mother_id: number | null; birth_rank: number; spouse_id: number | null;
  is_dead: number; death_cal: number | null; death_date: string | null; avatar_small: string | null;
  [k: string]: unknown;
}
/** 谁在调：注册过的才有 user；要是成员才能调的，me 是他在这本里的那一行 */
export interface Caller { openid: string; user: UserRow | null }
export interface Member { openid: string; user: UserRow; me: PersonRow; book_id: number }
