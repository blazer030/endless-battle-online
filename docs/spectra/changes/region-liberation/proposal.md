## Why

練過頭的地區沒有回去的理由，而第一輪就能把全地圖打完之後也沒有往上的目標。使用者在 2026-12-22～23 決定加入「地區解放」：每個大區有 1～5 星，在冒險地圖上解完那個大區的解放任務就能把上限往上開，星數愈高該大區的怪物等級愈高、經驗與掉落愈多，打不贏可以調回去。同一天也決定趁這次把禁區的鑰匙與通行時限拿掉（2026-12-07 的備忘：時限對自動掛機很困擾），鑰匙改當禁區解放任務要繳交的道具。

## What Changes

- 每個大區（`world.json` 的 `areas`）每位角色各記兩個數字：已解放的星數上限與目前選的星數，初始都是 1 星。
- 大區在內容檔多一份 `stars`（每顆星的怪物加級與經驗倍率；第 2 星起每顆星帶一份解放任務 `liberation`）。選的星數讓該大區所有地點的怪物等級＝遭遇列擲出的等級＋加級，經驗再乘該星的倍率；金錢與其他數值照既有的等級放大規則跟著變大。
- 星數在冒險畫面的地圖上調整，時機與結算跟換地點相同：先把到現在為止的時間用原本的星數結算，再換成新的星數；離線補算用離開時選的星數。新增 `PUT /api/world/areas/{areaId}/stars`。
- `GET /api/world` 每個大區多回報星數（目前、上限、每顆星的加級與倍率）與下一顆星的解放任務（目標、進度、能不能完成），地點的建議等級、推薦標籤與怪物清單都照目前選的星數回報。
- 結算與移動的回應多 `areaStars`（角色所在大區目前選的星數與總星數），冒險主畫面的地點條用它顯示星數。
- 解放任務是獨立的一類，不是任務板上的任務（使用者 2026-12-23 的決定，取代這份提案原本「任務多一個 `liberation` 欄位」的做法）：定義寫在大區的每顆星上（`world.json` 的 `stars[n].liberation`，有標題、擊殺目標與要繳交的道具）；不用接取，每個大區「下一顆星」的任務自動進行中，解完自動換成再下一顆；不出現在任務板、手邊的任務與每日任務，也不佔任務板同時 3 張的名額。目標與進度沿用任務的那一套（擊殺計數、繳交道具、戰鬥紀錄的任務進度）。
- 在冒險地圖上完成：新增 `POST /api/world/areas/{areaId}/liberation`，先結算到現在、再檢查目標、扣繳交的道具、把上限開一星；目前選的星數不動。各大區之間不限順序。官方內容先在五個大區的第 2～5 星各放一份示範任務（共 20 份）。
- 掉落多兩個選填欄位 `minimumMonsterLevel`、`maximumMonsterLevel`（怪物自己的掉落與地點的掉落都適用），比的是遇到時的怪物等級（含星數加級），不符合的那一筆不擲。
- 遭遇列多一個選填的 `minimumStars`（1～5，沒寫是 1）：目前星數不到就不會遇到那一列。
- 解放任務的擊殺目標可以設最低怪物等級（`minimumMonsterLevel`，比的是遇到時的怪物等級、含星數加級）；不做「限定星數」。示範任務的第 3～5 星用它要求到前一星去打。
- **BREAKING** 禁區四個地點（17～20）變成一般地點：進出不需要鑰匙與通行證、沒有時限，傭兵可以派去，有一般的推薦標籤；移動的 `RESTRICTED`、派遣的 `PLACE_RESTRICTED`、通行證到期後不遇敵、地點條的通行倒數、地點面板的通行證列全部移除。內容檔地點的 `restricted` 與道具的 `key` 欄位移除（出現就載入失敗），世界清單地點的 `restricted`／`keys`／`passExpiresAt`、結算回應的 `areaPassExpiresAt`、背包與勳章所道具的 `key` 移除。鑰匙道具保留（勳章所照舊可換），沒有使用效果與效果說明，改當禁區大區各星解放任務的繳交道具（示範值各 1 把）。
- **BREAKING** 刪掉存通行證的資料表 `character_area_passes`（Flyway `DROP TABLE`；使用者 2026-12-23 同意，只限這張表這一次）。
- 內容後台的大區、遭遇、怪物與地點表單、內容草稿的紀錄、內容試算表都帶上新欄位；大區表單可以逐星編輯解放任務。
- 平衡報告維持照 1 星計算。
- 新增一張玩家狀態表記錄各大區的星數與下一顆星的擊殺進度（Flyway，新增表，不刪任何東西）。
- 冒險地圖與地點條上怎麼顯示星數與解放任務照 EBO-design 2026-12-23 定案的稿（「EBO 設計」AdventureFit v234）：地圖右上的星膠囊、按下一顆鎖著的星打開的解放紙條、地點條的一顆星加數字；來源與數值在 design 的 Design Source。

