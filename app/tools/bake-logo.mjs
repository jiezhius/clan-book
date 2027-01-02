// 备图：logo 印、没进族谱的人转发时用的卡片图。画法都照 demo 的。改了 logo 才要重跑：node tools/bake-logo.mjs
import { Resvg } from '@resvg/resvg-js';
import { readFileSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const SEAL = runInNewContext(readFileSync('../demo/logo.js', 'utf8') + ';SEAL', { document: { querySelectorAll: () => [] } }), W = 240, H = 222;
const png = (f, svg, w) => writeFileSync(f, new Resvg(svg, { fitTo: { mode: 'width', value: w } }).render().asPng());
png('assets/logo.png', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${SEAL}</svg>`, 408);
png('assets/share.png', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80"><rect width="100" height="80" fill="#f1e9da"/><path d="M0 80V68Q20 57 38 65T76 61T100 66V80Z" fill="#d9cdb8" opacity=".6"/><svg x="28" y="16" width="44" height="41" viewBox="0 0 ${W} ${H}">${SEAL}</svg></svg>`, 500);
