param(
  [switch]$Silent,
  [string]$InstallDir = '',
  [string]$PluginRoot = '',
  [string]$StartupDirOverride = '',
  [string[]]$ShortcutRootsOverride = @(),
  [string]$DefaultTheme = '',
  [switch]$SkipPlugin,
  [switch]$SkipAutoLaunch,
  [switch]$SkipScheduledTask,
  [switch]$SkipStartMenuShortcuts,
  [switch]$RestartAntigravity,
  [int]$Port = 9222
)

$ErrorActionPreference = 'Stop'

# 兼容直接运行 payload\installer\install.ps1 或由根目录 一键安装.bat 调用
$InstallerDir = $PSScriptRoot
$PayloadDir = Split-Path -Parent $InstallerDir
$PluginSrcDir = Join-Path $PayloadDir 'plugin\zh-cn-experience'
$SuiteSrcDir = Join-Path $PayloadDir 'theme-suite'

if (-not (Test-Path $SuiteSrcDir)) {
  Write-Host "[错误] 未找到套件核心目录: $SuiteSrcDir，请先完整解压压缩包后再运行安装。" -ForegroundColor Red
  exit 1
}

$targetSuiteDir = if ($InstallDir) { $InstallDir } else { Join-Path $env:LOCALAPPDATA 'AntigravityThemeSuite' }
$targetPluginRoot = if ($PluginRoot) { $PluginRoot } else { Join-Path $env:USERPROFILE '.gemini\config\plugins' }
$targetPluginDir = Join-Path $targetPluginRoot 'zh-cn-experience'
$targetStartupDir = if ($StartupDirOverride) { $StartupDirOverride } else { [Environment]::GetFolderPath('Startup') }

function Test-NodeRequirement {
  $nodeCmd = Get-Command node.exe -ErrorAction SilentlyContinue
  if (-not $nodeCmd) {
    return [PSCustomObject]@{ Ok = $false; Path = $null; Version = '未安装' }
  }
  $verStr = (& $nodeCmd.Source -v 2>$null).Trim()
  $major = 0
  if ($verStr -match '^v(\d+)\.') { $major = [int]$Matches[1] }
  return [PSCustomObject]@{ Ok = ($major -ge 22); Path = $nodeCmd.Source; Version = $verStr }
}

