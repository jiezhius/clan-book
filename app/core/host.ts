// 各页能用的东西：现在看的哪本、开关弹框、存了以后取最新的。页面之间不直接互相引用，都经过它
import type { Api, Me } from './api';
import type { Card, Kid0, N, Platform } from './platform';
import type { Calls } from './rules/meet';
import type { Book, Person } from './rules/book';
import type { TreeView } from './tree/view';
import type { Day } from './rules/lunar';
import type { ViewSet } from './rules/view';
import type { Place } from './rules/book';
import type { Sheet } from './ui';

export type Acts = Record<string, (a: string) => void>;
export interface PickDay { title: string; day: Day; year: number; bad(d: Day): string; ok(d: Day): void } // year：没填过的，从哪年开始滚
export interface PickRank { now: number; ks: Person[]; nm(p: Person): string; ok(n: number): void } // ks：已经占了位置的兄弟姐妹
export interface PickPlace { title: string; place: Place | null; near: Place[]; must?: boolean; ok(p: Place | null): void } // must：至少到县
export interface PickOne { title: string; sub?: string; opts: [string, string][]; now: string; two?: boolean; ok(k: string): void } // two：排成两列
/** 从别的页点进去的整页，左上角返回。top：不跟着滚的那一段，topH 是它多高；foot：最底下的键 */
export interface Sub { key: string; title: string; draw(): Kid0[]; top?(): Kid0[]; topH?: number; foot?(): Kid0[] }
export type Tab = 'tree' | 'feed' | 'mine';
export interface Host {
  P: Platform; api: Api; T: TreeView;
  me: Me | null; book: Book; // 没进族谱的时候 book 是空的
  acts(a: Acts): void; // 点了哪个键做什么
  takes(a: Acts): void; // 输入框里写了什么、平台的键拿到了什么
  wheels(a: Record<string, (at: number[]) => void>): void;
  draw(): void; // 页面重画
  over(): void; // 弹框重画
  open(s: Sheet): void; close(): void; open2(s: Sheet): void; close2(): void; // open2：叠在上面的滚轮
  toast(t: string, up?: boolean): void; // up：出在标签下面，不遮住树
  /** 存东西：存完之前键是灰的，不会点两下；出错了说一句 */
  run(f: () => Promise<void>, fail?: (e: { code: number; message: string; field: string }) => boolean | void): void;
  V: ViewSet; look(): void; // 显示设置；改了以后，树和背景马上变
  only: boolean; low(): number; turn(land: boolean): void; // only：全屏，只留族谱；low：底下那一栏多高
  readonly busy: boolean; readonly idle: boolean; // idle：正看着族谱，没开着弹框
  /** 取最新的树：pull 马上取；soft 离上次超过 30 秒才取，在后台取 */
  pull(): Promise<Book | null>; soft(): void;
  fetchTree(): Promise<Book | null>; // 只取，不换；手里的没变就是原来那一本
  patch(b: Book): void; // 本地改了一个人，换上去
  added(b: Book, id: number, by: number): boolean; // 加了人：画面跟过去；返回是不是切到了「全族」
  /** 他能改的人：取最新的时候被别人删了，用打开时的那一份 */
  who(id: number, was?: Person): Person;
  enter(book_id: number, stay?: boolean): Promise<void>; // 进一本族谱；stay：切换的，还停在原来那一页、原来的标签
  today(): Date; // 今天，按北京时间。验收页会换成别的日子，看节日
  saved(): void; // 刚存过东西，正在路上的旧数据不要了
  go(page: 'new' | 'join' | 'book'): void; boot(): Promise<void>; tab: Tab;
  card: Record<string, string> | null; // 点的是哪张邀请卡片
  agreed: boolean; // 两份协议打上勾了没有。只问没注册过的人
  // 下面几样由各页自己放进来，给别的页用
  pickDay(q: PickDay): void; pickRank(q: PickRank): void; pickPlace(q: PickPlace): void; pickOne(q: PickOne): void;
  show(id: number): void; // 打开详情卡
  sub(s: Sub): void; // 打开一个整页
  calls(): Calls; nian(): void; // 拜年称呼表，和打开那一页
  setFace(id: number, big: string, small: string): Promise<void>; // 换一个人的头像，当场存
  news(p: Person): N | false; // 详情卡第一行：报喜、讣告
  refeed(): void; // 动态重新取
  share(): Card; // 点弹框里的键转发，给出卡片
  /** 选照片、传上去，给回网址；传的时候键是灰的 */
  pickPhotos(n: number, ok: (urls: string[]) => void | Promise<void>): void; pickFace(ok: (big: string, small: string) => void | Promise<void>): void;
  viewPhoto(src: string, title: string, o: { swap(): void; drop(): void }): void; // 看大图，能换、能去掉
  kinLine(p: Person): N | false; // 详情卡里他家的族谱那一行
  famLine(p: Person): N; // 详情卡里「＋ 添加家人」那一行
}
