# Install VelloScript on Windows (PowerShell):
#   irm https://iagolirapasssos.github.io/velo-lang/install.ps1 | iex
# Choose a version first:  $env:VELO_VERSION = "v1.3.3"
$ErrorActionPreference = "Stop"
$repo = "iagolirapasssos/velo-lang"
$version = if ($env:VELO_VERSION) { $env:VELO_VERSION } else { "latest" }
$file = "velo-windows-x64.exe"
$url = if ($version -eq "latest") { "https://github.com/$repo/releases/latest/download/$file" } else { "https://github.com/$repo/releases/download/$version/$file" }

$dir = if ($env:VELO_INSTALL) { $env:VELO_INSTALL } else { Join-Path $env:LOCALAPPDATA "Programs\Velo" }
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$exe = Join-Path $dir "velo.exe"

Write-Host "Downloading $file ($version)..."
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$ProgressPreference = "SilentlyContinue"
Invoke-WebRequest -Uri $url -OutFile $exe -UseBasicParsing
Unblock-File -Path $exe
# the same program with the name of the language: vello
Set-Content -Path (Join-Path $dir "vello.cmd") -Encoding Ascii -Value '@"%~dp0velo.exe" %*'

# add the folder to the user's PATH (no administrator needed)
$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
if (-not $userPath) { $userPath = "" }
if (-not ($userPath.Split(";") -contains $dir)) {
  [Environment]::SetEnvironmentVariable("Path", ($userPath.TrimEnd(";") + ";" + $dir).TrimStart(";"), "User")
  Write-Host "Added $dir to your PATH. Open a new terminal to use 'velo'."
}
$env:Path = "$env:Path;$dir"
Write-Host "Installed: $exe"
& $exe version
