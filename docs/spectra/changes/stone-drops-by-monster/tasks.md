## 1. 怪物每星的設定

- [ ] 1.1 怪物定義與內容載入認得 `stars`（monster-star-settings「A monster can carry settings for a star」；design「每星一包的規則」）：`star` 1～5 不重複、`drops` 必填並通過怪物掉落的檢查；錯誤指出怪物與欄位。用測試內容寫測試。
- [ ] 1.2 [after: 1.1] 掉落照星數的設定結算（monster-star-settings「A monster's drops at a star come from that star's entry」）：Domain 一個共用的入口取得「第 N 星的掉落」，冒險與傭兵模擬、遊戲內的道具來源都走它；規格的例子（1 星藥草、2 星只有石頭、3 星沒有）有測試。
- [ ] 1.3 [after: 1.1] 後台讀寫與表單（monster-star-settings「The admin edits a monster's star settings」）：怪物紀錄帶 `stars`、沒有時不寫出、照星數排序；表單每星一區、可加可刪；原樣開啟再儲存不改變紀錄。OpenAPI（admin）與 `admin/src/api/schema.ts` 重新產生。
- [ ] 1.4 [after: 1.1] 內容試算表（monster-star-settings「The content sheet carries star settings」）：`monsters.stars` 與其 `drops` 匯出、讀回後 `monsters.json` 不變。

## 2. 資訊頁

- [ ] 2.1 [after: 1.2] 公開道具資料的 `monsterDrops` 每個機率一筆並帶 `stars`（public-game-data「Public item data for the information page」；design「資訊頁星數的寫法」）：星數從各星的掉落算出；同怪同道具同機率合成一筆、全部星數都成立時 `stars` 為 null、沒有任何星數成立的不列；順序照怪物、再照第一個星數。公開怪物資料的掉落移到各星的項目裡、怪物層級不再有 `drops`（public-game-data「Public monster data for the information page」），怪物明細讀所選星數那一份（info-page「Monster detail window of the information page」）。OpenAPI 與 `frontend/src/api/schema.ts` 重新產生。
- [ ] 2.2 [after: 2.1] 資訊頁道具詳情的怪物掉落一筆一列並標星數（info-page「Item detail window of the information page」）：`stars` 不是 null 才標，「1 星」「2～4 星」；機率的寫法不動。

## 3. 內容

- [ ] 3.1 [after: 1.2] 照 `values.json` 改 `backend/content/monsters.json`（stone-drops「A monster drops stones of one kind only」「The stone's level and chance follow the area and the star」；design「使用者定的（2026-12-28～29）」「主 session 定的（列給使用者，可以改）」「各大區各星數掉的等級與機率（一般怪）」）：211 隻的 `drops` 拿掉魔石與精鍊石、寫上 `stars`。完成時：每隻怪的 `stars` 與 `values.json` 逐項相同。
- [ ] 3.2 `backend/content/world.json` 21 個地點的 `drops` 拿掉魔石與精鍊石（stone-drops「A monster drops stones of one kind only」）：其餘項目與順序不動。
- [ ] 3.3 [after: 3.1, 3.2] 用一次性的腳本核對正式內容並把結果寫在回報裡（stone-drops「The highest stones are only made」與其他兩條）：一隻怪只有一種石頭、每個大區十六種都有來源、各大區各星的等級與機率符合規格的表、沒有只能合成的石頭、地點表沒有石頭。

## 4. 確認

- [ ] 4.1 [after: 1.3, 1.4, 2.2, 3.3] 實機：資訊頁看一顆 LV1 精鍊石與一顆魔石的取得方式（同一隻怪各星數分開列、機率與 `values.json` 一致）、一般／菁英／首領各一隻的怪物明細、任一地點不再列石頭；後台開一隻怪看五星的設定、改一筆再改回；用測試角色打一段時間，掉到的石頭等級與星數相符。
- [ ] 4.2 [after: 4.1] `./scripts/check.sh` 通過。
