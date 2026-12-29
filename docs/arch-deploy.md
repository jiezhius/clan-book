# 大家族谱 · 部署架构

> 26.12.29 · 26.12.27 已定稿 ✅，26.12.29 整体核对时有改动　　✅ 已定　💡 建议
> [技术架构](arch-tech.md) · [业务架构](arch-business.md)

![部署架构图](arch/deploy.svg)

## 1. 部署单元

| 单元 | 载体 | 实例 | 网络 | |
|---|---|---|---|---|
| `cb-server` | 微信云托管 | min 1，自动扩缩容 | 关闭公网，仅 callContainer | ✅ |
| `cb-admin` | 微信云托管 | min 0，按需启动 | 公网，用云托管自带的域名 | ✅ |
| `cb-website` | 二期 | — | — | 二期 |
| `app` | 微信小程序 | — | — | ✅ |

`cb-server`、`cb-admin` 都是 0.25 核 / 0.5 GB 起步 ✅，不需要 Redis。

## 2. 数据与外部依赖

| 依赖 | 访问方 | 约束 |
|---|---|---|
| MySQL 8.0 | `cb-server`、`cb-admin` | 共用一个数据库，两个服务各用一个账号 ✅ |
| 对象存储 | 小程序直传；库里存路径，前端拼上固定域名直接显示；删文件由 `cb-server`、`cb-admin` 各自用 [COS-SDK](https://developers.weixin.qq.com/miniprogram/dev/wxcloudservice/wxcloudrun/src/development/storage/service/cos-sdk.html) 直接删 | 控制台选平台预设的「所有用户可读、仅文件创建者可写」✅，不另外开发；文件名用随机串 |
| 微信开放接口 | `cb-server`；`cb-admin` 只用它取对象存储的临时密钥 | 云调用免 token；异步回调只能配一个服务，定为 `cb-server` |
| 文字识别（OCR，二期） | `cb-server` | 老谱、礼簿都用，走微信[通用印刷体识别](https://developers.weixin.qq.com/miniprogram/dev/server/API/img-ocr/ocr/api_commocr.html) ✅：单张小于 2 MB，免费 100 次/天，超出在微信服务平台购买 |

## 3. 关键决策

- **提醒 job 内置于 `cb-server`** ✅：每天早上执行一次，扫描当天到期的生日、忌日、节日提醒，调订阅消息接口发送；不单独部署，因此 min 实例为 1。多实例时各领各的一批，先更新状态再发送，保证不重发。单次执行超过 1 小时，再用同一份代码拆成单独的服务 💡。全系统只有这一个定时任务
- **后台独立部署** ✅：公网暴露面与用户端 API 隔离
- **单环境、两个分支** ✅：`test` 日常开发，`master` 对应线上；`main` 保留，不参与部署
- **自动部署用云托管自带的** ✅：两个服务的[流水线](https://developers.weixin.qq.com/miniprogram/dev/wxcloudservice/wxcloudrun/src/guide/service/pipeline.html)都绑 `master`，有提交或合并就自动构建并全量发布；`test` 不触发。不自建 CI/CD
- **两个服务不互相调用** ✅：各自直接读写数据库

## 4. 可用性与安全

| 项 | 方案 |
|---|---|
| 备份 | 每日全量，保留 7 天 ✅ |
| 回滚 | 服务版本回退；表结构只增不删，向前兼容 |
| 数据库 | 单可用区，无热备，接受故障期停服；关闭自动暂停 |
| 欠费 | 平台规则：超过 7 天环境被删除，不可恢复 |
| 密钥 | 仅存环境变量，离线另存一份 |
| 后台登录 | 独立账号 + TOTP，操作记日志 ✅ |

## 参考

[callContainer](https://developers.weixin.qq.com/miniprogram/dev/wxcloudservice/wxcloudrun/src/development/call/mini.html) ·
[消息推送](https://developers.weixin.qq.com/miniprogram/dev/wxcloudservice/wxcloudrun/src/guide/weixin/push.html) ·
[开放接口服务](https://developers.weixin.qq.com/miniprogram/dev/wxcloudservice/wxcloudrun/src/guide/weixin/open.html) ·
[MySQL](https://developers.weixin.qq.com/miniprogram/dev/wxcloudservice/wxcloudrun/src/guide/mysql/) ·
[存储权限](https://developers.weixin.qq.com/miniprogram/dev/wxcloudservice/wxcloudrun/src/guide/storage/manage.html) ·
[环境与欠费](https://developers.weixin.qq.com/miniprogram/dev/wxcloudservice/wxcloudrun/src/guide/env/) ·
[自定义域名](https://developers.weixin.qq.com/miniprogram/dev/wxcloudservice/wxcloudrun/src/guide/domain/)
