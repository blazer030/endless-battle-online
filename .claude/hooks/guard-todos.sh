#!/bin/bash
# PreToolUse（Bash、Edit、Write、MultiEdit）：要改 Spectra 的備忘 .spectra/todos.json 之前先問使用者。
# 加一筆、刪一筆、標完成都算；只讀不問。目的是攔住不小心，不是防刻意繞過。
set -u

input=$(cat)
tool=$(jq -r '.tool_name // ""' <<<"$input")

ask() {
  jq -n --arg reason "要改 Spectra 的備忘（.spectra/todos.json）。加上、刪除、標完成都要先經使用者同意。" \
    '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: $reason}}'
  exit 0
}

if [ "$tool" = "Bash" ]; then
  command=$(jq -r '.tool_input.command // ""' <<<"$input")
  grep -q 'todos\.json' <<<"$command" || exit 0
  # 會寫檔的寫法：重導向、json.dump、以寫入模式開檔、write_text、就地修改、搬移複製刪除
  if grep -Eq "json\.dump|open\([^)]*['\"][wa]\+?['\"]|write_text|writeFile|>[[:space:]]*[^[:space:]&|]*todos\.json|(^|[[:space:];|&])(tee|mv|cp|rm|truncate)[[:space:]]|sed[[:space:]]+(-[a-zA-Z]*i|--in-place)|sponge" <<<"$command"; then
    ask
  fi
  exit 0
fi

path=$(jq -r '.tool_input.file_path // ""' <<<"$input")
case "$path" in
  */.spectra/todos.json | .spectra/todos.json) ask ;;
esac
exit 0
