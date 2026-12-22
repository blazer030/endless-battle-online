## Context

現況（2026-12-23 查程式與主規格）：

- 大區在 `backend/content/world.json` 的 `areas`（5 個：central、magic、jungle、doom、restricted），每個大區有 `placeIds` 與選填的 `experienceMultiplier`；地點有 `recommended: [低, 高]`、`drops`。
- 怪物只定義 Lv 1，遇到時各數值乘 1.05^(L−1)（`monster-levels`）。哪裡遇到、幾級寫在 `encounters.json`（`placeId`、`subPlace`、`monsterId`、`minimumLevel`、`maximumLevel`，等級上限 200）。選怪與擲等級在 Domain 的 `MonsterPool`。
- 換地點是 `PUT /api/world/location`（`WorldService.MoveAsync`）：先用 `AdventureService.SettleAsync` 把到現在為止的時間在舊地點結算，再以結算後的角色版本寫入新位置；前端在成功後丟掉還沒播的戰鬥、舞台清空到下一場遭遇。離線補算（`POST /api/adventure/offline`）與看著時的推進（`POST /api/adventure/advance`）都從 `AdventureService` 進 `AdventureSimulator.Settle`，傭兵走 `MercenarySimulator.Run`。
- 建議等級只有內容檔的 `recommended`，`GET /api/world` 原樣回報，`PlaceRecommendation.For` 用角色等級比出 推薦／偏難／偏易；平衡報告的參考角色等級取 `recommended` 的下限。
- 掉落：`DropEntry(ItemId, Topr)`（內容檔欄位 `itemId`、`dropRarity`），打贏時 `DropRoller.Roll` 先擲怪物的、再擲地點的，每筆各擲一次。
- 任務：`missions.json`（目前編號到 `mission-340`），一般任務只能完成一次；完成時給經驗（任務等級 × 190）、金錢、道具、技能、寵物。任務不在後台的可編輯種類裡（後台只有道具、怪物、職業、技能、大區、地點、遭遇七種）。
- 進行中的變更 `central-continent-monsters`（只剩匯入怪物圖）動到的 Requirement 與這次不重疊：它改 `monster-levels` 的「Existing content keeps its strength」、`content-draft` 的「Editable content kinds」等、`missions-screen` 的「Notice board pages」、`mission-objectives` 兩條；這次對 `monster-levels` 改的是另外三條，其餘能力一律用新增 Requirement，不改它動過的那幾條。兩個變更誰先封存都可以；這次的實作要等 `central-continent-monsters` 封存後再開始，免得示範任務選到會被它移除的怪物。

使用者的決定（原話）：

- 2026-12-22：「或許也可以考慮做地區的解放，每個地區可能可以多個3~5級，就是可能會提高那整個地區的怪物強度，讓經驗跟掉落也會變更多」「或許第一輪就可以打完全地圖，不過開始要往上要解放地圖的話，強度就會上升比較多」
- 「可以是有些掉落是解放後才會掉(把怪物直接設定成多少等級的怪物才會有這個掉落物品應該就行)，也會有怪物會在升級地區後才出現」
- 「好像可以給等級去做限制就行了？因為同一隻要放在不同區，其實也會調等級」「解放的順序我覺得不強求，要有一個解放任務之類的，解完就可以解放」「如果發現太難打不贏，可以再調回去，例如會有1~5星，解放後是你可以調的上限，但發現打不贏還是可以調回去」
- 「掉落的等級可能要設下限和上限，太低等級的道具可能在高等級的時候就不會掉的感覺」
- 2026-12-23：「我覺得在冒險的時候可以換反而比較不用考慮離線的問題，而且可以直接在地圖那邊做調整就好，也比用額外想要在哪邊設定」「那只能進冒險的時候換，一進去就會結算，所以就用離開時選的星數就行了，就跟現在換地圖的意思一樣」「（建議等級）可以跟著改」「可以這樣先寫提案」
- 2026-12-23（看過提案後，主 session 問的五點與使用者的回答）：傭兵照大區的星數——「要」；同一大區依序解放——「要」；禁區也有 1～5 星——「要」；草稿數值（加級 0／12／26／43／63、經驗 ×1／1.2／1.4／1.7／2）先進內容檔——「可以暫時先這樣」；示範解放任務（每個大區每顆星擊殺第一隻常見怪 30 隻、沒有報酬）——「暫時先這樣可以」。完成解放任務只開上限、不自動調高目前的星數——「完成不會自動跳沒關係」。
- 2026-12-23：冒險主畫面的地點條顯示目前星數——「可以顯示」（只顯示、不能在那裡切換是主 session 的整理）。

