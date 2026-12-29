# 大家族谱 · 表设计

> 26.12.29 · 26.12.28 已确认 ✅，26.12.29 整体核对时有改动　　✅ 已定　💡 建议
> 依据：[需求文档](requirements.md)、[技术方案](tech-design.md)，两份都逐条对过。建表脚本写代码时放进 `cb-server/db/`。

![表关系图](arch/er.svg)

## 1. 总览

12 张业务表，都带 `cb_` 前缀 ✅，核心是前 3 张。后台框架自带的 `base_*`、`dict_*` 由框架维护，不在内。

| 域 | 表 | 一行是什么 |
|---|---|---|
| 核心 | `cb_user` | 一个授权过手机号的用户 |
| | `cb_book` | 一本族谱 |
| | `cb_book_person` | 一本族谱里的一个人；同时是用户和族谱的关系 ✅ |
| 内容 | `cb_book_log` | 一次改动，动态和修改记录都从这里出 ✅ |
| | `cb_offering` | 祠堂里的一次动作：上香、献花、开启祠堂 ✅ |
| | `cb_ledger` | 一本账：出生、结婚、白事，或全家的义捐 |
| | `cb_ledger_entry` | 账本里的一笔 |
| 提醒 | `cb_remind_task` | 一条到日子要发到微信的提醒，只存下一次 ✅ |
| 运营 | `cb_city_stat` | 一个县的族谱数量、家庭数、加入人数 ✅ |
| | `cb_feedback` | 一条意见反馈或举报 |
| | `cb_tip_order` | 一笔打赏 |
| | `cb_image_check` | 一张在等检测结果、等人工看的图 ✅ |

**怎么决定建不建表**

| 数据的样子 | 怎么存 | 例子 |
|---|---|---|
| 一对一 | 主表的字段 | 墓地、籍贯、等本人确认的修改 |
| 一对多，只跟着主人一起看，不用单独查、不用求和计数 | 主表的 JSON 字段 | 个人照片、老谱照片、礼簿照片、迁徙 |
| 一对多，要求和、计数，或要按条件查 | 单独建表 | 每一笔账、上香、修改记录 |
| 能现算的，别处已经有的 | 不存 | 见第 10 节 |

## 2. 统一约定

| 项 | 约定 |
|---|---|
| 引擎、字符集 | InnoDB，`utf8mb4`；`openid`、图片路径这类区分大小写的字段用 `ascii_bin` |
| 命名 | 小写下划线，表名单数；唯一索引 `uk_`，普通索引 `idx_` |
| 主键 | BIGINT UNSIGNED 自增。**被别的表引用的 4 张表，主键用具体的名字** ✅：`cb_user.user_id`、`cb_book.book_id`、`cb_book_person.person_id`、`cb_ledger.ledger_id`，和引用它的字段同名，一眼看得出连的是谁。没有别的表引用的，主键叫 `id` |
| 指向谁 | 只有一种含义时，字段名和对方主键相同，如 `book_id`；一张表里有几种含义时，前面加上角色，如 `operator_person_id`、`giver_person_id`。`*_person_id` 都指 `cb_book_person.person_id`，`*_user_id` 都指 `cb_user.user_id`；`father_id`、`mother_id`、`spouse_id` 也指 `cb_book_person.person_id`。**族谱里面「谁做的」一律存 `person_id`**：页面上显示的就是树上的名字，他退出了也显示得出来 |
| 审计字段 | 每张表都有 `created_at`、`updated_at`；多人能改的 `cb_book`、`cb_book_person` 另有 `created_by`、`updated_by`，存 `cb_user.user_id`。时间都是北京时间 |
| 外键 | 不建物理外键，由 Service 在事务里保证；关联字段都有索引 |
| 枚举 | TINYINT UNSIGNED，从 1 开始，取值写在字段说明里 |
| 空值 | 「没填、不知道」是 NULL，不用空串代替。例外三处：日期里不知道的年、月、日写 0；要进唯一索引的 `person_id`，没有对应的人时写 0；地区判断不出时，代码写 `000000`、名字写空串 |
| 删除 | `cb_book` 用 `status`，`cb_book_person` 用 `deleted_at`，都是软删除：人物删了，修改记录还要显示名字。`cb_user` 注销不删行，写 `cancelled_at`。其他表直接删 |
| 并发、重复提交 | 版本号乐观锁 ✅：`cb_user`、`cb_book`、`cb_book_person`、`cb_ledger` 带 `ver`，更新时按主键和 `ver = ?` 一起匹配，并加一，影响 0 行就是冲突，整个事务回滚 |
| 图片 | 存对象存储的路径，不存完整网址；放在主人那一行的字段里 ✅。在等检测结果、等人工看的，另在 `cb_image_check` 登记 |
| 金额 | 存分，INT UNSIGNED |
| 手机号 | 只存 11 位数字，不带区号；明文 ✅ |
| 地址 | 一个字段 ✅，省、市、县、乡镇、村用 `/` 隔开，填到哪级存到哪级，如 `山东省/潍坊市/临朐县` |
| 日期 | 2 个字段 ✅，见下 |

**日期的 2 个字段** ✅，出生、去世、结婚相同，以出生为例：

| 字段 | 类型 | 说明 |
|---|---|---|
| `birth_cal` | TINYINT UNSIGNED | 1 公历，2 农历，3 农历闰月 |
| `birth_date` | CHAR(10) | `1953-05-12`；不知道的写 0：只知道年份 `1928-00-00`，只知道几月几日 `0000-05-12` |

- 填的是哪种历法就存哪种，不换算；两个字段要么都有，要么都是 NULL
- 不用 DATE 类型：农历有二月三十，存不进去

## 3. cb_user 用户

授权手机号时才建这一行；只打开、没登录的人不建。

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `user_id` | BIGINT UNSIGNED | 否 | 自增 | 主键，用户编号，不会变 ✅ | |
| `phone` | VARCHAR(20) | 是 | NULL | 手机号；注销后为空 | 登录、换号 → 找回账号、查家里录过他没有 |
| `openid` | VARCHAR(64) | 是 | NULL | 小程序的 openid；注销后为空 | 登录 → 每个请求认人、发通知 |
| `province_code` | CHAR(6) | 否 | '000000' | 注册时所在省 ✅，后端按网络地址判断 | 登录 → 看板 |
| `city_code` | CHAR(6) | 否 | '000000' | 注册时所在市 | 登录 → 看板的城市 TOP10 |
| `last_book_id` | BIGINT UNSIGNED | 是 | NULL | 上次看的那本 | 建谱、认领、切换族谱；离开这本时清空 → 打开小程序直接进这本 |
| `settings` | JSON | 是 | NULL | 个人设置，只存改过的项 | 「我的」、显示设置 → 前端 |
| `cancelled_at` | DATETIME(3) | 是 | NULL | 注销时间；有值就是已注销 | 注销 → 注册人数不算他 |
| `ver` | INT UNSIGNED | 否 | 0 | 版本号；连点两次不会建出两本族谱 | |
| `created_at` | DATETIME(3) | 否 | 当前时间 | 注册时间 | → 看板的近一周注册 |
| `updated_at` | DATETIME(3) | 否 | 当前时间 | 更新时间，自动更新 | |

