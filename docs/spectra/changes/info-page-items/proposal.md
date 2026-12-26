## Why

資訊頁（`/info`）的第三個分頁：道具。使用者 2026-12-26 要的是「道具」可查，EBO 整理成：分類篩選＋搜尋、能力、裝備條件、價格、哪裡掉、哪裡賣、怎麼合成；公開範圍是「現有完成的就好」。內容裡有 2999 件道具，其中大部分目前拿不到也用不到，全部列出來只會讓玩家找不到東西。

## What Changes

- 資訊頁上方列多一個分頁「道具」，網址 `/info/items`。
- 道具清單：上排選取得方式（全部、商店、掉落、配方、勳章所），下排選分類（武器、頭部、身體、手部、腳部、飾品、消耗品、魔石、精鍊石、材料、勳章、鑰匙，各帶件數）；可用名稱搜尋（跨分類）；一次列 60 件，按「再顯示 N 件」往下加。每件顯示圖、名稱與能力標籤；沒有能力的寫取得方式。
- 道具明細（`/info/items/<道具 id>`）：沿用明細視窗（電腦寬 820、手機整頁）。能力、魔石孔與精鍊上限、裝備條件、附帶技能、取得方式（商店、怪物掉落、地點掉落、配方、勳章所、寶箱）、可以做成的東西。
- 明細之間可以互連：配方材料、勳章所的代價、可以做成的成品點了換成那件道具；怪物掉落點了換成那隻怪物的明細；地點掉落點了到怪物分頁的那個大區。怪物明細的掉落列（`info-page-monsters` 做的）也改成可以點到道具。
- 只列「拿得到的」加上「配方要用、勳章所要收」的道具；列出來卻沒有取得方式的照實寫「目前沒有取得方式」，只在未公開地區掉的寫「尚未開放的地區」。
- 新的公開 API `GET /api/public/info/items`。

## Non-Goals

- 機制分頁（另一個變更）。
- 其餘不在公開範圍的道具（目前約兩千件）不出現，也不能用網址直接開。
- 道具圖：沿用現有內容圖（`items` 類目前 187 張），沒有圖的用佔位圖；不在這次產圖。
- 排序切換、依能力數值篩選、比較道具。
- 玩家自己有沒有這件道具、商店等級解鎖了沒：資訊頁不登入。
- 魔石簡化（`magic-stone-simplification`）會改魔石的內容；這一頁照當下的內容顯示，不為它另做處理。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `info-page`: 上方列多「道具」分頁；新增道具清單與道具明細；網址規則擴充到 `/info/items`；明細視窗可以跨分頁互連；怪物明細的掉落列可以點。
- `public-game-data`: 新增資訊頁道具分頁的公開 API。

## Impact

- 後端：`backend/EndlessBattle.Application`（新的資訊頁道具資料整理，重用 `backend/EndlessBattle.Domain/World/ItemSources.cs` 的來源算法、`backend/EndlessBattle.Domain/Forge/RefineStoneRecipes.cs`、`backend/EndlessBattle.Domain/Economy/Shop.cs`）、`backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs` 與 `Contracts.cs`、`backend/EndlessBattle.Tests`、`backend/openapi`（產生）。
- 前端：`frontend/src/game/infoPath.ts`、`frontend/src/api`（client、Converter、產生的 `schema.ts`）、`frontend/src/game`（道具資料整理）、`frontend/src/ui/info`（上方列分頁、道具清單、道具明細、怪物明細的掉落列、明細視窗的互連）。
- 依賴 `info-page-monsters`（怪物分頁、怪物資料、掉落分母的公開函式）先完成。
- 不涉及資料表、migration、admin、內容檔、內容圖清單。
