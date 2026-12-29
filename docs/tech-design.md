# 大家族谱 · 技术文档

> 版本：26.12.29
> 没有标记的都是定了的；💡 是我建议的，你没否就按它做；⚠️ 是还没定，或者要等联调、查官方才能确认的。
> 做什么、为什么这样做，看[需求文档](requirements.md)；这份只写怎么做。同一条规矩只在一处写全，别处只引用。

## 一、技术架构

![技术架构图](arch/tech.svg)

### 选型

| 部分 | 怎么做 |
|---|---|
| 用户端 | 微信小程序。规则、族谱图、所有页面只写一份（core），每个平台一份薄适配（adapter）。不引入跨端框架：uni-app、Flutter、React Native、小程序里套网页都不用 |
| 服务端 | Node + TypeScript + Fastify，直接写 SQL，不用 ORM |
| 后台 | 复用 cool-admin，只自研运营模块，见[后台框架](#七后台框架) |
| 存储 | MySQL 8.0 + 对象存储 |
| 部署 | 微信云托管，两个服务：`cb-server`、`cb-admin` |
| 构建 | esbuild，把 `app/` 的 TypeScript 打成小程序和浏览器两份 JS；只在开发时用 |

一期只做小程序、后端、后台。放到二期的都在[附：二期](#附二期)。

### 代码目录

```
clan-book/
├── app/                    用户端
│   ├── core/               核心，只写一份
│   │   ├── pages/          所有页面和弹框
│   │   ├── tree/           族谱图：算位置、画图、手势
│   │   ├── rules/          称呼、排行、农历、填得对不对
│   │   └── api/            调后端接口：重试、版本冲突处理（待建）
│   ├── adapters/           wechat 微信小程序，browser 浏览器（日常验收用）
│   ├── assets/             备好的图片
│   ├── tools/              打包、备图的脚本
│   ├── review/             验收页
│   └── dist/               打包结果，不进仓库
├── cb-server/              API 服务（待建）
│   ├── src/                按 Route、Service、Repository 三层分
│   ├── db/                 业务表的建表、改表脚本，本机测试数据
│   ├── data/               查地区用的离线数据：全国县界、网络地址到市
│   └── test/               自动检查
├── cb-admin/               后台（待建），代码拷自 cool-admin
├── cb-website/             官网（二期）
├── demo/                   需求阶段的 demo，只拿来对照
└── docs/                   需求文档、技术文档、架构图
```

- 一个文件夹就是一个能单独发布的东西，几个服务**不共用代码**，也不互相调用：权限不同，隔开更稳，改一边碰不到另一边
- `app/dist` 每次打包重新生成，不直接改；微信开发者工具打开、上传的是 `app/dist/wechat`
- 密码、密钥、AppID 不进仓库。仓库现在公开，方便看 demo；服务上线前后改成私有

### 用户端

分两层，adapter 在上，core 在下，依赖方向是 adapter → core：

- **adapter**：直接面对用户和平台，管渲染、手势、授权手机号、定位、选照片、发请求，不含业务规则。每个平台一份，都实现同一个 `Platform` 接口
- **core**：页面、族谱图、规则、调哪个接口都在这里，只认 `Platform` 接口，不知道自己跑在哪个平台。加一个平台只加一份 adapter

**日常只在内置浏览器里验收。** 要拿手机验的只有两种时候：每个平台第一次上线前；改到适配或手势的时候。为了守住这一点，打包时自动检查三条，违反了打不出包：

1. core 里不许直接用浏览器或微信的东西
2. 只用手机上验过的样式和组件，列成一张清单；要用清单以外的，先在手机上验过再加进去
3. 两份适配一一对应：core 用到的每种组件、每项手机功能，两边都得有

**普通页面怎么显示**

- core 根据数据算出这一页的节点树，adapter 照着摆：浏览器摆成网页，微信摆成小程序组件。点了、输入了，adapter 只告诉 core「点了哪个、写了什么」
- 数据变了，core 比出哪几处不一样，只更新那几处：微信走 `setData` 路径补丁，同一时刻的改动合成一次传；浏览器走 DOM
- 组件只有：文字、图片、按钮、单行输入、多行输入、开关、滚动区、滚轮、弹框、画布，外加一种「授权手机号按钮」，浏览器里用假的代替
- 正在打的字由输入框自己管，写完再交给 core，免得光标乱跳

**族谱图怎么画**

- 自己画在画布上，动作只有线、矩形、字、图四种。算位置和画分开：位置只算一次，拖动、缩放不重算；点到了谁由 core 按坐标算
- 头像、绿勾、问号、小祠堂提前备成图，重复的直接贴
- **拖动要跟手**：先画好比屏幕大一圈的图，拖动、缩放时只在显示那一侧挪这张图（微信用 [WXS](https://developers.weixin.qq.com/miniprogram/dev/framework/view/interactive-animation.html)），快到边上或者停手以后再补画。手势代码两个平台共用一份
- 微信的画布[最大 1365×1365](https://developers.weixin.qq.com/miniprogram/dev/component/canvas.html)，更大的切成几块拼；个别手机上弹框盖不住画布，微信适配里留了后路，把画好的转成图片来显示
- 人多时分批算，先出眼前的，再补远处的。250 人的族谱在真机上已经验过，流畅
- 导出大单页，也是用这套画法按大尺寸再画一张，存进相册，后端不参与

**手机功能，各平台怎么接**

| 功能 | 浏览器（验收用） | 微信小程序 | 安卓、苹果 App（二期） |
|---|---|---|---|
| 认人 | 假身份，点一下换个人 | 微信自带身份 + 授权手机号 | 微信登录，或手机号 + 短信验证码 |
| 连后端 | 本机的真后端 | 微信专线，不走公网 | 自己的域名 |
| 选照片、拍照 | 选文件 | 微信接口 | 手机相册、相机 |
| 定位 | 选一个假位置，也能选「不允许」 | 微信模糊定位 | 手机自带 |
| 分享 | 弹出预览 | 小程序卡片 | 发成小程序卡片，在微信里打开 |
| 提醒 | 站内看 | 订阅消息 | 手机推送 |
| 打电话、导航 | 显示会打给谁、去哪 | 微信接口 | 手机自带 |
| 存图、存文件 | 下载 | 存相册、打开后转发 | 存到手机 |
| 横屏 | 按钮模拟 | 页面横屏 | 手机横屏 |

验收页上能换人看（管理员、直系、非直系、嫁进来的人、没注册的人）、换屏幕大小；连的是真后端，权限、两个人同时改也能在浏览器里验到。

### 服务端

- `cb-server` 三层，单向依赖：
  - **Route**：接口定义、参数校验、认出当前用户，得到 `user_id`。往下两层只认 `user_id`，不出现 openid 和 token，所以以后的 App 能共用同一套接口
  - **Service**：全部业务规则、权限判断、事务、并发控制、调微信接口
  - **Repository**：唯一的 SQL 出口
- 提醒 job 代码自成一块，复用 Service，见[提醒](#提醒)
- `cb-admin` 有自己的后端，直接读写同一个数据库，不经过 `cb-server`

**前端后端各查什么**，不写两套同样的规则：

| | 查什么 |
|---|---|
| `app` | **填得对不对**：长幼、年份、格式、同名、手机号重复，当场提示。账本谁能看，也由它控制 |
| `cb-server` | **能不能存**：注册了没有、是不是成员、能不能改这一位、一个人最多两本族谱、有没有版本冲突、有没有违规内容 |

两边都要算的只有直系和我家有谁、农历是哪天，用同一批样例核对，算出来要一样 💡。

**不建表，也不做接口的**

| 什么 | 怎么做 |
|---|---|
| 称呼、第几世、排行、默认头像、字辈（没填字辈表时从名字里取）、生日忌日是哪天 | 前端按关系现算 |
| 示例族谱、小程序码（全都用同一张，打开是启动页）、省市县乡镇名单、100 个姓的来历、应季入口 | 写死在前端。单个包[上限 2MB](https://developers.weixin.qq.com/miniprogram/dev/framework/subpackages.html)，装不下时拆一个分包 |
| 上传图片 | 前端直传对象存储，见[图片和内容检测](#图片和内容检测) |
| 邀请卡片 | 前端拼链接，用微信自带的转发发出去，见[隐私和安全](#隐私和安全) |
| 发给家人的图和话 | 前端生成 |
| 口号轮到第几条 | 存在手机上 |

### 测试

| 检查 | 查什么 | 什么时候跑 |
|---|---|---|
| 规则 | 称呼、排行、农历、年份 | 每次改动 |
| 权限 | 没注册的、不是成员的、管理员、直系、非直系，每个接口都试一遍 | 每次改后端 |
| 同时改 | 两个人同时加人、改同一个人 | 每次改后端 |
| 两边对账 | 直系和我家有谁、农历换算，前后端结果一样 | 改到直系、我家、农历、提醒时 |
| 版面 | 一长一短两种屏幕，查字出框、互相压住、按钮太小 | 每次改页面 |
| 乱点、性能 | 从 demo 搬过来，见需求 5.6、5.3 | 用例统一跑的时候 |

用户手机上的报错，用微信自带的[实时日志](https://developers.weixin.qq.com/miniprogram/dev/framework/realtimelog/)查，不自己做上报；日志里不带家里人的信息。

## 二、部署架构

![部署架构图](arch/deploy.svg)

### 部署单元和外部依赖

| 单元 | 发到哪 | 实例 | 网络 |
|---|---|---|---|
| `cb-server` | 云托管，服务一 | min 1，自动扩缩容。提醒 job 也跑在这里，所以不能缩到 0 | 关闭公网，仅 callContainer |
| `cb-admin` | 云托管，服务二 | min 0 / max 1，没人用时停掉 | 公网，用云托管自带的域名 |
| `app` | 微信小程序，用微信开发者工具上传、提审 | — | — |

两个服务都是 0.25 核 / 0.5 GB 起步，不需要 Redis。

| 依赖 | 谁用 | 约束 |
|---|---|---|
| MySQL 8.0 | 两个服务 | 共用一个数据库，各用一个账号。关闭「自动暂停」，不然没人用一会儿就停，下一个人打开会报错 |
| 对象存储 | 只有小程序直传 | 只存不删，两个服务都不碰它。权限选平台预设的「所有用户可读、仅文件创建者可写」 |
| 微信开放接口 | `cb-server` | 云调用免 token；异步推送只能配一个服务，配给 `cb-server` |

### 环境、发布和备份

- **本机**：开发、自测、日常验收。认人、授权手机号、定位、上传、内容检测、微信消息用本机的假接口代替，正式环境打不开这些假接口。电脑上要先装 MySQL 8.0
- **线上先只有一套**：上线前拿它给手机试，上线时把试用的数据清干净
- **分支**：平时在 `test` 上改，验收通过再合到 `master`。两个服务都绑 `master`，用云托管自带的[流水线](https://developers.weixin.qq.com/miniprogram/dev/wxcloudservice/wxcloudrun/src/guide/service/pipeline.html)，有提交或合并就自动发到线上；目标目录各填各的。`main` 保留不删，跟部署没关系
- **小程序发新版**：用微信自带的[更新机制](https://developers.weixin.qq.com/miniprogram/dev/framework/runtime/update-mechanism.html)提示用户重启，`cb-server` 不做版本兼容
- **回滚**：服务退回上一版；表结构只增不删
- **备份**：用数据库[自带的自动备份](https://cloud.tencent.com/document/product/1003/74897)，每天一次，留 7 天，入口在腾讯云控制台。⚠️ 开通数据库后进去看一眼开没开，试着回档一次
- **密钥**只存在环境变量里，离线另存一份
- **别欠费**：[欠费超过 7 天，整个环境会被删掉、恢复不了](https://developers.weixin.qq.com/miniprogram/dev/wxcloudservice/wxcloudrun/src/guide/env/)

### 费用

按[官方价格](https://developers.weixin.qq.com/miniprogram/dev/wxcloudservice/wxcloudrun/src/Billing/price.html)和最小配置，一个月约 85 元：`cb-server` 常开约 21 元，MySQL 常开约 62 元，后台按每天用 2.5 小时约 2 元。图片存储和流量用多少算多少；授权手机号[前 1000 次免费，之后每次 0.03 元](https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/getPhoneNumber.html)。首个环境有 3 个月的免费额度。

## 三、关键机制

跨前端、后端、表和微信接口的规矩写在这一章。

### 注册

- **「注册」就是授权手机号、在 `cb_user` 建一行。** 只打开看看的人不建行。注册过一次，以后打开就认得他，不再要手机号；换了微信的，授权原来的手机号，换绑到原来那一行
- **每个用户一个 `user_id`，一直不变**，换手机号、换微信都是它
- **认人靠 openid**：小程序走云托管专线，[每个请求头里都由微信带上 openid](https://developers.weixin.qq.com/miniprogram/dev/wxcloudservice/wxcloudrun/src/development/call/mini.html)，改不了，也不用弹框。所以**不做登录态**：没有 `wx.login`、没有 token。只有打赏下单例外，虚拟支付的签名要用一次 `wx.login`（9.3）
- openid 只在这一个小程序里有效；同一个微信在小程序和 App 里相同的叫 unionid。**`cb_user` 一期就有 `unionid` 这个字段，一直是空的**，二期 App 接微信登录时才用，见[安卓、苹果 App](#安卓苹果-app)
- 「没注册」是指这个 openid 在 `cb_user` 里查不到，这时返回 1001，前端请他授权手机号

### 谁能改谁

标准见需求第 7 节，这里写怎么判断。

**能不能改这个人**：按顺序查，符合一条就能改，都不符合只能看。每次现算，不存

1. 操作人是管理员：`is_admin = 1`，已认领、在世。这本里的所有人都能改
2. 这个人是操作人自己，或者他的直系
3. 这个人是操作人加的，还没人认领：`created_by` 是操作人的 `user_id`，`claim_status` 不是 1

**直系怎么找**：一路往上找父母，碰到就是。符合一条就算：

- **配偶**：两个人的 `spouse_id`，有一边指向对方
- **长辈**：从操作人往上找，沿 `father_id`、`mother_id` 一直到顶，碰到这个人
- **晚辈**：从这个人同样往上找，碰到操作人或者他的配偶

嫁进来的人、女婿自己没有父母可找：**媳妇从丈夫开始往上找，女婿不往上找**。所以公婆和儿媳是直系，岳父岳母和女婿不是。兄弟姐妹、叔伯不用专门排除，往上找碰不到他们。跟显示设置无关。

**能改这个人，就能做这些**

- 改他的所有资料，马上生效，不用本人确认。只有手机号例外：认领过的人，手机号是他自己注册的那个，管理员也不能改
- 在他身上加人，标已故、改回在世，关他的祠堂

**规则只写在后端，前端只管显示**

- `cb-server` 里只写一个函数，算出操作人能改这本里的哪些人，下面两处都用它
- 取族谱时，给每个人标上 `can_edit`，前端照着决定出不出「编辑」和 ＋
- 保存时再查一遍，不能改的返回 1002。中间权限可能变了，比如本人刚认领，版本号拦不住这种

**不看上面这套的**

- 只有管理员能做：删人，退回认领，设、取消管理员，改别人记的义捐
- 成员都能做：发邀请，开祠堂、上香、献花，记义捐，改堂号、字辈、迁徙

### 并发和重复提交

靠版本号乐观锁：每本族谱有一个版本号，改一次加一；提交时带上手里的版本号，跟库里的一样才写得进去。以两个人同时加人为例：

| 发生了什么 | 张志远手里 | 库里 | 张建军手里 |
|---|---|---|---|
| 两个人都打开了族谱 | 5 | 5 | 5 |
| 张志远加爸爸，带着 5 提交，对得上，存成功 | 自己加一，6 | 6 | 5 |
| 张建军加叔叔，带着 5 提交，对不上，不写 | 6 | 6 | 取一次最新的树，6 |
| 张建军这边重新查过，叔叔还能加，自动带着 6 再提交 | 6 | 7 | 自己加一，7 |

| 改什么 | 用哪个版本号 |
|---|---|
| 加人、删人、改堂号字辈迁徙 | 族谱的 `book_ver` |
| 改一个人的资料 | 这个人的 `person_ver`。会连带动到别人、谱名或者族谱籍贯的，后端先锁住这本族谱，`book_ver` 也加一；被连带的人自己的 `person_ver` 不动 |
| 建谱 | 用户的 `user_ver` |
| 记账 | 这本账的 `ledger_ver` |

- **存成功了，前端直接改本地的数据**，版本号自己加一，不再取一次。别人改的怎么看到，见[取最新的树](#取最新的树)
- **按钮点下去就置灰**，接口返回了再恢复；再加上版本号，同一次提交发了两遍也不会加出两个人
- 认领、退回、设管理员、开关祠堂、上香、开关提醒不带版本号：已经是这个结果的，直接算成功

#### 版本对不上，前端怎么办

接口返回 1005，`which` 写着是哪一个。先取一次最新的：`user` 取 3.1，`book` 取 4.2，`person` 取 4.2 和 5.2，`ledger` 取 8.1。取到以后：

| 在做什么 | 怎么办 |
|---|---|
| 建谱、记账 | 要加的已经在了，就算成功；不在，自动再提交一次 |
| 加人 | 要加的已经在了，就算成功。不在，重新查一遍还能不能加：能加的自动再提交；位置刚被别人占了，提示「刚刚张志远加了爸爸「张建军」」，不再提交 |
| 改东西 | 我要改的那一项别人没动过，自动再提交；别人刚改过，提示「刚刚某某改过」，看过新的再决定 |
| 删人、删一笔 | 已经没了，就算成功；还在，自动再提交一次 |

### 取最新的树

别人加的人、改的资料，靠重新取 4.2 看到。不做长连接，也没有定时器，停着不点就不取。

- **马上取**：打开、切换族谱、切回小程序、刚认领、版本号对不上
- **后台取**：在族谱页点了东西（点人、点 ＋、切标签），离上次取超过 30 秒的，取一次。不显示加载，不挡操作

取回来以后：

- 跟本地一样的，不重画；有变化的原地更新，画面不跳，新加的人亮一下
- 取的过程中自己存过东西的，这次取回来的不用，免得把刚存的盖掉 💡
- 正在填的表单不动，**提交时带的是打开表单时的版本号**，不是后台刚取到的。这样别人中途改过，照样会对不上，走[版本对不上](#版本对不上前端怎么办)那一套，不会悄悄盖掉别人的 💡

### 隐私和安全

| 事 | 怎么做 |
|---|---|
| 手机号 | 明文存，方便查找。接口返回完整号码，前端打码显示，点「打电话」直接用 |
| 身份证 | 表和接口都带这个字段，明文存；页面先隐藏 |
| 账本 | 只有本人和他的直系能看，管理员也不例外，直系怎么找见[谁能改谁](#谁能改谁)。接口正常返回，由前端控制 |
| 邀请卡片 | 链接里带谱名、谁发的，和一段服务端签名：哪本、几号过期。7 天有效，改不了、编不出来，不存库 |
| 点开卡片 | 先填自己的名字，后端核对；对上了授权手机号，直接认领。对不上的只看得到谱名和谁发的，看不到树 |
| 查家里录过他没有 | 只拿微信授权的手机号去比，由后端自己取，不收前端传的。不然知道别人手机号的，就能冒充他进去 |

### 图片和内容检测

**图片怎么传、怎么存**

- 前端缩到 2 MB 以内（微信文字识别的上限），直传对象存储，文件名用随机串；头像另存一份小的
- 库里和接口里都是完整网址，拿到直接显示。保存时查一条：不是我们自己存储域名的不收 💡
- 图片文件只存不删：用户换掉、去掉照片，只改他资料里的网址

**内容检测**：微信要求[必须做](https://developers.weixin.qq.com/miniprogram/product/)，由 `cb-server` 用云调用发起。

| | 文字 [msgSecCheck](https://developers.weixin.qq.com/miniprogram/dev/server/API/sec-center/sec-check/api_msgseccheck.html) | 图片 [mediaCheckAsync](https://developers.weixin.qq.com/miniprogram/dev/server/API/sec-center/sec-check/api_mediacheckasync.html) |
|---|---|---|
| 方式 | 保存前调，当场返回。一次最多 2500 字，所以所有能打字的地方都不超过 2500 字 | 保存后送检，30 分钟内推送结果到 9.5 |
| `pass` 没问题 | 保存 | 不用处理 |
| `review` 拿不准 | 保存 | 照常显示，进后台人工看；超过 30 分钟没结果的也进后台 |
| `risky` 违规 | 不保存，提示他修改 | 这一张换成提示图 |

- **图片先显示，违规再换掉**：取数据时不查审核结果。违规的，把资料里那个网址改成提示图的，位置不变，头像大小两张一起换；树上的小头像写不下字，只画一个图标 💡。原图的网址留在 [cb_image_check](#cb_image_check-图片审核) 里，后台查得到
- 要检的是头像、个人照片、墓地照片。反馈和举报的截图、文字只有后台看，不检
- 小程序上架前，文字检测一天只有 100 次，平时用假的；两个接口都只认两小时内打开过小程序的人

### 提醒

业务上的规矩见需求 5.11。整个系统只有这一处定时：一个 job，每天早上在 `cb-server` 里跑一次。表里只存开关（[cb_remind](#cb_remind-提醒开关)），哪天该发、发给谁，都用当天的资料现算，所以家里人改了生日、加了人、过世了，都不用动这张表。

1. 先定「快到了」是哪天：生日、忌日、节日看 3 天后，清明看 7 天后，算出那天的公历、农历
2. 一批取 200 行开着的、今天还没跑过的，`FOR UPDATE SKIP LOCKED` 领到手，先把 `last_scan_date` 改成今天再处理。几个实例同时跑、跑到一半重启，都不会发两遍
3. 每一行：取他所在的族谱，按「我家」或「全族」留人；从里面找正好是那天的，记农历的比农历。生日只看在世的，忌日只看过世的
4. 有的，发一条「王秀兰 3 天后过生日」。写名字，不写称呼，称呼只有前端会算 💡；同一天有几位的写在一条里 💡；两本族谱里同名、同一天的只写一次

- **我家有谁**：往上是父母、祖辈一条线，一直到顶；从父母往下，所有子孙和他们的配偶都算，姐妹、女儿的孩子也算。嫁进来的人、女婿，都从爱人开始找。「我家」图上也是这批人，见需求 5.3；提醒不受显示设置影响
- 他每同意一次，微信只[允许我们发一条](https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/subscribe-message.html)，还剩几条由微信记。用完了返回 [43101](https://developers.weixin.qq.com/miniprogram/dev/server/API/mp-message-management/subscribe-message/api_sendmessage.html)，就只在动态里提醒
- 发过什么不留记录，没发成的不重发。同一个人的几条按顺序发，微信不允许并发
- 按一行 10 毫秒估，1 万行不到 2 分钟；一次跑超过 1 小时，再把 job 拆成单独的服务 💡

### 地区识别

**定位只决定看哪个市，数量按籍贯查**：启动页用定位得出他在潍坊市，再查籍贯是潍坊市的族谱有多少个家庭、多少人。定位结果的另一个用处，是建谱时帮他先填好籍贯。经纬度、网络地址、换算出来的省市县都不存。

- **经纬度换省市县，由我们自己算**：前端调微信的[模糊定位](https://developers.weixin.qq.com/miniprogram/dev/api/location/wx.getFuzzyLocation.html)拿到经纬度，传给接口 9.6，后端用自带的全国县界数据算落在哪个县。微信没有直接返回省市县的接口（12-29 查过）
- **什么时候要位置**：建谱、打开填籍贯的表单时问一次，不同意也照样能建。启动页不弹框 💡：允许过的用这次的定位，没问过、不允许的按网络地址判断
- **网络地址**：从请求头 [`X-Original-Forwarded-For`](https://developers.weixin.qq.com/miniprogram/dev/wxcloudservice/wxcloudrun/src/development/weixin/index.html) 取，用自带的离线数据查，一般只到市
- 县界数据用天地图公开的[省、市、县行政区划](https://cloudcenter.tianditu.gov.cn/administrativeDivision)，写代码时先核对使用条款 💡。前端的名单、县界、网络地址这几份数据，先换成同一套行政区划代码再用
- ⚠️ 模糊定位要在小程序后台申请开通，和墓地选地点的接口一起申请；没批下来之前，先按网络地址判断

## 四、表设计

![表关系图](arch/er.svg)

### 表总览

12 张业务表，核心是前 3 张。后台框架自带的 `base_*`、`dict_*` 不在内。建表脚本写代码时放进 `cb-server/db/`。

| 域 | 表 | 一行是什么 |
|---|---|---|
| 核心 | `cb_user` | 一个授权过手机号的用户 |
| | `cb_book` | 一本族谱 |
| | `cb_book_person` | 一本族谱里的一个人；同时是用户和族谱的关系 |
| 内容 | `cb_book_log` | 一次改动，动态和修改记录都从这里出 |
| | `cb_offering` | 祠堂里的一次动作：上香、献花、开启祠堂 |
| | `cb_ledger` | 一本账：出生、结婚、白事，或全家的义捐 |
| | `cb_ledger_entry` | 账本里的一笔 |
| 提醒 | `cb_remind` | 一个人的一种提醒：开没开、提醒谁 |
| 运营 | `cb_city_stat` | 一个县的族谱数量、家庭数、加入人数 |
| | `cb_feedback` | 一条意见反馈或举报 |
| | `cb_tip_order` | 一笔打赏 |
| | `cb_image_check` | 一张在等检测结果、等人工看的图，或者一张违规的图 |

一对一的做成主表的字段；一对多、只跟着主人一起看的，做成主表的 JSON 字段；要求和、计数、按条件查的，单独建表；能现算的不存。

### 表的统一约定

| 项 | 约定 |
|---|---|
| 引擎、字符集 | InnoDB，`utf8mb4`；`openid`、`unionid`、图片网址这类区分大小写的字段用 `ascii_bin` |
| 命名 | 小写下划线，表名单数；唯一索引 `uk_`，普通索引 `idx_` |
| 主键 | 每张表都是自增的 `id`，只在这张表自己里面用，别的表不引用，接口也不传 |
| 业务编号 | 别的表引用的、接口里传的，另用一个字段：`user_id`、`book_id`、`person_id`、`log_id`、`ledger_id`、`entry_id`，雪花算法生成，建唯一索引。其他 6 张表没有别人引用，只有 `id` |
| 指向谁 | 字段名和对方的业务编号相同；一张表里有几种含义时前面加角色，如 `operator_person_id`、`giver_person_id`。`father_id`、`mother_id`、`spouse_id` 都指 `person_id`。**族谱里面「谁做的」一律存 `person_id`**，他退出了也显示得出名字 |
| 审计字段 | 每张表都有 `created_at`、`updated_at`；多人能改的 `cb_book`、`cb_book_person` 另有 `created_by`、`updated_by`，存 `user_id`。时间都是北京时间 |
| 外键 | 不建物理外键，由 Service 在事务里保证；关联字段都有索引 |
| 枚举 | TINYINT UNSIGNED，从 1 开始，取值写在字段说明里 |
| 空值 | 「没填、不知道」是 NULL，不用空串。例外两处：日期里不知道的年、月、日写 0；要进唯一索引的 `person_id`，没有对应的人时写 0 |
| 删除 | `cb_book` 用 `status`，`cb_book_person` 用 `deleted_at`，都是软删除；`cb_user` 注销写 `cancelled_at`。其他表直接删 |
| 版本号 | `cb_user`、`cb_book`、`cb_book_person`、`cb_ledger` 带 `ver`：更新时按业务编号和 `ver = ?` 一起匹配，并加一，影响 0 行就是冲突，整个事务回滚 |
| 金额 | 存分，INT UNSIGNED |
| 手机号 | 只存 11 位数字，不带区号 |

**业务编号**：53 位的雪花 = 毫秒时间 41 位（从 2026-01-01 起，够用 69 年）+ 实例号 5 位 + 同一毫秒里的序号 7 位。不用标准的 64 位，是因为 JS 的数字只精确到 53 位 💡。只由 `cb-server` 生成，每个实例启动时随机取一个实例号，万一撞上了由唯一索引挡住，换一个再插。

**地址**：籍贯（`native_`）、现住址（`live_`）各 9 个字段，省、市、县、乡镇各存代码和名字，村只有名字，由用户自己填

- 代码用来统计，名字用来显示。用国家公布的行政区划代码：省、市、县 6 位，如 `370724` 临朐县；乡镇 9 位，前 6 位是县
- 填到哪级存到哪级，下面的几级是 NULL；改了一级，几级一起重写
- 不设县的市（如东莞）、省直管的县级市（如仙桃），市、县两级写一样的，页面上只显示一次；直辖市的市代码一律是 `110100` 这样的，重庆的县也算 `500100`

**日期**：出生（`birth_`）、去世（`death_`）、结婚（`marry_`）各 2 个字段，要么都有，要么都是 NULL

- `*_cal` 是历法：1 公历，2 农历，3 农历闰月。填的是哪种就存哪种，不换算
- `*_date` 是 CHAR(10)，如 `1953-05-12`；不知道的写 0：只知道年份 `1928-00-00`，只知道几月几日 `0000-05-12`。不用 DATE 类型，农历有二月三十

### cb_user 用户

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | 否 | 自增 | 主键 | |
| `user_id` | BIGINT UNSIGNED | 否 | | 用户编号，不会变 | 注册 → 别的表、接口 |
| `phone` | VARCHAR(20) | 是 | NULL | 手机号；注销后为空 | 注册、换号 → 换了微信时找回账号、查家里录过他没有 |
| `openid` | VARCHAR(64) | 是 | NULL | 小程序的 openid；注销后为空 | 注册 → 每个请求认人、发通知 |
| `unionid` | VARCHAR(64) | 是 | NULL | 同一个微信在小程序和 App 里相同的编号；一期一直是空的 | 二期才写 → App 微信登录时认人 |
| `native_province_code`、`native_province_name` | CHAR(6)、VARCHAR(20) | 是 | NULL | 他的籍贯在哪个省 | 建谱、认领、改籍贯 → 看板 |
| `native_city_code`、`native_city_name` | CHAR(6)、VARCHAR(30) | 是 | NULL | 他的籍贯在哪个市 | 同上 → 看板的城市 TOP10 |
| `last_book_id` | BIGINT UNSIGNED | 是 | NULL | 上次看的那本 | 建谱、认领、切换族谱；离开这本时清空 → 打开小程序直接进这本 |
| `settings` | JSON | 是 | NULL | 个人设置，只存改过的项 | 「我的」、显示设置 → 前端 |
| `cancelled_at` | DATETIME(3) | 是 | NULL | 注销时间；有值就是已注销 | 注销 → 注册人数不算他 |
| `ver` | INT UNSIGNED | 否 | 0 | 版本号；连点两次不会建出两本族谱 | |
| `created_at` | DATETIME(3) | 否 | 当前时间 | 注册时间 | → 看板的近一周注册 |
| `updated_at` | DATETIME(3) | 否 | 当前时间 | 更新时间，自动更新 | |

- 索引：`uk_user (user_id)`、`uk_phone (phone)`、`uk_openid (openid)`、`uk_unionid (unionid)`、`idx_created (created_at)`
- `settings` 结构：`{"view":{"bg":"cloud","hall":5},"seen":["zoom","ledger"]}`，每一项和取值见接口 3.1
- **省、市跟着他自己的籍贯走**：注册时还不知道，先空着；建谱、认领时，写成树上他那一位的籍贯，本家的人没自己填就用族谱的；以后改了籍贯，跟着改。嫁进来的、女婿没填的一直空着，看板的城市排名不算他
- 离开一本族谱时（退出、被退回、被删、整本被下架），`last_book_id` 是这本的，当场清空。空的就进他在的第一本；一本都没有，进新建页

### cb_book 族谱

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | 否 | 自增 | 主键 | |
| `book_id` | BIGINT UNSIGNED | 否 | | 族谱编号 | 建谱 → 别的表、接口 |
| `name` | VARCHAR(30) | 是 | NULL | 自己起的谱名；空的时候前端按姓显示「张氏族谱」 | 一期没有改的入口 → 所有显示谱名的地方 |
| `surname` | VARCHAR(10) | 否 | | 姓；跟建谱时第一个人的姓 | 建谱；姓填错了跟着改，见下 → 谱名、姓氏的来历 |
| `hall_name` | VARCHAR(20) | 是 | NULL | 堂号 | 字辈和记录 → 首页、吊线图、祠堂的匾 |
| `native_province_code`、`native_province_name` | CHAR(6)、VARCHAR(20) | 否 |  | **族谱的籍贯**，就是第一个人的籍贯，他自己选的老家：省。本家的人自己没填就用它 | 建谱；第一个人改籍贯 → 详情卡、各地计数 |
| `native_city_code`、`native_city_name` | CHAR(6)、VARCHAR(30) | 否 |  | 市 | 同上 |
| `native_county_code`、`native_county_name` | CHAR(6)、VARCHAR(30) | 否 | | 县；至少到这一级 | 同上；加人、删人时按它找 `cb_city_stat` 的那一行 |
| `native_town_code`、`native_town_name` | CHAR(9)、VARCHAR(30) | 是 | NULL | 乡镇、街道 | 同上 |
| `native_village` | VARCHAR(50) | 是 | NULL | 村、社区 | 同上 |
| `gen_words` | VARCHAR(200) | 是 | NULL | 字辈表，一代一个字，照老谱顺着写，如 `德永建志宏家传`；中间不知道的用 `□` | 字辈和记录 → 左栏、录入时带出 |
| `gen_words_start` | SMALLINT | 是 | NULL | 第一个字对应哪一代，取值和 `cb_book_person.gen` 同一套 | 同上 |
| `moves` | JSON | 是 | NULL | 迁徙记录，按先后排 | 字辈和记录 → 姓氏的来历 |
| `old_pages` | JSON | 是 | NULL | 老谱照片，一页一项，按拍的先后排。**二期用**，先建上 | 二期：老谱拍照 → 老谱页、对着录入 |
| `status` | TINYINT UNSIGNED | 否 | 1 | 族谱的状态：1 正常，2 已下架 | 后台下架违规的整本 → 所有查询都过滤 |
| `ver` | INT UNSIGNED | 否 | 0 | 版本号，管整棵树的结构 | |
| `created_by` | BIGINT UNSIGNED | 否 | | 创建人，永远不变 | 建谱 → 审计；平时的权限看管理员，不看它 |
| `updated_by` | BIGINT UNSIGNED | 否 | | 谁最后改的 | 审计 |
| `created_at` | DATETIME(3) | 否 | 当前时间 | 创建时间 | → 看板的近一周新增 |
| `updated_at` | DATETIME(3) | 否 | 当前时间 | 更新时间，自动更新 | |

- 索引：`uk_book (book_id)`、`idx_created (created_at)`
- `moves` 结构：`[{"when":"清朝末年","route":"从山东潍县搬到青岛","branch":"二房"}]`
- `old_pages` 结构：`[{"url":"网址","text":"识别并改好的字"}]`；没有 `text` 就是还没识别
- **第一个人是谁不另存**：这本里最早加的本家人就是他，`person_id` 最小。建自己家的是我，建爱人家的是爱人
- **谱名、族谱的籍贯没有单独改的地方，填错了这样改回来** 💡：
  - 改了本家某个人的名字、删了本家的人以后，本家里已经没人姓 `surname` 了，就换成最上面那位有名字的本家人的姓
  - 籍贯改第一个人的：直接写进这张表，他自己那一行空着；不能清空，至少到县

### cb_book_person 族谱里的人

族人、女儿的子女、「待补」都在这张表。

**归属和认领**

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | 否 | 自增 | 主键 | |
| `person_id` | BIGINT UNSIGNED | 否 | | 人物编号 | 建谱、加人 → 别的表、接口 |
| `book_id` | BIGINT UNSIGNED | 否 | | 属于哪本 | |
| `user_id` | BIGINT UNSIGNED | 是 | NULL | 哪个用户认领的 | 建谱、认领 → 权限、我在哪几本 |
| `claim_status` | TINYINT UNSIGNED | 否 | 0 | 认领状态：0 未认领，1 已认领，3 已退出，4 已注销；认错了被退回的，改回 0 | 同上，加退出、注销、退回认领 → 绿勾和问号、打开时认人 |
| `is_admin` | TINYINT UNSIGNED | 否 | 0 | 是不是管理员：1 是，0 不是；一本可以有几位，建谱的人一开始就是 | 建谱、设管理员、标管理员已故 → 能改所有人、删人、退回认领、改别人记的义捐 |

**基本资料**

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `name` | VARCHAR(30) | 是 | NULL | 姓名；**NULL 就是「待补」** | 添加、编辑 |
| `gender` | TINYINT UNSIGNED | 否 | | 1 男，2 女；必传，「待补」的也要有，见下面「关系怎么存」 | 添加、编辑 → 称呼、默认头像 |
| `birth_cal` | TINYINT UNSIGNED | 是 | NULL | 出生日期的历法 | 添加、编辑 → 详情卡、生日提醒、是否成年 |
| `birth_date` | CHAR(10) | 是 | NULL | 出生日期 | 同上 |
| `phone` | VARCHAR(20) | 是 | NULL | 手机号；认领后等于他注册的号，别人不能改，管理员也不能 | 添加、编辑、认领、换号 → 打电话、查家里录过他没有 |
| `id_card` | VARCHAR(18) | 是 | NULL | 身份证号；页面先隐藏 | 一期没有入口 |
| `bio` | VARCHAR(2500) | 是 | NULL | 生平简介，最多 2500 字 | 编辑 → 详情卡 |
| `avatar_big` | VARCHAR(255) | 是 | NULL | 大头像；空的用默认小人头像 | 添加、详情卡 → 详情卡 |
| `avatar_small` | VARCHAR(255) | 是 | NULL | 小头像，和大头像一起生成、一起换 | 同上 → 树上 |
| `photos` | JSON | 是 | NULL | 个人照片，`["网址", …]`；违规的那一项换成提示图的网址，位置不变 | 详情卡 → 详情卡 |

**籍贯和现住址**

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `native_province_code`、`native_province_name` | CHAR(6)、VARCHAR(20) | 是 | NULL | 籍贯：省 | 编辑 → 详情卡、按籍贯统计 |
| `native_city_code`、`native_city_name` | CHAR(6)、VARCHAR(30) | 是 | NULL | 市 | 同上 |
| `native_county_code`、`native_county_name` | CHAR(6)、VARCHAR(30) | 是 | NULL | 县（区、县级市） | 同上 |
| `native_town_code`、`native_town_name` | CHAR(9)、VARCHAR(30) | 是 | NULL | 乡镇、街道 | 同上 |
| `native_village` | VARCHAR(50) | 是 | NULL | 村、社区 | 同上 |
| `live_province_code`、`live_province_name` | CHAR(6)、VARCHAR(20) | 是 | NULL | 现住址：省 | 编辑 → 详情卡、按住址统计 |
| `live_city_code`、`live_city_name` | CHAR(6)、VARCHAR(30) | 是 | NULL | 市 | 同上 |
| `live_county_code`、`live_county_name` | CHAR(6)、VARCHAR(30) | 是 | NULL | 县（区、县级市） | 同上 |
| `live_town_code`、`live_town_name` | CHAR(9)、VARCHAR(30) | 是 | NULL | 乡镇、街道 | 同上 |
| `live_village` | VARCHAR(50) | 是 | NULL | 村、社区 | 同上 |

- 本家的人籍贯空着，用 `cb_book` 的，配偶不跟；第一个人的一直空着，存在 `cb_book` 里。按籍贯统计时也这样取

**家庭关系**

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `kind` | TINYINT UNSIGNED | 否 | 1 | 1 本家，2 本家的配偶，3 女儿的子女和后代（含他们的配偶） | 加人时按加在谁身上判断 → 画不画、算不算族谱人数、能不能认领 |
| `gen` | SMALLINT | 否 | 0 | 跟第一个录入的人差几代：长一辈 −1，晚一辈 +1，配偶相同 | 加人 → 第几世、字辈、排在哪一行 |
| `father_id` | BIGINT UNSIGNED | 是 | NULL | 父亲，指本表的 `person_id` | 加人 → 画树、称呼 |
| `mother_id` | BIGINT UNSIGNED | 是 | NULL | 母亲，指本表的 `person_id` | 同上 |
| `birth_rank` | TINYINT UNSIGNED | 否 | | 真的老几，1 ~ 15，男女一起排，中间可以空着；必传，配偶和「待补」的由前端默认传 1，见下面「关系怎么存」 | 「长幼顺序」下拉框 → 左右顺序、排行、称呼 |
| `spouse_id` | BIGINT UNSIGNED | 是 | NULL | 配偶；**只存在挂过来的那一位身上**（媳妇、女婿、外孙媳妇这些），指向被挂的那位 | 加配偶 → 画树、合葬、结婚账本 |
| `marry_cal` | TINYINT UNSIGNED | 是 | NULL | 结婚日期的历法，和 `spouse_id` 同一行 | 结婚账本 → 结婚账本 |
| `marry_date` | CHAR(10) | 是 | NULL | 结婚日期 | 同上 |

**过世以后**

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `is_dead` | TINYINT UNSIGNED | 否 | 0 | 1 已故；去世日期可以不知道，所以单独一个字段 | 添加、编辑 → 祠堂、墓地、白事账本 |
| `death_cal` | TINYINT UNSIGNED | 是 | NULL | 去世日期的历法 | 添加、编辑 → 详情卡、忌日提醒 |
| `death_date` | CHAR(10) | 是 | NULL | 去世日期 | 同上 |
| `is_hall_open` | TINYINT UNSIGNED | 否 | 0 | 祠堂开没开启：1 开着，小祠堂是彩色的；0 没开，是灰的。只有 `kind` 为 1、2 的过世的人才有 | 开、关祠堂，改回在世时关上 → 树上的小祠堂、祠堂里的名字 |
| `grave` | JSON | 是 | NULL | 墓地 | 详情卡 → 详情卡、墓地列表 |

**管理**

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `ver` | INT UNSIGNED | 否 | 0 | 版本号，管他自己的资料 | |
| `deleted_at` | DATETIME(3) | 是 | NULL | 删除时间；有值就是已删 | 删人 → 所有查询都过滤 |
| `created_by` | BIGINT UNSIGNED | 否 | | 谁加的，`cb_user.user_id` | 加人 → 审计；还没人认领的，加他的人能改 |
| `updated_by` | BIGINT UNSIGNED | 否 | | 谁最后改的；删掉的，就是谁删的 | 审计 |
| `created_at` | DATETIME(3) | 否 | 当前时间 | 创建时间 | → 看板的近一周新增 |
| `updated_at` | DATETIME(3) | 否 | 当前时间 | 更新时间，自动更新 | |

- 索引：`uk_person (person_id)`、`uk_book_user (book_id, user_id)`、`uk_spouse (spouse_id)`、`idx_user (user_id, claim_status)`、`idx_book (book_id, deleted_at)`、`idx_phone (phone)`、`idx_created (created_at)`
- 约束（`CHECK`）：`birth_rank` 在 1 ~ 15；`gender` 只能是 1、2；`claim_status` 只能是 0、1、3、4；三组日期的两个字段同时有或同时没有
- `grave` 结构：`{"lat":36.5,"lng":118.5,"place":"张家庄村北","photo":"网址","way":"怎么走","facing":"坐北朝南","around":"周围山水","built":"1998 年清明","joint":true}`；经纬度是 gcj02，每一项都可以没有。`joint` 是夫妻合葬，配偶也用这一份

**关系怎么存**

- **`kind` 跟着加在谁身上走**：本家男的，配偶是 2、孩子是 1；本家女的，配偶是 2、孩子是 3；3 的配偶和孩子都是 3。点在配偶身上加孩子的，跟点他爱人一样：媳妇的孩子是 1，女婿的孩子是 3。加兄弟姐妹，跟他自己同一种。加父亲、母亲：孩子是 3 的，加的是已有那位的配偶；其他的，父亲是 1、母亲是 2，母亲的 `spouse_id` 指向父亲
- **每个亲兄弟姐妹都挂在同一位父亲或母亲下面**。上面父母都没有的，自动留一位「待补」的父亲。「待补」的只有这一种，性别是男；误加的人删掉以后，他也跟着删
- **长幼只存 `birth_rank`**，不为空：左右顺序按它排，「长子、次子」由它现算，前面有空着的就写「老几」
  - 配偶、「待补」的先存 1，页面不当排行显示。「待补」的补名字时必选；给他加第一个兄弟姐妹时，表单里连他自己是老几一起选，不然分不出加的是大伯还是叔叔 💡
  - 删了一位、改了出生年份，别人的老几都不变 💡
- **`spouse_id` 只存在挂过来的那一位身上**（媳妇、女婿），所以能单独删媳妇、女婿；删被挂的那位，配偶一起删
- **嫁进来的人、女婿只录本人**，不能加父母、兄弟姐妹，前端不给入口
- **第几世** = 他的 `gen` − 本家和本家配偶里最小的 `gen` + 1，「待补」的也占一世。往上加一代、删掉最上面一位，其他人都不用改

**用户和族谱的关系怎么存**

- 他在哪几本：`user_id = ? AND claim_status = 1`，最多两本，加入前锁住 `cb_user` 那一行再数。自己家、爱人家两本之间，靠同一个 `user_id` 对上
- 一本里只能认一位，由 `uk_book_user` 保证；一位只能被一个人认，更新时带条件 `claim_status <> 1`
- **只有 1 算认领着**：权限、本数、人数、绿勾都只看它。3、4 跟没认领的一样，家人能改他的资料、能再邀请他
- **退出、注销都不删这一行**：删了，他就从树上没了，孩子也接不上父母。退出的留着 `user_id` 和资料，回来时改回 1，改认另一位的，先把原来那行的 `user_id`、`phone` 置空；注销的 `user_id` 置空、资料清掉
- **管理员要三样都满足**：`is_admin = 1`、`claim_status = 1`、在世。退出、被退回、被删、注销，当场改成 0；只有标已故的留着 1，标错了改回在世，他还是管理员
- **查家里录过他没有**：`phone` 是他授权的手机号，`claim_status <> 1`，`kind` 为 1、2，在世，没删，族谱 `status = 1`。`phone` 跟 `cb_user.phone` 重复是有意的，这里只查这一列
- **族谱人数**：`kind` 为 1、2，有姓名，没删；**已认领人数**：其中在世、`claim_status = 1` 的。都由前端从树上数，只有切换族谱弹框里的由后端现查

### cb_book_log 修改记录和动态

同一件事的两种显示，写一遍。只追加，不提供回退。

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | 否 | 自增 | 主键 | |
| `log_id` | BIGINT UNSIGNED | 否 | | 记录编号，也是时间先后 | → 动态、修改记录往下翻时，从哪一条接着取 |
| `book_id` | BIGINT UNSIGNED | 否 | | 哪本 | |
| `operator_person_id` | BIGINT UNSIGNED | 否 | | 谁做的 | → 动态、修改记录 |
| `action` | TINYINT UNSIGNED | 否 | | 1 建谱，2 加人，3 补上名字，4 改资料，5 删人，6 认领，7 退回认领，8 退出，9 设、取消管理员，10 开启祠堂，11 改堂号、字辈、迁徙，二期加老谱照片 | → 决定出现在动态还是修改记录 |
| `person_id` | BIGINT UNSIGNED | 是 | NULL | 对谁；跟具体的人无关时为空 | 同上 |
| `detail` | JSON | 是 | NULL | 改了哪几项 | 同上 |
| `created_at` | DATETIME(3) | 否 | 当前时间 | 什么时候 | 同上 |
| `updated_at` | DATETIME(3) | 否 | 当前时间 | 清掉某人旧内容时会变 | |

- 索引：`uk_log (log_id)`、`idx_book (book_id, log_id)`
- `detail` 结构：`{"items":[{"field":"native_place","from":"山东省/潍坊市","to":"山东省/青岛市"},{"field":"photos","add":3}]}`，一次保存改了几项就有几项。籍贯、现住址各算一项，各级名字用 `/` 连起来
- **不写进去的**：在世的人的出生日期、所有人的手机号和身份证，只写 `field`；现住址只写到市；生平只写开头 14 个字；账本、墓地、结婚日期、礼簿照片整个不记

### cb_offering 祠堂：上香、献花、开启

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | 否 | 自增 | 主键 | |
| `person_id` | BIGINT UNSIGNED | 否 | | 哪位先人 | 祠堂 → 香火 |
| `operator_person_id` | BIGINT UNSIGNED | 否 | | 谁上的香、谁献的花、谁开启的 | 祠堂 → 香火 |
| `kind` | TINYINT UNSIGNED | 否 | | 1 上香，2 献花，3 开启祠堂 | 祠堂 → 香火、香炉有没有烟、旁边有没有白菊、「谁开启的」 |
| `offer_date` | DATE | 否 | | 哪天，北京时间，后端写 | 祠堂 → 香火的最近日期、今天来过没有 |
| `created_at` | DATETIME(3) | 否 | 当前时间 | 创建时间，精确到几点 | |
| `updated_at` | DATETIME(3) | 否 | 当前时间 | 更新时间，自动更新 | |

- 索引：`uk_offering (person_id, operator_person_id, kind, offer_date)`，保证一天每样一次
- 祠堂现在开没开着，看 `cb_book_person.is_hall_open`；这里 `kind = 3` 只记谁开的、哪天开的。关祠堂不动这张表

### cb_ledger 账本

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | 否 | 自增 | 主键 | |
| `ledger_id` | BIGINT UNSIGNED | 否 | | 账本编号 | 记第一笔 → `cb_ledger_entry` |
| `book_id` | BIGINT UNSIGNED | 否 | | 哪本族谱 | |
| `person_id` | BIGINT UNSIGNED | 否 | 0 | 谁的账；结婚那本挂在被 `spouse_id` 指向的那位；义捐是全家的，写 0 | |
| `kind` | TINYINT UNSIGNED | 否 | | 1 出生，2 结婚，3 白事，4 义捐 | → 前 3 种只有本人和他的直系能看，义捐全家能看 |
| `images` | JSON | 是 | NULL | 礼簿照片，多张。**二期用**，先建上 | 二期：拍照记账 → 账本 |
| `ver` | INT UNSIGNED | 否 | 0 | 版本号；记一笔、改一笔、删一笔、动照片都加一 | |
| `created_at` | DATETIME(3) | 否 | 当前时间 | 创建时间 | |
| `updated_at` | DATETIME(3) | 否 | 当前时间 | 更新时间，自动更新 | |

- 索引：`uk_ledger (ledger_id)`、`uk_owner (book_id, person_id, kind)`
- `images` 结构：`[{"url":"网址","checked":false,"rows":[{"name":"王秀峰","fen":50000,"note":"舅爷爷","unsure":true,"col":3}]}]`。`rows` 是认出来、还没核对的；核对完写进 `cb_ledger_entry`，`rows` 清掉、`checked` 改成 true。删掉照片，记上的账不动

### cb_ledger_entry 账本里的一笔

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | 否 | 自增 | 主键 | |
| `entry_id` | BIGINT UNSIGNED | 否 | | 这一笔的编号 | 记一笔 → 改、删这一笔 |
| `ledger_id` | BIGINT UNSIGNED | 否 | | 哪本账 | |
| `giver_name` | VARCHAR(30) | 否 | | 谁送的、谁捐的 | 记一笔 → 列表、按名字找 |
| `giver_person_id` | BIGINT UNSIGNED | 是 | NULL | 他就是树上的哪一位；对得上才有，用来显示头像 | 记义捐 → 义捐列表 |
| `amount_fen` | INT UNSIGNED | 是 | NULL | 多少钱；送东西没送钱的为空 | 同上 → 列表、合计 |
| `note` | VARCHAR(100) | 是 | NULL | 备注；义捐写用来做什么，如「修太爷爷的墓」 | 同上 |
| `operator_person_id` | BIGINT UNSIGNED | 否 | | 谁记的 | → 义捐只有记的人和管理员能改 |
| `created_at` | DATETIME(3) | 否 | 当前时间 | 哪天记的 | → 列表 |
| `updated_at` | DATETIME(3) | 否 | 当前时间 | 更新时间，自动更新 | |

- 索引：`uk_entry (entry_id)`、`idx_ledger (ledger_id, id)`

### cb_remind 提醒开关

一个人一种提醒一行，最多三行。怎么用见[提醒](#提醒)。

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | 否 | 自增 | 主键 | |
| `user_id` | BIGINT UNSIGNED | 否 | | 发给谁 | 「我的」、动态里开、关提醒 → job、「我的」 |
| `kind` | TINYINT UNSIGNED | 否 | | 哪一种：1 生日，2 忌日，3 节日 | 同上 |
| `scope` | TINYINT UNSIGNED | 否 | | 提醒谁。生日、忌日：1 我家，2 全族；节日：3 祭祖，4 全部 | 同上 |
| `status` | TINYINT UNSIGNED | 否 | 1 | 1 开，2 关 | 同上 |
| `last_scan_date` | DATE | 是 | NULL | job 最近一次轮到这一行是哪天；不是发送记录，只用来保证一天只跑一遍 | job |
| `created_at` | DATETIME(3) | 否 | 当前时间 | 创建时间 | |
| `updated_at` | DATETIME(3) | 否 | 当前时间 | 更新时间，自动更新 | |

- 索引：`uk_remind (user_id, kind)`、`idx_scan (status, last_scan_date, id)`
- 约束（`CHECK`）：`kind` 是 1、2 的，`scope` 只能是 1、2；`kind` 是 3 的，`scope` 只能是 3、4

### cb_city_stat 各地计数

一个县一行，按族谱的籍贯算；市、省、全国的数由各行相加。增减都和业务改动在同一个事务里。

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | 否 | 自增 | 主键 | |
| `province_code` | CHAR(6) | 否 | | 省的代码 | 跟 `county_code` 一起写 → 判断不出市的，启动页按省相加 |
| `province_name` | VARCHAR(20) | 否 | | 省的名字 | 同上 → 按省统计 |
| `city_code` | CHAR(6) | 否 | | 市的代码 | 同上 → 启动页按市相加 |
| `city_name` | VARCHAR(30) | 否 | | 市的名字 | 同上 → 按市统计 |
| `county_code` | CHAR(6) | 否 | | 县的代码，唯一；族谱的籍贯至少到县，所以一定有 | 建谱、第一个人改籍贯时，还没有这一行就建，省、市、县的代码和名字照籍贯写 |
| `county_name` | VARCHAR(30) | 否 | | 县的名字 | 同上 → 按县统计 |
| `book_count` | INT UNSIGNED | 否 | 0 | 族谱的数量 | 建谱、第一个人换了县 → 看板 |
| `family_count` | INT UNSIGNED | 否 | 0 | 家庭数，怎么算见下 | 建谱、加配偶、删人、第一个人换了县 → 启动页、关于我们、打赏、看板 |
| `person_count` | INT UNSIGNED | 否 | 0 | 加入人数 | 建谱、加人、补名字、删人、第一个人换了县 → 同上 |
| `created_at` | DATETIME(3) | 否 | 当前时间 | 创建时间 | |
| `updated_at` | DATETIME(3) | 否 | 当前时间 | 更新时间，自动更新 | |

- 索引：`uk_county (county_code)`
- **加入人数**：族谱里三种 `kind` 都算，过世的也算，要有姓名、没删；「待补」的补上名字时加一。示例族谱不算
- **家庭数**：一对夫妻算一个，就是这本里 `spouse_id` 有值、没删的行数；一对都没有的也算一个。所以建谱时加 1，录进第一对不加，从第二对起一对加 1。改之前、改之后各数一次，差多少加减多少

### cb_feedback 意见反馈、举报

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | 否 | 自增 | 主键 | |
| `kind` | TINYINT UNSIGNED | 否 | | 1 意见反馈；举报：2 冒用别人的信息，3 不实或辱骂，4 违法违规，5 泄露隐私，6 其他 | 用户 → 后台分类 |
| `user_id` | BIGINT UNSIGNED | 是 | NULL | 谁提的；没注册的为空 | → 后台 |
| `openid` | VARCHAR(64) | 是 | NULL | 没注册的人才存，看得出是不是同一个人提的 | 同上 |
| `phone` | VARCHAR(20) | 是 | NULL | 联系方式，他自己填的手机号，可以不填；注销后清空 | 用户 → 后台，客服打电话回复 |
| `content` | VARCHAR(1000) | 是 | NULL | 写的内容；意见反馈必填 | 用户 → 后台 |
| `images` | JSON | 是 | NULL | 截图，最多 3 张，`["网址", …]` | 同上 |
| `book_id` | BIGINT UNSIGNED | 是 | NULL | 举报哪本 | 同上 |
| `person_id` | BIGINT UNSIGNED | 是 | NULL | 举报哪个人 | 同上 |
| `target_url` | VARCHAR(255) | 是 | NULL | 举报的是照片时，哪一张 | 同上 |
| `status` | TINYINT UNSIGNED | 否 | 1 | 1 待处理，2 已处理，3 没问题 | 后台 |
| `handle_note` | VARCHAR(1000) | 是 | NULL | 怎么处理的、电话里怎么答复的；只有后台看 | 客服 → 后台 |
| `handled_by` | BIGINT UNSIGNED | 是 | NULL | 哪个后台管理员，`base_sys_user.id` | 后台 |
| `handled_at` | DATETIME(3) | 是 | NULL | 处理时间 | 后台 |
| `created_at` | DATETIME(3) | 否 | 当前时间 | 创建时间 | |
| `updated_at` | DATETIME(3) | 否 | 当前时间 | 更新时间，自动更新 | |

- 索引：`idx_user (user_id)`、`idx_status (status, id)`
- 约束（`CHECK`）：`user_id`、`openid` 至少有一个
- 举报的是什么，看三个字段：有 `target_url` 是那张照片，只有 `person_id` 是那个人，只有 `book_id` 是整本

### cb_tip_order 打赏

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | 否 | 自增 | 主键 | |
| `order_no` | VARCHAR(32) | 否 | | 我们的单号 | 下单 → 微信回调时找回这一单 |
| `user_id` | BIGINT UNSIGNED | 否 | | 谁 | 下单 → 对账 |
| `amount_fen` | INT UNSIGNED | 否 | | 金额 | 同上 |
| `status` | TINYINT UNSIGNED | 否 | 1 | 1 待支付，2 已支付 | 微信回调 |
| `wx_order_no` | VARCHAR(64) | 是 | NULL | 微信的单号 | 微信回调 → 对账 |
| `paid_at` | DATETIME(3) | 是 | NULL | 支付时间 | 同上 |
| `created_at` | DATETIME(3) | 否 | 当前时间 | 创建时间 | |
| `updated_at` | DATETIME(3) | 否 | 当前时间 | 更新时间，自动更新 | |

- 索引：`uk_order (order_no)`、`uk_wx_order (wx_order_no)`
- 注销后这张表不动，按法律要求留着

### cb_image_check 图片审核

放三种图：在等检测结果的、等人工看的、违规的。检测通过了就删掉这一行，看族谱时也不查它。

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | 否 | 自增 | 主键 | |
| `book_id` | BIGINT UNSIGNED | 否 | | 哪本 | 传图 → 后台写明是哪家的 |
| `target_table` | VARCHAR(30) | 否 | | 哪张表：一期只有 `cb_book_person`；二期加 `cb_book`（老谱）、`cb_ledger`（礼簿） | 传图 → 违规时换掉哪里的图 |
| `target_id` | BIGINT UNSIGNED | 否 | | 哪一行，写那张表的业务编号，如 `person_id` | 同上 |
| `url` | VARCHAR(255) | 否 | | 原图的网址；头像只登记大的，小的跟着它 | 同上；违规以后，后台凭它看原图 |
| `trace_id` | VARCHAR(64) | 是 | NULL | 微信检测的编号；没提交成功的为空 | 提交检测 → 微信推结果时找回这一行 |
| `status` | TINYINT UNSIGNED | 否 | 1 | 1 等微信结果，2 等人工审核，3 违规 | 微信推送、后台 → 后台列表 |
| `created_by` | BIGINT UNSIGNED | 否 | | 谁传的，`cb_user.user_id` | 传图 → 后台写明谁传的 |
| `created_at` | DATETIME(3) | 否 | 当前时间 | 创建时间 | → 判断等了多久 |
| `updated_at` | DATETIME(3) | 否 | 当前时间 | 更新时间，自动更新 | |

- 索引：`uk_image (target_table, target_id, url)`、`uk_trace (trace_id)`、`idx_status (status, id)`
- 每个人用的每张图各登记一次：建爱人家的谱时沿用原来的头像，也照样登记、送检 💡；提示图不用登记
- 图在出结果之前就被换掉、去掉的，这一行跟着删

## 五、接口设计

只写小程序用的 `cb-server`；后台的接口还没设计。

### 接口总览

一期 **27 个接口**：26 个给小程序调，1 个收微信推送。二期还有 3 个，见[附：二期](#二期的接口)。编号固定不重排，5.4 空着。

不用注册就能调的，「谁能调」写着「所有人」或「拿到卡片的人」。

| # | 接口 | 方法和路径 | 谁能调 | 需求 |
|---|---|---|---|---|
| | **账号，3 个** | | | |
| 3.1 | 取我的账号和族谱 | `GET /api/user/me` | 所有人 | 第 9 节、5.1 |
| 3.2 | 注册 | `POST /api/user/register` | 所有人 | 5.1 |
| 3.3 | 改个人设置 | `POST /api/user/update` | 注册用户 | 5.1、5.3 |
| | **族谱，5 个** | | | |
| 4.1 | 建谱 | `POST /api/book/create` | 注册用户 | 5.2 |
| 4.2 | 取一本族谱 | `GET /api/book/tree` | 成员 | 5.3 |
| 4.3 | 改族谱信息 | `POST /api/book/update` | 成员 | 5.10 |
| 4.4 | 取动态、修改记录 | `GET /api/book/logs` | 成员 | 5.12、5.6 |
| 4.6 | 设、取消管理员 | `POST /api/book/admin` | 管理员 | 第 7 节 |
| | **人物，4 个** | | | |
| 5.1 | 加人 | `POST /api/person/add` | 能改那一位的人 | 5.2、5.19 |
| 5.2 | 取人物详情 | `GET /api/person/detail` | 成员 | 5.3 |
| 5.3 | 改人物资料 | `POST /api/person/update` | 能改他的人 | 5.6、5.9、5.14 |
| 5.5 | 删人 | `POST /api/person/delete` | 管理员 | 5.6 |
| | **邀请和认领，3 个** | | | |
| 6.1 | 认领 | `POST /api/person/claim` | 注册用户 | 5.5、5.1 |
| 6.2 | 退回认错的人 | `POST /api/person/unclaim` | 管理员 | 5.5 |
| 6.3 | 核对名字 | `GET /api/book/check-name` | 拿到卡片的人 | 5.5 |
| | **祠堂，3 个** | | | |
| 7.1 | 取祠堂明细 | `GET /api/hall/detail` | 成员 | 5.25 |
| 7.2 | 开、关祠堂 | `POST /api/hall/open` | 开：成员；关：能改他的人 | 5.25 |
| 7.3 | 上香、献花 | `POST /api/hall/offer` | 成员 | 5.25 |
| | **账本和义捐，3 个** | | | |
| 8.1 | 取账本 | `GET /api/ledger/detail` | 成员 | 5.28、5.25 |
| 8.2 | 记账、改账 | `POST /api/ledger/entry/save` | 成员 | 5.28、5.25 |
| 8.3 | 删一笔 | `POST /api/ledger/entry/delete` | 成员 | 5.28、5.25 |
| | **其他，6 个** | | | |
| 9.1 | 开、关提醒 | `POST /api/remind/save` | 注册用户 | 5.11 |
| 9.2 | 提交反馈、举报 | `POST /api/feedback/add` | 所有人 | 5.17、5.30 |
| 9.3 | 打赏下单 | `POST /api/tip/create` | 注册用户 | 5.16 |
| 9.4 | 取家庭数、人数 | `GET /api/stat/home` | 所有人 | 第 9 节、5.20 |
| 9.5 | 接收微信推送 | `POST /api/wx/push` | 微信 | 5.9、5.16 |
| 9.6 | 查所在地区 | `POST /api/region/locate` | 所有人 | 第 9 节、5.2 |

接口依次怎么调，见[序列图](#六序列图)。

### 接口的统一约定

| 项 | 约定 |
|---|---|
| 方法 | GET 查数据库，其余都用 POST 💡 |
| 字段名 | 跟表字段同名，枚举取值也一样，三处不转换 💡。只有籍贯、现住址合成一个对象：`native_place.city_code` 就是表里的 `native_city_code`，`live_place` 一样 |
| 编号 | 传的都是业务编号，类型是数字 |
| 身份 | 微信在请求头带 `x-wx-openid`，Route 统一换成 `user_id`。**入参里没有 `user_id`**，不能替别人操作 |
| 调用来源 | 每个请求头里带 `x-client`：`wechat` 小程序，`browser` 浏览器，`ios`、`android` 是二期的 App。每条日志都记上，只用来看请求从哪来，不用来判断权限 |
| 权限 | 每个接口路径后面写着谁能调，**后端统一先查，代码只写一份**，下面的逻辑里不再写。没注册的返回 1001，不是这种人的返回 1002。「注册用户」：`cb_user` 里有他这个 openid。「成员」：在这本里有 `claim_status = 1` 的一行。「管理员」「能改他的人」见[谁能改谁](#谁能改谁) |
| 编号要对得上 | 入参没有 `book_id` 的，由 `person_id`、`entry_id` 找到是哪本，再查权限；一次传几个编号的，都要是同一本里、没删的，不是就返回 1003 |
| 版本号 | `user_ver`、`book_ver`、`person_ver`、`ledger_ver` 对应各表的 `ver`。前端带上取到的那个，对不上返回 1005，怎么办见[版本对不上，前端怎么办](#版本对不上前端怎么办) |
| 只传改了的 | 改动类接口的选填字段：不传就是不改，传 null 就是清空。日期的两个字段要一起传；籍贯、现住址整个一起传 |
| 返回什么 | 改动类接口只返回前端自己不知道的：新的编号，和后端连带改掉的 |
| 图片 | 传完整网址，不是我们存储域名的返回 1004。新加的头像、个人照片、墓地照片，同一个事务里登记进 `cb_image_check`，提交以后再送检，下面的逻辑里不再写 |
| 文字检测 | 会给别人看到的文字，进事务之前先调微信检测，`risky` 返回 1006，不保存；检测接口调不通的返回 5000 💡 |
| 事务 | 一个改动接口一个事务，调微信的接口都放在事务外面。加锁顺序固定：`cb_user` → `cb_book` → `cb_book_person` → `cb_ledger` → `cb_city_stat` |
| 记动态 | 同一个事务里写 `cb_book_log` |
| 改计数 | 同一个事务里改 `cb_city_stat`，怎么算见[那张表](#cb_city_stat-各地计数) |
| 清资料 | 姓名、性别和关系留着；手机号、身份证、出生日期、籍贯、住址、生平、头像、照片清空，`cb_image_check` 里他的行一起删；`cb_book_log` 里关于他的 `detail` 清空 |
| 时间 | 北京时间，`YYYY-MM-DD HH:mm:ss` |
| 大小 | 微信专线[一次最多发 100KB、收 1000KB、等 15 秒](https://developers.weixin.qq.com/miniprogram/dev/wxcloudservice/wxcloudrun/src/development/call/mini.html)。250 人的族谱最多约 230 KB，所以只有「取动态」分页，其他一次取完 |
| 压缩 | 微信专线自带：`callContainer` 收发都用 snappy 压，到前端自动解开（12-29 看过基础库 3.18.3 的代码）。`cb-server` 返回普通 JSON，**不要再开 gzip**，前端那一层不认 `Content-Encoding`，会解不开。⚠️ 联调时看一眼实际传了多大 |

#### 返回格式

HTTP 状态码一律 200，看 `code`：

```
{ "code": 0, "msg": "", "data": { … } }
```

| `code` | 什么情况 | `data` 里带什么 | 前端怎么办 |
|---|---|---|---|
| 0 | 成功 | 各接口的出参 | |
| 1001 | 没注册 | | 请他授权手机号 |
| 1002 | 没有权限：不是成员、不是管理员、不能改这一位，或者要认领的那一位对不上 | | 提示，回到能看的页面 |
| 1003 | 不存在，或者已经删了 | | 取一次最新的 |
| 1004 | 入参不对 | `field` 哪一项 | 提示 |
| 1005 | 版本对不上，别人刚改过 | `which` 哪一个：`user`、`book`、`person`、`ledger`；`by_name` 谁改的，只有 `book`、`person` 有 | 见[版本对不上，前端怎么办](#版本对不上前端怎么办) |
| 1006 | 文字违规 | `field` 哪一项 | 提示他修改 |
| 1007 | 已经在两本族谱里了 | | 提示「一个人最多两本族谱」 |
| 1008 | 卡片过期、无效 | | 提示「请他再发一次」 |
| 1009 | 已经有人认领 | | 从卡片进来填名字的：提示「「张建军」已经有人认领了，跟张志远说一声」；点「加入族谱」「是我」时的：提示，取一次最新的 |
| 1010 | 手机号已经有别的账号在用 | | 提示 |
| 1011 | 从卡片进来，填的名字不在族谱里 | | 提示「张氏族谱里没有找到「张建军」，跟张志远说一声」 |
| 1012 | 规矩不允许，如下面还有子女不能删、不能删自己 | | 直接显示 `msg` |
| 5000 | 服务出错，或者微信接口调不通 | | 提示再试一次 |

`msg` 是能直接给用户看的一句话。

### 账号

#### 3.1 取我的账号和族谱

`GET /api/user/me`　所有人

**业务场景**：小程序要先知道「这个人有没有族谱」，才能决定给他看哪一页。两个时候会问：

| 什么时候 | 查到什么 | 他看到什么 |
|---|---|---|
| 打开小程序 | 有认领了的族谱 | 进上次看的那本 |
| 打开小程序 | 没有 | 新建页 |
| 在新建页点「添加我自己」，注册以后 | 有认领了的族谱（他换了微信） | 直接进那本 |
| 同上 | 家里人录过他，还没认领 | 问「张氏族谱里的张志刚，是你吗？」 |
| 同上 | 都没有 | 填自己，新建 |

已经有一本，再点「新建族谱」，或者在配偶的详情卡点「新建」的，也查一次，只看还没认领的：爱人家里可能已经建好、录过他了。

**入参**：无。

**出参**

| 字段 | 类型 | 说明 |
|---|---|---|
| `user` | object | 没注册过的是 null，`books[]` 是空的 |
| `user.phone` | string | 自己的手机号 |
| `user.settings` | object | 个人设置，只有改过的项 |
| `user.settings.view` | object | 显示设置；没有的项就是默认 |
| `user.settings.view.bg` | string | 背景：`dawn` 晨光（默认），`hill` 青山，`cloud` 云海，`dusk` 晚霞，`paper` 素纸 |
| `user.settings.view.scope` | string | 默认显示，第一个标签画哪些人：`home` 我家（默认），`direct` 直系 |
| `user.settings.view.avatar` | int | 头像：1 开（默认），0 关 |
| `user.settings.view.sub` | string | 名字下面：`auto` 自动（默认），`kin` 称呼，`years` 生卒年 |
| `user.settings.view.order` | string | 兄弟排序：`ltr` 从左到右（默认），`mid` 兄东弟西 |
| `user.settings.view.spouse` | int | 配偶：1 开（默认），0 关 |
| `user.settings.view.daughter` | int | 本族女儿：1 开（默认），0 关 |
| `user.settings.view.daughter_kids` | int | 女儿的子女：1 开（默认），0 关 |
| `user.settings.view.gen_bar` | int | 世代栏：1 开（默认），0 关 |
| `user.settings.view.hall` | int | 祠堂从我往上显示几代：5（默认）、8、10，0 是全部 |
| `user.settings.view.claim_mark` | int | 认领标记：1 开（默认），0 关 |
| `user.settings.view.font` | string | 吊线图字体：`hant` 繁体（默认），`hans` 简体 |
| `user.settings.seen` | array | 看过的引导，看过就不再出现：`zoom` 双指缩放，`ledger` 账本谁能看 |
| `user.reminds[]` | array | 「我的」里生日、忌日、节日三行提醒；没开过的不在里面，就是关 |
| `user.reminds[].kind` | int | 1 生日，2 忌日，3 节日 |
| `user.reminds[].scope` | int | 提醒谁：1 我家，2 全族；节日是 3 祭祖，4 全部 |
| `user.reminds[].status` | int | 1 开，2 关 |
| `user.last_book_id` | int | 上次看的那本；是 null 的，前端进 `books[]` 里认领了的第一本 |
| `user.user_ver` | int | 版本号，建谱时要带 |
| `books[]` | array | 跟他有关的族谱：他认领了的，最多两本；还有录了他手机号、还没认领的。只有名字、人数这些，整棵树用 4.2 另取 |
| `books[].book_id` | int | 族谱编号 |
| `books[].name` | string | 自己起的谱名，null 时前端按姓显示 |
| `books[].surname` | string | 姓 |
| `books[].hall_name` | string | 堂号 |
| `books[].person_count` | int | 族谱人数，不算女儿的子女和「待补」 |
| `books[].claim_status` | int | 1 已认领；0 未认领，3 已退出，4 已注销，这三种都按没认领的，点「添加我自己」或「新建」时问「是你吗」。打开小程序、切换族谱、还能不能新建，只看 1 |
| `books[].person_id` | int | 他是哪一位，认领时用 |
| `books[].person_name` | string | 那一位的姓名，问「是你吗」时写出来；老两口共用一个手机号的，各返回一条，让他自己选 |

**逻辑**
1. 用 openid 查 `cb_user`。查不到就是没注册过，返回 `user: null`，到此为止
2. 按他的手机号，一次查出族谱里的他：认领了的，和还没认领的。还没认领的，要在世、是本家或本家的配偶；同一本里他已经认领了一位的，只返回那一位
3. 带上每本的名字、人数，放进 `books[]`；带上他的提醒开关

#### 3.2 注册

`POST /api/user/register`　所有人

**业务场景**：打开看看、看示例族谱，都不用注册；点「添加我自己」或者「加入族谱」时，微信弹出手机号授权，用户点「允许」，前端调这个接口。

- **新用户**：第一次授权，就是注册
- **老用户换了微信**：授权原来的手机号，不会多出一个账号，还是原来那个，族谱都在

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `code` | string | 是 | 微信手机号按钮返回的 `code`，5 分钟内有效，只能用一次 |

**出参**：无。成功后，前端再调 3.1 `/api/user/me`；从邀请卡片点「加入族谱」的，先调 6.1 `/api/person/claim`。

**逻辑**
1. 用 `code` 向微信换手机号
2. 用手机号查 `cb_user`：有，就把 `openid` 换成现在这个微信的；没有，就新建一行

#### 3.3 改个人设置

`POST /api/user/update`　注册用户

**业务场景**：换背景、换兄弟排序、切换到另一本族谱。跟着账号走，换了手机还在。

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `settings` | object | 否 | 只传改了的项；某一项传 null 就是恢复默认 |
| `settings.view` | object | 否 | 显示设置；没有的项就是默认 |
| `settings.view.bg` | string | 否 | 背景：`dawn` 晨光（默认），`hill` 青山，`cloud` 云海，`dusk` 晚霞，`paper` 素纸 |
| `settings.view.scope` | string | 否 | 默认显示，第一个标签画哪些人：`home` 我家（默认），`direct` 直系 |
| `settings.view.avatar` | int | 否 | 头像：1 开（默认），0 关 |
| `settings.view.sub` | string | 否 | 名字下面：`auto` 自动（默认），`kin` 称呼，`years` 生卒年 |
| `settings.view.order` | string | 否 | 兄弟排序：`ltr` 从左到右（默认），`mid` 兄东弟西 |
| `settings.view.spouse` | int | 否 | 配偶：1 开（默认），0 关 |
| `settings.view.daughter` | int | 否 | 本族女儿：1 开（默认），0 关 |
| `settings.view.daughter_kids` | int | 否 | 女儿的子女：1 开（默认），0 关 |
| `settings.view.gen_bar` | int | 否 | 世代栏：1 开（默认），0 关 |
| `settings.view.hall` | int | 否 | 祠堂从我往上显示几代：5（默认）、8、10，0 是全部 |
| `settings.view.claim_mark` | int | 否 | 认领标记：1 开（默认），0 关 |
| `settings.view.font` | string | 否 | 吊线图字体：`hant` 繁体（默认），`hans` 简体 |
| `settings.seen` | array | 否 | 看过的引导，看过就不再出现：`zoom` 双指缩放，`ledger` 账本谁能看；传整份 |
| `last_book_id` | int | 否 | 切换族谱时传：切换到哪本。下次打开就进这本 |

**出参**：无。

**逻辑**
1. 更新 `cb_user`：传了哪项改哪项，没传的不动

### 族谱

#### 4.1 建谱

`POST /api/book/create`　注册用户

**业务场景**：两个地方会调，建谁家的，第一个人就是谁：
- **新建页**注册以后填好自己，点「添加」：建自己家的，放「我」一个人
- **配偶的详情卡**点「新建」，或者已经有自己家的、点「＋ 新建族谱」，选好他是老几、籍贯：建爱人家的，放两个人，配偶在前，「我」在后。两个人的资料和头像都用这本谱里已有的，不用重填；他已经填过籍贯、到县的，籍贯也不用再选

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `user_ver` | int | 是 | 从 3.1 取的；连点两次，第二次对不上，不会建出两本 |
| `native_place` | object | 是 | 第一个人的籍贯，至少到县；它就是这本族谱的籍贯 |
| `native_place.province_code`、`.province_name` | string | 是 | 省的代码、名字，如 `370000`、`山东省` |
| `native_place.city_code`、`.city_name` | string | 是 | 市的代码、名字 |
| `native_place.county_code`、`.county_name` | string | 是 | 县的代码、名字；不设县的市，跟市写一样的 |
| `native_place.town_code`、`.town_name` | string | 否 | 乡镇的代码（9 位）、名字 |
| `native_place.village` | string | 否 | 村、社区，自己填的 |
| `persons` | array | 是 | 建自己家的传 1 个：我；建爱人家的传 2 个：先配偶，后我 |
| `persons[].name` | string | 是 | 姓名，最多 30 字 |
| `persons[].gender` | int | 是 | 1 男，2 女 |
| `persons[].birth_rank` | int | 是 | 老几，1 ~ 15；建爱人家的，「我」传 1 |
| `persons[].birth_cal` | int | 否 | 出生日期的历法：1 公历，2 农历，3 农历闰月 |
| `persons[].birth_date` | string | 否 | 出生日期，如 `1953-05-12`，不知道的部分写 0 |
| `persons[].is_dead` | int | 否 | 1 已故；不传是在世 |
| `persons[].death_cal` | int | 否 | 去世日期的历法：1 公历，2 农历，3 农历闰月 |
| `persons[].death_date` | string | 否 | 去世日期，写法同出生日期 |
| `persons[].phone` | string | 否 | 手机号，已故的不传；「我」的不用传，后端用他注册的号 |
| `persons[].avatar_big` | string | 否 | 大头像的网址；建爱人家的，传这本谱里原来的网址，不用重新上传 |
| `persons[].avatar_small` | string | 否 | 小头像的网址，和大的一起传 |

**出参**

| 字段 | 类型 | 说明 |
|---|---|---|
| `book_id` | int | 新的族谱 |
| `surname` | string | 谱名的姓，后端从第一个人的姓名里取的，前端用它显示「张氏族谱」 |
| `person_ids` | array | 新加的人的编号，跟传来的 `persons[]` 顺序一样 |
| `card_token` | string | 发卡片用的签名，建好就能邀请家人 |

**逻辑**
1. 文字检测；已经有两本的返回 1007
2. 插 `cb_book`：姓从第一个人的姓名里取，复姓按固定名单认；写籍贯；`cb_user` 按 `user_ver` 加一，`last_book_id` 改成这本；建自己家的，省、市写成这个籍贯
3. 按顺序插人：第一个是本家的，`kind = 1`；有两个人的，「我」是他的配偶，`kind = 2`、`spouse_id` 指向他
4. 「我」那一行绑定账号：`claim_status = 1`，`is_admin = 1`
5. 记动态，改计数：算在籍贯那个县，还没有这一行就建

#### 4.2 取一本族谱

`GET /api/book/tree`　成员

**业务场景**：打开族谱时，取整棵树来画；已经开着的，用它看到别人新加的、新改的，什么时候取见[取最新的树](#取最新的树)。没认领的人看不到树。

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `book_id` | int | 是 | 哪本 |

**出参**

| 字段 | 类型 | 说明 |
|---|---|---|
| `book.book_id` | int | 族谱编号 |
| `book.name` | string | 自己起的谱名 |
| `book.surname` | string | 姓 |
| `book.hall_name` | string | 堂号 |
| `book.native_place` | object | 族谱的籍贯，也是第一个人的籍贯；没填到的几级是 null |
| `book.native_place.province_code`、`.province_name` | string | 省的代码、名字，如 `370000`、`山东省` |
| `book.native_place.city_code`、`.city_name` | string | 市的代码、名字 |
| `book.native_place.county_code`、`.county_name` | string | 县的代码、名字；不设县的市，跟市写一样的 |
| `book.native_place.town_code`、`.town_name` | string | 乡镇的代码（9 位）、名字 |
| `book.native_place.village` | string | 村、社区，自己填的 |
| `book.gen_words` | string | 字辈表 |
| `book.gen_words_start` | int | 第一个字对应哪一代，和 `gen` 同一套 |
| `book.moves[]` | array | 迁徙记录，按先后排 |
| `book.moves[].when` | string | 哪一年，文字 |
| `book.moves[].route` | string | 从哪里迁到哪里 |
| `book.moves[].branch` | string | 哪一支 |
| `book.book_ver` | int | 族谱的版本号 |
| `me_person_id` | int | 我是哪一位；刚认领进来的，树打开就停在这张卡片 |
| `card_token` | string | 发卡片用的签名，前端拼进卡片的链接 |
| `persons[]` | array | 树上所有的人，不含已删的 |
| `persons[].person_id` | int | 人物编号 |
| `persons[].name` | string | 姓名，null 是「待补」 |
| `persons[].gender` | int | 1 男，2 女 |
| `persons[].birth_cal` | int | 出生日期的历法：1 公历，2 农历，3 农历闰月 |
| `persons[].birth_date` | string | 出生日期 |
| `persons[].phone` | string | 手机号，前端打码 |
| `persons[].avatar_small` | string | 小头像的网址；违规的，是提示图的网址 |
| `persons[].native_place` | object | 他自己填的籍贯；null 时本家的人用族谱的籍贯 |
| `persons[].native_place.province_code`、`.province_name` | string | 省的代码、名字，如 `370000`、`山东省` |
| `persons[].native_place.city_code`、`.city_name` | string | 市的代码、名字 |
| `persons[].native_place.county_code`、`.county_name` | string | 县的代码、名字；不设县的市，跟市写一样的 |
| `persons[].native_place.town_code`、`.town_name` | string | 乡镇的代码（9 位）、名字 |
| `persons[].native_place.village` | string | 村、社区，自己填的 |
| `persons[].live_place` | object | 现住址，没填是 null；加人、编辑时，和籍贯一起列出家人填过的，点一下就填好 |
| `persons[].live_place.province_code`、`.province_name` | string | 省的代码、名字，如 `370000`、`山东省` |
| `persons[].live_place.city_code`、`.city_name` | string | 市的代码、名字 |
| `persons[].live_place.county_code`、`.county_name` | string | 县的代码、名字；不设县的市，跟市写一样的 |
| `persons[].live_place.town_code`、`.town_name` | string | 乡镇的代码（9 位）、名字 |
| `persons[].live_place.village` | string | 村、社区，自己填的 |
| `persons[].kind` | int | 1 本家，2 本家的配偶，3 女儿的子女和后代 |
| `persons[].gen` | int | 跟第一个录入的人差几代 |
| `persons[].father_id` | int | 父亲 |
| `persons[].mother_id` | int | 母亲 |
| `persons[].birth_rank` | int | 老几 |
| `persons[].spouse_id` | int | 他是谁的配偶；只有挂过来的那位有 |
| `persons[].is_dead` | int | 1 已故 |
| `persons[].death_cal` | int | 去世日期的历法：1 公历，2 农历，3 农历闰月 |
| `persons[].death_date` | string | 去世日期 |
| `persons[].is_hall_open` | int | 祠堂开没开启 |
| `persons[].claim_status` | int | 0 未认领，1 已认领，3 已退出，4 已注销；只有 1 打绿勾，其他都按未认领显示 |
| `persons[].is_admin` | int | 是不是管理员：1 是。还要在世、`claim_status = 1` 才算数，过世的那位也可能是 1 |
| `persons[].can_edit` | int | 我能不能改他：1 能，出「编辑」和 ＋；0 只能看。我刚加的人，前端直接当 1 |
| `persons[].person_ver` | int | 这个人的版本号 |

**逻辑**
1. 取出族谱和所有没删的人；称呼、第几世、排行、人数都由前端算
2. 算出我能改哪些人，标上 `can_edit`
3. 带上 `card_token`：哪本、几号过期，签在里面，7 天过期，不存库

#### 4.3 改族谱信息

`POST /api/book/update`　成员

**业务场景**：「我的 → 字辈和记录」里，改堂号、字辈表、迁徙记录。

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `book_id` | int | 是 | 哪本 |
| `book_ver` | int | 是 | 版本号 |
| `hall_name` | string | 否 | 堂号，最多 20 字 |
| `gen_words` | string | 否 | 字辈表，一代一个字，最多 200 字 |
| `gen_words_start` | int | 否 | 第一个字对应哪一代，和 `gen_words` 一起传 |
| `moves[]` | array | 否 | 迁徙记录，传整份 |
| `moves[].when` | string | 否 | 哪一年，文字 |
| `moves[].route` | string | 是 | 从哪里迁到哪里 |
| `moves[].branch` | string | 否 | 哪一支 |

**出参**：无。

**逻辑**
1. 文字检测
2. `cb_book` 按 `book_ver` 加一，写传来的字段
3. 记动态

#### 4.4 取动态、修改记录

`GET /api/book/logs`　成员

**业务场景**：底部「动态」页，看家里谁加了人、谁认领了、谁改了什么；「字辈和记录 → 修改记录」看每一笔改动。两处是同一份数据，用 `view` 区分。

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `book_id` | int | 是 | 哪本 |
| `view` | string | 是 | `feed` 动态，`history` 修改记录 |
| `before_log_id` | int | 否 | 取比这一条更早的；第一页不传 |

**出参**

| 字段 | 类型 | 说明 |
|---|---|---|
| `logs[]` | array | 从新到旧，一次 30 条 |
| `logs[].log_id` | int | 记录编号，往下翻时传最后一条的 |
| `logs[].action` | int | 1 建谱，2 加人，3 补上名字，4 改资料，5 删人，6 认领，7 退回认领，8 退出，9 设、取消管理员，10 开启祠堂，11 改堂号、字辈、迁徙 |
| `logs[].operator_person_id` | int | 谁做的 |
| `logs[].operator_name` | string | 他的姓名；`user_id` 空了的（注销等）是 null，前端写「家人」 |
| `logs[].person_id` | int | 对谁，跟具体的人无关是 null |
| `logs[].person_name` | string | 那个人的姓名，已删的也有 |
| `logs[].detail` | object | 改了什么，没有是 null |
| `logs[].detail.items[]` | array | 一次保存改了几项，就有几项 |
| `logs[].detail.items[].field` | string | 哪一项，跟表字段同名；籍贯是 `native_place`，现住址是 `live_place` |
| `logs[].detail.items[].from` | string | 改前；籍贯、现住址是各级名字用 `/` 连起来，如 `山东省/潍坊市` |
| `logs[].detail.items[].to` | string | 改后，写法同上 |
| `logs[].detail.items[].add` | int | 加了几张，只有照片有 |
| `logs[].created_at` | string | 什么时候 |
| `has_more` | bool | 还有没有更早的 |

**逻辑**
1. `feed` 取全部类型，去掉祠堂已经关上的「开启祠堂」；`history` 只取加人、补名字、改资料、删人、改族谱信息
2. 按 `log_id` 倒着取 31 条，多出来的一条用来判断还有没有
3. 连 `cb_book_person` 带出姓名：删掉的人不在树上，前端查不到

「动态」页上的生日、忌日、节日三张卡片，由前端从 4.2 的数据里算，不在这里。

#### 4.6 设、取消管理员

`POST /api/book/admin`　管理员

**业务场景**：全族的资料，建谱的人一个人管不过来，把爸爸、大伯也设成管理员，一起管。管理员点开一位家人的「编辑」，最下面有「设为管理员」；已经是的，那里是「取消管理员」。只有已认领、在世的能设；取消自己也在自己的编辑页里，至少要留一位。

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `person_id` | int | 是 | 哪一位家人 |
| `is_admin` | int | 是 | 1 设为管理员，0 取消 |

**出参**：无。

**逻辑**
1. 先锁住这本族谱。设的，那一位要已认领、在世；取消的，取消以后一位管理员都没有了，返回 1012「至少要留一位管理员」
2. 改他的 `is_admin`
3. 记动态

### 人物

#### 5.1 加人

`POST /api/person/add`　能改 `target_person_id` 那一位的人

**业务场景**：树上点 ＋，或者详情卡里点「添加家人」，加父母、配偶、兄弟姐妹、子女。

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `book_id` | int | 是 | 哪本 |
| `book_ver` | int | 是 | 版本号；连点两次，第二次对不上，不会加出两个人 |
| `target_person_id` | int | 是 | 加在谁身上 |
| `relation` | string | 是 | 是他的什么人：`father` 父亲，`mother` 母亲，`spouse` 配偶，`sibling` 兄弟姐妹，`child` 子女 |
| `target_birth_rank` | int | 否 | 给「待补」的人加第一个兄弟姐妹时必填：他自己是老几 |
| `person` | object | 是 | 新加的人 |
| `person.name` | string | 是 | 姓名，最多 30 字 |
| `person.gender` | int | 是 | 1 男，2 女 |
| `person.birth_rank` | int | 是 | 老几，1 ~ 15；配偶、女婿传 1 |
| `person.birth_cal` | int | 否 | 出生日期的历法：1 公历，2 农历，3 农历闰月 |
| `person.birth_date` | string | 否 | 出生日期，如 `1953-05-12`，不知道的部分写 0 |
| `person.is_dead` | int | 否 | 1 已故；不传是在世 |
| `person.death_cal` | int | 否 | 去世日期的历法：1 公历，2 农历，3 农历闰月 |
| `person.death_date` | string | 否 | 去世日期，写法同出生日期 |
| `person.phone` | string | 否 | 11 位手机号；已故的不传 |
| `person.avatar_big` | string | 否 | 大头像的网址 |
| `person.avatar_small` | string | 否 | 小头像的网址，和大的一起传 |

**出参**

| 字段 | 类型 | 说明 |
|---|---|---|
| `person_id` | int | 新加的人；给「待补」的补上名字的，还是原来那个编号 |
| `father_id` | int | 自动留的「待补」父亲，前端要把他一起画出来；没留的是 null |

**逻辑**
1. 文字检测
2. `cb_book` 按 `book_ver` 加一
3. 插入新人，`kind`、`gen` 按加在谁身上来定，见 [cb_book_person](#cb_book_person-族谱里的人) 的「关系怎么存」：
   - 加兄弟姐妹，上面父亲、母亲都没有的，先插一行「待补」的父亲
   - 父亲是「待补」的，加父亲就是给他补上名字
   - 已经有母亲、再加父亲的（先加父亲、再加母亲也一样），两个人连成夫妻，孩子空着的那一边都补上
   - 加配偶的，把已有孩子空着的那一边父母补上
4. 选的老几有人占着，他和后面连着的各加一；传了 `target_birth_rank` 的一起写
5. 记动态，改计数

能不能加、年份对不对得上、是不是同名、手机号重复，前端在提交前查；`book_ver` 对得上，说明查过以后没人动过这棵树，后端不再查一遍。

#### 5.2 取人物详情

`GET /api/person/detail`　成员

**业务场景**：点开一个人的详情卡、进编辑页时，取 4.2 里没有的：生平、照片、墓地、结婚日期。祠堂和发给家人的图要用大头像，也调它。

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `person_id` | int | 是 | 哪一位 |

**出参**

| 字段 | 类型 | 说明 |
|---|---|---|
| `avatar_big` | string | 大头像的网址；违规的，是提示图的网址 |
| `id_card` | string | 身份证号，页面先不显示 |
| `bio` | string | 生平简介 |
| `photos` | array | 个人照片的网址；违规的那一张，是提示图的网址，位置不变 |
| `grave` | object | 墓地，没有是 null；自己没有、配偶那份标了合葬的，返回配偶的 |
| `grave.lat` | number | 纬度，gcj02 |
| `grave.lng` | number | 经度，gcj02 |
| `grave.place` | string | 在什么地方，如「张家庄村北」 |
| `grave.photo` | string | 墓地照片的网址 |
| `grave.way` | string | 怎么走 |
| `grave.facing` | string | 朝向，如「坐北朝南」 |
| `grave.around` | string | 周围山水 |
| `grave.built` | string | 什么时候立的，文字 |
| `grave.joint` | bool | 是不是夫妻合葬 |
| `grave_person_id` | int | 墓地存在哪一位身上，改的时候改那一位 |
| `marry_cal` | int | 结婚日期的历法：1 公历，2 农历，3 农历闰月 |
| `marry_date` | string | 结婚日期，夫妻两个看到的一样 |
| `person_ver` | int | 这个人的版本号 |

**逻辑**
1. 取这个人的资料；结婚日期、合葬的墓地，自己这一行没有就取配偶那一行的

#### 5.3 改人物资料

`POST /api/person/update`　能改他的人

**业务场景**：编辑页点「保存」，一次提交。补「待补」的名字、换头像、传照片、写生平、记墓地、标已故和改回在世，都用它。保存了马上生效，不用他本人确认。

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `person_id` | int | 是 | 改谁 |
| `person_ver` | int | 是 | 这个人的版本号 |
| `name` | string | 否 | 姓名，不能清空 |
| `gender` | int | 否 | 1 男，2 女；还没录配偶和子女时才能改 |
| `birth_rank` | int | 否 | 老几；补「待补」的名字时必填 |
| `birth_cal` | int | 否 | 出生日期的历法：1 公历，2 农历，3 农历闰月 |
| `birth_date` | string | 否 | 出生日期 |
| `is_dead` | int | 否 | 1 标已故，0 改回在世 |
| `death_cal` | int | 否 | 去世日期的历法：1 公历，2 农历，3 农历闰月 |
| `death_date` | string | 否 | 去世日期 |
| `phone` | string | 否 | 手机号；认领过的谁都不能改，换号二期再做 |
| `id_card` | string | 否 | 身份证号，页面先不放 |
| `native_place` | object | 否 | 籍贯，填到哪级传到哪级，null 是清空；第一个人的就是族谱的籍贯，不能清空，至少到县 |
| `native_place.province_code`、`.province_name` | string | 是 | 省的代码、名字，如 `370000`、`山东省` |
| `native_place.city_code`、`.city_name` | string | 否 | 市的代码、名字 |
| `native_place.county_code`、`.county_name` | string | 否 | 县的代码、名字；不设县的市，跟市写一样的 |
| `native_place.town_code`、`.town_name` | string | 否 | 乡镇的代码（9 位）、名字 |
| `native_place.village` | string | 否 | 村、社区，自己填的 |
| `live_place` | object | 否 | 现住址，填到哪级传到哪级，null 是清空 |
| `live_place.province_code`、`.province_name` | string | 是 | 省的代码、名字，如 `370000`、`山东省` |
| `live_place.city_code`、`.city_name` | string | 否 | 市的代码、名字 |
| `live_place.county_code`、`.county_name` | string | 否 | 县的代码、名字；不设县的市，跟市写一样的 |
| `live_place.town_code`、`.town_name` | string | 否 | 乡镇的代码（9 位）、名字 |
| `live_place.village` | string | 否 | 村、社区，自己填的 |
| `bio` | string | 否 | 生平简介，最多 2500 字 |
| `avatar_big` | string | 否 | 大头像的网址 |
| `avatar_small` | string | 否 | 小头像的网址，和大的一起传 |
| `photos_add` | array | 否 | 新加的个人照片，网址 |
| `photos_remove` | array | 否 | 去掉的个人照片，网址；有两张都是提示图的，传一个就去掉一张 |
| `grave` | object | 否 | 墓地，只传改了的项；某一项传 null 就是清掉，整个传 null 就是删掉墓地 |
| `grave.lat` | number | 否 | 纬度，gcj02 |
| `grave.lng` | number | 否 | 经度，gcj02 |
| `grave.place` | string | 否 | 在什么地方，如「张家庄村北」 |
| `grave.photo` | string | 否 | 墓地照片的网址 |
| `grave.way` | string | 否 | 怎么走 |
| `grave.facing` | string | 否 | 朝向，如「坐北朝南」 |
| `grave.around` | string | 否 | 周围山水 |
| `grave.built` | string | 否 | 什么时候立的，文字 |
| `grave.joint` | bool | 否 | 是不是夫妻合葬 |
| `marry_cal` | int | 否 | 结婚日期的历法：1 公历，2 农历，3 农历闰月；夫妻里传树上有 `spouse_id` 的那一位 |
| `marry_date` | string | 否 | 结婚日期 |

**出参**

| 字段 | 类型 | 说明 |
|---|---|---|
| `surname` | string | 谱名的姓跟着改了的，返回新的姓；没改是 null |

**逻辑**
1. 认领过的人，手机号不能改；文字检测
2. 补上名字，或者动到老几、谱名、族谱的籍贯、管理员的，先锁住这本族谱，`book_ver` 由后端加一；再按 `person_ver` 加一
3. 有些改动要连带处理：
   - 补上名字：人数加一
   - 改老几：占着的那位和后面连着的各加一
   - 改姓名：需要时谱名跟着改
   - 改籍贯：他认领过的，`cb_user` 的省、市跟着改；第一个人的写进族谱的籍贯，跟着用它的、已认领的本家人也一起改；换了县的，改计数：这本的三个数从原来的县挪到新的县
   - 标已故：他是唯一的管理员的，标的人也成为管理员，多记一条「设管理员」；他自己的 `is_admin` 不动
   - 改回在世：去世日期清空，祠堂关上；他原来是管理员的，又是管理员了，接手的那位也还是
4. 记动态，墓地、结婚日期不记

#### 5.5 删人

`POST /api/person/delete`　管理员

**业务场景**：加错了人、录了两遍，管理员在编辑页最下面点「删除」。

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `person_id` | int | 是 | 删谁 |
| `book_ver` | int | 是 | 版本号 |

**出参**

| 字段 | 类型 | 说明 |
|---|---|---|
| `surname` | string | 谱名的姓跟着改了的，返回新的姓；没改是 null |

**逻辑**
1. 不能删的返回 1012：下面还有子女的，最上面那位只有一个本家孩子的除外（往上误加了一位祖先，才删得掉）；要删的人里有操作的人自己的，包括删自己跟着进来的那位配偶
2. `cb_book` 按 `book_ver` 加一
3. 他和挂在他身上的配偶：清资料，`user_id`、`spouse_id`、结婚日期、墓地置空，`claim_status`、`is_admin` 改成 0，写 `deleted_at`；单独删媳妇、女婿的，只删这一位。认领过的，他的 `last_book_id` 是这本的，清空。账本、香火留在库里，页面上进不去
4. 孩子指向他们的那一边置空；没用了的「待补」父亲一起删；谱名的姓没人姓了就换
5. 记动态，改计数

### 邀请和认领

#### 6.1 认领

`POST /api/person/claim`　注册用户

**业务场景**：树上「张建军」这一位和他的账号绑在一起，绑上以后他才能进这本族谱。不用审批。两个地方会调：
- **点开卡片**：名字对上了，点「加入族谱」，授权手机号以后调它。已经注册过的，名字对上就直接调
- **没点卡片**：点「添加我自己」，注册以后问「张氏族谱里的张志刚，是你吗？」，点「是我」调它

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `person_id` | int | 是 | 我是哪一位 |
| `card_token` | string | 否 | 从卡片进来的必填：卡片里带的签名 |
| `name` | string | 否 | 从卡片进来的必填：他填的名字 |

**出参**：无。

**逻辑**
1. 查凭什么认领，对不上的返回 1002：
   - 从卡片进来的：验签名、看过没过期，不行返回 1008；那一位要在这本里、在世，名字就是他填的
   - 没带卡片的：那一位的手机号，要跟他注册的一样
2. 那一位已经被别人认领的返回 1009；锁住 `cb_user` 数本数，他已经有两本的返回 1007
3. 写 `user_id`、手机号，`claim_status = 1`；`last_book_id` 改成这本，`cb_user` 的省、市写成那一位的籍贯，没有籍贯的不动
4. 记动态

#### 6.2 退回认错的人

`POST /api/person/unclaim`　管理员

**业务场景**：叔叔点错了，把自己认成了爸爸，或者认领的根本不是家里人。管理员在动态里点「不是本人？」，把绑定解开，那个人就看不到这本族谱了。

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `person_id` | int | 是 | 退回哪一位 |

**出参**：无。

**逻辑**
1. 那一位的 `user_id`、手机号置空，`claim_status`、`is_admin` 改成 0；那个人的 `last_book_id` 是这本的，清空
2. 记动态

#### 6.3 核对名字

`GET /api/book/check-name`　拿到卡片的人，不用注册

**业务场景**：爸爸点开「张志远邀请你加入张氏族谱」的卡片，先填自己的名字。名字在族谱里，下面才出现「加入族谱」。卡片发错了群，外人答不上来，看不到这家的树，也进不来。

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `card_token` | string | 是 | 卡片里带的签名，哪本族谱就在里面 |
| `name` | string | 是 | 他自己的名字 |

**出参**

| 字段 | 类型 | 说明 |
|---|---|---|
| `persons[]` | array | 叫这个名字、还能认领的人；多半只有一位，有同名的让他自己选 |
| `persons[].person_id` | int | 哪一位，认领时用 |
| `persons[].gender` | int | 1 男，2 女；跟下面两项拼成「张建国的儿子」「张建国的妻子」，区分同名的 |
| `persons[].parent_name` | string | 父亲的名字，没录父亲的是母亲的；都没录是 null |
| `persons[].spouse_name` | string | 配偶的名字，没有是 null |

**逻辑**
1. 验签名、看过没过期，不行返回 1008
2. 在这本族谱里找这个名字：在世、还没认领、是本家或本家配偶的才算。一个都没有的返回 1011；有这个名字、但已经有人认领的，返回 1009，请他跟发卡片的人说一声，认错了的能退回。发卡片的人已经认领了，所以填卡片上写着的名字过不去

### 祠堂

#### 7.1 取祠堂明细

`GET /api/hall/detail`　成员

**业务场景**：进祠堂、换一位先人时，取这位先人的明细：谁上过几次香、献过几次花、谁开启的。祠堂里按辈分排的名字、哪位开没开启，4.2 里已经有了。

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `person_id` | int | 是 | 哪位先人 |

**出参**

| 字段 | 类型 | 说明 |
|---|---|---|
| `offerings[]` | array | 每人每样一项 |
| `offerings[].operator_person_id` | int | 谁 |
| `offerings[].operator_name` | string | 他的姓名；`user_id` 空了的（注销等）是 null，前端写「家人」 |
| `offerings[].kind` | int | 1 上香，2 献花 |
| `offerings[].times` | int | 几次 |
| `offerings[].last_date` | string | 最近一次哪天；是今天，前端就把按钮置成已上过 |
| `opened.operator_name` | string | 谁开启的 |
| `opened.offer_date` | string | 哪天开启的 |

**逻辑**
1. `cb_offering` 按谁、哪一样分组，数次数，取最近日期
2. 开启的取 `kind = 3` 里最新的一条

#### 7.2 开、关祠堂

`POST /api/hall/open`　开：成员；关：能改他的人

**业务场景**：点灰色的小祠堂，开启以后全家看到的都变成彩色；开错了能关上。

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `person_id` | int | 是 | 哪位先人 |
| `open` | int | 是 | 1 开启，0 关上 |

**出参**：无。

**逻辑**
1. 改 `cb_book_person.is_hall_open`
2. 开启的，`cb_offering` 加一行 `kind = 3`，他今天已经有的不加；记动态。关上的不记

#### 7.3 上香、献花

`POST /api/hall/offer`　成员

**业务场景**：祠堂最下面的两个大按钮。每位先人，一人一天各一次。

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `person_id` | int | 是 | 哪位先人 |
| `kind` | int | 是 | 1 上香，2 献花 |

**出参**：无。

**逻辑**
1. `cb_offering` 加一行；今天已经有了的，不重复加

### 账本和义捐

出生、结婚、白事三种账本，和全家的义捐，用同一组接口，都不记动态。

#### 8.1 取账本

`GET /api/ledger/detail`　成员；账本只有本人和他的直系能看，由前端控制

**业务场景**：翻开账本时，把里面每一笔取出来。

| 在哪里 | 取什么 |
|---|---|
| 某个人的详情卡，点右上角的「私密账本」 | 这个人的账本：出生、结婚、白事，一次全取回来，切换时不用再调 |
| 「我的」第一行「私密账本」 | 自己的账本；右边写的「结婚 10 笔」，也是用它取回来数的 |
| 祠堂，点「义捐」 | 全家共用的一本：谁捐了多少、用来做什么 |

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `book_id` | int | 是 | 哪本族谱 |
| `person_id` | int | 是 | 谁的账本；取义捐传 0 |

**出参**

| 字段 | 类型 | 说明 |
|---|---|---|
| `ledgers[]` | array | 记过的几本；没记过的不在里面，前端写「还没记」。能选哪几本由前端按需求 5.28 列 |
| `ledgers[].kind` | int | 1 出生，2 结婚，3 白事，4 义捐 |
| `ledgers[].ledger_ver` | int | 账本的版本号 |
| `ledgers[].entries[]` | array | 每一笔 |
| `ledgers[].entries[].entry_id` | int | 这一笔的编号 |
| `ledgers[].entries[].giver_name` | string | 谁送的、谁捐的 |
| `ledgers[].entries[].giver_person_id` | int | 他是树上的哪一位，对不上是 null |
| `ledgers[].entries[].amount_fen` | int | 多少钱，单位分；送东西的是 null |
| `ledgers[].entries[].note` | string | 备注，义捐是用来做什么 |
| `ledgers[].entries[].operator_person_id` | int | 谁记的；义捐只有他和管理员能改 |
| `ledgers[].entries[].created_at` | string | 哪天记的 |

**逻辑**
1. 有配偶的，结婚账本先换成夫妻里被 `spouse_id` 指向的那位再查，两个人进来看到的是同一本
2. 取出几本账和每一笔；合计、笔数由前端算

#### 8.2 记账、改账

`POST /api/ledger/entry/save`　成员

**业务场景**：手工记一笔、改一笔。

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `book_id` | int | 是 | 哪本族谱 |
| `person_id` | int | 是 | 谁的账本；义捐传 0 |
| `kind` | int | 是 | 1 出生，2 结婚，3 白事，4 义捐 |
| `ledger_ver` | int | 是 | 账本的版本号；还没有这本的传 0 |
| `entry_id` | int | 否 | 改哪一笔；不传是新记一笔 |
| `giver_name` | string | 是 | 谁送的，最多 30 字 |
| `giver_person_id` | int | 否 | 树上的哪一位 |
| `amount_fen` | int | 否 | 多少钱，单位分 |
| `note` | string | 否 | 备注，最多 100 字 |

**出参**

| 字段 | 类型 | 说明 |
|---|---|---|
| `entry_id` | int | 这一笔的编号，前端直接加到账本里 |

**逻辑**
1. 改别人记的义捐，要是管理员；文字检测
2. 还没有这本账的先建，然后都按 `ledger_ver` 加一，所以记完第一笔是 1。连点两次，第二次带的还是 0，对不上，不会记成两笔。结婚账本夫妻共用一本，存在被 `spouse_id` 指向的那位名下
3. 没有 `entry_id` 的新加一笔，有的改那一笔

#### 8.3 删一笔

`POST /api/ledger/entry/delete`　成员

**业务场景**：点开记错的那一笔，删掉。

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `entry_id` | int | 是 | 删哪一笔 |
| `ledger_ver` | int | 是 | 账本的版本号 |

**出参**：无。

**逻辑**
1. 删别人记的义捐，要是管理员
2. 按 `ledger_ver` 加一，删掉这一行

### 其他

#### 9.1 开、关提醒

`POST /api/remind/save`　注册用户

**业务场景**：在「我的」里把「生日提醒」选成关、我家或者全族，选一次调一次；在「动态」里点「提醒我」，也是它。忌日、节日一样，三种各开各的。

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `kind` | int | 是 | 哪一种：1 生日，2 忌日，3 节日 |
| `status` | int | 是 | 1 开，2 关 |
| `scope` | int | 否 | 提醒谁，开的时候必填。生日、忌日：1 我家，2 全族；节日：3 祭祖，4 全部 |

**出参**：无。

**逻辑**
1. `cb_remind` 里有他这一种的，改那一行；没有的，加一行

#### 9.2 提交反馈、举报

`POST /api/feedback/add`　所有人，没注册也能举报

**业务场景**：「我的 → 意见反馈」里写的；看照片大图、编辑页、点开卡片填名字那一页里的「举报」。客服在后台看到，打电话回复他；小程序里不显示回复。

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `kind` | int | 是 | 1 意见反馈；举报：2 冒用别人的信息，3 不实或辱骂，4 违法违规，5 泄露隐私，6 其他 |
| `content` | string | 否 | 写的内容，最多 1000 字；意见反馈的必填 |
| `phone` | string | 否 | 联系方式，手机号；注册过的，前端用 3.1 的 `user.phone` 填好，他能改 |
| `images` | array | 否 | 截图的网址，最多 3 张 |
| `book_id` | int | 否 | 举报哪本 |
| `person_id` | int | 否 | 举报哪个人 |
| `target_url` | string | 否 | 举报哪张照片，网址 |

**出参**：无。

**逻辑**
1. `cb_feedback` 加一行，等后台处理：注册过的记 `user_id`，没注册的记 `openid`

#### 9.3 打赏下单

`POST /api/tip/create`　注册用户

**业务场景**：「我的 → 支持我们」里选好金额，点「打赏」。虚拟支付没开通之前，前端提示「暂时还不支持」，不调。

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `amount_fen` | int | 是 | 金额，单位分；整数元，至少 100 |
| `code` | string | 是 | `wx.login` 返回的 `code` |

**出参**

| 字段 | 类型 | 说明 |
|---|---|---|
| `mode` | string | 固定 `short_series_goods` |
| `sign_data` | string | 支付参数，原样交给 `wx.requestVirtualPayment` |
| `pay_sig` | string | 支付签名 |
| `signature` | string | 用户态签名 |

**逻辑**
1. 查金额；拿 `code` 换 `session_key`，用完就丢
2. `cb_tip_order` 加一行，待支付
3. 拼支付参数：用「道具直购」，在微信后台配一个 1 元的道具，几元就买几个：道具价格要和后台配的一致，而金额可以自己填，所以用数量来表示 💡
4. 算出两个签名返回，[用户态签名](https://developers.weixin.qq.com/miniprogram/dev/platform-capabilities/business-capabilities/virtual-payment.html)要用 `session_key`。付没付成功，以微信推送（9.5）为准

#### 9.4 取家庭数、人数

`GET /api/stat/home`　所有人

**业务场景**：启动页、关于我们、打赏页上「全国多少个家庭、多少人加入」「潍坊市多少个家庭、多少人加入」。显示哪个市，看他人在哪（9.6 查到的）；这个市的数，是籍贯在这个市的族谱加起来的。

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `province_code` | string | 否 | 他所在的省，9.6 返回的；是 null 的不传 |
| `city_code` | string | 否 | 他所在的市，9.6 返回的；是 null 的不传 |

**出参**

| 字段 | 类型 | 说明 |
|---|---|---|
| `country.family_count` | int | 全国的家庭数 |
| `country.person_count` | int | 全国的加入人数 |
| `city` | object | 他所在的市；没传 `city_code` 的是全省的；省、市都没传的是 null |
| `city.family_count` | int | 这个市的家庭数，没有是 0 |
| `city.person_count` | int | 这个市的加入人数，没有是 0 |

**逻辑**
1. `cb_city_stat` 全表加一遍，是全国的；再加这个市各县的，没传市的加这个省各县的
2. 数字怎么跳动由前端做，见需求第 9 节

#### 9.5 接收微信推送

`POST /api/wx/push`　微信

**业务场景**：不是小程序调的，是微信调我们：图片检测出了结果、打赏付款成功，微信推到这个地址。在云托管控制台把消息推送配到这个路径，选 JSON 格式。

**入参**：微信的格式，按 `Event` 区分，只用到下面几项

| 字段 | 类型 | 说明 |
|---|---|---|
| `Event` | string | `wxa_media_check` 图片检测结果，`xpay_goods_deliver_notify` 打赏付款成功 |
| `trace_id` | string | 图片检测的编号 |
| `errcode` | int | 图片检测：0 才有结果 |
| `result.suggest` | string | 图片检测：`pass`、`review`、`risky` |
| `OutTradeNo` | string | 打赏：我们的单号 |
| `WeChatPayInfo.TransactionId` | string | 打赏：微信的单号；不是微信支付付的没有 |
| `WeChatPayInfo.PaidTime` | int | 打赏：付款时间，秒 |

**出参**：`{"ErrCode": 0, "ErrMsg": "success"}`，这是微信要的格式，跟别的接口不一样。

**逻辑**
1. 请求头带 [`x-wx-source`](https://developers.weixin.qq.com/miniprogram/dev/wxcloudservice/wxcloudrun/src/guide/weixin/push.html) 、又没有 `x-wx-openid` 的，才是微信推来的；其他的不处理，也返回成功。小程序发的请求也带 `x-wx-source`，但一定带 `x-wx-openid`，不看这一项，别人能自己调这个地址，把没付的打赏改成已支付
   - ⚠️ 推送里不带 `x-wx-openid`，官方文档没有明写，联调时先打印出来看一眼
2. 图片检测：按 `trace_id` 找 `cb_image_check`；`pass` 删掉这一行；`risky` 把那个人资料里的这一张换成提示图，`person_ver` 加一，这一行的 `status` 改成 3；`review` 和没检测成的，`status` 改成 2，等人工看
3. 打赏：按 `OutTradeNo` 找 `cb_tip_order`，改成已支付，写微信单号和付款时间
4. 微信会重复推：图片那一行已经没了、已经是违规的，打赏已经是已支付的，直接返回成功
5. 控制台配置时发来的检测请求、其他类型的推送，直接返回成功

#### 9.6 查所在地区

`POST /api/region/locate`　所有人

**业务场景**：把他现在的位置换算成省、市、县。两个地方会调：
- **打开小程序**，启动页要写「潍坊市多少个家庭」：允许过定位的带上经纬度；没问过、不允许的不带，按网络地址判断
- **建谱，打开填籍贯的表单**：这时才问要不要允许定位。允许的，查到的省、市、县先填进籍贯，不对就自己选。不允许的不用再调，用打开时查到的

选现住址时，滚轮先停在哪个市，也用打开时查到的。

**入参**

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `lat` | number | 否 | 纬度，wgs84，微信模糊定位返回的 |
| `lng` | number | 否 | 经度，wgs84，和纬度一起传 |

**出参**

| 字段 | 类型 | 说明 |
|---|---|---|
| `province_code` | string | 省代码；判断不出是 null |
| `province_name` | string | 省名；判断不出是 null |
| `city_code` | string | 市代码；判断不出是 null |
| `city_name` | string | 市名；判断不出是 null，启动页写省名 |
| `county_code` | string | 县代码；判断不出是 null；不设县的市，跟市写一样的 |
| `county_name` | string | 县名；判断不出是 null |

**逻辑**
1. 带了经纬度的，用自带的县界数据，算这个点落在哪个县；落在境外、算不出的，按没带处理
2. 没带的，按网络地址，用自带的离线数据判断在哪个市
3. 经纬度、网络地址用完就丢，不存、不写日志

不查数据库，也不改东西；用 POST，是为了不把经纬度写进网址 💡。

## 六、序列图

只画核心业务。人只跟小程序前端打交道，接口都由前端去调；实线是操作和请求，虚线是返回的、显示给人看的。编号跟[接口设计](#五接口设计)是同一套。

![核心业务序列图](arch/sequence.svg)

### 主要流程

图里没画细的，写在这里：

| 流程 | 依次做什么 |
|---|---|
| 打开小程序 | 启动页那 3.5 秒里两件事同时做：① 3.1 取账号和族谱 → 有族谱的，马上 4.2 取族谱，把树画好；② 9.6 查在哪个市 → 9.4 取家庭数、人数。启动页收起，直接看到树；没有族谱的进新建页。他提前点掉启动页、树还没回来的，先显示加载中 💡。请求失败要重试，不能当成没注册 |
| 切换族谱 | 弹框里列出 3.1 的 `books[]` → 选另一本：4.2 取那一本、3.3 存 `last_book_id`（同时） |
| 第一次建谱 | 点「添加我自己」，授权手机号：3.2 注册 → 3.1 查家里录过他没有。已经认领过的（换了微信），直接 4.2 进树；录过、还没认领的，问「是你吗」，点「是我」：6.1 认领 → 3.1、4.2（同时）。没录过、或者选「自己新建」的：打开表单，问能否定位，允许的用 9.6 查所在地区，不允许的用启动时查到的市，帮他先填好籍贯 → 4.1 建谱 → 前端直接画出来 |
| 建爱人家的谱 | 点配偶详情卡里的「新建」，或者切换族谱弹框里的「＋ 新建族谱」→ 3.1 查爱人家里录过我没有，录过的问「是你吗」→ 没有的，选他是老几、籍贯 → 5.2 取两个人的大头像 → 4.1 建谱 → 再邀请爱人家里人 |
| 改家人的资料 | 5.2 取人物详情 → 5.3 改 → 前端直接改本地的。改的是认领过的人，他在动态里看得到 |
| 邀请认领 | 前端拼好卡片发出去 → 对方点开，填自己的名字 → 6.3 核对，有同名的自己选 → 点「加入族谱」，授权手机号：3.2 注册 → 6.1 认领 → 3.1、4.2（同时）→ 停在自己那张卡片。已经注册过的，名字对上就直接认领，不用再点。只发给一个人的卡片，一样要填名字 |

## 七、后台框架

`cb-admin` 只有你和老板几个人用，电脑网页。它的接口还没设计，到时候也写在这一章。

### 后台做哪些功能

具体怎么操作见需求 5.32。

| 模块 | 一期 | 二期 |
|---|---|---|
| 登录和账号 | 一人一个账号，密码加动态验证码；角色、菜单、操作日志。除了动态验证码，都是框架自带的 | |
| 图片审核 | 列出 `status = 2` 的，加上等了超过 30 分钟的。通过：删掉登记的那一行；违规：换成提示图。已经判违规的也查得到 | 加老谱、礼簿的照片 |
| 举报处理 | 照片：换成提示图。人：头像、照片都换成提示图，生平清空；都要把他的 `ver` 加一。整本：下架，`cb_book.status = 2`，里面的人 `claim_status` 改成 0、`last_book_id` 是这本的清空，`cb_city_stat` 减掉这一本 💡 | |
| 反馈处理 | 看内容、截图和手机号，客服打电话回复，记一句怎么处理的 | |
| 数据看板 | 全国的注册人数、族谱数量、家庭数、加入人数；这四个数近 7 天的新增；近 7 天注册最多的 10 个城市，按 `cb_user.native_city_code`，没有籍贯的不排。打开时按创建时间现查；7 天前有几个家庭，看配偶那一行的 `created_at` | 看更多的数 |
| 应季入口、查用户和族谱、打赏对账 | 分别写在前端包里、手工查库、在微信商户后台看 | 做 |
| 订单管理、白事登记 | 不做 | 跟着功能一起做 |

- **后台一直不做的**：帮用户换手机号、注销账号、退出族谱、清掉某个人的资料
- 手机号默认打码，点一下看完整的，不留记录
- 后台改业务表，`updated_by` 不动：它存的是用户，不是后台账号

### 选型和改造

用 [cool-admin-midway](https://github.com/cool-team-official/cool-admin-midway) 8.0.0（Midway + TypeORM + MySQL）和 [cool-admin-vue](https://github.com/cool-team-official/cool-admin-vue) 8.x（Vue 3 + Element Plus），MIT 协议。跟既定技术栈一致，权限、菜单、操作日志都是现成的，不依赖 Redis。上游更新慢，所以代码拷进 `cb-admin` 自己维护。

- **保留**：`base`、`dict` 两个模块，管用户、角色、菜单、权限、操作日志、字典
- **移除**：`plugin`、`user`、`task`、`space`、`recycle`、`demo`、`swagger`。`plugin` 能执行上传的代码、`user` 的短信登录能暴力破解，都随模块去掉；上传接口依赖 `plugin`，一起去掉
- **自研**：上面四个运营模块和动态验证码登录
- `base/job/log.ts` 会定期删操作日志，关掉
- 不自动建表，表结构用 SQL 脚本维护；框架的表和业务表在同一个库，靠前缀区分

**首次部署前必做三项**：

1. JWT 密钥从环境变量读，缺失或者还是默认值就拒绝启动：[伪造令牌](https://github.com/cool-team-official/cool-admin-midway/issues/240)不经过登录，只能靠密钥拦
2. 密码和动态码都通过才签发令牌，动态码连续输错就锁定
3. 移除上面那些模块

用云托管自带的域名，不买域名、不备案：[官方说明](https://developers.weixin.qq.com/miniprogram/dev/wxcloudservice/wxcloudrun/src/guide/domain/)默认域名只作测试用途，后台只有内部几个人用，以后真受限制再绑自己的。

## 附：二期

一期不做，先记在这里。表里要用到的字段已经建上。

### 二期的功能

| 功能 | 一期页面上 | 二期怎么做 |
|---|---|---|
| 换手机号、注销、退出族谱 | 不放入口 | 接口见[下面](#二期的接口)，都由用户自己操作 |
| 老谱拍照、拍照记账 | 点了提示「功能正在开发中」 | 用微信的[通用印刷体识别](https://developers.weixin.qq.com/miniprogram/dev/server/API/img-ocr/ocr/api_commocr.html)，`cb-server` 云调用。单张小于 2 MB，整个小程序每天免费 100 次。认出来的字填进文本框，用户核对改好再存。老谱写 `cb_book.old_pages`，礼簿写 `cb_ledger.images`，核对完写进 `cb_ledger_entry`；照片也要送检 |
| 做书、打印、下单 | 点了提示「暂时还不支持」 | 新建订单、订单快照两张表：按下单那一刻的内容生成。用户自己保存的，在手机上生成；下单给印刷厂的，后端排队生成，一次一本。两边都把文字和线条直接写进文件，排出来要一样；字体（约 8 MB）第一次保存时再下载 |
| 白事登记、后台配应季入口、查发过哪些提醒 | — | 各新建一张表 |
| 合并族谱 | 不放入口 | 改 `cb_book_person.book_id`，两边的 `gen` 对齐 |
| 再娶、过继、入赘 | — | 去掉 `uk_spouse`，几位配偶指向同一个人；过继、入赘加字段 |
| 清明的墓地列表 | 不放入口，清明前再上 | 加一个「取这本的墓地」接口 |
| 官网 | — | 几个静态页面，不连后端，放静态托管；要自己的域名并备案 |

### 安卓、苹果 App

- 用 Capacitor 把浏览器那一版装进去，加 android、ios 两个适配。苹果不收[只把网站包一层的 App](https://developer.apple.com/app-store/review/guidelines/)，所以要接推送、存文件、相册，还要能注销、举报、拉黑
- 接口跟小程序共用一套，直接调 `cb-server`，不另外部署，打开它的公网访问就行。打开时试一次：从公网自己填一个 openid 发请求，确认不会被当成那个人
- **域名**：开发和测试用云托管自带的；正式上架要用自己的，[App 备案](https://cloud.tencent.com/document/product/243/97691)时要填，实名得是我们公司。和官网共用一个，比如接口用 `api.` 开头的子域名，一起备案，再[绑到 `cb-server`](https://developers.weixin.qq.com/miniprogram/dev/wxcloudservice/wxcloudrun/src/guide/domain/)，要上传 HTTPS 证书。[备案要有一台腾讯云的服务器](https://cloud.tencent.com/document/product/243/18908)，云托管不算，所以另买一台最便宜的，**只用来办手续，不部署东西、请求也不经过它** ⚠️ 到时候再看一眼有没有变
- 公网这条路没有微信专线自带的压缩，用 [@fastify/compress](https://github.com/fastify/fastify-compress) 开 gzip，只压 App 的请求 💡
- 两种登录方式，登录后都发 token，找到的都是小程序里那一行：
  - **微信登录**：拿到 unionid 查 `cb_user`。查到就登录；查不到，再验证一次手机号，按手机号找到或新建那一行，存上 `unionid`
  - **手机号加短信验证码**：按手机号查 `cb_user`
- **`unionid` 从这时开始写**：先把小程序和 App [绑到同一个微信开放平台账号](https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/union-id.html)，绑好以后，小程序的[请求头里会带上 `x-wx-unionid`](https://developers.weixin.qq.com/miniprogram/dev/wxcloudservice/wxcloudrun/src/development/weixin/)，不用用户授权。新注册、换了微信的，跟 openid 一起写；老用户下次打开小程序时补上 💡，一直没打开的，第一次在 App 用微信登录时验证手机号，也就补上了
- 先用 App 注册、后打开小程序的：openid 查不到时，再用 unionid 查一次，查到就补上 `openid`，不用再授权手机号
- 苹果规定，用了微信登录就要[同时提供另一种保护隐私的登录](https://developer.apple.com/app-store/review/guidelines/#login-services)（能隐藏邮箱），手机号登录不符合，苹果版再加「通过 Apple 登录」💡
- 微信的内容检测只认小程序用户，App 要另买一家
- 从 App 上线起，接口只加字段，不改、不删原来的；真要删，就强制升级

### 二期的接口

| # | 接口 | 谁能调 | 入参 | 逻辑 |
|---|---|---|---|---|
| 3.4 | 换手机号 `POST /api/user/phone` | 注册用户 | `code`：微信[实时验证](https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/getRealtimePhoneNumber.html)返回的 | 拿 `code` 换新号码；已有别的账号的返回 1010；改 `cb_user.phone` 和他认领着的每一行 `cb_book_person.phone` |
| 3.5 | 注销账号 `POST /api/user/cancel` | 注册用户 | `code`：同上，确认是本人 | 每一本先按 4.5 退出；他在的每一行（含早先退出的）[清资料](#接口的统一约定)，`user_id` 置空，`claim_status = 4`；删他的提醒开关；他提过的反馈，`phone` 清空；`cb_user` 清空手机号、openid、unionid、籍贯的省和市、设置、`last_book_id`，写 `cancelled_at`。图片文件要不要真的删，到时候再定 ⚠️ |
| 4.5 | 退出族谱 `POST /api/book/leave` | 成员 | `book_id`：哪本 | 他是唯一的管理员、里面还有别的已认领、在世的家人，返回 1012「先设一位管理员」；他那一行 `claim_status = 3`、`is_admin = 0`，资料都不动；`last_book_id` 是这本的清空；记动态 |
