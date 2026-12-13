## 1. 加上新的形式（舊的還在，行為不變）

- [x] 1.1 等級倍率與「怪物在某個等級的樣子」：Domain 一個函式照「A monster is defined at level 1 and scaled by its level」放大怪物（HP、SP、兩種傷害、兩種護甲、四項能力、內容直接填的戰鬥值、經驗、金錢；屬性、遭遇率、穩定度、穿甲、暴擊傷害不乘）。先寫規格例子表的測試（Lv 1、2、10、20、100 與「比例不乘」），Lv 1 回傳值與內容完全相同。此時還沒有任何地方呼叫它。
- [x] 1.2 [after: 1.1] 遭遇清單的讀取與檢查（design「放在哪裡、幾等，寫在新的內容檔 encounters.json」）：`encounters.json` 的型別、載入、「Encounters are listed in their own content file」的每一種拒絕（規格表的九列各一條測試，訊息點名地點、分區、怪物），以及最高等級的 HP、經驗不超過 `int.MaxValue` 的檢查。檔案不存在時當成空的（這一步結束時正式內容還沒有這個檔）。大區的 `experienceMultiplier`、地點的 `drops` 也在這一步讀進來並檢查（範圍、道具存在），預設 1 與空清單。
- [x] 1.3 [after: 1.2] 怪物的 `money`：`MonsterDefinition` 多一個可選的金錢欄位（這一步先可選，3.2 改成必填），載入時檢查不小於 0。還沒有地方使用。

## 2. 搬內容

- [x] 2.1 [after: 1.3] 寫一次性的轉換並套用到正式內容與測試內容（`backend/content`、`backend/EndlessBattle.Tests/TestContent`，以及測試程式裡內嵌的怪物 JSON）：照 design 的「現有內容用一次性的轉換搬過去」與規格「Existing content keeps its strength」「Official content comes from the WOG 4.5 records」產生 `encounters.json`、每隻怪物加 `money`（原版公式兩次擲骰的中點相乘再乘 0.4、四捨五入）。這一步先**保留**怪物上的 `level`、`placeId`、`subPlaces`（3.2 才拿掉），所以現有行為與測試不變。轉換腳本放在 scratchpad 或筆記資料夾，不進 repo。驗收：`encounters.json` 的列數與「每隻怪物原本的分區數（沒寫分區的算地點的分區數、全域算 1、地點不存在算 0）」的總和相同，寫成一條測試；回報列數與沒有產生任何列的怪物清單。

## 3. 改用新的形式

- [x] 3.1 [after: 2.1] 遇敵改看遭遇清單並擲等級（design「遇到時先選怪物、再擲等級」；規格「Encounter events carry the monster level」）：`MonsterPool`（或取代它的型別）照「An encounter picks a monster and then its level」回傳怪物與等級；冒險與傭兵的模擬器用放大後的怪物打；戰鬥事件的 `monsterLevel` 是這次的等級。測試：區間 3～5 抽 300 次三個等級都出現；最低等於最高時不取亂數（固定種子的現有測試不用改期望值就是證明——有改到的要回報）；沒有分區時同一隻怪合併成一隻、區間取最寬；全域列到處遇得到；任務怪與退回整個地點的現有測試照舊通過。
- [x] 3.2 [after: 3.1] 拿掉怪物上的舊欄位：`MonsterDefinition` 與內容檔移除 `level`、`placeId`、`subPlaces`，出現就拒絕載入（規格「Old placement fields are rejected」）；`money` 改成必填（「A monster without money is rejected」）；NPC 的檢查不再提等級（monster-encounters「NPC content is validated」）。所有還在讀這三個欄位的地方（世界清單、平衡報告、`MonstersOf`、後台紀錄、內容檢查、寵物蛋抽物種等）改讀遭遇清單或移除；寵物的規則不變。世界清單照 monster-encounters「The world lists the monsters of each place and sub place」的新例子輸出 `minimumLevel`、`maximumLevel` 並重排。重新產生 OpenAPI 與兩份 `schema.ts`，遊戲前端讀世界清單的地方改到能編譯、地圖的怪物清單照常顯示（原本用 `level` 的地方改用 `minimumLevel`）。
- [x] 3.3 [after: 3.2] 金錢與經驗（design「金錢改成基本值乘倍率，不擲骰」；規格「A defeated monster gives its fixed experience」）：金錢改成 `money` × 倍率、不擲骰，移除原版公式（「Money is the monster's base money times its level multiplier」的表）；經驗乘等級倍率與大區倍率（「An area multiplies the experience of its places」兩個例子、monster-experience 修改後的情境）；超過回合上限的部分經驗用放大後的 HP 與經驗。傭兵的折扣照舊。因為金錢不再取亂數，固定種子的測試會變：逐一更新期望值並在回報列出改了哪些測試。
- [x] 3.4 [after: 3.3] 地點的掉落（design「地點有自己的掉落表，在怪物的掉落之後擲」）：打贏時先擲怪物的、再擲地點的（「A place has its own drops」三個情境），冒險與傭兵都做；NPC 遭遇不擲。
- [x] 3.5 [after: 3.1] 怪物技能等級換算：照「Monster skill levels rise with the monster's level」的表（設定 2、共 5 級：Lv 1→2、10→2、11→3、25→4、60→5）。
- [x] 3.6 [after: 3.2] 平衡報告用區間中間的等級（「The balance report fights monsters at the middle of their range」）。

