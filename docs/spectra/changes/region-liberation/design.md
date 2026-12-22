## Context

現況（2026-12-23 查程式與主規格）：

- 大區在 `backend/content/world.json` 的 `areas`（5 個：central、magic、jungle、doom、restricted），每個大區有 `placeIds` 與選填的 `experienceMultiplier`；地點有 `recommended: [低, 高]`、`drops`。
- 怪物只定義 Lv 1，遇到時各數值乘 1.05^(L−1)（`monster-levels`）。哪裡遇到、幾級寫在 `encounters.json`（`placeId`、`subPlace`、`monsterId`、`minimumLevel`、`maximumLevel`，等級上限 200）。選怪與擲等級在 Domain 的 `MonsterPool`。
- 換地點是 `PUT /api/world/location`（`WorldService.MoveAsync`）：先用 `AdventureService.SettleAsync` 把到現在為止的時間在舊地點結算，再以結算後的角色版本寫入新位置；前端在成功後丟掉還沒播的戰鬥、舞台清空到下一場遭遇。離線補算（`POST /api/adventure/offline`）與看著時的推進（`POST /api/adventure/advance`）都從 `AdventureService` 進 `AdventureSimulator.Settle`，傭兵走 `MercenarySimulator.Run`。
- 建議等級只有內容檔的 `recommended`，`GET /api/world` 原樣回報，`PlaceRecommendation.For` 用角色等級比出 推薦／偏難／偏易；平衡報告的參考角色等級取 `recommended` 的下限。
- 掉落：`DropEntry(ItemId, Topr)`（內容檔欄位 `itemId`、`dropRarity`），打贏時 `DropRoller.Roll` 先擲怪物的、再擲地點的，每筆各擲一次。
- 任務：`missions.json`，紀錄存 `character_missions`（每個角色每個任務一列，擊殺進度是依目標順序的 JSON 陣列）；任務板同時最多 3 張進行中（`MissionRules.MaxActive`，`TOO_MANY`）。目標種類有擊殺（`kills`）、繳交道具（`deliver`）、交寵物（`deliverPet`）、技能等級（`requiredSkill`）。擊殺計數在 Domain 的 `KillCounter`：結算前 `KillCounter.Track` 把進行中的紀錄轉成 `ActiveMission`（任務編號、標題、各目標的需求與進度、接取時刻、到期時刻），`AdventureSimulator` 與 `MercenarySimulator` 每場勝利（與遇到 NPC）呼叫 `KillCounter.Apply`，有進度就發 `MissionProgressEvent`（戰鬥紀錄的任務進度、舞台的任務達成牌、離開期間摘要的任務清單都吃這個）；結算後 `AdventureService.StoreMissionProgressAsync` 把變動的進度寫回。繳交道具用 `Delivery.Plan`（只看背包、先拿未強化的）。任務怪是 `missionId` 不是 null 的怪物。任務不在後台的可編輯種類裡。
- 禁區：`world.json` 四個地點（17～20）有 `restricted: true`；進入要有效的通行證，否則扣一把那個地點的鑰匙開 24 小時通行證（`AreaKeys`、`PlaceMove.Evaluate` 的 `RESTRICTED`、`WorldService.MoveAsync`），通行證存 `character_area_passes`（`V000000011__add_area_passes.sql`，主鍵 `character_id`＋`place_id`、外鍵到 `characters`，沒有其他表參考它）；通行證到期後結算停在到期時刻、不再遇敵（`AdventureService`）；傭兵不能派去禁區（`MercenaryRules` 的 `PLACE_RESTRICTED`）；禁區沒有推薦標籤（`PlaceRecommendation` 回 `None`）；平衡報告與後台報告頁把禁區標出來。鑰匙是四個分類 `Key` 的道具（`item-1338` 洞窟、`item-1339` 日末、`item-1405` 靜止、`item-1522` 黑曜），內容帶 `key: { placeId, seconds }`，目前只在勳章所兌換（`honour-shop.json` 的 honour-3、honour-4、honour-29、honour-101），怪物、任務、配方都不給。
- 進行中的變更 `central-continent-monsters`（只剩匯入怪物圖）動到的 Requirement 與這次不重疊：它改 `monster-levels` 的「Existing content keeps its strength」、`content-draft` 的「Editable content kinds」等、`missions-screen` 的「Notice board pages」、`mission-objectives` 兩條；這次對 `monster-levels` 改的是另外三條；拿掉禁區限制時改的 `adventure-catch-up`、`adventure-screen`、`battle-pacing`、`mercenaries`、`companions-screen`、`bag-actions`、`bag-screen`、`honour`、`honour-screen`、`admin-console` 各條也都不是它動過的。兩個變更誰先封存都可以；這次的實作要等 `central-continent-monsters` 封存後再開始，免得示範任務選到會被它移除的怪物。

使用者的決定（原話）：

