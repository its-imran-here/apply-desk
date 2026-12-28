#!/bin/sh
set -eu

# Docker sets HOSTNAME to the container id. Next's standalone server would
# bind that name and refuse the published port. Force all interfaces.
export HOSTNAME=0.0.0.0
export PORT="${PORT:-3000}"

cd /app

attempts=0
until prisma migrate deploy; do
  attempts=$((attempts + 1))
  if [ "$attempts" -ge 30 ]; then
    echo "prisma migrate deploy failed" >&2
    exit 1
  fi
  echo "database not ready, retrying migrate (${attempts})" >&2
  sleep 2
done

exec node server.js
