# E2E 测试（Playwright）

> 前台 + 后台关键功能页的端到端覆盖，使用真实后端 + Playwright Chromium。

## 目录结构

```
e2e/
├── fixtures/
│   └── auth.ts                        # 测试账号、登录/登出/双会话工具、带鉴权的 apiWrite
│
│   # —— 按阶段的主覆盖 ——
├── phase-1-foundation.spec.ts         # Phase1：用户注册/登录、个人主页、宠物档案、寻宠启事（含联系方式脱敏）、后台基础
├── phase-2-content.spec.ts            # Phase2：动态列表/发布、评论、点赞、收藏、动态管理、可见范围 D5、话题关联 D3、@用户 D4、分享 I5、举报 I6
├── phase-3-social.spec.ts             # Phase3：关注/拉黑双向屏蔽、私信权限/限制、通知 N1-N8、积分等级
├── phase-4-discovery.spec.ts          # Phase4：推荐流筛选、话题广场/分类/创建 T5、全局搜索 S1-S6、分类浏览 C1-C4、热门排行榜
├── phase-5-admin.spec.ts              # Phase5：领养中心、活动中心（报名/作品/投票/评选 A6/线下 A7）、后台管理、角色权限
│
│   # —— 补充覆盖（见 docs/specs/e2e-coverage-audit.md）——
├── phase-1-supplement.spec.ts         # 注册校验 V-U1、设置保存闭环 V-U6/U7/U8、宠物档案主流程 V-P1/P2/P3
├── phase-2-supplement.spec.ts         # 草稿箱闭环 V-D8、视频/话题/定位编辑 V-D2/D3/D6、删除动态闭环 V-I7
├── phase-3-supplement.spec.ts         # 跨账号通知生成 V-N1/N2/N3/N4-03、拉黑屏蔽 V-F7-05、私信门禁 V-M1-03、通知设置 V-N8、等级积分 V-L1/L2/L4、私信纵深 V-M6/M7/M9
├── phase-4-supplement.spec.ts         # 列表翻页加载 V-R2、话题创建门禁/提交 V-T5
├── phase-5-supplement.spec.ts         # 活动报名/作品/投票结果断言 V-A3/A4/A5、领养发布与申请闭环 V-A8
└── phase-6-incremental.spec.ts        # 增量功能覆盖：R5 私密宠物越权、R2 寻宠分享面板、M3/M4 私信图片·语音入口、M8 聊天记录搜索入口

playwright.config.ts                   # Playwright 配置
tsconfig.e2e.json                      # E2E 专用 tsconfig
```

## 前置条件

1. **后端服务运行中**（默认 `localhost:8083`，可执行 `cd server && go run cmd/main.go`）
2. **MySQL 已初始化**（已执行 `server/sql/init/create.sql`，开发/E2E 另执行 `server/sql/incremental/20260724100000_seed_dev_data.sql`，详见 `server/sql/README.md`）
3. **已下载 Chromium**：`pnpm exec playwright install chromium`
4. **前端 dev server 运行中**（默认 `localhost:3000`，见 `front/vite.config.ts`）：`pnpm dev`

> 也可在 `playwright.config.ts` 中开启 `webServer` 自动启动 dev server。

## 常用命令

| 命令 | 用途 |
|------|------|
| `pnpm test:e2e` | 运行全部 E2E 用例 |
| `pnpm test:e2e phase-1-foundation.spec.ts` | 运行指定阶段 |
| `pnpm test:e2e --ui` | Playwright UI 调试 |
| `pnpm test:e2e --headed` | 弹窗可见模式 |
| `pnpm test:e2e:report` | 打开 HTML 报告 |

## 测试数据

| 端 | 账号 | 密码 |
|----|------|------|
| 前台 | `13800138001` | `user123456` |
| 前台 | `13800138002` | `user123456` |
| 后台 | `admin` | `admin123` |
| 后台 | `content_admin` | `admin123` |
| 后台 | `data_admin` | `admin123` |
| 后台 | `service` | `admin123` |

修改请到 [e2e/fixtures/auth.ts](./fixtures/auth.ts)。

> 后台账号密码见 `server/sql/init/create.sql`（`admin123`）。前台测试账号密码见 `server/sql/incremental/20260724100000_seed_dev_data.sql`（`user123456`）。

## 用例覆盖（按阶段）

