#!/bin/bash
cd "$(dirname "$0")/.."
if ! pgrep -f "node src/index.js" > /dev/null; then
  (cd server && setsid nohup node src/index.js > /tmp/api.log 2>&1 &)
fi
if ! pgrep -f "vite" > /dev/null; then
  (cd client && setsid nohup npm run dev -- --host > /tmp/web.log 2>&1 &)
fi
sleep 2
echo "CRM servers started"
