# Antigravity 美化汉化套件 `v4.0` 效率增强包需求分析、技术设计与验收标准

> **核心结论**：本方案对标 Claude Code 与 Codex 桌面端的高频研发工作流，在不修改官方 `app.asar`、不探测私有内部 RPC、保持 Node.js `>= 22` 零外部依赖的前提下，规划 **8 大非侵入式效率特性**（F1 全能命令面板、F2 后台完成/待审批提醒与瞬唤、F3 跨会话全文检索与 Prompt 库、F4 `/context` 上下文大户拆解、F5 `/export` 脱敏导出与新会话交接摘要、F6 Git 改动审查与悬空快照回退、F7 官方用量被动 DOM 镜像校准与 7d 瓶颈池修复、F8 左侧栏多级父子会话树），分阶段平滑演进并支持 100% 干净卸载。

---

## 1. 背景与需求分析

### 1.1 现状痛点与对标分析

套件在 `v3.9.2` 已完成视觉主题、0ms 中文汉化、正文光学居中、点击 `×` 真隐藏（`Alt + Shift + H`）以及 5h / 7d 本地配额遥测。但在高强度多任务编码场景下，对比 **Claude Code** 与 **Codex（CLI / Desktop）**，Antigravity 2.0 仍存在 6 处明显的效率断点：

| 编号 | 场景痛点 | 对标标杆特性 | Antigravity 2.0 现状 | 套件切入方式 | 优先级 |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **F1** | 快捷键分散在 7 组组合键中，且缺少一键折叠思考块、复制末条代码等高频键盘流动作 | Codex `Cmd + K` 命令面板 / Claude Code 键盘流 | 原生无统一增强命令入口，消息微操需反复滚屏手点 | Shadow DOM 全能命令面板（`Alt + K`）+ 局部 DOM 键盘微操 | **P0** |
| **F2** | Agent 跑长任务或卡在「等待命令审批 / 提问」时，切到后台干活容易漏看干等 | Codex 桌面通知 + Claude Code `Notification` 提示音 | 窗口失焦或 `Alt + Shift + H` 隐藏后无主动声光唤醒 | `transcript.jsonl` + DOM 双源去抖判定 + Web Audio 合成音 + Win32 任务栏闪烁/点击瞬唤 | **P0** |
| **F3** | 历史会话增多后难以按报错词/文件名找回旧方案；优秀长 Prompt 难以跨会话复用 | Claude Code `/resume` & `Ctrl + R` / Codex 全局检索 | 原生侧栏仅便于浏览近期标题，无本地全文秒搜与 Prompt 模板库 | `native-bridge` 增量字节索引 `transcript.jsonl` + 本地 Prompt 历史与模板库 | **P0** |
| **F4** | 已知上下文占 `60%+`，却不知道是哪次大文件读取、长日志输出还是规则吃满了窗口 | Claude Code `/context` 上下文构成透视 | 原生仅显示总百分比，套件现有光谱仅粗分三段 | 扩展 `telemetry-collector` 统计本轮次类别占比与 **Top 5 上下文吞噬源** | **P1** |
| **F5** | 长会话归档沉淀繁琐；跨窗口开新会话承接上下文时需手工翻找总结 | Claude Code `/export` 对话导出 | 原生无一键导出脱敏 Markdown 与结构化交接摘要按钮 | 解析 `transcript.jsonl` 导出精简/完整 `.md`（自动路径脱敏）+ 一键生成交接 Prompt | **P1** |
| **F6** | Agent 连改多文件后需切回 IDE 查 Diff；改崩时缺少不动分支历史的轻量代码回退网 | Codex Session Diff 面板 + Claude Code `/rewind` 代码回退 | 对话内查看全局工作区增删统计与一键回退单轮代码较繁琐 | `native-bridge` 只读调用本机 `git diff` + `git stash create` 悬空对象零污染快照 | **P2** |
| **F7** | 套件本地估算的 5h/7d 配额与官方「用量统计」存在偏差，且 7d 汇总把 3 池分母相加摊薄 | 真实配额精确对齐与倒计时同步 | 官方真实配额仅在 hover「查看官方用量」或设置页时短暂呈现，套件本地估算缺少锚点校准 | 被动监听官方用量弹层/设置页 DOM 文本建立本地校准锚点 + 增量平滑推演 + 修复 7d 瓶颈池公式与 `% left` 汉化 | **P0** |
| **F8** | `invoke_subagent` 派生的子智能体会话默认被原生侧栏隐藏，且无法将关联普通会话折叠成多级树 | Claude Code 多级缩进可折叠子会话树 | 原生侧栏为 `@tanstack/react-virtual` 平铺虚拟列表，隐藏 Agent 子会话且不支持多级缩进 | `session-tree.mjs` 自动解析 `transcript.jsonl` 父子链 + `session-tree.json` 手动多级嵌套 + 零碰撞侧栏「会话树」覆层与子会话实时追踪抽屉 | **P0** |

### 1.2 架构边界与「有所不为」原则

