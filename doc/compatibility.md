# 兼容性

面向维护者与发版：**支持哪些 DSH RC、依赖哪些官方契约、怎么验证**。设计动机（为什么是「适配器层 +
能力探测」，以及客户端 / Host 两套适配器的边界）见 [architecture.md](architecture.md)；安装与使用见
[README](../README.zh.md)（英文版 [README.md](../README.md)）。

> 范围约定：**只测 RC 版本，不测 alpha**（alpha 只作历史事实引用，不进入矩阵）。
> 目标 profile：Web GUI（`dsh web` / `--profile web`）。

---

## 1. 结论先行（现状）

| DSH RC | `turnTail` 契约 | 集成方式（适配器） | 状态 |
|---|---|---|---|
| 0.1.0-rc.2 … 0.1.2-rc.1 | —（无 `present` / `workspaceFiles`） | 不适用 | **不支持**（缺服务/事件） |
| 0.1.5-rc.1 / rc.2 / rc.3 | chain | `chain015`：`priority: -1` 认领整行，自绘卡片 | **即将不再支持**（目前仍兼容，rc.3 实测 **11/11**；后续版本将不再支持和兼容） |
| 0.1.7-rc.1 / rc.2 | list | `fileActions017`：官方卡片原样，注入 `deliverables.file.actions` 下载按钮 | **支持**（rc.2 实测 **12/12**；**本版本线仍受支持**） |
| 0.2.0-rc.1 / rc.2 | list | `fileActions017`（同 0.1.7）：官方卡片原样，注入 `deliverables.file.actions` 下载按钮 | **支持**（rc.2 实测 **12/12**） |
| 0.2.1-rc.1 … rc.5 | list | `fileActions017`（同 0.1.7）：官方卡片原样，注入 `deliverables.file.actions` 下载按钮 | **支持**（rc.2 / rc.5 实测 **13/13**） |
| 0.2.2-rc.1 … rc.5 | list | `fileActions017`（同 0.1.7）：官方卡片原样，注入 `deliverables.file.actions` 下载按钮 | **支持**（rc.1 实测 **13/13** + 真机下载 E2E；rc.5 实测 **129/129**，rc.3→rc.5 契约无变化） |
| 0.3.0-rc.1 / rc.2 | list | `fileActions017`（同 0.1.7）：官方卡片原样，注入 `deliverables.file.actions` 下载按钮 | **支持**（rc.1 / rc.2 各实测 **162/162**；跨主版本，React 19 与 `immediately` 动态 ui-* 包均无需改码，见 9.9 / 9.10） |
| 0.4.0-rc.2 | list | `fileActions017`（同 0.1.7） + Host `workspaceScope`（0.4.0）：官方卡片原样，注入下载按钮；`workspaceFiles` 走 `scopeOf` + `WorkspaceLocation` | **支持**（v0.2.0 实测 **95/95 L0 + 10/10 真 Host E2E + 18/18 真机路由**；重构后 **114/114 L0**，见 9.11 / 9.12） |

- 适配器层收敛所有版本兼容：客户端在 `lib/client.adapters.js`（chain015 / fileActions017 + 图标代际），Host 在
  `lib/host.adapters.js`（workspaceRoot / workspaceScope）。两条客户端适配器线各自在真机 registry + 生产渲染器上
  被验证（第 9 节 V1–V77）。
- 0.4.0 的断点在 Host 侧 `workspaceFiles.stat` 契约（`WorkspaceFileScope.roots` + `WorkspaceLocation`），由 Host
  适配器按运行时 `scopeOf` 能力探测兼容；客户端 slot 契约未变，只是把客户端兼容代码抽成独立 chunk。
- 下界是 **0.1.5-rc.1**（见第 4 节 RC-03）。**从插件 v0.2.0 起，DSH 0.1.7 以下的版本（0.1.5-rc.\* 及更早）已声明为即将不再支持和兼容**：当前仍保持兼容，但后续版本可能移除对应适配器；**0.1.7-rc.\* 仍受支持**。
- 插件**不修改任何官方文件**；未认领的回合官方渲染原样。

## 2. 支持矩阵与基线

**RC 全量（来自 npm registry，`@deepseek-ai/dsh`）**

| 通道 | 版本 | 说明 |
|---|---|---|
| latest | 0.4.0-rc.2 | stable 通道，必须测（rc.2 已验线，见 9.11） |
| next | 0.4.0-rc.2 | 下一版通道，必须测（rc.2 已验线，见 9.11） |
| — | 0.3.0-rc.3 / rc.4 / rc.5 | 0.3.0 线中继版本（未逐版实测） |
| — | 0.3.0-alpha.1 | 0.3.0 线 alpha（不进矩阵，仅历史事实；Node 下限升至 24.22.3） |
| — | 0.2.2-alpha.2 / alpha.3 | 0.2.2 线 alpha（不进矩阵，仅历史事实） |
| — | 0.2.1-rc.3 / rc.4 | 0.2.1 线中继版本，契约同 rc.5（图标矩阵实测） |
| — | 0.2.1-rc.1 / rc.2 | 0.2.1 线入口（rc.2 已验线） |
| — | 0.2.0-rc.2 / 0.2.0-rc.1 | 上一版已验线，回归对照 |
| — | 0.1.5-rc.1 / 0.1.5-rc.2 | 功能基线（rc.2 是早期已验版本） |
| — | 0.1.7-rc.1 / 0.1.7-rc.2 | 上一版已验线，用于回归对照 |
| — | 0.1.0-rc.2 / rc.3 / rc.6 / rc.7 / rc.8、0.1.1-rc.1 / rc.2、0.1.2-rc.1 | 下界负例，只测「优雅失败 / 不支持」 |

**关键依赖首发版本（决定下界）**

| 包 | 首发版本 | 首个含它的 RC |
|---|---|---|
| `@deepseek-ai/dsh-api-workspace-files` | 0.1.5-alpha.1 | 0.1.5-rc.1 |
| `@deepseek-ai/dsh-tool-present` | 0.1.5-alpha.2 | 0.1.5-rc.1 |

**判定矩阵（执行前冻结的「标准答案」，现已带回填的实测）**

| RC 版本 | 安装/加载 | Host 路由 | Client 装载 | 渲染 | 下载 E2E | 总判定 |
|---|---|---|---|---|---|---|
| 0.1.0-rc.* / 0.1.1-rc.* / 0.1.2-rc.1 | ✓（不崩） | ✗（无 presented 源） | ✓（不认领） | 官方卡片原样 | N/A | **不支持**（预期失败） |
| 0.1.5-rc.1 | ✓ | ✓ | ✓ | ✓ | 未实测 | **应通过**（契约同 rc.3） |
| 0.1.5-rc.2 | ✓ | ✓ | ✓ | ✓ | 基线 | **应通过**（已验基线） |
| 0.1.5-rc.3 | ✓ | ✓ | ✓ | ✓ | ✓ | **实测通过 11/11**（第 9.2 节） |
| 0.1.7-rc.1 | ✓ | ✓ | ✓（同 rc.2 契约） | ✓（修复后） | 未实测 | **应通过**（契约同 rc.2） |
| 0.1.7-rc.2 | ✓ | ✓ | ✓（实测） | ✓（修复后实测） | ✓（渲染级） | **实测通过 12/12**（第 9.1 节） |
| 0.2.0-rc.1 | ✓ | ✓ | ✓（同 0.1.7 契约） | ✓ | 未实测 | **应通过**（契约同 0.1.7） |
| 0.2.0-rc.2 | ✓ | ✓ | ✓（实测） | ✓（生产渲染器实测） | ✓（渲染级） | **实测通过 12/12**（第 9.3 节） |
| 0.2.1-rc.1 | ✓ | ✓ | ✓（同 0.1.7 契约） | ✓ | 未实测 | **应通过**（契约同 0.1.7，见 9.4） |
| 0.2.1-rc.2 | ✓ | ✓ | ✓（实测） | ✓（生产渲染器实测） | ✓（渲染级 + 绝对路径用例） | **实测通过 13/13**（第 9.4 节） |
| 0.2.1-rc.3 / rc.4 | ✓ | ✓ | ✓（同 rc.5 契约） | ✓ | 未实测 | **应通过**（图标矩阵实测，见 9.6） |
| 0.2.1-rc.5 | ✓ | ✓ | ✓（实测） | ✓（生产渲染器实测） | ✓（渲染级 + 绝对路径用例） | **实测通过 13/13**（第 9.6 节） |
| 0.2.2-rc.1 | ✓ | ✓ | ✓（实测） | ✓（生产渲染器实测） | ✓（真机路由：73 KB / 131 MB 字节一致） | **实测通过 13/13**（第 9.7 节） |
| 0.2.2-rc.2 / rc.3 / rc.4 | ✓ | ✓（同 rc.5 契约） | ✓（同 rc.5 契约） | ✓（同 rc.5 契约） | 未逐版重跑 | **应通过**（rc.3→rc.5 契约零变化） |
| 0.2.2-rc.5 | ✓ | ✓（smoke 7/7） | ✓（bundle 9/9） | ✓（静态 16/16 + 动态槽 5/5） | 未重跑（隔离 home 无真实会话数据，见 9.8） | **实测通过 129/129**（第 9.8 节） |
| 0.3.0-rc.1 | ✓ | ✓（路由 smoke 15/15，Host 半区完整加载） | ✓（boot 12/12 + 契约/组合 30/30） | ✓（运行期 React 19 实测 11/11） | 未重跑（同上） | **实测通过 162/162**（第 9.9 节） |
| 0.3.0-rc.2 | ✓ | ✓（路由 smoke 24/24） | ✓（boot 14/14 + 静态 30/30 + 组合 2/2） | ✓ | 未重跑（同上） | **实测通过 162/162**（第 9.10 节） |
| 0.4.0-rc.2 | ✓ | ✓（真 Host 栈 10/10 + 静态探针 C6–C8） | ✓（boot 97 entries + bundle 36 980 B） | ✓（官方卡片注入子槽） | ✓（真机 18/18：73 KB / 131 MB 字节一致） | **实测通过**（v0.2.0，第 9.11 节） |

