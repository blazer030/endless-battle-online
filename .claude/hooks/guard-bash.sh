#!/bin/bash
# PreToolUse（Bash）：擋下會把金鑰檔內容印出來的指令，以及背景跑 check.sh 時蓋掉 exit code 的寫法。
# 目的是攔住不小心，不是防刻意繞過。
set -u

input=$(cat)
command=$(jq -r '.tool_input.command // ""' <<<"$input")
background=$(jq -r '.tool_input.run_in_background // false' <<<"$input")
[ -n "$command" ] || exit 0

deny() {
  jq -n --arg reason "$1" \
    '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: $reason}}'
  exit 0
}

# 金鑰檔（.env、.env.r2、.env.nas.local、.env.local；*.example 不算）
secret='(^|[[:space:]/"'"'"'=<(])\.env(\.r2|\.nas\.local|\.local)?($|[[:space:]"'"'"';|&)>])'
printers='^[[:space:]]*(sudo[[:space:]]+)?(cat|bat|head|tail|less|more|nl|tac|strings|xxd|od|hexdump|base64|sed|awk|sort|uniq|rev|paste|column|fold|open|code|vim?|nano|diff|cmp)([[:space:]]|$)'

# 逐段看（以 | ; & 與換行切開），每一段各自判斷
while IFS= read -r segment; do
  grep -Eq "$secret" <<<"$segment" || continue
  if grep -Eq "$printers" <<<"$segment"; then
    deny "這個指令會把金鑰檔的內容印出來。只確認存在（test -f）、有沒有某個欄位（grep -q）或欄位名（cut -d= -f1）。"
  fi
  if grep -Eq '^[[:space:]]*((e|f|r)?grep|rg)([[:space:]]|$)' <<<"$segment" && ! grep -Eq '[[:space:]]-[a-zA-Z]*[qclL]' <<<"$segment"; then
    deny "grep／rg 金鑰檔會印出整行。改用 grep -q（只看有沒有）或 grep -c（只數行數）。"
  fi
  if grep -Eq '^[[:space:]]*cut([[:space:]]|$)' <<<"$segment" && ! { grep -Eq -- '-f[[:space:]]*1([[:space:]]|$)' <<<"$segment" && grep -Eq -- "-d[[:space:]]*['\"]?=" <<<"$segment"; }; then
    deny "cut 金鑰檔只能取欄位名（cut -d= -f1），其他欄位會印出值。"
  fi
done < <(awk '{ gsub(/\|\||&&|[|;&]/, "\n") } 1' <<<"$command")

# 背景跑 check.sh：通知拿到的是整串指令最後一個的 exit code
if [ "$background" = "true" ] && [[ "$command" == *scripts/check.sh* ]]; then
  after="${command#*scripts/check.sh}"
  if [[ "$after" == *";"* || "$after" == *"|"* ]] || grep -Eq '[^[:space:]]' <<<"$(tail -n +2 <<<"$after")"; then
    deny "背景跑 check.sh 時後面不要再接指令（; 、|、|| 或換行）：通知的 exit code 會變成後面那個指令的，失敗也顯示 0。輸出要留就用 > 檔案 2>&1，以通知的 exit code 判斷。"
  fi
fi

exit 0
