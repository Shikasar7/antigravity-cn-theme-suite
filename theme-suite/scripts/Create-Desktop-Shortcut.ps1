$ErrorActionPreference = 'Stop'
$SuiteRoot = Split-Path -Parent $PSScriptRoot
$Launcher = Join-Path $SuiteRoot 'scripts\Start-Antigravity-Theme.ps1'
$DesktopDir = [Environment]::GetFolderPath('Desktop')
$ShortcutPath = Join-Path $DesktopDir 'Antigravity (四风格美化版).lnk'

$WshShell = New-Object -ComObject WScript.Shell
$Shortcut = $WshShell.CreateShortcut($ShortcutPath)
$Shortcut.TargetPath = 'powershell.exe'
$Shortcut.Arguments = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Minimized -File `"$Launcher`""
$Shortcut.WorkingDirectory = $SuiteRoot
$Shortcut.Description = '以四风格应用内切换美化套件启动 Antigravity 2.0'
$Shortcut.Save()

Write-Host "[完成] 已在桌面创建快捷方式：$ShortcutPath" -ForegroundColor Green
