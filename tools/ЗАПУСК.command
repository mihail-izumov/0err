#!/bin/bash
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP="$ROOT/app"
PORT=5173
API=3001
URL="http://127.0.0.1:$PORT/"

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

cd "$APP" || exit 1

echo ""
echo "  0err · Честная цифра"
echo "  Локально, без выкладки на GitHub"
echo "  $URL"
echo ""

if curl -sf -o /dev/null "$URL" && curl -sf -o /dev/null "http://127.0.0.1:$API/api/health/live"; then
  echo "  Уже запущен — открываю браузер"
  open "$URL" 2>/dev/null
  exit 0
fi

if ! command -v pnpm >/dev/null 2>&1; then
  echo "  pnpm не найден. Нужен Node 24 и pnpm."
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "  Ставлю зависимости…"
  pnpm install || exit 1
fi

(
  for _ in $(seq 1 80); do
    if curl -sf -o /dev/null "$URL" && curl -sf -o /dev/null "http://127.0.0.1:$API/api/health/live"; then
      open "$URL" 2>/dev/null
      exit 0
    fi
    sleep 0.5
  done
) &
OPENER=$!
trap 'kill "$OPENER" 2>/dev/null' EXIT INT TERM

pnpm dev:all