## 3. 契约面清单（插件依赖什么）

| # | 契约 | 出处包 | 插件用法 | 0.1.5-rc.* → 0.1.7-rc.* 状态 |
|---|---|---|---|---|
| C1 | `ctx.connection.fetch.register({path, methods, requestBody, fetch})` | `@deepseek-ai/dsh-client-connection` | `lib/index.js` 注册 `/api/download.button` | **稳定** |
| C2 | `ctx.sessionQuery.readEvent({sessionId,seq,before,after}, signal) → {target, session.cwd}` | `@deepseek-ai/dsh-session-query` | 取 durable 事件 | **稳定** |
| C3 | `ctx.workspaceFiles.stat` → `{absolutePath, version, bytes?}`；0.1.5–0.3.0 `({sessionId, workspaceRoot}, path, signal)`，0.4.0 `scopeOf(sessionId)` + `(scope, {path, hostId?}, signal)` | `@deepseek-ai/dsh-api-workspace-files` | Host 适配器 `lib/host.adapters.js` 解析声明路径 | **0.4.0 变更（Host 适配器断点）** |
| C4 | `ctx.fs.resolve / stat(type,size) / readByteRange(target,{offset,length},signal)` | `@deepseek-ai/dsh-fs` | 复核 + 分块读取 | **稳定** |
| C5 | `deliverables/presented` 事件 `{turn,callId,files:[{path,description?}]}` | `@deepseek-ai/dsh-tool-present` | 数据源 + 索引 | **稳定**（0.1.5 的投影不来自该事件，见下） |
| C6 | `conversation.chat.turnTail` slot：`kind`、`select`/`priority`(chain) 或 `id`/`order`(list)、`TurnTailOwnerProps` | `@deepseek-ai/dsh-client-ui-chat` + ui-slots | 遮蔽/认领回合 | **chain → list（RC-01 断点）** |
| C7 | Turn 数据投影 `turn.data.get('deliverables')` = `{produced, presented?}` | `@deepseek-ai/dsh-client-ui-conversation` + ui-deliverables | `select` 判据、卡片数据 | **稳定** |
| C8 | primitives 导出：`Menu`、`FileTypeIcon`、`LinkIcon`、`classifyLinkPath`、`fileExtension`、5 个图标 | `@deepseek-ai/dsh-client-ui-primitives` | 卡片渲染 | 基础符号稳定；**5 图标改名（RC-02 断点）** |
| C9 | 清单契约：`dsh.bundle.patch` / `dsh.client.platform` / `exports['./client']` / bundle id | DSH loader + client-modules | 装载入口 | **稳定** |
| C10 | `dsh plugin --profile <p> add` 与 `dsh --profile <p> --dump-config` | `@deepseek-ai/dsh` CLI / app-boot | 安装与组合 | **稳定** |

> **0.2.0-rc.\* 增量（实测）**：C1–C10 在 0.1.7-rc.2 → 0.2.0-rc.2 之间无破坏性变化——插件相关源码逐字节相同
> （`ui-chat` 的 `register-node-renderers.ts` / `contract/slots.ts`、`ui-deliverables` 的 `file-actions.ts` / `Deliverables.tsx`、`ui-slots` src），
> Host 侧 C1–C5 所在包只有版本号变化，C8 五个图标仍解析到 `…OutlineRegular`（与 0.1.7 同名）。
>
> **0.2.1-rc.\* 增量（实测）**：契约面同样无破坏性断点，但有两处需要明说的变化——
> （a）`@deepseek-ai/dsh-tool-present` 改用 `ctx.workingDirectory.ensure` 取 cwd，并把事件的 `path` 记为 `ctx.fs.processPath(target)`
> （**绝对路径**，不再是用户传入的相对路径）；`workspaceFiles.stat` 声明接受绝对路径，插件按 `(sessionId,seq,index)` 定位、再以 `stat.absolutePath` 读取，因此兼容。
> （b）`@deepseek-ai/dsh-client-connection` 的 `createSharedFetchHandler().fetch(request, peer)` 对 exact route 新增 `peer.principal.kind === 'owner'` 校验：
> 真机上浏览器就是 owner，插件路由不受影响；只有测试桩需要补传 owner peer。
>
> **0.2.2-rc.1 增量（实测）**：C1–C10 均无破坏性变化，插件 `lib/` 无需改动——
> （a）`tool-present` 改用 `ctx.agents.turnBoundaryOf(session)` 取回合边界（替换 `sessionProjections`），事件形状 `{turn,callId,files:[{path,description?}]}` 不变；
> （b）`deliverables.file.actions` 仍是 list 子槽、owner 仍带 `actionUrl`，仅 `onAction` 的**返回类型**从 `PresentedOpenFailure` 变为
> `PresentedOpenOutcome`（类型层；插件不调用它）；官方卡片新增 `useContextMenu` / `contextMenuProps`，与插件无关；
> （c）`@deepseek-ai/dsh-fs` 的 `FileSystem` 抽象类新增 `patchText` / `deleteFile` / `moveFile` 与两个错误码（纯加法），
> 插件用到的 `resolve` / `stat` / `readByteRange` 签名未变；`session-query`、`workspace-files`、`ui-slots`、`ui-chat` 契约文件零改动。
>
> **0.2.2-rc.3 → rc.5 增量（实测）**：C1–C10 均无变化：契约路径 diff 只有 11 个 `package.json` 版本号行；
> 全量 93 个变更文件中 91 个为版本号/文档/测试，剩余 2 个为与插件无关的 web-search 客户端源码
> （`WebSearchCard.tsx` / `locales.ts`）。对 `turnTail` / `deliverables.file.actions` / `actionUrl` /
> `/api/download.button` / 图标链 / `readByteRange` 的全 diff 关键词检索零命中；list 子槽、坐标三元组
> `(sessionId, seq, index)` 与 5 个 `…OutlineRegular` 图标均未变，插件 `lib/` 无需改动。
>
> **0.2.2-rc.5 → 0.3.0-rc.1 增量（实测）**：跨主版本，但 C1–C10 仍无破坏性变化，插件 `lib/` 无需改动——
> （a）`ui-slots` / `ui-primitives` / `ui-dockkit` 改为带 `immediately: true` 的动态插件包，包根在 Node 中是空 Host 入口；
> 浏览器 `require('<包名>')` 仍与 `<包名>/client` 等价（rc.1 的 `packages/client/modules` 保留 `stripClientSuffix`），
> 插件清单的 `dsh.client.inject` 与 `require('@deepseek-ai/dsh-client-ui-primitives')` 均照常工作；
> （b）客户端运行时升级到 React 19，插件只用 `createElement` / `Fragment` / `useState` / `useEffect` / `useRef`，无移除 API 依赖；
> （c）Slot 新增必需的 `useTheme` 标准 prop，插件不渲染嵌套 slot、不读 `useTheme`，不受影响；
> （d）list slot 输出包进 `[data-slot-item]` 行根（`display: contents`），插件的 48 个 `.ddb-*` 选择器不含 `>` / `+` / `~`，不受影响；
> （e）`deliverables.file.actions`（list、session 作用域）、`ctx.slots.snapshot()` 节点形状与 `…OutlineRegular` 图标均未变。
> 唯一可选跟进：把注入写法改为推荐的 `@deepseek-ai/dsh-client-ui-primitives/client`（非必需）。
>
> **0.3.0-rc.2 → 0.4.0-rc.2 增量（实测）**：客户端 C6–C8 不变（`turnTail` 仍 list、子槽 `deliverables.file.actions` 仍带 `actionUrl`、5 个 `…OutlineRegular` 图标仍在）。Host 侧 C3 发生**破坏性变化**（v0.4.0 升级指南 `explicit-hostid-workspace-files`）：
> `WorkspaceFileScope` 去掉 `workspaceRoot` 改为 `roots: [{host, rootDir}]`，新增 `scopeOf(sessionId)`，全部 `workspaceFiles` RPC 改为 `(scope, { path, hostId? }, signal)` 且要求绝对路径；
> `/api/present.open` 同步改用 `scopeOf` + `resolve(local.rootDir, file.path)`，并对 host 错误返回 409。
> Host 半区把两种契约做成 `lib/host.adapters.js` 里的适配器，`apply()` 时按 `typeof ctx.workspaceFiles.scopeOf === 'function'`
> 选一个（0.1.5–0.3.0 走原签名、0.4.0 走 `scopeOf` + `WorkspaceLocation`）；`failureStatusOf` 新增 409 映射。
> 客户端 slot 契约未变；v0.1.10 之后又把客户端兼容代码从 `lib/client.js` 抽到同包 chunk `lib/client.adapters.js`
>（入口 `deps: ['./client.adapters.js']`），路由与 UI 不再包含版本分支。