> [!IMPORTANT]
> 所有新增设计严格服从项目 `AGENTS.md` 六大红线：**零第三方 npm 依赖、严禁修改 `app.asar`、严禁手工篡改 `~/.gemini/config/config.json`、严禁探测未文档化内部 RPC、UI 严禁使用 Emoji（统一采用单色/双色线性矢量 SVG）、任何产物零个人隐私路径残留**。

下列能力因强依赖宿主未公开内部状态，明确**不纳入套件魔改范围**（交由官方原生迭代）：
- **服务端对话状态树分叉/回退**（套件仅在 F6 提供工作区本地文件层面的安全快照回退，不伪造服务端历史回滚）；
- **直接读写 `~/.gemini/config/config.json` 权限白名单**（避免破坏客户端配置完整性）；
- **拦截或篡改进行中的工具调用参数**。

---

## 2. 总体架构设计

### 2.1 模块拓扑与职责划分

在维持单一后台守护进程（`cli.mjs`）与单一 Win32 辅助子进程（`boss-key.mjs`）零额外端口架构的基础上，按高内聚原则拆分 3 个纯内置模块并扩展既有桥接协议：

```mermaid
flowchart TB
    subgraph Browser["Antigravity 渲染窗口 (Shadow DOM 隔离层)"]
        RT["runtime-bundle.mjs<br/>主运行时与快捷键路由"]
        CP["全能命令面板 (Alt + K)<br/>模糊匹配 / 键盘流微操"]
        ATT["后台提醒状态机<br/>Web Audio 合成音 + 系统通知"]
        HUD["全息遥测卡扩展<br/>/context 大户榜 + /export 导出"]
        GD["Git 改动审查抽屉<br/>Diff 高亮预览 + 快照回退"]
        RT --> CP
        RT --> ATT
        RT --> HUD
        RT --> GD
    end

    subgraph Daemon["Node.js >= 22 零依赖守护进程 (cli.mjs)"]
        NB["native-bridge.mjs<br/>CDP Runtime.addBinding 零端口桥接"]
        TC["telemetry-collector.mjs<br/>增量 JSONL 解析 + Top 5 占用拆解"]
        SI["search-indexer.mjs (新增)<br/>跨会话增量全文检索 + Prompt 库"]
        EX["session-exporter.mjs (新增)<br/>脱敏 Markdown 导出 + 交接摘要生成"]
        GI["git-inspector.mjs (新增)<br/>只读 Git Diff + 悬空快照管理"]
        BK["boss-key.mjs (扩展)<br/>点 × 真隐藏 + FlashWindowEx 闪烁瞬唤"]
        NB --> TC
        NB --> SI
        NB --> EX
        NB --> GI
        NB --> BK
    end

    subgraph Storage["本机只读数据源与可卸载缓存"]
        BR["~/.gemini/antigravity/brain/<br/>transcript.jsonl (只读)"]
        WS["当前工作区 .git (只读 Diff / 悬空对象)"]
        AD["%LOCALAPPDATA%/AntigravityThemeSuite/<br/>config.json | cache/ | snapshots/"]
    end

    Browser <-->|"CDP Binding 异步 JSON"| NB
    TC -.->|"字节偏移增量只读"| BR
    SI -.->|"分块流式只读"| BR
    EX -.->|"按需只读"| BR
    GI -.->|"子进程白名单参数"| WS
    SI --> AD
    GI --> AD
```

### 2.2 新增 `native-bridge` 动作契约总表

所有前后端通信继续复用 `window.__agyNativeBridge`（零 HTTP 端口暴露、不受页面 CSP 限制），统一返回 `{ ok: boolean, error?: string, ...data }`：

| `action` 名称 | 所属特性 | 入参摘要 | 返回摘要 | 超时保护 |
| :--- | :---: | :--- | :--- | :---: |
| `notify-attention` | F2 | `{ kind: 'completed' \| 'waiting', flashTaskbar: boolean }` | `{ flashed: boolean, hiddenState: boolean }` | `1500ms` |
| `wake-window` | F2 | `{}` | `{ shown: boolean }`（唤醒并置前隐藏/最小化窗口） | `1500ms` |
| `search-transcripts` | F3 | `{ query: string, limit?: number, scope?: 'all' \| 'prompts' }` | `{ hits: SearchHit[], indexedSessions: number, tookMs: number }` | `3000ms` |
| `prompts-crud` | F3 | `{ op: 'list' \| 'save' \| 'pin' \| 'delete', item?: PromptItem }` | `{ history: PromptItem[], templates: PromptItem[] }` | `1500ms` |
| `inspect-context` | F4 | `{ conversationId: string }` | `{ categories: CategoryStat[], topConsumers: ConsumerItem[] }` | `2000ms` |
| `export-session` | F5 | `{ conversationId: string, mode: 'clean' \| 'full' \| 'handoff', redactPaths: boolean, saveToFile?: boolean }` | `{ markdown: string, savedPath?: string, stats: ExportStats }` | `3000ms` |
| `git-status-diff` | F6 | `{ cwd: string, file?: string }` | `{ isRepo: boolean, branch: string, files: GitFileStat[], patch?: string }` | `3000ms` |
| `git-snapshot` | F6 | `{ cwd: string, op: 'list' \| 'create' \| 'restore', sha?: string, files?: string[], label?: string }` | `{ snapshots: SnapshotMeta[], backupSha?: string }` | `4000ms` |
| `get-session-tree` | F8 | `{ activeConvId?: string }` | `{ nodes: SessionNode[], manualParents: Record<string, string>, collapsedIds: string[], aliases: Record<string, string> }` | `2500ms` |
| `update-session-tree` | F8 | `{ op: 'set-parent' \| 'unparent' \| 'toggle-collapse' \| 'set-alias', convId: string, parentId?: string, alias?: string }` | `{ ok: boolean, manualParents, collapsedIds, aliases }` | `1500ms` |
| `read-subsession-feed` | F8 | `{ conversationId: string, limit?: number }` | `{ ok: boolean, conversationId, status, turns, toolSteps, updatedAt }` | `2000ms` |

