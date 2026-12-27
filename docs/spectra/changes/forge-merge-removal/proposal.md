## Why

精鍊石的合成已經統一成精鍊石配方（`stone-merge-…`、`stone-combine-…`，走 `POST /api/forge/synthesize`），異類合成也決定從遊戲拿掉。`forge-talk-screen` 換上新的鐵舖畫面之後，前端不再呼叫 `merge-stones`、`merge-cross`，也不再讀取得方式的 `recipeId` 與精鍊石目錄的 `drops`；這些 API、欄位與規則留在後端只是沒人用的程式與規格。

## What Changes

- **BREAKING** 移除 `POST /api/forge/merge-stones`（同類合成）。同樣的結果用精鍊石配方 `stone-merge-<itemId>` 經 `POST /api/forge/synthesize` 取得（2 顆低一級、100%、0 元）。
- **BREAKING** 移除 `POST /api/forge/merge-cross`（異類合成）。這條規則從遊戲拿掉，沒有替代。
- **BREAKING** 道具取得方式拿掉 `recipeId`，只留 `recipeIds`（做得出它的所有配方）。
- **BREAKING** 精鍊石目錄 `GET /api/forge/refine-stones` 每顆石頭拿掉 `drops`，只留 `sources`（裡面有同一份 `drops`）。
- Domain 的 `StoneMerge`（同類與異類的檢查與抽選）、Application 的對應用例、Api 的路由與請求／回應型別、錯誤代碼 `CANNOT_MERGE` 一併移除；`NOT_REFINE_STONE`、`INVALID_QUANTITY` 其他規則還在用，保留。
- 重新產生 OpenAPI 文件與 `frontend/src/api/schema.ts`；前端 client 的 `mergeStones`、`mergeCrossStones` 方法、相關型別與轉換、取得方式的 `recipeId` 欄位、`CANNOT_MERGE` 的文字一併移除，「沒有取得方式」改看 `recipeIds` 是否為空。
- 資料庫不動：兩種合成都只增減背包數量，沒有自己的資料表或欄位。

## Non-Goals (optional)

- 不改精鍊石配方的規則（材料、成功率、花費、順序）與 `POST /api/forge/synthesize`。
- 不改鐵舖畫面；畫面在 `forge-talk-screen` 已經不用這些 API 與欄位。
- 不改公開資訊頁的取得方式（`/api/info/...` 用另一組型別，沒有 `recipeId`）。
- 不改內容檔；精鍊石的組合（combinations）照舊。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `forge`: 移除「Merging refine stones of one kind」「Merging refine stones of two kinds」；「Item sources」拿掉 `recipeId`；「Refine stone catalogue」拿掉每顆石頭的 `drops`。

## Impact

- Affected specs: `forge`
- Affected code:
  - Removed:
    - backend/EndlessBattle.Domain/Forge/StoneMerge.cs
    - backend/EndlessBattle.Tests/Domain/Forge/StoneMergeTests.cs
  - Modified:
    - backend/EndlessBattle.Domain/ErrorCodes.cs
    - backend/EndlessBattle.Domain（取得方式 `ItemSources` 的 `RecipeId`）
    - backend/EndlessBattle.Application/Forge/ForgeService.cs
    - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
    - backend/EndlessBattle.Api/Endpoints/Contracts.cs
    - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
    - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
    - backend/EndlessBattle.Tests/Domain/World/ItemSourcesTests.cs
    - backend/openapi/EndlessBattle.Api.json（產生檔）
    - frontend/src/api/schema.ts（產生檔）
    - frontend/src/api/client.ts
    - frontend/src/api/client.test.ts
    - frontend/src/api/forgeData.ts
    - frontend/src/api/forgeData.test.ts
    - frontend/src/game/forge.ts
    - frontend/src/game/itemSources.ts
    - frontend/src/game/itemSources.test.ts
    - frontend/src/game/inventory.ts
    - frontend/src/game/infoGuidePage.ts（只改註解裡列的規則來源）
    - frontend/src/ui/App.test.tsx
    - frontend/src/ui/useAdventureLoop.test.tsx
- 前置：`forge-talk-screen` 要先封存；在那之前舊鐵舖畫面還在呼叫這些 API。
- 機制成品「EBO 遊戲機制」若有寫到同類合成的 API 或異類合成，由主 session 在封存後更新。
