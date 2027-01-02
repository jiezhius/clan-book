// 备图：发给家人的图上用的灯笼、白菊、小程序码（上线前换成真的）。画法照 demo 的，改了才要重跑：node tools/bake-card.mjs
import { Resvg } from '@resvg/resvg-js';
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const read = f => readFileSync(`../demo/${f}`, 'utf8'), SEAL = runInNewContext(read('logo.js') + ';SEAL', { document: { querySelectorAll: () => [] } });
const png = (f, svg, w) => { writeFileSync(`assets/${f}`, new Resvg(svg, { fitTo: { mode: 'width', value: w } }).render().asPng()); console.log(f, Math.round(statSync(`assets/${f}`).size / 1024) + 'KB'); };
const xml = s => s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
png('lamp.png', xml(read('app.js').match(/const SEASON = .*?icon: '(.*?)' \};/)[1]), 138);
png('flower.png', xml(runInNewContext(read('citang.js').match(/const flower = (\(\(\) => \{[\s\S]*?\n\}\)\(\));/)[1])), 236);
for (const grey of [0, 1]) { let d = ''; for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, r1 = 25 + (i * 7 % 5) * 2, r2 = Math.min(r1 + 4 + (i * 11 % 4) * 3, 46), at = r => `${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`; if (i % 15 > 1) d += `M${at(r1)}L${at(r2)}`; }
  const seal = `<svg x="31" y="32.4" width="38" height="35.2" viewBox="0 0 240 222">${SEAL}</svg>`, gray = '<filter id="g"><feColorMatrix type="saturate" values="0"/></filter>';
  png(grey ? 'code-grey.png' : 'code.png', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>${gray}</defs><circle cx="50" cy="50" r="50" fill="#fff"/><path d="${d}" stroke="#2b2520" stroke-width="2.6" stroke-linecap="round"/><g${grey ? ' filter="url(#g)"' : ''}>${seal}</g></svg>`, 248); }