---

## 3. 核心特性详细设计

### 3.1 F1：全能命令面板与键盘流微操（Command Palette `Alt + K`）

#### 功能与交互设计
1. **统一入口**：默认快捷键 `Alt + K`（避免与编辑器原生 `Ctrl + P` / `Ctrl + K` 冲突，可在设置中自定义），在 Shadow DOM 顶层居中唤出 `560px` 宽度的毛玻璃命令面板。
2. **双模检索**：
   - **默认指令模式**：直接输入中文、英文或拼音首字母（内置轻量常用字首字母映射表，约 `1.5KB`）筛选全部套件动作：切换六套主题、切换视觉居中/字体排版、打开 `/context` 大户榜、导出当前对话、一键 `/compact`、检查热更新、清理 `scratch` 等。
   - **前缀检索模式**：输入 `? ` 直接切入 **跨会话全文检索（F3）**；输入 `> ` 直接切入 **历史 Prompt 与模板库（F3）**。
3. **高频键盘流微操指令**（限定在当前活动对话 `paneEl` 内执行）：
   - **折叠 / 展开全部思考与工具步骤**：定位活动 `paneEl` 内已渲染的思考折叠头与工具步骤按钮，按当前展开比例批量切换，单批最多操作可见视口及邻近 `80` 个节点，避免超长会话卡顿。
   - **复制最后一条 AI 回复 / 最后一个代码块**：从活动 `paneEl` 末尾倒序查找最后一个助手消息容器或 `pre > code` 节点，写入 `navigator.clipboard.writeText()` 并弹出轻提示。
   - **对话轮次快速跳转（`Alt + [ / ]`）**：复用现有右侧对话刻度轨的节点定位缓存，平滑滚动至上一条 / 下一条用户提问。

---

### 3.2 F2：任务完成 / 待人工审批智能提醒与瞬唤（Smart Attention & Wakeup）

#### 为什么不采用插件 `hooks.json` 的 `PreToolUse` / `Stop`
实测 Antigravity 插件 `hooks.json` 在 Windows 下通过 `cmd /c` 派生外部进程：若挂载在工具生命周期上，每次工具调用会增加 `80–150ms` 进程创建开销，且 Hook 进程无法直接感知渲染窗口当前是否失焦、也无法捕获「前端弹出命令审批按钮正在等待点击」的精确时机。因此在 **`runtime-bundle.mjs` + 既有 `boss-key.mjs` Win32 线程** 内闭环实现，平时 CPU 开销严格为 `0%`。

#### 状态流转与双源防误报设计

```mermaid
stateDiagram-v2
    [*] --> IDLE
    IDLE --> RUNNING: 检测到发送提问 / 停止生成按钮出现 / JSONL 新增回合
    RUNNING --> WAITING_APPROVAL: 活动窗格出现审批按钮或提问卡片 (持续 >= 800ms)
    RUNNING --> COMPLETED: 停止按钮消失且末条 PLANNER_RESPONSE 落盘稳定 (>= 1200ms)
    WAITING_APPROVAL --> RUNNING: 用户点击批准或提交回答
    WAITING_APPROVAL --> IDLE: 用户取消执行
    COMPLETED --> IDLE: 窗口重新获得焦点 或 开启下一轮输入
```

1. **触发前置条件**：仅当满足以下任一后台条件时才发出提醒，用户正在前台盯屏时**绝不打扰**：
   - `document.visibilityState === 'hidden'`（包含已被 `Alt + Shift + H` 或点 `×` 隐藏至后台的状态）；
   - `!document.hasFocus()`（用户切到了浏览器、IDE 或终端等其他窗口）；
   - 且本轮 `RUNNING` 持续时长 `>= 5s`（过滤 2 秒内秒回的短问答，阈值可配；但 `WAITING_APPROVAL` 不受最短时长限制，一旦卡审批立即提醒）。