## 4. 後台與工具

- [x] 4.1 [after: 3.2] 後台 API：內容多一種 `encounters`（讀、改、新增、刪除；`id` 是 `<placeId>:<subPlace>:<monsterId>`），怪物紀錄多 `money`、地點紀錄多 `drops`、大區紀錄多 `experienceMultiplier`（content-draft「Editable content kinds」的三個新情境）；其他種類仍不能刪。重新產生 admin 的 OpenAPI 與 `schema.ts`。
- [x] 4.2 [after: 4.1] 後台畫面：新增遭遇清單頁（依地點篩選、新增、編輯、刪除），怪物表單拿掉地點與分區、加金錢，地點表單加掉落清單，大區表單加經驗倍率（admin-console「The console edits encounters and the new level fields」的四個情境與「Related records are chosen, not typed」改過的情境）。
- [x] 4.3 [after: 3.2] 試算表工具：`tools/content-sheet` 匯出、匯入多處理 `encounters.json`，地點的 `drops` 拆成子表；測試證明正式內容匯出再匯入後 13 個內容檔逐字不變。更新 CLAUDE.md 裡「12 個內容檔」的說明與 `backend/content` 相關敘述。

## 5. 驗收

- [x] 5.1 [after: 3.4, 3.5, 3.6] 搬遷前後比對：用這個變更開始前的 commit 的內容與程式、以及現在的，各跑同一組固定種子的冒險（至少三個地點、每個地點 200 場；比對工具補位拿掉舊金錢公式取的亂數，工具不進 repo），確認每一場的怪物、勝負、回合數、經驗、掉落完全相同；金錢逐隻比對，每隻怪物的 `money` 等於舊公式在原等級下的平均值四捨五入（不抽樣）；把比較的做法與結果寫進回報，不一致就停下回報、不要調數字湊。重存平衡基準：勝率、每秒傷害、存活回合逐列相同；每小時經驗在拿掉金錢擲骰的亂數、並排除金錢不足對住宿的影響後逐列相同，重存後的差異只來自這兩點；不同就回報差異。
- [x] 5.2 [after: 4.2, 4.3, 5.1] `./scripts/check.sh` exit 0；實機：遊戲打一段冒險（沒有讀取失敗或頁面錯誤、地圖的怪物清單照常顯示、名牌顯示 Lv 1）、後台新增一列等級 3～5 的遭遇後在草稿驗證通過。回報 commit 清單、改了期望值的測試、平衡與金錢的比對結果、實作中發現但不在範圍內的問題。