function Find-AntigravityExe {
  $candidates = @(
    (Join-Path $env:LOCALAPPDATA 'Programs\antigravity\Antigravity.exe'),
    (Join-Path $env:LOCALAPPDATA 'Programs\Antigravity\Antigravity.exe'),
    (Join-Path $env:LOCALAPPDATA 'Antigravity\Antigravity.exe'),
    (Join-Path $env:LOCALAPPDATA 'Programs\Google\Antigravity\Antigravity.exe'),
    (Join-Path $env:ProgramFiles 'Antigravity\Antigravity.exe'),
    (Join-Path $env:ProgramFiles 'Google\Antigravity\Antigravity.exe')
  )
  foreach ($p in $candidates) {
    if ($p -and (Test-Path $p)) { return $p }
  }
  # 回退扫描开始菜单与桌面快捷方式
  $wsh = New-Object -ComObject WScript.Shell
  $scanDirs = @(
    (Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs'),
    [Environment]::GetFolderPath('Desktop')
  )
  foreach ($dir in $scanDirs) {
    if (-not (Test-Path $dir)) { continue }
    foreach ($lnk in (Get-ChildItem $dir -Recurse -Filter '*.lnk' -ErrorAction SilentlyContinue)) {
      try {
        $sc = $wsh.CreateShortcut($lnk.FullName)
        if ($sc.TargetPath -match 'Antigravity\.exe$' -and (Test-Path $sc.TargetPath)) {
          return $sc.TargetPath
        }
      } catch {}
    }
  }
  return ''
}

function Read-Choice {
  param([string]$Prompt, [string]$Default)
  if ($Silent) { return $Default }
  $ans = Read-Host $Prompt
  if ([string]::IsNullOrWhiteSpace($ans)) { return $Default }
  return $ans.Trim()
}

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "          Antigravity 美化汉化套件 一键安装器" -ForegroundColor Cyan
Write-Host "   v4.3.0 | 八套主题 + 4 套原生 /theme 壁纸预设 | 适配 Antigravity 2.43.1（原生中文配额对齐 / Lexical 自动续跑加固 / Gemini Helium 遥测）" -ForegroundColor DarkCyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""

# 1. 环境体检
$nodeInfo = Test-NodeRequirement
if (-not $nodeInfo.Ok) {
  Write-Host "[环境不满足] 检测到当前 Node.js 版本: $($nodeInfo.Version)（要求 Node.js >= v22.0.0）。" -ForegroundColor Red
  Write-Host "请先安装 Node.js 22+（LTS）后重新双击「一键安装.bat」：" -ForegroundColor Yellow
  Write-Host "  命令行一键安装：winget install OpenJS.NodeJS.LTS" -ForegroundColor White
  Write-Host "  官方下载地址  ：https://nodejs.org/" -ForegroundColor White
  exit 1
}
Write-Host "[环境通过] Node.js $($nodeInfo.Version) ($($nodeInfo.Path))" -ForegroundColor Green

$detectedExe = Find-AntigravityExe
if ($detectedExe) {
  Write-Host "[已发现客户端] $detectedExe" -ForegroundColor Green
} else {
  Write-Host "[提示] 未在默认位置自动检测到 Antigravity.exe，稍后仍可完成安装并在 config.json 中补充路径。" -ForegroundColor Yellow
}

# 2. 交互选择默认主题与组件
$themeMap = @{ '1' = 'midnight'; '2' = 'warm-paper'; '3' = 'warm-obsidian'; '4' = 'frosted-ceramic'; '5' = 'storm-glass'; '6' = 'crimson-ink'; '7' = 'ink-wash'; '8' = 'pure-minimal' }
$chosenTheme = if ($DefaultTheme -and @('midnight', 'warm-paper', 'warm-obsidian', 'frosted-ceramic', 'storm-glass', 'crimson-ink', 'ink-wash', 'pure-minimal', 'native') -contains $DefaultTheme) {
  $DefaultTheme
} else {
  'midnight'
}

if (-not $Silent) {
  Write-Host ""
  Write-Host "请选择默认视觉主题（安装后在应用内按 Alt+1~8 随时自由切换）：" -ForegroundColor White
  Write-Host "  [1] 黑银丝绸     — 高级黑银单色 + WebGL2 中心静谧丝绸波浪（默认）"
  Write-Host "  [2] 暖纸莫兰迪   — 仿纸面暖调浅色 + 古典矿物配色"
  Write-Host "  [3] 墨玉暖暗     — 暖调深色护眼、零冷蓝光"
  Write-Host "  [4] 霜瓷极简     — 现代通透浅色 Bento 质感"
  Write-Host "  [5] 苹果液态玻璃 — 极简深雾渐变 + Apple 通透磨砂玻璃与圆角"
  Write-Host "  [6] 绯墨撞色     — 宣纸颗粒 + 极黑墨块 + P5 绯红视觉艺术撞色"
  Write-Host "  [7] 国风水墨     — 素宣竹影 × 淡雅行楷题跋 × 墨韵古宋 × 朱砂点睛"
  Write-Host "  [8] 极简纯白     — 极净纯白层级 × 柔灰胶囊 × Nothing 红点点睛"
  $pick = Read-Choice -Prompt "请输入编号 [1-8，直接回车选 1]" -Default '1'
  if ($themeMap.ContainsKey($pick)) { $chosenTheme = $themeMap[$pick] }
}

$doPlugin = -not $SkipPlugin
$doAutoLaunch = -not $SkipAutoLaunch

if (-not $Silent) {
  $ansPlugin = Read-Choice -Prompt "是否安装官方中文体验插件（AI 全局简体中文规范 + 代码审查/文档技能）? [Y/n，默认 Y]" -Default 'Y'
  $doPlugin = ($ansPlugin -notmatch '^[Nn]')

  $ansAuto = Read-Choice -Prompt "是否适配桌面/开始菜单/任务栏图标并开启全静默无黑窗守护? [Y/n，默认 Y]" -Default 'Y'
  $doAutoLaunch = ($ansAuto -notmatch '^[Nn]')
}

Write-Host ""
Write-Host "[1/4] 正在部署美化与文件增强套件 -> $targetSuiteDir ..." -ForegroundColor Cyan
New-Item -ItemType Directory -Force -Path $targetSuiteDir | Out-Null

# 保留已有用户快捷键备份，避免重复安装覆盖最早的原始参数备份
$existingBackupPath = Join-Path $targetSuiteDir 'backup-shortcuts.json'
$preservedBackup = if (Test-Path $existingBackupPath) { Get-Content $existingBackupPath -Raw } else { $null }

Copy-Item -Path (Join-Path $SuiteSrcDir '*') -Destination $targetSuiteDir -Recurse -Force
if ($preservedBackup) {
  [System.IO.File]::WriteAllText($existingBackupPath, $preservedBackup, [System.Text.UTF8Encoding]::new($false))
}

# 同时把卸载器复制到安装目录，方便日后直接卸载
$installedUninstallerDir = Join-Path $targetSuiteDir 'installer'
New-Item -ItemType Directory -Force -Path $installedUninstallerDir | Out-Null
Copy-Item -Path (Join-Path $InstallerDir 'uninstall.ps1') -Destination (Join-Path $installedUninstallerDir 'uninstall.ps1') -Force

# 写入本机化 config.json
$cfgPath = Join-Path $targetSuiteDir 'config.json'
$cfgObj = [ordered]@{
  cdpHost                 = '127.0.0.1'
  cdpPort                 = $Port
  defaultTheme            = $chosenTheme
  defaultOptical          = 'immersive'
  defaultShowVial         = $true
  defaultCodeFold         = $true
  defaultAutoFollowSystem = $false
  defaultLangZh           = $true
  defaultHtmlPreview      = $true
  defaultFont             = 'sarasa'
  defaultRadius           = 'balanced'
  defaultScale            = '100'
  dockCorner               = 'bottom-right'
  pollIntervalMs           = 2500
  bossKeyEnabled           = $true
  closeToHide              = $true
  bossKey                  = 'Alt+Shift+H'
  autoUpdate               = $true
  updateRepo               = 'Shikasar7/antigravity-cn-theme-suite'
  updateCheckIntervalHours = 12
  antigravityExePath       = $detectedExe
}
[System.IO.File]::WriteAllText($cfgPath, ($cfgObj | ConvertTo-Json -Depth 4), [System.Text.UTF8Encoding]::new($false))

# 在安装目录生成本机无黑窗启动器与一键卸载入口
$startPs1 = Join-Path $targetSuiteDir 'scripts\Start-Antigravity-Theme.ps1'
$uninstallPs1 = Join-Path $installedUninstallerDir 'uninstall.ps1'
$ascii = [System.Text.Encoding]::ASCII

$vbsLaunch = "Set WshShell = CreateObject(""WScript.Shell"")`r`nWshShell.Run ""powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File """"$startPs1"""" -BackgroundWatch"", 0, False`r`n"
$vbsRestart = "Set WshShell = CreateObject(""WScript.Shell"")`r`nWshShell.Run ""powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File """"$startPs1"""" -Restart -BackgroundWatch"", 0, False`r`n"
$batUninstall = "@echo off`r`nchcp 65001 >nul`r`ntitle Uninstall Antigravity Theme Suite`r`npowershell -NoProfile -ExecutionPolicy Bypass -File `"$uninstallPs1`"`r`npause`r`n"

[System.IO.File]::WriteAllText((Join-Path $targetSuiteDir '无窗启动美化版Antigravity.vbs'), $vbsLaunch, $ascii)
[System.IO.File]::WriteAllText((Join-Path $targetSuiteDir '无窗重启并启用美化版Antigravity.vbs'), $vbsRestart, $ascii)
[System.IO.File]::WriteAllText((Join-Path $targetSuiteDir '一键卸载.bat'), $batUninstall, $ascii)

# 2. 安装官方中文体验插件
if ($doPlugin -and (Test-Path $PluginSrcDir)) {
  Write-Host "[2/4] 正在安装官方中文体验插件 -> $targetPluginDir ..." -ForegroundColor Cyan
  New-Item -ItemType Directory -Force -Path $targetPluginDir | Out-Null
  Copy-Item -Path (Join-Path $PluginSrcDir '*') -Destination $targetPluginDir -Recurse -Force
  Write-Host "      已就绪：zh-cn-experience（全局中文规范 + 代码审查/文档编写技能）" -ForegroundColor Green
} else {
  Write-Host "[2/4] 已跳过官方中文体验插件安装。" -ForegroundColor DarkGray
}

# 3. 适配快捷方式 + 注册零黑窗后台守护
$cliPath = Join-Path $targetSuiteDir 'src\cli.mjs'
$startupVbs = Join-Path $targetStartupDir 'Antigravity-Theme-Watch.vbs'
$debugFlags = "--remote-debugging-port=$Port --remote-allow-origins=*"
$wsh = New-Object -ComObject WScript.Shell

if ($doAutoLaunch) {
  Write-Host "[3/4] 正在适配原版快捷方式并配置静默无黑窗守护..." -ForegroundColor Cyan
  $searchRoots = if ($ShortcutRootsOverride.Count -gt 0) {
    $ShortcutRootsOverride
  } else {
    @(
      (Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs'),
      [Environment]::GetFolderPath('Desktop'),
      (Join-Path $env:APPDATA 'Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar')
    )
  }

  $backup = @{}
  if (Test-Path $existingBackupPath) {
    try {
      $ex = Get-Content $existingBackupPath -Raw | ConvertFrom-Json
      foreach ($p in $ex.PSObject.Properties) { $backup[$p.Name] = $p.Value }
    } catch {}
  }

  $patched = 0
  foreach ($root in $searchRoots) {
    if (-not (Test-Path $root)) { continue }
    foreach ($lnk in (Get-ChildItem -Path $root -Recurse -Filter '*.lnk' -ErrorAction SilentlyContinue)) {
      try {
        $sc = $wsh.CreateShortcut($lnk.FullName)
        if ($sc.TargetPath -notmatch 'Antigravity\.exe$') { continue }
        $origArgs = [string]$sc.Arguments
        $cleanArgs = ($origArgs -replace '--remote-debugging-port=\d+', '' -replace '--remote-allow-origins=\S+', '').Trim()
        if (-not $backup.ContainsKey($lnk.FullName)) {
          $backup[$lnk.FullName] = $cleanArgs
        }
        $newArgs = if ($cleanArgs) { "$cleanArgs $debugFlags" } else { $debugFlags }
        if ($sc.Arguments -ne $newArgs) {
          $sc.Arguments = $newArgs
          $sc.Save()
        }
        $patched++
        Write-Host "      [已适配] $($lnk.FullName)" -ForegroundColor Green
      } catch {}
    }
  }
  [System.IO.File]::WriteAllText($existingBackupPath, ($backup | ConvertTo-Json -Depth 4), [System.Text.UTF8Encoding]::new($false))

  New-Item -ItemType Directory -Force -Path $targetStartupDir | Out-Null
  $watchVbsContent = "Set WshShell = CreateObject(""WScript.Shell"")`r`nWshShell.Run """"""$($nodeInfo.Path)"""" """"$cliPath"""" watch --port $Port --replace"", 0, False`r`n"
  [System.IO.File]::WriteAllText($startupVbs, $watchVbsContent, $ascii)
  Write-Host "      [已写入无窗守护] $startupVbs" -ForegroundColor Green

  if (-not $SkipScheduledTask) {
    try {
      $taskName = 'AntigravityThemeWatch'
      $action = New-ScheduledTaskAction -Execute 'wscript.exe' -Argument "`"$startupVbs`""
      $trigger = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
      $settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Seconds 0) -MultipleInstances IgnoreNew
      Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Settings $settings -Description 'Antigravity 2.0 四风格主题与本地文件桥接静默守护' -Force | Out-Null
      Start-ScheduledTask -TaskName $taskName
      Write-Host "      [已启动独立系统守护] 计划任务 $taskName（零黑窗常驻）" -ForegroundColor Green
    } catch {
      Write-Host "      [计划任务降级] 使用 WScript.Shell 直接拉起无窗守护。" -ForegroundColor Yellow
      $null = $wsh.Run("wscript.exe `"$startupVbs`"", 0, $false)
    }
  }
} else {
  Write-Host "[3/4] 已跳过快捷方式与开机自启配置。" -ForegroundColor DarkGray
}

# 4. 开始菜单快捷方式分组（方便随时预览或一键卸载）
if (-not $SkipStartMenuShortcuts) {
  Write-Host "[4/4] 正在创建开始菜单管理入口..." -ForegroundColor Cyan
  $menuFolder = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\Antigravity 中文美化套件'
  New-Item -ItemType Directory -Force -Path $menuFolder | Out-Null

  $sc1 = $wsh.CreateShortcut((Join-Path $menuFolder '启动美化版 Antigravity.lnk'))
  $sc1.TargetPath = 'wscript.exe'
  $sc1.Arguments = "`"$(Join-Path $targetSuiteDir '无窗启动美化版Antigravity.vbs')`""
  $sc1.WorkingDirectory = $targetSuiteDir
  if ($detectedExe) { $sc1.IconLocation = "$detectedExe,0" }
  $sc1.Save()

  $sc2 = $wsh.CreateShortcut((Join-Path $menuFolder '离线样式预览页.lnk'))
  $sc2.TargetPath = (Join-Path $targetSuiteDir 'preview.html')
  $sc2.Save()

  $sc3 = $wsh.CreateShortcut((Join-Path $menuFolder '一键卸载美化套件.lnk'))
  $sc3.TargetPath = (Join-Path $targetSuiteDir '一键卸载.bat')
  $sc3.WorkingDirectory = $targetSuiteDir
  $sc3.Save()
} else {
  Write-Host "[4/4] 已跳过开始菜单管理入口创建。" -ForegroundColor DarkGray
}

# 可选重启当前 Antigravity 立即生效
$shouldRestart = $RestartAntigravity.IsPresent
if (-not $Silent -and -not $shouldRestart) {
  $runningNow = @(Get-Process -Name 'Antigravity' -ErrorAction SilentlyContinue)
  if ($runningNow.Count -gt 0) {
    Write-Host ""
    $ansRestart = Read-Choice -Prompt "检测到 Antigravity 正在运行，是否现在重启 Antigravity 立即生效? [Y/n，默认 Y]" -Default 'Y'
    $shouldRestart = ($ansRestart -notmatch '^[Nn]')
  }
}

if ($shouldRestart) {
  Write-Host "[重启生效] 正在无窗重启 Antigravity..." -ForegroundColor Green
  $null = $wsh.Run("wscript.exe `"$(Join-Path $targetSuiteDir '无窗重启并启用美化版Antigravity.vbs')`"", 0, $false)
}

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Green
Write-Host "  安装完成！常用快捷键与功能速查：" -ForegroundColor Green
Write-Host "  - Alt + Shift + T  打开/收起应用内主题与光学控制面板"
Write-Host "  - Alt + 1 ~ 8      秒切八套风格（黑银丝绸 / 暖纸 / 墨玉 / 霜瓷 / 液态玻璃 / 绯墨 / 国风水墨 / 极简纯白）"
Write-Host "  - Alt + Shift + O  切换光学动效强度（沉浸 / 柔光 / 关闭）"
Write-Host "  - Alt + 0          一键恢复官方原生样式"
Write-Host "  - Alt + Shift + L  中英文界面热切换"
Write-Host "  - 右键文件链接     打开所在文件夹 / 复制完整路径"
Write-Host "  - 左键 HTML 链接   在应用内直接实时渲染预览（按住 Alt 看源码）"
Write-Host "  - 划选英文段落     浮现一键双语对照翻译按钮"
Write-Host "==========================================================" -ForegroundColor Green
Write-Host "  安装目录：$targetSuiteDir"
Write-Host "  一键卸载：双击安装目录下的「一键卸载.bat」或在开始菜单选择卸载"
Write-Host ""