2. **三通道分级通知**（在控制面板可独立开关）：
   - **Web Audio 纯合成轻音效**：使用 `AudioContext` 实时合成双正弦泛音包络（零音频文件体积）：
     - `COMPLETED`：`C5 (523Hz) -> G5 (784Hz)` 清脆上行双音（时长 `220ms`，音量峰值 `0.12`）；
     - `WAITING_APPROVAL`：`E5 (659Hz) -> E5 (659Hz)` 柔和提示双叩音，明确区分“跑完了”和“等你点确认”。
   - **Win32 任务栏橙色闪烁**：在 `boss-key.mjs` 的 `AgyBossKey` C# 类中新增 `FlashWindowEx` P/Invoke 与线程消息 `WM_CMD_FLASH = 0x0405`（`FLASHW_TRAY | FLASHW_TIMERNOFG`，窗口获焦自动停闪）。
   - **系统原生通知与一键瞬唤**：调用 Chromium `new Notification(title, { body, silent: true })`；用户点击通知横幅时触发 `notification.onclick -> callNativeBridge('wake-window')`，若窗口此前被点 `×` 隐藏到后台，`boss-key.mjs` 立即执行 `ShowAllHidden()` 并置前聚焦。

---

### 3.3 F3：跨会话全文检索与 Prompt 历史/模板库（Global Search & Prompt Vault）

#### 跨会话增量索引器（`theme-suite/src/search-indexer.mjs`）
1. **索引数据源**：扫描 `~/.gemini/antigravity/brain/<convId>/.system_generated/logs/transcript.jsonl`，提取：
   - `convId`、最后活跃时间 `updatedAt`、工作区目录名（从首轮上下文或路径推断）；
   - 会话自动标题（取首条 `USER_INPUT` 前 `48` 字符清洗换行）；
   - 紧凑可检索文本块：仅抽取 `USER_INPUT` 与 `PLANNER_RESPONSE` 的文本正文及涉及的文件基名，**跳过冗长的工具原始 stdout/大文件内容**，使索引体积缩小 `85%+`。
2. **增量更新与内存红线**：
   - 持久化索引缓存位于 `%LOCALAPPDATA%\AntigravityThemeSuite\cache\search-index.json`，记录每个 `convId` 的 `{ mtimeMs, size, parsedOffset }`；
   - 每次打开搜索面板时仅对 `mtimeMs` 变化的会话做字节偏移量追加解析；单会话保留高价值文本上限 `64KB`，总内存占用严格控制在 `< 15MB`；
   - 查询支持多关键词空格分词（AND 匹配）、大小写不敏感子串定位，并返回命中上下文前后各 `45` 字符高亮片段（`<mark>` 转义渲染，防 XSS）。
3. **Prompt 历史与模板库（Prompt Vault）**：
   - 存储于 `%LOCALAPPDATA%\AntigravityThemeSuite\prompt-vault.json`（升级版本时与 `config.json` 一并保留，卸载时清理）；
   - **自动历史**：用户在输入框回车或点发送时，若文本长度 `>= 12` 字符且不含疑似密钥串（正则过滤 `sk-...`、`ghp_...`、`AIza...`、Bearer Token），自动去重记入最近 `100` 条历史；
   - **快捷模板**：支持新建命名模板并插入动态变量（`{{date}}`、`{{clipboard}}`），选中后通过模拟标准 `InputEvent` 写入当前对话输入框并保持光标在末尾。

---

### 3.4 F4：`/context` 上下文大户透视面板（Context Breakdown Inspector）

#### 解析算法与展示设计
在现有全息遥测弹窗（`Alt + Shift + Q`）顶部标签栏新增 **「占用透视」** 页签，调用 `inspect-context` 对当前会话 `transcript.jsonl`（从最新一次成功 `CHECKPOINT` 之后起算；若未压缩过则从头起算）做精细归因：

1. **四维结构占比条**：
   - **系统与规则基线（System & Rules）**：取会话首轮 `firstInputBaseline`（含系统提示词、全局/工作区 `AGENTS.md`、已激活 Skills 与 MCP 工具 Schema）；
   - **用户指令与附件文本（User Prompts）**：累计有效窗口内 `USER_INPUT` 折算 Token；
   - **模型推理与回复（Model Output）**：累计 `PLANNER_RESPONSE` 输出 Token；
   - **工具返回负载（Tool Payloads）**：累计 `GENERIC` / 工具结果文本折算 Token（按字符与最新真实 `input_tokens + cache_read_tokens` 总量做比例归一化校准，确保四项之和与真实总上下文 `100%` 对齐，不虚报）。
2. **Top 5 上下文吞噬源排行榜**：
   - 遍历有效窗口内每一轮事件，按单条折算 Token 降序排列前 5 名（例如：`#Turn 14 · 工具输出 · read_file (runtime-bundle.mjs) · ~18.4k tok (11.2%)`）；
   - 点击条目可直接在主对话视口平滑滚动定位到对应轮次附近；
   - 当「工具返回负载」占比 `> 45%` 或总上下文 `> 75%` 时，底部显示醒目的一键 **`/compact` 压缩建议条**。

---

### 3.5 F5：一键 `/export` 导出与「新会话交接摘要」生成（Session Exporter）

