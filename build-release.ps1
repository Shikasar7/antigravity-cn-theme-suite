param(
  [string]$Version = '4.3.0',
  [string]$Repo = 'Shikasar7/antigravity-cn-theme-suite'
)

$ErrorActionPreference = 'Stop'

$WorkspaceRoot = $PSScriptRoot
$SuiteSrc = Join-Path $WorkspaceRoot 'theme-suite'
$InstallerSrc = Join-Path $WorkspaceRoot 'installer'
$RepoPluginSrc = Join-Path $WorkspaceRoot 'plugin\zh-cn-experience'
$PluginSrc = if (Test-Path $RepoPluginSrc) { $RepoPluginSrc } else { Join-Path $env:USERPROFILE '.gemini\config\plugins\zh-cn-experience' }
$ReleaseRoot = Join-Path $WorkspaceRoot 'release'
$PkgName = "Antigravity-CN-Theme-Suite-v$Version"
$StageDir = Join-Path $ReleaseRoot $PkgName
$ZipPath = Join-Path $ReleaseRoot "$PkgName.zip"
$ChecksumPath = Join-Path $ReleaseRoot 'SHA256SUMS.txt'
$ManifestPath = Join-Path $ReleaseRoot 'manifest.json'

Write-Host "=== 构建可分发安装包: $PkgName ===" -ForegroundColor Cyan

# 1. 重编最新离线 runtime.js
& node (Join-Path $SuiteSrc 'scripts\build-preview.mjs')
if ($LASTEXITCODE -ne 0) { throw 'build-preview.mjs 构建失败' }

# 2. 清理并创建 staging 目录
if (Test-Path $StageDir) { Remove-Item $StageDir -Recurse -Force }
if (Test-Path $ZipPath) { Remove-Item $ZipPath -Force }
New-Item -ItemType Directory -Force -Path $StageDir | Out-Null

$payloadSuite = Join-Path $StageDir 'payload\theme-suite'
$payloadPlugin = Join-Path $StageDir 'payload\plugin\zh-cn-experience'
$payloadInstaller = Join-Path $StageDir 'payload\installer'
New-Item -ItemType Directory -Force -Path $payloadSuite, $payloadPlugin, $payloadInstaller | Out-Null

# 3. 拷贝 theme-suite 核心文件（含绯墨撞色先锋水墨壁纸资源）
foreach ($sub in @('src', 'scripts', 'dist', 'tests', 'assets')) {
  $srcSub = Join-Path $SuiteSrc $sub
  if (Test-Path $srcSub) {
    Copy-Item -Path $srcSub -Destination (Join-Path $payloadSuite $sub) -Recurse -Force
  }
}
foreach ($f in @('package.json', 'README.md', 'preview.html')) {
  Copy-Item -Path (Join-Path $SuiteSrc $f) -Destination (Join-Path $payloadSuite $f) -Force
}

# 净化 preview.html 中的演示路径与 README 中的本机示例路径，确保零个人目录残留
$previewPath = Join-Path $payloadSuite 'preview.html'
$previewText = [System.IO.File]::ReadAllText($previewPath, [System.Text.UTF8Encoding]::new($false))
$previewText = $previewText -replace 'D:\\\\AIGC\\\\Antigravity\\\\Plugin\\\\theme-suite\\\\config\.json', 'C:\\\\Users\\\\Demo\\\\AntigravityThemeSuite\\\\config.json'
[System.IO.File]::WriteAllText($previewPath, $previewText, [System.Text.UTF8Encoding]::new($false))

$suiteReadmePath = Join-Path $payloadSuite 'README.md'
$suiteReadmeText = [System.IO.File]::ReadAllText($suiteReadmePath, [System.Text.UTF8Encoding]::new($false))
$suiteReadmeText = $suiteReadmeText -replace 'D:\\AIGC\\Antigravity\\Plugin\\theme-suite', '%LOCALAPPDATA%\AntigravityThemeSuite'
[System.IO.File]::WriteAllText($suiteReadmePath, $suiteReadmeText, [System.Text.UTF8Encoding]::new($false))

