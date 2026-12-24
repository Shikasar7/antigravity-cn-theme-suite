<div align="center">

# Antigravity 美化汉化套件

**为 Google Antigravity 2.0（Windows）打造的非侵入式视觉美化、0ms 中文汉化、全息遥测与效率增强套件**

[![Release](https://img.shields.io/github/v/release/Shikasar7/antigravity-cn-theme-suite?style=flat-square&color=3b82f6)](https://github.com/Shikasar7/antigravity-cn-theme-suite/releases/latest)
[![Platform](https://img.shields.io/badge/Windows-10%20%2F%2011-0ea5e9?style=flat-square)](https://github.com/Shikasar7/antigravity-cn-theme-suite)
[![Node](https://img.shields.io/badge/Node.js-%3E%3D%2022-22c55e?style=flat-square)](https://nodejs.org/)
[![Zero Deps](https://img.shields.io/badge/Dependencies-0-8b5cf6?style=flat-square)](#工作原理)
[![License](https://img.shields.io/badge/License-MIT-64748b?style=flat-square)](./LICENSE)

**零外部依赖 · 不改动官方 `app.asar` · SHA256 验签热更新 · 一键完整卸载还原**

<br />

<img src="./docs/images/hero-showcase.png" alt="Antigravity 美化汉化套件主界面预览（黑银丝绸主题与控制面板）" width="100%" />

</div>

---

## 快速上手（3 步生效）

> **前置要求**：Windows 10 / 11 + **Google Antigravity 2.0** + **Node.js `>= v22.0.0`**（零 `npm install`，未安装可执行 `winget install OpenJS.NodeJS.LTS`）

1. 前往 [Releases 最新版本](https://github.com/Shikasar7/antigravity-cn-theme-suite/releases/latest) 下载 `Antigravity-CN-Theme-Suite-vX.Y.Z.zip` 并**完整解压**。
2. 双击 **`一键安装.bat`**，选择你喜欢的默认主题，自动完成快捷方式适配与无黑窗后台守护部署。
3. **随时无损卸载**：双击解压包或 `%LOCALAPPDATA%\AntigravityThemeSuite` 下的 **`一键卸载.bat`**，100% 还原官方原版。

---

## 八套精雕视觉主题

按 `Alt + 1 ~ 8` 伴随圆形光波过渡秒切主题，按 `Alt + 0` 一键还原原生外观，支持自动昼夜切换与三档光学动效（`Alt + Shift + O`）。

<img src="./docs/images/themes-gallery.png" alt="精雕视觉主题对比画廊" width="100%" />

| 快捷键 | 主题 | 视觉特点 |
| :---: | :--- | :--- |
| `Alt + 1` | **1. 黑银丝绸**（Obsidian Silver） | 纯黑基底 + 原生 WebGL2 静谧丝绸波浪，高辨识度星曜冰蓝文件标签 |
| `Alt + 2` | **2. 暖纸莫兰迪**（Warm Paper） | 仿纸面去蓝光暖调浅色 + 古典矿物孔雀青与赤陶棕代码配色 |
| `Alt + 3` | **3. 墨玉暖暗**（Warm Obsidian） | 深夜护眼暖调深色、零冷蓝光 + 琥珀苔绿微光 |
| `Alt + 4` | **4. 霜瓷极简**（Frosted Ceramic） | 现代通透浅色 Bento 卡片质感 + 冰川折射微光 |
| `Alt + 5` | **5. 苹果液态玻璃**（Apple Liquid Glass） | 深雾渐变底色 + `28px` 通透磨砂玻璃与柔和圆角 |
| `Alt + 6` | **6. 绯墨撞色**（Crimson Ink） | Persona 5 潮流黑白红排版、颗粒宣纸底纹与硬核绯红投影 |
| `Alt + 7` | **7. 国风水墨**（Ink Wash） | 素宣竹影 × 竖排行楷题跋 × 朱砂点睛，自动联动清晰耐读的「墨韵古宋」字体 |
| `Alt + 8` | **8. 极简纯白**（Pure Minimal） | 极净灰白层级 × 柔灰胶囊气泡 × 浅灰工业代码块 × Nothing 红点点睛 |

---

## 交互动效特写

<table>
  <tr>
    <td align="center" width="44%">
      <img src="./docs/images/demo-effort-slider.gif" alt="可拖动光学推理强度滑条动效特写" width="100%" /><br />
      <sub><strong>光学推理强度滑条（<code>Alt + Shift + E</code>）</strong><br />平滑跟手拖动、星芒充能反馈与原生模型胶囊实时联动</sub>
    </td>
    <td align="center" width="56%">
      <img src="./docs/images/demo-theme-switch.gif" alt="八套主题圆形光波切肤与弹簧手风琴动效" width="100%" /><br />
      <sub><strong>圆形光波切肤 &amp; 60fps 弹簧手风琴（<code>Alt + 1 ~ 8</code>）</strong><br />无撕裂光波过渡、实时切换主题与正文排版手风琴</sub>
    </td>
  </tr>
</table>

---

## v4.0 全新效率工作流全家桶

v4.0.0 在保留零外部依赖与非侵入式架构的前提下，将套件从「美化汉化工具」全面升级为 **Antigravity 桌面端生产力工作台**：

<img src="./docs/images/v4-command-and-context.png" alt="v4.0 全能命令面板、上下文四维占用透视与效率增强控制台" width="100%" />

<br />

<img src="./docs/images/v4-workflow-suite.png" alt="v4.0 多级会话树与原生中文操作菜单、Git 改动审查双栏 Diff 与会话脱敏导出" width="100%" />

### 1. 全能命令面板、跨会话全文检索 & Prompt 模板库（`Alt + K`）
- **三合一命令中枢**：按 `Alt + K`（或点击顶栏「命令」胶囊）秒开命令面板，支持中文与拼音首字母检索全部 29+ 套件指令与主题。
- **跨会话全文检索（输入 `? `）**：本地倒排索引全量 `transcript.jsonl`，毫秒级定位历史对话片段与所属会话。
- **内置 Prompt 模板库（输入 `> `）**：支持预设与自定义高频研发提示词，带 `{{变量}}` 填充并一键直填输入框。

### 2. 多级父子会话树、子智能体分屏 & 原生中文右键菜单
- **自动父子归组**：自动识别由父会话新建或交接衍生的子会话形成多级树状结构；**默认展开父子会话、折叠子智能体节点**，一键展开分屏实时追踪子智能体活动流。
- **原生操作完整桥接 & 归档筛选**：支持在会话树内直接调用 Antigravity 原生操作菜单（重命名、置顶、标为未读、复制、分叉、拆分、停止、归档、删除，全项 0ms 中文汉化），默认隐藏已归档独立会话并提供顶部 `归档 N` 一键显隐开关。

### 3. 上下文四维深度透视 & 60fps 丝滑液面药丸（`Alt + Shift + Q`）
- **四维构成与 Top 5 吞噬源**：实时拆解「系统规则 / 用户提问 / 模型推理 / 工具返回负载」四大维度的精确 Token 占比，列出 **Top 5 上下文吞噬源**，点击即可定位对应对话轮次；当工具负载过高时主动引导一键 `/compact`。
- **60fps 物理液面重构**：重构硼硅玻璃试管与迷你液位药丸为精确周期贝塞尔正弦波 + GPU `translate3d` 持久 DOM，切换页签或实时刷新遥测全程丝滑零卡顿，同步增强浅色主题告警段对比度。
- **动态模型配额联动**：5h / 7d 滚动配额池与当前活跃模型实时同步，完整保留近 28 日异界远征历与 6 枚实绩徽章。

### 4. Git 改动审查与安全快照（`Alt + Shift + G`）、会话脱敏导出（`/export`）与后台智能提醒
- **Git 改动审查抽屉**：源码文件优先排序，内置清晰**双栏行号 Diff** 与横向滚动查看，并支持在不干扰主工作区的前提下创建 / 恢复本地**安全快照（Stash）**。
- **会话安全脱敏导出**：支持「精简问答 / 完整审计 / 新会话交接摘要」三种 Markdown 导出形态，默认开启隐私脱敏（自动替换本机用户目录、工作区路径及常见 Token 凭证），纯本地解析、零额外模型调用。
- **前台零打扰智能提醒 & 额度耗尽自动续跑**：后台长任务完成或需要审批时提供柔和提示音、Win32 任务栏闪烁与桌面通知；检测到 429 / 5h 限额用尽停机后，在会话内展示类 Claude Code 倒计时自动续跑提示卡（支持多会话排队、一键立即继续或取消，兼容 2.43+ Lexical 输入框命令级自动续发）。
- **原生 `/theme` 壁纸预设协同**：`zh-cn-experience` 插件同步内置 4 套符合 Antigravity 2.43+ 官方规范的 `/theme` 原生主题与 SVG 宣纸水墨壁纸；按 `Alt + 0` 切回原生外观即可在享受官方首页/聊天壁纸的同时完整保留套件 HUD、推理强度滑块与会话树。

---

## 核心特色与基础能力

<img src="./docs/images/features-hud.png" alt="全息遥测、冒险日志与效率增强控制台特写" width="100%" />

### 1. 正文视觉绝对居中（仿 Claude Code）& 自由阅读排版
- **告别左侧边栏挤压偏右**：默认启用 **「视觉居中」**，动态测量侧栏与辅助面板宽度自动补偿，让正文栏与输入框精准落于屏幕水平正中（窗口缩放或展开辅助面板时实时自适应防裁切，也可一键切回「原生居中」）。
- **全参数 60fps 滑块微调**：在控制面板 → **视觉主题 → 正文居中与阅读排版** 中自由拖动调节 **正文水平位置微调（`-280px ~ +280px`）**、**正文栏宽度（`560–1360px`）**、**文字大小（`85–130%`）**、**正文行高（`1.45–2.15`）**、**段落间距（`4–24px`）**，除内置 3 套中文字体外还支持直接输入任意本机已安装字体名。

### 2. 点 `×` 瞬隐免重载 & CDP 毫秒级秒挂载
- **告别重开转圈与草稿丢失**：Antigravity 开启常驻托盘后点 `×` 原生会销毁窗口；套件在不改 `app.asar` 的前提下，将点击 **`×`** 或按 **`Alt + Shift + H`** 转为真隐藏到后台，再次点托盘/任务栏/桌面图标或按热键 **0ms 瞬开、原对话与输入框草稿完整保留**（按住 `Shift + ×` 可原生关闭）。
- **新窗口 `< 50ms` 秒挂载**：通过 CDP 浏览器级 `Target.setDiscoverTargets` 事件直推，新建窗口瞬间完成主题与中文注入，并严格校验页面目标范围（仅注入 Antigravity 主窗口）。

### 3. 全息上下文遥测、5h / 7d 配额池 & 可拖动推理强度滑条
- **输入框实时 HUD**：直读本机官方 `transcript.jsonl`（零私密 RPC 探测、零虚构），紧贴发送键展示 `tok/s · 缓存命中 % · ◔ 上下文占比`，底部常驻 512K 三段光谱进度条。
- **可拖动推理强度滑条（`Alt + Shift + E`）**：跟手拖动或键盘 `← / →` 静默切换 `低 / 中 / 高 / 极高` 推理强度。

### 4. 0ms 无闪烁中文汉化、本地文件增强 & 安全热更新
- **首帧前同步汉化（`Alt + Shift + L`）**：在 `MutationObserver` 微任务首帧绘制前同步翻译（含设置页、原生会话右键菜单与子菜单），物理跳过代码/终端/编辑器防误翻；划选英文段落浮现一键双语对照翻译，内置官方中文体验插件 `zh-cn-experience`。
- **长对话与文件提效**：右侧自适应对话节点刻度轨 +「↓ 回到底部」胶囊、长代码块双端折叠、文件右键 **置前打开所在文件夹**、左键 `.html / .svg` 内置实时渲染预览（按住 `Alt` 看源码）。
- **SHA256 验签免重启热更新**：定时或手动检查 GitHub Releases，核验 `SHA256` 后保留用户配置热刷新窗口，客户端更新后自动自愈快捷方式。

---

## 快捷键速查

| 快捷键 / 操作 | 功能说明 |
| :--- | :--- |
| `Alt + K` | 打开 / 收起全能命令面板（输入 `? ` 跨会话全文检索，`> ` 开 Prompt 模板库） |
| `Alt + Shift + T` | 打开 / 收起美化汉化与效率增强控制面板 |
| `Alt + Shift + Q` | 展开 / 收起上下文四维透视、5h / 7d 配额池与冒险日志 |
| `Alt + Shift + G` | 打开 / 收起 Git 改动审查（双栏行号 Diff）与安全快照抽屉 |
| `Alt + 1` ~ `Alt + 8` | 八套视觉主题秒切（`Alt + 0` 原生样式，兼容 2.43+ `/theme` 壁纸并保留全套效率 HUD） |
| `Alt + Shift + H` 或点 `×` | 真隐藏到后台 / 0ms 秒开免重载（`Shift + ×` 原生关闭） |
| `Alt + Shift + E` | 打开 / 收起可拖动推理强度滑条 |
| `Alt + Shift + L` | 中英文界面 0ms 热切换 |
| `Alt + Shift + O` | 切换光学动效强度（沉浸 / 柔光 / 关闭） |

---

## 工作原理

套件完全运行在外部进程，通过官方标准 Chrome DevTools Protocol（CDP）与本机 Win32 API 协同工作，**绝不修改 `app.asar` 或篡改客户端文件**：

```mermaid
flowchart LR
    A["无黑窗后台守护 cli.mjs"] -->|"CDP Target.setDiscoverTargets (<50ms)"| B["Antigravity 2.0 渲染窗口"]
    B -->|"Shadow DOM 主题 / 0ms 汉化 / HUD"| B
    B -->|"CDP Runtime.addBinding (零额外端口)"| C["本地桥接 native-bridge.mjs"]
    C --> D["transcript.jsonl 遥测 / 资源管理器置前 / HTML 预览"]
    A -->|"Win32 0% CPU 消息循环"| E["boss-key.mjs (点 × 瞬隐 / Alt+Shift+H)"]
    A -->|"SHA256 验签"| F["GitHub Releases 免重启热更新"]
```

---

## 仓库结构与本地开发

<details>
<summary>展开查看目录结构与本地构建/测试命令</summary>

```text
├── docs/images/              # README 展示配图（不打入发行 ZIP）
├── build-release.ps1         # 一键构建可分发 ZIP + SHA256SUMS.txt + manifest.json
├── installer/                # Windows 交互式一键安装 / 卸载脚本
├── plugin/zh-cn-experience/  # 官方规范中文体验插件（规则 + 技能 + 4 套原生 /theme 壁纸预设）
└── theme-suite/              # 核心零依赖 Node.js 守护进程、八套主题与自动化测试
    ├── src/
    │   ├── themes.mjs             # 八套精雕主题、四套字体预设与核心布局 CSS
    │   ├── optical-module.mjs     # 光学样式、60fps 液位动效与响应式排版 CSS
    │   ├── runtime-bundle.mjs     # 自包含浏览器运行时（控制台 / 命令面板 / 会话树 / 遥测 / Diff）
    │   ├── telemetry-collector.mjs# 增量式 transcript.jsonl 遥测、四维构成透视与 5h/7d 配额池
    │   ├── session-tree.mjs       # 多级父子会话树、子智能体状态聚合与归档过滤
    │   ├── search-indexer.mjs     # 跨会话全文倒排检索索引引擎
    │   ├── git-inspector.mjs      # Git 工作区状态、源码优先双栏 Diff 与安全快照管理
    │   ├── session-exporter.mjs   # 会话 Markdown / 新会话交接摘要脱敏导出引擎
    │   ├── cdp-client.mjs         # 零依赖 CDP 客户端与浏览器级事件秒挂载
    │   ├── boss-key.mjs           # Win32 点击 × 真隐藏、全局瞬隐与任务栏闪烁提醒
    │   ├── native-bridge.mjs      # 零端口 CDP 原生文件/遥测/Git/检索/导出/更新桥接
    │   ├── updater.mjs            # GitHub Releases SHA256 验签热更新与快捷方式自愈
    │   └── cli.mjs                # watch / apply / update / switch / restore CLI
    └── tests/suite.test.mjs       # 自动化单元测试套件（27 项全量回归校验）
```

```powershell
# 运行全量单元测试
node --test .\theme-suite\tests\suite.test.mjs

# 本地构建可分发压缩包与 manifest.json
powershell -ExecutionPolicy Bypass -File .\build-release.ps1
```

</details>

## License

[MIT](./LICENSE)