#### 三种导出形态（`theme-suite/src/session-exporter.mjs`）
1. **精简问答版（`mode: 'clean'`）**：仅保留元数据头（导出时间、模型、轮次数）+ 每一轮「用户提问」与「AI 最终回复」，剔除中间试错工具日志，适合直接存为项目技术笔记或发给同事审阅。
2. **完整审计版（`mode: 'full'`）**：在问答之间以 GFM `<details><summary>工具步骤 (N 步 · 耗时 Xs)</summary>...</details>` 折叠块保留工具调用摘要与每轮 Token/缓存命中指标。
3. **新会话交接包（`mode: 'handoff'`）**：专为「上下文快满或跨会话续接开发」设计，纯本地确定性提炼（零额外大模型请求消耗）生成可直接粘贴到新会话首句的结构化 Prompt：
   - 当前工作区与分支信息；
   - 本会话原始需求（首轮提问）与最近 3 轮进展结论；
   - 本会话读取/修改频次最高的 Top 10 关键文件路径清单；
   - 当前上下文与配额快照，以及待确认事项占位栏。

#### 强制隐私脱敏流水线（默认开启）
导出与复制前默认经过 `redactSensitivePaths(markdown)`：
- 自动将当前系统用户名目录（`os.homedir()` 及其正反斜杠、URL 编码变体）统一替换为 `~`；
- 自动掩码常见凭据字面量（`ghp_[A-Za-z0-9]{20,}`、`sk-[A-Za-z0-9_-]{20,}`、`x-antigravity-csrf-token` 等）；
- 用户可选择「复制到剪贴板」或直接写入工作区 `docs/` / 下载目录。

---

### 3.6 F6：工作区 Git 改动审查与安全代码快照回退（Git Diff & Safe Snapshot）

#### 核心交互与零污染快照机制

```mermaid
sequenceDiagram
    participant U as 用户 / 前端抽屉
    participant NB as native-bridge.mjs
    participant GI as git-inspector.mjs
    participant Git as 本机 Git CLI (只读/悬空对象)

    U->>NB: git-snapshot { op: "create", cwd, label: "Turn #8 修改前" }
    NB->>GI: 校验 cwd 合法且含 .git
    GI->>Git: git stash create (不改 HEAD、不改暂存区、不入 stash 栈)
    Git-->>GI: 返回悬空 Commit SHA (若工作区有未提交改动)
    GI->>GI: 若返回空 (工作区干净) 则记录当前 HEAD SHA
    GI-->>U: 保存元数据至 snapshots/<repoHash>.json (上限 20 条)

    Note over U,Git: 当 Agent 改崩代码需要回退时
    U->>NB: git-snapshot { op: "restore", cwd, sha, files }
    NB->>GI: 先执行一次 git stash create 生成自动保险快照 (backupSha)
    GI->>Git: git checkout <sha> -- <targetFiles>
    GI-->>U: 返回成功提示 +「撤销本次回退 (恢复至 backupSha)」按钮
```

1. **只读工作区探测**：从当前会话 `transcript.jsonl` 或页面已渲染的 `file:///` 链接自动推断活跃工作区根目录（需存在 `.git`），调用 `git status --porcelain=v1 -uall` 与 `git diff --numstat` 展示变更文件列表、`+新增 / -删除` 行数徽标及轻量双色 Diff 视图。
2. **零历史污染快照（`git stash create`）**：
   - 与普通 `git stash push` 不同，`git stash create` 仅在 `.git/objects` 中创建一个悬空树对象并返回 SHA，**工作区文件纹丝不动、暂存区不变、`git log` 与 `git stash list` 零垃圾记录**（未引用的悬空对象会在数周后由 Git 原生 GC 自然回收）；
   - **双重防丢保护**：执行任何快照回退（单文件或整轮）前，强制先为当前工作区现场自动生成一枚 `auto-backup` 保险快照，回退后底部 Toast 提供 **「撤销回退」** 按钮，彻底杜绝误点丢代码。
3. **安全加固**：所有 `spawn('git', args, { cwd, shell: false })` 均禁用 Shell 拼接，严格传递参数数组并使用 `--` 分隔修订号与文件路径，杜绝命令注入。

---

### 3.7 F7：官方用量被动 DOM 镜像校准与 7d 瓶颈池修复（Official Quota Calibration）

#### 问题根因
1. **7d 汇总分母摊薄缺陷**：`theme-suite/src/telemetry-collector.mjs` 原先计算底部「本周额度 (7d)」时，把 `Gemini Pro (120M) + Gemini Flash (240M) + Claude (72M) = 432M` 合并为统一分母；当用户主要使用 Gemini Pro 时，未使用的 Flash/Claude 分母将真实消耗比例摊薄 `3.6x`（例如官方剩 `83%` 时套件误显 `96%`）。
2. **本地估算基线偏乐观**：Google AI Pro 实测 5h 池约为 `7.6M` 加权 Token，原预设 `12M` 偏高导致无校准时估算偏松。
3. **`% left` 汉化漏网**：Antigravity 原生用量弹层将数字和 `% left` 拆分为多个子节点，导致 `i18n` 单文本节点正则未命中。

#### 零私密 RPC 的合规校准方案

```mermaid
flowchart LR
    DOM["原生「用量统计」弹层 / 设置页 DOM<br/>(无加载转圈时稳定文本)"] -->|"纯被动 MutationObserver 解析<br/>(零后台网络/RPC探测)"| ANC["本地官方锚点 (localStorage)<br/>gemini5h / gemini7d / claude5h / claude7d<br/>{ pct, resetAtMs, syncedAtMs, baseWeighted }"]
    TEL["transcript.jsonl 真实增量<br/>(deltaWeightedTokens)"] --> CAL["平滑融合计算器"]
    ANC --> CAL
    CAL --> UI["顶栏 5h 胶囊 + 全息配额池<br/>展示对齐值 + 「官方已对齐」标识"]
```

