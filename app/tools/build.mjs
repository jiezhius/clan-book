// 打包：core 只有一份，配上浏览器或微信的适配。node tools/build.mjs [web|wechat]，不带就都打
import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
const want = process.argv[2], css = readFileSync('core/style.css', 'utf8'), ges = readFileSync('core/tree/gesture.cjs', 'utf8'), stop = t => { console.error('打包停下：' + t); process.exit(1); };

// ---------- 查有没有超出清单 ----------
const SAME = new Set(['.swt.red', '.rk.no', '.wait2.red', '.tre.red']); // 两个类名本来就要叠在一起用的
const bare = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\("[^"]*"\)/g, 'url()'), OK = new Set('position z-index left top right bottom width height min-height max-height margin margin-top margin-bottom margin-left margin-right padding padding-top padding-left padding-right padding-bottom display flex flex-direction flex-wrap align-items justify-content box-sizing overflow overflow-y background background-color background-image background-repeat background-position background-size border border-color border-top border-left border-bottom border-radius color opacity font-family font-size font-weight line-height letter-spacing text-align text-shadow white-space box-shadow transform transform-origin transition animation will-change outline user-select -webkit-user-select -webkit-mask-image mask-image'.split(' '));
for (const m of bare.replace(/@keyframes [^{]+\{(?:[^{}]+\{[^{}]*\})+\}/g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  for (const s of m[1].split(',')) if (!/^\s*(\.[a-zA-Z][\w-]*)+(:first-child|:last-child)?(\s+(\.[a-zA-Z][\w-]*)+(:first-child|:last-child)?)*\s*$/.test(s)) stop(`样式里的「${s.trim()}」微信可能不认，只能用类名`);
  for (const d of m[2].split(';')) { const k = d.split(':')[0].trim(); if (k && !OK.has(k)) stop(`样式「${k}」没在手机上验过，验过再加进清单`); }
}
// 撞名：同一个类名在两处各写一遍（图标除外），或者当修饰用的类名（.clr.top 里的 top）别处已经单独定义过，样式会串
{ const base = {}, mods = []; bare.replace(/@keyframes [^{]+\{(?:[^{}]+\{[^{}]*\})+\}/g, '').split('\n').forEach((l, i) => { for (const m of l.matchAll(/([^{}]+)\{[^{}]*\}/g)) for (const s of m[1].split(',').map(t => t.trim())) { if (/^\.[\w-]+$/.test(s)) { if (base[s] !== undefined && i - base[s] > 1 && !/^\.i-/.test(s)) stop(`类名「${s}」在第 ${base[s] + 1}、${i + 1} 行各写了一遍，换个名字`); base[s] ??= i; } for (const q of s.matchAll(/(\.[\w-]+)((?:\.[\w-]+)+)/g)) mods.push([q[0], q[2]]); } });
  for (const [all, m] of mods) for (const s of m.match(/\.[\w-]+/g)) if (base[s] !== undefined && !SAME.has(all)) stop(`「${all}」里的「${s}」在第 ${base[s] + 1} 行单独定义过，换个名字`); }
if (/(^|[^\w.)\]])\.\d/m.test(ges.replace(/\/\/.*$/gm, ''))) stop('gesture.cjs 里小数要写全，比如 0.5');
if (/=>|\b(let|const|new|class|try|typeof)\b|`/.test(ges.replace(/\/\/.*$/gm, ''))) stop('gesture.cjs 里有微信手势文件不认的写法');
const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? walk(`${d}/${f.name}`) : [`${d}/${f.name}`]);
for (const f of walk('core').filter(f => /\.ts$/.test(f))) { const m = readFileSync(f, 'utf8').replace(/\/\/.*$/gm, '').match(/\b(wx|window|document|localStorage|navigator)\./); if (m) stop(`${f} 直接用了 ${m[0]}，要走适配`); }

const shared = { bundle: true, minify: true, target: 'es2018', charset: 'utf8', logLevel: 'warning', legalComments: 'none', loader: { '.txt': 'text' } };
if (want !== 'wechat') {
  mkdirSync('dist/web', { recursive: true });
  await build({ ...shared, entryPoints: ['adapters/browser/index.ts'], outfile: 'dist/web/app.js', format: 'iife', globalName: 'ClanBook' });
  writeFileSync('dist/web/app.css', css + readFileSync('adapters/browser/extra.css', 'utf8')); cpSync('assets', 'dist/web/assets', { recursive: true }); cpSync('adapters/browser/wx-face.png', 'dist/web/assets/wx-face.png');
}
if (want !== 'web') {
  const D = 'dist/wechat', mine = existsSync('wechat.local.json') ? JSON.parse(readFileSync('wechat.local.json', 'utf8')) : {}, id = mine.appid || 'touristappid', cloud = mine.env || '', // 云环境编号跟 AppID 放一起，不进仓库
    w = (f, s) => writeFileSync(`${D}/${f}`, typeof s === 'string' ? s : JSON.stringify(s, null, 2));
  mkdirSync(`${D}/pages/index`, { recursive: true });
  await build({ ...shared, entryPoints: ['adapters/wechat/page.ts'], outfile: `${D}/pages/index/index.js`, format: 'iife', define: { CLOUD: JSON.stringify(cloud) } });
  w('app.js', `App({ t0: Date.now(), onLaunch() { ${cloud ? `wx.cloud.init({ env: ${JSON.stringify(cloud)} });` : ''} } });\n`);
  w('app.json', { pages: ['pages/index/index'], window: { navigationStyle: 'custom', backgroundColor: '#ebe7dc', backgroundTextStyle: 'light' }, style: 'v2', lazyCodeLoading: 'requiredComponents', requiredPrivateInfos: ['chooseLocation'] });
  w('pages/index/index.json', { disableScroll: true, pageOrientation: 'portrait', usingComponents: {} });
  w('sitemap.json', { rules: [{ action: 'disallow', page: '*' }] });
  w('project.config.json', { appid: id, projectname: '大家族谱', compileType: 'miniprogram', libVersion: 'latest', setting: { es6: false, enhance: false, minified: false, postcss: true, urlCheck: true, ignoreUploadUnusedFiles: true }, packOptions: { ignore: [], include: [] } });
  w('pages/index/index.wxss', 'page{height:100%;background:#ebe7dc}\n' + css + '\n' + readFileSync('adapters/wechat/extra.css', 'utf8'));
  w('pages/index/gesture.wxs', ges.replace(/\/\/.*$/gm, ''));
  cpSync('assets', `${D}/assets`, { recursive: true });
  // 微信老版本的模板不能自己套自己，所以按层数各生成一份
  const DEEP = 10, tpl = i => { const kids = i + 1 < DEEP ? `<block wx:for="{{n.x}}" wx:for-item="q" wx:key="y"><template is="n${i + 1}" data="{{n:q}}"/></block>` : '', at = 'class="{{n.c}}" style="{{n.s}}"';
    return `<template name="n${i}"><view wx:if="{{n.k=='v'&&n.b}}" class="{{n.c}} hasb" style="{{n.s}}">{{n.t}}${kids}<button class="cover" style="width:100%" open-type="{{n.b=='phone'?'getPhoneNumber':n.b=='avatar'?'chooseAvatar':n.b=='service'?'contact':'share'}}" data-a="{{n.a}}" bindgetphonenumber="phone" bindchooseavatar="avatar"/></view><view wx:elif="{{n.k=='v'&&n.a}}" ${at} id="{{n.id}}" catchtap="tap" data-a="{{n.a}}">{{n.t}}${kids}</view><view wx:elif="{{n.k=='v'}}" ${at} id="{{n.id}}">{{n.t}}${kids}</view><image wx:elif="{{n.k=='i'}}" ${at} src="{{n.src}}" mode="{{n.fit?'aspectFit':'aspectFill'}}"/>`
      + `<input wx:elif="{{n.k=='n'}}" ${at} value="{{n.v}}" type="{{n.tel?'number':'text'}}" placeholder="{{n.p}}" placeholder-style="color:#8b7f70" maxlength="-1" adjust-position="{{false}}" cursor-spacing="20" data-a="{{n.a}}" bindinput="input" bindfocus="focus" bindblur="blur" bindkeyboardheightchange="kb"/>`
      + `<textarea wx:elif="{{n.k=='m'}}" ${at} value="{{n.v}}" placeholder="{{n.p}}" placeholder-style="color:#8b7f70" maxlength="-1" adjust-position="{{false}}" show-confirm-bar="{{false}}" disable-default-padding data-a="{{n.a}}" bindinput="input" bindfocus="focus" bindblur="blur" bindkeyboardheightchange="kb"/>`
      + `<scroll-view wx:elif="{{n.k=='s'}}" id="{{n.id}}" ${at} scroll-y enhanced show-scrollbar="{{false}}" scroll-into-view="{{n.to}}" scroll-top="{{n.top||0}}" data-k="{{n.keep}}" bindscroll="roll">${kids}</scroll-view>`
      + `<picker-view wx:elif="{{n.k=='w'}}" ${at} value="{{n.at}}" indicator-class="wsel" mask-class="wmask" immediate-change data-a="{{n.a}}" bindchange="wheel"><picker-view-column wx:for="{{n.cols}}" wx:for-item="col" wx:key="index"><view class="wi {{n.cols.length>3&&item.length>5?'long':''}}" wx:for="{{col}}" wx:key="index">{{item}}</view></picker-view-column></picker-view></template>`; };
  w('pages/index/index.wxml', `<page-meta page-orientation="{{turn}}"/><wxs module="g" src="./gesture.wxs"></wxs>\n${Array.from({ length: DEEP }, (_, i) => tpl(i)).join('\n')}
<view class="app"><template wx:if="{{back}}" is="n0" data="{{n:back}}"/>
<view class="stage">${[0, 1, 2].map(i => `<view class="bf" id="b${i}"><canvas type="2d" id="c${i}" style="display:block;width:{{cv[${i}].w}}px;height:{{cv[${i}].h}}px{{flat?';position:absolute;left:-9999px;top:0':''}}" bindrendererror="over"/><image wx:if="{{flat&&pic[${i}]}}" src="{{pic[${i}]}}" style="display:block;width:{{cv[${i}].w}}px;height:{{cv[${i}].h}}px" data-i="${i}" bindload="loaded" binderror="loaded"/></view>`).join('')}
<template wx:if="{{edge}}" is="n0" data="{{n:edge}}"/><view class="bandw" id="band"><template wx:if="{{band}}" is="n0" data="{{n:band}}"/></view>
<view class="touch" msg="{{msg}}" change:msg="{{g.msg}}" catchtouchstart="{{g.start}}" catchtouchmove="{{g.move}}" catchtouchend="{{g.end}}" catchtouchcancel="{{g.end}}"></view></view>
<template wx:if="{{page}}" is="n0" data="{{n:page}}"/><template wx:if="{{over}}" is="n0" data="{{n:over}}"/><canvas type="2d" id="c3" style="position:absolute;left:-9999px;top:0;width:500px;height:400px"/></view>\n`);
  const wcc = '/Applications/wechatwebdevtools.app/Contents/Resources/app.asar.unpacked/node_modules/wcc-exec/wcc'; // 本机装了开发者工具，就用它的编译器查一遍，不用等模拟器报错
  if (existsSync(wcc)) { const r = spawnSync(wcc, ['-d', './pages/index/index.wxml', './pages/index/gesture.wxs'], { cwd: D, encoding: 'utf8' }), m = (r.stdout + r.stderr).match(/^\.\/pages.*$/m); if (m) stop('微信编译不过：' + m[0]); }
  const kb = walk(D).reduce((s, f) => s + statSync(f).size, 0) / 1024; console.log(`微信包 ${Math.round(kb)}KB（主包上限 2048KB）`); if (kb > 2000) stop('微信主包超了');
}
console.log('打包好了');
