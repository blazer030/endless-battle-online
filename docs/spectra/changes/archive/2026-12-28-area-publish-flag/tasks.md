## 1. 內容與公開資料（backend）

- [x] 1.1 大區讀得到 `published`（Requirement「Area records carry the published flag」的載入部分；design「使用者定的」「主 session 定的（列給使用者，可以改）」「Implementation Contract」）：`AreaDefinition` 多 `Published`、預設 true；`JsonGameContent` 讀 `world.json` 大區的 `published`，沒寫是 true，不是布林時載入失敗且訊息含大區 id 與 `published`。先寫「沒有欄位是公開」「非布林被拒」兩條失敗測試（假內容）。
- [x] 1.2 [after: 1.1] 公開資料改讀欄位（Requirement「Public monster data for the information page」「Public item data for the information page」「Public rule data for the information page」）：`InfoWorld.PublicAreas` 只留 `Published` 的大區，刪掉 `UnpublishedAreaIds`。現有以 `restricted` 當不公開大區的測試改用 `published: false` 的大區 `hidden`，並加「沒有欄位的 `restricted` 是公開的」一條；怪物、道具（含 `unreleasedDrop`）、機制三支 API 的測試都要通過。

## 2. 草稿、後台與試算表

- [x] 2.1 [after: 1.1] 後台大區紀錄帶 `published`（Requirement「Area records carry the published flag」的儲存部分）：admin API 的大區紀錄一律回布林；存 true 時草稿不寫欄位、存 false 時寫 `"published": false`；草稿驗證拒絕非布林。重新產生 admin 的 OpenAPI 與 `admin/src/api/schema.ts`（`dotnet build`、`cd admin && pnpm generate:api`），不手改產生檔。
- [x] 2.2 [after: 2.1] 後台表單與清單（Requirement「The console edits an area's published flag」）：大區表單多一個開關「公開在資訊頁」，存檔送出 `published`；大區清單在不公開的大區顯示標籤「未公開」。
- [x] 2.3 [after: 1.1] 內容試算表（Requirement「The content sheet carries the published flag」）：`tools/content-sheet` 的大區表多 `published` 欄，沒有欄位的匯出為空、`false` 匯出 `false`；未修改的試算表匯回後 `world.json` 逐位元組相同。

## 3. 確認

- [x] 3.1 [after: 1.2, 2.2, 2.3] 實機確認與檢查（design「Implementation Contract」的完成條件、「Risks / Trade-offs」）：啟動 API 與前端，資訊頁怪物分頁的大區篩選出現禁區，四個地點（廢棄洞窟、日沒碉堡、靜止之城、黑曜神廟）各翻一遍、記下有沒有佔位圖；道具分頁抽看一件只在禁區掉落的道具有列出來源；後台把一個大區關掉再打開，確認草稿 `world.json` 的欄位出現又消失（確認完把草稿還原）。`./scripts/check.sh` exit 0。
