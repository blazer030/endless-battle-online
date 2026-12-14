<!--
共通規則：一次一個測試（先寫列出的失敗測試，再寫剛好讓它通過的實作）；每一項結束時 `dotnet build` 無警告、相關測試全綠、正式內容載得起來；結構性變更單獨 commit。
不做的事：不改 `PetCapture.NewPet` 的能力算法、不改名 `PetCapture`／`CapturedPet`、不動現有寵物、不加「交寵物任務的物種必須可孵」的檢查。
-->

## 1. 怪物的稀有度與可否孵化

- [x] 1.1 Domain 的怪物定義帶有效的稀有度（Common／Uncommon／Rare／Legendary）與可否孵化，內容載入時照「稀有度與可否孵化是怪物內容的可選欄位」的預設推導（出現率 0 是 Common、其他 Uncommon；有 `missionId` 不可孵）。對應需求 Monsters carry a rarity and a hatchable flag 的 Defaults 與 Stated values 情境。驗證：`JsonGameContentTests` 新增「沒寫欄位時照出現率與任務推導」「寫了欄位以寫的為準」兩條測試先紅後綠。
- [x] 1.2 [after: 1.1] 有 `missionId` 的怪寫 `hatchable: true`、或 `rarity` 不是四個值之一時，載入丟 `GameContentException` 並指出怪物；正式內容沒有任何怪寫這兩個欄位、355 隻可孵（需求 Monsters carry a rarity and a hatchable flag 的其餘情境）。驗證：`JsonGameContentTests` 的兩條拒絕測試，加一條讀正式內容數 355 的測試。

## 2. 地區蛋道具與存檔

- [x] 2.1 新增 migration `backend/db/dml/V<當下最大號加一>__remove_capture_items.sql`（寫文件時是 `V000000036`），照「存檔裡被移除的道具用 migration 刪掉」先刪補給欄指向、再刪背包列，只用 `DELETE`。對應需求 Removed capture items leave the saves。驗證：Testcontainers 的 API 測試——套用到前一版後塞入情境的資料（補給欄 5 個 `item-258`、背包 3 個 `pet-egg` 與 10 個補給品、裝備一把劍），套用新 migration 後資料列符合情境；`./scripts/check-sql.sh` 通過。
- [x] 2.2 [after: 1.2] 道具可帶 `eggPlaceId`：Domain `ItemDefinition` 多一個可為 null 的蛋地點，`items.json` 的欄位讀寫照「每個地點一顆蛋，用 eggPlaceId 指地點」；驗證規則（PetEgg 必填、其他道具不可有、地點要存在、該地點至少一隻可孵的怪、一個地點至多一顆蛋）違反時丟 `GameContentException` 並指出道具。同一項把正式內容換過去：`items.json` 加入 `region-egg-1`～`region-egg-21`（名稱「<地點名>的蛋」、`amount` 1、`price` 100、`shopLevel` 1、`shopSellable` false），刪掉 `pet-egg`，`honour-shop.json` 刪掉 `honour-pet-egg`；`TestContent/items.json` 的 `test-pet-egg` 補上 `eggPlaceId`。對應需求 Each place has one region egg。驗證：`JsonGameContentTests` 以 Example: faults 的五種錯誤各一條測試，加「正式內容有 21 顆蛋、沒有寵物蛋」；`WogImportTests` 相關期望更新後全綠。
- [x] 2.3 [after: 2.2] `GET /api/inventory` 的每個道具帶 `eggPlaceName`（蛋是地點名、其他是 null），做法比照鑰匙的地點名（需求 Each place has one region egg 的 The bag tells which place 情境）。驗證：背包端點的 API 測試新增一條；`dotnet build` 後 `backend/openapi/EndlessBattle.Api.json` 有這個欄位。

## 3. 孵化

- [x] 3.1 [after: 2.2] Domain 新增孵化選怪規則（「孵化先擲稀有度、再在該稀有度裡平均選」）：輸入一個地點的遭遇怪，過濾可孵、去重並保留第一次出現的順序，先擲 rand(1, 權重和) 決定稀有度（70／22／7／1，只算實際有的），再 `NextInt` 選一隻。對應需求 An egg hatches a monster of its place by rarity 的兩個稀有度情境與 not hatchable 情境。驗證：新的 Domain 測試類別（例如 `EggHatchingTests`）用固定亂數寫 Example: rolls from 1 to 92 的四列、四種稀有度都有時擲 93 與 100、不可孵的怪永遠不出現。
- [x] 3.2 [after: 3.1] 用蛋時只從蛋的地點選怪：`UseContext.EggMonsters` 改成「這顆蛋的地點的遭遇怪」，由用例從內容取出（全域清單 `placeId` 0 不算），`ConsumableUse` 改呼叫 3.1 的規則後照舊用 `PetCapture.NewPet(怪物, amount, …)` 建立寵物並扣一顆蛋。對應需求 An egg hatches a monster of its place by rarity 的 Only monsters of the egg's place 與 The egg is consumed 情境。驗證：`ConsumableUseTests` 改寫既有孵化測試並新增「只孵得出該地點的怪」；`InventoryServiceTests` 一條用蛋後寵物 +1、蛋 −1、寵物在獸欄。
- [x] 3.3 [after: 3.2] 寵物已滿時用蛋回 400 `PETS_FULL`、不扣蛋、不擲骰（需求 A full stable refuses hatching；行為現在就有，這一項補上 API 層級的測試並確認改寫後沒有壞）。驗證：背包端點的 API 測試「三隻寵物用蛋」。