- 索引：`uk_phone (phone)`、`uk_openid (openid)`、`idx_created (created_at)`
- 注销后 `phone`、`openid` 置空，唯一索引允许多个 NULL，同一个手机号可以重新注册
- 离开一本族谱时（退出、被退回、被删、整本被后台删），`last_book_id` 是这本的，当场清空 ✅，打开时不用再检查。空的就进他在的第一本；一本都没有，进新建页

**JSON 结构**

| 字段 | 结构 |
|---|---|
| `settings` | `{"remind":{"birth":"line","death":"all","festival":"rite"},"view":{"bg":"cloud","avatar":1,"sub":"auto","order":"ltr","spouse":1,"daughter":1,"daughter_kids":1,"gen_bar":1,"hall":5,"claim_mark":1,"font":"hant"},"seen":["zoom","ledger"]}`。`remind` 是生日、忌日、节日各提醒谁，没有就是关；`view` 是需求 5.3 那张显示设置表，一项一个键，取值见[接口设计](api-design.md) 3.1；`seen` 是只出现一次的引导 |

## 4. cb_book 族谱

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `book_id` | BIGINT UNSIGNED | 否 | 自增 | 主键，族谱编号 | |
| `name` | VARCHAR(30) | 是 | NULL | 自己起的谱名；空的时候前端按姓显示「张氏族谱」✅ | 年前没有改的入口 → 所有显示谱名的地方 |
| `surname` | VARCHAR(10) | 否 | | 姓；跟建谱时第一个人的姓 ✅ | 建谱；姓填错了跟着改，见下 → 谱名、姓氏的来历 |
| `hall_name` | VARCHAR(20) | 是 | NULL | 堂号 | 字辈和记录 → 首页、吊线图、祠堂的匾 |
| `native_place` | VARCHAR(160) | 是 | NULL | 默认籍贯；本家的人自己没填就用它 | 本家第一次有人填籍贯时写入 💡，填错了跟着改，见下 → 详情卡 |
| `gen_words` | VARCHAR(200) | 是 | NULL | 字辈表，一代一个字，照老谱顺着写，如 `德永建志宏家传`；中间不知道的用 `□` | 字辈和记录 → 左栏、录入时带出 |
| `gen_words_start` | SMALLINT | 是 | NULL | 第一个字对应哪一代，取值和 `cb_book_person.gen` 同一套 | 同上 |
| `moves` | JSON | 是 | NULL | 迁徙记录，按先后排 | 字辈和记录 → 姓氏的来历 |
| `old_pages` | JSON | 是 | NULL | 老谱照片 ✅，一页一项，按拍的先后排。**二期用**，先建上 | 二期：老谱拍照 → 老谱页、对着录入 |
| `status` | TINYINT UNSIGNED | 否 | 1 | 族谱的状态 ✅：1 正常，2 已删除 | 后台删违规的整本 → 所有查询都过滤 |
| `province_code` | CHAR(6) | 否 | '000000' | 建谱时所在省 ✅ | 建谱 → 计数 |
| `city_code` | CHAR(6) | 否 | '000000' | 建谱时所在市，规则同上 | 同上 |
| `county_code` | CHAR(6) | 否 | '000000' | 建谱时所在县（区、县级市）✅，规则同上 | 同上；加人、删人时按它找 `cb_city_stat` 的那一行 |
| `ver` | INT UNSIGNED | 否 | 0 | 版本号，管整棵树的结构 | |
| `created_by` | BIGINT UNSIGNED | 否 | | 创建人 ✅，永远不变 | 建谱 → 审计；平时的权限看管理员，不看它 |
| `updated_by` | BIGINT UNSIGNED | 否 | | 谁最后改的 | 审计 |
| `created_at` | DATETIME(3) | 否 | 当前时间 | 创建时间 | → 看板的近一周新增 |
| `updated_at` | DATETIME(3) | 否 | 当前时间 | 更新时间，自动更新 | |

- 索引：`idx_created (created_at)`
- `moves` 结构：`[{"when":"清朝末年","route":"从山东潍县搬到青岛","branch":"二房"}]`。时间是文字：老辈的事多半说不出哪一年
- `old_pages` 结构：`[{"path":"路径","text":"识别并改好的字"}]`；没有 `text` 就是还没识别。一期没有接口写它、取它；二期跟族谱一起取 ✅，100 页的字约 100 KB
- **一次会动到不止一个人的，都要先把 `ver` 加一** ✅：加人、删人、改长幼、换管理员，还有带着谱名、默认籍贯一起改的
  - 连点两次「添加」：第二次带的是旧版本，写不进去，不会加出两个人
  - 冲突了，前端取最新的：要加的人已经在树上，就算成功；不在，重新查一遍还能不能加，能加的带新版本再提交一次，用户感觉不到；那个位置刚被别人加了人的，告诉他，不再提交 ✅
- **谱名、默认籍贯没有单独改的地方，填错了这样改回来** 💡：
  - 改了本家某个人的名字、删了本家的人以后，本家里已经没人姓 `surname` 了，就换成最上面那位有名字的本家人的姓。比如第一个人录成「章三」，改回「张三」，谱名就从「章氏族谱」变成「张氏族谱」
  - 本家里只有他一个人自己填过籍贯，他改了，`native_place` 跟着改
- **正常的族谱，用户没有删掉整本的入口**：不想用了就退出，数据留着 ✅
- 改堂号、字辈、迁徙也用 `ver`，二期的老谱照片也是；老谱只提交加的、改的那一页，后端按 `path` 改那一项，冲突了重新提交，不会盖掉别人刚拍的
- **省、市、县按手机定位判断** ✅，跟籍贯无关：建谱时取一次定位，后端换算成县，三个代码一起写；经纬度用完就丢，不存
  - 用户没允许定位，或者定位失败的，改用网络地址判断，一般只到市
  - 判断到哪级就写到哪级，下面的几级重复上一级的代码：只到市的，`county_code` 写市代码；只到省的，`city_code`、`county_code` 都写省代码；都判断不出的，三个都是 `000000`
- **邀请不建表**：链接里带谱名、谁发的，加上服务端签过名的一段：哪本、几号过期，7 天有效；名字核对过了，再签一个看树的凭证
- **管理员不在这张表**，在 `cb_book_person.is_admin`。平时的权限只看管理员，不看创建人

## 5. cb_book_person 族谱里的人

族人、女儿的子女、「待补」都在这张表。`user_id` 连用户、`book_id` 连族谱，所以它也是两者的关系表 ✅，不另建。

**归属和认领**

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `person_id` | BIGINT UNSIGNED | 否 | 自增 | 主键，人物编号 | |
| `book_id` | BIGINT UNSIGNED | 否 | | 属于哪本 | |
| `user_id` | BIGINT UNSIGNED | 是 | NULL | 哪个用户认领的 | 建谱、认领 → 权限、我在哪几本 |
| `claim_status` | TINYINT UNSIGNED | 否 | 0 | 认领状态 ✅：0 未认领，1 已认领，3 已退出，4 已注销；认错了被退回的，改回 0 | 同上，加退出、注销、退回认领 → 绿勾和问号、打开时认人 |
| `is_admin` | TINYINT UNSIGNED | 否 | 0 | 是不是管理员 ✅：1 是，0 不是；先只支持一位，就是需求里说的「建谱的人」 | 建谱、指派、标管理员已故 → 删人、退回认领、改别人记的义捐、「谁建的」 |
| `pending` | JSON | 是 | NULL | 等他本人确认的姓名、出生日期 | 别人改他 → 动态最上面「待我确认」 |

