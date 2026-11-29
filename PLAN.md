# Implementation Plan — Personal Art Studio MVP

## 0.7 重构为 Next.js 服务端渲染（已执行）

> 取代 0.3–0.6 的 SPA / Vite-SSR / Nest 方案。决策依据见 `ARCHITECTURE.md`。

| 项 | 内容 |
| --- | --- |
| 技术栈 | Next.js 14 App Router + React Server Components；全量 TypeScript（页面、动作、领域、数据均为 TS/TSX） |
| 分层 | `app/`（路由与页面）→ `application/`（用例：目录、定价、SEO）→ `domain/`（实体、参数、格式化）→ `infrastructure/`（目录数据、渲染器、会话、生成器） |
| 无 SPA | 页面全部服务端输出；仅 3 个 client island（对比滑块、语言切换、水合标记）；表单走 Server Action + redirect |
| 多语言 | 英文在 `/`，中文在 `/zh`；middleware 重写到 `/[locale]`；`html lang`、canonical、hreflang 按请求生成 |
| 状态 | `pas_sid` 会话 cookie + 内存 SessionState（草稿 + 购物车）；订单按 reference 存内存；上传写入 `public/uploads` |
| 作品渲染 | 服务端输出 CSS 调色 + 底色 + 颗粒 + 暗角，文字创作输出确定性 SVG |
| 测试 | vitest 20 条（定价、字典键/占位符一致性、生成器确定性）；HTTP smoke；Puppeteer 端到端（工坊 → 商品 → 购物车 → 结算 → 订单 + 语言切换） |
| 已修复 | 加购后购物车为空：Next 会重复加载模块导致会话 Map 不是同一个，状态改为挂在 `globalThis` |

遗留：无账号/支付/邮件；状态在内存，重启即清空；`legacy/` 为旧实现归档，可删除。


> 依据：`PRD.md`（产品需求）+ `AGENTS.md`（开发规范）
> 目标：交付可运行、可演示的前端 MVP，覆盖 PRD §13.4 的 18 步验收流程。

## 0. 状态（本轮已执行）

| 阶段 | 状态 |
| --- | --- |
| M0 脚手架、路由、设计系统 | ✅ |
| M1 领域模型、数据、Mock 服务、stores | ✅ |
| M2 首页 / Gallery / Our Story | ✅ |
| M3 Create Studio 七步全流程 | ✅ |
| M4 Shop / 商品详情 / 商品预览 | ✅ |
| M5 Cart / Checkout / Order Success / My Creations | ✅ |
| M6 响应式、状态覆盖、`tsc` + `build` + jsdom 渲染冒烟 | ✅（另有无头 Chrome 全流程 E2E：16 个断言覆盖 PRD §13.4 十八步） |

验证命令：`npm run check`（typecheck → unit test → build → smoke，空/已填充两种浏览器状态）、`npm run e2e`（真实浏览器全流程）。

## 0.5 服务端渲染与 Nest 服务（已执行）

| 项 | 内容 |
| --- | --- |
| 服务端 | NestJS 10（`server/`，tsc 编译为 CommonJS → `dist/server`）：`SsrModule` 负责渲染，`ApiModule` 提供 `/api/health`、`/api/meta` 作为后续账号/订单/支付的接入点 |
| 渲染管线 | Vite 双产物：`dist/client`（浏览器）+ `dist/ssr/entry-server.js`（ESM，由 CommonJS 服务端运行时 `import()` 载入）；开发态用 Vite middleware 走 `ssrLoadModule` |
| 路由与语言 | 语言进入 URL：`/` 英文、`/zh` 中文；静态资源、`/api`、SSR catch-all 的注册顺序固定；`<html lang>` 按请求设置 |
| SEO | 每个路由注入 title、description、canonical、`hreflang`（en-GB / zh-CN / x-default）与 OG 标签（`src/app/meta.ts`） |
| 水合 | 持久化 store 使用 `skipHydration`，在 hydration 提交后回放并 `markHydrated()`；`/account` 重定向与 `/create` 新建草稿都等待该标记，避免首帧不一致 |
| 脚本 | `dev:ssr`（Nest + Vite middleware）、`build`（client + ssr + server）、`start`；`scripts/ssr-check.mjs` 校验 SSR HTML、客户端导航、语言切换与「无 hydration 警告」 |