**按线核对过的事实**

| 事实 | 0.1.5-rc.* | 0.1.7-rc.* |
|---|---|---|
| Turn 数据投影 `deliverables` 从哪来 | 官方客户端从 `present` **工具调用参数**折叠（`packages/client/ui-deliverables/src/client/turn-deliverables.ts`） | durable 事件 `deliverables/presented` 投影（`packages/deliverables/**`，0.1.5 无此包） |
| `TurnTailOwnerProps` | `{ turn, seq, openFile }`（**没有** `sessionId`；`sessionId` 是框架给 session 作用域 slot 的标准席位） | owner 带 `actionUrl`（坐标在 query 里） |
| 子 slot `deliverables.file.actions` | 不存在 | 存在（list） |
| `/api/present.open` 的 Host 半区 | `packages/client/ui-deliverables/src/present-open.ts` | 同上 |

## 4. 两个断点的历史与现状

### RC-01（阻断）`conversation.chat.turnTail` 从 chain 变 list

- 0.1.5-rc.1 / rc.2 / rc.3：声明为 `kind: 'chain'`。
- 0.1.7-rc.1 / rc.2：声明为 `kind: 'list'`。
- 当时插件注册的是 chain 形态 `{ name, priority: -1, select, locale }`，**没有 `id`**；list 分支的
  `SlotCore.register` 会抛 `list slot "conversation.chat.turnTail" requires options.id` → 0.1.7 上客户端
  注册失败，卡片不出现（按注册顺序还可能在 `slots.inject` 的 reconcile 里抛出）。
- 现状：**已由「适配器层 + 能力探测」解决**（当时是两个客户端适配器，见 [architecture.md](architecture.md) 第 3 节），
  0.1.7-rc.2 上 `turnTail` 无条目、只落 `deliverables.file.actions`（V6）。

### RC-02（阻断）ui-primitives 图标改名

| 0.1.5-rc.* | 0.1.7-rc.2 实测（只有权重后缀名） |
|---|---|
| `IconChevronDownOutline14` | `IconChevronDownOutlineRegular`（另有 `…Medium`） |
| `IconChevronUpOutline14` | `IconChevronUpOutlineRegular`（另有 `…Medium`） |
| `IconRightUpOutline16` | `IconRightUpOutlineRegular`（另有 `…Medium`） |
| `IconFolderOpenOutline16` | `IconFolderOpenOutlineRegular`（另有 `…Medium`） |
| `IconDownloadOutline16` | `IconDownloadOutlineRegular`（另有 `…Medium`） |

- 旧名在 0.1.7-rc.* 已被移除；**无后缀名从未存在**（`grep -c 'export declare const IconDownloadOutline:'` = 0）。
- 其余 primitives（`Menu` / `FileTypeIcon` / `LinkIcon` / `classifyLinkPath` / `fileExtension`）两代都在。
- 现状：图标面收敛到 `ICON_GENERATIONS` + `resolveIcons()`（[architecture.md](architecture.md) 第 4 节）。

```js
// 当时的历史形态（V7/V8 转绿时的 5 行）；现已由 ICON_GENERATIONS 表取代：
const IconDownload = primitives.IconDownloadOutline16 ?? primitives.IconDownloadOutlineRegular ?? primitives.IconDownloadOutline
```

> **这次事故的教训**：「0.1.7 升级后下载按钮消失」的直接原因不是 RC-01，而是当时的回退链写成
> `…16 ?? …Outline`——漏了真实存在的权重后缀名，于是五个图标全 `undefined`，`ActionDownload` 以
> `Element type is invalid` 炸掉，官方卡片那个 slot 只剩错误边界。**L0 桩当时把 0.1.7 写成裸名，
> 于是真机已断、85 条断言仍全绿**：桩里的名字必须是真包的导出名，且选择器/图标解析必须被直接测
> （现由 `test/select-adapter.test.mjs` 承担）。

### RC-03（下界）0.1.5-rc.1 之前不可能工作

插件 `inject` 依赖 `workspaceFiles`，下载数据源依赖 `present`；两者首发于 0.1.5-alpha。更早的 RC 上
要么缺服务（Cordis 拒绝加载，本插件不影响其它插件），要么永远没有 `present` 事件（无卡片）。
**首个可工作 RC = 0.1.5-rc.1。**

### 0.2.0：无新断点

0.1.7-rc.2 → 0.2.0-rc.2 之间，插件依赖的 slot 声明与 primitives 图标面均未变化：`turnTail` 仍是 list，
`deliverables.file.actions` 仍是 list 子槽且 owner 仍带 `actionUrl`，五个图标仍是权重后缀名。因此 0.2.0 直接沿用
`fileActions017`，不需要第三个适配器。`LinkIcon` 自 0.1.7 起只有 `LinkIconRegular` / `LinkIconMedium` 两个导出，
但它只出现在永不选中的 `chain015` 路径里，不构成 0.2.0 的问题。

### 0.2.1：无新断点，但两处行为需要显式兼容

0.2.0-rc.2 → 0.2.1-rc.2 跨度较大（8431 个文件变更），但插件依赖的契约点逐一核对如下：

- `contract/slots.ts`：`turnTail` 仍声明为 `{ kind: 'list'; scope: 'session'; owner: TurnTailOwnerProps }`，
  `TurnTailOwnerProps`（`turn` / `seq` / `openFile`）**逐字节相同**；`deliverables.file.actions` 的 `file-actions.ts` **未改**。
- `ui-slots`：`SlotEntryDef` 新增可选 `inline?: true`，`renderer.ts` 的 `KeyedStandardSource` 允许第二参数——都是加法，
  不影响插件注册的 `{ name, id, locale }` list 条目。
- `ui-primitives`：图标面新增 `PermissionIconAutoReview*`、`InlineEditor`、`HoverCardGroup`、`CommandText`；
  五个 `Icon*OutlineRegular` 仍在（L1 矩阵实测）。`user-text.tsx` 的 `projectUserText` 被 `UserTextRun` 取代，但插件从未用到它。
- `tool-present`：`ctx.workingDirectory.ensure` + `path: ctx.fs.processPath(target)`（绝对路径）。插件以坐标定位、
  `workspaceFiles.stat` 接受绝对路径，故兼容；新增的 host 用例专门覆盖这条绝对路径（见 9.4 V27）。
- `client-connection`：exact route 分发新增 owner 校验（见第 3 节注），真机路由不受影响。
- `workspace-files`：`WorkspaceFiles.stat` 签名与语义不变，只在 lookup 注册里加了 `resource: 'session'`。

结论：0.2.1 继续沿用 `fileActions017`，不需要第三个适配器。

## 5. 测试分层

### L0 — 静态与单元（与版本无关，先在主分支跑绿）

主流程测试 + 每个适配器一个测试类，共 **114 条断言**：

| 文件 | 覆盖 |
|---|---|
| `test/package.test.mjs` | 清单、patch、bundle 只 require 基线模块 + 同包 adapter chunk；入口 `deps` 与 chunk 注册 |
| `test/download.test.mjs` | 坐标校验、头部安全、失败分类、分块流 |
| `test/host.test.mjs` | 路由端到端 +「不接受 path」不变量 |
| `test/client.test.mjs` | **主流程，走最新 RC 适配器（0.1.7 的 `fileActions017`）**：envelope、apply 选择、`select` 规则、坐标、按钮与下载手势；部署基线（域名根 / 反代前缀 / hash 路由下从 `document.baseURI` 推导 API 前缀） |
| `test/adapter-file-actions-017.test.mjs` | 0.1.7-rc.* 适配器专属：子 slot 注册（`id`/`locale`、无 `select`）、坐标来源、按钮与失败路径 |
| `test/adapter-chain-015.test.mjs` | 0.1.5-rc.* 适配器专属：chain 认领（`priority: -1` + `select`）、整行卡片、chips、折叠 |
| `test/select-adapter.test.mjs` | 选择器与图标解析：声明树探测（root/子/深层/缺失）、适配器优先级、三代图标名与「后缀不统一」守卫 |
| `test/adapter-workspace-040.test.mjs` | 0.4.0-rc.* 适配器专属：`scopeOf` 选择、本地 root 解析、绝对路径、相对路径歧义、无本地 root、404/409、错误透传 |
| `test/host-adapters.test.mjs` | Host 适配器选择（`scopeOf` 优先 / `workspaceRoot` 回退）与 0.1.5–0.3.0 的 `workspaceFiles.stat` 契约 |
| `test/client-harness.mjs` | 共享桩（非测试文件）：入口与 adapter chunk 装载（materialize 时注入 `document.baseURI`）、两代 primitives、声明树构造、树遍历与文案 |

