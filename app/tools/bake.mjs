// 备图：默认头像画成两张大图（卡片上半张、缩小时的圆头像），绿勾、问号、背景照搬 demo 的。改了头像画法才要重跑：node tools/bake.mjs
import { Resvg } from '@resvg/resvg-js';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { drawAv, OLD } from './avatar.mjs';
const N = 6, COL = 12, W = 72, H = 58, Z = 3, D = 44, DZ = 2.5, OUT = 'assets', SRC = '../demo';
const NOW = 2026, KINDS = [['m', 8], ['m', 30], ['m', 70], ['m', 95], ['f', 8], ['f', 26], ['f', 45], ['f', 70], ['f', 95]]; // 男：孩子、大人、老人、老辈；女：孩子、年轻、中年、老人、老辈
const cells = []; for (const dead of [0, 1]) for (const [g, age] of KINDS) { if (dead && age < 18) continue; for (let i = 0; i < N; i++) cells.push({ id: `${g}${age}v${i * 7}`, g, b: NOW - age, dead }); }
const rows = Math.ceil(cells.length / COL), art = cells.map(p => drawAv({ id: p.id, g: p.g, b: p.b }));
const body = (w, h, one) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w * COL}" height="${h * rows}"><defs><filter id="o">${OLD}</filter></defs>${cells.map((p, i) => `<svg x="${i % COL * w}" y="${Math.floor(i / COL) * h}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${one(p, art[i], i)}</svg>`).join('')}</svg>`;
const bg = a => a.match(/fill="([^"]+)"/)[1], bare = a => a.replace(/^<rect[^>]*\/>/, ''), old = p => p.dead ? ' filter="url(#o)"' : '';
const save = (name, svg, z) => { const f = `${OUT}/${name}`; writeFileSync(f, new Resvg(svg, { fitTo: { mode: 'zoom', value: z } }).render().asPng()); console.log(name, Math.round(statSync(f).size / 1024) + 'KB'); };
mkdirSync(OUT, { recursive: true });
save('avatars.png', body(W, H, (p, a, i) => `<clipPath id="c${i}"><path d="M1,${H}V9a8,8 0 0,1 8,-8H${W - 9}a8,8 0 0,1 8,8V${H}Z"/></clipPath><g clip-path="url(#c${i})"><g${old(p)}><rect width="${W}" height="${H}" fill="${bg(a)}"/><g transform="translate(5 -1) scale(1.55)">${bare(a)}</g></g></g>`), Z);
save('avatars-dot.png', body(D, D, (p, a, i) => `<clipPath id="d${i}"><circle cx="22" cy="22" r="22"/></clipPath><g clip-path="url(#d${i})"><g transform="scale(1.1)"${old(p)}>${a}</g></g><circle cx="22" cy="22" r="21.6" fill="none" stroke="rgb(70,50,30)" stroke-opacity=".18"/>`), DZ);
for (const f of ['mark-yes.png', 'mark-no.png', 'bg-dawn.jpg', 'splash.jpg']) copyFileSync(`${SRC}/${f}`, `${OUT}/${f}`);
for (const [a, b] of [['qing', 'hill'], ['yun', 'cloud'], ['xia', 'dusk']]) copyFileSync(`${SRC}/bg-${a}.jpg`, `${OUT}/bg-${b}.jpg`); // 青山、云海、晚霞
// 素纸：照 demo 里的配方，很淡的细颗粒和深浅，不画纤维和斑点
{ const one = y => `<g transform="translate(0 ${y})"><rect width="480" height="480" filter="url(#c)"/><rect width="480" height="480" filter="url(#g)"/></g>`, n = (id, f, m) => `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" ${f} stitchTiles="stitch"/><feColorMatrix values="${m}"/></filter>`;
  writeFileSync('/tmp/bg-paper.png', new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="1040">${n('g', 'baseFrequency=".9" numOctaves="1" seed="11"', '0 0 0 0 .47  0 0 0 0 .37  0 0 0 0 .23  0 0 0 .2 -.07')}${n('c', 'baseFrequency=".008" numOctaves="2" seed="21"', '0 0 0 0 .62  0 0 0 0 .49  0 0 0 0 .30  0 0 0 .34 -.13')}<rect width="480" height="1040" fill="#f5eddd"/>${[0, 480, 960].map(one).join('')}</svg>`).render().asPng());
  spawnSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '62', '/tmp/bg-paper.png', '--out', `${OUT}/bg-paper.jpg`]); }
writeFileSync('core/tree/atlas.ts', `// tools/bake.mjs 生成，别手改。默认头像在大图里的第几格
import { Book, Person, thisYear } from '../rules/book';
export const ATLAS = { w: ${W * Z}, h: ${H * Z}, dot: ${D * DZ}, cols: ${COL}, rows: ${rows} };
const N = ${N}, COL = ${COL}, KIND: Record<string, number> = ${JSON.stringify(Object.fromEntries(['m', 'f'].flatMap(g => KINDS.map(([k], i) => [k, i]).filter(x => x[0] === g).map(([, i], j) => [g + j, i]))))}, DEAD: Record<string, number> = ${JSON.stringify(Object.fromEntries(KINDS.map(([g, age], i) => [i, age]).filter(x => x[1] >= 18).map(([i], j) => [i, KINDS.length + j])))};
export function picOf(b: Book, p: Person): [number, number] {
  const born = b.about(p), age = (b.died(p) || thisYear()) - born, f = p.gender === 2, past = born < 1935;
  const c = age < 15 && !past ? 0 : past ? (f ? 4 : 3) : age >= 60 ? (f ? 3 : 2) : f && age >= 38 ? 2 : 1, k = KIND[(f ? 'f' : 'm') + (f || c < 2 ? c : c === 2 ? 2 : 3)], id = String(p.person_id);
  let h = 7; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const n = (p.is_dead ? DEAD[k] ?? k : k) * N + (h >>> 2) % N; return [n % COL, Math.floor(n / COL)];
}
`);