- 2026-12-22：「或許也可以考慮做地區的解放，每個地區可能可以多個3~5級，就是可能會提高那整個地區的怪物強度，讓經驗跟掉落也會變更多」「或許第一輪就可以打完全地圖，不過開始要往上要解放地圖的話，強度就會上升比較多」
- 「可以是有些掉落是解放後才會掉(把怪物直接設定成多少等級的怪物才會有這個掉落物品應該就行)，也會有怪物會在升級地區後才出現」
- 「好像可以給等級去做限制就行了？因為同一隻要放在不同區，其實也會調等級」「解放的順序我覺得不強求，要有一個解放任務之類的，解完就可以解放」「如果發現太難打不贏，可以再調回去，例如會有1~5星，解放後是你可以調的上限，但發現打不贏還是可以調回去」
- 「掉落的等級可能要設下限和上限，太低等級的道具可能在高等級的時候就不會掉的感覺」
- 2026-12-23：「我覺得在冒險的時候可以換反而比較不用考慮離線的問題，而且可以直接在地圖那邊做調整就好，也比用額外想要在哪邊設定」「那只能進冒險的時候換，一進去就會結算，所以就用離開時選的星數就行了，就跟現在換地圖的意思一樣」「（建議等級）可以跟著改」「可以這樣先寫提案」
- 2026-12-23（看過提案後，主 session 問的五點與使用者的回答）：傭兵照大區的星數——「要」；同一大區依序解放——「要」；禁區也有 1～5 星——「要」；草稿數值（加級 0／12／26／43／63、經驗 ×1／1.2／1.4／1.7／2）先進內容檔——「可以暫時先這樣」；示範解放任務（每個大區每顆星擊殺第一隻常見怪 30 隻、沒有報酬）——「暫時先這樣可以」。完成解放任務只開上限、不自動調高目前的星數——「完成不會自動跳沒關係」。
- 2026-12-23：冒險主畫面的地點條顯示目前星數——「可以顯示」（只顯示、不能在那裡切換是主 session 的整理）。
- 2026-12-23：看稿時說「每個地區是需要分開解放的」，主 session 問是大區還是地點——「我指的是5個大區」。
- 2026-12-23（解放任務不綁任務板，取代先前「任務上的 `liberation` 欄位」）：「但我那不想要綁定任務欄的任務。這樣想解還要去離開去那邊接和解也是蠻怪的。我想讓這邊是單獨的任務，跟任務欄那邊不太一樣。可以用同樣的系統，但是是在這邊可以接和解，或者說是只要解上一個星，自動就會接下一顆星的任務。然後這邊的任務不會出現在任務欄邊」
- 2026-12-23：主 session 問擊殺目標要不要限定在最高星數下才算（不然調回 1 星刷也能解）——「或是可以限定等級」。
- 2026-12-07 備忘（`.spectra/todos.json`「地圖調整」③）：「所有地圖進去都沒有限制、沒有時間限制（現在鑰匙只能開禁區且限時，對自動掛機很困擾）；鑰匙改成拿來『解放』地區」。2026-12-23 主 session 問要不要這次順便拿掉禁區的通行證與時限、鑰匙怎麼處理——「我也是想要趁這次一起，然後錀指可以當作解放的繳交目標」。
- 2026-12-23：通行證的資料表——「通行證的表就刪了吧」（由主 session 轉述；這是這次用 `DROP TABLE` 的同意，只限 `character_area_passes` 這張表、只算這一次）。

除了上面這些，下面「Decisions」裡的做法都是 Claude 的決定，使用者可以改。

硬規則怎麼遵守：

- 遊戲規則只寫在 Domain：星數加級、經驗倍率、遭遇是否出現、掉落的等級條件、建議等級怎麼跟著星數、解放任務的條件，全部在 Domain；Api 只轉換資料。
- 遊戲內容只放 `backend/content/*.json`：每顆星的數值寫在 `world.json`；資料庫只存角色的上限與目前星數。
- 資料表只由 Flyway 決定，這次兩支 migration（目前最後一版是 ddl 的 V000000041、dml 的 V000000040）：`backend/db/ddl/V000000042__drop_character_area_passes.sql`（只有一句 `DROP TABLE character_area_passes`；使用者 2026-12-23 同意這次用 `DROP TABLE`，只限這張通行證的表、只算這一次）與 `backend/db/ddl/V000000043__add_character_area_stars.sql`（只有 `CREATE TABLE`）。其他表不用 `DROP`、`TRUNCATE`。每支的步驟：寫 migration → `docker compose up -d` → `./scripts/scaffold-db.sh` → 寫用到它的測試與程式；刪表那支要先讓程式不再讀寫那張表（同一個階段的前一項），刪完跑 scaffold 讓 `CharacterAreaPass` model 與 `Character` 上的導覽屬性消失。
- scaffold 產生的 model 與 `EndlessBattleDbContext.cs` 不手改，只在 Infrastructure 使用。
- `frontend/src/api/schema.ts`、`admin/src/api/schema.ts`、`backend/openapi/` 都用產生的（`dotnet build`、`pnpm generate:api`）。
- admin 路由不新增，沿用既有的內容草稿 endpoint（大區、地點、怪物、遭遇的紀錄多欄位）；admin 只寫草稿。
- 錯誤只回代碼，新代碼集中在 Domain 的 `ErrorCodes`。

