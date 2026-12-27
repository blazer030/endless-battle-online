#!/bin/bash
# PostToolUse（Bash、Edit、Write、MultiEdit）：檢查 Spectra 的備忘 .spectra/todos.json 的格式。
# 有一筆格式不對，Spectra 的備忘清單就整個讀不出來，所以每次改完都檢查，不對就要求馬上修。
set -u

cat >/dev/null
file="${CLAUDE_PROJECT_DIR:-.}/.spectra/todos.json"
[ -f "$file" ] || exit 0

problems=$(jq -r '
  def uuid: type == "string" and test("^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$");
  def whole: type == "number" and . == floor;
  if (type != "object") or ((.todos | type) != "array") then "最外層要是 {\"todos\": [...]}"
  else
    (.todos | to_entries[] | .key as $index | .value
      | (if type != "object" then ["不是物件"]
         else [
           (if (keys | sort) != ["completed", "created_at", "id", "images", "order", "text"] then "欄位要剛好是 id、text、completed、created_at、order、images" else empty end),
           (if (.id | uuid) then empty else "id 要是 UUID" end),
           (if (.text | type) == "string" and .text != "" then empty else "text 要是非空字串" end),
           (if (.completed | type) == "boolean" then empty else "completed 要是 true 或 false" end),
           (if (.created_at | whole) then empty else "created_at 要是整數（Unix 秒），不能是日期字串" end),
           (if (.order | whole) then empty else "order 要是整數" end),
           (if (.images | type) == "array" then empty else "images 要是陣列" end)
         ] end)
      | select(length > 0)
      | "第 \($index + 1) 筆：" + join("；")),
    (.todos | map(.id) | group_by(.) | map(select(length > 1) | .[0]) | select(length > 0) | "id 重複：" + join("、"))
  end' "$file" 2>&1) || problems="不是合法的 JSON：$problems"

[ -n "$problems" ] || exit 0

jq -n --arg reason ".spectra/todos.json 格式不對，Spectra 的備忘清單會整個讀不出來，請馬上修好：
$(head -12 <<<"$problems")" '{decision: "block", reason: $reason}'
