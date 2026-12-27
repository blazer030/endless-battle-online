## Why

資訊頁（`/info`）的第四個分頁：機制。職業、怪物、道具三個分頁回答「有什麼」，這一頁回答「怎麼算」——戰鬥一回合怎麼進行、命中與暴擊怎麼比、冒險的節奏與住宿、寵物怎麼養、升級轉職轉生、鍛造的成功率。遊戲畫面本身不寫計算說明（設計規則），這些內容只放在資訊頁。

## What Changes

- 資訊頁上方列多一個分頁「機制」，分五類：戰鬥、冒險、寵物、成長、鍛造，網址 `/info/guide/battle`、`/info/guide/adventure`、`/info/guide/pets`、`/info/guide/growth`、`/info/guide/forge`。
- 每一類是一組說明卡片（電腦兩欄、手機一欄），卡片內容是條列、公式、數值格、表格、步驟與流程。文字與固定的規則數字寫在前端一個資料檔。
- 會跟著內容檔變的數字由後端供應：各星數的等級加成與經驗倍率、解放要打的隻數、旅館房間與費用、住一次的時間、傭兵的條件、熟練度各級的累積點數。新的公開 API `GET /api/public/info/guide`。

## Non-Goals

- 把規則常數全部做成 API：公式與機率（例如命中 70%、鑽孔 8%）寫在前端資料檔，規則改了要一起改這個檔。
- 改任何遊戲規則或內容。
- 搜尋、目錄錨點、分享到單張卡片的網址。
- 職業各自的數值（在職業分頁）、怪物與道具的資料（在各自的分頁）。
- 標題畫面的入口。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `info-page`: 上方列多「機制」分頁；新增機制分頁的五類內容與網址。
- `public-game-data`: 新增資訊頁機制分頁用的公開 API。

## Impact

- 後端：`backend/EndlessBattle.Application`（組資料）、`backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs` 與 `Contracts.cs`、`backend/EndlessBattle.Tests`、`backend/openapi`（產生）。
- 前端：`frontend/src/game/infoPath.ts`、`frontend/src/game`（機制內容的資料檔）、`frontend/src/api`（client、Converter、產生的 `schema.ts`）、`frontend/src/ui/info`（上方列分頁、機制頁與卡片元件）。
- 依賴 `info-page-monsters`、`info-page-items` 先完成（上方列分頁的順序與網址解析接在它們後面）。
- 不涉及資料表、migration、admin、內容檔、內容圖。
