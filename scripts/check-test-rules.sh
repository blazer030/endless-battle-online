#!/usr/bin/env bash
# 依 scripts/test-rules.tsv 檢查測試檔有沒有不該出現的寫法。
#   check-test-rules.sh                 檢查整個 repo（git 追蹤與未追蹤的檔案），有違規 exit 1
#   check-test-rules.sh --text <路徑>   只檢查從標準輸入讀到的文字（當成要寫進 <路徑> 的內容），有違規印說明並 exit 1
set -euo pipefail

repository_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
rules="$repository_root/scripts/test-rules.tsv"

violations=0
report() {
    echo "$1" >&2
    violations=1
}

if [[ "${1:-}" == "--text" ]]; then
    path="$2"
    text="$(cat)"
    while IFS=$'\t' read -r name files forbidden exempt reason; do
        [[ -z "$name" || "$name" == \#* ]] && continue
        grep -Eq -- "$files" <<<"$path" || continue
        [[ "$exempt" != "-" ]] && grep -Eq -- "$exempt" <<<"$path" && continue
        grep -Eq -- "$forbidden" <<<"$text" && report "$path 違反測試規則 $name：$reason"
    done < "$rules"
    exit "$violations"
fi

cd "$repository_root"
while IFS=$'\t' read -r name files forbidden exempt reason; do
    [[ -z "$name" || "$name" == \#* ]] && continue
    while IFS= read -r path; do
        [[ "$exempt" != "-" ]] && grep -Eq -- "$exempt" <<<"$path" && continue
        [[ -f "$path" ]] || continue
        if matches="$(grep -En -- "$forbidden" "$path")"; then
            report "$path 違反測試規則 $name：$reason"
            echo "$matches" | cut -c1-160 >&2
        fi
    done < <(git ls-files --cached --others --exclude-standard | grep -E -- "$files" || true)
done < "$rules"
exit "$violations"