除了上面這些，下面「Decisions」裡的做法都是 Claude 的決定，使用者可以改。

硬規則怎麼遵守：

- 遊戲規則只寫在 Domain：星數加級、經驗倍率、遭遇是否出現、掉落的等級條件、建議等級怎麼跟著星數、解放任務的條件，全部在 Domain；Api 只轉換資料。
- 遊戲內容只放 `backend/content/*.json`：每顆星的數值寫在 `world.json`；資料庫只存角色的上限與目前星數。
- 資料表只由 Flyway 決定：新增 `backend/db/ddl/V000000042__add_character_area_stars.sql`（目前最後一版是 ddl 的 V000000041、dml 的 V000000040），只有 `CREATE TABLE`，不用 `DROP`、`TRUNCATE`。步驟：寫 migration → `docker compose up -d` → `./scripts/scaffold-db.sh` → 寫用到它的測試與程式。
- scaffold 產生的 model 與 `EndlessBattleDbContext.cs` 不手改，只在 Infrastructure 使用。
- `frontend/src/api/schema.ts`、`admin/src/api/schema.ts`、`backend/openapi/` 都用產生的（`dotnet build`、`pnpm generate:api`）。
- admin 路由不新增，沿用既有的內容草稿 endpoint（大區、地點、怪物、遭遇的紀錄多欄位）；admin 只寫草稿。
- 錯誤只回代碼，新代碼集中在 Domain 的 `ErrorCodes`。

## Design Source

冒險地圖上的星數與任務單上的解放標示，視覺稿由 EBO-design 另外出：新比例成品「EBO 設計」（Y1nSuzweihhZm9NQEbZSts），版本待定，寫提案時還沒有稿，所以沒有快取檔，也沒有視覺數值表。階段五的畫面任務依賴這份稿：稿到了先用 `/spectra-ingest` 把來源、快取路徑（`.spectra/design-cache/region-liberation/`）與尺寸、顏色、間距、圖示名稱補進這一節，再開始做；稿沒到之前不要自己猜視覺數值。

## Goals / Non-Goals

**Goals:**

- 每個大區有 1～5 星；角色各自記上限與目前星數，在冒險地圖上切換，時機與結算跟換地點一樣。
- 星數提高該大區所有戰鬥的怪物等級與經驗，掉落可以用怪物等級設上下限，遭遇列可以設幾星以上才出現。
- 解放任務完成後把上限往上開一星。
- 後台、內容草稿、內容試算表、遊戲 API 都帶上新欄位；平衡報告維持 1 星。

**Non-Goals:**

- 每顆星實際數字的定案：這次填的是草稿值（見「官方內容先填草稿值與示範任務」）。
- 中央大陸 43 隻照新節奏重排、其他四個大區的新怪物、哪些遭遇列與掉落要設星數或等級條件：這次只加欄位，官方內容的 `encounters.json`、`monsters.json` 不填新欄位。
- 正式的解放任務內容與獎勵：這次只放示範任務。
- 重生保留比例等成長設計。
- 各星數的平衡報告：報告仍只算 1 星；之後要定每顆星的數字時再開變更。
- 鑰匙與禁區的規則（2026-12-07 備忘裡的「所有地圖沒有限制」）：這次不動。
- 冒險畫面地圖以外的地方（位置列、戰鬥紀錄）顯示星數：等視覺稿決定要不要，屆時用 ingest 補。
- 後台編輯任務：任務本來就不在後台的可編輯種類裡，解放任務直接改 `missions.json`。