> L0 用的是**自造桩**：桩件级通过不代表跨版本装载/渲染通过，那以 L1/L2 为准。

### L1 — 契约形状探针（每版本一套）

对目标版本断言第 3 节的契约形状。两种实现，都在用：

- **L1a 轻量探针（无需安装）**：从 registry/unpkg 读目标版本发布物，断言符号是否存在。适合每次提交的
  快速回归（当年正是此法发现 RC-01/RC-02）。落地：`.script/compat/probe-017.mjs`（C6–C8）、
  `.script/compat/probe-icons-matrix.mjs`（全部 RC tag 的图标矩阵，10 个 tag）。
- **L1b 安装探针（保真）**：`npm pack` / `npm i` 目标版本到临时目录，读 `.d.ts` / 运行时导出，断言同样事实。

### L2 — Client 半区装载（每版本，重点）

不要只用桩，而是加载**目标版本真实的 `@deepseek-ai/dsh-client-ui-slots` SlotCore**：

- L2-01：先按目标版本的 slot 声明注册该 slot（0.1.5-rc.* 用 chain；0.1.7-rc.* 用 list），再调用插件
  `apply`；断言不抛。
- L2-02：断言插件注册项形态与 slot kind 匹配（chain 必须有 `select`；list 必须有 `id`）。
- L2-03：用目标版本真实 `@deepseek-ai/dsh-client-ui-primitives` 的导出表实例化 bundle，断言图标符号存在。

落地（在兼容性工作树 `.script/verify/`）：`plugin-client.client.spec.tsx`（0.1.7 线，
真 `SlotTestRuntime` + 真 registry/renderer/primitives）与 `plugin-client-chain015.client.spec.tsx`
（0.1.5 线，chain 经 `renderSlotChain` 渲染）。两者都另外断言 `declaredKind` / `selectAdapter` 在**真实声明树**
上选对了适配器，并用**插件自己的 `resolveIcons`**（而不是在 spec 里重抄一份链）核对这一代的图标名。

### L3 — Host 路由端到端（每版本）

用 C1–C5 的**目标版本真实声明**驱动真实 Cordis context（或按目标版本签名更新的桩），覆盖：

- 200 流式下载 + `Content-Disposition` / `Content-Length` / `nosniff`。
- HEAD 同头无体。
- 400（坐标非法）、404（非 presented / 越界）、422（非常规文件 / 越界）、500（未知错误）。
- 「`path=` 参数被忽略且不解析」的安全不变量。

落地：`.script/verify/plugin-route.host.spec.ts`（5 项，两代**同一份 spec 都通过**）。

### L4 — 安装与加载器（每版本）

- `dsh plugin --profile web-<v> add <本包>` 成功；依赖为 `link:`。
- `dsh --profile web-<v> --dump-config` 组合成功，末尾出现 `# == dsh-save-button` 条目。
- 与同类插件共存（如 `dshmarket`）能组合。

### L5 — 浏览器端到端（每版本，人工或 Playwright）

1. 启动该版本 Web GUI（独立 `DSH_HOME`）。
2. 让 Agent `present` 一个已知内容的文件（含中文名、大文件两个用例）。
3. 断言：卡片出现「下载」；点击后 `GET /api/download.button?...` 返回 200；落盘字节 == 源文件字节；
   文件名正确（含 `filename*`）。
4. 没有 `present` 的回合：官方卡片/改动 chips 原样，无重复。
5. 未装插件时官方卡片原样（对照）。

## 6. 用例清单

「自动化」列：✅ = 已由 L0/L1/L2/L3 覆盖；⏳ = 仍为人工/未自动化。

| ID | 层 | 前置 | 步骤/断言 | 适用版本 | 期望 | 自动化 |
|---|---|---|---|---|---|---|
| T-01 | L0 | — | `npm test` | 全部 | **92 断言全绿** | ✅ |
| T-10 | L1 | registry | `turnTail` 的 `kind` 与目标版本一致 | 全部 | 记录实际值 | ✅ |
| T-11 | L1 | registry | 5 个图标符号存在性 | 全部 | 0.1.5-rc.* 旧名；0.1.7-rc.* 新名 | ✅ |
| T-12 | L1 | registry | C1–C5 形状断言 | 全部 | 通过 | ✅ |
| T-20 | L2 | 真 SlotCore | 按目标 kind 声明后 `apply` 不抛 | 全部 | 通过（0.1.5 chain / 0.1.7 list 各一） | ✅ |
| T-21 | L2 | 真 primitives | bundle 实例化 + 图标符号 + 渲染 | 全部 | 通过 | ✅ |
| T-30 | L3 | 桩/真实 ctx | 下载 200/HEAD/400/404/422/500 | 全部 | 通过 | ✅ |
| T-31 | L3 | — | `path=` 被忽略 | 全部 | 400 且不解析路径 | ✅ |
| T-40 | L4 | 隔离 profile | `plugin add` + `--dump-config` | ≥0.1.5-rc.1 | 通过 | ⏳ |
| T-41 | L4 | 隔离 profile | 预下界 RC 安装不崩 | <0.1.5-rc.1 | 加载/组合不致命 | ⏳ |
| T-50 | L5 | 浏览器 | present→点击下载→字节比对 | ≥0.1.5-rc.1 | 通过 | ⏳ |
| T-51 | L5 | 浏览器 | 无 present 回合官方原样 | 全部 | 通过 | ⏳ |
| T-52 | L5 | 浏览器 | 中文名 + 大文件（≥100MB） | 参照版本 | 通过 | ⏳ |

## 7. 执行方式（版本隔离 + 一键矩阵）

**原则**：每个版本独立 `DSH_HOME`、独立 profile，互不污染。

```sh
export DSH_HOME=/tmp/dsh-compat/0.1.7-rc.2/.dsh
export DSH_BIN="/path/to/that/version/node_modules/@deepseek-ai/dsh/lib/bin.js"
node "$DSH_BIN" plugin --profile web add /home/liumenghan/dsh-download-button
node "$DSH_BIN" --profile web --dump-config | tail -5
```

- **轻量矩阵（无安装，每次提交）**：对第 2 节每个版本拉 registry/unpkg 元数据，跑 T-10/T-11/T-12，
  产出矩阵文本。
- **重量矩阵（发版前/每日）**：每版本装依赖 + T-20/T-21/T-30/T-40，必要时 L5。
- **临时脚本位置**：一过性探针/矩阵 runner 放项目根 `.script/compat/`（按
  `temporary-scripts-in-dot-script` 约定）；要长期保留的契约断言作为正式测试放 `test/`（当前
  L0 已在 `test/`，L2/L3 仍在工作树 `.script/verify/`）。

## 8. 判定标准（准入/准出）

- **必须全绿**：矩阵中标记「应通过」的每个 RC，T-01、T-10、T-11、T-12、T-20、T-21、T-30、T-31、T-40、
  T-50 全部通过。
- **不得把红刷绿**：桩里的名字/形状必须取自真包；预下界 RC 与不支持的版本必须如实验出「不通过」，不许用
  桩掩盖（RC-02 的教训）。
- **无回归**：任一 RC 不得出现官方交付卡片消失、重复，或 GUI 启动失败。
- **发版门**：README 的兼容表只能声明矩阵中全绿的 RC。

## 9. 实测验证记录（无浏览器）

被测对象：`lib/client.js` / `lib/index.js` 当前实现。被测 DSH：兼容性专用工作树
`/home/liumenghan/deepseek-harness-test`（`deepseek-harness` 的 git worktree），逐 tag 切换后重建再跑。

### 9.1 0.1.7-rc.2（tag `dsh-v0.1.7-rc.2` = `477b4f4205`）