裁定彙整（docs/superpowers/specs/2026-10-22-wog-remake-rulings.md）：計畫 6 的「21 個地區的推薦等級表」沒有被推翻，仍是 1 星時的建議等級。被推翻的是「禁區鑰匙」那一組——〔設計〕「四把禁區鑰匙都是 21 600 秒」、〔簡化〕「通行證到期後推進只模擬到到期時刻，不自動再扣鑰匙」，以及計畫的 Task 4「禁區鑰匙」各條（`AreaKeys.NeedsKey`、每個禁區恰好一把鑰匙、扣鑰匙前重讀背包、到期前開打的那一場打完）：鑰匙不再開地區、沒有通行證，這些規則整組移除。使用者 2026-12-07 的備忘（.spectra/todos.json「地圖調整」）裡「所有地圖沒有限制、鑰匙改成拿來解放地區」這次一起做；該備忘其餘的（推薦改用戰力、推薦地點清單）不動。

## Capabilities

### New Capabilities

- `region-liberation`: 大區的星數（內容定義、角色的上限與目前星數、切換與結算時機、解放任務的定義／進度／完成、平衡報告固定 1 星）

### Modified Capabilities

- `monster-levels`: 遭遇列多 `minimumStars`、遇到的等級加上星數加級、經驗多乘星數倍率、掉落多怪物等級上下限
- `monster-encounters`: `GET /api/world` 的怪物清單與等級照目前星數回報，大區多回報星數
- `adventure-screen`: 地圖上顯示與切換大區的星數、顯示並完成解放任務，建議等級跟著變；地點條顯示目前星數與可解放的標記；拿掉地點條的通行證那一行、地點面板的通行證列與通行證到期的舞台狀態
- `adventure-catch-up`: 結算不再看通行證（能不能開遭遇、沒在看的時間結算到哪、24 小時上限）
- `battle-pacing`: 「沒有東西可打」不再是因為通行證到期
- `mercenaries`: 傭兵可以派去每個地點
- `companions-screen`: 派遣清單列出每個地點，拿掉巴頓的禁區台詞
- `bag-actions`: 背包道具不再有 `key`
- `bag-screen`: 鑰匙沒有效果列
- `honour`: 兌換清單的道具不再有 `key`
- `honour-screen`: 鑰匙的兌換單沒有效果行
- `content-draft`: 大區（含每顆星的解放任務）、遭遇、怪物與地點的紀錄帶新欄位，地點紀錄沒有 `restricted`、道具紀錄沒有 `key`；內容試算表跟著改
- `admin-console`: 大區（含每顆星的解放任務）、遭遇、怪物與地點表單可以編輯新欄位；地點頁拿掉禁區設定、道具表單的鑰匙分類沒有地點與秒數

## Impact

- Domain：`backend/EndlessBattle.Domain/World`（大區星數與解放任務的定義、遭遇候選與等級、建議等級；移除 `AreaKeys` 與移動的禁區規則）、`Items`（道具沒有 `key`）、`Adventure`（掉落、經驗、結算入口）、`Mercenaries`（傭兵戰鬥照大區星數）、`Missions`（擊殺計數與繳交道具給解放任務重用，任務板本身不變）、`ErrorCodes.cs`
- Application：`backend/EndlessBattle.Application/World`（世界清單、切換星數、完成解放任務）、`Adventure`（結算時追蹤解放任務的擊殺、回應多 `areaStars`）、`Balance`、`Admin/Content`，新增星數的 Repository 介面
- Infrastructure：內容載入與檢查（world、encounters、monsters、items），移除通行證的 Repository、新表的 Repository、scaffold 產生的 model
- Api：`backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs`、`AdventureEndpoints.cs`、`InventoryEndpoints.cs`、`HonourEndpoints.cs`、`Contracts.cs`、`Endpoints/Admin/`，`backend/openapi/` 兩份文件重新產生
- Tests：`backend/EndlessBattle.Tests`（含 `TestContent/`）
- content：`backend/content/world.json`、`items.json`（四把鑰匙拿掉 `key`）（`encounters.json`、`monsters.json` 只多了可選欄位，這次不填值；`missions.json` 不動）
- db：`backend/db/ddl` 新增兩個 migration（刪 `character_area_passes`、建 `character_area_stars`）
- frontend：`frontend/src/api`、`frontend/src/game/world.ts`、`worldMap.ts`、`frontend/src/ui/adventure/AdventureMap.tsx`、地點條、`frontend/src/game/honour.ts`、`bagText.ts`、`companions.ts`、`frontend/src/ui/theme.css`（任務畫面不動）
- admin：`admin/src/content` 的大區、遭遇、怪物、地點、道具表單、`admin/src/report`與 `admin/src/api/schema.ts`
- tools：`tools/content-sheet` 的欄位定義