## Decisions

### 星數的數值寫在大區的 stars 清單

`world.json` 的大區多一個選填的 `stars`：1～5 筆、依序是第 1 星到第 N 星，每筆 `{ "levelBonus": 整數, "experienceMultiplier": 數字 }`。第 1 筆固定 `levelBonus` 0、`experienceMultiplier` 1；`levelBonus` 0～200 且不得比前一星小；`experienceMultiplier` 大於 0、至多 100。沒寫 `stars` 的大區只有 1 星（等同一筆 0、1），所以測試內容與舊的草稿不用改。清單筆數就是這個大區最多幾星。

- 為什麼不放全域一組：使用者要「每個地區」各自調，五個大區之後數字會不同。
- 為什麼允許少於五筆：測試與之後想讓某個大區少幾星時不用另開規則；官方內容五個大區都填滿五筆。

### 角色的星數存在新表 character_area_stars

`character_area_stars`（`character_id` BIGINT、`area_id` VARCHAR(32)、`unlocked_stars` INT、`selected_stars` INT，主鍵 `character_id`＋`area_id`，外鍵到 `characters`）。沒有紀錄代表上限 1、目前 1。讀的時候照內容收斂：上限不超過該大區的星數、目前不超過上限（內容之後減少星數時不會壞）。Application 多一個 Repository 介面，Domain 用 `AreaStars(AreaId, Unlocked, Selected)` 這樣的值物件，scaffold 的 model 不外露。

- 為什麼不加在 `characters` 上：大區數量由內容決定，欄位數不能寫死。

### 切換星數跟換地點同一套結算

新增 `PUT /api/world/areas/{areaId}/stars`，內容 `{ "stars": N }`。流程照 `WorldService.MoveAsync`：先驗證，再呼叫 `AdventureService.SettleAsync` 把到現在為止的時間用原本的星數結算，接著以結算後的角色版本更新角色那一列（跟換地點一樣當同一角色並行請求的排隊點），再寫入新的星數；撞版本回 409。回應跟換地點一樣是結算後的角色、`waitSecondsLeft`、`waitEvent`。不管角色人在不在那個大區都走同一套（傭兵可能在那個大區出擊）。

驗證失敗回 400 與代碼：`AREA_UNKNOWN`（沒有這個大區）、`STARS_OUT_OF_RANGE`（小於 1 或大於該大區的星數）、`STARS_NOT_LIBERATED`（大於角色的上限）。選跟目前一樣的星數不是錯誤，照樣結算後回應。

離線補算與推進不用特別處理：星數只會在這個請求裡變，而它先結算，所以任何一段還沒結算的時間都只對應一個星數——就是存著的那個（使用者說的「用離開時選的星數」）。

### 星數套用在那個大區的每一場戰鬥

一場戰鬥用的星數＝戰鬥所在地點的大區目前選的星數。角色的冒險、離線補算、傭兵的戰鬥都一樣；全域遭遇列（`placeId` 0）與任務怪也照所在大區的星數。效果有三個，全部在 Domain：

1. 遭遇列的 `minimumStars`（選填，1～5，沒寫是 1）大於目前星數的列不算數，候選、退回整個地點的後備、傭兵的合併都只看算數的列。
2. 遇到的等級＝照原規則從列的範圍擲出的等級＋該星的 `levelBonus`；不多擲亂數。怪物技能等級、金錢、各數值照既有規則用這個等級算。`monsterLevel` 事件欄位回報的就是這個等級。
3. 經驗＝怪物 `experience` × 等級倍率 × 大區 `experienceMultiplier` × 該星的 `experienceMultiplier`，一次四捨五入。

