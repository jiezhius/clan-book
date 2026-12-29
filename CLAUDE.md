# CLAUDE.md

## 项目是什么

「大家族谱」，族谱类**微信小程序**（工具类）：把族谱信息电子化，多人协作建谱、认领、浏览（家族树 / 直系 / 吊线图）、导出打印。目标是 2027 年春节（除夕 2 月 5 日）前上线 MVP。

## 仓库

只有这一个仓库 `jiezhius/clan-book`，demo、正式代码、文档都在这里（26.12.27 定；原来单放 demo 的仓库已并进来，提交历史也带过来了）。

**现在是公开的**，为的是 demo 能在网上看：<https://jiezhius.github.io/clan-book/demo/>。所以密码、密钥、AppID、真实个人信息一律不放。**服务上线前后要改成私有**，到时候提醒我；改了私有，这个网址就打不开了。

本次只做：微信小程序、后端、后台。**官网二期再做；安卓、苹果 App 后期再做**，现在只守一条：核心里不写死小程序。

## 这是 MVP（26.12.27 用户定）

能不能活过 3 个月都不知道，**精力只放在核心业务**：建谱 → 录入 → 邀请 → 认领 → 一起维护。很刁钻、极少见的业务场景不花大量精力，不拿来问、不长篇汇报。**省的是刁钻场景，不是设计质量**：架构、表设计、接口设计照成熟的方法论做完整，业务暂时不用但需求里有的字段（比如身份证）照样建。

## 落地顺序（26.12.27 定）

1. 需求文档和 demo 定稿
2. 技术文档定稿：架构、关键机制、表设计、接口设计、序列图、后台框架　← **现在在这一步**
3. 写代码 💡，每做完一块给一个验收页：① 打通一条线：登录 → 建谱 → 加人 → 邀请 → 认领，前后端都是真的；② 补齐页面：按需求一块块做，每一页跟 demo 并排比，列出差别；③ 内容检测、提醒、后台
4. 本地自测：本机的真后端 + 内置浏览器，全部用例跑一遍
5. 接入云托管，验收：部署上线，先自家用，再提审。分支两个：`test` 平时改，`master` 对应线上；`master` 有提交或合并，云托管就自动部署，**往 `master` 推就是上线**。原来的 `main` 保留，不删、不改名。不自建 CI/CD（26.12.27 定）

前一步没定稿，不进下一步；第 2 步定稿前不写代码。**别急着写代码，写代码是最简单的一件事**（26.12.27 用户原话）：需求、技术方案先聊清楚，用户逐份确认无误，才开始写。第 2 步里面也有先后：需求和技术文档交叉比对通过，才做表设计和接口设计（需求、架构、技术方案 26.12.27 已定稿，表设计 26.12.28 已定稿，`cb-server` 的接口设计第一版和序列图 26.12.28 已确认，26.12.29 全部技术文档已整体核对一遍，改动用户已确认，等他完整 review 一遍才算定稿）。文档 26.12.29 合成需求、技术两份。

**`demo/` 现在一行都不许改**，只拿来对照。跟文档不一致的地方先不用管、也不用汇报，**等技术方案全部定下来，再按文档统一改 demo**（26.12.27 定）；到时候等用户说开始再动手。下面「先读这些」里讲怎么改 demo 的说明，现在只用来看懂它。

## 正式代码的规矩

文档只有两份 ✅（26.12.29 用户定），**别再另开新文档**：[需求文档](docs/requirements.md)（业务架构图在开头），[技术文档](docs/tech-design.md)，动手前先看。技术文档分七章：技术架构、部署架构、关键机制、表设计、接口设计、序列图、后台框架，最后附需求逐条对照。同一条规矩只在一处写全，其他地方引用；引用写章节的名字，不写第几节；接口的编号（3.1 ~ 9.5）是固定的，图和表里都在用，别重排。

图在 `docs/arch/`，由 `draw.py` 生成，改了图和文字一起改；改了流程或接口的调用顺序，序列图一起改。

两份文档各有一个网页，网址分开，互不切换（26.12.29 用户定）。网页打开时现去读 md，不存内容，**改文档只改 md 一处**；外网的要推上去才更新：

