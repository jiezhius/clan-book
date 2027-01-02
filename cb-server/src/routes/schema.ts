// 入参的样子，照技术文档「接口设计」里每个接口的表。多传的、少传的、类型不对的，一律 1004
type S = Record<string, unknown>;
export const obj = (required: string[], properties: S): S => ({ type: 'object', additionalProperties: false, required, properties });
export const orNull = (s: S): S => ({ anyOf: [s, { type: 'null' }] });
export const id: S = { type: 'integer', minimum: 1 };
export const text = (max: number, min = 1): S => ({ type: 'string', minLength: min, maxLength: max });
const oneOf = (...v: (number | string)[]): S => ({ enum: v });
const on = oneOf(0, 1), cal = oneOf(1, 2, 3), phone: S = { type: 'string', pattern: '^1\\d{10}$' }, day: S = { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' }, url: S = { type: 'string', maxLength: 255, pattern: '^https?://[\\x21-\\x7e]+$' };
const gender = oneOf(1, 2), kind = oneOf(1, 2, 3, 4, 5), rank: S = { type: 'integer', minimum: 1, maximum: 15 };

const LEVEL = { province_code: text(6, 6), province_name: text(20), city_code: text(6, 6), city_name: text(30), county_code: text(6, 6), county_name: text(30), town_code: text(9, 9), town_name: text(30), village: text(512) };
// 填到哪级传到哪级；代码和名字成对，上一级空着就不会有下一级
const placeTo = (required: string[]): S => ({ ...obj(required, Object.fromEntries(Object.entries(LEVEL).map(([k, v]) => [k, required.includes(k) ? v : orNull(v)]))),
  dependentRequired: { city_code: ['city_name'], city_name: ['city_code'], county_code: ['county_name', 'city_code'], county_name: ['county_code'], town_code: ['town_name', 'county_code'], town_name: ['town_code'] } });
const PROVINCE = ['province_code', 'province_name'];
export const place = placeTo(PROVINCE), placeToCounty = placeTo([...PROVINCE, 'city_code', 'city_name', 'county_code', 'county_name']);

// 新加的人共有的几项。日期的两个字段要一起传
const PAIR = { birth_cal: ['birth_date'], birth_date: ['birth_cal'], death_cal: ['death_date'], death_date: ['death_cal'], avatar_big: ['avatar_small'], avatar_small: ['avatar_big'] };
const NEW = { name: text(30), gender, kind, birth_rank: rank, birth_cal: orNull(cal), birth_date: orNull(day), is_dead: on, death_cal: orNull(cal), death_date: orNull(day), phone: orNull(phone), avatar_big: orNull(url), avatar_small: orNull(url) };
const NEW_MUST = ['name', 'gender', 'kind', 'birth_rank'];

export const createBook = obj(['surname', 'native_place', 'persons'], { surname: text(10), native_place: placeToCounty,
  persons: { type: 'array', minItems: 1, maxItems: 2, items: { ...obj([...NEW_MUST, 'is_me'], { ...NEW, is_me: on }), dependentRequired: PAIR }, contains: { properties: { is_me: { const: 1 } } }, minContains: 1, maxContains: 1 } });
export const addPerson: S = { ...obj(['book_id', 'add_type', 'person_id_target', 'gen', ...NEW_MUST], { ...NEW, book_id: id, add_type: oneOf(1, 2, 3, 4), person_id_target: id, gen: { type: 'integer', minimum: -500, maximum: 500 }, father_id: orNull(id), mother_id: orNull(id), spouse_id: orNull(id) }), dependentRequired: PAIR };
export const updatePerson: S = { ...obj(['person_id'], { ...NEW, person_id: id, id_card: orNull(text(18)), native_place: orNull(place), live_place: orNull(place), bio: orNull(text(2500)), photos: orNull({ type: 'array', maxItems: 50, items: url }),
  grave: orNull(obj([], { lat: orNull({ type: 'number' }), lng: orNull({ type: 'number' }), place: orNull(text(100)), photo: orNull(url), way: orNull(text(500)), facing: orNull(text(30)), around: orNull(text(200)), built: orNull(text(50)) })) }), dependentRequired: PAIR, minProperties: 2 };
const moves: S = { type: 'array', maxItems: 50, items: obj(['route'], { when: orNull(text(30)), route: text(100), branch: orNull(text(50)) }) };
export const updateBook: S = { ...obj(['book_id'], { book_id: id, surname: text(10), native_place: placeToCounty, hall_name: orNull(text(20)), gen_words: orNull(text(200)), gen_words_start: orNull({ type: 'integer', minimum: -500, maximum: 500 }), moves }), dependentRequired: { gen_words: ['gen_words_start'], gen_words_start: ['gen_words'] }, minProperties: 2 };
export const feedback = obj(['type', 'content'], { type: oneOf(1, 2, 3, 4, 5, 6, 7, 8, 9, 99), content: text(1000), phone: orNull(phone), images: orNull({ type: 'array', maxItems: 3, items: url }) });
export const cities: S = { type: 'string', pattern: '^\\d{6}(,\\d{6})?$' };
export const updateUser = obj([], { avatar: url, book_id_last: id, settings: obj([], { seen: orNull({ type: 'array', items: text(20), maxItems: 20 }), view: orNull(obj([], {
  bg: orNull(oneOf('dawn', 'hill', 'cloud', 'dusk', 'paper')), sub: orNull(oneOf('auto', 'kin', 'years')), order: orNull(oneOf('ltr', 'mid')), font: orNull(oneOf('hant', 'hans')),
  ...Object.fromEntries(['avatar', 'spouse', 'daughter', 'daughter_kids', 'gen_bar', 'claim_mark'].map(k => [k, orNull(on)])) })) }) });