遭遇列的 `maximumLevel` 仍限制在 200（這是 1 星的等級）；載入時的溢位檢查改成用「`maximumLevel` ＋該列所在大區最大的 `levelBonus`」（全域列用所有大區裡最大的）與最大的星數經驗倍率去算。照草稿值（+63、×2）用現在的官方內容試算過，最大值約 7.4 億，沒有超過 2147483647（估算：只取每隻怪最大的數值欄位去乘，正式以載入檢查為準）。

載入檢查另外擋：`minimumStars` 不在 1～5；非全域列的 `minimumStars` 大於所在大區的星數（永遠遇不到）；一個地點有遭遇列卻沒有任何一列是 1 星就能遇到的非任務怪（1 星時會沒有怪）。

- 傭兵也照星數（Claude 的決定）：規則只有一條「那個大區的每一場戰鬥」，不用另外解釋傭兵例外；代價是把星數調高時同大區的傭兵也會變難，玩家可以調回去。另一個做法是傭兵固定 1 星，列在回報的問題裡。

### 建議等級照星數的加級平移

不在內容檔另外填各星的建議等級。顯示的建議等級＝地點的 `recommended` 兩端各加目前星數的 `levelBonus`，推薦／偏難／偏易用平移後的範圍比。算法在 Domain（`PlaceRecommendation` 旁），`GET /api/world` 回報算好的值。平衡報告的參考角色等級仍用內容檔的 `recommended`（1 星）。

- 為什麼不逐星填：怪物等級整個平移 `levelBonus`，建議等級跟著平移最好懂，也不會出現填漏或填反；等每顆星的數字定案後若發現平移不準（後期每級差距更大），再開變更加可選的覆寫欄位。這比主 session 原本整理的「每顆星可填、沒填用 1 星」少一組要維護的數字，而且沒填時不會顯示錯的範圍。

### 掉落用怪物等級設上下限

`DropEntry` 多兩個選填值，內容檔欄位 `minimumMonsterLevel`、`maximumMonsterLevel`（怪物的 `drops` 與地點的 `drops` 都適用）。打贏時拿「遇到時的怪物等級（含星數加級）」去比：等級低於下限或高於上限的那一筆直接跳過、不擲亂數；沒寫的那一端不限。傭兵的戰鬥同一套。載入檢查：兩個值都要 ≥ 1，兩個都有時下限 ≤ 上限。兩個欄位都沒寫的內容，掉落與亂數順序跟現在完全一樣。

### 解放任務是任務上的 liberation 欄位

一般任務多一個選填的 `liberation: { "areaId": "central", "stars": 2 }`，放在任務最上層（跟 `deliverPet`、`requiredSkill` 同一層），不放進 `rewards`——`rewards` 的型別跟每日任務的 `dailyRewards` 共用，放進去還得另外擋每日任務。

- 載入檢查：只能在一般任務；`areaId` 要存在；`stars` 介於 2 與該大區的星數；同一個大區的同一星只能有一個任務。
- 接取條件多一條：角色在該大區的上限必須剛好是 `stars − 1`，否則回 `LIBERATION_OUT_OF_ORDER`。任務板的 `available` 照既有規則只列條件都符合的，所以第 3 星的任務要到解放第 2 星後才出現。各大區各自獨立，順序不限；同一大區依序是 Claude 的決定。
- 完成時該大區的上限變成 `stars`（已經更高就不變）；目前選的星數不動，由玩家自己到地圖調。跟其他獎勵在同一個交易裡寫入。
- 任務板的每個任務與完成回應多 `liberation`（`areaId`、`areaName`、`stars`），沒有時是 null。

### 世界清單回報大區的星數

