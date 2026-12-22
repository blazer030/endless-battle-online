<!--
這份任務超過 15 項（21 項），分成六個階段；每個階段結束都要能 build、測試全綠，可以各自 commit 與驗證。
階段一到四不依賴視覺稿；階段五要等 EBO-design 的稿（見 design.md 的 Design Source），稿到了先 /spectra-ingest 再做。
建議：若階段四做完時稿還沒到，把階段五拆成另一個變更，這個變更先收尾封存。
開始實作前先確認 central-continent-monsters 已封存。
每項都照 TDD：先寫列出的失敗測試，再寫剛好讓它通過的實作；結構性與行為性變更分開 commit。
-->

## 1. 階段一：內容定義與戰鬥規則（Domain、內容載入）

- [ ] 1.1 結構性變更（單獨 commit，行為不變）：照 design「結算的地點條件先收成一個物件」，把 `AdventureSimulator.Settle` 與 `MercenarySimulator.Run` 收到的大區經驗倍率與地點掉落收成一個值物件，所有呼叫端跟著改。驗證：不新增測試，改之前與改之後 `dotnet test` 全綠、沒有任何斷言被修改。
- [ ] 1.2 大區可以定義星數（Requirement: An area defines its stars；design「星數的數值寫在大區的 stars 清單」）：`AreaDefinition` 帶每顆星的 `levelBonus` 與 `experienceMultiplier`，沒寫 `stars` 的大區是一顆 0、1 的星，載入時擋下規格表列的九種壞清單並點名大區。先寫失敗測試 `AreaStarsContentTests`（五星大區讀得到第三星 26、1.4；沒寫是一星；九種壞清單各丟 `GameContentException`），再實作。 [after: 1.1]
- [ ] 1.3 遭遇列可以設幾星以上才出現並通過新的載入檢查（Requirement: Encounters are listed in their own content file）：`EncounterRow` 帶 `minimumStars`（沒寫是 1），載入擋下 0、6、超過大區星數、地點沒有 1 星能遇到的非任務怪，溢位檢查改用 `maximumLevel`＋該大區最大加級與最大星數經驗倍率。先寫失敗測試 `EncounterStarsContentTests`（規格「Rows with broken stars are rejected」的五列與「A row without stars is a one-star row」），再實作。 [after: 1.2]
- [ ] 1.4 選怪與等級照星數（Requirement: An encounter picks a monster and then its level；design「星數套用在那個大區的每一場戰鬥」）：`MonsterPool` 的候選、後備與傭兵合併只看 `minimumStars` 不高於目前星數的列，遇到的等級＝擲出的等級＋該星的 `levelBonus`，不多擲亂數。先寫失敗測試 `MonsterPoolStarsTests`（兩星時 3～5 級的列遇到 15～17 級且亂數消耗與一星相同；`minimumStars` 3 的怪兩星遇不到、三星遇得到），再實作；既有的 `MonsterPool` 測試不改斷言仍然通過。 [after: 1.3]
- [ ] 1.5 經驗多乘星數倍率（Requirement: An area multiplies the experience of its places）：勝利的基礎經驗＝怪物經驗 × 等級倍率 × 大區倍率 × 該星倍率、一次四捨五入，冒險與傭兵都適用。先寫失敗測試 `StarExperienceTests`（經驗 100、列等級 1、三星 +26 與 ×1.4 → 27 級、經驗 498），再實作。 [after: 1.4]
- [ ] 1.6 掉落用怪物等級設上下限（Requirement: A drop can be limited to a range of monster levels；design「掉落用怪物等級設上下限」）：`DropEntry` 帶選填的 `minimumMonsterLevel`、`maximumMonsterLevel`，`DropRoller` 依遇到的等級跳過不符合的項目且不擲亂數，冒險與傭兵都傳入遇到的等級，載入擋下小於 1 與下限大於上限。先寫失敗測試 `DropLevelBoundsTests`（規格三筆掉落在 5、17、40 級的結果；跳過的項目不消耗亂數；三種壞值丟 `GameContentException`），再實作；既有的掉落測試不改斷言仍然通過。 [after: 1.4]
- [ ] 1.7 建議等級照星數的加級平移（Requirement: The recommended levels of a place follow the selected stars；design「建議等級照星數的加級平移」）：Domain 提供「地點的建議等級＋目前星數的加級」與用平移後範圍比出的推薦標籤。先寫失敗測試 `PlaceRecommendationStarsTests`（規格表的六列），再實作。 [after: 1.2]

## 2. 階段二：角色的星數、結算與 API