**基本资料**

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `name` | VARCHAR(30) | 是 | NULL | 姓名；**NULL 就是「待补」** | 添加、编辑 |
| `gender` | TINYINT UNSIGNED | 否 | | 1 男，2 女；必传 ✅，「待补」的也要有，见下面「关系怎么存」 | 添加、编辑 → 称呼、默认头像 |
| `birth_cal` | TINYINT UNSIGNED | 是 | NULL | 出生日期的历法 | 添加、编辑 → 详情卡、生日提醒、是否成年 |
| `birth_date` | CHAR(10) | 是 | NULL | 出生日期 | 同上 |
| `phone` | VARCHAR(20) | 是 | NULL | 手机号；认领后等于他登录的号，别人不能改 | 添加、编辑、认领、换号 → 打电话、查家里录过他没有 |
| `id_card` | VARCHAR(18) | 是 | NULL | 身份证号；页面先隐藏 ✅ | 年前没有入口 |
| `native_place` | VARCHAR(160) | 是 | NULL | 籍贯；本家的人为空时用 `cb_book.native_place`，配偶不跟 | 编辑 → 详情卡 |
| `live_place` | VARCHAR(160) | 是 | NULL | 现住址 | 编辑 → 详情卡 |
| `bio` | TEXT | 是 | NULL | 生平简介，最多 1 万字 ✅ | 编辑 → 详情卡 |
| `avatar_big` | VARCHAR(255) | 是 | NULL | 大头像 ✅；空的用默认小人头像 ✅ | 添加、详情卡 → 详情卡 |
| `avatar_small` | VARCHAR(255) | 是 | NULL | 小头像 ✅，和大头像一起生成、一起删 | 同上 → 树上 |
| `photos` | JSON | 是 | NULL | 个人照片，`["路径", …]` | 详情卡 → 详情卡 |

**家庭关系**

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `kind` | TINYINT UNSIGNED | 否 | 1 | 1 本家，2 本家的配偶，3 女儿的子女和后代（含他们的配偶） | 加人时按加在谁身上判断 → 画不画、算不算族谱人数、能不能认领 |
| `gen` | SMALLINT | 否 | 0 | 跟第一个录入的人差几代：长一辈 −1，晚一辈 +1，配偶相同 | 加人 → 第几世、字辈、排在哪一行 |
| `father_id` | BIGINT UNSIGNED | 是 | NULL | 父亲，指本表的 `person_id` | 加人 → 画树、称呼 |
| `mother_id` | BIGINT UNSIGNED | 是 | NULL | 母亲，指本表的 `person_id` | 同上 |
| `birth_rank` | TINYINT UNSIGNED | 否 | | 真的老几 ✅，1 ~ 15，男女一起排，中间可以空着；必传，配偶和「待补」的由前端默认传 1，见下面「关系怎么存」 | 「长幼顺序」下拉框 → 左右顺序、排行、称呼 |
| `spouse_id` | BIGINT UNSIGNED | 是 | NULL | 配偶；**只存在挂过来的那一位身上**（媳妇、女婿、外孙媳妇这些），指向被挂的那位 | 加配偶 → 画树、合葬、结婚账本 |
| `marry_cal` | TINYINT UNSIGNED | 是 | NULL | 结婚日期的历法，和 `spouse_id` 同一行 | 结婚账本 → 结婚账本 |
| `marry_date` | CHAR(10) | 是 | NULL | 结婚日期 | 同上 |

**过世以后**

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `is_dead` | TINYINT UNSIGNED | 否 | 0 | 1 已故；去世日期可以不知道，所以单独一个字段 | 添加、编辑 → 祠堂、墓地、白事账本 |
| `death_cal` | TINYINT UNSIGNED | 是 | NULL | 去世日期的历法 | 添加、编辑 → 详情卡、忌日提醒 |
| `death_date` | CHAR(10) | 是 | NULL | 去世日期 | 同上 |
| `is_hall_open` | TINYINT UNSIGNED | 否 | 0 | 祠堂开没开启 ✅：1 开着，小祠堂是彩色的；0 没开，是灰的。只有 `kind` 为 1、2 的过世的人才有 | 开、关祠堂，改回在世时关上 → 树上的小祠堂、祠堂里的名字 |
| `grave` | JSON | 是 | NULL | 墓地 ✅ | 详情卡 → 详情卡、墓地列表 |

**管理**

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `ver` | INT UNSIGNED | 否 | 0 | 版本号，管他自己的资料 | |
| `deleted_at` | DATETIME(3) | 是 | NULL | 删除时间；有值就是已删 | 删人 → 所有查询都过滤 |
| `created_by` | BIGINT UNSIGNED | 否 | | 谁加的 | 审计 |
| `updated_by` | BIGINT UNSIGNED | 否 | | 谁最后改的；删掉的，就是谁删的 | 审计 |
| `created_at` | DATETIME(3) | 否 | 当前时间 | 创建时间 | → 看板的近一周新增 |
| `updated_at` | DATETIME(3) | 否 | 当前时间 | 更新时间，自动更新 | |

- 索引：`uk_book_user (book_id, user_id)`、`uk_spouse (spouse_id)`、`idx_user (user_id, claim_status)`、`idx_book (book_id, deleted_at)`、`idx_phone (phone)`、`idx_created (created_at)`
- 约束（`CHECK`）：`birth_rank` 在 1 ~ 15；`gender` 只能是 1、2；`claim_status` 只能是 0、1、3、4；三组日期的两个字段同时有或同时没有

**JSON 结构**

| 字段 | 结构 |
|---|---|
| `pending` | `{"name":{"to":"张志刚","by":1021,"at":"2026-12-28 10:20"},"birth":{"cal":2,"date":"1985-03-02","by":1021,"at":"…"}}`；`by` 是 `person_id`。两项各记各的，同一项又有人改，后面的盖掉前面的 |
| `grave` | `{"lat":36.5,"lng":118.5,"place":"张家庄村北","photo":"路径","way":"怎么走","facing":"坐北朝南","around":"周围山水","built":"1998 年清明","joint":true}`；经纬度是 gcj02，每一项都可以没有 |

**关系怎么存**