## Design Source

視覺稿由 EBO-design 另外出，還沒定案（待定）：新比例成品「EBO 設計」（Y1nSuzweihhZm9NQEbZSts）的 AdventureFit（v232 已拿掉通行證與時限，仍在改）、HonourFit、CompanionsFit（正在改）。寫這份文件時沒有定案的稿，所以沒有快取檔，也沒有視覺數值表。受影響的畫面：冒險地圖上的星數與解放任務、地點條的星數與可解放標記、地點條拿掉通行證那一行、地點面板拿掉通行證列、勳章所與背包拿掉鑰匙的效果文字、傭兵所的派遣清單多出禁區四個地點。前端各階段依賴這份稿：稿到了先用 `/spectra-ingest` 把來源、快取路徑（`.spectra/design-cache/region-liberation/`）與尺寸、顏色、間距、圖示名稱補進這一節，再開始做；稿沒到之前不要自己猜視覺數值。只是「拿掉」的部分（文字、列、台詞）不需要視覺數值，可以先做。

## Goals / Non-Goals

**Goals:**

- 每個大區有 1～5 星；角色各自記上限與目前星數，在冒險地圖上切換，時機與結算跟換地點一樣。
- 星數提高該大區所有戰鬥的怪物等級與經驗，掉落可以用怪物等級設上下限，遭遇列可以設幾星以上才出現。
- 解放任務獨立於任務板：每個大區下一顆星的任務自動進行，在冒險地圖上完成後把上限往上開一星。
- 禁區四個地點變成一般地點：不需要鑰匙與通行證、沒有時限；鑰匙改當禁區解放任務的繳交道具。
- 後台、內容草稿、內容試算表、遊戲 API 都帶上新欄位；平衡報告維持 1 星。

**Non-Goals:**

- 每顆星實際數字的定案：這次填的是草稿值（見「官方內容先填草稿值與示範任務」）。
- 中央大陸 43 隻照新節奏重排、其他四個大區的新怪物、哪些遭遇列與掉落要設星數或等級條件：這次只加欄位，官方內容的 `encounters.json`、`monsters.json` 不填新欄位。
- 正式的解放任務內容：這次只放示範任務（目標、最低等級、鑰匙數量都是示範值；鑰匙的正式數量要連同勳章所的兌換成本一起定）。解放任務沒有獎勵欄位。
- 解放任務的交寵物、技能等級目標：只支援擊殺與繳交道具。
- 任務板任務的擊殺目標加最低怪物等級：Domain 的擊殺計數會支援（解放任務共用），但 `missions.json` 的 `kills` 不讀這個欄位、任務板也不顯示；要用時另開變更。
- 世界清單的解放目標附「去哪裡打」的地點：等視覺稿確定需要再用 ingest 補。
- 鑰匙的新取得方式與勳章所的價格：不動。
- 重生保留比例等成長設計。
- 各星數的平衡報告：報告仍只算 1 星；之後要定每顆星的數字時再開變更。
- 2026-12-07 備忘「地圖調整」其餘幾點（推薦改用戰力、推薦地點清單）：這次不動。
- 後台編輯任務板的任務：本來就不在後台的可編輯種類裡，這次也不加（解放任務在大區表單裡編輯）。

## Decisions

### 星數的數值寫在大區的 stars 清單

`world.json` 的大區多一個選填的 `stars`：1～5 筆、依序是第 1 星到第 N 星，每筆 `{ "levelBonus": 整數, "experienceMultiplier": 數字 }`。第 1 筆固定 `levelBonus` 0、`experienceMultiplier` 1；`levelBonus` 0～200 且不得比前一星小；`experienceMultiplier` 大於 0、至多 100。沒寫 `stars` 的大區只有 1 星（等同一筆 0、1），所以測試內容與舊的草稿不用改。清單筆數就是這個大區最多幾星。

- 為什麼不放全域一組：使用者要「每個地區」各自調，五個大區之後數字會不同。
- 為什麼允許少於五筆：測試與之後想讓某個大區少幾星時不用另開規則；官方內容五個大區都填滿五筆。

### 角色的星數存在新表 character_area_stars

`character_area_stars`（`character_id` BIGINT、`area_id` VARCHAR(32)、`unlocked_stars` INT、`selected_stars` INT、`liberation_progress` JSON NOT NULL，主鍵 `character_id`＋`area_id`，外鍵到 `characters`）。`liberation_progress` 是「下一顆星的解放任務」各擊殺目標的進度，依目標順序的陣列，比目標少的當 0（跟 `character_missions.kill_progress` 同一種存法）；解放成功時清成空陣列。沒有紀錄代表上限 1、目前 1、進度空。讀的時候照內容收斂：上限不超過該大區的星數、目前不超過上限（內容之後減少星數時不會壞）。Application 多一個 Repository 介面，Domain 用 `AreaStars(AreaId, Unlocked, Selected, LiberationProgress)` 這樣的值物件，scaffold 的 model 不外露。