| 阶段 | 文件 | 用例数 | 说明 |
|------|------|--------|------|
| Phase1 基础搭建 | `phase-1-foundation.spec.ts` | 36 | 用户注册/登录（不含其它方式登录深化）、个人主页、宠物档案、寻宠启事（含多图上传/联系方式脱敏 §4.11）、前后台页签标题、后台基础登录/设置 |
| Phase2 内容互动 | `phase-2-content.spec.ts` | 24 | 动态列表/发布、评论、点赞、收藏、编辑/删除动态、定时发布（含定时帖切「立即」回归 V-D7-04）、草稿/收藏列表、可见范围三档 D5（§4.6）、话题关联 D3、@用户 D4、分享 I5、举报 I6 |
| Phase3 社交功能 | `phase-3-social.spec.ts` | 21 | 关注/取消关注、关注/粉丝/拉黑列表、互关标识、悄悄关注、拉黑双向屏蔽 F7（§4.2）、私信权限/拉黑限制 M1-03/04（§4.7）、通知 N1-N8、积分/等级 |
| Phase4 内容发现 | `phase-4-discovery.spec.ts` | 26 | 推荐流筛选、话题广场/热门话题跳转/参与/分享、分类/创建 T5（§4.3 Lv5+）、全局搜索 S1-S6、分类浏览 C1-C4（§4.13）、热门排行榜（日/周/月） |
| Phase5 活动与管理 | `phase-5-admin.spec.ts` | 51 | 领养中心、活动中心、后台活动运营（列表/筛选/发布/报名审核）、广告位可选创建、日志双日期筛选、审核配置开关、驾驶舱报名深链、角色权限 |
| **小计（主覆盖）** | | **158** | |
| Phase1 补充 | `phase-1-supplement.spec.ts` | 9 | 注册表单校验（密码一致/验证码必填）、昵称保存落库、私信权限保存与恢复、改密校验、宠物创建/编辑/相册上传/成长记录 |
| Phase2 补充 | `phase-2-supplement.spec.ts` | 7 | 存草稿→草稿箱可见→续编→发布、视频选择预览与移除、关联话题并发布、设置定位并发布、带坐标详情站内地图预览（V-D6-03）、删除动态后不可访问 |
| Phase3 补充 | `phase-3-supplement.spec.ts` | 13 | 点赞/评论/@ 通知生成、悄悄关注不通知、拉黑后动态屏蔽、仅粉丝私信门禁、通知开关保存与持久化、等级/积分记录/等级权益、私信未读清零/撤回/删除会话 |
| Phase4 补充 | `phase-4-supplement.spec.ts` | 2 | 动态列表翻页加载、话题创建（Lv5+ 门禁提示或提交成功） |
| Phase5 补充 | `phase-5-supplement.spec.ts` | 5 | 活动报名结果断言、提交作品结果断言、投票结果断言、发布领养、申请领养 |
| Phase6 增量功能 | `phase-6-incremental.spec.ts` | 4 | R5 私密宠物越权、R2 寻宠分享面板、M3/M4 私信图片·语音入口、M8 聊天记录搜索入口 |
| **合计** | | **198** | |

> 用例数按 `CI=1 playwright test --list` 实测（2026-12-08）：**198 条**；不含 `test.skip(true, ...)` 空壳（已全部移除，见下节）。
>
> **2026-12-08 新增回归**：`V-D7-04` 覆盖「编辑定时帖切『立即』后应直接发布」。当前后端 `UpdatePost` 对空 `publishAt` 不修改定时状态，该用例**预期失败**，用于锁定缺口；后端修复后应转绿，不要改断言或跳过。
>
> **跨账号场景落地进度**：跨账号用例已全部启用真实双会话（`dualSessions` + `actor.request` 触发 + viewer 侧 UI 验证）。2026-11-11 执行中 N1-01 / N2-01 / F7-05 / M1-03 通过，N3-01 / N4-03 失败待复核（见 `docs/specs/index.md` §1.1）。
>
> **今日补全（不含其它方式登录）**：寻宠多图上传、话题参与/热门话题跳转、前后台页签标题、活动运营列表/筛选/发布/报名审核、报名待办深链、广告创建选广告位、日志双日期、审核配置开关。