- **`kind` 跟着加在谁身上走**：本家男的，配偶是 2、孩子是 1；本家女的，配偶是 2、孩子是 3；3 的配偶和孩子都是 3。点在配偶身上加孩子的，跟点他爱人一样：媳妇的孩子是 1，女婿的孩子是 3。加兄弟姐妹，跟他自己同一种。加父亲、母亲：孩子是 3 的，加的是已有那位的配偶；其他的，父亲是 1、母亲是 2，先加哪位都行，母亲的 `spouse_id` 指向父亲，后加的那位把所有孩子空着的那一边补上
- **每个亲兄弟姐妹都挂在同一位父亲或母亲下面**。加兄弟姐妹时，上面父亲、母亲都没有，才自动插一行「待补」的父亲 ✅；只有母亲的，直接挂在母亲下面。那位误加的人删掉后，空位跟着删，孩子的 `father_id` 置空
- **「待补」的只有自动留的父亲** ✅，性别是男
- **长幼只存 `birth_rank` 一个字段** ✅：左右顺序按它排，「长子、次子」由它现算，前面有空着的就写「老几」
  - 不为空 ✅：自己、父亲、孩子、兄弟姐妹，录的时候都必选
  - **配偶不问，前端默认传 1** ✅：嫁进来的（妻子、妈妈、奶奶、媳妇）和女婿都算。这个 1 不当排行显示
  - 「待补」的人还没人选过，先存 1，页面不显示，补名字时必选 💡。给「待补」的父亲加第一个兄弟姐妹时，表单里连他自己是老几一起选，不然分不出加的是大伯还是叔叔
  - 删了一位，别人的老几不变 💡：那是事实，不跟着往前补
  - 改出生年份不动老几，对不上由前端提醒重选
- **嫁进来的人、女婿只录本人** ✅：不能加父母、兄弟姐妹，前端不给入口
- **加配偶时，把已有孩子空着的那一边父母补上**；单独删掉媳妇、女婿时，孩子的那一边置空
- **`spouse_id` 只存一边**，不会出现两边对不上；方向也有用：删人时「配偶一起删」只删挂过来的那位，媳妇、女婿可以单独删。`uk_spouse` 保证没有两个人指向同一位；双方是不是都还没有配偶，前端提交前查，族谱的 `ver` 对得上，说明查过以后没人动过
- **能删谁**：下面还有子女的不能删。例外是最上面那一位只有一个孩子、孩子也是本家的，能删，那个孩子就成了最上面的，`father_id`、`mother_id` 置空：往上误加了一位祖先，才删得掉 💡。不能删自己，也不能删自己跟着进来的那位配偶，因为配偶会一起删
- **第几世** = 他的 `gen` − 本家和本家配偶里最小的 `gen` + 1（只录了母亲的，从她那一代算起），现算，「待补」的也占一世。往上加一代、删掉最上面一位，其他人都不用改，字辈也不用动
- **墓地**：自己有就用自己的；没有，看配偶的，标了 `joint`（夫妻合葬）就用那一份

**用户和族谱的关系怎么存**

- 他在哪几本：`WHERE user_id = ? AND claim_status = 1`。最多两本 ✅，加入前锁住 `cb_user` 那一行再数
- 一本里只能认一位：`uk_book_user`；没认领的是 NULL，不受限制
- 一位只能被一个人认：更新时带条件 `claim_status <> 1`，退出、注销过的也能再认领
- 退出 ✅：只把 `claim_status` 改成 3，`user_id` 和资料都留着，回来时改回 1；改认另一位的，先把原来那行的 `user_id`、`phone` 置空，`claim_status` 改成 0
- 注销 ✅：`claim_status` 改成 4，`user_id` 置空，资料清掉。以后用同一个手机号再来是新用户，家里人重新邀请，认领了就改成 1
- **只有 1 算认领着**：权限、本数、人数、绿勾都只看 `claim_status = 1`；3、4 在页面上和没认领的一样，显示问号，家人能改他的资料、能再邀请他
- **退出、注销都不删这一行** ✅：这一行是树上的一个人，不是「谁加入了这本」。删了，他就从树上没了，孩子也接不上父母
- **谁是管理员** ✅：`is_admin = 1`，而且 `claim_status = 1`、在世，三样都满足才算。查「他是不是这本的人」那一行时，顺便就知道他是不是管理员
- **一本先只有一位** ✅：换人时在同一个事务里，原来那位改成 0，新的改成 1，用 `cb_book.ver` 挡住两个人同时换
- **查家里录过他没有** ✅：只看 `phone` 是不是他授权的手机号，用 `idx_phone` 查，不比姓名；`claim_status <> 1` 的才算，退出过的也能这样回来；只查 `kind` 为 1、2，在世，没删，族谱 `status = 1` 的
- **`phone` 和 `cb_user.phone` 重复是有意的**：退出后资料要原样留着 ✅，查家里录过他没有，也只查这一列；换手机号时同一个事务里一起改

**计数**

| 数 | 哪里用 | 算谁 |
|---|---|---|
| 族谱人数 | 首页左上角、切换族谱 | `kind` 为 1、2，有姓名，没删；首页的由前端从树上数，切换族谱里的由后端现查 |
| 已认领人数 | 首页左上角 | 上面这些人里，在世、`claim_status = 1` 的；前端从树上数 |
| 家庭数 | 进入页、关于我们、打赏、看板 | 一对夫妻算一个 ✅，即这本里 `spouse_id` 有值、没删的行数，有一位还是「待补」的也算一对；一对都没有的算一个 ✅；族谱的条件同下；记在 `cb_city_stat` |
| 加入人数 | 进入页、关于我们、打赏、看板 | 三种 `kind` 都算，有姓名，没删，且族谱 `status = 1`；记在 `cb_city_stat` |

看树时不取 `bio`、`id_card`、`photos`、`avatar_big`、`grave`、结婚日期，点开详情再取。籍贯、现住址跟着树一起取：填地址时要列出离他最近的家人填过的。

## 6. 内容

### 6.1 cb_book_log 修改记录和动态

同一件事的两种显示，写一遍 ✅。只追加，不提供回退 ✅。

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | 否 | 自增 | 主键，也是时间先后 | |
| `book_id` | BIGINT UNSIGNED | 否 | | 哪本 | |
| `operator_person_id` | BIGINT UNSIGNED | 否 | | 谁做的 | → 动态、修改记录 |
| `action` | TINYINT UNSIGNED | 否 | | 1 建谱，2 加人，3 补上名字，4 改资料，5 删人，6 认领，7 退回认领，8 退出，9 换管理员，10 开启祠堂，11 改堂号、字辈、迁徙，二期加老谱照片 | → 决定出现在动态还是修改记录 |
| `person_id` | BIGINT UNSIGNED | 是 | NULL | 对谁；跟具体的人无关时为空 | 同上 |
| `detail` | JSON | 是 | NULL | 改了哪几项 | 同上 |
| `created_at` | DATETIME(3) | 否 | 当前时间 | 什么时候 | 同上 |
| `updated_at` | DATETIME(3) | 否 | 当前时间 | 清掉某人旧内容时会变 | |

- 索引：`idx_book (book_id, id)`
- `detail` 结构：`{"items":[{"field":"native_place","from":"山东省/潍坊市","to":"山东省/青岛市"},{"field":"photos","add":3}]}`。一次保存改了几项，就是一行里的几项
- **不写进去的**：在世的人的出生日期、所有人的手机号和身份证，只写 `field`；现住址只写到市；生平只写开头 14 个字；账本、墓地、结婚日期、礼簿照片整个不记
- **需求里的「告诉他」就是这一条**：改了已认领的人的资料，动态里写「谁改了你的什么」，不另发通知，也不另存
- 后台做的事不写这张表，记在后台框架的操作日志里
- 改了要本人确认的两项，确认以后才记，`operator_person_id` 是提出修改的人
- 祠堂关上后，动态不再列「开启」那一条，记录还在

