## Why

練過頭的地區沒有回去的理由，而第一輪就能把全地圖打完之後也沒有往上的目標。使用者在 2026-12-22～23 決定加入「地區解放」：每個大區有 1～5 星，解完解放任務就能把上限往上開，星數愈高該大區的怪物等級愈高、經驗與掉落愈多，打不贏可以調回去。

## What Changes

- 每個大區（`world.json` 的 `areas`）每位角色各記兩個數字：已解放的星數上限與目前選的星數，初始都是 1 星。
- 大區在內容檔多一份 `stars`（每顆星的怪物加級與經驗倍率）。選的星數讓該大區所有地點的怪物等級＝遭遇列擲出的等級＋加級，經驗再乘該星的倍率；金錢與其他數值照既有的等級放大規則跟著變大。
- 星數在冒險畫面的地圖上調整，時機與結算跟換地點相同：先把到現在為止的時間用原本的星數結算，再換成新的星數；離線補算用離開時選的星數。新增 `PUT /api/world/areas/{areaId}/stars`。
- `GET /api/world` 每個大區多回報星數（目前、上限、每顆星的加級與倍率），地點的建議等級、推薦標籤與怪物清單都照目前選的星數回報。
- 解放任務：一般任務多一個選填的 `liberation`（哪個大區、第幾星），完成後該大區的上限開到那一星；同一大區要照順序，各大區之間不限順序。官方內容先放 20 個示範任務（5 個大區 × 第 2～5 星）。
- 掉落多兩個選填欄位 `minimumMonsterLevel`、`maximumMonsterLevel`（怪物自己的掉落與地點的掉落都適用），比的是遇到時的怪物等級（含星數加級），不符合的那一筆不擲。
- 遭遇列多一個選填的 `minimumStars`（1～5，沒寫是 1）：目前星數不到就不會遇到那一列。
- 內容後台的大區、遭遇、怪物與地點表單、內容草稿的紀錄、內容試算表都帶上新欄位。
- 平衡報告維持照 1 星計算。
- 新增一張玩家狀態表記錄各大區的星數（Flyway，新增表，不刪任何東西）。
- 冒險地圖與任務單上怎麼顯示星數由 EBO-design 另外出稿；這份提案先定資料與行為，視覺數值等稿到了再用 ingest 補。

裁定彙整（docs/superpowers/specs/2026-10-22-wog-remake-rulings.md）沒有被推翻的條目：計畫 6 的「21 個地區的推薦等級表」仍是 1 星時的建議等級。使用者 2026-12-07 的備忘（.spectra/todos.json「地圖調整」）裡「鑰匙改成拿來解放地區」的想法，改成 2026-12-22 決定的「解放任務」；鑰匙與禁區這次不動。

## Capabilities

### New Capabilities

- `region-liberation`: 大區的星數（內容定義、角色的上限與目前星數、切換與結算時機、解放任務、平衡報告固定 1 星）

### Modified Capabilities

- `monster-levels`: 遭遇列多 `minimumStars`、遇到的等級加上星數加級、經驗多乘星數倍率、掉落多怪物等級上下限
- `monster-encounters`: `GET /api/world` 的怪物清單與等級照目前星數回報，大區多回報星數
- `adventure-screen`: 地圖上顯示與切換大區的星數，建議等級跟著變
- `missions`: 解放任務的接取條件、完成時開放星數、任務板與完成回應多 `liberation`
- `missions-screen`: 任務單與完成回饋顯示解放的大區與星數
- `content-draft`: 大區、遭遇、怪物與地點的紀錄帶新欄位；內容試算表帶新欄位
- `admin-console`: 大區、遭遇、怪物與地點表單可以編輯新欄位

## Impact

- Domain：`backend/EndlessBattle.Domain/World`（大區星數定義、遭遇候選與等級、建議等級）、`Adventure`（掉落、經驗、結算入口）、`Mercenaries`（傭兵戰鬥照大區星數）、`Missions`（解放任務的條件與完成）、`ErrorCodes.cs`
- Application：`backend/EndlessBattle.Application/World`（世界清單、切換星數）、`Adventure`、`Missions`、`Balance`、`Admin/Content`，新增星數的 Repository 介面
- Infrastructure：內容載入與檢查（world、encounters、monsters、missions）、新表的 Repository、scaffold 產生的 model
- Api：`backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs`、`MissionEndpoints.cs`、`Contracts.cs`、`Endpoints/Admin/`，`backend/openapi/` 兩份文件重新產生
- Tests：`backend/EndlessBattle.Tests`（含 `TestContent/`）
- content：`backend/content/world.json`、`missions.json`（`encounters.json`、`monsters.json` 只多了可選欄位，這次不填值）
- db：`backend/db/ddl` 新增一個 migration
- frontend：`frontend/src/api`、`frontend/src/game/world.ts`、`worldMap.ts`、`missions.ts`、`frontend/src/ui/adventure/AdventureMap.tsx`、任務畫面
- admin：`admin/src/content` 的大區、遭遇、怪物、地點表單與 `admin/src/api/schema.ts`
- tools：`tools/content-sheet` 的欄位定義