`GET /api/world` 每個大區多 `stars`：`selected`、`unlocked`，以及 `levels`（每顆星一筆：`stars`、`levelBonus`、`experienceMultiplier`）。每個地點的 `recommended`、`recommendation` 與地點、分區的 `monsters`（等級與有沒有出現）都照該大區目前選的星數算。前端切換星數成功後重新要一次世界清單，不自己加等級。新畫面不用 `/api/content`，沿用冒險地圖專屬的這兩個 endpoint。

### 平衡報告固定算 1 星

平衡報告的對戰不帶星數：等級不加、經驗不乘星數倍率、`minimumStars` 大於 1 的列不算。這樣現有的報告與基準不會變。

### 官方內容先填草稿值與示範任務

- 五個大區的 `stars` 先填同一組草稿值（Claude 定、使用者未確認）：加級 0／12／26／43／63，經驗倍率 1／1.2／1.4／1.7／2。
- 示範解放任務 20 個（5 個大區 × 第 2～5 星），編號接在現有最大編號之後（寫提案時是 `mission-341`～`mission-360`，實作時以當時的最大編號為準）。每個任務：`kills` 一種怪 30 隻——該大區 `placeIds` 第一個地點、1 星時世界清單第一隻常見怪；`placeId` 是那個地點；`level`＝該大區各地點 `recommended` 下限的最小值＋前一星的 `levelBonus`；`rewards` 金錢 0、沒有道具；`liberation` 指向該大區該星；標題「解放{大區名}・{N} 星」。這些只是讓功能能走完，正式內容之後設計。

### 後台與試算表只帶新欄位

- 內容草稿：大區紀錄多 `stars`，遭遇紀錄多 `minimumStars`，怪物與地點紀錄的每筆掉落多 `minimumMonsterLevel`、`maximumMonsterLevel`。沒設的欄位寫檔時省略，所以沒動到的內容檔逐字不變；遭遇紀錄的 `id` 規則不變。
- 後台：大區表單逐星編輯 `stars`（新增、刪除最後一星、改兩個數字）；遭遇表單與清單多「幾星以上」；怪物與地點表單的掉落逐筆多等級下限、上限。
- 內容試算表：`world.json` 的大區多一張 `stars` 子表、遭遇表多 `minimumStars` 欄、怪物與地點的掉落子表多兩欄；匯出再匯入逐字不變。

### 結算的地點條件先收成一個物件

`AdventureSimulator.Settle` 與 `MercenarySimulator.Run` 現在把「大區經驗倍率」與「地點掉落」當兩個獨立參數傳。加星數前先做一次結構性變更：把它們收成一個值物件（地點的戰鬥條件），行為不變、單獨 commit；之後星數的加級與經驗倍率加進這個物件，呼叫端不用再多兩個參數。

## Implementation Contract

行為：

- 角色在大區 A 選 N 星後，A 的每個地點遇到的怪物等級＝遭遇列擲出的等級＋A 第 N 星的 `levelBonus`，勝利經驗多乘第 N 星的 `experienceMultiplier`，`minimumStars` 大於 N 的遭遇列不出現，掉落照怪物等級的上下限篩選。其他大區不受影響。
- `PUT /api/world/areas/{areaId}/stars` 先結算再切換；之後的 `advance`、`offline`、傭兵戰鬥都用新的星數。
- 完成解放任務後 `GET /api/world` 的該大區 `stars.unlocked` 加一，`selected` 不變。
- 沒有 `stars`、`minimumStars`、等級上下限、`liberation` 的內容，行為與亂數順序跟這個變更之前完全一樣。

資料形狀：

