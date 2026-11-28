# Antigravity 2.0 四风格应用内切换美化套件

零外部依赖（基于本地 Node.js `v22+` 原生 `WebSocket`），**不改动任何官方安装包或 `app.asar`**，通过本地 CDP 运行时注入，在 Antigravity 2.0 桌面端内提供 **四套精雕主题 + 轻量中文 UI 汉化 + 字体/圆角/缩放调校** 的应用内自由切换能力。

## 内置四套主题 + 原生还原

| 快捷键 | 主题 ID | 名称 | 风格特点 |
| :--- | :--- | :--- | :--- |
| `Alt + 1` | `midnight` | **暮夜靛蓝** | Catppuccin / Tokyo Night 冷调深色护眼，代码块高亮清晰 |
| `Alt + 2` | `warm-paper` | **暖纸莫兰迪** | 仿宣纸暖底 + 低饱和青灰/陶土矿物色，日间长文阅读极舒适 |
| `Alt + 3` | `warm-obsidian` | **墨玉暖暗** | 暖调深黑石质表面 + 琥珀/鼠尾草点缀，深夜零冷蓝光 |
| `Alt + 4` | `frosted-ceramic` | **霜瓷极简** | 轻雾面浅底 + 悬浮白卡与柔和阴影，现代 Bento 通透质感 |
| `Alt + 0` | `native` | **官方原生默认** | 一键零残留还原客户端原始外观 |

更多应用内快捷键：
- `Alt + Shift + T`：展开 / 收起右下角悬浮切换面板
- `Alt + Shift + L`：实时热切换界面中文 / 英文（内置代码区物理隔离，绝不误翻代码与路径）

---

## 快速上手（Windows）

### 方式 1：先离线体验全部四套效果（无需重启客户端）
直接用浏览器打开 [preview.html](./preview.html)，点击右下角悬浮胶囊或按 `Alt + 1~4` / `Alt + Shift + T` 即可实时体验全部功能。

### 方式 2：挂载到 Antigravity 2.0 桌面客户端
1. **首次使用**：彻底退出当前 Antigravity（含系统托盘），然后在 PowerShell 中运行：
   ```powershell
   powershell -ExecutionPolicy Bypass -File %LOCALAPPDATA%\AntigravityThemeSuite\scripts\Start-Antigravity-Theme.ps1
   ```
   （若希望脚本自动帮你重启 Antigravity，可附加 `-Restart` 参数。）
2. **创建桌面一键快捷方式（推荐）**：
   ```powershell
   powershell -ExecutionPolicy Bypass -File %LOCALAPPDATA%\AntigravityThemeSuite\scripts\Create-Desktop-Shortcut.ps1
   ```
   之后每天直接双击桌面上的 **「Antigravity (四风格美化版)」** 即可自动带入应用内切换面板。

### 一键无损还原
- 应用内：按 `Alt + 0` 或在悬浮面板中点击 **「恢复官方原生默认样式」**。
- 命令行彻底卸载悬浮窗与样式：
  ```powershell
  powershell -ExecutionPolicy Bypass -File %LOCALAPPDATA%\AntigravityThemeSuite\scripts\Restore-Native.ps1
  ```

---

## 常用 CLI 命令

```powershell
cd %LOCALAPPDATA%\AntigravityThemeSuite
node src/cli.mjs watch                   # 常驻监听并自动注入新打开的窗口
node src/cli.mjs apply                   # 单次立即注入
node src/cli.mjs switch warm-paper       # 远程切换为暖纸莫兰迪
node src/cli.mjs lang off                # 临时关闭中文 UI 汉化
node src/cli.mjs inspect                 # 探测客户端实际 CSS 变量（便于后续按版本精调）
node src/cli.mjs restore                 # 无损恢复原生状态
node --test tests/suite.test.mjs         # 运行自动化测试
```

## 自定义默认偏好

直接编辑 [config.json](./config.json) 即可调整默认主题（`defaultTheme`）、默认是否开启中文 UI（`defaultLangZh`）、默认字体（`system` / `sarasa` / `wenkai`）、圆角（`compact` / `balanced` / `soft`）、停靠角（`bottom-right` / `top-right` / `bottom-left`）以及自定义的 `antigravityExePath`。在 `watch` 模式下保存 `config.json` 会自动热同步到窗口。
