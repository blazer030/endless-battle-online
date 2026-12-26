#!/bin/bash
# PreToolUse（Read、Grep、Edit、Write、MultiEdit、NotebookEdit）：擋下 CLAUDE.md 硬規則禁止的檔案操作。
# 只看檔案工具；腳本（scaffold-db.sh、pnpm generate:api、tools/assets）照常可以改寫這些檔案。
set -u

input=$(cat)
tool=$(jq -r '.tool_name // ""' <<<"$input")
path=$(jq -r '.tool_input.file_path // .tool_input.notebook_path // .tool_input.path // ""' <<<"$input")
[ -n "$path" ] || exit 0

root="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null)}"
relative="${path#"$root"/}"
name="${path##*/}"

decide() {
  jq -n --arg decision "$1" --arg reason "$2" \
    '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: $decision, permissionDecisionReason: $reason}}'
  exit 0
}

# 金鑰檔：不把內容讀進對話（範本檔 *.example 可以）
case "$name" in
  .env | .env.r2 | .env.nas.local | .env.local)
    case "$tool" in
      Read | Grep) decide deny "金鑰檔 $name 不讀內容。只確認存在（test -f）、有沒有某個欄位（grep -q）或欄位名（cut -d= -f1）。" ;;
    esac
    ;;
esac

case "$tool" in
  Edit | Write | MultiEdit | NotebookEdit) ;;
  *) exit 0 ;;
esac

# 測試檔不該出現的寫法：清單在 scripts/test-rules.tsv，要加新的限制改那份
written=$(jq -r '[.tool_input.content, .tool_input.new_string, .tool_input.new_source, (.tool_input.edits // [] | .[].new_string)] | map(select(. != null)) | join("\n")' <<<"$input")
if [ -x "$root/scripts/check-test-rules.sh" ] && ! broken=$("$root/scripts/check-test-rules.sh" --text "$relative" <<<"$written" 2>&1); then
  decide deny "$broken"
fi

case "$relative" in
  frontend/src/api/schema.ts)
    decide deny "frontend/src/api/schema.ts 是產生檔，不得手改。改後端後 dotnet build，再 cd frontend && pnpm generate:api。"
    ;;
  admin/src/api/schema.ts)
    decide deny "admin/src/api/schema.ts 是產生檔，不得手改。改後端後 dotnet build，再 cd admin && pnpm generate:api。"
    ;;
  frontend/src/assets/content-manifest.json)
    decide deny "內容圖清單不手改，只用 tools/assets 的指令（import、remeasure）更新，見 ebo-assets skill。"
    ;;
  backend/EndlessBattle.Infrastructure/Persistence/*.Partial.cs) ;;
  backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs | backend/EndlessBattle.Infrastructure/Persistence/Models/*.cs)
    decide deny "$name 由 scripts/scaffold-db.sh 產生，不得手改。擴充寫在 *.Partial.cs；結構要變就新增 migration 再重新 scaffold，見 ebo-db-change skill。"
    ;;
  backend/db/*.sql)
    if git -C "$root" cat-file -e "HEAD:$relative" 2>/dev/null; then
      decide deny "$name 已經 commit，migration 不得修改。要改就新增下一個版本，見 ebo-db-change skill。"
    fi
    if grep -Eiq 'DROP[[:space:]]+(TABLE|VIEW|DATABASE)|TRUNCATE' <<<"$written"; then
      decide ask "$name 用到 DROP TABLE／DROP VIEW／DROP DATABASE／TRUNCATE。專案規定每次都要使用者同意，同意只算這一次。"
    fi
    ;;
esac

exit 0