## 4. 地點掉蛋

- [x] 4.1 [after: 2.2] 內容驗證：地點的 `drops` 只能放自己的蛋、怪物的 `drops` 不能放任何地區蛋，違反時丟 `GameContentException`（需求 A place drops only its own egg 的 Another place's egg is rejected 情境）。驗證：`JsonGameContentTests` 兩條拒絕測試。
- [x] 4.2 [after: 4.1] `world.json` 的 21 個地點各加一筆自己的蛋、`dropRarity` 112（「蛋走既有的地點掉落，dropRarity 112」）；冒險勝場地點掉落擲到 1 時掉蛋、擲到 2 不掉。對應需求 A place drops only its own egg 的其餘情境。驗證：`AdventureSimulatorTests` 用固定亂數寫掉與不掉兩條；一條讀正式內容確認 21 個地點都只掉自己的蛋。因為每場勝利多一次擲骰，用固定種子比對整場結果的既有測試要重錄期望值，逐一確認差異只來自這次擲骰。

## 5. 移除捕捉

- [x] 5.1 [after: 4.2] 冒險勝場不再擲捕捉：刪掉 `PetCapture.Roll`、`CaptureState`、`CaptureRoll`、`AdventureCompanions.Capture`、`AdventureRun.Captured`、`AdvanceSummary` 的捕捉數與 `CaptureEvent`，`AdventureService` 不再從補給欄組捕捉狀態（「捕捉整套移除，不留停用開關」）。對應需求 Pets are not captured in battle 的 A win rolls no capture 情境與 An NPC encounter is not a fight。驗證：`AdventureSimulatorTests` 新增「補給欄有無補給品，勝場之後用掉的亂數一樣多、都沒有新寵物」；`PetCaptureTests` 只留 `NewPet` 的測試；重錄固定種子的期望值。
- [x] 5.2 [after: 5.1] API 不再有捕捉：摘要沒有 `petsCaptured`、離線報告沒有 `captured`（`OfflineCapture` 刪除）、事件回應沒有 capture 事件。對應需求 Entering the adventure settles and reports the time away 與 Battle events carry monster names。驗證：冒險端點的 API 測試新增「離線結算 200 場勝利，回應沒有這兩個欄位、寵物數不變」「勝場的事件沒有 capture 類型」；`dotnet build` 後 OpenAPI `v1` 沒有這些欄位。
- [x] 5.3 [after: 5.2] 補給欄只收補給品：`ConsumableKind.Capture` 刪除、內容有這個種類時載入丟 `GameContentException`；裝備非補給品的消耗品回 `NOT_EQUIPMENT`。同一項移除內容（「移除的內容與任務文字」）：`items.json` 刪 `item-258`、`item-1837`、`item-2236`，`honour-shop.json` 刪 `honour-135`，`missions.json` 刪 `mission-341` 與 `mission-268`（連同它的任務怪 `monster-435` 龍人逃犯與 `encounters.json` 裡牠的 4 列；`mission-269` 的 `requirements.prerequisiteId` 改成 `mission-267`）、把 `mission-223` 的標題改成 `[每日]寵物徵集任務`；`TestContent` 的 `test-capture-net` 換成 `test-large-supply`（Supply）並改掉用到它的測試。對應需求 Pets are not captured in battle 的 Capture items are rejected、Equipping an item、Filling the supply slot、Shop goods、Capture content is left out and region eggs are kept custom content。驗證：`JsonGameContentTests` 的拒絕測試；`InventoryServiceTests`「蛋不能放進補給欄」「原本的補給品回到背包」；`EconomyEndpointsTests` 商店範例改用新道具並新增「七級商店都沒有 PetEgg 與 Capture」；`WogImportTests` 新增「正式內容沒有這些紀錄、沒有任務以 `mission-341` 為前置、`mission-340` 還在」。
- [x] 5.4 [after: 5.3] `docs/research/wog45/gaps.md` 更新：捕捉器、`honour-135`、`mission-341`、`mission-268`、`monster-435` 列為沒有匯入的原版紀錄並寫原因；保留的自訂內容拿掉 `pet-egg`、`honour-pet-egg`，加上 21 顆地區蛋（需求 Capture content is left out and region eggs are kept custom content 的 gaps.md 情境）。驗證：`WogImportTests` 裡檢查 gaps.md 的既有測試更新後全綠；人工讀過該兩節。

