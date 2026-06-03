#!/usr/bin/env bash
set -e
BASE=http://localhost:3000

login() {
  curl -s -X POST "$BASE/auth/login" -H "Content-Type: application/json" \
    -d "{\"email\":\"$1\",\"password\":\"$2\"}" | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>console.log(JSON.parse(d).accessToken||''));"
}

ADMIN=$(login admin@example.com Admin@12345)
[ -z "$ADMIN" ] && { echo "Backend not running or login failed"; exit 1; }

H="Authorization: Bearer $ADMIN"
DATE=$(date +%Y-%m-%d)
YEAR=$(date +%Y)
MONTH=$(date +%-m)

echo "=== Daily stock ==="
curl -s -H "$H" "$BASE/reports/stock/daily?date=$DATE" | node -e "const d=JSON.parse(require('fs').readFileSync(0)); console.log('total',d.total,'period',d.periodLabel);"

echo "=== Monthly stock ==="
curl -s -H "$H" "$BASE/reports/stock/monthly?year=$YEAR&month=$MONTH" | node -e "const d=JSON.parse(require('fs').readFileSync(0)); console.log('total',d.total,'registeredInMonth',d.registeredInMonth);"

echo "=== Yearly stock ==="
curl -s -H "$H" "$BASE/reports/stock/yearly?year=$YEAR" | node -e "const d=JSON.parse(require('fs').readFileSync(0)); console.log('total',d.total,'registeredInYear',d.registeredInYear);"

echo "=== PDF export ==="
code=$(curl -s -o /tmp/r.pdf -w "%{http_code}" -H "$H" "$BASE/reports/pdf?from=$DATE&to=$DATE&type=daily")
size=$(wc -c < /tmp/r.pdf)
echo "PDF status $code size $size bytes"

echo "=== CSV export ==="
curl -s -H "$H" "$BASE/reports/csv?from=$DATE&to=$DATE&type=daily" | head -8

echo "=== Inspector charts ==="
INSP=$(login inspector@example.com Inspector@12345)
curl -s -H "Authorization: Bearer $INSP" "$BASE/reports/dashboard/charts" | node -e "const d=JSON.parse(require('fs').readFileSync(0)); console.log('has statusDistribution',!!d.statusDistribution,'has trends',!!d.inspectionTrends);"

echo "ALL REPORT TESTS OK"
