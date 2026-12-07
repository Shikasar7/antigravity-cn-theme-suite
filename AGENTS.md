# Antigravity 美化汉化套件 (`antigravity-cn-theme-suite`) 项目上下文与开发规范

> 本文件由 Antigravity 在当前工作区自动加载，用于保持多会话之间的架构一致性、性能红线与发版纪律。

## 1. 项目概览

- **项目名称**：Antigravity 美化汉化套件（`antigravity-cn-theme-suite`）
- **GitHub 仓库**：`Shikasar7/antigravity-cn-theme-suite`
- **定位**：面向 Google Antigravity 2.0（Windows 桌面版）的零外部依赖、非侵入式桌面主题美化、0ms 简体中文汉化、本地遥测与 5h/7d 配额 HUD、光学阅读排版定制、非破坏关闭隐藏与全局老板键（`Alt + Shift + H`）、文件 UX 增强以及 GitHub Releases SHA256 热更新套件。

### 核心目录
- `theme-suite/src/`：核心运行时、光学排版模块、遥测采集器、CDP 客户端、CLI 与老板键守护源码
  - `runtime-bundle.mjs`：注入层主运行时（主题、汉化、阅读排版、遥测弹窗、热更新 UI）
  - `optical-module.mjs`：光学样式与响应式容器查询 CSS
  - `telemetry-collector.mjs`：增量式本地 `transcript.jsonl` 解析与 5h/7d 配额池统计
  - `cdp-client.mjs` / `cli.mjs` / `boss-key.mjs`：CDP 浏览器级监听（`< 50ms` 即时挂载）与窗口隐藏守护
- `theme-suite/scripts/build-preview.mjs`：生成离线 `theme-suite/dist/runtime.js`
- `theme-suite/tests/suite.test.mjs`：单元测试（`node --test`）
- `plugin/zh-cn-experience/`：仓库同步版官方中文体验插件（含规则与技能）
- `installer/`：`install.ps1`、`uninstall.ps1` 与发布包说明 `RELEASE_README.md`
- `build-release.ps1`：构建发布 ZIP、生成 `SHA256SUMS.txt` / `manifest.json`，并执行隐私路径扫描与 `.ps1` AST 语法检查
- `docs/images/`：README 展示图与动图（不打入 Release ZIP）

---

## 2. 核心架构约束与红线

1. **零外部依赖**：仅使用 Node.js `>= 22` 内置模块，不引入第三方 npm 依赖。
2. **非侵入与完全可卸载**：
   - 严禁修改 Antigravity 安装目录中的 `app.asar`。
   - 严禁手工直接篡改 `~/.gemini/config/config.json`。
   - 严禁探测或调用未文档化的内部 Host / Language Server RPC。
   - 必须保证随时可通过 `一键卸载.bat` 100% 干净还原。
3. **真实本地遥测**：所有上下文占用、缓存命中率、5h / 7d 滚动配额池与冒险日志数据均严格来自本地 `~/.gemini/antigravity/brain/<convId>/.system_generated/logs/transcript.jsonl`（带 DOM 降级），严禁伪造数据。
4. **热更新安全**：热更新必须校验 GitHub Release 资产（`manifest.json` / `SHA256SUMS.txt`）的 SHA256，且升级过程保留用户原有的 `config.json` 和 `backup-shortcuts.json`。
5. **隐私安全**：任何提交到仓库或打包进 Release 的文件都严禁包含个人用户名或本机私有盘符路径（`build-release.ps1` 会自动扫描拦截）。
6. **视觉与性能红线**：
   - 界面图标统一采用 Apple SF Symbols / Linear 风格的单色或双色矢量 SVG，**禁止在 UI 中使用 Emoji**。
   - 严禁使用 `document.body.innerText` 触发全页同步回流。
   - 严禁对滚动消息列表中的每个子项施加 `backdrop-filter`，仅在焦点浮层/弹窗使用。
   - 动效与 WebGL 背景遵循低帧率与空闲 0fps 休眠策略；JSONL 解析采用字节偏移量增量读取与定时剪枝。

---

## 3. 已知关键技术细节（避坑清单）

- **多个 `[data-testid="autoscroll-viewport"]`**：Antigravity 页面中同时存在主对话区和右侧抽屉的 `autoscroll-viewport`。阅读排版居中逻辑严禁全局作用于 `[data-testid="autoscroll-viewport"]`，必须限定在当前活动对话 `paneEl` 内通过 `data-agy-chat-wrap="1"` / `data-agy-chat-col="1"` 精确绑定，并优先匹配 `[data-testid="autoscroll-viewport"] > div.mx-auto.w-full`。
- **窗口后台恢复**：当窗口处于 `visibilityState === 'hidden'` 期间重载时，首次加载仍应拉取遥测并在 `visibilitychange -> visible` 时立即刷新遥测与阅读排版绑定，避免切回前台时停留在 `100% / READY` 或错位状态。
- **PowerShell 5.1 注意事项**：
  - 不支持 `&&` 链接命令，应使用 `; if ($LASTEXITCODE -eq 0) { ... }`。
  - 在 `node -e` 中内联字符串时 PowerShell 会吞掉双引号，调试脚本优先使用单引号 Here-String（`@'...'@`）或临时脚本文件。
  - 所有分发用 `.ps1` 文件必须保持 UTF-8 with BOM 编码（`build-release.ps1` 会自动处理并做 AST 校验）。

---

## 4. 日常开发、验证与热重载流程

1. 修改 `theme-suite/src/` 下的源码。
2. 重新构建离线产物：
   ```powershell
   node .\theme-suite\scripts\build-preview.mjs
   ```
3. 运行单元测试（需全部通过）：
   ```powershell
   node --test .\theme-suite\tests\suite.test.mjs
   ```
4. 本机热重载到运行中的 Antigravity 窗口：
   - 重启 Windows 计划任务 `AntigravityThemeWatch`（`Stop-ScheduledTask -TaskName AntigravityThemeWatch; Start-ScheduledTask -TaskName AntigravityThemeWatch`）。
   - 用 `node .\theme-suite\src\cli.mjs status` 或通过 `127.0.0.1:9222` 的 CDP 会话验证实时 DOM/样式状态。

---

## 5. 发版纪律（严格执行）

- **禁止自动发版**：完成修复或新功能后，仅在本地验证并热重载，**不要自动升级版本号或发布 GitHub Release**；只在用户明确提出发版（例如“发版”、“帮我发版”）时执行。
- **版本同步位置**（4 处保持一致）：
  1. `theme-suite/package.json`
  2. `theme-suite/src/runtime-bundle.mjs`
  3. `build-release.ps1`
  4. `installer/install.ps1`
- **构建与发布步骤**：
  1. 运行 `.\build-release.ps1 -Version X.Y.Z`（确认隐私扫描、AST 校验与 ZIP 构建全部通过）。
  2. 运行 `node --test .\theme-suite\tests\suite.test.mjs` 确认测试全绿。
  3. 提交代码并推送 `origin/main`。
  4. 使用 `gh release create vX.Y.Z ...` 发布，**Release 标题必须固定使用格式**：
     `Antigravity 美化汉化套件 vX.Y.Z`