| # | 验证项 | 手段 | 结果 |
|---|---|---|---|
| V1 | 安装与组合 | `DSH_HOME=… pnpm dsh plugin --profile web add <插件>` + `--dump-config` | ✅ 出现 `# == dsh-save-button` / `- id: download-button` |
| V2 | 真机 GUI 装载 | `pnpm dsh web --no-open --port 3099 --host 127.0.0.1`（隔离 home） | ✅ 启动；`__DSH_BOOT__.entries` 含 `dsh-save-button`（`rev=959b49065e7c`） |
| V3 | 客户端模块下发 | `GET /plugins/??dsh-save-button/client.js&rev=…`（带登录 cookie） | ✅ 200，34 186 B，含 `deliverables.file.actions` |
| V4 | Host 路由（真机） | `HEAD/GET /api/download.button…` | ✅ 无坐标 400；`sessionId=x&seq=1&index=0` 404（未知会话）；`/api/nonexistent` 404 对照 |
| V5 | Host 路由（真服务规格） | `.script/verify/plugin-route.host.spec.ts`：真 `LocalFileSystem`+`WorkspaceFiles`+`HostConnectionService` | ✅ 5/5：GET/HEAD 头部与字节、`path=` 被忽略、400/404/422 拒绝 |
| V6 | 客户端注册（真 registry） | `.script/verify/plugin-client.client.spec.tsx`：`SlotTestRuntime` + 真 `SlotRegistry`/renderer/primitives | ✅ 只落 `deliverables.file.actions`（`options.id='dsh-save-button'`、`locale='downloadButton'`），`turnTail` 无条目；dispose 后移除 |
| V7 | 渲染 | 同上：`renderSlot('deliverables.file.actions', {actionUrl, available, pending, onAction})` | 修复前 ❌ `data-slot-error`：`React.createElement: type is invalid … 'ActionDownload'`；**修复后 ✅** 按钮正常渲染、点击走 HEAD + anchor、成功/失败文案就位 |
| V8 | 图标面 | 真 primitives 导出表 + `lib/client.js` 里读出的实际回退链 | 修复前 ❌ 5 个图标全 `undefined`；**修复后 ✅** 5 条链都解析到 `…OutlineRegular` |
| V9 | 适配器选择（真声明树） | 同上，`declaredKind(runtime.ctx, …)` + `selectAdapter(runtime.ctx)` | ✅ `deliverables.file.actions → 'list'`、`turnTail → 'list'`，选中 `fileActions017` |
| V10 | 图标面（走插件自己的解析器） | `plugin.module.resolveIcons(realPrimitives)` | ✅ 5/5 解析到真组件，且 `IconDownload === IconDownloadOutlineRegular` |

**0.1.7 结论**：修复前渲染 ❌（错误边界）；修复后 `plugin-client.client.spec.tsx` 7/7 +
`plugin-route.host.spec.ts` 5/5 = **12/12**，L0 85/85，静态探针 C6–C8 全过，图标矩阵 10 个 tag 全过。

### 9.2 0.1.5-rc.3（tag `dsh-v0.1.5-rc.3` = `a4c74a91e0`）

同一工作树切 tag、重建后重跑：

| # | 验证项 | 方式 | 结果 |
|---|---|---|---|
| V11 | 适配器选择（真声明树） | `plugin-client-chain015.client.spec.tsx` | ✅ `declaredKind(turnTail)='chain'`、`declaredKind('deliverables.file.actions')=undefined`，`selectAdapter` 选中 `chain015` |
| V12 | chain 认领与卸载 | 同上（真 registry） | ✅ 1 条 entry：`priority=-1`、`locale='downloadButton'`、`select` 为函数；dispose 后清零 |
| V13 | 渲染（生产渲染器 + `renderSlotChain`） | 同上 | ✅ 整行渲染出 打开/更多/下载，无 `data-slot-error`；**下载 URL 带上框架解析的 `sessionId`**（`/api/download.button?sessionId=session-1&seq=7&index=0`，HEAD），无 `path=` |
| V14 | 官方打开链路 | 同上 | ✅ 主按钮把路径交给官方 `openFile(path)`；菜单「用默认应用打开」POST 官方 `/api/present.open`，同一坐标三元组、无 `path=` |
| V15 | 无交付即让位 | 同上（换一个只改文件的回合） | ✅ 下载按钮消失、无 error face，官方 chain 结果为空 |
| V16 | 图标世代 | `resolveIcons(真 primitives)` | ✅ `IconDownload === IconDownloadOutline16`、`IconChevronDown === IconChevronDownOutline14` |
| V17 | Host 路由 | `plugin-route.host.spec.ts`（同一份 spec） | ✅ 5/5，与 0.1.7 完全同一套断言 |

**0.1.5 结论**：chain 6 + host 5 = **11/11**。

### 9.3 0.2.0-rc.2（tag `dsh-v0.2.0-rc.2` = `639ed01539`，即当前 latest/next）

被测对象：`lib/client.js` / `lib/index.js` 当前实现（与 v0.1.4 逐字节相同；v0.1.5 只含版本号与文档变更）。被测 DSH：主检出
`/home/liumenghan/deepseek-harness`（0.2.0-rc.2，已构建），动态规格复用 0.1.7 线 spec。

| # | 验证项 | 手段 | 结果 |
|---|---|---|---|
| V18 | 契约增量 | `git diff dsh-v0.1.7-rc.2 dsh-v0.2.0-rc.2`：`register-node-renderers.ts` / `contract/slots.ts` / `file-actions.ts` / `Deliverables.tsx` / `ui-slots` src | ✅ 空 diff（逐字节相同）；C1–C5 所在包仅版本号 |
| V19 | 图标面 | `.script/compat/probe-icons-matrix.mjs dsh-v0.2.0-rc.1 dsh-v0.2.0-rc.2` | ✅ 5/5 解析到 `…OutlineRegular` |
| V20 | 动态 client + host | `vitest run --config .script/verify/vitest.verify.config.ts`（真 SlotRegistry/renderer/primitives + 真 host 路由） | ✅ **12/12**（client 7 + host 5） |
| V21 | 安装与组合 | `dsh --profile web --dump-config` | ✅ `# == dsh-save-button` / `- id: download-button` |
| V22 | 真机 GUI 装载 | 运行中的 0.2.0-rc.2 GUI：索引 `__DSH_BOOT__.entries` 含 `dsh-save-button`（rev `0061b4fd2b8c`），client bundle `GET` 200 | ✅ |
| V23 | Host 路由（真机） | `/api/download.button` 无坐标 400、未知坐标 404；对照 `/api/nonexistent` 404 | ✅ |

**0.2.0 结论**：无需第三个适配器，`fileActions017` 全链路 **12/12**，L0 **85/85**。

> 动态 spec 里原有一处过期断言（期望 slot 条目 id 为改名前的 `dsh-download-button`）；本次运行时把它改成
> `dsh-save-button` 后得到 12/12。工作树 `.script/verify/` 里那份仍是旧值，需同步——与插件本身无关。

### 9.4 0.2.1-rc.1 / rc.2（tag `dsh-v0.2.1-rc.2` = `687f282e86`，即当前 latest/next）

被测对象：`lib/client.js` / `lib/index.js` 当前实现。被测 DSH：主检出 `/home/liumenghan/deepseek-harness`
（`git checkout dsh-v0.2.1-rc.2` + 清理幽灵目录 + `pnpm install` + `pnpm run build`；build 9/9 gate 通过、331 client artifacts）。
动态规格：把 0.1.7 线 `.script/verify/` 拷入主检出，按 0.2.1 接线补差后运行。

| # | 验证项 | 手段 | 结果 |
|---|---|---|---|
| V24 | 契约增量 | `git diff dsh-v0.2.0-rc.2 dsh-v0.2.1-rc.2 -- packages/client/ui-chat packages/client/ui-deliverables packages/client/ui-slots packages/client/ui-primitives packages/deliverables packages/session-query packages/api/workspace-files packages/fs` | ✅ `turnTail` 仍 list、`TurnTailOwnerProps` 逐字节相同、`file-actions.ts` 未改；其余变化为加法或与本插件无关 |
| V25 | `present` 路径语义 | 核对 `tool-present/src/index.ts`：改用 `ctx.workingDirectory.ensure`，事件 `path = ctx.fs.processPath(target)`（绝对路径） | ✅ `WorkspaceFiles.stat` 接受绝对路径（源码注释 + 新增 host 用例实测） |
| V26 | 图标面 | `.script/compat/probe-icons-matrix.mjs dsh-v0.1.5-rc.3 dsh-v0.2.1-rc.1 dsh-v0.2.1-rc.2` | ✅ 0.2.1 两 tag 均 5/5 解析到 `…OutlineRegular`；0.1.5 仍命中 term 1 |
| V27 | 动态 client + host | `vitest run --config .script/verify/vitest.verify.config.ts`（真 SlotRegistry/renderer/primitives + 真 host 路由） | ✅ **13/13**（client 7 + host 6，含新增「绝对路径」用例） |
| V28 | 安装与组合 | `DSH_HOME=/tmp/dsh-compat-021/.dsh dsh plugin --profile web021 add <插件>` + `--dump-config` | ✅ `# == dsh-save-button` / `- id: download-button` |
| V29 | 真机 GUI 装载 | 隔离 home 启动 0.2.1 GUI（`:3099`）：索引含 `dsh-save-button/client.js&rev=0061b4fd2b8c`；client bundle `GET` 200（36 856 B，含 `deliverables.file.actions`） | ✅ |
| V30 | Host 路由（真机） | 同一 GUI：`/api/download.button` 无坐标 400、未知坐标 404、未认证 401；对照 `/api/nonexistent` 404、`/api/present.open` 无坐标 400 | ✅ |

**0.2.1 结论**：无新断点，`fileActions017` 全链路 **13/13**，L0 **85/85**，真机 GUI 装载与 host 路由通过。

> 为在 0.2.1 上跑通同一套动态规格，工作树侧需要两处「按线补差」（与插件本身无关）：
> 1. `vitest.verify.config.ts` 的 setupFiles 里 `scripts/test-invariants.ts` 在 0.2.1 已被删除 → 改为 `existsSync` 条件加载；
> 2. `plugin-route.host.spec.ts` 的 `createSharedFetchHandler().fetch` 需补传 owner peer
>    `{ principal: { kind: 'owner' } }`（0.2.1 起 exact route 校验 principal），并新增「绝对路径 presented」用例。
> 过期 slot id 断言（`dsh-download-button` → `dsh-save-button`）也在本次一并同步。

