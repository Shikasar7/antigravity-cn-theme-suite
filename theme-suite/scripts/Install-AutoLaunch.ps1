$ErrorActionPreference = 'Stop'
$SuiteRoot = Split-Path -Parent $PSScriptRoot
$ConfigPath = Join-Path $SuiteRoot 'config.json'
$BackupPath = Join-Path $SuiteRoot 'backup-shortcuts.json'
$CliPath = Join-Path $SuiteRoot 'src\cli.mjs'
$StartupDir = [Environment]::GetFolderPath('Startup')
$StartupVbs = Join-Path $StartupDir 'Antigravity-Theme-Watch.vbs'
$TaskName = 'AntigravityThemeWatch'

$cfg = if (Test-Path $ConfigPath) { Get-Content $ConfigPath -Raw | ConvertFrom-Json } else { [PSCustomObject]@{} }
$cdpPort = if ($cfg.cdpPort) { [int]$cfg.cdpPort } else { 9222 }
$debugFlags = "--remote-debugging-port=$cdpPort --remote-allow-origins=*"

Write-Host "=== 安装 Antigravity 2.0 每次启动自动美化（全静默无黑窗版） ===" -ForegroundColor Cyan

# 1. 扫描开始菜单、桌面、任务栏固定区中所有指向 Antigravity.exe 的快捷方式（不限文件名）
$searchRoots = @(
  (Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs'),
  [Environment]::GetFolderPath('Desktop'),
  (Join-Path $env:APPDATA 'Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar')
)

$wsh = New-Object -ComObject WScript.Shell
$backup = @{}
if (Test-Path $BackupPath) {
  try {
    $existing = Get-Content $BackupPath -Raw | ConvertFrom-Json
    foreach ($p in $existing.PSObject.Properties) { $backup[$p.Name] = $p.Value }
  } catch {}
}

$updatedCount = 0
foreach ($root in $searchRoots) {
  if (-not (Test-Path $root)) { continue }
  $links = Get-ChildItem -Path $root -Recurse -Filter '*.lnk' -ErrorAction SilentlyContinue
  foreach ($lnk in $links) {
    try {
      $sc = $wsh.CreateShortcut($lnk.FullName)
      if ($sc.TargetPath -notmatch 'Antigravity\.exe$') { continue }
      $origArgs = [string]$sc.Arguments
      if (-not $backup.ContainsKey($lnk.FullName)) {
        $backup[$lnk.FullName] = ($origArgs -replace '--remote-debugging-port=\d+', '' -replace '--remote-allow-origins=\S+', '').Trim()
      }
      $cleanArgs = ($origArgs -replace '--remote-debugging-port=\d+', '' -replace '--remote-allow-origins=\S+', '').Trim()
      $newArgs = if ($cleanArgs) { "$cleanArgs $debugFlags" } else { $debugFlags }
      if ($sc.Arguments -ne $newArgs) {
        $sc.Arguments = $newArgs
        $sc.Save()
      }
      $updatedCount++
      Write-Host "[已适配快捷方式] $($lnk.FullName) -> $newArgs" -ForegroundColor Green
    } catch {
      Write-Host "[跳过快捷方式] $($lnk.FullName): $($_.Exception.Message)" -ForegroundColor Yellow
    }
  }
}

$backup | ConvertTo-Json -Depth 4 | Set-Content -Path $BackupPath -Encoding UTF8

# 2. 写入纯静默无窗 VBS 守护启动器（windowStyle=0，不产生任何终端黑窗）
$nodeExe = (Get-Command node.exe -ErrorAction Stop).Source
$vbsContent = "Set WshShell = CreateObject(""WScript.Shell"")`r`nWshShell.Run """"""$nodeExe"""" """"$CliPath"""" watch --port $cdpPort --replace"", 0, False`r`n"
[System.IO.File]::WriteAllText($StartupVbs, $vbsContent, [System.Text.Encoding]::ASCII)
Write-Host "[已写入无窗守护脚本] $StartupVbs" -ForegroundColor Green

# 3. 注册当前用户 Windows 计划任务（彻底脱离 Antigravity 进程树，关掉/重开客户端始终后台常驻、零黑窗）
try {
  $action = New-ScheduledTaskAction -Execute 'wscript.exe' -Argument "`"$StartupVbs`""
  $trigger = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
  $settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Seconds 0) -MultipleInstances IgnoreNew
  Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Settings $settings -Description 'Antigravity 2.0 四风格主题与本地文件桥接静默守护' -Force | Out-Null
  Start-ScheduledTask -TaskName $TaskName
  Write-Host "[已注册并启动独立系统守护任务] $TaskName（零黑窗、脱离客户端进程树常驻）" -ForegroundColor Green
} catch {
  Write-Host "[计划任务降级] 使用 WScript.Shell 直接拉起静默守护: $($_.Exception.Message)" -ForegroundColor Yellow
  $null = $wsh.Run("wscript.exe `"$StartupVbs`"", 0, $false)
}

Start-Sleep -Seconds 2
Write-Host ""
Write-Host "完成！已适配 $updatedCount 个快捷方式（含任务栏/开始菜单/桌面），静默无黑窗守护已独立上线。" -ForegroundColor Cyan
