# Antigravity 美化汉化套件（Antigravity CN Theme Suite）

> 面向 **Google Antigravity 2.0（Windows 桌面版）** 的非侵入式美化、汉化、全息遥测、本地文件增强与 **GitHub Releases 自动热更新** 套件。
> **零外部依赖 · 不改动官方 `app.asar` · 支持一键完整还原卸载。**

---

## 核心亮点

### 1. 六套精雕视觉主题（`Alt + 1 ~ 6` 圆形光波切肤，`Alt + 0` 一键还原原生）

| 快捷键 | 主题名 | 风格特色 |
| :--- | :--- | :--- |
| `Alt + 1` | **1. 黑银丝绸（Obsidian Silver）** | 纯黑基底 + 原生零依赖 WebGL2 中心静谧阅读丝绸波浪，正文黑曜丝绒护眼，星曜冰蓝高辨识度文件标签 |
| `Alt + 2` | **2. 暖纸莫兰迪（Warm Paper）** | 复古去蓝光暖调纸面 + 古典矿物孔雀青文件标签与赤陶棕代码配色 |
| `Alt + 3` | **3. 墨玉暖暗（Warm Obsidian）** | 暖调深色深夜护眼、零冷蓝光 + 琥珀苔绿炉火微芒 |
| `Alt + 4` | **4. 霜瓷极简（Frosted Ceramic）** | 现代通透浅色 Bento 质感 + 冰川折射光晕 |
| `Alt + 5` | **5. 苹果液态玻璃（Apple Liquid Glass）** | 极简深雾渐变底色 + `28px` Apple 通透磨砂玻璃质感 + 柔和圆角卡片 |
| `Alt + 6` | **6. 绯墨撞色（Crimson Ink）** | Persona 5（女神异闻录 5）潮流游戏 UI × 极简黑白红手记排版：92% 纯净颗粒宣纸留白、斜切黑红星芒角标、硬核 `5px` P5 绯红偏移投影、斜切绯红印章按钮 |

### 2. 全息上下文遥测、5h 模型配额池、一键 `/compact` & 异世界冒险日志

- **可拖动光学推理滑条（`Alt + Shift + E`）**：支持鼠标按住平滑跟手拖动与键盘 `← / →` 微调，松手自动弹性吸附并静默联动 Antigravity 原生模型菜单（`低 / 中 / 高 / 极高`），切换完毕卡片常驻不自动退出。
- **输入框实时遥测、一键 `/compact` 与即时「已压缩」反馈**：紧贴发送按钮展示 `TPS tok/s · 缓存命中 % · ◔ 上下文占比`，输入框正下方常驻精确上下文占用百分比与三段光谱条；超 80% 时支持点击 **「一键 `/compact`」** 自动唤起并选中原生斜杠压缩指令胶囊，执行 `/compact` 后即时识别 `CHECKPOINT` 日志并切为翠绿色 `✦ 已压缩` 状态（直读本机官方 `transcript.jsonl`，零私密 RPC 探测、零虚构）。
- **双栏硼硅玻璃详卡（`Alt + Shift + Q`）**：512K 动画液位试管、真实模型采样验真（`VERIFIED`）、System / Conversation / Tools 三段占比、5h 滚动模型配额池进度条、近 28 日异界远征历（支持单日回合/魔力战报交互与 6 枚真实数据驱动的冒险者公会实绩徽章）、以及一键安全清理临时 `scratch` 缓存。

### 3. 全量 0ms 零闪烁中文汉化（`Alt + Shift + L`）+ 划词双语翻译 + 精致控制面板

- **全量 0ms 首帧前同步汉化**：全部新增/变更 UI 节点（含设置页与子标签切换、下拉菜单、浮层）均在 `MutationObserver` 微任务首帧绘制前同步翻译，物理跳过代码/终端/编辑器子树，彻底杜绝先闪英文再跳中文。
- **SF Symbols / Linear 风格控制面板**：顶部三段式页签（视觉主题 / 效率增强 / 更新工具）+ 60fps CSS Grid 弹簧折叠卡片 + 统一极简线性 SVG 图标体系；支持悬浮胶囊「常规 / 贴边防抖 / 顶栏收纳」三种停靠模式。
- **长对话交互提效**：对话区右侧自适应「迷你节点刻度轨」（悬停预览、点击平滑直达并高亮目标轮次，自动避让滚动条与辅助面板）+「↓ 回到底部」胶囊；长代码块支持顶部/底部双端一键折叠与语言标签。
- 划选任意英文段落或思考内容自动浮现双语对照翻译按钮；内置官方规范中文体验插件 `plugin/zh-cn-experience`（全局简体中文规范 + `zh-code-review` 代码审查技能 + `zh-tech-doc` 中文技术文档技能）。

### 4. 本地文件增强 & 零加载「点 × 瞬隐秒开」（零额外端口 CDP 持久桥接）