1. **修复本地估算基线与 7d 瓶颈池口径**（`telemetry-collector.mjs`）：
   - 校准 `POOL_BUDGETS` 默认参考预算更贴近 Google AI Pro 实测（`geminiPro`: 5h `7.6M` / 7d `48M`；`geminiFlash`: 5h `18M` / 7d `140M`；`claude`: 5h `6.5M` / 7d `42M`）；
   - 底部「本周额度 (7d)」汇总改为**瓶颈池口径（取各模型池 `remainingPct7d` 的最小值及其对应 `resetText7d`）**，并注明对应瓶颈模型名，彻底消除跨池分母摊薄失真。
2. **被动 DOM 镜像同步器**（`runtime-bundle.mjs`）：
   - 当用户悬停「查看官方用量」或打开「设置 → 模型与用量」且弹层右上角**无加载转圈（spinner 已消失）**时，被动扫描该弹层内的 `Gemini` 与 `Claude & GPT` 区块文本，兼容中英文标签解析：
     - `Weekly limit` / `每周额度` → `remainingPct`（匹配 `(\d+)%\s*left` 或 `剩余\s*(\d+)%`）+ `resetMs`（解析 `6 天 4 小时` / `6d 4h` / `2 小时 43 分钟` / `2h 43m`）；
     - `5h limit` / `5 小时额度` → 同理提取 `remainingPct` 与 `resetMs`；
   - 将解析结果连同**锚定瞬间的本机加权 Token 快照 `baseWeighted`** 写入 `localStorage`（仅在重置周期未过期前有效；到达 `resetAtMs` 后自动失效回落为 `100% / READY`）；
   - 锚定之后若本机继续产生新 Token（`deltaWeighted = currentWeighted - baseWeighted > 0`），按 `effectivePct = max(0, anchorPct - round(deltaWeighted / poolBudget * 100))` 平滑递减，倒计时实时按 `resetAtMs - Date.now()` 精确跳秒/分钟；
   - 在配额池标题旁显示「**官方对齐 · Xm 前**」徽标（悬浮显示同步详情，点击「官方用量 ↗」即可随时刷新一次官方读数）；
   - 同步补齐 `% left` 的碎片文本节点汉化（如 `83% left` → `剩余 83%`）。

---

### 3.8 F8：左侧栏多级父子会话树与子会话实时追踪（Multi-Level Sub-Session Tree）

#### 关键实测约束（避坑说明）
实测 Antigravity 2.0 左侧栏 `[data-testid="conversation-list-sidebar"]` 采用 **`@tanstack/react-virtual` 绝对定位虚拟列表**（每行外层容器带 `position: absolute; transform: translateY(...)`）。若强行往虚拟列表内部插入子行或移动原生行节点，会直接导致行叠压和滚动闪烁。

因此采用 **「双模零冲突架构」**：绝不破坏原生虚拟列表行位置，而在左侧栏区域内无缝提供 **`原生列表 | 会话树`** 双视图切换，并在原生列表行内仅挂载无侵入的子会话计数微标。

```mermaid
flowchart TB
    subgraph Backend["Node 后端: session-tree.mjs"]
        SCAN["增量扫描 transcript.jsonl<br/>解析 invoke_subagent -> childConvId & Role & Status"]
        MANUAL["读取/持久化 session-tree.json<br/>manualParents / collapsedIds / aliases"]
        MERGE["合并树构造器 (防环校验)<br/>支持 1~4 级嵌套 + 自动归并 Subagent"]
        SCAN --> MERGE
        MANUAL --> MERGE
    end

    subgraph SidebarUI["左侧栏无缝增强 (runtime-bundle.mjs)"]
        SW["侧栏顶栏轻切换条: 原生列表 | 会话树"]
        BADGE["原生列表模式: 父会话行仅追加 ↳ N 计数角标 + 右键菜单"]
        TREE["会话树模式: 正常流式多级缩进树 (覆盖侧栏滚区，跟随 --d-* 主题)<br/>父会话 ⌄ -> 子会话 (Subagent 状态点 / 手动嵌套) -> 孙会话"]
        DRAWER["子会话分屏追踪抽屉 (不切走主会话实时流式看思考/工具/结论)"]
        SW --> BADGE
        SW --> TREE
        TREE -->|"点击标题: 直接导航 /c/<id>"| NAV["原生 SPA 无刷新切会话"]
        TREE -->|"点击分屏图标"| DRAWER
    end

    MERGE <-->|"get-session-tree / update-session-tree"| SidebarUI
```

