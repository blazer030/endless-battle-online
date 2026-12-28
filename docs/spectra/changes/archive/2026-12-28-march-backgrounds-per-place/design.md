## Context

- `frontend/src/render/marchLayers.ts` 的 `marchLayers(placeId)` 回傳三層圖的網址：地點 1 用專案裡的中央平原三張，其餘用通用三張（都在 `frontend/src/assets/adventure/`）。`MarchBackground.tsx` 用它畫三層，寬度讀載入後的圖。
- 內容圖走 `tools/assets` 的 `import`：依分類把來源轉成固定畫布的 WebP、上傳 R2（雜湊檔名）、寫 `frontend/src/assets/content-manifest.json`；前端用 `contentAssets.ts` 的查找拿網址，沒有就給該分類的佔位圖。
- 新圖（EBO-design 交接）：63 張 WebP，高 822（`01-ground` 是 821），寬 1842～1915 不等、同一地點三層也不同寬，左右可直接相接；最大 165 KB。中央平原只有遠景是新的，`01-mid`、`01-ground` 跟專案裡現在的一樣。站立線 y 742、視差 0.12／0.35／1 都不變。
- 設計只在 390 寬的合成圖上看過，沒有在遊戲裡或手機上看過；久遠戰場、血之魔域偏紅，跟戰士的紅披風接近。

## Goals / Non-Goals

**Goals**

- 21 個地點在冒險畫面各有自己的三層背景，圖放 R2、清單進 git。
- 缺圖或載入失敗時畫面照常，用通用三層。

**Non-Goals**

- 見 proposal 的 Non-Goals。
- 範圍內：`tools/assets`、`frontend` 的行進背景查找與繪製、內容圖清單、美術文件。範圍外：後端、其他畫面。

## Decisions

**使用者定的（2026-12-28）**

- 21 個地點的圖定案（在設計 session）；63 張都放 R2，匯入工具要改就改。這句話就是這 63 張上傳 R2 與更新清單的同意，只算這一批。

**主 session 定的（使用者看提案時可以改）**

- **一個分類、鍵帶層名**：`march-backgrounds`，鍵 `<地點編號>-far`／`-mid`／`-ground`，比照立繪的 `<職業>-male`。不開三個分類——缺圖報告與清單都比較好讀。
- **原檔照傳**：這個分類不轉檔、不改尺寸，R2 上的檔就是來源的位元組。設計交來的已經是調好品質的 WebP（遠景用 95 才沒有直線），再壓一次只會變差或變大。工具只檢查：是 WebP、高 821～823（`3-ground` 是 823，縮放只看站立線、不看圖高）、寬 1024～2048、不超過 204800 位元組。清單的 `file` 與 `original` 指同一個檔。
- **整組備援、不混用**：三層裡有任何一張不在清單或載入失敗，三層都用通用的。各地點的三層是一起畫的，混進通用的山或地面會對不上。
- **通用三張留在專案**：備援不能依賴 R2。中央平原那三張從專案刪掉，改從 R2 拿。
- **不預載別的地點**：只載入目前地點的三張；換地點時新圖載入前先顯示通用的，載到了再換（不留白）。
- **匯入由 EBO-dev 執行**：先全部 `--dry-run`，沒有問題再正式上傳；R2 上既有的檔不刪不覆寫。

## Implementation Contract

- **行為**：照 specs 的 `content-assets`「March background images」與 `adventure-screen`「The stage background is three layers that scroll with the march」。
- **介面**：`pnpm cli import march-backgrounds <地點編號>-<far|mid|ground> <來源.webp> [--dry-run]`；前端 `marchLayers(placeId)` 仍是唯一的查找（規格要求在 `src/render`），回傳三層網址與是不是備援。
- **失敗**：來源不是 WebP、尺寸或大小不合、鍵不是「現有地點編號＋三種層名」→ 工具拒絕、不上傳不改清單（`--dry-run` 對未知的鍵只警告，比照其他分類）。
- **驗收**：規格每個 Scenario 有測試（測試用假清單，不讀正式內容）；`cd tools/assets && pnpm check`、`cd frontend && pnpm check` 通過；`pnpm cli missing march-backgrounds` 列出 0 缺；實機 21 個地點都看過；`./scripts/check.sh` exit 0。

## Risks / Trade-offs

- 換地點的瞬間先看到通用背景、再換成當地的 → 圖有快取後幾乎看不到；實機看了太明顯再處理。
- 久遠戰場、血之魔域偏紅，角色可能不夠清楚 → 實機截圖交給使用者看，不自己調圖。
- 每張圖寬度不同 → 繪製本來就讀載入後的寬，規格已有這條。
- 清單檔與 R2 不同步（上傳到一半失敗）→ 工具一張一張做、失敗就停；重跑不會重複上傳同樣內容的檔。

- 實作後補記（2026-12-28）：黑暗沼澤的地面高 823，高度放寬為 821～823；Codex 審查兩項（回到去過的地點、冷啟動時沒有整組一起出現）已修（2b9323c3）；回到去過的地點時通用背景會閃過約一格，是「載到前用通用」的結果。沒在實機等到接縫捲過畫面（接縫是把圖首尾相接檢查的）；手機上沒看過。

## Open Questions

- 無。