### 6.2 cb_offering 祠堂：上香、献花、开启

每上一次香、每献一次花、每开启一次祠堂，新增一行 ✅。只新增，不改不删。

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | 否 | 自增 | 主键 | |
| `person_id` | BIGINT UNSIGNED | 否 | | 哪位先人 | 祠堂 → 香火 |
| `operator_person_id` | BIGINT UNSIGNED | 否 | | 谁上的香、谁献的花、谁开启的 | 祠堂 → 香火 |
| `kind` | TINYINT UNSIGNED | 否 | | 1 上香，2 献花，3 开启祠堂 | 祠堂 → 香火、香炉有没有烟、旁边有没有白菊、「谁开启的」 |
| `offer_date` | DATE | 否 | | 哪天，北京时间，后端写 | 祠堂 → 香火的最近日期、今天来过没有 |
| `created_at` | DATETIME(3) | 否 | 当前时间 | 创建时间，精确到几点 | |
| `updated_at` | DATETIME(3) | 否 | 当前时间 | 更新时间，自动更新 | |

- 索引：`uk_offering (person_id, operator_person_id, kind, offer_date)`
- **一天每样一次** ✅，由唯一索引保证：同一天再点插不进去，按「今天已经上过」返回，连点也不会多一行
- 「香火」里的次数和最近日期现查：按 `operator_person_id`、`kind` 分组，取 `COUNT(*)` 和 `MAX(offer_date)`，这个索引就够用，不另存次数
- 祠堂现在开没开着，看 `cb_book_person.is_hall_open`，不看这张表。这里 `kind = 3` 只记谁开的、哪天开的，「香火」最后一行显示 `id` 最大的那条
- 关祠堂不动这张表，上香、献花的记录都在，再开启还能看到

### 6.3 cb_ledger 账本

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `ledger_id` | BIGINT UNSIGNED | 否 | 自增 | 主键，账本编号 | |
| `book_id` | BIGINT UNSIGNED | 否 | | 哪本族谱 | |
| `person_id` | BIGINT UNSIGNED | 否 | 0 | 谁的账；结婚那本挂在被 `spouse_id` 指向的那位；义捐是全家的，写 0 | |
| `kind` | TINYINT UNSIGNED | 否 | | 1 出生，2 结婚，3 白事，4 义捐 | → 前 3 种只有本人、配偶、直系能看，义捐全家能看 |
| `images` | JSON | 是 | NULL | 礼簿照片 ✅，多张。**二期用**，先建上 | 二期：拍照记账 → 账本 |
| `ver` | INT UNSIGNED | 否 | 0 | 版本号；记一笔、改一笔、删一笔、动照片都加一 | |
| `created_at` | DATETIME(3) | 否 | 当前时间 | 创建时间 | |
| `updated_at` | DATETIME(3) | 否 | 当前时间 | 更新时间，自动更新 | |

- 索引：`uk_ledger (book_id, person_id, kind)`
- 记第一笔或传第一张照片时建这一行，唯一索引保证不会建出两本；建好马上加一，所以记完第一笔 `ver` 是 1，连点两次，第二次带的 0 对不上，不会记成两笔
- `images` 结构：`[{"path":"路径","checked":false,"rows":[{"name":"王秀峰","fen":50000,"note":"舅爷爷","unsure":true,"col":3}]}]`。`rows` 是认出来、还没核对的，关掉再进来接着核对；核对完写进 `cb_ledger_entry`，`rows` 清掉、`checked` 改成 true
- **结婚账本夫妻共用一本**：点谁进去，都先找到被指向的那位再查；配偶录错了删掉重加，账还在
- 删掉礼簿照片，记上的账不动

### 6.4 cb_ledger_entry 账本里的一笔

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | 否 | 自增 | 主键 | |
| `ledger_id` | BIGINT UNSIGNED | 否 | | 哪本账 | |
| `giver_name` | VARCHAR(30) | 否 | | 谁送的、谁捐的 | 记一笔 → 列表、按名字找 |
| `giver_person_id` | BIGINT UNSIGNED | 是 | NULL | 他就是树上的哪一位；对得上才有，用来显示头像 | 记义捐 → 义捐列表 |
| `amount_fen` | INT UNSIGNED | 是 | NULL | 多少钱；送东西没送钱的为空 | 同上 → 列表、合计 |
| `note` | VARCHAR(100) | 是 | NULL | 备注；义捐写用来做什么，如「修太爷爷的墓」 | 同上 |
| `operator_person_id` | BIGINT UNSIGNED | 否 | | 谁记的 | → 义捐只有记的人和管理员能改 |
| `created_at` | DATETIME(3) | 否 | 当前时间 | 哪天记的 | → 列表 |
| `updated_at` | DATETIME(3) | 否 | 当前时间 | 更新时间，自动更新 | |

- 索引：`idx_ledger (ledger_id, id)`
- **为什么一笔一行**：「我的」里要写记了几笔，账本上要写合计，每一笔都能单独改、单独删，几个子女会同时记。放在 JSON 里，改一笔就要重写整本
- **义捐为什么在这里**：需求写的就是「全家一本账」，谁、多少、做什么用，和礼金是同样几项，也要求能改能删、要合计。`cb_book_log` 只追加、不改，放进去两边的规矩就冲突了
- 改动不写 `cb_book_log`，不进动态

## 7. cb_remind_task 待发提醒

用户没打开小程序时，由后端到点发的生日、忌日、节日提醒。

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | 否 | 自增 | 主键 | |
| `user_id` | BIGINT UNSIGNED | 否 | | 发给谁 | 前端核对时 → job |
| `kind` | TINYINT UNSIGNED | 否 | | 1 生日，2 忌日；节日：11 清明，12 中元，13 寒衣，14 春节，15 元宵，16 端午，17 中秋，18 重阳 | 同上 |
| `person_id` | BIGINT UNSIGNED | 否 | 0 | 关于谁；节日写 0 | 同上 |
| `event_date` | DATE | 否 | | 下一次是哪天，公历 | 同上 |
| `send_date` | DATE | 否 | | 哪天发 | 同上 |
| `status` | TINYINT UNSIGNED | 否 | 1 | 1 待发，2 已发，3 没发成（没订阅、次数用完、过了日子） | job |
| `created_at` | DATETIME(3) | 否 | 当前时间 | 创建时间 | |
| `updated_at` | DATETIME(3) | 否 | 当前时间 | 更新时间，自动更新；发出后就是发送时间 | |

- 索引：`uk_task (user_id, kind, person_id)`、`idx_send (status, send_date, id)`、`idx_person (person_id)`
- **只存下一次** ✅：`uk_task` 保证一人一事一行，过了就把这一行改成下一年的
- 两本谱里是同一个人的（我的配偶、孩子），前端只交一条，不会同一天收到两遍 ✅
- job 查 `status = 1 AND send_date <= 今天`，不是只查今天：前一天服务没跑成的，第二天补发；`event_date` 已经过了的不发，改成 3
- 一批 200 条，`FOR UPDATE SKIP LOCKED` 领取，多个实例不会重复发
- **资料变了，先把旧的待发删掉**：改了生日或去世日期、标已故、改回在世、删人，删关于他的；退出、被退回、被删、注销，删发给他的、关于这本族谱的（`person_id` 连 `cb_book_person` 看是哪本），一本都不在了，节日的也删。都在那次改动的事务里删，job 发之前不用再查一遍。下次打开小程序时前端重新补上。宁可少发一条，不发错日子 💡