- 為什麼不加在 `characters` 上：大區數量由內容決定，欄位數不能寫死。
- 為什麼進度不另開一張表：每個大區同時只有一個解放任務在進行，一列一個陣列就夠；也不用記「開始時刻」——完成解放的請求先結算到現在才清進度，之後的戰鬥都在那之後。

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

- 傭兵也照星數（使用者 2026-12-23 確認「要」）：規則只有一條「那個大區的每一場戰鬥」，不用另外解釋傭兵例外；代價是把星數調高時同大區的傭兵也會變難，玩家可以調回去。

### 建議等級照星數的加級平移

不在內容檔另外填各星的建議等級。顯示的建議等級＝地點的 `recommended` 兩端各加目前星數的 `levelBonus`，推薦／偏難／偏易用平移後的範圍比。算法在 Domain（`PlaceRecommendation` 旁），`GET /api/world` 回報算好的值。平衡報告的參考角色等級仍用內容檔的 `recommended`（1 星）。

- 為什麼不逐星填：怪物等級整個平移 `levelBonus`，建議等級跟著平移最好懂，也不會出現填漏或填反；等每顆星的數字定案後若發現平移不準（後期每級差距更大），再開變更加可選的覆寫欄位。這比主 session 原本整理的「每顆星可填、沒填用 1 星」少一組要維護的數字，而且沒填時不會顯示錯的範圍。

### 掉落用怪物等級設上下限

`DropEntry` 多兩個選填值，內容檔欄位 `minimumMonsterLevel`、`maximumMonsterLevel`（怪物的 `drops` 與地點的 `drops` 都適用）。打贏時拿「遇到時的怪物等級（含星數加級）」去比：等級低於下限或高於上限的那一筆直接跳過、不擲亂數；沒寫的那一端不限。傭兵的戰鬥同一套。載入檢查：兩個值都要 ≥ 1，兩個都有時下限 ≤ 上限。兩個欄位都沒寫的內容，掉落與亂數順序跟現在完全一樣。

### 解放任務寫在大區的每顆星上

**Supersedes**: region-liberation / 解放任務是任務上的 liberation 欄位

原本的做法（`missions.json` 的一般任務多 `liberation: { areaId, stars }`、在任務板接取與完成、`LIBERATION_OUT_OF_ORDER`、任務單標「解放 {大區} {N} 星」、`missions.json` 加 20 個任務）整個取消：使用者不要它綁在任務板。`missions`、`missions-screen` 兩份規格差異撤掉，`missions.json` 不動。

改成 `world.json` 大區的 `stars` 第 2 筆起每筆多 `liberation`：

```json
{ "levelBonus": 26, "experienceMultiplier": 1.4,
  "liberation": {
    "title": "解放中央大陸・3 星",
    "kills": [{ "monsterId": "monster-1", "count": 30, "minimumMonsterLevel": 15 }],
    "deliver": [{ "itemId": "item-10", "quantity": 5 }]
  } }
```

- `title` 必填（戰鬥紀錄與地圖顯示用，文字留在內容檔，跟任務的標題一樣）；`kills` 與 `deliver` 至少一個非空。沒有報酬、等級、接取條件、委託人。
- 第 1 星不能有、第 2 星起一定要有（有星就要有解法，不會出現永遠開不了的星）。
- 載入檢查（規格「A star after the first defines its liberation mission」列全）：數量 ≥ 1、不重複、怪物與道具存在、不能是任務怪、而且「前一星就打得到」——該大區某個地點有這隻怪的遭遇列、`minimumStars` ≤ N−1；有 `minimumMonsterLevel` 時，那一列的 `maximumLevel`＋第 N−1 星的加級要到得了。
- 為什麼放 `world.json`、不另開內容檔：解放任務跟「那顆星」一對一，放在一起不用再對大區與星數的編號，後台的大區表單本來就逐星編輯；內容試算表本來就支援孫表（技能的等級清單）。
- 為什麼不沿用 `missions.json` 加一個「不上任務板」的旗標：任務板、手邊、每日、接取條件、紀錄表全部都要多一條排除規則，而解放任務用不到委託人、等級、報酬、接取條件這些欄位。

### 解放任務不用接取，重用任務的擊殺計數

每個大區「上限＋1」那顆星的解放任務自動進行中：新角色五個大區的 2 星任務都在進行，解放成功就換成下一顆，滿了就沒有。不能放棄。它不是 `character_missions` 的紀錄，所以任務板的清單、手邊、每日與 3 張上限（只數 `character_missions` 的進行中紀錄）都不會碰到它，`missions` 規格不用改。

「用同樣的系統」的做法：結算前把每個進行中的解放任務也轉成一筆 `ActiveMission`（`MissionId` 是 `liberation:<areaId>`、`Title` 是內容的 `title`、`AcceptedAt` 用最小時刻、`ExpiresAt` null、`RequiresDelivery` 看有沒有 `deliver`），跟任務板的進行中任務排在同一個清單交給 `AdventureSimulator` 與 `MercenarySimulator`。於是：