- [ ] 2.1 新表與 Repository（design「角色的星數存在新表 character_area_stars」）：新增 `backend/db/ddl/V000000042__add_character_area_stars.sql`（只有 `CREATE TABLE`），`docker compose up -d` 套用後跑 `./scripts/scaffold-db.sh`，Application 加星數的 Repository 介面、Infrastructure 實作。先寫 Testcontainers 的失敗測試 `AreaStarsRepositoryTests`（沒有列時讀到空的、寫入後讀回同一筆、同一角色同一大區再寫是更新），再實作；`./scripts/check-sql.sh` 通過。
- [ ] 2.2 角色各大區的上限與目前星數照內容收斂（Requirement: A character has liberated and selected stars for each area）：Domain 的星數值物件沒有紀錄時是 1、1，讀取時上限不超過大區星數、目前不超過上限，內容沒有的大區略過。先寫失敗測試 `AreaStarsTests`（規格表的三列與新角色都是 1 星），再實作。 [after: 1.2, 2.1]
- [ ] 2.3 每一場戰鬥用所在大區目前選的星數（Requirement: The selected stars apply to every fight in the area）：`AdventureService` 結算時讀角色的星數，角色的冒險、離線補算與傭兵各自用所在地點大區的星數傳進模擬。先寫 Testcontainers 的 API 失敗測試 `AdventureStarsTests`（選兩星後 `POST /api/adventure/offline` 結算的戰鬥等級都高 12；另一個大區選三星不影響目前大區；傭兵在三星大區遇到的怪高 26 級），再實作。 [after: 1.5, 1.6, 2.2]
- [ ] 2.4 世界清單回報星數並照星數列怪（Requirement: The world reports the stars of each area；Requirement: The world lists the monsters of each place and sub place；design「世界清單回報大區的星數」）：`GET /api/world` 每個大區多 `stars`（`selected`、`unlocked`、`levels`），地點的 `recommended`、`recommendation` 與各 `monsters` 清單照目前星數回報；`dotnet build` 重新產生 `backend/openapi/EndlessBattle.Api.json`。先寫失敗測試 `WorldStarsTests`（五星大區解放兩星的回應；一星大區的回應；一星只列 A 3–4、兩星列 A 15–16 與 B 21–21），再實作。 [after: 1.7, 2.2]
- [ ] 2.5 切換星數先結算再寫入（Requirement: Changing the selected stars settles first；design「切換星數跟換地點同一套結算」）：新增 `PUT /api/world/areas/{areaId}/stars`，依序檢查 `AREA_UNKNOWN`、`STARS_OUT_OF_RANGE`、`STARS_NOT_LIBERATED`（代碼加進 `ErrorCodes`），成功時先用原本的星數結算到現在、再存新的星數，回應同換地點。先寫 Testcontainers 的 API 失敗測試 `ChangeAreaStarsTests`（規格的拒絕表六列；切換前 30 分鐘照舊星數、之後高 12 級；三星調回一星後照列的等級；版本衝突回 409 `CONCURRENT_UPDATE`），再實作。 [after: 2.3, 2.4]
- [ ] 2.6 平衡報告固定算 1 星（Requirement: The balance report fights at one star；design「平衡報告固定算 1 星」）：報告的對戰不帶星數、略過 `minimumStars` 大於 1 的列、參考角色等級用內容檔的 `recommended`。先寫失敗測試 `BalanceReportStarsTests`（同一份內容加上 `stars` 與一列 `minimumStars` 2 後，其他列的對戰不變、那一列沒有對戰），再實作；既有的報告基準測試不改斷言仍然通過。 [after: 1.4, 1.5]

## 3. 階段三：解放任務與官方內容

- [ ] 3.1 解放任務的內容、接取與完成（Requirement: A mission can liberate a star of an area；design「解放任務是任務上的 liberation 欄位」）：`MissionDefinition` 帶選填的 `liberation`，載入擋下規格表的五種壞任務；接取多一條 `LIBERATION_OUT_OF_ORDER`；完成時在同一個交易把該大區上限開到那一星、目前星數不變；任務板與 `POST /api/missions/complete` 的回應多 `liberation`（`areaId`、`areaName`、`stars` 或 null）。先寫失敗測試 `LiberationMissionContentTests`（五種壞任務）與 Testcontainers 的 API 測試 `LiberationMissionTests`（完成後 `GET /api/world` 的 `unlocked` 2、`selected` 1；同大區依序、不同大區不相干的表；目標未滿時 `OBJECTIVE_INCOMPLETE` 且上限不變；沒有 `liberation` 的任務回 null），再實作。 [after: 2.4]
- [ ] 3.2 官方內容填草稿值與示範任務（Requirement: The official content carries draft stars and demonstration liberation missions；design「官方內容先填草稿值與示範任務」）：`backend/content/world.json` 五個大區各填五顆星（加級 0／12／26／43／63、經驗 1／1.2／1.4／1.7／2），`backend/content/missions.json` 照 design 的規則加 20 個示範解放任務。先寫失敗測試 `OfficialLiberationContentTests`（每個大區五顆星的加級；每個大區第 2～5 星各一個任務；每個任務的擊殺目標在該大區第一個地點有 1 星的遭遇列且不是任務怪），再改內容；官方內容載入測試全綠。 [after: 1.3, 3.1]

## 4. 階段四：內容草稿、後台與試算表