## 8. 运营

### 8.1 cb_city_stat 各地计数

一个县一行 ✅。市、省、全国的数都由各行相加，不另存。

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | 否 | 自增 | 主键 | |
| `province_code` | CHAR(6) | 否 | '000000' | 所在省的代码 ✅ | → 按省统计 |
| `province_name` | VARCHAR(20) | 否 | '' | 所在省的名字 ✅ | 同上 |
| `city_code` | CHAR(6) | 否 | '000000' | 所在市的代码；只判断得出省的写省代码 | → 进入页按市相加 |
| `city_name` | VARCHAR(30) | 否 | '' | 所在市的名字 | → 进入页、看板 |
| `county_code` | CHAR(6) | 否 | | 所在县的代码 ✅，唯一；只判断得出市的写市代码，只到省的写省代码，都判断不出的写 `000000` | 第一次有人注册或建谱时建这一行 |
| `county_name` | VARCHAR(30) | 否 | '' | 所在县的名字 ✅；没判断出县的是空串 | → 按县统计 |
| `book_count` | INT UNSIGNED | 否 | 0 | 族谱的数量 ✅ | 建谱 → 看板 |
| `family_count` | INT UNSIGNED | 否 | 0 | 家庭数 ✅。一本族谱里有多个家庭，怎么算见下 | 建谱、加配偶、删人 → 进入页、关于我们、打赏、看板 |
| `person_count` | INT UNSIGNED | 否 | 0 | 加入人数 | 建谱、加人、补名字、删人 → 同上 |
| `created_at` | DATETIME(3) | 否 | 当前时间 | 创建时间 | |
| `updated_at` | DATETIME(3) | 否 | 当前时间 | 更新时间，自动更新 | |

- 索引：`uk_county (county_code)`。全国的数用 `SUM` ✅，一个市、一个省的按 `city_code`、`province_code` 相加；全国不到三千个县，全表加一遍很快，不另建索引
- 看板的城市 TOP10：先把 `cb_user` 按 `city_code` 数出前 10（判断不出市的不排），再来这里取城市名。一个市有好几行，取一行就行，不能直接连表，会数重
- **族谱数量和家庭数是两个数** ✅：一本族谱对应多个家庭
  - 一对夫妻算一个家庭 ✅：爷爷奶奶、爸爸妈妈、我和妻子，这本就是 3 个。没成家的孩子算在父母那个家庭里；过世的、女儿女婿、外孙那边的夫妻都算，跟加入人数一样
  - 一本里一对夫妻都没有的，也算 1 个 ✅。所以建谱时加 1，录进第一对不加，从第二对起一对加 1；删掉一对减 1，最少留 1
- **没有「市」这一级的地方** 💡：直辖市的市代码用 `110100` 这样的，市名写「北京市」，不写「市辖区」；省直管的县级市，市代码、市名就用它自己的。网络地址和县界两份离线数据，都先换成这同一套代码
- 注册时只判断到市，建的是市自己那一行，三个数都是 0；放着是为了看板查得到城市名
- 增减和业务改动在同一个事务里：族谱数量、人数由那次改动直接得出；家庭数把这本的夫妻在改之前、改之后各数一次，差多少加减多少
- 看板的「近一周新增」按各表的 `created_at` 现查。家庭数用现在的数减去 7 天前的数，7 天前有几对看配偶那一行的 `created_at`

### 8.2 cb_feedback 意见反馈、举报

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | 否 | 自增 | 主键 | |
| `kind` | TINYINT UNSIGNED | 否 | | 1 意见反馈；举报：2 冒用别人的信息，3 不实或辱骂，4 违法违规，5 泄露隐私，6 其他；7 不想留在这本族谱里 ✅ | 用户 → 后台分类 |
| `user_id` | BIGINT UNSIGNED | 是 | NULL | 谁提的；没注册的为空 | → 后台 |
| `openid` | VARCHAR(64) | 是 | NULL | 没注册的人才存，看得出是不是同一个人提的 | 同上 |
| `phone` | VARCHAR(20) | 是 | NULL | 联系方式 ✅，他自己填的手机号，可以不填；注销后清空 | 用户 → 后台，客服打电话回复 |
| `content` | VARCHAR(1000) | 是 | NULL | 写的内容；意见反馈必填 | 用户 → 后台 |
| `images` | JSON | 是 | NULL | 截图，最多 3 张，`["路径", …]` | 同上 |
| `book_id` | BIGINT UNSIGNED | 是 | NULL | 举报哪本 | 同上 |
| `person_id` | BIGINT UNSIGNED | 是 | NULL | 举报哪个人 | 同上 |
| `target_path` | VARCHAR(255) | 是 | NULL | 举报的是照片时，哪一张 | 同上 |
| `status` | TINYINT UNSIGNED | 否 | 1 | 1 待处理，2 已处理，3 没问题 | 后台 |
| `handle_note` | VARCHAR(1000) | 是 | NULL | 怎么处理的、电话里怎么答复的；只有后台看 | 客服 → 后台 |
| `handled_by` | BIGINT UNSIGNED | 是 | NULL | 哪个后台管理员，`base_sys_user.id` | 后台 |
| `handled_at` | DATETIME(3) | 是 | NULL | 处理时间 | 后台 |
| `created_at` | DATETIME(3) | 否 | 当前时间 | 创建时间 | |
| `updated_at` | DATETIME(3) | 否 | 当前时间 | 更新时间，自动更新 | |

- 索引：`idx_user (user_id)`、`idx_status (status, id)`
- 约束（`CHECK`）：`user_id`、`openid` 至少有一个
- 截图只有后台看得到，不走图片审核
- **举报的是什么，看三个字段**：有 `target_path` 是那张照片，只有 `person_id` 是那个人，只有 `book_id` 是整本。后台点「删除」分别怎么做，见第 9 节

### 8.3 cb_tip_order 打赏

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

### 8.4 cb_image_check 图片审核

**只放在等检测结果、等人工看的图**，有了结论就删掉这一行。图先显示，违规再删 ✅，看族谱时不查这张表。用「哪张表、哪一行、哪张图」定位 ✅。

| 字段 | 类型 | 空 | 默认 | 说明 | 谁写 → 谁读 |
|---|---|---|---|---|---|
| `id` | BIGINT UNSIGNED | 否 | 自增 | 主键 | |
| `book_id` | BIGINT UNSIGNED | 否 | | 哪本 | 传图 → 后台写明是哪家的 |
| `target_table` | VARCHAR(30) | 否 | | 哪张表 ✅：一期只有 `cb_book_person`；二期加 `cb_book`（老谱）、`cb_ledger`（礼簿） | 传图 → 后台删图 |
| `target_id` | BIGINT UNSIGNED | 否 | | 哪一行 ✅ | 同上 |
| `path` | VARCHAR(255) | 否 | | 哪张图；头像只登记大的，小的跟着它 | 同上 |
| `trace_id` | VARCHAR(64) | 是 | NULL | 微信检测的编号；没提交成功的为空 | 提交检测 → 微信推结果时找回这一行 |
| `status` | TINYINT UNSIGNED | 否 | 1 | 1 等微信结果，2 等人工审核 | 微信推送 → 后台列表 |
| `created_by` | BIGINT UNSIGNED | 否 | | 谁传的，`cb_user.user_id` | 传图 → 后台写明谁传的 |
| `created_at` | DATETIME(3) | 否 | 当前时间 | 创建时间 | → 判断等了多久 |
| `updated_at` | DATETIME(3) | 否 | 当前时间 | 更新时间，自动更新 | |