- 擊殺計數、NPC 目標、傭兵的擊殺、同一隻怪同時算進多個任務，全部是 `KillCounter.Apply` 既有的行為。
- 戰鬥紀錄的任務進度、舞台的任務達成牌、離開期間摘要的任務清單、摘要的任務擊殺數，都因為同一個 `MissionProgressEvent` 而自動出現；`completed` 為 true 的那一筆就是「解放目標達成」的提示來源。前端預期不用為此改程式，在階段六的實機確認裡驗證。
- 結算後進度有變的項目依 `MissionId` 的前綴分流：`liberation:` 開頭的寫進 `character_area_stars.liberation_progress`，其餘照舊寫 `character_missions`。內容載入擋下以 `liberation:` 開頭的任務編號。
- 擊殺只算在該大區的地點打的（角色或傭兵那一場戰鬥所在的地點），選幾星都算（使用者不要「限定星數」，改用等級）。使用者 2026-12-23：主 session 問要不要限定在該大區打才算——「可以限定大區」。Supersedes：原本寫「在哪裡打都算」。任務板的任務不受影響，仍然哪裡打都算。

擊殺目標的最低怪物等級（使用者：「或是可以限定等級」）：`MissionTarget` 多一個選填的最低等級，`KillCounter.Apply` 多收「遇到時的怪物等級」（含星數加級，跟掉落的等級條件同一個值），等級不到的不計數、不發事件。任務板的任務目前都不會帶這個值，行為不變。

- 另一個做法是解放任務自己寫一套計數：會多一份跟 `KillCounter` 幾乎一樣的程式，而且戰鬥紀錄、摘要要另外接事件。

### 在冒險地圖上完成解放任務

`POST /api/world/areas/{areaId}/liberation`（沒有內容）。目標達成不會自動解放——要繳交的道具在玩家按下「解放」時才扣，不會撿到就被收走。流程：

1. 先擋 `AREA_UNKNOWN`、`STARS_ALL_LIBERATED`（已經全部解放，含只有 1 星的大區），這兩個不結算。
2. `AdventureService.SettleAsync` 結算到現在（還沒結算的擊殺先算進去）。
3. 以結算後的角色版本開一個交易（先更新角色那一列當排隊點，同換地點）：擊殺沒滿回 `OBJECTIVE_INCOMPLETE`；背包道具不夠回 `ITEMS_MISSING`（兩個都是任務既有的代碼）；都過了就用 `Delivery.Plan` 扣道具、上限＋1、進度清空。目前選的星數不動（使用者：「完成不會自動跳沒關係」）。
4. 回應跟切換星數一樣（結算後的角色、`waitSecondsLeft`、`waitEvent`、`areaStars`）。撞版本回 409。

失敗在第 3 步時，第 2 步的結算已經發生——那本來就是任何請求都會做的結算，不算副作用。前端完成後不丟戰鬥、不清舞台（星數沒變，正在播的那一場本來就結算過了）。

### 結算與移動的回應帶所在大區的星數

冒險主畫面沒有世界清單（只有開地圖才要 `GET /api/world`），地點條要顯示星數與「可以解放」的提示，資料從它本來就會收到的回應來：`POST /api/adventure/advance`、`POST /api/adventure/offline`、`PUT /api/world/location`、`PUT /api/world/areas/{areaId}/stars`、`POST /api/world/areas/{areaId}/liberation` 的回應都多 `areaStars: { selected, total, liberationReady }`，說的是角色（請求完成後）所在地點的大區。`liberationReady` 跟世界清單的 `liberation.ready` 同一個算法（擊殺全滿、要繳交的道具背包裡都夠），算在 Domain。原本禁區用的 `areaPassExpiresAt` 從這兩個結算回應拿掉。

- 「解放目標達成」那一刻的提示有兩個來源：戰鬥中是 `MissionProgressEvent.completed`（任務達成牌的既有來源）；常駐的提示是 `areaStars.liberationReady`（只差繳交道具、之後撿到了也會變 true）。

### 禁區變成一般地點、鑰匙改當繳交道具

使用者要所有地點沒有進入限制與時限。拿掉的東西：

- 內容：地點的 `restricted`、道具的 `key`（四把鑰匙的 `placeId`、`seconds`）欄位移除，載入時出現就報錯（免得舊草稿或試算表把它帶回來卻沒有作用）。四個地點仍屬於大區 `restricted`（禁區），這個大區跟其他四個一樣有星數與解放任務。鑰匙道具保留（分類 `Key`、名稱、圖、勳章所的兌換），不能從背包使用，沒有效果說明（留空、不另寫新說明）。
- 規則：`PlaceMove` 的 `RESTRICTED`、`AreaKeys`、通行證到期後不遇敵與結算停在到期時刻、傭兵的 `PLACE_RESTRICTED`、禁區沒有推薦標籤（改成跟其他地點一樣比等級）。
- API：世界清單地點的 `restricted`、`keys`、`passExpiresAt`；結算回應的 `areaPassExpiresAt`；背包與勳章所道具的 `key`。
- 畫面：地點條第二行、地點面板的通行證列與鎖住狀態、勳章所與背包的鑰匙效果文字、傭兵所排除禁區與巴頓的禁區台詞；`theme.css` 的 `--adventure-pass`、`--adventure-map-pin-restricted`、`--adventure-map-pass`、`--adventure-map-pass-open`、`--adventure-map-pass-locked` 沒人用了就刪（樣式不寫測試）。
- 後台與報告：地點表單的禁區勾選、篩選與標籤，平衡報告與報告頁的禁區標示，內容試算表的欄位。
- 資料表：`character_area_passes` 用 `V000000042__drop_character_area_passes.sql` 刪掉（同意的範圍見 Context）。順序是先拿掉所有讀寫（`IAreaPassRepository`、`AreaPassRepository`、測試用的替身與 `AreaPassRepositoryTests`），build 與測試全綠後才加刪表的 migration、重跑 scaffold。

