## 1. 後端：任務板多帶取得方式

- [ ] 1.1 交付道具的取得方式（missions「Board tells where delivery objectives come from」；design「後端只加資料，放在任務板的組裝」）：先在 `EndlessBattle.Tests` 寫任務板的失敗測試（測試內容用 `TestContent/`：一個要交付道具的任務，道具在某地點掉落、商店有賣）——`GET /api/missions` 的那個交付道具帶 `sources`，掉落地點與商店等級、價格正確，沒有取得方式的道具是空清單與 null；再讓任務板的組裝用鐵舖材料同一個取得方式的計算填上。完成時：對應「Sources of a delivery item」的測試通過，現有任務板測試不用改斷言就通過。
- [ ] 1.2 [after: 1.1] 交付寵物的寵物蛋地點（同一條 Requirement）：先寫失敗測試——要交付的物種在測試內容的兩個地點遇得到且孵得出來時，`deliverPet.eggPlaces` 照世界的地點順序列出兩個地點與名稱；孵不出來的物種是空清單；哪些地點孵得出來用 Domain 的孵化候選規則，不在 Api 判斷。完成時：對應「Egg places of a delivery pet」「A species no egg can hatch」的測試通過。
- [ ] 1.3 [after: 1.2] 三支動作 API 回的任務板也帶這兩項（「The board after completing carries the same fields」）：先寫用 Testcontainers 的 API 測試——完成一個任務後回傳的任務板裡，另一個進行中任務的交付道具帶 `sources`；再確認接取、放棄、完成都走同一個組裝。接著 dotnet build 產生 OpenAPI 文件、在 frontend 跑 pnpm generate:api 更新 `schema.ts`（產生檔不手改），前端的任務轉換（DTO→VO）加上 `sources` 與 `eggPlaces`，並有一條轉換的測試。完成時：後端測試、前端轉換測試通過，`./scripts/check-api-types-test.sh` 不需要跑（只有那兩支腳本改動才跑），OpenAPI 與 `schema.ts` 是最新的。

## 2. 資料準備（frontend/src/game）

- [ ] 2.1 [after: 1.3] 招呼、頁面層次與面板的資料（missions-screen「Clerk greeting and layers」「Mission panel」；design「頁面層次與台詞是 src/game 的純資料」「使用者定的」「主 session 定的（列給使用者，可以改）」）：新檔 `frontend/src/game/missionTalk.ts` 的純函式——招呼的三種判斷（含資料到之前的單行）、各頁返回鈕的字、分頁上可接的數量（今天完成的每日不算、0 不寫）、開啟時的分頁、每日與一般的列（圖的種類、第一個目標的字、「＋N 項」、報酬標籤、今天完成的標記）、空分頁的三種字、重置時數。先照規格的 Example 表寫失敗測試再實作。完成時：`missionTalk.test.ts` 覆蓋「which greeting」「first objective and the rest」兩張表與「Empty board」「Daily tab below the first daily level」「A daily mission completed today stays」的資料並通過。
- [ ] 2.2 [after: 2.1] 手邊小卡與詳情頁的資料（「Missions in hand cards」「Mission page」「Where objectives come from」）：design「設計 session 定、使用者沒有逐項看過的（照做，列給使用者）」；純函式——小卡的那一行（第一個未達成的目標、可交付／達成、只差技能不算達成）、每日標籤、進度比例（沿用現有算法）；詳情的標題區（條件標籤：限職業、限性別、限出身、先完成）、目標列（沒接與接了的寫法、達成與未達成、技能紅字）、報酬列、底列的狀態（手邊 N / 上限、手邊已滿、交付或完成、可不可以按）；每個目標的取得方式（出沒、掉落／商店／兌換／合成、寵物蛋；超過 4 個地點先列 3 個＋「其他 N 處」；沒有就沒有那一行）。完成時：`missionTalk.test.ts` 覆蓋「the line of a card」表與「Only the skill is missing」「Page of an available mission」「Hand is full」「Daily mission shows its reset」「Egg places of a pet objective」「Sources of a delivery item」的資料並通過。
- [ ] 2.3 [after: 2.1] 回話的台詞與走向（「Accept, abandon and complete are answered by Lise」「Stable full on completion」「Loading the missions screen」的台詞表）：純資料——放棄的問句（有擊敗目標多一行）與確認卡、交出寵物的問句、十二種結果的第一行、台詞、成功或失敗、說完到哪裡（清單或詳情）；失敗取第一個原因；`BAG_FULL` 的分類名稱；完成卡的列（技能已學會是淡色「已經學會」）；`PETS_FULL` 與讀取失敗的選項。完成時：`missionTalk.test.ts` 對台詞表每一列各有斷言，並覆蓋「Completion card」「Bag full names the category」的資料。

## 3. 新畫面

