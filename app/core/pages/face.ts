// 一个人的头像：传过的用他的，没传的从备好的大图里取一格
import { N, v } from '../platform';
import type { Book, Person } from '../rules/book';
import { ATLAS, picOf } from '../tree/atlas';

export const face = (b: Book, p: Person, size: number, o: Partial<N> = {}): N => {
  const [i, j] = picOf(b, p), box = `width:${size}px;height:${size}px`;
  return v('av', [p.avatar_small ? { k: 'i', c: 'avi', src: p.avatar_small, s: box } : { k: 'i', c: 'avi', src: 'avatars-dot.png', s: `left:${-i * size}px;top:${-j * size}px;width:${ATLAS.cols * size}px;height:${ATLAS.rows * size}px` }], { s: box, ...o });
};