#### 核心实现细节
1. **后端父子关系采集与持久化（`theme-suite/src/session-tree.mjs`）**：
   - **自动发现 Subagent 父子链**：复用字节偏移增量缓存扫描各会话 `transcript.jsonl`，精准匹配 `PLANNER_RESPONSE.tool_calls` 中的 `invoke_subagent`（提取 `Role`、`TypeName`）与紧随其后的 `GENERIC` 返回体中的 `"conversationId": "<uuid>"`，并通过后续 `SYSTEM_MESSAGE (sender=<childId>)` 或子会话最新日志状态判断 `status: 'running' | 'completed'`；
   - **手动多级嵌套配置**：保存于 `%LOCALAPPDATA%\AntigravityThemeSuite\session-tree.json`（纳入 `updater.mjs` 热更新保留白名单，卸载自动清理），支持：
     - `set-parent`（内置祖先环检测，严禁 A→B→A 循环嵌套，最大深度限制 `4` 级）；
     - `unparent`（移回顶层）；
     - `toggle-collapse`（记忆每个父节点 `⌄ / ▸` 折叠状态）；
     - `set-alias`（为会话设置本地易读展示名，不修改服务端数据）；
   - **子会话实时追踪流（`read-subsession-feed`）**：按需只读解析指定 `childConvId` 的 `transcript.jsonl`，返回最近轮次的提问、工具调用摘要、最新回复与运行状态，供分屏抽屉查看。
2. **前端侧栏双视图与右键挂载（`runtime-bundle.mjs`）**：
   - 在 `[data-testid="conversation-list-sidebar"]` 上方插入极紧凑的 `原生列表 | 会话树` 切换条（也可在 `Alt + K` 命令面板一键切换）；
   - **「会话树」视图**：完全匹配当前 6 套主题配色，采用标准流式缩进（每级缩进 `16px` + 柔和左侧树引导线），复刻 Claude Code 风格的多级折叠体验（`父会话 ⌄` → 缩进子会话 → 缩进孙会话），自动识别的 Subagent 子会话带脉冲蓝（运行中）/ 翠绿（已完成）状态点与角色徽标；
   - **无刷新跳转 + 分屏追踪**：点击任意节点优先查找原生 `<a href="/c/<id>">` 触发点击，若为被原生隐藏的 Subagent 子会话，则通过 `window.history.pushState` + `PopStateEvent`（回退直接打开「分屏追踪抽屉」）直达查看；每条节点旁均提供「分屏围观」按钮，无需离开主会话即可实时查看子会话完整过程；
   - **右键 / `···` 管理菜单**：任意普通会话支持一键「挂为某会话的子会话（弹出模糊搜索父节点选择器）」、「移回顶层」、「设为别名」、「导出 Markdown」。

---

## 4. 方案权衡、风险与合规审计

| 评估维度 | 潜在风险 | 缓解与架构保障措施 |
| :--- | :--- | :--- |
| **渲染帧率与内存** | 跨会话搜索或折叠操作引起主线程掉帧、V8 堆暴涨 | 搜索索引全部跑在外部 Node 守护进程并限制单会话 `64KB`；前端面板使用虚拟/分页截断（最多渲染前 `30` 条命中），绝不读取 `document.body.innerText`，滚动列表子项禁用 `backdrop-filter`。 |
| **后台守护 CPU** | 提醒状态监测或 Git 轮询常驻耗电 | **零后台 Git 轮询**（仅在打开 Git 抽屉或显式点击创建快照时调用）；提醒状态复用既有 `pollIntervalMs` 与 `MutationObserver`，窗口隐藏闲置时 `boss-key.mjs` 维持 `GetMessage` 阻塞 `0%` CPU。 |
| **热更新兼容性** | 升级套件时覆盖用户收藏的 Prompt 模板 | 更新 `updater.mjs` 保留白名单，在保留 `config.json` 与 `backup-shortcuts.json` 的基础上同步保留 `prompt-vault.json`。 |
| **100% 干净卸载** | 新增索引缓存与快照元数据残留在 `%LOCALAPPDATA%` | `installer/uninstall.ps1` 原生按整个 `%LOCALAPPDATA%\AntigravityThemeSuite` 目录递归移除，天然 100% 清空 `cache/`、`snapshots/` 与 `prompt-vault.json`，工作区 `.git` 分支历史零残留。 |
| **视觉一致性** | 新增面板图标风格割裂或混入 Emoji | 在 `runtime-bundle.mjs` 的 `UI_ICONS` 统一新增 Apple SF Symbols / Linear 风格 `1.6px` 描边矢量 SVG（搜索、铃声、图层拆解、导出、分支对比、时光回退），严禁任何 Emoji。 |

---

## 5. 分阶段交付路线图

1. **Phase 1（核心效率闭环 · 已落地）**：交付 **F1 全能命令面板 (`Alt + K`) & 键盘流微操** + **F2 后台完成/待审批提醒与瞬唤** + **F5 `/export` 脱敏导出与交接摘要**。
2. **Phase 2（数据与知识检索 · 已落地）**：交付 **F3 跨会话全文检索与 Prompt 历史/模板库** + **F4 `/context` 上下文大户透视页签**。
3. **Phase 3（代码安全网 · 已落地）**：交付 **F6 工作区 Git 改动审查抽屉与 `git stash create` 悬空快照回退**。
4. **Phase 4（用量精准化与多级会话树 · 本轮推进）**：先交付 **F7 官方用量被动 DOM 镜像校准与 7d 瓶颈池修复**，再交付 **F8 左侧栏多级父子会话树与子会话实时追踪**。

