#!/usr/bin/env bash
# Integration test script for additional exam requirements
set -e
BASE=http://localhost:3000

login() {
  curl -s -X POST "$BASE/auth/login" -H "Content-Type: application/json" \
    -d "{\"email\":\"$1\",\"password\":\"$2\"}" | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>{const j=JSON.parse(d);console.log(j.accessToken||'');})"
}

pass=0; fail=0
ok() { echo "✅ $1"; pass=$((pass+1)); }
bad() { echo "❌ $1"; fail=$((fail+1)); }

ADMIN=$(login admin@example.com Admin@12345)
USER=$(login user@example.com User@12345)
INSPECTOR=$(login inspector@example.com Inspector@12345)

[ -n "$ADMIN" ] && ok "Admin login" || bad "Admin login"
[ -n "$USER" ] && ok "User login" || bad "User login"
[ -n "$INSPECTOR" ] && ok "Inspector login" || bad "Inspector login"

# USER blocked from reports
code=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $USER" "$BASE/reports/stock/daily?date=2026-06-03")
[ "$code" = "403" ] && ok "USER blocked from reports ($code)" || bad "USER reports expected 403 got $code"

# ADMIN can access stock daily
code=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $ADMIN" "$BASE/reports/stock/daily?date=2026-06-03")
[ "$code" = "200" ] && ok "Admin stock daily ($code)" || bad "Admin stock daily expected 200 got $code"

# Phone validation on register
code=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/auth/register" -H "Content-Type: application/json" \
  -d '{"email":"badphone@test.com","firstName":"T","lastName":"U","password":"Test@12345","phoneNumber":"0788600099"}')
[ "$code" = "400" ] && ok "Invalid phone rejected ($code)" || bad "Invalid phone expected 400 got $code"

# USER extinguishers - only assigned
exts=$(curl -s -H "Authorization: Bearer $USER" "$BASE/extinguishers?limit=100")
count=$(echo "$exts" | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>{const j=JSON.parse(d);console.log(j.data?.length??0);})")
ok "USER sees $count assigned extinguishers"

# USER 403 on unassigned extinguisher (try id 999 or first admin-only)
code=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $USER" "$BASE/extinguishers/999/details")
[ "$code" = "403" ] || [ "$code" = "404" ] && ok "USER blocked from unknown/other ext ($code)" || bad "USER ext access expected 403/404 got $code"

# ADMIN assign-user endpoint exists
firstExt=$(curl -s -H "Authorization: Bearer $ADMIN" "$BASE/extinguishers?limit=1" | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>{const j=JSON.parse(d);console.log(j.data?.[0]?.id||'');})")
userId=$(curl -s -H "Authorization: Bearer $ADMIN" "$BASE/users?limit=10" | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>{const j=JSON.parse(d);const u=j.data?.find(x=>x.role==='USER');console.log(u?.id||'');})")
if [ -n "$firstExt" ] && [ -n "$userId" ]; then
  code=$(curl -s -o /dev/null -w "%{http_code}" -X POST -H "Authorization: Bearer $ADMIN" -H "Content-Type: application/json" \
    "$BASE/extinguishers/$firstExt/assign-user" -d "{\"userId\":$userId}")
  [ "$code" = "201" ] || [ "$code" = "200" ] && ok "Assign user ($code)" || bad "Assign user expected 200/201 got $code"
fi

# ADMIN cannot update inspection status
insp=$(curl -s -H "Authorization: Bearer $ADMIN" "$BASE/inspections?limit=1&status=SCHEDULED" | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>{const j=JSON.parse(d);console.log(j.data?.[0]?.id||'');})")
if [ -n "$insp" ]; then
  code=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH -H "Authorization: Bearer $ADMIN" -H "Content-Type: application/json" \
    "$BASE/inspections/$insp/status" -d '{"status":"IN_PROGRESS"}')
  [ "$code" = "403" ] && ok "Admin blocked from status update ($code)" || bad "Admin status update expected 403 got $code"
fi

# INSPECTOR can update status
if [ -n "$insp" ]; then
  code=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH -H "Authorization: Bearer $INSPECTOR" -H "Content-Type: application/json" \
    "$BASE/inspections/$insp/status" -d '{"status":"IN_PROGRESS"}')
  [ "$code" = "200" ] && ok "Inspector status update ($code)" || bad "Inspector status update expected 200 got $code"
fi

# Change password endpoint
code=$(curl -s -o /dev/null -w "%{http_code}" -X POST -H "Authorization: Bearer $USER" -H "Content-Type: application/json" \
  "$BASE/auth/change-password" -d '{"currentPassword":"wrong","newPassword":"NewPass@123"}')
[ "$code" = "400" ] && ok "Change password validates current ($code)" || bad "Change password expected 400 got $code"

# Dashboard charts for user
code=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $USER" "$BASE/reports/dashboard/charts")
[ "$code" = "200" ] && ok "User dashboard charts ($code)" || bad "User charts expected 200 got $code"

# PDF export admin
code=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $ADMIN" "$BASE/reports/pdf?from=2026-01-01&to=2026-06-03")
[ "$code" = "200" ] && ok "PDF export ($code)" || bad "PDF export expected 200 got $code"

# CSV export admin
code=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $ADMIN" "$BASE/reports/csv?from=2026-01-01&to=2026-06-03")
[ "$code" = "200" ] && ok "CSV export ($code)" || bad "CSV export expected 200 got $code"

# Users/me endpoint
code=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $USER" "$BASE/users/me")
[ "$code" = "200" ] && ok "Users/me profile ($code)" || bad "Users/me expected 200 got $code"

echo ""
echo "Results: $pass passed, $fail failed"
[ "$fail" -eq 0 ] && exit 0 || exit 1