### 9.5 临时脚本位置

按 `temporary-scripts-in-dot-script` 约定（`.script/` 已被 `.gitignore`）：

- 工作树侧 `.script/verify/`：`plugin-client.client.spec.tsx`（0.1.7）、`plugin-client-chain015.client.spec.tsx`
  （0.1.5）、`plugin-route.host.spec.ts`（两代共用）、`vitest.verify.config.ts`（**按线自动选 spec**：以
  `packages/deliverables/tool-present` 是否存在判定，并条件性加载只在该线存在的 `test-dom-environment.ts`）。
- 插件侧 `.script/compat/`：`probe-017.mjs`、`probe-icons-matrix.mjs`、`icon-chains.mjs`
  （两个探针共享的图标链读取器——直接读 `lib/client.adapters.js` 的 `ICON_GENERATIONS`，避免各抄一份而失真）。

### 9.6 0.2.1-rc.3 / rc.4 / rc.5（tag `dsh-v0.2.1-rc.5` = `b830ec950f`，即当前 latest/next）

被测对象：`lib/client.js` / `lib/index.js` 当前实现——**含 PR #1 之后的浏览器半区**（API 前缀在 bundle
装载时从 `document.baseURI` 推导；根部署下 `API_BASE` 为空串，路由与历史版本逐字节一致）。被测 DSH：兼容性
专用工作树 `/home/liumenghan/deepseek-harness-test`（`git checkout dsh-v0.2.1-rc.5` + `pnpm install`
+ `pnpm run build`）。

| # | 验证项 | 手段 | 结果 |
|---|---|---|---|
| V31 | 契约增量 | `git diff dsh-v0.2.1-rc.2 dsh-v0.2.1-rc.5`（契约路径同 V24，剔除测试与 package.json） | ✅ 无断点：`turnTail` 未改；`file-actions.ts` / `ui-slots` / `ui-deliverables` / `deliverables` / `session-query` / `workspace-files` / `fs` 源码不动；`slots.ts` 只动 reasoning 槽（本插件不用）；`Menu.tsx` 只加可选 prop（`current` / `minWidthFromAnchor`）；图标只加法 |
| V32 | 图标面 | `.script/compat/probe-icons-matrix.mjs dsh-v0.1.5-rc.3 dsh-v0.2.1-rc.{2,3,4,5}` | ✅ rc.2–rc.5 均 5/5 解析到 `…OutlineRegular`（term 2）；0.1.5 仍命中 term 1（后加 term 为 no-op 的守卫） |
| V33 | L0 | `npm test`（Node 24，`node --test`） | ✅ **92/92**（新增根 / 反代前缀 / hash 路由三种 `document.baseURI` 下的部署基线，download / present.open / present.host 三条路由全覆盖） |
| V34 | 动态 client + host | `vitest run --config .script/verify/vitest.verify.config.ts`（真 SlotRegistry/renderer/primitives + 真 host 路由；host spec 本次补入 9.4 的「绝对路径 presented」用例） | ✅ **13/13**（client 7 + host 6） |
| V35 | 安装与组合 | `DSH_HOME=/tmp/dsh-021rc5-verify/.dsh dsh plugin --profile web add <插件>` + `--dump-config` | ✅ `# == dsh-save-button` / `- id: download-button` |
| V36 | 真机 GUI 装载 | 隔离 home 启动 0.2.1-rc.5 GUI（`:3099`）：`__DSH_BOOT__.entries` 含 `dsh-save-button/client.js&rev=806bddc062e5`；client bundle `GET` 200（36 980 B，含 `deliverables.file.actions` 与 `document.baseURI` 前缀代码） | ✅ |
| V37 | Host 路由（真机） | 同一 GUI：`/api/download.button` 无坐标 400、未知坐标 404、未认证 401；对照 `/api/nonexistent` 404、`/api/present.open` 无坐标 400 | ✅ |

**0.2.1-rc.3/4/5 结论**：无新断点，`fileActions017` 全链路 **13/13**，L0 **92/92**，真机 GUI 装载与 host 路由通过；
rc.3 / rc.4 未逐层实测，但契约面与 rc.5 同源（V31）且图标矩阵实测（V32），按「契约同 rc.5」判定**应通过**。

> 真机 index 带 `<base href="./">`——这正是 PR #1 前缀推导的输入形态：根部署下 `document.baseURI` 的目录是
> `/`，`API_BASE` 为空串，路由不变（V34 的 jsdom 环境同为根基线）；反代前缀与 hash 路由场景由 L0 用例覆盖。

### 9.7 0.2.2-rc.1（tag `dsh-v0.2.2-rc.1` = `66491b05e3`，npm `next` 通道）

被测对象：`lib/client.js` / `lib/index.js` 当前实现（v0.1.7，与 0.2.1 线验证对象逐字节相同）。被测 DSH：
兼容性专用工作树 `/home/liumenghan/deepseek-harness-test`（`git checkout dsh-v0.2.2-rc.1` + 清理幽灵目录
`packages/client/ui-deepseek-model-label-1017` + `pnpm install` + `pnpm run build`：**10/10 gate**，372 个 client artifact）。

| # | 验证项 | 手段 | 结果 |
|---|---|---|---|
| V38 | 契约增量 | `git diff dsh-v0.2.1-rc.5..dsh-v0.2.2-rc.1 --` 契约路径（ui-chat / ui-deliverables / ui-slots / ui-primitives / deliverables / session-query / workspace-files / fs / client-connection） | ✅ 无断点：`ui-chat` 契约、`ui-slots`、`session-query`、`workspace-files` **零改动**；`file-actions.ts` 只改 `onAction` 返回类型；`Deliverables.tsx` 只加 `useContextMenu`；`tool-present` 改取 `ctx.agents.turnBoundaryOf`（事件形状不变）；`fs` 只加 `patchText`/`deleteFile`/`moveFile` 与两个错误码 |
| V39 | 图标面 | `.script/compat/probe-icons-matrix.mjs dsh-v0.1.5-rc.3 dsh-v0.2.2-rc.1` | ✅ 5/5 解析到 `…OutlineRegular`（term 2）；0.1.5 仍命中 term 1 |
| V40 | 静态契约探针 | `.script/compat/probe-017.mjs`（读本工作树构建产物） | ✅ C6 `turnTail=list`、C7 `deliverables.file.actions` list + `actionUrl`、C7b 坐标、C8 图标链全过 |
| V41 | L0 | `npm test`（Node 24，`node --test`） | ✅ **92/92** |
| V42 | 动态 client + host | `vitest run --config .script/verify/vitest.verify.config.ts`（真 SlotRegistry/renderer/primitives + 真 host 路由） | ✅ **13/13**（client 7 + host 6，无需改 spec） |
| V43 | 安装与组合 | `DSH_HOME=/tmp/dsh-022rc1-verify/.dsh pnpm dsh plugin --profile web add <插件>` + `--dump-config` | ✅ `dsh-save-button 0.1.7 <- link:`；配置末尾 `# == dsh-save-button` / `- id: download-button` |
| V44 | 真机 GUI 装载 | 隔离 home 启动 0.2.2-rc.1 GUI（`:3099`）：boot 清单含 `{"id":"dsh-save-button","url":"plugins/??dsh-save-button/client.js&rev=55be25fb8e2b","inject":["@deepseek-ai/dsh-client-ui-primitives"]}`；bundle `GET` 200（36 980 B，含 `deliverables.file.actions`） | ✅ |
| V45 | Host 路由（真机，含真实 `present` 数据） | 同一 GUI，导入一个含 `deliverables/presented` 的会话后：无坐标 400、`seq=-1` 400、未知会话 404、越界 index 404、已删除文件 404、未认证 401、`/api/nonexistent` 404；**有效坐标 GET/HEAD 200**，`Content-Disposition`/`Content-Length`/`nosniff` 正确，`path=` 参数被忽略；73 399 B 与 **137 590 090 B** 两例落盘 sha256 与源文件一致 | ✅ |

**0.2.2 结论**：无新断点，`fileActions017` 全链路 **13/13**，L0 **92/92**，真机 GUI 装载、客户端 bundle 下发与
真实 `present` 数据的下载 E2E（含 131 MB 大文件）全部通过；插件代码无需任何改动。

> 真机下载 E2E 的做法：把生产 `~/.dsh/sessions/--home-liumenghan-talents-ai--/session-3d6bc55a-…` 的
> `session.v4.jsonl.zstd` 原样拷进隔离 home 的 `sessions/` 同名目录，让 0.2.2 实例读到真实 durable 事件，
> 再用 `(sessionId, seq, index)` 调 `/api/download.button`。这一步覆盖了 `sessionQuery.readEvent` →
> `workspaceFiles.stat`（绝对路径）→ `fs.resolve/stat/readByteRange` 的真实 Host 链路。

### 9.8 0.2.2-rc.5（tag `dsh-v0.2.2-rc.5` = `9c2670d3bc`，npm `latest` / `next`）