- 索引：`uk_path (path)`、`uk_trace (trace_id)`、`idx_status (status, id)`
- **微信没推结果的也有出口**：后台列出 `status = 2` 的，加上等了超过 30 分钟的，由人工看 💡
- 图在的那个人删了、资料清了，这一行跟着删
- 违规：微信判定的自动处理，拿不准的由人工定 ✅。从主人的字段里去掉 `path`，删文件，删这一行；头像大小两张一起去掉，用回小人头像；另一本谱用着同一张的，图打不开就显示小人头像
- 图在出结果之前就被换掉、删掉的，这一行跟着删

## 9. 主要操作怎么落表

加锁顺序固定：`cb_user` → `cb_book` → `cb_book_person` → `cb_ledger` → `cb_city_stat`。每一行都在一个事务里。

**「清资料」**是下面几处共用的一步：姓名、性别和关系留着，手机号、身份证、出生日期、籍贯、住址、生平、头像、照片、`pending` 清空，照片、墓地的图片文件和 `cb_image_check` 里的行一起删，头像只清路径、不删文件（爱人家那本可能用着同一张）✅；`cb_book_log` 里关于他的 `detail` 清空。

| 操作 | 写哪些表 | 做错了、要反悔 |
|---|---|---|
| 登录 | `cb_user`：手机号已有就换绑 `openid`，没有就新建 → 新建的，`cb_city_stat` 没有他这个市就加一行 | |
| 改设置、切换族谱 | `cb_user` 的 `settings`、`last_book_id` | 再改 |
| 建谱 | `cb_user.ver` → `cb_book`（省、市、县按这次定位写）、`cb_book_person`（建自己家的，写「我」一行；建爱人家的写两行：配偶 `kind = 1`，「我」`kind = 2`、`spouse_id` 指向他。「我」那一行填 `user_id`、`claim_status = 1`、`is_admin = 1`；姓名、性别、`birth_rank` 都必传）→ `cb_book_log`、`cb_city_stat` | 退出（二期） |
| 加人 | `cb_book.ver` → `cb_book_person`；要「待补」父亲的一起加；加配偶的补上孩子那一边父母；选的老几有人占着的，他和后面连着的 `birth_rank` 各加一；给「待补」的人加第一个兄弟姐妹的，他自己的 `birth_rank` 一起写 → `cb_book_log`、`cb_city_stat` | 管理员删 |
| 补上名字 | `cb_book.ver` → `cb_book_person` 的姓名、`birth_rank` → `cb_book_log`、`cb_city_stat` 加一 | 再编辑 |
| 改资料 | 连带动到长幼、谱名、默认籍贯的，先锁住 `cb_book`、`ver` 加一 → `cb_book_person.ver` → `cb_book_log`；改了日期的，删 `cb_remind_task`。性别只有还没录配偶和子女时能改，认领过的只有本人能改 | 再编辑 |
| 改堂号、字辈、迁徙 | `cb_book.ver` 和对应的字段 → `cb_book_log` | 再改 |
| 拍老谱（二期） | `cb_book` 的 `ver`、`old_pages` → `cb_book_log` → `cb_image_check` 加一行 | 再改 |
| 改已认领的人的姓名、生日 | `cb_book_person.pending` | 本人不同意 |
| 本人确认 | 同意：写进正式字段，按「改资料」走一遍；不同意：清空 `pending` | 再编辑 |
| 标已故 | `cb_book_person`，清 `pending`；他是管理员的，先 `cb_book.ver`，再把标的人的 `is_admin` 改成 1；他自己的留着不动，已故的不算 → `cb_book_log`，换了人管的多记一条「换管理员」，删 `cb_remind_task` | 改回在世：去世日期清空，`is_hall_open` 改成 0；他的 `is_admin` 还是 1，就还归他管，别人的改成 0；没人管、他又认领着的，由他接着管 |
| 删人 | 认领过的，`cb_user.last_book_id` 是这本的清空 → `cb_book.ver` → 他和挂在他身上的配偶：清资料，`user_id`、`spouse_id`、结婚日期、`grave` 置空，`claim_status`、`is_admin` 改成 0，写 `deleted_at` → 孩子指向他们的 `father_id`、`mother_id` 置空；没用了的「待补」父亲一起删；谱名的姓没人姓了就换（见第 4 节）→ `cb_book_log`、`cb_city_stat` 减，删 `cb_remind_task`（关于他的，和发给他的、关于这本的） | 重新添加 ✅ |
| 认领 | 锁 `cb_user` 数本数 → `cb_book_person` 的 `user_id`、`claim_status`、`phone` → `cb_book_log` | 管理员退回 |
| 退回认领 | `cb_user.last_book_id` 是这本的清空 → `cb_book_person` 的 `user_id`、`phone`、`pending` 置空，`claim_status`、`is_admin` 改成 0 → `cb_book_log`，删他的 `cb_remind_task` | 重新认领 |
| 退出（二期） | 管理员先按「指派管理员」选好一位，没有别人的跳过 → `cb_user.last_book_id` 是这本的清空 → `cb_book_person` 的 `claim_status` 改成 3、`is_admin` 改成 0，清 `pending` → `cb_book_log`，删他的 `cb_remind_task` | 登录后点「是我」；或者家里人再邀请 |
| 指派管理员（二期） | `cb_book.ver` → `cb_book_person.is_admin`：自己改成 0，另一位已认领、在世的家人改成 1；只有现在的管理员能指派 → `cb_book_log` | 新的管理员再指派回来 |
| 发邀请，他点「不是我」 | 都不写表：卡片是签名的链接，他填的名字拿到 `cb_book_person` 里现查，不存；「不是我」只在他手机上重新填 | 再发一次 |
| 传图片 | 主人的字段 → `cb_image_check` 加一行；头像、个人照片写 `cb_book_log` | 换一张、删掉 |
| 上香、献花 | `cb_offering` 加一行；当天这一样已经有了，就不加 | |
| 开祠堂 | `cb_book_person.is_hall_open` 改成 1，已经开着的就不动 → `cb_offering` 加一行 `kind = 3`，他今天已经有这一行就不加 → `cb_book_log` | 关祠堂 |
| 关祠堂 | `cb_book_person.is_hall_open` 改成 0。只有这位先人的直系能关 ✅（范围见需求 5.28），由前端校验 | 再开启 |
| 核对提醒 | 每次打开小程序，前端算好下一次，`cb_remind_task` 只改有变化的行；把提醒关了，删那一种 | 「我的」里再选 |
| 记账、记义捐 | `cb_ledger`：没有这本的先建，`ver` 加一 → `cb_ledger_entry` | 单笔改、单笔删 |
| 核对礼簿照片（二期） | `cb_ledger` 的 `ver`、`images` → `cb_ledger_entry` 加多行 | 同上 |
| 换手机号（小程序里二期做，一期由后台帮他换） | `cb_user.phone` → 他认领着的每一行 `cb_book_person.phone`。新号已经有账号的，不换。后台帮他换，也是这几步 | 再换 |
| 注销（二期） | 每本先按「退出」走 → 他在的每一行（含早先退出的）：清资料，`user_id` 置空，`claim_status` 改成 4，`is_admin` 改成 0 → 删 `cb_remind_task` → 他提过的 `cb_feedback`，`phone` 清空 → `cb_user` 清手机号、`openid`、设置、`last_book_id`，写 `cancelled_at` | 不能撤回 ✅ |
| 意见反馈、举报 | `cb_feedback` 加一行 | |
| 打赏 | 下单：`cb_tip_order` 加一行；微信回调：按 `order_no` 改成已支付，重复回调不再改 | |
| 后台审核图片 | 通过：删 `cb_image_check` 那一行；违规：从主人的字段里去掉，删文件，删那一行 | 重新传 |
| 后台清掉一个人的资料 | 认领过的，`cb_user.last_book_id` 是这本的清空 → 同注销里对 `cb_book_person` 的那一步，只是 `claim_status` 改成 0：他的账号还在，不算注销；连名字也不留的，姓名改成「某某」；删 `cb_remind_task`（关于他的，和发给他的、关于这本的）→ `cb_feedback` 改成已处理 | |
| 后台处理举报，点「删除」 | 举报照片的，去掉那一张；举报人的，同上一行；举报整本的，`cb_book.status = 2`，在里面的人 `claim_status` 改成 0、`last_book_id` 是这本的清空，`cb_city_stat` 整本减掉，删 `cb_remind_task` 💡 → `cb_feedback` 改成已处理 | |
| 后台处理反馈 | 客服打完电话，写 `cb_feedback` 的处理备注、状态、处理人、处理时间 | |