## 6. 遊戲前端

- [x] 6.1 [after: 5.3] `cd frontend && pnpm generate:api` 重新產生 `schema.ts`，前端型別與轉換層拿掉捕捉（`battleEvents`、`adventureData`、`inventory` 的補給欄判斷），道具 VO 多 `eggPlaceName`。這一項只讓型別對上、畫面行為在 6.2～6.3 改。驗證：`pnpm check` 通過。
- [x] 6.2 [after: 6.1] 冒險畫面拿掉捕捉（「畫面只改文字與拿掉東西」）：沒有「捕捉成功」緞帶與 `describeCapture`；離線摘要彈窗沒有捕捉區段；摘要行沒有「捕捉寵物 P 隻」。對應需求 Battle presentation、Offline summary popup、Battle log line for battles that were not played。驗證：`battleLog.test.ts`、`battlePlayback.test.ts`、`stageModel.test.ts`、`offlineSummary.test.ts`、`AdventureStage.test.tsx` 先改期望（摘要行範例「…任務進度 +12，升了 2 級。」）再改實作；掉蛋沿用既有的掉落測試，補一條「掉落是地區蛋時照一般掉落顯示」。
- [x] 6.3 [after: 6.1] 背包與勳章所的文字：寵物蛋的效果列是「效果 孵出一隻「<地點名>」的寵物」，沒有捕捉道具的效果列；動作表只有補給品能「放進補給欄」；`PETS_FULL` 時失敗彈窗出現、說明卡留著、蛋數不變；勳章所兌換單的效果文字沒有捕捉道具與寵物蛋。對應需求 Item details、Item actions、Exchange sheet。驗證：`bagText.test.ts`、`bag.test.ts`、`BagScreen.test.tsx`、`honour.test.ts` 先改期望再改實作；實機在 390×700 用一顆蛋孵出寵物、再在三隻寵物時用蛋，各截一張圖。

## 7. 後台與內容試算表

- [x] 7.1 [after: 5.3] admin 的怪物紀錄帶 `rarity`、`hatchable`（內容寫的原值，可為 null）與有效值，道具紀錄帶 `eggPlaceId`；存草稿時沒寫的不寫出、沒改過的紀錄逐字相同；違反驗證時照既有的方式拒絕。對應需求 Monster records carry rarity and the hatchable flag 與 Item records carry the egg place。驗證：草稿的後端測試新增「不改就存，`monsters.json`、`items.json` 逐字相同」「設稀有度後寫出並讀回」「任務怪設可孵被拒絕」「蛋清掉地點被拒絕」；`dotnet build` 後 `EndlessBattle.Api_admin.json` 有新欄位。
- [x] 7.2 [after: 7.1] `cd admin && pnpm generate:api` 後，怪物表單有稀有度與可孵化兩個選單（旁邊顯示預設會用的值，任務怪的可孵化鎖在不可以），怪物清單顯示有效值；道具表單在寵物蛋時顯示必填的「蛋的地點」，種類選單沒有捕捉道具。對應需求 The monster form edits rarity and whether it can hatch 與 The item form edits the egg place。驗證：`admin/src/content/monsters/` 與 `items/` 的元件測試各依情境新增；`cd admin && pnpm check` 通過。
- [x] 7.3 [after: 5.3] `tools/content-sheet` 匯出 `rarity`、`hatchable`（怪物表）與 `eggPlaceId`（道具表），匯入時空格不寫出欄位。對應需求 The content sheet carries the new fields。驗證：`tables.test.ts` 新增「匯出再匯入逐字相同」「在試算表填 Rare 只改那一筆」；`cd tools/content-sheet && pnpm check` 通過。

## 8. 收尾

- [x] 8.1 [after: 6.3, 7.3] 確認「交指定種類的任務維持不變」：`missions.json` 剩下的 27 個 `deliverPet`（原本 29 個，`mission-341` 與 `mission-268` 都是交寵物任務） 與 2 份 `dailyPets` 沒有被改動，指到的物種在新規則下全部孵得出來；`mission-objectives`、`missions` 的既有測試全綠。驗證：`git diff backend/content/missions.json` 只有 `mission-341` 與 `mission-268` 刪除、`mission-269` 的前置、`mission-223` 的標題。
- [x] 8.2 [after: 8.1] `./scripts/check.sh` exit code 0（含 OpenAPI 與兩份 `schema.ts` 是最新的）。