被测对象：`lib/client.js` / `lib/index.js` v0.1.8（`0.1.x` 分支）。被测 DSH：兼容性专用工作树
`/home/liumenghan/deepseek-harness-test`（tag `dsh-v0.2.2-rc.5`）；隔离 `DSH_HOME` + 端口 3236，
生产 checkout 与 3080 服务全程未触碰。

| # | 验证项 | 手段 | 结果 |
|---|---|---|---|
| V46 | 契约增量 | `git diff dsh-v0.2.2-rc.3..dsh-v0.2.2-rc.5 --` 契约路径 | ✅ 无断点：仅 11 个 `package.json` 版本号行，契约 token 全 diff 零命中 |
| V47 | 静态契约探针 | 读 rc.5 构建产物（list 子槽 / `actionUrl` / 坐标 / 图标 / 适配器顺序） | ✅ **16/16** |
| V48 | 动态 SlotCore | rc.5 真 `ui-slots/lib`（list 收 `{id}`、拒 chain、适配器选中子槽） | ✅ **5/5** |
| V49 | L0 | `npm test`（v0.1.8） | ✅ **92/92** |
| V50 | 安装与组合 | 隔离 home `dsh plugin --profile web add` + `--dump-config` | ✅ `dsh-save-button 0.1.8 <- link:`；配置末尾 `# == dsh-save-button` |
| V51 | 真机 boot + bundle | 隔离 GUI（`:3236`）：boot `release.version=0.2.2-rc.5`，entries 含 `dsh-save-button`；bundle GET 200、36 980 B、含 `deliverables.file.actions` 4 次、与 `lib/client.js` 逐字节一致 | ✅ **9/9** |
| V52 | Host 路由 smoke | 匿名 401、缺坐标/负 seq 400、未知会话 404 | ✅ **7/7** |

**0.2.2-rc.5 结论**：C1–C10 契约无变化，`fileActions017` 适配器无需改动，共 **129/129** 项检查通过。
未重跑带真实 `deliverables/presented` 会话数据的完整下载 E2E（隔离 home 没有真实会话，且不在本次范围）；
该链路已在 9.7 节 rc.1 上以真实会话数据验证，rc.3→rc.5 契约未变。

### 9.9 0.3.0-rc.1（tag `dsh-v0.3.0-rc.1` = `bb6cdc3826`，npm `next`）

被测对象：`lib/client.js` / `lib/index.js` v0.1.9（与 0.1.8 逐字节相同，仅 `package.json` 版本号变化）。
被测 DSH：兼容性专用工作树 `/home/liumenghan/deepseek-harness-test`（tag `dsh-v0.3.0-rc.1`）；
隔离 `DSH_HOME` + 端口 3241。
**运行时前置**：0.3.0 要求 Node ≥ 24.22.3（本机系统 Node 为 24.21.0，验证使用隔离的 Node 24.24.0）。
生产 checkout 与 3080 服务全程未触碰。

| # | 验证项 | 手段 | 结果 |
|---|---|---|---|
| V53 | L0 | `npm test`（Node 24.24.0） | ✅ **92/92**（26 suites） |
| V54 | 契约 + 组合 | 读 rc.1 构建产物（list 子槽 / `actionUrl` / 坐标三元组 / 5 个图标 / 适配器顺序 / `snapshot` 节点形状），再用 rc.1 真 `ui-slots/lib/client.js` 的 `SlotCore` 执行 `apply()`（注册、locale、样式注入） | ✅ **30/30** |
| V55 | 安装与组合 | 隔离 home `dsh plugin --profile web add` + `--dump-config` | ✅ profile 内 `dsh-save-button@0.1.9`（`link:`）；配置末尾 `# == dsh-save-button` / `- id: download-button` |
| V56 | 真机 boot + bundle | 隔离 GUI（`:3241`）：`release.version="0.3.0-rc.1"`、commit `bb6cdc3`、**94** 个 entries；`ui-slots` / `ui-primitives` / `ui-dockkit` 均带 `immediately: true`；插件 bundle GET 200、**36 980 B**（`lib/client.js` 36 908 B + 72 B sourceMappingURL）、与源码逐字节一致、含 `deliverables.file.actions` 4 次 | ✅ **12/12** |
| V57 | Host 路由 smoke | 匿名 401（含 `/api/nonexistent`）、缺/空 `sessionId` 400、缺/负/非数字坐标 400、未知会话 404、HEAD/POST 404、`path=` 400 | ✅ **15/15** |
| V58 | 运行期客户端 | 用 rc.1 实际下发的 ui-primitives 组合（1 653 667 B）核对 5 个 `…OutlineRegular` 图标，并在 React 19.3.1 下用 `react-dom/server` 渲染真实图标与插件按钮 | ✅ **11/11** |

**0.3.0-rc.1 结论**：跨主版本的破坏性变更（React 19、`immediately` 动态 ui-* 包、必需 `useTheme`、list 行根 DOM）
均不影响本插件，C1–C10 契约无变化，共 **162/162** 项检查通过，**无需改码**。
未重跑带真实 `deliverables/presented` 会话数据的下载字节 E2E（隔离 home 无真实会话）与真实浏览器 DOM E2E（本机无无头浏览器）；
该链路已在 9.7 节以真实会话数据验证，本次契约面未变。

### 9.10 0.3.0-rc.2（tag `dsh-v0.3.0-rc.2` = `3c8592f541`，npm `latest` + `next`）

被测对象：`lib/client.js` / `lib/index.js` v0.1.9（`lib/` 与 v0.1.8 逐字节相同）。被测 DSH：兼容性专用工作树
`/home/liumenghan/deepseek-harness-test`（tag `dsh-v0.3.0-rc.2`，构建 8/8 gates）；隔离 `DSH_HOME` + 端口 3244，
运行时为隔离的 Node 24.24.0（0.3.0 要求 ≥ 24.22.3）。

| # | 验证项 | 手段 | 结果 |
|---|---|---|---|
| V59 | 契约增量 | `git diff dsh-v0.3.0-rc.1..dsh-v0.3.0-rc.2 --` 契约路径 | ✅ **零变化**：216 个变更文件中仅 17 个代码文件，`ui-deliverables` 的 `presented.ts` / `changes.ts` 只改注释；`turnTail` / `deliverables.file.actions` / `snapshot` / 图标 / 路由 token 检索 0 命中 |
| V60 | 静态契约探针 | rc.2 真构建产物（子槽 + `actionUrl`、坐标往返 + HEAD、5 条图标链、适配器顺序、真 `SlotCore.snapshot`、`apply()`） | ✅ **30/30** |
| V61 | L0 | `npm test`（Node 24.24.0） | ✅ **92/92** |
| V62 | 安装与组合 | 隔离 home `dsh plugin --profile web add` + `--dump-config` | ✅ `dsh-save-button 0.1.9 <- link:` |
| V63 | 真机 boot + bundle | 隔离 GUI（`:3244`）：`release.version="0.3.0-rc.2"`、94 entries；ui-* 三包 `immediately: true`；bundle 200、**36 980 B**、含 `deliverables.file.actions` 4 次 | ✅ **14/14** |
| V64 | Host 路由 smoke | 匿名 401、缺/空/非法坐标 400、`path=` 400、未知会话 GET/HEAD 404、POST 404 | ✅ **24/24** |

**0.3.0-rc.2 结论**：rc.1→rc.2 无契约变化，共 **162/162** 项检查通过，**无需改码**。
未重跑真实会话下载 E2E 与真实浏览器 DOM E2E（同 9.9 的两项限制）。

### 9.11 0.4.0-rc.2（tag `dsh-v0.4.0-rc.2` = `29eacede0b`，npm `latest` + `next`）

被测对象：`lib/client.js` v0.1.10（与 v0.1.9 逐字节相同）+ `lib/index.js` / `lib/download.js` v0.1.10（新增 `scopeOf` / `WorkspaceLocation` 能力探测）。被测 DSH：兼容性专用工作树
`/home/liumenghan/deepseek-harness-test`（tag `dsh-v0.4.0-rc.2`，构建 **10/10 gates**，564 client artifacts）；
隔离 `DSH_HOME` + 端口 3246，运行时为隔离的 Node 24.24.0。生产 checkout 与 3080 服务全程未触碰。