## 0.4 国际化（已执行）

| 项 | 内容 |
| --- | --- |
| 架构 | 扁平类型化字典（`en.ts` 为源，`zh.ts` 以 `Record<keyof typeof en, string>` 约束），Provider + `useI18n()`，支持 `{placeholder}` 插值，`<html lang>` 同步，选择持久化，首次访问跟随浏览器语言 |
| 覆盖面 | 导航/页脚、首页、作品集与详情、商店与商品、工坊七步、购物车/结算/成功页、我的作品、账户/登录、分享页、404、关于页、Toast 与表单校验、AI 修改摘要与印制检查 |
| 数据本地化 | 商品（名称/简介/详情/材质/工期/规格与画框）、四种艺术方向、八件画廊作品的标题与故事，均在 `src/i18n/content.ts` 以 id 覆盖 |
| 格式与排版 | 金额走 `Intl`（GBP 不变）、日期随语言切换；中文标题单独设定行高、字距与 CJK 字体回退（宋体优先） |
| 测试 | 字典键对齐/占位符一致性/插值 8 条单测；smoke 增加中文模式（4 条路由）；E2E 增加语言切换断言 |

## 0.3 设计与体验重做（已执行）

重做原因：第一版虽然功能完整，但视觉停留在线框级（程序化模糊色块 + 通用布局），缺少艺术品牌的说服力。

| 项 | 内容 |
| --- | --- |
| 真实素材 | 从 Wikimedia Commons 拉取 9 幅公有领域绘画（脚本 `scripts/fetch-art.ps1`，含作者/许可元数据），统一压到 1200px；首页、Gallery、商品、分享页全部改用真实画作，并逐张署名 |
| 字体 | 本地打包 Fraunces（展示衬线）+ Inter（界面），替换系统字体栈 |
| 版式 | 12 栏编辑式网格：Hero 标题分三行、图片出血到视口右缘、编号章节（Nº 01–05）、细线分隔、去掉卡片与圆角 |
| 色彩 | 纸色 #F3EEE3 + 纸张颗粒、墨色 #16140F、赭红 #96482D 仅作强调 |
| 前后对比 | 新增 `CompareSlider`：可拖拽/键盘操作，左原图（去色）右作品（上色），用于首页与作品详情 |
| 组件语汇 | 方形大写按钮、下划线表单、文字型筛选（chip）、版本缩略条、编辑式订单时间线 |
| 细节修正 | Toast 移到右上角（原本遮挡 Continue 按钮导致流程卡死，属于真实可用性 bug）；移动端页头收敛；作品卡满版；落款移到画框卡纸下 |

验证：`npm run check`、`npm run e2e`（22 条断言）全绿；截图见 `shots/*-full.png`。

## 0.2 第三轮迭代（已执行）

| 项 | 内容 | 验证 |
| --- | --- | --- |
| Mock 账号 | `AuthService` 接口 + 本地实现（`pas.users.v1` / `pas.session.v1`），登录/注册页、账户页、页头入口；注册时把游客作品迁移到新账号 | E2E 第 20 步 |
| 作品分享 | 把标题/风格/参数/故事编码进 URL（`/s/:token`），不含照片；确认页与 My Creations 可复制链接，剪贴板失败时降级为可选文本框 | E2E 第 21-22 步 |
| 订单跟踪 | 按时间推导 demo 状态（Confirmed → In production → Dispatched），订单卡展示三步时间线 | 单测 4 条 |
| Shop 交互 | 关键词搜索 + 排序（推荐/价格升降/名称），空结果可一键清空筛选 | 浏览器截图 |
| 视觉修正 | 商品卡改为满版作品图；`demo-note` 徽章不再被压成圆形；分享/下载按钮位置 | 截图 |

