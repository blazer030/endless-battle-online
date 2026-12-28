## 1. 匯入工具

- [ ] 1.1 `march-backgrounds` 分類原檔照傳（content-assets「March background images」；design「一個分類、鍵帶層名」「原檔照傳」）：`pnpm cli import march-backgrounds <鍵> <來源>` 把來源的位元組原樣上傳、清單的 `file` 與 `original` 指同一個檔；不是 WebP、高不是 821／822、寬不在 1024～2048、超過 204800 位元組都拒絕。完成時：「A layer is uploaded as it is」「Sources that are rejected」有測試並通過。
- [ ] 1.2 [after: 1.1] 鍵的檢查與缺圖報告（同一條條文）：預期的鍵是 `world.json` 每個地點的三層；未知的鍵拒絕、`--dry-run` 只警告；`pnpm cli missing march-backgrounds` 列出缺的。完成時：「Unknown key」「Missing report」有測試並通過，`cd tools/assets && pnpm check` 通過。

## 2. 遊戲畫面

- [ ] 2.1 依地點查三層、整組備援（adventure-screen「The stage background is three layers that scroll with the march」；design「整組備援、不混用」）：`marchLayers(placeId)` 從內容圖清單拿三層，任何一張不在清單就回通用三層。完成時：「Which layers a place uses」有測試（假清單）並通過。
- [ ] 2.2 [after: 2.1] 載入中與載入失敗（design「不預載別的地點」）：當地三層載到之前與任何一張載入失敗時顯示通用三層；只載入目前地點的。完成時：「A layer fails to load」「Moving to another place」有測試並通過。

## 3. 上傳與清理

- [ ] 3.1 [after: 1.2] 上傳 63 張（design「匯入由 EBO-dev 執行」；使用者 2026-12-28 同意這一批上傳 R2 與更新清單）：來源在 `.design-work/work/marchbg/out/`（`<01～21>-<far|mid|ground>.webp`，鍵的地點編號不補零；`out/tries/` 不用）。先 63 張都 `--dry-run`，全部通過才正式匯入；R2 上既有的檔不刪不覆寫，清單只用工具更新。完成時：`pnpm cli missing march-backgrounds` 沒有缺，清單的改動 commit。
- [ ] 3.2 [after: 2.2, 3.1] 刪掉專案裡中央平原的三張行進背景（design「通用三張留在專案」）並更新文件：`docs/art/README.md` 的分類表與設計素材表、`.claude/skills/ebo-assets/SKILL.md` 提到分類的地方。完成時：`grep` 找不到 `march-central-plain` 的引用，`cd frontend && pnpm check` 通過。

## 4. 驗證

- [ ] 4.1 [after: 3.2] 實機確認並截圖（樣式不寫測試，在這裡看）：21 個地點各進一次冒險畫面，確認是當地的三層、站立線對得上、捲動沒有接縫、主角與怪物看得清楚；久遠戰場與血之魔域另外各截一張有戰士的畫面；攔掉其中一張圖的請求確認整組換成通用的；換地點時的切換。截圖放共用筆記目錄，沒看到的寫明。
- [ ] 4.2 [after: 4.1] `./scripts/check.sh` exit code 0。
