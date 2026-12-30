#!/usr/bin/env bash
# 提交前檢查：全部通過才可以 commit，成敗以 exit code 為準
set -euo pipefail

repository_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# 只驗證 compose 設定（含 profile app），不實際起容器；完整 stack 用 smoke-compose.sh。
# 用 .env.example 而不是本機 .env，結果才不受個人設定影響；斷言需要 jq
compose_config() {
    env -u EBO_JWT_SIGNING_KEY docker compose --project-directory "$repository_root" --file "$repository_root/docker-compose.yml" \
        --profile app --env-file "$1" config "${@:2}"
}

check_compose() {
    command -v jq > /dev/null || { echo "check failed: jq is required (e.g. brew install jq)" >&2; exit 1; }
    compose_config "$repository_root/.env.example" --quiet

    mysql_host_ip="$(compose_config "$repository_root/.env.example" --format json | jq -r '.services.mysql.ports[0].host_ip // empty')"
    if [[ "$mysql_host_ip" != "127.0.0.1" ]]; then
        echo "check failed: mysql must publish on 127.0.0.1 only (got '${mysql_host_ip:-all interfaces}')" >&2
        exit 1
    fi

    if compose_config /dev/null --quiet > /dev/null 2>&1; then
        echo "check failed: compose must refuse to start without EBO_JWT_SIGNING_KEY" >&2
        exit 1
    fi
}

# 在子 shell 執行，cd 不影響下一段。不能用 if 包住整個階段，否則 Bash 會忽略 errexit。
run_stage() (
    stage="$1"
    shift
    start="$(date +%s)"
    trap 'status=$?; end="$(date +%s)"
        echo "[check] stage=$stage start=$start end=$end seconds=$((end-start)) exit=$status" >&2
        if ((status != 0)); then echo "[check] not-run=$*" >&2; fi
        exit "$status"' EXIT
    case "$stage" in
        sql) "$repository_root/scripts/check-sql.sh" ;;
        test-rules) "$repository_root/scripts/check-test-rules.sh" ;;
        compose) check_compose ;;
        api-types) "$repository_root/scripts/check-api-types.sh" ;;
        api-types-test) "$repository_root/scripts/check-api-types-test.sh" ;;
        backend)
            cd "$repository_root/backend"
            if [[ -n "$reports" ]]; then
                dotnet test --results-directory "$reports" -- --report-xunit-ctrf --report-xunit-ctrf-filename backend.json
            else
                dotnet test
            fi ;;
        frontend|admin|assets|content-sheet)
            case "$stage" in
                assets|content-sheet) cd "$repository_root/tools/$stage" ;;
                *) cd "$repository_root/$stage" ;;
            esac
            if [[ -n "$reports" ]]; then
                pnpm check --reporter=default --reporter=json "--outputFile.json=$reports/$stage.json"
            else
                pnpm check
            fi ;;
        *) echo "Unknown check stage: $stage" >&2; exit 2 ;;
    esac
)

# EBO_CHECK_TIMINGS=1 另存逐項結果。每次使用新目錄，失敗時也不會混入前次報告。
reports=""
if [[ "${EBO_CHECK_TIMINGS:-0}" == 1 ]]; then
    mkdir -p "$repository_root/artifacts"
    reports="$(mktemp -d "$repository_root/artifacts/check.XXXXXX")"
    echo "[check] reports=$reports dotnet-processors=${DOTNET_PROCESSOR_COUNT:-auto} vitest-workers=${VITEST_MAX_WORKERS:-auto}" >&2
    trap 'status=$?; node "$repository_root/scripts/check-timings.mjs" "$reports" || echo "[check] 讀取時間報告失敗" >&2; exit "$status"' EXIT
fi
stages=(sql test-rules compose api-types)
# 自我測試會重複建置，只有腳本變動時才跑。
if [[ -n "$(git -C "$repository_root" status --porcelain -- scripts/check-api-types.sh scripts/check-api-types-test.sh)" ]]; then
    stages+=(api-types-test)
fi
stages+=(backend frontend admin assets content-sheet)
for index in "${!stages[@]}"; do
    run_stage "${stages[@]:index}"
done
