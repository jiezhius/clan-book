// 「大家族谱」的 logo，笔画都是自己画的矢量，不用任何字体：没有版权问题，在哪台手机上都一样。
// 新 logo（SEAL）先只在进入页看；其他页面用着上一版的 logo()。定了以后：logo() 换成 SEAL，上一版删掉
const NAME = '大家族谱';

// ---------- 上一版：墨字配红印；小号是一方红印刻「家」 ----------
// 用在：拜年称呼表的图、小程序码中间、分享卡片、关于我们、微信通知、展示页
const LOGO = (() => {
  const RED = '#a5362a', INK = '#332d27', PAPER = '#f8efde', GOLD = '#f0c583';
  const ring = (n, at) => { const a = [], b = []; for (let i = 0; i <= n; i++) { const [x, y, dx, dy, k] = at(i / n), L = Math.hypot(dx, dy) || 1; a.push([x - dy / L * k, y + dx / L * k]); b.unshift([x + dy / L * k, y - dx / L * k]); } return [...a, ...b]; };
  const line = r => { let s = 0; r.forEach(([x, y], i) => { const [p, q] = r[(i + 1) % r.length]; s += x * q - p * y; }); return 'M' + (s < 0 ? r.slice().reverse() : r).map(p => p.map(v => +v.toFixed(1)).join(' ')).join('L') + 'Z'; }; // 方向统一，叠着的笔画不会互相挖空
  const seg = (a, b, c, d, w) => line(ring(8, t => [a + (c - a) * t, b + (d - b) * t, c - a, d - b, w / 2 * (.88 + .12 * Math.abs(2 * t - 1) ** 2.2)])); // 直画：两头略宽、中间略收，像刀刻的
  const bow = ([a, b, c, d, e, f, g, h], w0, w1 = w0, wm = (w0 + w1) / 2, n = 18) => ring(n, t => { const u = 1 - t, z = (p, q, r, s) => u * u * u * p + 3 * u * u * t * q + 3 * u * t * t * r + t * t * t * s, v = (p, q, r, s) => u * u * (q - p) + 2 * u * t * (r - q) + t * t * (s - r); return [z(a, c, e, g), z(b, d, f, h), v(a, c, e, g), v(b, d, f, h), (w0 * u * u + 2 * wm * u * t + w1 * t * t) / 2]; });
  const cur = (...q) => line(bow(...q)); // 弯画：起笔、收笔、中间三个粗细
  const ink = (d, c = INK) => `<path fill="${c}" d="${d}"/>`, dot = (x, y, r, c = RED) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`, put = (d, x, y, sx, sy = sx) => `<g transform="translate(${x} ${y}) scale(${sx} ${sy})">${d}</g>`;
  // 屋檐：从屋脊往两边铺开，檐角翘起来
  const roof = (cx, y, half, h, w, up) => { const L = bow([cx + w * .3, y - w * .22, cx - half * .26, y + h * .72, cx - half * .66, y + h * 1.2, cx - half, y + h - up], w * .98, w, w * 1.02, 34); return line(L) + line(L.map(([x, y0]) => [2 * cx - x, y0])); };
  // 普通字，每个 100 × 100，k 是整体粗细
  const pig = k => cur([50, 36, 42, 48, 28, 56, 8, 60], 10.6 * k, 8.5 * k) + cur([37, 47, 60, 58, 66, 84, 54, 95], 9.5 * k, 10.6 * k) + cur([56, 93, 51, 96, 45, 96, 36, 93], 10.6 * k, 8 * k) + cur([48, 60, 40, 70, 26, 77, 6, 80], 9.5 * k, 8.5 * k) + cur([55, 74, 44, 86, 28, 94, 5, 98], 9.5 * k, 8.5 * k) + cur([90, 46, 82, 54, 74, 59, 62, 63], 10.6 * k, 8.5 * k) + cur([60, 60, 66, 76, 78, 90, 97, 97], 8.5 * k, 11.6 * k);
  const clan = k => seg(23, -1, 23, 20, 10.6 * k) + seg(0, 22, 47, 22, 10.6 * k) + seg(62, 41, 96, 41, 10.6 * k) + seg(50, 64, 100, 64, 10.6 * k) + seg(17, 45, 46, 45, 10.6 * k) + seg(41, 40, 41, 74, 10.6 * k) + cur([19, 22, 21, 55, 17, 80, 3, 98], 10.6 * k, 9.5 * k) + cur([41, 70, 41, 80, 40, 88, 37, 95], 10.6 * k) + cur([39, 93, 34, 96, 29, 96, 21, 93], 10.6 * k, 8 * k) + cur([64, -1, 62, 12, 58, 22, 51, 31], 10.6 * k, 8.5 * k) + cur([68, 30, 66, 39, 61, 46, 54, 53], 10.6 * k, 8.5 * k) + cur([77, 41, 77, 68, 68, 86, 50, 98], 10.6 * k, 9.5 * k) + cur([77, 64, 80, 80, 88, 91, 99, 98], 9 * k, 11.6 * k);
  const pu = k => { const w = 8.8 * k; return seg(38, 18, 100, 18, w) + seg(60, 18, 60, 47, w) + seg(78, 18, 78, 47, w) + seg(36, 47, 101, 47, w) + seg(1, 33, 22, 33, w) + seg(18, 29, 18, 91, w) + cur([6, 0, 11, 4, 16, 9, 20, 16], w * .9, w * 1.1) + cur([15, 91, 22, 88, 27, 83, 32, 76], w * 1.1, w * .8) + [[50, -1, 53, 3, 56, 8, 58, 14], [88, -1, 86, 4, 83, 9, 80, 14], [42, 25, 45, 29, 48, 34, 50, 40], [97, 25, 95, 30, 92, 35, 88, 40]].map(q => cur(q, w * .9, w * 1.1)).join(''); };
  // 四个字各长出一处形状。c 字的颜色，h 图形的颜色
  const big = (c, h) => dot(50, 9, 13, h) + ink(cur([-2, 32, 26, 46, 74, 46, 102, 32], 13, 13, 18) + cur([49, 30, 49, 56, 36, 82, 3, 97], 17, 15) + cur([51, 42, 56, 66, 72, 85, 97, 97], 15, 18), c);
  const home = (c, h) => dot(50, 1, 8, h) + ink(roof(50, 16, 53, 15, 11.5, 6), c) + put(ink(seg(21, 36, 79, 36, 10.4) + pig(1), c), 0, 8, 1, .92);
  const kinsmen = (c, h) => ink(clan(1.08), c) + `<path fill="${h}" d="M57 7H102L93 17L102 27H57Z"/>`;
  const tome = (c, h, bg) => ink(pu(1.12), c) + `<path d="M42 57H96V100H42Z" fill="${h}"/><path d="M51 71.5H87M51 85H87" stroke="${bg}" stroke-width="5.4"/>`;
  const seal = (x, y, z, r, d) => `<rect x="${x}" y="${y}" width="${z}" height="${z}" rx="${r}" fill="${RED}"/>${d}`;
  return { big: put(big(INK, RED), 11, 12, 1.02) + put(home(INK, RED), 127, 12, 1.02) + put(kinsmen(INK, RED), 12, 127, 1.02) + seal(126, 124, 110, 11, put(tome(PAPER, PAPER, RED), 138, 137, .86)), s: seal(2, 2, 236, 24, put(home(PAPER, GOLD), 32, 35, 1.76)) };
})();
const svgLogo = (d, cls, at) => `<svg class="logo ${cls}" ${at} viewBox="0 0 240 240" role="img" aria-label="${NAME}">${d}</svg>`;
const logo = (cls = '', at = '') => svgLogo(LOGO[cls || 'big'], cls, at); // cls 传 's' 是小号；at：放进别的图里时的位置和大小

// ---------- 新 logo：一方朱白相间的印，两字一行。先只在进入页看，定了再换到其他页面 ----------
const SEAL = (() => {
  const RED = '#a5362a', PAPER = '#f8efde';
  // 每个字一个 100 × 100 的格子，写成一笔一笔：[路径, 粗细]，粗细是 0 的直接填色。四个字要像一套，靠三条：
  // 粗细只差一点点（笔画少的略粗、多的略细，横比竖略细），看着一样重；两笔之间留的缝不小于笔画的六成，不糊成一块；撇捺一样的弯、一样的收笔
  const GLYPH = {
    大: [['M4 33H96', 10.8], ['M49.6 1V34C49.6 60 34 82 3 95.5', 11.8], ['M50.4 34C53 60 67 82 97 95.5', 11.8]],
    家: [['M50 0V15', 10.8], ['M8 36V18.2H92V36', 10], ['M23 35.6H77', 9.4], ['M56 37C46 49 30 57.6 6 62.6', 9.6], ['M37 49.6C53 57 60.4 71 58 85.6Q56 95.4 40.5 93.6', 10.2], ['M48 60.6C37.6 70.6 24 77.4 5 81.6', 9.6], ['M55 74.6C43.6 85.6 28 92.6 5 96.4', 9.6], ['M90 45.6C82 53.6 74 58.8 62 63.4', 9.6], ['M61.4 60C67 76 78.6 88 96 95.4', 10.4]],
    族: [['M24 1V19', 10.4], ['M1.6 23H46', 9.4], ['M19.4 24C19.4 56 16 78 3 95.4', 10.2], ['M19 47H41.4C41.4 70 40.6 81 37.8 88Q35 94.6 23 92.4', 10.2], ['M67 1C64 13.4 59.4 22.4 52 30.6', 9.8], ['M62 16.6H98', 9.4], ['M67.4 34C65 43.6 61 50.4 54 56.6', 9.6], ['M64 43.4H95', 9.4], ['M51 65H99', 9.4], ['M76 44V63C73.6 78.6 66 88.4 49.6 96', 10.2], ['M77 66.6C80.4 79.6 87 88.4 98.6 95.4', 10.2]],
    谱: [['M7.6 3.6L20.4 16.4', 10.2], ['M0 35H18.4V80', 9.6], ['M13.6 78H23.2V81.6L32.6 71.8L37 79.4L18.6 95.6L13.6 90Z', 0], ['M52.4 .6L58.6 13', 9.4], ['M85.6 .6L79.4 13', 9.4], ['M39 18.4H99.6', 8.8], ['M60.4 20V46', 9], ['M77.6 20V46', 9], ['M42.8 25.6L49.4 39.6', 9], ['M95.2 25.6L88.6 39.6', 9], ['M36 47.4H102', 8.8], ['M48.2 100V62.4H90V100', 9.6], ['M48 79H90', 8.4], ['M48 95.4H90', 8.8]] };
  const word = (c, x, y, k, color) => `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="${color}">${GLYPH[c].map(([d, w]) => w ? `<path d="${d}" stroke-width="${w}"/>` : `<path d="${d}" fill="${color}" stroke="none"/>`).join('')}</g>`;
  // red：哪几个字用红底。先铺一整方红，再把不用红底的格子挖成白的，留下的边就是印的边框
  const mix = red => { const on = i => red.includes(NAME[i]), cell = i => { const x = i % 2, y = i >> 1, w = x ? -1 : 1, h = y ? -1 : 1, X = x ? 231 : 9, Y = y ? 231 : 9, R9 = 10;
      return `M${120 + (on(i ^ 1) ? 0 : w)} ${Y}H${X + w * R9}Q${X} ${Y} ${X} ${Y + h * R9}V${120 + (on(i ^ 2) ? 0 : h)}H${120 + (on(i ^ 1) ? 0 : w)}Z`; };
    return `<rect width="240" height="240" rx="18" fill="${RED}"/>` + [0, 1, 2, 3].filter(i => !on(i)).map(i => `<path d="${cell(i)}" fill="${PAPER}"/>`).join('') + [...NAME].map((c, i) => word(c, i % 2 ? 130.8 : 20.2, i >> 1 ? 130.8 : 20.2, .89, on(i) ? PAPER : RED)).join(''); };
  return mix('家谱');
})();
const newLogo = () => svgLogo(SEAL, '', '');
const logoIn = () => { document.querySelectorAll('[data-logo]').forEach(e => { e.innerHTML = logo('s' in e.dataset ? 's' : ''); }); document.querySelectorAll('[data-seal]').forEach(e => { e.innerHTML = newLogo(); }); }; // 页面上写着 data-logo 的地方；data-seal 是验收页上的新 logo