相容：現有的通行證直接消失，沒有影響；人在禁區裡的角色照常戰鬥（原本因為通行證過期而停住的會開始遇敵）；背包裡的鑰匙留著，之後拿去繳交；不需要資料轉換。

- 為什麼排在最前面的階段：它是在「拿掉」結算裡的特例（到期時刻、能不能開遭遇），先拿掉，後面加星數時 `AdventureService` 與世界清單就少一條分支要顧；而且禁區大區要先變成一般大區，星數與解放任務才不用為它寫例外。
- 為什麼欄位直接移除、不留著不讀：留著的話後台、試算表、背包說明都還會顯示一個沒有作用的設定。

### 世界清單回報大區的星數與解放任務

`GET /api/world` 每個大區多 `stars`：`selected`、`unlocked`，以及 `levels`（每顆星一筆：`stars`、`levelBonus`、`experienceMultiplier`）；再多 `liberation`：全部解放了是 null，否則是下一顆星的解放任務——`stars`（它解放的是第幾星）、`title`、`kills`（`monsterId`、`monsterName`、`count`、`minimumMonsterLevel` 或 null、`progress`，讓紙條能寫「Lv N 以上」）、`deliver`（`itemId`、`itemName`、`quantity`、`owned` 背包裡的數量）、`ready`。進度是上次結算存下的值，讀世界清單不結算（看著冒險時每場都會結算，開地圖時是新的）。每個地點的 `recommended`、`recommendation` 與地點、分區的 `monsters`（等級與有沒有出現）都照該大區目前選的星數算。前端切換星數或完成解放成功後重新要一次世界清單，不自己加等級。新畫面不用 `/api/content`，沿用冒險地圖專屬的這兩個 endpoint。

### 平衡報告固定算 1 星

平衡報告的對戰不帶星數：等級不加、經驗不乘星數倍率、`minimumStars` 大於 1 的列不算。這樣現有的報告與基準不會變。

### 官方內容先填草稿值與示範任務

- 五個大區的 `stars` 先填同一組草稿值（Claude 定，使用者說「可以暫時先這樣」）：加級 0／12／26／43／63，經驗倍率 1／1.2／1.4／1.7／2。
- 示範解放任務 20 份（5 個大區 × 第 2～5 星），寫在各顆星的 `liberation`：標題「解放{大區名}・{N} 星」；`kills` 一種怪 30 隻——該大區 `placeIds` 第一個地點、1 星時世界清單第一隻常見怪（不是任務怪）。
- 最低怪物等級（示範值）：第 2 星不設；第 3～5 星填「那隻怪在那個地點的遭遇列 `minimumLevel`＋前一星的加級」，也就是在前一星遇到牠時的最低等級。前一星一定打得到；遭遇列的等級範圍比兩星之間的加級差（12、14、17）窄的話，再低一星就打不到，等於要到前一星去打（這一點沒有用載入檢查保證，照現在的內容檢查即可）。
- 禁區再加繳交鑰匙（示範值，各 1 把，依地點順序一星一種）：第 2 星洞窟鑰匙 `item-1338`、第 3 星日末鑰匙 `item-1339`、第 4 星靜止鑰匙 `item-1405`、第 5 星黑曜鑰匙 `item-1522`。鑰匙目前只能在勳章所換（各要 2～13 個勳章），正式數量要連同勳章成本一起定。其他四個大區沒有繳交。
- 這些只是讓功能能走完，正式內容之後設計。

### 後台與試算表帶新欄位與解放任務

- 內容草稿：大區紀錄多 `stars`（每顆星帶 `liberation`：標題、擊殺目標含最低怪物等級、繳交道具；第 1 星是 null），地點紀錄拿掉 `restricted`、道具紀錄拿掉 `key`，遭遇紀錄多 `minimumStars`，怪物與地點紀錄的每筆掉落多 `minimumMonsterLevel`、`maximumMonsterLevel`。沒設的欄位寫檔時省略，所以沒動到的內容檔逐字不變；遭遇紀錄的 `id` 規則不變。
- 後台：大區表單逐星編輯 `stars`（新增、刪除最後一星、改兩個數字），第 2 星起可以編輯解放任務（標題、擊殺目標用怪物選單、繳交道具用道具選單——怪物與道具的選單遭遇表單與掉落清單已經有，所以這次就加，不列 Non-Goal）；地點頁拿掉禁區的勾選、篩選與標籤，道具表單拿掉鑰匙的地點與秒數；遭遇表單與清單多「幾星以上」；怪物與地點表單的掉落逐筆多等級下限、上限。
- 內容試算表：`world.json` 的大區多一張 `stars` 子表（含解放任務的標題，擊殺與繳交是它底下的孫表）、沒有 `restricted` 與 `key` 的欄位、遭遇表多 `minimumStars` 欄、怪物與地點的掉落子表多兩欄；匯出再匯入逐字不變。

