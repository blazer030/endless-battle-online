## Why

公開的遊戲資訊頁（`/info`）已經有職業分頁，這是第二個分頁：怪物。使用者 2026-12-26 要的內容是「怪物(含能力、掉落物)」，公開範圍是「現有完成的就好，掉落可以寫機率」。四個大區 173 隻怪物都已重做完，可以公開；禁區還沒重做，整區不出現。

## What Changes

- 資訊頁上方列多一個分頁「怪物」，網址 `/info/monsters`。
- 怪物清單：上方選大區（四個）與星數（1～5）、可用名稱搜尋；依地點分區，每區標題列是該地點的戰鬥背景、名稱、等級範圍與分區名稱，下面是怪物卡片（圖、名稱、等級、屬性，稀有怪有標記）。
- 怪物明細（`/info/monsters/<怪物 id>`）：跟職業明細同一種蓋在清單上的視窗（電腦寬 960、手機整頁）。上半部是地點的戰鬥背景與怪物圖，下面是名稱、屬性、出現地點、技能（名稱、發動率、效果），以及能力（選的星數下的等級範圍與十項能力、經驗、金錢的最低～最高）與掉落（怪物自己的加上地點的，寫機率）。
- 新的公開 API `GET /api/public/info/monsters`：四個大區的地點與怪物，每隻怪物在每個星數下的等級、能力、經驗、金錢與技能都由後端照遊戲規則算好。
- 掉落機率的分母由 Domain 提供同一個算法，資訊頁與實際掉落用同一份。

## Non-Goals

- 道具分頁與機制分頁（各自一個變更）。掉落列在這次只顯示名稱、圖與機率，不能點；道具分頁做好後才連過去。
- 禁區的地點與怪物。
- 怪物的命中、迴避、暴擊等戰鬥值、解放任務、寵物捕捉資訊——稿上沒有。
- 玩家自己的進度（哪些星數已解放）：資訊頁不登入，五個星數都列。
- 標題畫面的入口（使用者先前說先不要放）。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `info-page`: 上方列多「怪物」分頁；新增怪物清單與怪物明細；網址規則擴充到 `/info/monsters`。
- `public-game-data`: 新增資訊頁怪物分頁的公開 API。

## Impact

- 後端：`backend/EndlessBattle.Domain/Adventure/DropRoller.cs`（公開分母算法）、`backend/EndlessBattle.Application`（新的資訊頁怪物資料整理）、`backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs` 與 `Contracts.cs`、`backend/EndlessBattle.Tests`、`backend/openapi`（產生）。
- 前端：`frontend/src/game/infoPath.ts`（網址）、`frontend/src/api`（client、Converter、產生的 `schema.ts`）、`frontend/src/game`（怪物資料整理）、`frontend/src/ui/info`（上方列分頁、怪物清單、怪物明細；`InfoWindow` 沿用）。
- 內容圖用現有的 `monsters`、`battlefields`、`items` 三類，不新增圖。
- 不涉及資料表、migration、admin、內容檔。
