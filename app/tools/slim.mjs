// 把扁平画风的 PNG 压成 256 色，小一半多：出现得多的颜色一个不变，边缘的过渡色挑最像的。备图以后跑：node tools/slim.mjs 文件…（微信主包有 2MB 的上限）
import { readFileSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync, inflateSync } from 'node:zlib';
function read(f) { // 只认 8 位 RGB、RGBA
  const b = readFileSync(f), w = b.readUInt32BE(16), h = b.readUInt32BE(20), n = { 2: 3, 6: 4 }[b[25]], parts = []; if (b[24] !== 8 || !n) return null;
  for (let p = 8; p < b.length;) { const l = b.readUInt32BE(p); if (b.toString('latin1', p + 4, p + 8) === 'IDAT') parts.push(b.subarray(p + 8, p + 8 + l)); p += l + 12; }
  const d = inflateSync(Buffer.concat(parts)), s = w * n, o = Buffer.alloc(s * h), px = new Uint32Array(w * h);
  for (let y = 0; y < h; y++) { const t = d[y * (s + 1)]; for (let x = 0; x < s; x++) { const i = y * s + x, a = x >= n ? o[i - n] : 0, u = y ? o[i - s] : 0, c = x >= n && y ? o[i - s - n] : 0, q = a + u - c, A = Math.abs(q - a), U = Math.abs(q - u), C = Math.abs(q - c); o[i] = d[y * (s + 1) + 1 + x] + [0, a, u, (a + u) >> 1, A <= U && A <= C ? a : U <= C ? u : c][t]; } }
  for (let i = 0; i < w * h; i++) { const k = i * n, a = n === 4 ? o[k + 3] : 255; px[i] = a ? ((o[k] << 24) | (o[k + 1] << 16) | (o[k + 2] << 8) | a) >>> 0 : 0; } return { w, h, px };
}
const rgba = c => [c >>> 24, c >>> 16 & 255, c >>> 8 & 255, c & 255], far = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 + (a[3] - b[3]) ** 2;
function write({ w, h, px }) {
  const n = new Map(); for (const c of px) n.set(c, (n.get(c) || 0) + 1); const all = [...n].sort((a, b) => b[1] - a[1]).map(([c, k]) => ({ c, k, v: rgba(c) })), pal = [], has = new Set(), put = x => { pal.push(x.v); has.add(x.c); };
  for (const x of all) if (pal.length < 160 && x.k > w * h * .0004) put(x); // 大块的颜色，原样留着
  for (const gap of [900, 400, 200, 100, 40, 10, 0]) for (const x of all) { if (pal.length > 255) break; if (!has.has(x.c) && !pal.some(p => far(p, x.v) <= gap)) put(x); } // 过渡色：先要差得远的，再一圈圈放近
  const to = new Map(all.map(x => { let best = 0, d = Infinity; pal.forEach((p, i) => { const q = far(p, x.v); if (q < d) { d = q; best = i; } }); return [x.c, best]; })), raw = Buffer.alloc((w + 1) * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = to.get(px[y * w + x]);
  const part = (t, d) => { const b = Buffer.alloc(d.length + 12); b.writeUInt32BE(d.length, 0); b.write(t, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(crc32(b.subarray(4, d.length + 8)), d.length + 8); return b; }, head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 3;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', head), part('PLTE', Buffer.from(pal.flatMap(p => p.slice(0, 3)))), part('tRNS', Buffer.from(pal.map(p => p[3]))), part('IDAT', deflateSync(raw, { level: 9 })), part('IEND', Buffer.alloc(0))]);
}
for (const f of process.argv.slice(2)) { const im = read(f); if (!im) { console.log(f, '已经是压过的'); continue; } const was = readFileSync(f).length, out = write(im); if (out.length < was) writeFileSync(f, out); console.log(f, Math.round(was / 1024), '->', Math.round(Math.min(was, out.length) / 1024), 'KB'); }