- **一本族谱只要有人在用，就有人管**：管理员退出、注销前，先在树上选一位已认领、在世的家人接着管 ✅，没有别人的就空着
- **`is_admin` 只有一种情况会留着 1 却不算数**：管理员被标成已故，留着是为了标错了能还给他。退出、被退回、被删、注销，都当场改成 0，不然他回来时会有两个管理员
- 后台改 `cb_book`、`cb_book_person`，`updated_by` 不动：它存的是用户，不是后台账号
- 页面上「谁记的、谁改的」，那一位的 `user_id` 是空的就显示「家人」（需求 5.29），不用去改每一条记录：记过东西的人一定认领过，`user_id` 空了，就是注销了、认错被退回了，或者被删了
- 删人以后他的账本、香火留在库里，页面上进不去

## 10. 不存的

| 什么 | 为什么 |
|---|---|
| 称呼、第几世、排行、默认头像、没填字辈表时的字辈 | 前端按关系现算 |
| 邀请的卡片 | 信息和过期日期在签名的链接里；对方填的名字不存，核对过的签在看树的凭证里 |
| 订阅消息还能发几条、二期识别文字还剩几次 | 微信记着，用完会返回错误 |
| 注册用户的姓名 | 树上那一行就有 |
| 爱人家是哪本 | 他自己在的另一本就是 |
| 示例族谱、小程序码、省市县乡镇名单、姓氏的来历 | 内容固定，写死在前端，不进库 |
| 应季入口（过年的灯笼） | 一期只有小程序，图标、文字、日期都写在前端包里 ✅，要换就改前端、发新版；后台能配的那张表下个版本再建 |
| 口号轮到第几条 | 只跟这台手机有关，存在手机上 |

## 11. 年后要做的，怎么加

| 功能 | 到时候 |
|---|---|
| 做书、打印、订单 | 新建订单、订单快照两张表 |
| 白事登记 | 新建一张表 |
| 后台配应季入口（下个版本） | 新建一张表：文字、图标、点了去哪、历法、哪天挂、哪天撤、启用 |
| 合并族谱 | 改 `cb_book_person.book_id`，两边的 `gen` 对齐 |
| 多个管理员 | 不用改表：允许几个人的 `is_admin` 同时是 1 |
| 再娶 | 去掉 `uk_spouse`，几位配偶指向同一个人 |
| 过继、入赘 | `cb_book_person` 加字段 |
| App | 接微信登录时 `cb_user` 加 `unionid` |

## 附：需求逐条对照

| 需求 | 用到的表 |
|---|---|
| 5.1 账号与身份 | `cb_user`、`cb_book_person` |
| 5.2 建谱与录入 | `cb_book`、`cb_book_person`、`cb_image_check` |
| 5.3 看图 | `cb_book_person`、`cb_user.settings` |
| 5.4 称呼 | 现算 |
| 5.5 邀请与认领 | `cb_book_person`，管理员看 `is_admin` |
| 5.6 编辑、删除、修改记录 | `cb_book_person`、`cb_book_log` |
| 5.7 合并 | 年后 |
| 5.8 导出和打印 | 大单页前端生成；其他年后 |
| 5.9 照片、生平、老谱 | `cb_book_person`、`cb_image_check`；老谱二期用 `cb_book.old_pages` |
| 5.10 堂号、字辈、迁徙 | `cb_book` |
| 5.11 提醒 | `cb_remind_task`、`cb_user.settings` |
| 5.12 动态 | `cb_book_log`、`cb_book_person.pending`；生日、忌日、节日卡片现算 |
| 5.13 隐私 | 前端控制 |
| 5.14 墓地 | `cb_book_person.grave` |
| 5.15 白事登记 | 年后 |
| 5.16 打赏 | `cb_tip_order` |
| 5.17 意见反馈 | `cb_feedback` |
| 5.18 「我的」 | 汇总上面各表，记了几笔查 `cb_ledger_entry` |
| 5.19 女儿的子女 | `cb_book_person`，`kind` 为 3 |
| 5.20 关于我们 | `cb_city_stat` |
| 5.21 我的订单 | 年后 |
| 5.22 推荐给朋友 | 示例族谱是文件，不建表 |
| 5.23 应季入口 | 写在前端包里，不建表 |
| 5.24 拜年称呼表 | 现算 |
| 5.25 祠堂 | `cb_book_person.is_hall_open`、`cb_offering`；义捐在 `cb_ledger`、`cb_ledger_entry` |
| 5.26 发给家人的图和话 | 前端生成 |
| 5.27 姓氏的来历 | 固定内容；自家迁徙用 `cb_book.moves` |
| 5.28 账本 | `cb_ledger`、`cb_ledger_entry`、`cb_book_person.marry_date`；拍照记账二期用 `cb_ledger.images` |
| 5.29 注销账号 | 见第 9 节 |
| 5.30 举报 | `cb_feedback` |
| 5.31 换手机号 | `cb_user`、`cb_book_person` |
| 5.32 后台 | `cb_image_check`、`cb_feedback`、`cb_city_stat`；账号和日志用框架自带的 |
| 第 9 节 进入页 | `cb_city_stat`、`cb_user.last_book_id` |