| # | 验证项 | 手段 | 结果 |
|---|---|---|---|
| V65 | 契约增量 | `git diff dsh-v0.3.0-rc.2..dsh-v0.4.0-rc.2 --` 契约路径 + 升级指南 | ⚠️ 客户端 C6–C8 无断点；Host C3 破坏性变更（`workspaceRoot` → `roots` + `WorkspaceLocation` 绝对路径），已按 `scopeOf` 能力探测兼容 |
| V66 | 静态契约探针 | `.script/compat/probe-017.mjs`（rc.2 真构建产物） | ✅ C6 `turnTail=list`、C7 子槽 + `actionUrl`、C7b 坐标、C8 5/5 图标链全过 |
| V67 | L0 | `npm test`（Node 24.24.0） | ✅ **95/95**（26 suites；新增 `scopeOf`/`WorkspaceLocation`、绝对路径、409 与无 local root 用例） |
| V68 | 真 Host 栈 E2E | 真 `LocalFileSystem` + `WorkspaceFiles` + `HostConnectionService` 驱动插件 `apply()` | ✅ **10/10**：GET/HEAD 200、中文 `filename*`、字节一致、`path=` 400、负 seq 400、未知会话 404、匿名 403 |
| V69 | 安装与组合 | 隔离 home `dsh plugin --profile web add` + `--dump-config` | ✅ `dsh-save-button 0.1.9 <- link:`；配置末尾 `# == dsh-save-button` / `- id: download-button` |
| V70 | 真机 boot + bundle | 隔离 GUI（`:3246`）：`release.version="0.4.0-rc.2"`、97 entries；bundle GET 200、**36 980 B**、含 `deliverables.file.actions` 4 次 | ✅ |
| V71 | 真机 Host 路由 smoke | 匿名 401、缺/空/非法坐标 400、`path=` 400、未知会话 HEAD/GET 404 | ✅ **7/7** |
| V72 | 真机下载 E2E（真实会话数据） | 导入 `session-3d6bc55a-…` 的 `session.v4.jsonl.zstd` 后跑 `.script/reverify-rc3/routes.sh` | ✅ **18/18**：73 399 B 与 **137 590 090 B** 两例落盘 sha256 与源文件一致；GET/HEAD 头部正确、`path=` 被忽略 |

**0.4.0-rc.2 结论**：Host C3 契约断点已由能力探测消化，客户端无需改码，L0 **95/95**、真 Host 栈 **10/10**、真机路由 **18/18** 全部通过。
未重跑真实浏览器 DOM E2E（同 9.9 的限制）。

### 9.12 适配器层重构（v0.1.10 之后的工作树，尚未发版）

把「版本兼容适配」从 UI / 路由代码中分离出来：客户端兼容（图标代际、slot 适配器、声明树探测）移入同包 chunk
`lib/client.adapters.js`，Host 的 `workspaceFiles` 契约移入 `lib/host.adapters.js`；`lib/client.js` 与
`lib/index.js` 只保留版本无关的 UI 与路由逻辑。行为不变，仅结构变化。被测 DSH：0.4.0-rc.2（同上工作树），
隔离 `DSH_HOME` + 端口 3247；生产 checkout 与 3080 服务未触碰。

| # | 验证项 | 手段 | 结果 |
|---|---|---|---|
| V73 | L0 | `npm test`（Node 24.24.0） | ✅ **114/114**（30 suites；新增 `test/adapter-workspace-040.test.mjs` 与 `test/host-adapters.test.mjs`、chunk 入口/依赖守卫、harness 模拟 chunk 预载） |
| V74 | 真客户端模块系统 | 真 `createClientModuleSystem`：入口注册声明 `deps: ['./client.adapters.js']`，先下载并注册 chunk，再同步 `require` | ✅ 抓取顺序 = entry → chunk；导出完整（`adapters` / `selectAdapter` / `ICON_GENERATIONS` 等） |
| V75 | 真机 boot + 入口/chunk | 隔离 GUI（`:3247`）：`release.version="0.4.0-rc.2"`；入口 `client.js` 200（33 013 B）与同包 chunk `client.adapters.js` 200（5 748 B） | ✅ chunk 注册 `chunk: 'client.adapters.js'` 与入口 `deps` 一致 |
| V76 | 真机下载 E2E（真实会话数据） | 导入 `session-3d6bc55a-…` 后跑 `.script/reverify-rc3/routes.sh` | ✅ **18/18**：73 399 B 与 137 590 090 B 两例字节一致；Host 适配器选 `workspaceFiles.scopeOf` |
| V77 | 静态契约探针 | `probe-017.mjs` / `probe-static-rc2.mjs` / `probe-icons-matrix.mjs`（图标链改读 chunk） | ✅ 全部通过（图标链仍 5/5 `…OutlineRegular`） |

**重构结论**：适配器层现在覆盖两个半区——客户端 slot / 图标兼容与 Host `workspaceFiles` 兼容各在自己的适配器模块；
入口只做同步能力探测与调用。真实模块系统能按 `deps` 预载 chunk，真机下载链路不受影响。**未改版本号，未 push。**

## 10. 换线操作手册

`/home/liumenghan/deepseek-harness-test` 是长期工作树（**不要**直接 `mv`，改名要用
`git -C /home/liumenghan/deepseek-harness worktree move`，否则 `.git` 指针与
`.git/worktrees/*/gitdir` 会失配）。

```bash
cd /home/liumenghan/deepseek-harness-test
git fetch --tags && git checkout dsh-v0.1.5-rc.3      # 换成目标 RC tag
# 跨 tag 切换后可能残留「没有 package.json 的幽灵目录」：
# 它们被 tsdown 的 workspace 目录 glob（vendor/*、packages/*/*）匹配到，readPackageJson
# 会向上找到仓库根的 dsh-root，进而报 `Cannot find entry: ["lib/types/{index,invariant,startup}.js"]`。
for d in vendor/* packages/*/*; do [ -d "$d" ] && [ ! -e "$d/package.json" ] && echo "幽灵目录: $d"; done
# 逐个 rm -rf 上面列出的目录；另外**根目录 lib/ 也要删**（0.1.5 的 desktop-keyboard 测试产物，
# 会被 0.1.7 的 clean 校验拒绝），然后：
pnpm install && pnpm run build
```

> `pnpm run clean` 在 **0.1.7-rc.2 上本身就是坏的**：它自查每个 tsconfig 的 `outDir` 必须以 `/types`
> 结尾，而该版本 track 的 `tsconfig.desktop-keyboard-tests.json` 写的是 `lib/desktop-keyboard-test-types`
> （`scripts/clean.ts:135-143`），于是 clean 直接抛错。这条线上跳过 clean；构建完请核对产物确实是目标线
> （例如 `packages/client/ui-primitives/lib/types/icons/index.d.ts` 里应出现 `IconDownloadOutlineRegular`，
> 而不是 0.1.5 的 `IconDownloadOutline16`）。

换线后 spec 会自动切换，无需改配置。两条线的 bench 接线不同：

| | 0.1.5-rc.* | 0.1.7-rc.* |
|---|---|---|
| runtime 提供的 double | 只有 `sessions`/`workspaces`/`fileUpload`，**要自己** `new TestRemote(ctx)`；还要 provide `settingsScope` 桩（locale 插件注入它） | 自带 `stubConfigForm` 等；spec 可直接 `mount` |
| chain slot 渲染 | 自动 frame 只暴露 `renderSlot`，**chain 必须用自定义 root frame 的 `renderSlotChain`** | `renderSlot` 即够（list） |
| DOM 环境 | 无 `scripts/test-dom-environment.ts`，用 `// @vitest-environment jsdom` | 有该 setup 文件，由配置条件加载 |

0.2.0-rc.\* 的接线与 0.1.7-rc.\* 相同（有 `packages/deliverables/tool-present`、有 `scripts/test-dom-environment.ts`），
`vitest.verify.config.ts` 据前者存在与否自动选 0.1.7 线 spec，因此换到 0.2.0 后无需改配置。

0.2.1-rc.\* 还要多补两处接线：setupFiles 里去掉已被删除的 `scripts/test-invariants.ts`；
host spec 调 shared-fetch handler 时要传 owner peer（`{ principal: { kind: 'owner' } }`）。细节见 9.4 末注。

跑：

```bash
DSH_HOME=/tmp/dsh-<版本>-verify/.dsh pnpm dsh plugin --profile web add /home/liumenghan/dsh-download-button
DSH_HOME=/tmp/dsh-<版本>-verify/.dsh pnpm dsh --profile web --dump-config | grep -n download-button
./node_modules/.bin/vitest run --config .script/verify/vitest.verify.config.ts
```

## 11. 证据方法（可复现）

- 版本清单：`https://registry.npmjs.org/@deepseek-ai%2Fdsh` 的 `versions` / `dist-tags`。
- 符号/声明核对：`https://unpkg.com/<pkg>@<version>/<path>.d.ts` 与 `/lib/*.js`。
- slot 运行时校验：`@deepseek-ai/dsh-client-ui-slots@<v>/lib/index.js` 的 `register` → list 分支
  `requires options.id`。
- 官方对照注册：取 `@deepseek-ai/dsh-client-ui-deliverables@<v>/lib/client.js`，搜
  `slots.inject("conversation.chat.turnTail"`。
- 本地等价物：`.script/compat/probe-017.mjs`、`.script/compat/probe-icons-matrix.mjs`。
- 跨 tag 增量核对：`git -C /home/liumenghan/deepseek-harness diff <old-tag> <new-tag> -- <contract paths>`
  （0.2.0 兼容性检查用它对比 0.1.7-rc.2）。

## 附：CI 门禁建议

- **每次 PR**：L0 + 轻量 L1 矩阵（覆盖全部 RC），几分钟内完成。
- **每夜**：完整 RC 重量矩阵（安装探针 + Host E2E）。
- **发版前**：全矩阵 + L5 抽样（latest 与 next 各一），产物为兼容性矩阵报告，README 声明以其为准。
