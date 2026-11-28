param(
  [int]$Port = 0
)

$ErrorActionPreference = 'Stop'
$SuiteRoot = Split-Path -Parent $PSScriptRoot
$CliPath = Join-Path $SuiteRoot 'src\cli.mjs'

if ($Port -gt 0) {
  & node $CliPath restore --port $Port
} else {
  & node $CliPath restore
}