| 位置 | 欄位 | 值 |
| --- | --- | --- |
| `world.json` 大區 | `stars` | 1～5 筆 `{ levelBonus, experienceMultiplier }`，選填 |
| `encounters.json` 列 | `minimumStars` | 1～5，選填，沒寫是 1 |
| 怪物與地點的 `drops` 每筆 | `minimumMonsterLevel`、`maximumMonsterLevel` | ≥ 1 的整數，選填 |
| `missions.json` 一般任務 | `liberation` | `{ areaId, stars }`，選填 |
| `GET /api/world` 大區 | `stars` | `{ selected, unlocked, levels: [{ stars, levelBonus, experienceMultiplier }] }` |
| `PUT /api/world/areas/{areaId}/stars` | 請求 `{ stars }` | 回應同換地點：`character`、`waitSecondsLeft`、`waitEvent` |
| 任務板的任務、完成回應 | `liberation` | `{ areaId, areaName, stars }` 或 null |
| 資料表 `character_area_stars` | `character_id`、`area_id`、`unlocked_stars`、`selected_stars` | 沒有列＝ 1、1 |

失敗：

- 切換星數：`AREA_UNKNOWN`、`STARS_OUT_OF_RANGE`、`STARS_NOT_LIBERATED`（400）；並行衝突 409（`CONCURRENT_UPDATE`，同換地點）。失敗時星數與角色都不變。
- 接取解放任務時上限不是前一星：`LIBERATION_OUT_OF_ORDER`。
- 內容檢查失敗一律丟 `GameContentException`，訊息點名大區、遭遇列、怪物或地點、任務與欄位。

驗收：

- 每條 Requirement 的 Scenario 都有對應的測試（Domain 測試為主；切換星數、世界清單、解放任務完成用 Testcontainers 的 API 測試）。
- 以固定種子跑同一段冒險，變更前後在沒有新欄位的內容下戰鬥結果相同（既有的亂數順序測試不改斷言而仍然通過）。
- `./scripts/check.sh` exit code 0；官方內容能載入。
- 階段五做完後在瀏覽器實機確認：切星數後建議等級與怪物等級跟著變、下一場遭遇的 `monsterLevel` 是加級後的值、打不贏調回 1 星恢復原本的等級。

範圍：

- 做：上面表格的欄位、規則、API、資料表、後台與試算表欄位、草稿值與示範任務、冒險地圖與任務單的顯示。
- 不做：Non-Goals 列的項目；部署 NAS（怪物重調前都不部署）。

## Risks / Trade-offs

- [草稿值未經平衡驗證，高星可能完全打不過或太好賺] → 星數可以隨時調回去；數字都在內容檔，定案時只改 `world.json`。
- [舊大區的怪物仍是 Lv 1 列配很大的基礎數值，加級後的強度跟建議等級的平移對不上] → 列為 Non-Goal，這些大區重做怪物時一起處理；這次只保證不溢位。
- [視覺稿未到，階段五無法開始] → 階段一到四不依賴稿，可以先做完並各自通過 `check.sh`；也可以在階段四結束時把階段五拆成另一個變更。
- [任務數超過 15 項（寫提案時 21 項）] → tasks 分成六個階段，每個階段結束都能 build、測試全綠；建議的拆法見 tasks 開頭。
- [把星數調高後傭兵在同大區跟著變難] → 見「星數套用在那個大區的每一場戰鬥」，可以調回去；若使用者要傭兵固定 1 星，只改 Domain 一處。
- [示範任務選的怪物在其他變更裡被移除] → 等 `central-continent-monsters` 封存後才實作；載入檢查會擋下指向不存在怪物的任務。

## Migration Plan

- 資料庫：只新增一張表，沒有既有資料要搬；沒有列的角色就是 1 星，行為跟現在一樣。要退回時新表可以留著不用。
- 內容：`world.json` 多 `stars`、`missions.json` 多 20 個任務；其餘內容檔不變。
- 不部署 NAS。

## Open Questions

- 使用者看稿時說「每個地區是需要分開解放的」：這裡照「五個大區各自解放」理解（與本提案相同）；若他指的是 21 個地點各自解放，星數要改記在地點上，本提案要重寫範圍。等使用者回答。
- 視覺稿（「EBO 設計」AdventureFit，目前 v229）還沒定案；定案後 ingest 補 Design Source 與地點條星數的 API 欄位。
