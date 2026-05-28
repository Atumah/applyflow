#!/usr/bin/env bash
set -uo pipefail
API="${API_BASE:-http://localhost:4005/api}"
PASS=0
FAIL=0

check() {
  local name="$1"
  shift
  if "$@"; then
    echo "OK  $name"
    PASS=$((PASS + 1))
  else
    echo "FAIL $name"
    FAIL=$((FAIL + 1))
  fi
}

TOKEN=$(curl -sf -X POST "$API/auth/login" \
  -H 'Content-Type: application/json' \
  -d '{"email":"alex@applyflow.demo","password":"Password123!"}' | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>console.log(JSON.parse(d).token||''))" || true)

if [ -z "$TOKEN" ]; then
  echo "FAIL login — is the API running on $API?"
  exit 1
fi

AUTH="Authorization: Bearer $TOKEN"

check "GET /health" bash -c "curl -sf '$API/health' | grep -q '\"status\":\"ok\"'"
check "GET /health/ollama" bash -c "curl -sf '$API/health/ollama' | grep -q '\"mode\"'"
check "GET /auth/me" bash -c "curl -sf -H '$AUTH' '$API/auth/me' | grep -q 'alex@applyflow.demo'"
check "GET /dashboard/stats" bash -c "curl -sf -H '$AUTH' '$API/dashboard/stats' | grep -q 'byStatus'"
check "GET /applications/pipeline" bash -c "curl -sf -H '$AUTH' '$API/applications/pipeline' | grep -q pipeline"
check "GET /applications" bash -c "curl -sf -H '$AUTH' '$API/applications' | grep -q applications"
check "GET /jobs" bash -c "curl -sf -H '$AUTH' '$API/jobs' | grep -q jobs"
check "GET /resumes" bash -c "curl -sf -H '$AUTH' '$API/resumes' | grep -q resumes"
check "GET /follow-ups" bash -c "curl -sf -H '$AUTH' '$API/follow-ups' | grep -q reminders"
check "GET /auto-apply/consent" bash -c "curl -sf -H '$AUTH' '$API/auto-apply/consent' | grep -q mode"
check "GET /auto-apply/audits" bash -c "curl -sf -H '$AUTH' '$API/auto-apply/audits' | grep -q audits"
check "GET /apply-rules" bash -c "curl -sf -H '$AUTH' '$API/apply-rules' | grep -q rules"

IMPORT_TEXT=$(curl -sf -X POST -H "$AUTH" -H 'Content-Type: application/json' "$API/jobs/import" \
  -d '{"text":"Senior React Engineer at Acme Corp. We need 5 years React, Node, PostgreSQL. Remote OK. Build customer dashboards and mentor juniors."}')
check "POST /jobs/import (text)" bash -c "echo '$IMPORT_TEXT' | grep -q application"
APP_ID=$(echo "$IMPORT_TEXT" | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>console.log(JSON.parse(d).application.id))")

check "POST /applications/:id/match" bash -c "curl -sf -X POST -H '$AUTH' '$API/applications/$APP_ID/match' | grep -q matchScore"

URL_CODE=$(curl -s -o /dev/null -w '%{http_code}' -X POST -H "$AUTH" -H 'Content-Type: application/json' \
  "$API/jobs/import" -d '{"url":"https://httpstat.us/403"}')
check "POST /jobs/import blocked URL returns 422" test "$URL_CODE" = "422"
check "POST /jobs/import URL_IMPORT_FAILED code" bash -c "curl -s -X POST -H '$AUTH' -H 'Content-Type: application/json' '$API/jobs/import' -d '{\"url\":\"https://httpstat.us/403\"}' | grep -q URL_IMPORT_FAILED"

PIPELINE_APP=$(curl -sf -H "$AUTH" "$API/applications/pipeline" | node -e "
let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>{
  const p=JSON.parse(d).pipeline;
  for (const k of Object.keys(p||{})) if (p[k]?.[0]) { console.log(p[k][0].id); return; }
  console.log('');
})")

if [ -n "$PIPELINE_APP" ]; then
  check "POST /cover-letters/generate" bash -c "curl -sf -X POST -H '$AUTH' '$API/applications/$PIPELINE_APP/cover-letters/generate' | grep -q body"
  DOSSIER=$(curl -sf -X POST -H "$AUTH" "$API/applications/$PIPELINE_APP/dossier")
  check "POST /dossier generate" bash -c "echo '$DOSSIER' | grep -q export"
  EXP_ID=$(echo "$DOSSIER" | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>console.log(JSON.parse(d).export.id))")
  check "GET /dossier download" bash -c "curl -sf -H '$AUTH' -o /tmp/applyflow-dossier.zip '$API/applications/$PIPELINE_APP/dossier/$EXP_ID' && test -s /tmp/applyflow-dossier.zip"
else
  echo "SKIP dossier/cover (no pipeline app)"
fi

check "POST /extension/analyze" bash -c "curl -sf -X POST -H '$AUTH' -H 'Content-Type: application/json' '$API/extension/analyze' -d '{\"pageText\":\"Software Engineer at Beta Inc. Requirements: JavaScript, teamwork, 3+ years experience.\",\"url\":\"https://jobs.example.com/1\",\"fields\":[\"name\",\"email\"]}' | grep -q fieldMap"

curl -sf -X POST -H "$AUTH" -H 'Content-Type: application/json' -o /tmp/applyflow-mot.pdf "$API/extension/motivation" \
  -d '{"pageText":"Software Engineer at Beta Inc. We value React and Node.js experience.","url":"https://jobs.example.com/1"}' >/dev/null
check "POST /extension/motivation PDF" bash -c "test -s /tmp/applyflow-mot.pdf && head -1 /tmp/applyflow-mot.pdf | grep -q '%PDF'"

echo ""
echo "Passed: $PASS  Failed: $FAIL"
test "$FAIL" -eq 0