### 結算的地點條件先收成一個物件

`AdventureSimulator.Settle` 與 `MercenarySimulator.Run` 現在把「大區經驗倍率」與「地點掉落」當兩個獨立參數傳。加星數前先做一次結構性變更：把它們收成一個值物件（地點的戰鬥條件），行為不變、單獨 commit；之後星數的加級與經驗倍率加進這個物件，呼叫端不用再多兩個參數。

## Implementation Contract

行為：

- 每個地點都不需要鑰匙或通行證、沒有時限：沒帶鑰匙也能移動到 17～20，不扣道具；人在那裡的結算跟其他地點一樣（含 24 小時上限內的離線補算）；傭兵可以派去；世界清單給它們一般的推薦標籤。
- 角色在大區 A 選 N 星後，A 的每個地點遇到的怪物等級＝遭遇列擲出的等級＋A 第 N 星的 `levelBonus`，勝利經驗多乘第 N 星的 `experienceMultiplier`，`minimumStars` 大於 N 的遭遇列不出現，掉落照怪物等級的上下限篩選。其他大區不受影響。
- `PUT /api/world/areas/{areaId}/stars` 先結算再切換；之後的 `advance`、`offline`、傭兵戰鬥都用新的星數。
- 每個大區「上限＋1」那顆星的解放任務自動進行：打到目標怪（等級要到 `minimumMonsterLevel`）就累計，戰鬥事件裡有 `missionId` 是 `liberation:<areaId>` 的任務進度事件；它不出現在 `GET /api/missions`，也不佔 3 張名額。
- `POST /api/world/areas/{areaId}/liberation` 先結算、再檢查、扣繳交的道具，成功後 `GET /api/world` 的該大區 `stars.unlocked` 加一、`selected` 不變、`liberation` 換成下一顆星的（或 null）。
- 沒有 `stars`、`minimumStars`、等級上下限的內容，戰鬥的行為與亂數順序跟這個變更之前完全一樣（禁區四個地點除外，它們變成一般地點）。

資料形狀：

| 位置 | 欄位 | 值 |
| --- | --- | --- |
| `world.json` 大區 | `stars` | 1～5 筆 `{ levelBonus, experienceMultiplier, liberation }`，選填；`liberation` 第 1 筆沒有、其餘必填 |
| `stars[n].liberation` | `title`、`kills`、`deliver` | `kills`：`{ monsterId, count, minimumMonsterLevel? }`；`deliver`：`{ itemId, quantity }`；至少一個非空 |
| `world.json` 地點 | `restricted` | 移除，出現就載入失敗 |
| `items.json` 道具 | `key` | 移除，出現就載入失敗 |
| `encounters.json` 列 | `minimumStars` | 1～5，選填，沒寫是 1 |
| 怪物與地點的 `drops` 每筆 | `minimumMonsterLevel`、`maximumMonsterLevel` | ≥ 1 的整數，選填 |
| `GET /api/world` 大區 | `stars` | `{ selected, unlocked, levels: [{ stars, levelBonus, experienceMultiplier }] }` |
| `GET /api/world` 大區 | `liberation` | null 或 `{ stars, title, kills: [{ monsterId, monsterName, count, minimumMonsterLevel, progress }], deliver: [{ itemId, itemName, quantity, owned }], ready }` |
| `GET /api/world` 地點 | `restricted`、`keys`、`passExpiresAt` | 移除 |
| `PUT /api/world/areas/{areaId}/stars` | 請求 `{ stars }` | 回應同換地點：`character`、`waitSecondsLeft`、`waitEvent`，加 `areaStars` |
| `POST /api/world/areas/{areaId}/liberation` | 沒有請求內容 | 回應同上 |
| `advance`、`offline`、換地點的回應 | `areaStars` | `{ selected, total, liberationReady }`；`areaPassExpiresAt` 移除 |
| 背包與勳章所的道具 | `key` | 移除 |
| 資料表 `character_area_stars` | `character_id`、`area_id`、`unlocked_stars`、`selected_stars`、`liberation_progress` | 沒有列＝ 1、1、空 |
| 資料表 `character_area_passes` | — | `DROP TABLE` |

失敗：

