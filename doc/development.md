# 开发

安装与使用见 [README](../README.zh.md)（英文版 [README.md](../README.md)）；兼容矩阵与真机验证见 [compatibility.md](compatibility.md)；
设计动机见 [architecture.md](architecture.md)。

---

## 1. 目录结构

```
package.json            清单：dsh.bundle.patch / dsh.client / exports（files 只发 lib + patch + README + LICENSE）
cordis.patch.yml        profile 层：插入名为 dsh-save-button 的 loader entry
lib/index.js            Host 半区：注册 /api/download.button
lib/host.adapters.js    Host 版本兼容适配器：workspaceFiles 契约（scopeOf / workspaceRoot）
lib/download.js         Host 纯函数：查询校验、响应头、失败分类、分块字节流
lib/client.js           浏览器半区入口：UI 与下载手势（__ModuleLoader__ bundle，手写，无构建，785 行）
lib/client.adapters.js  浏览器半区同包 chunk：图标代际、slot 适配器、声明树探测（133 行）
test/client-harness.mjs              共享桩：bundle 装载、两代 primitives、声明树、树遍历与文案
test/client.test.mjs                 主流程（走最新 RC 适配器：0.1.7 的 per-file action list）
test/adapter-file-actions-017.test.mjs  0.1.7-rc.* 适配器专属（子 slot 注册、坐标、按钮与下载手势）
test/adapter-chain-015.test.mjs       0.1.5-rc.* 适配器专属（chain 认领、整行卡片、chips、折叠）
test/adapter-workspace-040.test.mjs   0.4.0-rc.* 适配器专属（scopeOf、本地 root、绝对路径、404/409）
test/select-adapter.test.mjs          选择器与图标解析（声明树探测、适配器优先级、三代图标名）
test/host-adapters.test.mjs           Host 适配器选择与 0.1.5–0.3.0 workspaceFiles 契约
test/download.test.mjs                Host 纯函数与流行为
test/host.test.mjs                    Host 路由端到端（伪 Cordis 上下文，含「不接受 path」断言）
test/package.test.mjs                 清单/补丁/模块请求守卫
doc/                                  本目录：架构与决策、兼容性、开发
.script/                              临时脚本（gitignored）：compat/ 静态探针
```

## 2. 跑测试

```sh
npm test        # L0：node --test，Node ≥ 22，无第三方依赖（当前 114 条断言全绿）
```

静态契约探针（无需安装任何版本，直接读 registry/发布物与 `lib/client.adapters.js`）：

```sh
node .script/compat/probe-017.mjs           # 0.1.7-rc.2 的 C6–C8 契约/图标面
node .script/compat/probe-icons-matrix.mjs  # 全部 RC tag 的图标矩阵（10 个 tag）
```