- 需求文档：`http://localhost:8766/docs/requirements/`，外网 <https://jiezhius.github.io/clan-book/docs/requirements/>
- 技术文档：`http://localhost:8766/docs/tech-design/`，外网 <https://jiezhius.github.io/clan-book/docs/tech-design/>，`#api` 直接到接口设计

两个网页都按章、按节切换，最后一个键是「全文」（要在整份里查找时用）；md 里加了章、节，键自己会多出来。共用 `docs/arch/reader.js` 和 `reader.css`，改了它们，两个网页里的 `?v=` 要加一。`docs/arch/` 这个旧地址只负责转过去。

1. **`app/core/` 只写一份**：规则、族谱图、所有页面都在里面，不许直接碰浏览器或微信的东西，要用就走 `app/core/platform.ts` 里的 `Platform`。两边各一个薄适配：`app/adapters/browser/`、`app/adapters/wechat/`
2. **日常只在内置浏览器里验收**。只有第一次上线前、改到 `app/adapters/` 或 `app/core/tree/gesture.cjs` 时，提醒我拿手机验
3. **页面只用清单里的写法**：样式只用类名，属性要在 [app/tools/build.mjs](app/tools/build.mjs) 的清单里，超出了打包会停下。要加新写法，先在手机上验过再加进清单
4. **`app/core/tree/gesture.cjs` 在微信里是 `.wxs`**，只能用很老的写法（`var`、`function`），打包会查
5. 输入框里正在打的字，页面不去改它；核心真的改了值才写回去

- 打包（都在 `app/` 里跑）：`npm run build`（`node tools/build.mjs web` 或 `wechat` 只打一边），产物在 `app/dist/`，不进仓库；查类型：`npm run check`
- 验收页：[app/review/index.html](app/review/index.html)，每条场景写在 [app/review/scenes.js](app/review/scenes.js)；本地服务用 `.claude/launch.json` 里的 `clan-book`，打开 `http://localhost:8766/app/review/`
- 手机预览：AppID 放在 `app/wechat.local.json`（不进仓库），打包后工程在 `app/dist/wechat`，用 `wechatide` 出预览码，一次约 3 分钟，放后台等
- 模拟器里画布永远盖在弹框上面，所以微信适配在模拟器里改用图片显示（`page.ts` 的 `flat`），手机上走的是画布，两条路不一样：**模拟器正常不等于手机正常**
- 图片由 [app/tools/bake.mjs](app/tools/bake.mjs) 从 demo 备好放进 `app/assets/`：头像 96 种拼成一张图集，一张图给树上所有人用

## 先读这些

- **需求**：[docs/requirements.md](docs/requirements.md)。所有已定的需求、待定项、时间线和决策记录都在这里，改需求先改它
- **demo**：手机预览的界面和交互在 [demo/app.js](demo/app.js) + [demo/app.css](demo/app.css)，农历表和日期控件在 [demo/date.js](demo/date.js)，选地址（省、市、县、乡镇、村）在 [demo/area.js](demo/area.js)，编辑、删除、邀请认领在 [demo/edit.js](demo/edit.js)，拜年称呼表在 [demo/bainian.js](demo/bainian.js)，姓氏来历在 [demo/xing.js](demo/xing.js)，电子祠堂在 [demo/citang.js](demo/citang.js)，发给家人的图和话（拜年、生日、忌日、节日、报喜、讣告）和微信提醒在 [demo/share.js](demo/share.js)，每个人的账本（出生、结婚、白事收的礼，手工记、拍照认字）在 [demo/acct.js](demo/acct.js)，「导出和打印」（装订成书、大单页、布挂图、下单）在 [demo/book.js](demo/book.js) + [demo/book.css](demo/book.css)，简体转繁体的字表在 [demo/hant.js](demo/hant.js)，logo 在 [demo/logo.js](demo/logo.js)（名字定为「大家族谱」，logo 是一方朱白相间的印（`SEAL`），所有页面都用它；笔画全是自己画的矢量，不用字体。进入页 logo 上的两个孩子（一左一右坐着）不算 logo，画在 app.js 的 `KIDS`，现在先不显示（`KIDS_ON`），画法别删）。背景的山和云是图片：进入页 `demo/splash.jpg`，其他页面有五套背景可选（`demo/bg-*.jpg` 四张，「素纸」没有图），都由 [demo/splash-gen.js](demo/splash-gen.js) 算出来（山形、光线、颜色都在这里改），再用 [demo/splash-tone.py](demo/splash-tone.py) 缩小存成 JPG。卡片上的绿勾、问号、小祠堂，过世的人详情里的私密账本，是备好的图片（`demo/mark-*.png`），由 [demo/marks-gen.js](demo/marks-gen.js) 生成；默认头像由 app.js 的 `picOf` 每种画一次、存成图片再贴。**树上会重复出现的东西都要先备成图片，树里不加遮罩和滤镜**（会拖慢拖动）。引用顺序是 hant → logo → app → date → area → edit → bainian → book → xing → citang → share → acct。两个页面共用：
  - [demo/index.html](demo/index.html)：给别人看的展示页（一段介绍 + 可点的手机预览）
  - [demo/review.html](demo/review.html)：给我验收的页面，左侧是每轮改了什么、点一下跳到对应场景
  - [demo/perf.html](demo/perf.html)：性能检查，打开就自己跑，约 10 秒，结果在 `window.RESULT`。它是全部用例里固定的一项，等验收通过、说要跑用例时一起跑，**往树上加过东西、改过树的样式的，全部通过才能提交**。报不通过就去改写法，不要放宽限度
  - [demo/logic.html](demo/logic.html)：逻辑检查，打开就自己跑，约半分钟，结果在 `window.RESULT`。它像一个乱点的用户，只点页面上真有的键，加人、编辑、删除、恢复随便来，每一步都查一遍规矩（规矩和走法在 [demo/logic.js](demo/logic.js)）；还有一组「填错了，能不能改回来」。跟性能检查一样，是全部用例里固定的一项。**改过添加、编辑、删除、认领、称呼的，全部通过才能提交**；加了新功能，新的规矩和新的填错情形也要写进去
  - demo 的地址：`http://localhost:8766/demo/`（展示页）、`/demo/review.html`（验收页）
