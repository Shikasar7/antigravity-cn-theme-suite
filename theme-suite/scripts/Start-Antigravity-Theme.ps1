param(
  [switch]$Restart,
  [switch]$OneShot,
  [switch]$BackgroundWatch,
  [int]$Port = 0
)

$ErrorActionPreference = 'Stop'
$SuiteRoot = Split-Path -Parent $PSScriptRoot
$ConfigPath = Join-Path $SuiteRoot 'config.json'
$CliPath = Join-Path $SuiteRoot 'src\cli.mjs'

$cfg = if (Test-Path $ConfigPath) { Get-Content $ConfigPath -Raw | ConvertFrom-Json } else { [PSCustomObject]@{} }
$cdpHost = if ($cfg.cdpHost) { $cfg.cdpHost } else { '127.0.0.1' }
$cdpPort = if ($Port -gt 0) { $Port } elseif ($cfg.cdpPort) { [int]$cfg.cdpPort } else { 9222 }

function Test-CdpOnline {
  param([string]$TargetHost, [int]$TargetPort)
  try {
    $null = Invoke-RestMethod -Uri "http://${TargetHost}:${TargetPort}/json/list" -TimeoutSec 2
    return $true
  } catch {
    return $false
  }
}

function Find-AntigravityExe {
  param([string]$ConfiguredPath)
  $candidates = @()
  if ($ConfiguredPath) { $candidates += $ConfiguredPath }
  $candidates += @(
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
  return $null
}

function Stop-AllAntigravityProcesses {
  $null = & taskkill.exe /F /IM Antigravity.exe /T 2>&1
  Get-Process -Name 'Antigravity' -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
  for ($i = 0; $i -lt 25; $i++) {
    $left = @(Get-Process -Name 'Antigravity' -ErrorAction SilentlyContinue)
    if ($left.Count -eq 0) { return $true }
    Start-Sleep -Milliseconds 400
    $left | Stop-Process -Force -ErrorAction SilentlyContinue
  }
  return (@(Get-Process -Name 'Antigravity' -ErrorAction SilentlyContinue).Count -eq 0)
}

function Start-DetachedSilent {
  param([string]$CommandLine)
  # 使用 WScript.Shell.Run(..., 0, False) 彻底脱离当前控制台，避免 Electron/Node 继承终端句柄导致黑窗不关闭
  $wsh = New-Object -ComObject WScript.Shell
  $null = $wsh.Run($CommandLine, 0, $false)
}

if (-not (Test-CdpOnline -TargetHost $cdpHost -TargetPort $cdpPort)) {
  $running = @(Get-Process -Name 'Antigravity' -ErrorAction SilentlyContinue)
  if ($running.Count -gt 0 -and -not $Restart) {
    Write-Host "[提示] 检测到 Antigravity 已在运行（$($running.Count) 个进程），但未开启调试端口 ($cdpPort)。" -ForegroundColor Yellow
    Write-Host "  请运行「无窗重启并启用美化版Antigravity.vbs」或「重启并启用美化版Antigravity.bat」。" -ForegroundColor Gray
    exit 1
  }

  if ($running.Count -gt 0 -and $Restart) {
    $stopped = Stop-AllAntigravityProcesses
    if (-not $stopped) {
      Write-Host "[警告] 仍有残留 Antigravity 进程未退出，请在任务管理器结束 Antigravity.exe 后重试。" -ForegroundColor Red
      exit 1
    }
    Start-Sleep -Milliseconds 700
  }

  $exe = Find-AntigravityExe -ConfiguredPath $cfg.antigravityExePath
  if (-not $exe) {
    Write-Host "[未找到程序] 未找到 Antigravity.exe，请在 config.json 填写 antigravityExePath。" -ForegroundColor Red
    exit 1
  }

  # 脱离控制台启动 Electron 客户端（不向任何黑窗输出日志）
  $wsh = New-Object -ComObject WScript.Shell
  $null = $wsh.Run("`"$exe`" --remote-debugging-port=$cdpPort --remote-allow-origins=*", 1, $false)

  for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Milliseconds 500
    if (Test-CdpOnline -TargetHost $cdpHost -TargetPort $cdpPort) { break }
  }
}

if ($BackgroundWatch) {
  $nodeExe = (Get-Command node.exe -ErrorAction Stop).Source
  # 若计划任务已注册则优先通过系统计划任务启动（完全独立常驻），否则用 WScript.Shell 零黑窗拉起
  $task = Get-ScheduledTask -TaskName 'AntigravityThemeWatch' -ErrorAction SilentlyContinue
  if ($task) {
    Start-ScheduledTask -TaskName 'AntigravityThemeWatch' -ErrorAction SilentlyContinue
  } else {
    Start-DetachedSilent "`"$nodeExe`" `"$CliPath`" watch --port $cdpPort --replace"
  }
  exit 0
}

$mode = if ($OneShot) { 'apply' } else { 'watch' }
& node $CliPath $mode --port $cdpPort
