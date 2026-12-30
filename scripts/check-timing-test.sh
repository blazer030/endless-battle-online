#!/usr/bin/env bash
# CheckTiming_PreservesExitCode：只執行檢查流程和替身，避免遞迴跑完整套測試。
set -euo pipefail
fixture="$(mktemp -d)"
trap 'rm -rf "$fixture"' EXIT
mkdir -p "$fixture"/{scripts,backend,frontend,admin,tools/assets,tools/content-sheet,bin}
cp "$(dirname "$0")"/{check.sh,check-timings.mjs} "$fixture/scripts/"
cd "$fixture"
export PATH="$fixture/bin:$PATH"
export TRACE="$fixture/calls"
cat > bin/stub <<'STUB'
#!/usr/bin/env bash
set -eu
name="$(basename "$0")"
case "$name" in
    git) if [[ -n "${API_DIRTY:-}" ]]; then echo ' M scripts/check-api-types.sh'; fi ;;
    docker)
        if [[ "$*" == *"/dev/null"* ]]; then exit 1; fi
        echo '{"services":{"mysql":{"ports":[{"host_ip":"127.0.0.1"}]}}}' ;;
    *)
        echo "$name ${PWD##*/} $*" >> "$TRACE"
        if [[ "$name" == "${FAIL_AT:-}" ]]; then exit 17; fi ;;
esac
STUB
chmod +x bin/stub
for command in docker git dotnet pnpm; do ln -s stub "bin/$command"; done
for script in sql test-rules api-types api-types-test; do ln -s ../bin/stub "scripts/check-$script.sh"; done

status=0
FAIL_AT=check-test-rules.sh ./scripts/check.sh >out 2>&1 || status=$?
[[ $status == 17 && $(wc -l < "$TRACE") == 2 ]]
grep -Eq 'stage=sql .*seconds=[0-9]+ .*exit=0' out
grep -Eq 'stage=test-rules .*seconds=[0-9]+ .*exit=17' out
grep -q 'not-run=.*backend' out

: > "$TRACE"
./scripts/check.sh >out 2>&1
if grep -q 'check-api-types-test' "$TRACE"; then exit 1; fi
grep -q 'stage=content-sheet .*exit=0' out
[[ $(grep -c '^pnpm ' "$TRACE") == 4 ]]
API_DIRTY=yes ./scripts/check.sh >out 2>&1
grep -q 'check-api-types-test' "$TRACE"
if grep -q 'reporter=' "$TRACE"; then exit 1; fi
status=0
EBO_CHECK_TIMINGS=1 FAIL_AT=pnpm ./scripts/check.sh >out 2>&1 || status=$?
[[ $status == 17 ]]
grep -q 'report-xunit-ctrf' "$TRACE"
grep -q 'outputFile.json=.*frontend.json' "$TRACE"
grep -q '缺少時間資料' out
echo 'CheckTiming_PreservesExitCode passed
CheckTiming_WritesDiagnosticsOnFailure passed'
