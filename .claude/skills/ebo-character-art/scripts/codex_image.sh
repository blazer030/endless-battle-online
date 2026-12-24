#!/bin/zsh
# 請 Codex（使用者已登入的訂閱）產一張圖。
# 輸入：<輸出.png> <提示詞.txt> [參考圖 …]（圖 1、圖 2 照順序）；輸出：那張 PNG，旁邊留 .jsonl、.err 紀錄。
# 環境變數：EFFORT（預設 low）、LIMIT 最長秒數（預設 400）、IDLE 沒有輸出就停的秒數（預設 300）
set -u
(( $# >= 2 )) || { echo "用法：zsh codex_image.sh <輸出.png> <提示詞.txt> [參考圖 …]"; exit 2; }
out=${1:A}; prompt=${2:A}; shift 2; name=${out:t:r}
[[ -f $prompt ]] || { echo "找不到提示詞 $prompt"; exit 2; }
[[ -e $out ]] && { echo "$out 已存在，換一個檔名"; exit 2; }
images=()
for reference in "$@"; do
  # 缺參考圖就不送：Codex 會自己到專案裡找別的圖來用
  [[ -f $reference ]] || { echo "找不到參考圖 $reference"; exit 2; }
  images+=(--image ${reference:A})
done
mkdir -p ${out:h}
# 在空資料夾跑：資料夾裡有現成的圖，Codex 會照描
run=$(mktemp -d ${out:h}/run-$name.XXXXXX); log=${out:r}.jsonl; : > $log
# 提示詞走 stdin：--image 會把後面的參數都當成圖檔
print -r -- "Use your built-in image generation tool to create exactly ONE image from the brief below, using the attached image(s) as the references in the order given. Do not write code, do not draw it with scripts, and do not edit any files other than saving the generated image. Save the generated image in the current directory as 'result.png'. Then reply with only the saved file path.

Image brief:
$(<$prompt)" | codex exec -c model_reasoning_effort=${EFFORT:-low} --json -C $run $images > $log 2> ${out:r}.err &
pid=$!; start=$SECONDS; changed=$SECONDS; size=0
while kill -0 $pid 2>/dev/null; do
  sleep 5; now=$(stat -f %z $log)
  (( now != size )) && { size=$now; changed=$SECONDS; }
  if (( SECONDS - start > ${LIMIT:-400} || SECONDS - changed > ${IDLE:-300} )); then echo "逾時"; kill $pid; break; fi
done
wait $pid; code=$?
if [[ -f $run/result.png ]]; then mv $run/result.png $out; rmdir $run 2>/dev/null; echo "完成 $out（$((SECONDS - start)) 秒）"; exit 0; fi
echo "沒有產出圖（exit $code），最後的訊息："; tail -c 600 $log; tail -c 400 ${out:r}.err; exit 1
