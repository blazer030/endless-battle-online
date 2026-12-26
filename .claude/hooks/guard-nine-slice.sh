#!/bin/bash
# 九宮格（border-image 帶 fill）沒墊底色時擋下：非整數縮放時九塊之間的細縫會透出背景，看起來是切線。
# PreToolUse（畫布發布）：擋住發布。PostToolUse（Edit、Write、MultiEdit 前端 CSS）：寫入後回報，要求當場修。
set -u

input=$(cat)
event=$(jq -r '.hook_event_name // ""' <<<"$input")
root="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null)}"
check="$root/scripts/check_nine_slice.py"
[ -f "$check" ] || exit 0

files=()
base=$(jq -r '.tool_input.root // ""' <<<"$input")
while IFS= read -r path; do
  [ -f "$path" ] || path="$base/$path"
  [ -f "$path" ] && files+=("$path")
done < <(
  if [ "$event" = "PostToolUse" ]; then
    jq -r '.tool_input.file_path // "" | select(endswith(".css"))' <<<"$input"
  else
    # files 可能是清單（path）或對照表；只認本機的 .html／.css
    jq -r '[.tool_input.file_path?, (.tool_input.file_paths? // [])[]?, (.tool_input.files? | if type == "array" then .[].path? elif type == "object" then .[] else empty end)]
      | map(select(type == "string" and test("\\.(html|css)$"))) | unique | .[]' <<<"$input"
  fi
)
[ ${#files[@]} -gt 0 ] || exit 0

found=$(python3 "$check" "${files[@]}") && exit 0
[ -n "$found" ] || exit 0
reason="九宮格沒有墊底色，縮放後會出現切線：
$found
修法擇一：1. 尺寸固定的元件不要切，用 background 整張畫。2. 同一條規則加不透明的 background-color（紙中央的顏色）。3. 底色墊在別的元素上時，先照 ebo-canvas skill「九宮格切圖」用 1.1、1.5、1.8、2.0 倍截圖看過，再在規則裡寫 /* 九宮格已查：原因 */。"

if [ "$event" = "PostToolUse" ]; then
  printf '%s\n' "$reason" >&2
  exit 2
fi
jq -n --arg reason "$reason" \
  '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: $reason}}'