- 切換星數：`AREA_UNKNOWN`、`STARS_OUT_OF_RANGE`、`STARS_NOT_LIBERATED`（400）；並行衝突 409（`CONCURRENT_UPDATE`，同換地點）。失敗時星數與角色都不變。
- 完成解放任務：`AREA_UNKNOWN`、`STARS_ALL_LIBERATED`（不結算）；結算後 `OBJECTIVE_INCOMPLETE`、`ITEMS_MISSING`（400）；並行衝突 409。失敗時上限、進度、背包都不變。
- 不再存在的代碼：`RESTRICTED`（移動）、`PLACE_RESTRICTED`（派遣傭兵）；原本規劃的 `LIBERATION_OUT_OF_ORDER` 不做。
- 內容檢查失敗一律丟 `GameContentException`，訊息點名大區與星、遭遇列、怪物、地點或道具與欄位。

驗收：

- 每條 Requirement 的 Scenario 都有對應的測試（Domain 測試為主；移動、切換星數、世界清單、解放任務的進度與完成用 Testcontainers 的 API 測試）。
- 以固定種子跑同一段冒險，在沒有新欄位的內容、非禁區的地點下，變更前後戰鬥結果相同（既有的亂數順序測試照樣通過；因為拿掉通行證而必須改寫或刪除的測試在任務裡點名）。
- `./scripts/check.sh` exit code 0；官方內容能載入；`DatabaseSchemaTests` 反映沒有 `character_area_passes`、有 `character_area_stars`。
- 前端做完後在瀏覽器實機確認：不帶鑰匙進禁區並戰鬥；切星數後建議等級與怪物等級跟著變、下一場遭遇的 `monsterLevel` 是加級後的值、調回 1 星恢復；打解放目標時戰鬥紀錄出現任務進度、達成後地點條有可解放的標記、在地圖按「解放」後上限加一並換成下一顆星的任務；任務板上看不到解放任務。

範圍：

- 做：上面表格的欄位、規則、API、資料表、後台與試算表欄位、草稿值與示範任務、冒險地圖與地點條的顯示、拿掉禁區限制牽涉到的勳章所／背包／傭兵所文字。
- 不做：Non-Goals 列的項目；任務板與任務畫面（不變）；部署 NAS（怪物重調前都不部署）。

## Risks / Trade-offs

- [草稿值未經平衡驗證，高星可能完全打不過或太好賺] → 星數可以隨時調回去；數字都在內容檔，定案時只改 `world.json`。
- [舊大區的怪物仍是 Lv 1 列配很大的基礎數值，加級後的強度跟建議等級的平移對不上] → 列為 Non-Goal，這些大區重做怪物時一起處理；這次只保證不溢位。
- [禁區沒有時限後，禁區怪的掉落與經驗可以無限掛機] → 這是使用者要的方向；禁區的數值跟其他大區一樣留給之後的平衡。鑰匙少了消耗管道，改由解放任務消耗。
- [`DROP TABLE` 不能復原] → 通行證只是暫時的進入資格，刪掉沒有玩家損失；同意只限這張表這一次，migration 只有那一句。
- [解放任務的進度事件借用任務的事件，前端若用 `missionId` 去查任務板的資料會查不到] → 查過 `frontend/src/game/battleEvents.ts` 只做轉換；實機確認時看戰鬥紀錄、達成牌與離開摘要，若有地方假設編號一定在任務板裡，就在同一個階段修。
- [視覺稿未定，前端的星數與解放任務無法開始] → 前面的階段不依賴稿，可以先做完並各自通過 `check.sh`；拿掉通行證的畫面只是移除，不用等稿；也可以把依賴稿的階段拆成另一個變更。
- [任務數遠超過 15 項（40 項）] → tasks 分成七個階段，每個階段結束都能 build、測試全綠；建議的拆法見 tasks 開頭。
- [把星數調高後傭兵在同大區跟著變難] → 見「星數套用在那個大區的每一場戰鬥」，可以調回去。
- [示範任務選的怪物在其他變更裡被移除] → `central-continent-monsters` 的程式與內容都已在 develop（只剩任務 7.1 匯入怪物圖，不動內容檔），所以不用等它封存（主 session 的判斷；使用者 2026-12-23 說可以請 dev 開始）；載入檢查會擋下指向不存在怪物的解放任務。

## Migration Plan

- 資料庫：先刪 `character_area_passes`（程式已經不讀寫之後），再新增 `character_area_stars`；沒有既有資料要搬，沒有列的角色就是 1 星。退回時 `character_area_stars` 可以留著不用；`character_area_passes` 刪了就要靠舊的 migration 內容另建新表，資料不會回來。
- 內容：`world.json` 的地點拿掉 `restricted`、大區多 `stars`（含解放任務）；`items.json` 四把鑰匙拿掉 `key`；`missions.json`、`encounters.json`、`monsters.json`、`honour-shop.json` 不變。
- 既有角色：通行證消失；在禁區裡的照常戰鬥；背包的鑰匙保留。
- 不部署 NAS。

## Open Questions

- 視覺稿（「EBO 設計」AdventureFit v232、HonourFit、CompanionsFit）還沒定案；定案後 ingest 補 Design Source，並確認地圖上解放任務的版位需不需要世界清單多給資料（例如目標怪在哪個地點）。
- 示範值待定案：每顆星的加級與倍率、各解放任務的目標與最低等級、禁區各星要繳交的鑰匙種類與數量（連同勳章所的兌換成本）。
