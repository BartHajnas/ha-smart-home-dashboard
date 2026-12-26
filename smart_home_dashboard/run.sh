#!/bin/sh
set -e

echo "[Smart Home Dashboard] Starting server on port ${PORT:-8099}..."
exec node /app/server/index.js