- [ ] 3.1 [after: 2.1] 招呼與讀取（「Clerk greeting and layers」「Loading the missions screen」「Enter and leave the missions screen」；action-feedback「Shared load failure popup」「Loading and failures are announced」）：新的任務板畫面開啟時讀任務板一次，顯示佈告欄牆背景、返回「公會前」、莉瑟（跟勳章所同一套版位）與招呼，不顯示金錢；資料到了才能點掉招呼；讀不到由莉瑟說讀取失敗、給「再試一次」「回公會前」，不出現共用彈窗，失敗那一行是 alert。完成時：`MissionsScreen.test.tsx` 覆蓋這幾條的 Scenario（「Greeting before the panel」「Greeting of an empty board」「Pressing before the board arrives」「The board fails to load」「Retry succeeds」「Leaving」「Back during the greeting」「A missions load failure is announced by the dialogue box」）並通過。
- [ ] 3.2 [after: 3.1, 2.2] 清單面板與手邊小卡（「Mission panel」「Missions in hand cards」）：面板有「進行中 N / 上限」、沒完成過就不出現的「已完成 N」、一格一張的小卡與空格、兩個分頁（數量、每日頁的重置時數）、清單列、空分頁的字；只有清單捲動；滑動不換頁；`StatusTag` 補「每日」的樣式。完成時：`MissionsScreen.test.tsx` 覆蓋「Empty board」「Daily tab below the first daily level」「A daily mission completed today stays」「Swiping does not change the tab」「Cards and empty cards」「Only the skill is missing」並通過。
- [ ] 3.3 [after: 3.2] 詳情頁與已完成（「Mission page」「Completed list」）：點列或小卡開詳情（標題區、內容、目標、報酬、底列），返回「任務板」；「已完成 N」開清單，點一列開完成的詳情、返回「已完成」；完成的詳情沒有底列。完成時：`MissionsScreen.test.tsx` 覆蓋兩條的全部 Scenario 並通過。
- [ ] 3.4 [after: 3.3, 2.3] 接取、放棄、交付／完成的回話（「Accept, abandon and complete are answered by Lise」）：接取直接送；放棄先問、帶確認卡；要交寵物的先問；送出用共用的動作等待；成功說完回清單（停在那張委託所屬的分頁）、用回傳的任務板、完成時把角色交給外層並在回清單後出現升級彈窗；失敗說完回詳情、非無回應的失敗後重讀任務板；說話時返回鍵不能按、有選項時點背景沒反應。完成時：`MissionsScreen.test.tsx` 覆蓋這一條的七個 Scenario 並通過。
- [ ] 3.5 [after: 3.4] 獸欄已滿與同伴頁的返回鈕（「Stable full on completion」；companions-screen「Enter and leave the companions screen」）：`PETS_FULL` 時莉瑟給「去獸欄」「先不要」；「去獸欄」開同伴頁的寵物清單，返回鈕寫「任務板」，回來是清單、不招呼、任務板重讀。完成時：`MissionsScreen.test.tsx` 與 `GameScreen.test.tsx` 覆蓋「Going to the stable」「Not now」「The pet list opened from the missions screen」並通過。
- [ ] 3.6 [after: 3.3] 取得方式與開地圖（「Where objectives come from」；adventure-screen「Map opened from another screen」）：目標下面列出沒、掉落／商店／兌換／合成、寵物蛋；只有地點是按鈕；按了開那個地點的地圖、返回鈕寫「任務板」；關掉地圖回同一張詳情並重讀任務板、不招呼；「前往」後到冒險頁。完成時：`MissionsScreen.test.tsx` 與 `GameScreen.test.tsx` 覆蓋「Closing the map」「Moving to the place」「Opened from the missions screen」並通過。

## 4. 接線與清理

- [ ] 4.1 [after: 3.5, 3.6] 換上新畫面並刪掉舊的（design「舊素材只清任務板自己的」；action-feedback「Popup papers」「Shared load failure popup」）：`GameScreen.tsx` 用新畫面（圓形展開、收回、不送冒險請求的現有測試通過）；刪掉 `MissionBoard.tsx`、`MissionHand.tsx`、`MissionSheet.tsx`、`LiseSay.tsx`（與測試）、`MissionsScreen.css`，以及 `missions.ts` 裡只給舊畫面用的函式和它們的測試（城鎮紅點 `needsAttention` 與 `missionPlaque.ts` 用到的留著）；背景用 `tools/assets` 的 `design` 指令從 `.design-work/work/shopbg/final/mission.webp` 轉進 `frontend/src/assets/missions/board-wall.webp`（不上傳 R2、不動內容圖清單）；舊圖逐張確認沒有別處引用後刪掉；`screenImages.ts` 的任務板預載與 `docs/art/README.md` 的素材表跟著改。完成時：`cd frontend && pnpm check` 通過，在 `frontend/src` 搜尋舊元件名稱與舊圖檔名沒有結果。

## 5. 驗證

- [ ] 5.1 [after: 4.1] 實機確認並截圖（樣式不寫測試，在這裡看）：用測試帳號在舞台高 624、683、780 各走一遍。真的資料：空的任務板（招呼那一句、三個空格、兩個分頁的字、沒有「已完成」）與讀取失敗。其餘用攔下任務板回應的假資料：招呼三種、每日與一般清單、今天完成的每日、Lv 不到的每日頁、手邊三種小卡（進行中、可交付、只差技能）與每日標籤、詳情（有條件、長文字、手邊已滿、每日的重置時數、完成的）、取得方式（出沒、掉落＋商店、寵物蛋、超過 4 個地點）、開地圖再關掉、接取、放棄確認、交出寵物確認、完成卡（含已經學會）、完成後升級、背包滿、獸欄已滿與去獸欄再回來、已完成清單；對話開著時背景與面板失焦；無整頁捲動。截圖放共用筆記目錄並回報哪些沒看到。
- [ ] 5.2 [after: 5.1] `./scripts/check.sh` exit code 0。
