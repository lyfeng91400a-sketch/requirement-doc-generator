#!/usr/bin/env bash
# 截取 Demo 页面静态图，供 PDF 导出使用
# 用法: ./capture-demo.sh "https://demo.example.com/" [output.png]

set -euo pipefail

DEMO_URL="${1:?用法: capture-demo.sh <demo-url> [output.png]}"
OUTPUT="${2:-demo-screenshot.png}"
VIEWPORT="${VIEWPORT:-1280,800}"
WAIT="${WAIT:-3000}"

echo "截取 Demo: $DEMO_URL → $OUTPUT"
npx --yes playwright screenshot "$DEMO_URL" "$OUTPUT" \
  --viewport-size="$VIEWPORT" \
  --wait-for-timeout="$WAIT"

echo "完成: $OUTPUT ($(wc -c < "$OUTPUT" | tr -d ' ') bytes)"
