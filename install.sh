#!/bin/sh
# Install VelloScript on Linux or macOS:
#   curl -fsSL https://iagolirapasssos.github.io/velo-lang/install.sh | sh
# Choose a version:    curl -fsSL .../install.sh | VELO_VERSION=v1.3.3 sh
# Choose a folder:     curl -fsSL .../install.sh | VELO_INSTALL=/usr/local/bin sh
set -eu

repo="iagolirapasssos/velo-lang"
version="${VELO_VERSION:-latest}"

os="$(uname -s)"
arch="$(uname -m)"
case "$os" in
  Linux) os="linux" ;;
  Darwin) os="macos" ;;
  *) echo "VelloScript: this script is for Linux and macOS. On Windows, use install.ps1." >&2; exit 1 ;;
esac
case "$arch" in
  x86_64 | amd64) arch="x64" ;;
  arm64 | aarch64) arch="arm64" ;;
  *) echo "VelloScript: no executable for the $arch processor yet." >&2; exit 1 ;;
esac
if [ "$os" = "macos" ] && [ "$arch" = "x64" ] && [ "$(sysctl -n sysctl.proc_translated 2>/dev/null || echo 0)" = "1" ]; then
  arch="arm64" # Terminal running under Rosetta on an Apple Silicon Mac
fi
file="velo-$os-$arch"

if [ "$version" = "latest" ]; then
  url="https://github.com/$repo/releases/latest/download/$file"
else
  url="https://github.com/$repo/releases/download/$version/$file"
fi

dir="${VELO_INSTALL:-$HOME/.local/bin}"
mkdir -p "$dir"
tmp="$(mktemp)"
echo "Downloading $file ($version)..."
if command -v curl >/dev/null 2>&1; then
  curl -fL --progress-bar -o "$tmp" "$url"
elif command -v wget >/dev/null 2>&1; then
  wget -q --show-progress -O "$tmp" "$url"
else
  echo "VelloScript: install curl or wget first." >&2; exit 1
fi
chmod +x "$tmp"
if [ -w "$dir" ]; then mv "$tmp" "$dir/velo"; else sudo mv "$tmp" "$dir/velo"; fi
# macOS marks downloaded files; remove the mark so the program can start
if [ "$os" = "macos" ]; then xattr -d com.apple.quarantine "$dir/velo" 2>/dev/null || true; fi

# the same program with the name of the language: vello
if [ ! -e "$dir/vello" ] || [ -L "$dir/vello" ]; then
  if [ -w "$dir" ]; then ln -sf velo "$dir/vello"; else sudo ln -sf velo "$dir/vello"; fi
fi

echo "Installed: $dir/velo"
"$dir/velo" version || true
case ":$PATH:" in
  *":$dir:"*) echo "Try it: velo" ;;
  *)
    echo ""
    echo "Add $dir to your PATH, then open a new terminal:"
    shell_name="$(basename "${SHELL:-sh}")"
    if [ "$shell_name" = "zsh" ]; then rc="$HOME/.zshrc"; elif [ "$shell_name" = "bash" ]; then rc="$HOME/.bashrc"; else rc="$HOME/.profile"; fi
    echo "  echo 'export PATH=\"$dir:\$PATH\"' >> $rc"
    ;;
esac
