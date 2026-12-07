param(
  [switch]$Silent,
  [string]$InstallDir = '',
  [string]$PluginRoot = '',
  [string]$StartupDirOverride = '',
  [switch]$SkipScheduledTask,
  [switch]$SkipStartMenuShortcuts,
  [switch]$KeepPlugin
)

$ErrorActionPreference = 'Stop'

$targetSuiteDir = if ($InstallDir) { $InstallDir } else { Join-Path $env:LOCALAPPDATA 'AntigravityThemeSuite' }
$targetPluginRoot = if ($PluginRoot) { $PluginRoot } else { Join-Path $env:USERPROFILE '.gemini\config\plugins' }
$targetPluginDir = Join-Path $targetPluginRoot 'zh-cn-experience'
$targetStartupDir = if ($StartupDirOverride) { $StartupDirOverride } else { [Environment]::GetFolderPath('Startup') }
$startupVbs = Join-Path $targetStartupDir 'Antigravity-Theme-Watch.vbs'
$backupPath = Join-Path $targetSuiteDir 'backup-shortcuts.json'
$lockPath = Join-Path $targetSuiteDir '.watch.pid'
$cliPath = Join-Path $targetSuiteDir 'src\cli.mjs'
$taskName = 'AntigravityThemeWatch'

Write-Host ""
Write-Host "=== Antigravity 中文体验 + 四风格美化套件 一键卸载 ===" -ForegroundColor Cyan

# 1. 还原当前已打开窗口的原生样式
if (Test-Path $cliPath) {
  try {
    & node $cliPath restore 2>$null | Out-Null
    Write-Host "[已还原] 当前在线窗口已恢复原生界面。" -ForegroundColor Green
  } catch {}
}

# 2. 移除系统计划任务
if (-not $SkipScheduledTask) {
  try {
    $task = Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue
    if ($task) {
      Stop-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue
      Unregister-ScheduledTask -TaskName $taskName -Confirm:$false -ErrorAction SilentlyContinue
      Write-Host "[已移除] 系统计划任务 $taskName" -ForegroundColor Green
    }
  } catch {}
}

# 3. 停止后台守护进程
if (Test-Path $lockPath) {
  try {
    $watchPid = [int]((Get-Content $lockPath -Raw).Trim())
    if ($watchPid -gt 0) {
      Stop-Process -Id $watchPid -Force -ErrorAction SilentlyContinue
      Write-Host "[已停止] 后台守护进程 PID $watchPid" -ForegroundColor Green
    }
  } catch {}
  Remove-Item $lockPath -Force -ErrorAction SilentlyContinue
}

# 4. 删除开机自启脚本
if (Test-Path $startupVbs) {
  Remove-Item $startupVbs -Force -ErrorAction SilentlyContinue
  Write-Host "[已删除] 开机守护脚本 $startupVbs" -ForegroundColor Green
}

# 5. 还原全部快捷方式原始启动参数
if (Test-Path $backupPath) {
  $wsh = New-Object -ComObject WScript.Shell
  $backup = Get-Content $backupPath -Raw | ConvertFrom-Json
  foreach ($prop in $backup.PSObject.Properties) {
    $lnkPath = $prop.Name
    $origArgs = [string]$prop.Value
    if (Test-Path $lnkPath) {
      try {
        $sc = $wsh.CreateShortcut($lnkPath)
        $sc.Arguments = $origArgs
        $sc.Save()
        Write-Host "[已还原快捷方式] $lnkPath" -ForegroundColor Green
      } catch {
        Write-Host "[跳过] ${lnkPath}: $($_.Exception.Message)" -ForegroundColor Yellow
      }
    }
  }
}

# 6. 移除开始菜单管理文件夹
if (-not $SkipStartMenuShortcuts) {
  $menuFolder = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\Antigravity 中文美化套件'
  if (Test-Path $menuFolder) {
    Remove-Item -Path $menuFolder -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "[已移除] 开始菜单快捷方式目录" -ForegroundColor Green
  }
}

# 7. 可选移除官方中文体验插件
$removePlugin = -not $KeepPlugin.IsPresent
if (-not $Silent -and $removePlugin -and (Test-Path $targetPluginDir)) {
  $ans = Read-Host "是否同时卸载官方中文体验插件 (zh-cn-experience)? [Y/n，默认 Y]"
  if ($ans -match '^[Nn]') { $removePlugin = $false }
}
if ($removePlugin -and (Test-Path $targetPluginDir)) {
  Remove-Item -Path $targetPluginDir -Recurse -Force -ErrorAction SilentlyContinue
  Write-Host "[已卸载] 官方中文体验插件 $targetPluginDir" -ForegroundColor Green
}

# 8. 移除套件安装目录（若当前卸载脚本就在该目录内，延迟清理避免自锁）并清理默认缓存数据残留
$defaultSuiteDataDir = Join-Path $env:LOCALAPPDATA 'AntigravityThemeSuite'
if (Test-Path $targetSuiteDir) {
  $selfInTarget = $PSScriptRoot.StartsWith($targetSuiteDir, [System.StringComparison]::OrdinalIgnoreCase)
  if ($selfInTarget) {
    Start-Process -FilePath 'cmd.exe' -ArgumentList "/c ping 127.0.0.1 -n 3 >nul & rmdir /s /q `"$targetSuiteDir`"" -WindowStyle Hidden
    Write-Host "[已安排清理] 安装目录将在窗口关闭后自动删除: $targetSuiteDir" -ForegroundColor Green
  } else {
    Remove-Item -Path $targetSuiteDir -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "[已删除] 安装目录 $targetSuiteDir" -ForegroundColor Green
  }
}

# 若自定义了 -InstallDir，额外清理默认数据目录中可能生成的本地索引、快照与会话树缓存（仅在默认目录不含另一套独立安装时删除）
if ($InstallDir -and (-not [string]::Equals($targetSuiteDir.TrimEnd('\'), $defaultSuiteDataDir.TrimEnd('\'), [System.StringComparison]::OrdinalIgnoreCase)) -and (Test-Path $defaultSuiteDataDir)) {
  $defaultCli = Join-Path $defaultSuiteDataDir 'src\cli.mjs'
  if (-not (Test-Path $defaultCli)) {
    Remove-Item -Path $defaultSuiteDataDir -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "[已删除] 本地缓存与快照数据目录 $defaultSuiteDataDir" -ForegroundColor Green
  }
}

Write-Host ""
Write-Host "卸载完成！Antigravity 已彻底恢复为纯原版状态。" -ForegroundColor Cyan