真机规格（真 registry + 生产渲染器）在兼容性工作树里跑，换线与命令见
[compatibility.md 第 10 节](compatibility.md#10-换线操作手册)。

## 3. 改完代码怎么生效

| 改动 | 生效方式 |
|---|---|
| `lib/index.js` / `lib/host.adapters.js` / `lib/download.js`（Host 半区） | 随 Loader 热重组合生效 |
| `lib/client.js` / `lib/client.adapters.js`（浏览器半区） | **刷新页面**。入口与同包 chunk 都由 Host 按 revision 提供，页面不刷新不会重拉；开发 Web GUI 时的 `pnpm run dev:web` 只重编官方 bundle，本包不参与该构建 |
| `cordis.patch.yml` / `package.json` | 重新 `dsh plugin --profile web add <本目录>`（或重启 `dsh web`） |

## 4. 约定

- **零依赖、零构建**：没有 `postinstall`、没有编译步骤。浏览器半区是手写的
  `window.__ModuleLoader__.load({ id, factory })` 包封（与官方 bundle 同格式）。
- **只 `require` 客户端基线模块 + 同包 chunk**：`react`、`@deepseek-ai/dsh-client-ui-primitives` 与
  `./client.adapters.js`。**不要** import 官方 deliverables 包——那会与官方实现耦合，`test/package.test.mjs`
  里有守卫。
- **版本兼容集中在适配器层**：客户端兼容（图标、slot 适配器、声明探测）在 `lib/client.adapters.js`，Host 兼容
  （`workspaceFiles` 契约）在 `lib/host.adapters.js`。主流程只调用适配器接口（`accepts` / `register` 或
  `stat`），不写 `if (版本)`。
- **浏览器端多文件用包内 chunk**：入口注册里写 `deps: ['./client.adapters.js']`，再用
  `require('./client.adapters.js')` 同步取用；不要指望相对路径 require 任意文件，也不要为此引入打包步骤。
- **图标名只从 `ICON_GENERATIONS` 取**，不要在渲染代码里直接解构 primitives 的图标名。
- **临时脚本一律放项目根 `.script/`**（已被 `.gitignore`；按 `temporary-scripts-in-dot-script` 约定）。

### 新增一个世代的适配器（checklist）

1. **客户端**：在 `lib/client.adapters.js` 给受影响的图标**加一列**候选名（`ICON_GENERATIONS`），并确认
   `resolveIcons` 能命中；写一个适配器对象 `{ id, accepts(ctx), register(ctx) }`（`accepts` 只读
   `declaredKind(ctx, key)` 这类**正向能力信号**，不要匹配异常文案），加进 `createAdapters()` 的 `adapters`
   列表（顺序 = 优先级；子 slot 适配器放在整行认领适配器之前）。
2. **Host**：在 `lib/host.adapters.js` 写一个 `{ id, accepts(ctx), stat(ctx, request) }`，用运行时服务形状
   做正向探测；加进 `hostAdapters`（新契约在前）。
3. 客户端加专属测试类 `test/adapter-<name>.test.mjs`，并补声明树/优先级用例；Host 补
   `test/adapter-workspace-040.test.mjs` / `test/host-adapters.test.mjs` / `test/host.test.mjs` 用例。
4. 若新增包内 chunk，同时更新 `test/client-harness.mjs`（模拟 `deps` 与 chunk require）与
   `test/package.test.mjs`（入口声明、chunk 文件存在）。
5. 在兼容性工作树上换到该世代的 tag，补一份真机 spec（或扩展现有 spec）与
   [compatibility.md](compatibility.md) 的实测记录。

## 5. 发布前检查清单

- [ ] `npm test` 全绿（114 条）。
- [ ] 两个静态探针退出码 0；图标矩阵覆盖到最新 RC tag。
- [ ] 兼容性工作树切到 latest 与 next 两个 RC，各跑一次真机规格（`vitest run --config .script/verify/vitest.verify.config.ts`）。
- [ ] `dsh plugin --profile web add <本目录>` + `dsh --profile web --dump-config | grep download-button` 通过。
- [ ] 浏览器里实际点一次「下载」，确认字节一致（含中文名/大文件）。
- [ ] 本文件与 [compatibility.md](compatibility.md) 的版本表、断言数、实测记录已同步更新。

### 5.1 发版流程（tag → CI 发布）

推 `v*` tag 触发 [`.github/workflows/publish.yml`](../.github/workflows/publish.yml) 发布到 npm：

```sh
# 0. 在 main 上、工作树干净、CI 绿
git status --short

# 1. 改版本号（唯一真源：package.json "version"）
#    本次为 0.1.9 -> 0.1.10

# 2. 本地门禁
npm test                                   # L0 114/114
node .script/compat/probe-017.mjs
node .script/compat/probe-icons-matrix.mjs # 覆盖到最新 RC tag
npm pack --dry-run                         # 核对 files：lib/ + cordis.patch.yml + doc/ + README + LICENSE
#    兼容性工作树切到 latest/next（当前 0.4.0-rc.2）跑真机规格，见 §2 与 compatibility.md §10

# 3. 提交（文档/功能一条，版本一条也可）
git add -A && git commit -m "feat: support DSH 0.4.0-rc.2 workspaceFiles scope; release v0.1.10"

# 4. 打带注释的 tag，推 main 与 tag
git tag -a v0.1.10 -m "chore: release v0.1.10"
git push origin 0.1.x
git push origin v0.1.10
```

CI 在 tag 上先 `npm test`，再 `npm publish --access public --provenance`。发版后核对：

```sh
npm view dsh-save-button version            # 应为 0.1.10
dsh plugin --profile web add dsh-save-button@0.1.10
dsh --profile web --dump-config | grep download-button
```

> 仓库 secret `NPM_TOKEN` 需为 granular token（勾选 publish 与 Bypass 2FA）；本地 `npm publish` 也会被
> `prepublishOnly: npm test` 拦一道。

## 6. 常见开发陷阱

| 陷阱 | 说明 |
|---|---|
| 桩里的名字不是真包的导出名 | 曾经把 0.1.7 写成裸名 `IconDownloadOutline`（真包从不导出它），于是真机已断、L0 仍全绿。桩、探针里的名字必须以真包 `lib/types/icons/index.d.ts` 为准 |
| 把 `undefined` 当组件用 | 渲染期才炸，React 只报 `Element type is invalid`。图标解析必须显式核对 |
| 靠异常文案判代 | list 分支的 `requires options.id` 是反向信号，措辞会变。用 `ctx.slots.snapshot()` 的声明树 |
| 只改 `lib/client.adapters.js` 浏览器没更新 | 插件 row 的 revision 按入口 `lib/client.js` 的 mtime/size 计算；开发时同时 touch `lib/client.js` 或重启 `dsh web`，发布包则两者一起更新 |
| `slots.entries(key)` 判存在性 | 它无法区分「已声明但为空」与「未声明」，所以探测要用 `snapshot()` |
| 0.1.7-rc.2 上 `pnpm run clean` | 该版本自身的问题（tracked tsconfig 的 outDir 违反自己的校验），跳过 clean，直接 `pnpm install && pnpm run build`，并核对产物世代 |
| 跨 tag 切换工作树 | 先清「没有 package.json 的幽灵目录」和根 `lib/`，否则构建报 `Cannot find entry` 或 clean 报 outDir 错 |
