#!/bin/zsh
set -eu
cd -- "${0:A:h}"
if [[ ! -s 灯影竹庭.html ]]; then
  echo "请先在项目目录运行 npm ci 和 npm run build 生成试玩文件。"
  exit 1
fi
if ! command -v node >/dev/null 2>&1; then
  for runtime in "$HOME"/.nvm/versions/node/v*/bin/node(NOn) "/Applications/ChatGPT.app/Contents/Resources/node" "/opt/homebrew/bin/node" "/usr/local/bin/node"; do
    if [[ -x "$runtime" ]]; then
      exec "$runtime" "三维/phone.mjs" --qr
    fi
  done
  echo "没有找到 Node.js，先在本机浏览器中打开灯影竹庭。"
  /usr/bin/open '灯影竹庭.html'
else
  exec node "三维/phone.mjs" --qr
fi
