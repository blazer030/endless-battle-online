## 1. 材料背包 40 格

- [ ] 1.1 完成「Bag capacity per category」與設計「材料背包 40 格，其他分類維持 15 格」：材料分類的容量是 40 加擴充格數，其他分類是 15 加擴充格數。先寫失敗測試：Domain 測 `InventoryRules` 材料 40、材料加 5 格擴充 45、武器 15；API 測 `GET /api/inventory` 的 Material 是 40、其他分類是 15，以及持有 15 種材料時第 16 種放得進去。既有測試用到固定格數的改用依分類的容量。驗證：`dotnet test` 全綠。
- [ ] 1.2 「Earlier bag expansion carries over」與「Bag expansion ticket」的行為不變：擴充券只加選定分類的格數，其他分類的容量跟使用前一樣。驗證：既有的擴充券與舊擴充格數測試全綠，斷言改成跟使用前的容量比。 [after: 1.1]

## 2. 資訊頁的逐星機率

- [ ] 2.1 結構性變更、單獨 commit：把「怪物在各星的等級範圍」從 `InfoMonsterService` 抽成道具資訊也能用的共用算法，`GET /api/public/info/monsters` 的回應不變。驗證：改動前後既有的怪物資訊測試都綠。
- [ ] 2.2 完成「Public item data for the information page」與設計「資訊頁的道具來源改成逐星機率」：道具的每個掉落來源有 `starLevels` 與 `chances`，沒有 `denominator`。先寫失敗測試，用測試內容逐列對照規格例子「drops and chances」的五列，再加一條來源排序的測試；測試內容的地點建議等級要跟怪物等級不同，證明沒有用到建議等級。驗證：API 測試全綠，`dotnet build` 更新 OpenAPI，`pnpm generate:api` 更新 `schema.ts`。 [after: 2.1]
- [ ] 2.3 完成「Item detail window of the information page」的機率文字：`frontend/src/api/infoItemData.ts` 轉換新欄位，`infoItemPage.ts` 的怪物掉落與地點掉落照星數寫。先寫失敗測試，逐列對照規格例子「an area with five star levels」的五列。驗證：`frontend` 的 `pnpm check` 通過。與 2.2 同一個 commit 或緊接著 commit，中間不留前後端對不上的狀態。 [after: 2.2]

## 3. 內容

- [ ] 3.1 道具：`backend/content/items.json` 照設計的實作約定多 211 種素材，編號與名稱照這個變更的 `materials.json`（設計「專屬素材的名單以 materials.json 為準」）；設計「沿用名稱相符的舊材料」的 17 種不新增，既有道具一個字都不變。驗證：正式內容通過載入器的既有測試；`git diff` 只有新增的行（最後一筆的逗號除外）。測試不讀正式內容，所以不為名單新增測試。 [after: 1.1]
- [ ] 3.2 完成「Every monster drops a material of its own」「The chance of an own material rises with the star」與「Rare monsters of the restricted area drop their own material」：207 隻怪各有五筆專屬素材、照設計「用掉落的等級範圍表示星數，不加新欄位」與實作約定的兩段數值，四隻禁區稀有怪只剩鑰匙素材、魔石與精鍊石，所有怪物都沒有別的材料，也沒有消耗品。驗證：同 3.1 的載入測試。 [after: 3.1, 2.3]
- [ ] 3.3 完成「Each place has a star material from three stars」與「Drops without a connection to the monster or the place are gone」：21 個地點只掉自己的蛋、原本的魔石與精鍊石、三筆星髓。驗證：同 3.1 的載入測試。 [after: 3.2]
- [ ] 3.4 `./scripts/check.sh` exit code 0。 [after: 1.2, 3.3]

## 4. 確認（主 session）

設計「鐵舖的素材來源這次不寫星數」沒有對應的任務：這次不做。

- [ ] 4.1 用 scratchpad 的腳本比對內容檔：專屬素材、星髓、等級範圍、`dropRarity` 與 `materials.json` 和設計的表一致；魔石、精鍊石與蛋跟改動前相同，怪物與地點都沒有蛋以外的消耗品；沒有別的欄位被改。驗證：腳本沒有列出差異。 [after: 3.3]
- [ ] 4.2 量掉落速度：同一角色在 1、3、5 星各模擬或實跑，記下每小時場數與各類素材件數，跟設計的估計比；差一倍以上時回報使用者。驗證：數字寫進回報。 [after: 3.4]
- [ ] 4.3 本機實機：打怪後背包有專屬素材（沒圖時顯示佔位圖）、材料分類顯示 40 格、資訊頁的怪物明細切換星數時機率跟著變、道具明細一星一行分開列出機率，星髓從 3 星開始列。驗證：截圖。 [after: 3.4]
