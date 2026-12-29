# 大家族谱 · 后台框架

> 26.12.29 · 26.12.27 已选定 cool-admin ✅，数据取自当天的 GitHub 源码和 issue；26.12.29 补上删图片

## 1. 选型

| | 后端 [cool-admin-midway](https://github.com/cool-team-official/cool-admin-midway) | 前端 [cool-admin-vue](https://github.com/cool-team-official/cool-admin-vue) |
|---|---|---|
| 版本 | 8.0.0 | 8.x |
| 技术栈 | Node + TypeScript + Midway（Koa）+ TypeORM + MySQL | Vue 3 + Element Plus + Vite |
| 协议 | MIT | MIT |
| 最近提交 | 2026-07-17 | 2025-12-17 |

**选它的理由**：与既定技术栈一致；权限、菜单、操作日志都是现成的；默认用文件缓存，不依赖 Redis。

**代价**：上游更新慢，安全 issue 长期未处理。因此代码拷进 `cb-admin` 自己维护，不等上游修。

未选：nest-admin（无操作日志，依赖 Redis）、soybean-admin-nestjs（按 PostgreSQL 写）、RuoYi（Java 体系）。

## 2. 复用与自研

| 复用 | 自研 |
|---|---|
| 用户、角色、菜单、按钮权限、部门 | 内容审核、个人信息处理、反馈处理、数据统计 |
| 操作日志 | TOTP 登录 |
| 字典、参数、图形验证码 | |

- 保留模块：`base`、`dict`
- 移除模块：`plugin`、`user`、`task`、`space`、`recycle`、`demo`、`swagger`。`base` 的上传接口依赖 `plugin`，一期后台没有要上传的图片，一起去掉
- 删违规图片、清资料时要删图片文件，用官方的 [COS-SDK](https://developers.weixin.qq.com/miniprogram/dev/wxcloudservice/wxcloudrun/src/development/storage/service/cos-sdk.html) 直接删，属于自研的运营模块；下个版本后台配应季入口要上传时，也用它
- 框架自带两个每天跑的清理任务，都不要：`recycle` 清回收站，随模块去掉；`base/job/log.ts` 会定期删操作日志，关掉，操作日志一直留着。全系统只有 `cb-server` 里发提醒的那一个 job ✅
- 框架自带的表和业务表放在同一个数据库 ✅，靠表名前缀区分；`cb-admin` 用自己的 MySQL 账号访问

## 3. 安全

**必做三项** ✅（首次部署前）

| 项 | 说明 |
|---|---|
| 更换 JWT 密钥 | 从环境变量读取，缺失或仍是默认值时拒绝启动。[伪造令牌](https://github.com/cool-team-official/cool-admin-midway/issues/240)不经过登录，TOTP 拦不住，只能靠密钥 |
| TOTP 登录 | 密码和动态码都通过才签发令牌；动态码连续输错即锁定 |
| 移除不用的模块 | 见第 2 节。`plugin`（执行上传的代码）、`user`（短信登录可暴力破解）的漏洞随模块一起去掉 |

**不单独处理**：无盐 MD5、初始弱密码、操作日志含登录密码、列表排序参数未转义。前三项泄露的只是密码，有 TOTP 时单凭密码登不进来；最后一项要先登录才能利用，使用者只有内部几个人。

## 4. 部署

- 单容器：前端静态文件 + API，min 0 / max 1，不需要 Redis
- 0.25 核 / 0.5 GB，按每天运行约 2.5 小时算，每月约 2 元
- 缓存存在容器内，停机后丢失，需要重新登录或刷新令牌
- 生产配置默认不自动建表，表结构用 SQL 脚本维护
