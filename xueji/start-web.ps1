$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root
$node = Join-Path $root 'runtime\node.exe'
if (-not (Test-Path $node)) { $node = 'E:\学迹测评系统\runtime\node.exe' }
if (-not (Test-Path $node)) { $node = 'node' }
Write-Host '学迹 · 现场网页测评' -ForegroundColor Cyan
Write-Host '手机与电脑需在同一 Wi-Fi；首次运行请在防火墙允许“专用网络”。' -ForegroundColor DarkGray
& $node 'server.mjs'
