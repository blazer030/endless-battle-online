## 1. 魔石種類

- [x] 1.1（規格 forge「Magic stone kinds」）魔石的內容可以帶 `kind`，載入後 `StoneSpec` 讀得到；不合規則的拒絕載入並指出道具 id。先寫失敗測試 `JsonGameContentTests`：`A_stone_of_a_kind_that_adds_another_stat_is_refused`、`A_random_stone_with_a_kind_is_refused`、`A_stone_kind_outside_the_nine_is_refused`、`A_stone_keeps_its_kind`（用 `TestContent/` 的假魔石），再寫 `ItemCodec`／`JsonGameContent` 的讀取與檢查讓它們通過。
- [x] 1.2 [after: 1.1]（規格 forge「Socketing a magic stone」）鑲嵌的重複判斷照種類：同種類不同等級回 `DUPLICATE_STONE`、不同種類可以、沒有種類的照道具 id。先寫 `SocketTests`：`Another_level_of_the_same_kind_is_rejected`、`Stones_of_different_kinds_share_an_item`、`Stones_without_a_kind_are_compared_by_item`，再改 `Socket.InsertReasons`；既有的「同一顆兩次」測試保持綠。再補一條 API 層級測試 `ForgeEndpointsTests`：同種類第二顆回 400 `DUPLICATE_STONE`、魔石留在背包。

## 2. 固定魔石照內容算

- [x] 2.1 [after: 1.1] 結構性：把「一個孔位加多少」集中成 Domain 的一個函式（現在各處直接讀 `SocketedStone.Rolled`：`EquipmentBonus`、`InventoryView` 等），行為不變、前後測試都綠，單獨以結構性變更 commit。
- [x] 2.2 [after: 2.1]（規格 forge「A fixed stone's bonus follows the content」）固定魔石的孔位加成讀內容現在的 `fixed`，隨機魔石讀存下來的結果，內容裡找不到的魔石加零。先寫 `EquipmentBonusTests`：`A_fixed_stone_follows_the_content`（鑲的時候 +10、內容改成 +25 後算出 25）、`A_random_stone_keeps_its_roll`、`A_stone_missing_from_the_content_adds_nothing`，再改 2.1 的函式；補一條 `InventoryEndpointsTests`：背包回應的孔位加成是內容現在的值、裝備上有內容裡不存在的魔石時背包仍回 200。

## 3. API 與前端

- [x] 3.1 [after: 1.1] 背包與鍛造的回應，每顆魔石（背包裡的、孔位裡的）帶 `kind`，沒有時 null。先寫 `InventoryEndpointsTests.The_kind_is_in_the_responses`，再加欄位；`dotnet build` 產生 OpenAPI、`cd frontend && pnpm generate:api` 產生 `schema.ts`（不手改）。
- [x] 3.2 [after: 3.1]（規格 forge-screen「Socket card」）鑲嵌卡片照種類停用：這件裝備已有同種類魔石時，背包裡同種類的每一級都停用並顯示「這件已經鑲了一顆」；沒有種類的照舊比道具。先寫 `forgeCards.test.ts` 的 `disables every level of a kind the item already holds` 與 `compares stones without a kind by item`，再改 `frontend/src/game/forgeCards.ts` 與資料轉換（`src/api/inventoryData.ts`）；`ForgeSocket.test.tsx` 補一條照規格情境「Duplicate stone is disabled」。

## 4. 後台與內容試算表

- [x] 4.1 [after: 1.1]（規格 content-draft「Item records carry the stone kind」）後台道具紀錄讀寫 `kind`：讀出再原樣寫回不變、沒有 `kind` 的不寫出這個鍵、不合規則的草稿被拒絕。先寫 Application 的道具紀錄轉換測試（round trip 兩顆：有種類、沒種類）與 admin API 測試（存檔被拒絕、草稿不變），再改 `ItemRecord` 與轉換；`pnpm generate:api`（admin）。
- [x] 4.2 [after: 4.1] 後台道具表單可以替魔石選種類或留空。先寫 `admin/src/content/items/` 的表單測試（選了種類存出去帶 `kind`、清空後不帶），再改 `ItemFormModal`、`ItemConverter`、`ItemVo`。
- [x] 4.3 [after: 1.1] 內容試算表匯出再匯入後每顆魔石的 `kind` 不變。先寫 `tools/content-sheet` 的 `tables.test.ts`（有種類與沒種類的魔石各一，round trip 相同），不通過才改 `tables.ts` 的欄位宣告。

## 5. 正式內容

- [x] 5.1 [after: 1.1] 用放在 scratchpad 的一次性腳本改四個內容檔（不手改、腳本不進 repo），照 design.md「九種魔石與五級的加成」「取得方式」：`items.json` 移除 132 個舊分級魔石與 13 顆特殊魔石、加入 45 個新魔石（新 id、`kind`、`boxClass` LV1～3 為 1～3、LV4～5 為 0）；`recipes.json` 的 99 條舊合成換成 36 條（成功率 90／70／50／30%）、頂級六顆的材料照表替換；`world.json`、`monsters.json` 的掉落照檔次換成 LV1／LV2／LV3，同一處重複的併成一筆。驗收：既有「正式內容通過載入器」的測試綠；腳本印出魔石 51 個、配方與掉落裡沒有不存在的道具 id、舊 id 在四個檔案裡出現 0 次，數字附在回報；把舊 id → 新 id 的對照表存成 5.2 要用的資料。不新增讀正式內容的測試。

## 6. 玩家資料轉換

- [x] 6.1 列出所有存道具 id 的資料表與欄位（背包、裝備孔位 `sockets`，以及傭兵帶回、任務、其他），標出哪些可能存到魔石；清單寫進回報。這一項只查、不改，沒有 commit。
- [x] 6.2 [after: 5.1, 6.1] dml migration（下一個版本號，預期 `backend/db/dml/V000000045__convert_magic_stones.sql`）照 design.md「舊魔石怎麼換」把玩家資料裡的舊魔石換成新魔石：背包數量不變、孔位位置不變、同一件裝備原有的兩顆同能力都留著、13 顆拿掉的特殊魔石刪列並清孔、6.1 列出的其他欄位一併換；只用 `UPDATE`／`INSERT`／`DELETE`，不用 `DROP`／`TRUNCATE`。先寫 Testcontainers 的測試（`EndlessBattle.Tests/Infrastructure`）：`Old_stones_in_the_bag_become_the_new_ones`（含換完後同道具兩列的情況、總數不變）、`Old_stones_in_sockets_become_the_new_ones`、`Removed_special_stones_leave_the_bag_and_the_sockets`、`A_stone_above_the_top_level_becomes_level_five`，再寫 migration。`./scripts/check-sql.sh`（check.sh 內含）通過。

## 7. 收尾

- [x] 7.1 [after: 1.2, 2.2, 3.2, 4.2, 4.3, 5.1, 6.2] 實機確認並截圖：本機 `docker compose up -d` 套 migration 後，用測試帳號在鐵舖鑲嵌頁——魔石名稱與加成是新的；已鑲一顆物理攻擊魔石的裝備，背包裡其他等級的物理攻擊魔石顯示「這件已經鑲了一顆」；開一個魔石寶箱拿到的是新魔石；合成一次 LV1→LV2。390×780 與 390×624 各看一次，回報沒驗到的項目。
- [x] 7.2 [after: 7.1] `./scripts/check.sh` exit code 0。
