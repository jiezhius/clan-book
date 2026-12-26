// 卡片上的四个小标记，提前画好存成图片：绿勾、问号、小祠堂（开启的、没开启的）。demo 运行时用不到，改了样子才要重跑
//   node marks-gen.js    在苹果电脑上跑，用系统自带的 sips 转成 PNG
// 为什么要做成图片：一张卡片上的标记有好几笔，人一多，每次重画都要一笔一笔画，拖动就会卡；做成图片，手机只画一次，后面都是贴图
// 大小按最大的用法备：族谱最多放大到 2 倍，手机屏最高 3 倍清晰度，所以是卡片上大小的 6 倍
const fs = require('fs'), { execFileSync } = require('child_process'), dir = __dirname + '/', K = 6;
const HALL = (roof, wall, post, door) => `<path d="M5.4 2.2H14.6" stroke="${roof}" stroke-width="1.8" stroke-linecap="round"/><path d="M6 2.4H14C15 4.9 17 6.3 20.2 5.8C20.6 5.7 21 6 20.8 6.5C20.3 8.4 19.2 9.4 17.6 9.4H2.4C.8 9.4-.3 8.4-.8 6.5C-1 6-.6 5.7-.2 5.8C3 6.3 5 4.9 6 2.4Z" fill="${roof}"/><path d="M3 9.4H17V18H3Z" fill="${wall}"/><path d="M2.8 9.4H5.4V18H2.8ZM14.6 9.4H17.2V18H14.6Z" fill="${post}"/><path d="M7.7 18V13C7.7 11.5 8.7 10.9 10 10.9S12.3 11.5 12.3 13V18Z" fill="${door}"/><path d="M1 18.6H19" stroke="${roof}" stroke-width="1.6" stroke-linecap="round"/>`; // 翘起来的屋檐、两根红柱、一扇门，跟祠堂页是同一座
const TICK = (c, d) => `<circle cx="7" cy="7" r="8" fill="#fffdf7"/><circle cx="7" cy="7" r="7" fill="${c}"/>${d}`; // 外面一圈浅边，压在头像上才分得开
const MARK = { // 名字：[画面左上角 x、y、宽、高，在卡片上缩多少，画什么]
  yes: [-1, -1, 16, 16, 1, TICK('#2e8b4a', '<path d="M3.8 7.4 6.1 9.6 10.3 4.9" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>')],
  no: [-1, -1, 16, 16, 1, TICK('#8a7d6c', '<path d="M4.9 5.4C4.9 4.1 5.8 3.2 7 3.2S9.1 4 9.1 5.2C9.1 6.7 7 6.7 7 8.3" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/><circle cx="7" cy="10.6" r=".95" fill="#fff"/>')],
  hall: [-1.5, 0, 23, 19.5, .82, HALL('#4c4740', '#f3d9a4', '#a5432f', '#6d4526')],
  hall0: [-1.5, 0, 23, 19.5, .82, HALL('#958c7f', '#f7f3ea', '#b9b0a3', '#cbc3b7')], // 还没开启的：同一座，褪成灰的
};
for (const [k, [x, y, w, h, z, d]] of Object.entries(MARK)) { const s = `${dir}mark-${k}.svg`;
  fs.writeFileSync(s, `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * z * K)}" height="${Math.round(h * z * K)}" viewBox="${x} ${y} ${w} ${h}">${d}</svg>`);
  execFileSync('sips', ['-s', 'format', 'png', s, '--out', `${dir}mark-${k}.png`]); fs.unlinkSync(s); }
