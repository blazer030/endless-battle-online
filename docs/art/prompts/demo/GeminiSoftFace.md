# 女性版立繪臉部調柔和（Gemini 局部修改，2026-12-11 試產）

使用者原話：「立繪還是讓 gemini 產好了，看如果額度恢復的話看能不能讓 gemini 調整女生的變比較柔和」。

- 範圍是現有四張女性版立繪：戰士、術士、盜賊、樂手。
- 先做女盜賊給使用者看方向，確認後再做其他三張。
- 全部是試產：沒覆蓋現有素材、沒匯入 R2、沒動 `content-manifest.json`。手寫，不由 `build-docs.py` 產生。

## 做法

- 工作檔在 `.design-work/work/portrait-gemini/soft/`。
- `gen-edit.sh 名稱 提示詞檔 參考圖`：從 `../gen.sh` 改寫，參考圖改成指定的那張現用立繪，不附戰士參考圖。
- 參考圖先把現用 webp 鋪上洋紅底（`ref/job-8-female-magenta.png`），讓 Gemini 照樣保留洋紅背景。
- 產出後用 `keyclean.py --all` 去背：大波浪頭髮跟斗篷之間有被包住的洋紅，不加 `--all` 會留下紫紅色塊。
- 局部修改：只改臉，其他照原圖；有漂移就捨棄重試。

## 提示詞（女盜賊，`thief-f-soft.txt`）

```
Edit the reference image: this is the same character, and the result must match it exactly — the same girl, the same outfit, dagger, pose, stance, body proportions, framing, size, linework, colours and soft ink-and-watercolor rendering. Change ONLY her face, and only a little, to make it softer and gentler in a Japanese illustration style: slightly rounder, fuller cheeks; a softer, less pointed chin; eyes slightly larger and rounder; the eyeliner without sharp pointed corners; a faint, light nose line; a soft, gentle expression with a light smile. Keep it subtle — not a chibi or big-eyed moe face, the same age, the same hairstyle and hair colour. Do not change anything else. Keep the plain solid flat magenta (#FF00FF) background exactly as in the reference, with no shadow and no ground.
```

## 結果（女盜賊）

- Gemini 額度已恢復，一次就成功（`gemini-4-hydrogen-low`）。
- 產出 `jobf-thief-soft-gemini.png`，去背後是 `-k.png`（757×1141）。
- 臉的變化：
  - 眼睛稍圓、稍大，眼尾不再拉出尖角。
  - 表情從淡淡的笑變成柔和的微笑，有淡淡的腮紅。
  - 下巴線條稍微柔和。
  - 年齡、髮型、髮色不變。
- 漂移：服裝、斗篷、短刀、站姿、比例、色調都跟現用一樣。
- 對照圖：`.design-work/work/compare/cmp-thief-f-gemini-soft.png`。
  - 並排放現用、調整後、調整後疊深底（檢查邊緣），以及兩張的臉部放大。