测试总数：36 条单元测试；E2E 22 条断言。

## 0.1 第二轮迭代（已执行）

| 项 | 内容 | 验证 |
| --- | --- | --- |
| 数字作品导出 | 把场景生成抽到 `services/artwork/scene.ts`，SVG 与 Canvas 共用；`services/artwork/render.ts` 合成照片滤镜、纸纹、暗角、落款，输出 1200×1500 PNG，文件名带 `-demo-preview` | E2E 第 19 步实际下载成功 |
| Demo 订单历史 | 下单后写入 `pas.orders.v1`（最多 20 条），My Creations 内呈现，明确标注 demo | E2E 第 17 步 |
| 单元测试 | 引入 vitest：定价/运费/合计、Mock AI 确定性及修改关键词映射、场景确定性、金额格式化，共 27 条 | `npm run test` |
| 无障碍与细节 | 步骤切换聚焦标题并回顶、对话自动滚到底、表单错误 `aria-describedby`、删除对话框 Esc 与默认聚焦、`aria-current="step"`、按路由更新 `document.title` | typecheck + smoke |

---

## 1. 现状与约束

| 项 | 现状 |
| --- | --- |
| 代码库 | 空仓库，仅有 `PRD.md` / `AGENTS.md` |
| 运行时 | Node v22.22.2 / npm 10.9.7 / pnpm 可用 |
| 后端 / AI / 支付 | 均无；按 AGENTS.md §2.4 用 Mock Service 实现，接口保持可替换 |
| 素材 | 无真实图片与客户案例；使用程序化生成的 Demo Artwork，界面明确标注 |
| 市场 | 英国，GBP，公开文案英文 |

---

## 2. 技术决策

| 决策 | 选择 | 理由 |
| --- | --- | --- |
| 框架 | React 18 + TypeScript(strict) + Vite | AGENTS.md §3.1 空仓库首选 |
| 路由 | React Router 6（`BrowserRouter`） | 与 PRD 第六章路由表一致 |
| 状态 | Zustand + `persist` 中间件 | 轻量；创作项目 / 购物车需跨路由存活 |
| UI 库 | **不引入 Ant Design**，自建轻组件 + CSS 变量 | antd 默认视觉为通用 SaaS 风，与 PRD §5.2 与 AGENTS.md §4.1 冲突；改造成本高于自建。属可逆决策，后续可替换 |
| 样式 | 原生 CSS + design tokens（`src/styles/tokens.css`） | AGENTS.md §4.2 / §4.4 要求集中定义颜色与间距 |
| 图片 | 用户照片（客户端压缩）+ 程序化抽象画 | 无外部素材可用；全部标注 Demo |
| 持久化 | localStorage（创作项目、购物车） | AGENTS.md §8.3 原型阶段方案 |
| 支付 | Demo Checkout，订单标记 `demo` | PRD §7.6：不得伪造真实支付成功 |

### 2.1 Mock 服务边界

```text
services/ai/ai-art.service.ts        ← 接口（UI 只依赖它）
services/ai/mock-ai-art.service.ts   ← 当前实现：确定性伪随机，可复现
services/order/order.service.ts      ← 接口 + Demo 实现
```
真实实现落地时只需替换 `services/ai/index.ts` 的工厂导出，UI 与状态层不动。

### 2.2 作品生成的 Mock 策略（可演示、可复现）

- 版本 = 用户素材 + 艺术风格参数 + 修改参数（暖度 / 颗粒 / 暗角 / 饱和度 / 明度 / 背景色 / 构图位移）。
- 用户照片经 CSS 滤镜链 + 纹理叠加产出「油画 / 插画 / 复古 / 水彩」四种可辨识效果。
- 无照片（"Start with an Idea"）时，按 prompt 哈希生成确定性抽象构图。
- 自然语言修改按关键词映射到参数（warmer / minimal / vintage / background / date…），无法识别时按文本哈希做可复现的微调；每次修改生成**新版本**，不覆盖。

---

