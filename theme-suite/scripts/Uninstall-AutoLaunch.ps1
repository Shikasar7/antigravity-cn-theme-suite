$ErrorActionPreference = 'Stop'
$SuiteRoot = Split-Path -Parent $PSScriptRoot
$BackupPath = Join-Path $SuiteRoot 'backup-shortcuts.json'
$LockPath = Join-Path $SuiteRoot '.watch.pid'
$CliPath = Join-Path $SuiteRoot 'src\cli.mjs'
$StartupDir = [Environment]::GetFolderPath('Startup')
$StartupVbs = Join-Path $StartupDir 'Antigravity-Theme-Watch.vbs'
$TaskName = 'AntigravityThemeWatch'

Write-Host "=== 卸载 Antigravity 自动美化并恢复原版快捷方式 ===" -ForegroundColor Cyan

# 1. 尝试先还原当前已打开窗口的原生样式
try {
  & node $CliPath restore 2>$null | Out-Null
} catch {}

# 2. 移除系统计划任务
try {
  $task = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
  if ($task) {
    Stop-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
    Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction SilentlyContinue
    Write-Host "[已移除系统计划任务] $TaskName" -ForegroundColor Green
  }
} catch {}

# 3. 停止后台守护进程
if (Test-Path $LockPath) {
  $watchPid = [int]((Get-Content $LockPath -Raw).Trim())
  if ($watchPid -gt 0) {
    Stop-Process -Id $watchPid -Force -ErrorAction SilentlyContinue
    Write-Host "[已停止后台守护] PID: $watchPid" -ForegroundColor Green
  }
  Remove-Item $LockPath -Force -ErrorAction SilentlyContinue
}

# 4. 删除开机启动脚本
if (Test-Path $StartupVbs) {
  Remove-Item $StartupVbs -Force -ErrorAction SilentlyContinue
  Write-Host "[已移除开机自启] $StartupVbs" -ForegroundColor Green
}

# 5. 还原所有快捷方式原始启动参数
if (Test-Path $BackupPath) {
  $wsh = New-Object -ComObject WScript.Shell
  $backup = Get-Content $BackupPath -Raw | ConvertFrom-Json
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

Write-Host "全部还原完成，Antigravity 已恢复为纯原版启动方式。" -ForegroundColor Cyan
