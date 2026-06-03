#!/usr/bin/env bash
# ============================================================================
# START ALL MICROSERVICES — run this script to boot the entire backend
# Usage: ./scripts/start-all.sh   OR   npm run start:all
# ============================================================================

set -e
cd "$(dirname "$0")/.."

echo "Starting all FEMS microservices..."
echo "  API Gateway          -> http://localhost:3000"
echo "  User Service         -> TCP :4001"
echo "  Fire Extinguisher    -> TCP :4002"
echo "  Inspection           -> TCP :4003"
echo "  Maintenance          -> TCP :4004"
echo "  Notification         -> TCP :4005"
echo "  Report               -> TCP :4006"
echo ""

npx concurrently --kill-others-on-fail \
  --names "gateway,user,extinguisher,inspection,maintenance,notification,report" \
  --prefix-colors "cyan,green,yellow,blue,magenta,red,white" \
  "nest start api-gateway --watch" \
  "nest start user-service --watch" \
  "nest start fire-extinguisher-service --watch" \
  "nest start inspection-service --watch" \
  "nest start maintenance-service --watch" \
  "nest start notification-service --watch" \
  "nest start report-service --watch"