> **2026-10-16 补充覆盖**：按 [e2e-coverage-audit.md](../../docs/specs/e2e-coverage-audit.md) 的建议新增 5 个 supplement 文件（35 例），补齐此前只有"页面可达"或纯 skip 的主流程：宠物创建/编辑/相册/成长记录、设置保存闭环、草稿箱闭环、动态删除闭环、跨账号通知生成（N1/N2/N3/N4-03）、拉黑双向屏蔽、仅粉丝私信门禁、通知开关持久化、等级积分、私信未读/撤回/删除会话、列表翻页、话题创建门禁、活动报名/作品/投票结果断言、领养发布与申请。
>
> **待补用例（2026-11-11 复核更正）**：M3 图片消息、M4 语音消息、M8 消息搜索 —— 前端 UI **已上线**（`components/chat/chatComposer.tsx` 接入 `hooks/useVoiceRecorder.ts`、`pages/social/chatPage.tsx` 接入 `ChatSearchBar` 与高亮定位），此前「`chatPage` 无对应 UI」的结论已过时；**本轮已由 `phase-6-incremental.spec.ts` 补齐 UI 级用例（M3/M4/M8 入口断言）**，不再属于缺口。

## 最近一次全量执行（2026-11-11）

`CI=1 playwright test --reporter=list --workers=2 --retries=0`：**192 条 → 154 通过 / 14 失败 / 24 跳过**（7.2min）。
前置服务：前端 `:3000`、后端 `:8083`、MySQL `:3306`。失败归因与 `verify.md` 回填状态见 [docs/specs/index.md](../../docs/specs/index.md) §1.1。

> **2026-11-11 用例层修复（待实跑确认）**：14 条历史失败 + phase-6 的 R5/R2 问题，经复查**全部为测试用例自身的选择器/流程缺陷，零功能缺陷**，已在用例层修复（见 [e2e-remediation-report-2026-11-11.md](../../docs/specs/e2e-remediation-report-2026-11-11.md)）。同期新增 `phase-6-incremental.spec.ts`（4 条），用例总数 **192 → 196**。修复文件均通过 TypeScript 类型校验；**全量实跑为最终确认闸门**，需在具备 MySQL + Go 后端的环境执行。

## 注意事项

- **真实后端**：依赖后端服务 + MySQL 运行，缺一会失败
- **幂等性**：发布动态等写操作会向数据库添加记录，请按需重置 seed
- **CI 加速**：通过 `CI=1 pnpm test:e2e` 启用单 worker + 失败重试 1 次
- **skip 兼容**：当数据为空时（如领养列表）会自动 skip 依赖数据的用例

## 不在 E2E 覆盖的用例

有些验收点需要连续请求触发阈值、或需要特定等级/角色的账号，在 E2E 里复现等于在
测后端逻辑，改由单测覆盖。这些用例原先以 `test.skip(true, ...)` 空壳留在 spec 里，
已全部移除 —— 空壳用例只会让报告多一些「跳过」，既不失败也不验证任何东西。

| 用例 | 不覆盖的原因 | 实际覆盖位置 |
| --- | --- | --- |
| V-U1-05 验证码获取频率限制 | 需连续请求触发限流阈值 | `server/tests/redis_cache_test.go`（`AllowSendCode` → `ErrSendTooFrequent`）、`server/tests/user_service_test.go` |
| V-R4-05 协同过滤推荐 | 需多用户历史行为才能形成推荐差异，seed 数据无法稳定构造 | `server/tests/discovery_service_test.go`（`TestDiscoveryServiceRecommendPosts`） |
| V-T5-02 话题名称重复校验 | 创建话题需 Lv5+ 账号；用例内按当前等级动态跳过 | 待 Lv5+ 测试账号就绪后补 |
| V-A8-09 领养后续跟进记录 | 后台没有领养管理页（`/admin/adopts` 未注册路由，命中后台 404 兜底） | 功能本身见 `docs/roadmap.md` R6 |

跨账号用例（点赞 / 评论 / @ / 关注通知、拉黑双向屏蔽、私信权限）不再单列占位：
`phase-3-supplement.spec.ts` 用 `dualSessions()` 起两个独立 context 实现，范式是
「actor 调接口触发 + viewer 用 UI 验证」。

`test.skip(条件, 原因)` 这种**按数据现状跳过**（如「拉黑列表为空」）仍然保留，
它是对环境的自适应，不是占位。

另外 `server/tests/front_routes_contract_test.go` 会静态比对 `page.goto()` 的目标
与 `src/router/index.tsx` 的注册路由：写到不存在的页面会直接让后端测试失败，
不再依赖「后台 404 兜底页看起来也能渲染」。