## 3. 里程碑

| 阶段 | 内容 | 完成标志 |
| --- | --- | --- |
| **M0** | 脚手架、路由、布局、design tokens、基础组件 | 空壳站点可 `build` 通过 |
| **M1** | 领域模型、商品/画廊数据、AI+订单 Mock、pricing、stores | 类型全闭环，无 `any` |
| **M2** | Home、Gallery(+详情)、Our Story | 品牌面可浏览，CTA 通向创作 |
| **M3** | Create Studio 全流程（起点→故事→风格→生成→共创→确认→商品化） | 可产出多版本作品并进入商品选择 |
| **M4** | Shop、Product Detail、商品预览（画框/画布/画册） | 作品可套用到商品并看到效果与价格 |
| **M5** | Cart、Checkout、Order Success、My Creations | 完整下单闭环，作品与商品关联不被丢失 |
| **M6** | 响应式（1440/1280/768/390/360）、状态覆盖、`tsc` + `build`、验收演练 | PRD §13.4 十八步全部可走通 |

---

## 4. 目录与文件

```text
src/
├── app/            App.tsx（路由表）、layout
├── components/     common/（Button, Section, Field, Toast, EmptyState, Modal）
│                   artwork/（ArtworkImage, GenerativeArt, StyleThumb, VersionStrip）
│                   product/（ProductCard, ProductPreview, PriceTag）
├── features/       home/ create/ gallery/ shop/ cart/ checkout/ my-creations/ our-story/
├── services/       ai/ order/ storage/ pricing/
├── stores/         creation.store.ts, cart.store.ts, toast.store.ts
├── types/          domain.ts
├── data/           products.ts, gallery.ts, styles.ts
└── styles/         tokens.css, base.css, components.css
```

创作页拆分：`CreateStudioPage`（步进器 + 状态编排）+ `steps/Step1Start … Step7Productize`。

---

## 5. 领域模型（要点）

```ts
ArtworkStyle = 'classic-painting' | 'minimalist-illustration' | 'vintage-editorial' | 'watercolor'
CreationStatus = 'draft' | 'generating' | 'editing' | 'completed'
CreationProject { id, title, materials[], story?, idea?, style?, versions[], selectedVersionId?, status, createdAt, updatedAt }
ArtworkVersion { id, params, sourceImage?, parentVersionId?, promptSummary?, createdAt }
Product { id, slug, name, category, basePrice, currency:'GBP', images[], variants[], supportsPersonalization }
CartItem { id, productId, variantId, creationId?, artworkVersionId?, quantity, unitPrice }
```

价格以整数便士（pence）存储，避免浮点误差（AGENTS.md §7.1 / §7.3）。

---

## 6. 验收对照（PRD §13.4）

| # | 验收动作 | 承载位置 |
| --- | --- | --- |
| 1-2 | 访问首页 → 进入 Create Studio | `/` Hero CTA → `/create` |
| 3-6 | 上传照片 → 输入故事 → 选风格 → 触发生成 | Step1 / Step2 / Step3 / Step4 |
| 7-8 | 展示多方案 → 选择一个 | Step4 方案网格 |
| 9-11 | 自然语言修改 → 新版本 → 比较回退 | Step5 对话 + VersionStrip |
| 12-15 | 确认作品 → 选商品 → 看商品效果 → 选规格 | Step6 → Step7 / `/shop/:slug` |
| 16-17 | 加购 → 结算 | `/cart` → `/checkout` |
| 18 | My Creations 可查看作品 | `/my-creations` |

---

## 7. 可逆假设（未在 PRD 中明确）

1. 品牌名未定（PRD §5.3）：统一从 `src/data/site.ts` 读取 `STUDIO_NAME`，默认 `Atelier`，全站不硬编码。
2. 无真实 SKU 与供应商：商品与价格均为演示数据，标注 `Demo`。
3. 账户系统属 P1：My Creations 以本地项目列表呈现，不实现登录。
4. 邮件通知、真实支付、多语言属 P1：预留接口位置，不实现。