- [ ] 4.1 內容草稿的紀錄帶新欄位（Requirement: Records carry the liberation fields；design「後台與試算表只帶新欄位」）：大區紀錄的 `stars`、遭遇紀錄的 `minimumStars`、怪物與地點掉落的 `minimumMonsterLevel`／`maximumMonsterLevel`，預設值寫檔時省略；`dotnet build` 重新產生 `backend/openapi/EndlessBattle.Api_admin.json`。先寫失敗測試 `LiberationRecordTests`（讀沒有新欄位的內容得到預設值；原樣存回逐字不變；存入新值後草稿檔的內容；第二星加級 -1 回 400 且草稿不變），再實作。 [after: 1.3, 1.6]
- [ ] 4.2 後台表單可以編輯新欄位（Requirement: The console edits the liberation fields）：`cd admin && pnpm generate:api` 後，大區表單逐星編輯（第一星唯讀、最多五星、只能刪最後一星），遭遇清單與表單多幾星以上，怪物與地點的掉落逐筆多等級下限與上限，API 回報的錯誤顯示在頁面。先寫失敗的 vitest（加一顆 12、1.2 的星後送出的紀錄有兩筆；五星時不能再加、只有第五星能刪；`minimumStars` 3 存檔並出現在清單；掉落下限 15、上限留空送出 15 與 null；API 回報大區錯誤時頁面顯示），再實作；`cd admin && pnpm check` 通過。 [after: 4.1]
- [ ] 4.3 內容試算表帶新欄位（Requirement: The content sheet carries the liberation fields）：`tools/content-sheet` 匯出大區的 `stars` 子表、遭遇的 `minimumStars`、怪物與地點掉落的兩個等級欄、任務的 `liberation`，匯入時空格不寫欄位。先寫失敗的 vitest（官方內容匯出再匯入逐字不變；把一列 `minimumStars` 填 3 後只有那一列多出欄位），再實作；`cd tools/content-sheet && pnpm check` 通過。 [after: 3.2]

## 5. 階段五：遊戲前端（依賴 EBO-design 的稿）

- [ ] 5.1 前端讀得到星數與解放資料：`cd frontend && pnpm generate:api` 後，`src/api` 的轉換與 `src/game/world.ts`、`src/game/missions.ts` 的 VO 帶大區的 `stars`（目前、上限、各星加級與倍率）與任務的 `liberation`，並提供切換星數的 API 呼叫。先寫失敗的 vitest（世界清單回應轉成 VO 後大區有 `selected`、`unlocked` 與五筆星；任務回應的 `liberation` 轉成 VO、null 維持 null），再實作。 [after: 2.5, 3.1]
- [ ] 5.2 確認視覺稿已補進 design：EBO-design 的稿到了之後用 `/spectra-ingest region-liberation` 把來源、快取路徑與視覺數值補進 design.md 的 Design Source，並把地圖與任務單的版位寫進這份任務的 5.3、5.4。驗證：design.md 的 Design Source 有數值表、`spectra validate region-liberation` 通過；稿還沒到就停在這一項，不做 5.3、5.4。
- [ ] 5.3 地圖上顯示與切換大區的星數（Requirement: The map shows and changes the stars of a continent）：地圖顯示所選大區目前幾星與上限，選 1～上限的星數會送 `PUT /api/world/areas/{areaId}/stars`，成功後地圖不關、重新要世界清單，人在該大區時照換地點丟掉還沒播的戰鬥並清空舞台；未解放的星不能選、只有一星的大區不顯示、失敗時跳失敗彈窗且畫面不變。先寫失敗的 vitest／Testing Library 測試（規格的五個 Scenario 各一條，樣式不寫測試），再實作；做完在瀏覽器實機確認切星數後建議等級與怪物等級跟著變、下一場遭遇的等級是加級後的值、調回一星恢復。 [after: 5.1, 5.2]
- [ ] 5.4 任務單標出解放的大區與星數（Requirement: The mission sheet names the liberation）：`liberation` 不是 null 的任務在報酬處多一項「解放 {大區名} {N} 星」，三種狀態都顯示；沒有的任務不顯示。先寫失敗的 Testing Library 測試（中央大陸 2 星的任務單有「解放 中央大陸 2 星」；一般任務沒有以「解放」開頭的項目），再實作；瀏覽器實機確認示範任務完成後地圖上限加一。 [after: 5.1, 5.2]

## 6. 階段六：收尾

- [ ] 6.1 把 `.spectra/todos.json`「地圖調整」那一條裡已經做掉的部分（解放 1～5 星、解放後新增怪物）註明由這個變更完成，其餘（推薦改用戰力、鑰匙改用途、推薦地點清單）保留。驗證：該檔仍是合法 JSON（`jq . .spectra/todos.json` exit code 0）。
- [ ] 6.2 `./scripts/check.sh` exit code 0（背景執行時不要在後面接會蓋掉 exit code 的指令）。 [after: 1.7, 2.6, 3.2, 4.2, 4.3, 5.3, 5.4, 6.1]