---

## 6. 验收标准（Acceptance Criteria）

### 6.1 功能验收清单

- [ ] **AC-F1（命令面板与微操）**：按 `Alt + K` 在 `< 16ms` 内弹出命令面板，支持中英文及首字母模糊筛选、`↑ / ↓ / Enter / Esc` 全键盘操作；在含思考块与代码块的真实会话中执行「一键折叠/展开思考块」与「复制最后一个代码块」100% 准确生效，且不影响右侧辅助抽屉。
- [ ] **AC-F2（智能提醒与瞬唤）**：
  - 窗口处于前台聚焦状态时，对话结束**不触发**声音或系统通知（零打扰）；
  - 窗口切到后台或通过 `Alt + Shift + H` / 点 `×` 隐藏后，当任务完成（持续 `>= 5s`）或进入待审批状态时，`1.5s` 内触发对应合成提示音与任务栏闪烁；点击系统通知可 `0ms` 唤起已隐藏的 Antigravity 窗口并置前。
- [ ] **AC-F3（跨会话搜索与 Prompt 库）**：在本地存在 `>= 20` 个历史会话目录时，首次增量建索引耗时 `< 800ms`，二次检索响应耗时 `< 50ms`；搜索中文/英文关键词能准确高亮上下文片段；保存的 Prompt 模板支持一键无损填入原生输入框且热更新后不丢失。
- [ ] **AC-F4（`/context` 透视）**：全息遥测卡新增「占用透视」页签，四维分类占比之和等于 `100%`，能准确列出当前有效窗口（`/compact` 后自动重置基线）的 Top 5 上下文消耗轮次与对应工具/文件摘要。
- [ ] **AC-F5（`/export` 与交接包）**：精简版、完整版、交接摘要三种模式导出的 Markdown 排版合法；开启脱敏时导出文本中**零本机用户名与敏感 Token 残留**。
- [ ] **AC-F6（Git 审查与快照回退）**：在 Git 工作区内能准确展示未提交文件 `+N / -M` 统计与单文件 Diff；创建快照前后 `git status`、`git log -1`、`git stash list` 完全不变；修改文件后执行单文件或整轮回退可精确还原，且点击「撤销回退」能从自动保险快照无损恢复刚才的修改。
- [ ] **AC-F7（官方用量校准与 7d 修复）**：
  - 未校准时，底部「本周额度 (7d)」严格等于各模型池 `remainingPct7d` 的最小值（瓶颈池），不再出现 3 池分母相加摊薄失真；
  - 当用户悬停官方「查看官方用量」且加载转圈消失后，套件在 `1s` 内被动捕获 Gemini 与 Claude 的 5h / 7d 百分比与重置倒计时，顶栏 `5h` 胶囊与配额池进度条立即与官方读数误差 `<= 1%` 且倒计时一致，并展示「官方已对齐」状态；
  - 锚定后继续对话产生新消耗时，百分比按增量平滑扣减；到达 `resetAtMs` 后自动清零恢复 `100% / READY`；官方弹层中的 `XX% left` 同步正确汉化为 `剩余 XX%`。
- [ ] **AC-F8（左侧栏多级父子会话树）**：
  - 绝不破坏原生 `@tanstack/react-virtual` 虚拟列表布局（原生模式下滚动零重叠、零闪烁）；
  - 切换至侧栏「会话树」视图后，能自动发现并挂出当前工作区历史会话中由 `invoke_subagent` 派生的全部子智能体会话（带角色名与运行中/已完成状态点），支持多级 `⌄ / ▸` 折叠展开；
  - 支持右键或 `···` 菜单将任意普通会话手动挂为其他会话的子会话（支持最多 4 级嵌套，自动拦截循环引用），刷新窗口或热更新后层级与折叠状态完整保留；
  - 点击普通子会话可无刷新切换；点击 Subagent 子会话支持直接打开或通过右侧「分屏追踪抽屉」实时浏览其思考、工具步骤与结果。

### 6.2 性能、安全与工程质量红线验收

- [ ] **零外部依赖与构建校验**：`theme-suite/package.json` 保持 `dependencies` 为空；`node .\theme-suite\scripts\build-preview.mjs` 离线单文件构建成功。
- [ ] **单元测试全绿**：在 `theme-suite/tests/suite.test.mjs` 新增覆盖「路径脱敏器、上下文 Top 5 拆解、增量搜索索引、Prompt 敏感词过滤、Git 快照参数安全构造、新增桥接动作路由」的自动化测试，`node --test .\theme-suite\tests\suite.test.mjs` 100% 通过。
- [ ] **发布包安全扫描**：运行 `.\build-release.ps1` 时，所有 `.ps1` 文件通过 UTF-8 with BOM 与 PowerShell AST 语法校验，且全仓及 Release 产物隐私路径扫描 `0` 告警。
- [ ] **无损卸载验证**：执行 `一键卸载.bat` 后，客户端外观恢复原生，任务栏钩子与热键注销，`%LOCALAPPDATA%\AntigravityThemeSuite`（含新增缓存与快照索引）被彻底移除。