- **通用经验**：用户级 `minigame-shipping` skill（真身在私有仓库 `~/space/AI/claude/claude-kit`）。微信开发者工具、上传提审、合规、工程骨架这些换项目也成立的打法都在那里；这个仓库只放族谱自己的事

## 交给我看之前，自己先过一遍这几问

以前是我指一处你改一处，这几问以后每一轮都要自己先答，答不上来的就去改；查出来的问题写进验收页「我自己查出来的」那一块，说清楚怎么决定的。

1. **和已有的规矩撞不撞？** 比如「一个人最多两本族谱」定了，「新建族谱」的键还一直亮着
2. **填错了、点错了，怎么改回来？** 从添加、详情、编辑、删除四个入口各走一遍，改回来以后要和原来一模一样
3. **换个人来用会怎样？** 建谱的人、普通家人、嫁进来的人、刚被邀请还没登录的人、两个人同时在填
4. **缺东西的时候会怎样？** 没填年份、「待补」的、只有一个人、二百多人、名字很长、同名
5. **自己点开，第一眼看得到吗？** 不往下滑就看不到的，不算做好了
6. **同一个东西别处还有没有？** 文案、图标、规矩改了一处，全部一起改
7. **老人看得懂吗？** 不解释也知道点哪里；能少一个字、少一步就少

## 版本号

统一用年月日，比如 `26.12.24`：需求文档、验收页的标题、提交说明都这样写，以后小程序上传的版本号也一样。同一天的改动合在一个版本里。日期按北京时间算（这台电脑的时区不是北京时间，用 `TZ=Asia/Shanghai date` 看）。

## 目录

一个文件夹就是一个能单独发布的东西，**互相不共用代码**（见技术文档「代码目录」）。

```
app/         用户端：小程序，以后的 App 也在这里
  core/      核心，只写一份：rules 规则、tree 族谱图、pages 页面
  adapters/  browser 浏览器、wechat 微信
  assets/    备好的图片
  tools/     打包、备图
  review/    正式代码的验收页
demo/        需求阶段的可点 demo，只拿来对照，不参与正式代码
docs/        需求文档、技术文档两份 md
  requirements/  tech-design/  这两份各自的网页
  arch/      图，和两个网页共用的排版
```

做到那一步再建：`cb-server/` API 服务、`cb-admin/` 后台、`cb-website/` 官网（二期）。`app` 查填得对不对，`cb-server` 查有没有权限、能不能存，不写两套同样的规则。