- **点 × 真隐藏免重载 & 全局热键（`Alt + Shift + H`）**：不改动 `app.asar`，通过 Per-Monitor-V2 DPI 感知的超轻量 Win32 钩子与全局热键，让点击窗口右上角 `×` 改为真隐藏到后台而不销毁 `BrowserWindow`；再次点击系统托盘、任务栏/桌面图标或按 `Alt + Shift + H` 均可 **0ms 秒开、直接保留上次对话界面与输入框草稿**（按住 `Shift + ×` 放行原生关闭；守护退出/卸载时自动还原窗口）。
- **CDP 浏览器级事件秒挂载（`< 50ms`）**：通过 `/json/version` 直连浏览器级 WebSocket 订阅 `Target.setDiscoverTargets`，新建或重建窗口瞬间完成主题与汉化挂载。
- **文件右键菜单增强**：支持在对话与面板中的任意文件链接右键 **打开所在文件夹（资源管理器高亮定位并自动置前激活）**、**复制完整路径**、**系统默认打开** 与 **内置预览 HTML**。
- **HTML / SVG 内置实时渲染预览**：左键点击 `.html` / `.htm` / `.svg` 链接直接在右侧滑出实时渲染面板（自动内联同目录相对路径 CSS / JS / 图片，按住 `Alt` 点击走原版源码打开）。

### 5. GitHub Releases 安全自动热更新 & 快捷方式自愈

- **后台自动无感热更新**：守护进程默认每 12 小时静默检查 GitHub Releases 最新版本，也可在悬浮面板（`Alt + Shift + T`）点击 **「检查更新 / 立即热更新」** 或运行 `node src/cli.mjs update` 手动触发。
- **强安全验签**：每次更新强制核验下载压缩包的 **SHA256**（来自 Release 附件 `manifest.json` / `SHA256SUMS.txt`），校验不通过立即中止；更新后完整保留本机个性化 `config.json` 并无缝重启守护进程热刷新当前窗口，**无需重启 Antigravity**。
- **快捷方式自愈**：若 Antigravity 官方更新覆盖了快捷方式启动参数，守护进程会在后台自动补回调试端口，最大程度抗客户端更新。

---

## 快速安装（Windows 10 / 11）

### 前置要求
- 已安装 **Google Antigravity 2.0** 桌面客户端
- **Node.js `>= v22.0.0`**（零 `npm install`，若未安装可执行 `winget install OpenJS.NodeJS.LTS`）

### 安装步骤
1. 前往 [Releases 页面](https://github.com/Shikasar7/antigravity-cn-theme-suite/releases/latest) 下载最新的 `Antigravity-CN-Theme-Suite-vX.Y.Z.zip` 并**完整解压**。
2. 双击 **`一键安装.bat`**，按提示选择默认主题即可自动部署无黑窗后台守护并适配原版快捷方式。
3. 如需卸载，随时双击解压包或 `%LOCALAPPDATA%\AntigravityThemeSuite` 下的 **`一键卸载.bat`** 即可 100% 还原原版状态。

---

## 应用内快捷键速查

| 快捷键 / 操作 | 说明 |
| :--- | :--- |
| `Alt + Shift + T` | 打开 / 收起美化汉化控制面板（主题 / 动效 / 字体 / 自动热更新） |
| `Alt + 1` ~ `Alt + 6` | 六套主题秒切 |
| `Alt + 0` | 一键恢复官方原生外观 |
| `Alt + Shift + O` | 切换光学动效强度（沉浸 / 柔光 / 关闭） |
| `Alt + Shift + L` | 中英文界面热切换 |
| `Alt + Shift + E` | 打开 / 收起可拖动推理强度滑条 |
| `Alt + Shift + Q` | 展开 / 收起全息遥测与 5h 模型配额详卡 |
| `Alt + Shift + H` | 全局瞬隐到后台 / 0ms 秒开唤起（或直接点窗口 `×`，保留对话与草稿；`Shift + ×` 原生关闭） |

---

## 仓库结构与本地构建

```text
├── build-release.ps1         # 一键构建可分发 ZIP + SHA256SUMS.txt + manifest.json
├── installer/                # Windows 交互式一键安装 / 卸载脚本
├── plugin/zh-cn-experience/  # 官方规范中文体验插件（规则 + 技能）
└── theme-suite/              # 核心零依赖 Node.js 守护进程、六套主题、热更新引擎与测试
    ├── src/
    │   ├── themes.mjs        # 六套精雕主题与核心布局 CSS
    │   ├── runtime-bundle.mjs# 自包含浏览器运行时（Shadow DOM 控制台 + 滑条 + 遥测）
    │   ├── updater.mjs       # GitHub Releases SHA256 验签热更新与快捷方式自愈
    │   ├── native-bridge.mjs # 零端口 CDP 原生文件/遥测/更新桥接
    │   ├── boss-key.mjs      # Win32 全局瞬隐秒开热键与点击 × 真隐藏服务
    │   └── cli.mjs           # watch / apply / update / switch / restore CLI
    └── tests/suite.test.mjs  # 自动化单元测试套件
```

本地测试与打包命令：

```powershell
# 运行自动化测试
node --test .\theme-suite\tests\suite.test.mjs

# 本地构建可分发压缩包与 manifest.json
powershell -ExecutionPolicy Bypass -File .\build-release.ps1
```

## License

[MIT](./LICENSE)