# 净化 Start-Antigravity-Theme.ps1 与 suite.test.mjs 中可能存在的本机路径字面量
$testPath = Join-Path $payloadSuite 'tests\suite.test.mjs'
$testText = [System.IO.File]::ReadAllText($testPath, [System.Text.UTF8Encoding]::new($false))
$testText = $testText -replace 'file:///d%3A/AIGC/Antigravity/Plugin/theme-suite/preview\.html#L10', 'file:///c%3A/Demo/AntigravityThemeSuite/preview.html#L10'
$testText = $testText -replace 'd:\\\\aigc\\\\antigravity\\\\plugin\\\\theme-suite\\\\preview\.html', 'c:\\\\demo\\\\antigravitythemesuite\\\\preview.html'
[System.IO.File]::WriteAllText($testPath, $testText, [System.Text.UTF8Encoding]::new($false))

# 写入通用无本机路径的默认 config.json
$cleanConfig = [ordered]@{
  cdpHost                  = '127.0.0.1'
  cdpPort                  = 9222
  defaultTheme             = 'midnight'
  defaultOptical           = 'immersive'
  defaultShowVial          = $true
  defaultCodeFold          = $true
  defaultAutoFollowSystem  = $false
  defaultLangZh            = $true
  defaultHtmlPreview       = $true
  defaultFont              = 'sarasa'
  defaultRadius            = 'balanced'
  defaultScale             = '100'
  dockCorner               = 'bottom-right'
  pollIntervalMs           = 2500
  bossKeyEnabled           = $true
  closeToHide              = $true
  bossKey                  = 'Alt+Shift+H'
  autoUpdate               = $true
  updateRepo               = $Repo
  updateCheckIntervalHours = 12
  antigravityExePath       = ''
}
[System.IO.File]::WriteAllText((Join-Path $payloadSuite 'config.json'), ($cleanConfig | ConvertTo-Json -Depth 4), [System.Text.UTF8Encoding]::new($false))

# 4. 拷贝官方中文体验插件
if (-not (Test-Path $PluginSrc)) {
  throw "未找到官方中文体验插件源目录: $PluginSrc"
}
Copy-Item -Path (Join-Path $PluginSrc '*') -Destination $payloadPlugin -Recurse -Force

# 5. 拷贝安装/卸载脚本并确保全部 .ps1 为 UTF-8 with BOM
$utf8Bom = New-Object System.Text.UTF8Encoding($true)
foreach ($f in @('install.ps1', 'uninstall.ps1')) {
  $src = Join-Path $InstallerSrc $f
  $dst = Join-Path $payloadInstaller $f
  $text = [System.IO.File]::ReadAllText($src, [System.Text.UTF8Encoding]::new($false)).TrimStart([char]0xFEFF)
  [System.IO.File]::WriteAllText($dst, $text, $utf8Bom)
}
foreach ($ps in Get-ChildItem (Join-Path $payloadSuite 'scripts\*.ps1')) {
  $text = [System.IO.File]::ReadAllText($ps.FullName, [System.Text.UTF8Encoding]::new($false)).TrimStart([char]0xFEFF)
  [System.IO.File]::WriteAllText($ps.FullName, $text, $utf8Bom)
}

# 6. 生成发布包根目录：README.md + 纯 ASCII CRLF 一键安装.bat / 一键卸载.bat
Copy-Item -Path (Join-Path $InstallerSrc 'RELEASE_README.md') -Destination (Join-Path $StageDir 'README.md') -Force

$ascii = [System.Text.Encoding]::ASCII
$installBat = "@echo off`r`npushd `"%~dp0`"`r`nchcp 65001 >nul`r`ntitle Antigravity Theme Suite Installer`r`npowershell -NoProfile -ExecutionPolicy Bypass -File `".\payload\installer\install.ps1`"`r`npopd`r`npause`r`n"
$uninstallBat = "@echo off`r`npushd `"%~dp0`"`r`nchcp 65001 >nul`r`ntitle Antigravity Theme Suite Uninstaller`r`npowershell -NoProfile -ExecutionPolicy Bypass -File `".\payload\installer\uninstall.ps1`"`r`npopd`r`npause`r`n"
[System.IO.File]::WriteAllText((Join-Path $StageDir '一键安装.bat'), $installBat, $ascii)
[System.IO.File]::WriteAllText((Join-Path $StageDir '一键卸载.bat'), $uninstallBat, $ascii)

# 7. 扫描全部文本文件，确保无个人用户名/本机盘符硬编码泄露
$leaks = @()
foreach ($file in Get-ChildItem -Path $StageDir -Recurse -File) {
  if ($file.Extension -in @('.png', '.jpg', '.jpeg', '.webp', '.zip')) { continue }
  $raw = [System.IO.File]::ReadAllText($file.FullName)
  if ($raw -match 'Cicala|D:\\AIGC|D:/AIGC') {
    $leaks += $file.FullName
  }
}
if ($leaks.Count -gt 0) {
  throw "检测到个人路径硬编码泄露:`n$($leaks -join "`n")"
}
Write-Host "[洁净扫描通过] 全部文件零个人用户名与本机路径硬编码。" -ForegroundColor Green

# 8. 校验包内所有 PowerShell 脚本语法
foreach ($ps in Get-ChildItem -Path $StageDir -Recurse -Filter '*.ps1') {
  $t = $null; $e = $null
  [void][System.Management.Automation.Language.Parser]::ParseFile($ps.FullName, [ref]$t, [ref]$e)
  if ($e.Count -gt 0) {
    throw "PowerShell 语法错误 ($($ps.Name)): $($e | Out-String)"
  }
}
Write-Host "[语法校验通过] 全部安装包 PowerShell 脚本 AST 检查无误。" -ForegroundColor Green

# 9. 使用 .NET ZipFile（显式 UTF-8 编码保证中文文件名在 7-Zip / WinRAR / 资源管理器均不乱码）并生成 SHA256
$ProgressPreference = 'SilentlyContinue'
Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::CreateFromDirectory(
  $StageDir,
  $ZipPath,
  [System.IO.Compression.CompressionLevel]::Optimal,
  $true,
  [System.Text.Encoding]::UTF8
)
$hash = (Get-FileHash -Path $ZipPath -Algorithm SHA256).Hash
"$hash  $PkgName.zip" | Set-Content -Path $ChecksumPath -Encoding ASCII

$zipSizeBytes = (Get-Item $ZipPath).Length
$manifestObj = [ordered]@{
  version     = $Version
  tag         = "v$Version"
  repo        = $Repo
  assetName   = "$PkgName.zip"
  sha256      = $hash
  sizeBytes   = $zipSizeBytes
  publishedAt = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')
  notes       = 'Antigravity 美化汉化套件 v4.3.0：全面适配 Antigravity 2.42.0 – 2.43.1（原生 zh-CN 用量校准、设置 > 用量双入口同步、Gemini Helium 池归类、左上角新应用图标菜单与 Orchestrator 推理档位保护）；修复额度耗尽自动续跑在 Lexical 2.43+ 下的发送锁定与「立即继续」误判草稿 12 秒倒计时问题；原生模式（Alt+0）解耦保留全套效率组件，并在 zh-cn-experience 插件内置 4 套官方 /theme 原生主题与水墨壁纸预设。'
}
[System.IO.File]::WriteAllText($ManifestPath, ($manifestObj | ConvertTo-Json -Depth 4), [System.Text.UTF8Encoding]::new($false))

$sizeKb = [Math]::Round($zipSizeBytes / 1KB, 1)
Write-Host ""
Write-Host "[构建成功] $ZipPath ($sizeKb KB)" -ForegroundColor Green
Write-Host "[SHA256]   $hash" -ForegroundColor Gray
