開工前先確認 `forge-talk-screen` 已封存，並讀 `design.md` 的 Decisions 與 Implementation Contract。每一組結束時 `cd backend && dotnet build`、相關後端測試、`cd frontend && pnpm check` 都要通過。

## 1. 確認前置

- [ ] 1.1 確認沒有畫面還在用要移除的東西（design「在 forge-talk-screen 封存之後才做」）：`grep -rn "mergeStones\|mergeCrossStones\|\.recipeId\b" frontend/src/ui frontend/src/game` 只剩測試替身（`App.test.tsx`、`useAdventureLoop.test.tsx` 的假 client）、`itemSources.ts` 的 `hasNoSource` 與 `forge.ts` 的型別；精鍊石目錄頂層的 `drops` 沒有畫面在讀（只讀 `sources.drops`）。有其他使用者就停下回報主 session，不自行改畫面。

## 2. 移除兩條合成路由

- [ ] 2.1 [after: 1.1] 移除 `POST /api/forge/merge-stones` 與 `POST /api/forge/merge-cross`（forge 規格移除「Merging refine stones of one kind」「Merging refine stones of two kinds」；design「先拿路由，再拿欄位，各自一個 commit」）：先刪掉 `ForgeEndpointsTests`、`ForgeServiceTests` 裡這兩條路由的測試與 `StoneMergeTests.cs`；有測試拿合成當前置步驟的，改成直接把石頭放進背包或走 `synthesize`。再刪 `ForgeEndpoints.cs` 的兩條路由、`Contracts.cs` 的請求與回應型別、`ForgeService` 的兩個用例、`backend/EndlessBattle.Domain/Forge/StoneMerge.cs`。驗證：`dotnet build` 無警告，`dotnet test --filter-class "*ForgeEndpointsTests"`、`"*ForgeServiceTests"` 通過，`backend/openapi/EndlessBattle.Api.json` 沒有這兩個路徑。
- [ ] 2.2 [after: 2.1] 移除錯誤代碼 `CANNOT_MERGE`（design「錯誤代碼只移除 CANNOT_MERGE」）：`ErrorCodes.CannotMerge` 與前端 `frontend/src/game/inventory.ts` 錯誤文字表的 `CANNOT_MERGE` 一列；`NOT_REFINE_STONE`、`INVALID_QUANTITY` 保留。驗證：`grep -rn "CannotMerge\|CANNOT_MERGE" backend frontend/src` 排除 `bin`、`obj` 後沒有結果，後端 build 與前端 `pnpm check` 通過。
- [ ] 2.3 [after: 2.1] 前端 client 跟著移除：`cd frontend && pnpm generate:api` 重新產生 `schema.ts`；刪掉 `client.ts` 的 `mergeStones`、`mergeCrossStones` 與 `client.test.ts` 對應的測試、`forgeData.ts` 只給這兩條路由用的轉換與 `forgeData.test.ts` 對應的測試、`frontend/src/game/forge.ts` 只給它們用的型別、`App.test.tsx` 與 `useAdventureLoop.test.tsx` 假 client 上的兩個方法；`frontend/src/game/infoGuidePage.ts` 開頭註解列的規則來源拿掉 `StoneMerge`（機制文字不變）。驗證：`pnpm check` 通過。

## 3. 取得方式拿掉 recipeId

- [ ] 3.1 [after: 2.3] 「沒有取得方式」看 `recipeIds` 與 `boxes`（design「「沒有取得方式」改看 recipeIds」；forge「Item sources」對沒有來源的定義）：`hasNoSource` 若還在看 `recipeId`，先在 `itemSources.test.ts` 寫失敗測試——只有精鍊石配方做得出來的石頭（`recipeIds` 不是空的）不算沒有來源、只有精鍊寶盒開得出來的石頭（`boxes` 不是空的）不算沒有來源——再改實作。已經在 `forge-talk-screen` 改掉就只確認測試存在。
- [ ] 3.2 [after: 3.1] 後端取得方式不回 `recipeId`（forge「Item sources」）：先改 `ItemSourcesTests`（斷言改成只看 `RecipeIds`，照規格例表）與 `ForgeEndpointsTests` 裡讀 `recipeId` 的斷言，加一條 API 測試對應 Scenario「No single recipe field」（回應的 `sources` 有 `recipeIds`、沒有 `recipeId`）；再從 `backend/EndlessBattle.Domain/World/ItemSources.cs` 與 `Contracts.cs` 的 `ItemSourcesResponse` 拿掉 `RecipeId`。驗證：`dotnet test --filter-class "*ItemSourcesTests"`、`"*ForgeEndpointsTests"` 通過。
- [ ] 3.3 [after: 3.2] 前端跟著拿掉：`pnpm generate:api`；`forgeData.ts` 的取得方式轉換、`forge.ts` 的 `ItemSources` 型別與所有測試資料裡的 `recipeId` 拿掉。驗證：`grep -rn "recipeId" frontend/src/api/forgeData.ts frontend/src/game/forge.ts frontend/src/game/itemSources.ts` 只剩配方自己的 id 與 `synthesize` 的參數，`pnpm check` 通過。

## 4. 精鍊石目錄拿掉 drops

- [ ] 4.1 [after: 3.3] `GET /api/forge/refine-stones` 每顆石頭不回頂層的 `drops`（forge「Refine stone catalogue」）：先改 `ForgeEndpointsTests` 的目錄測試——有掉落地點的石頭 `sources.drops` 有那一筆、不掉落的石頭 `sources.drops` 是空的、兩者都沒有頂層 `drops` 欄位——再改回應型別與組裝。接著 `pnpm generate:api`，`forgeData.ts` 的目錄轉換與 `forge.ts` 的目錄型別拿掉 `drops`，`forgeData.test.ts` 跟著改。驗證：後端目錄測試與前端 `pnpm check` 通過。

## 5. 驗證

- [ ] 5.1 [after: 2.2, 4.1] 實機確認：啟動 api 與 web，用測試帳號在鐵舖走一遍——精鍊石分類用 `stone-merge-…` 配方合成一次、用 `stone-combine-…` 配方合成一次、精鍊頁沒有石頭時列出目錄與來源（掉落、配方1／配方2、精鍊寶盒）、配方頁材料的來源——確認跟移除前一樣；瀏覽器的網路紀錄裡沒有對 `merge-stones`、`merge-cross` 的請求，console 沒有轉換錯誤。把看到的結果回報主 session。
- [ ] 5.2 [after: 5.1] design 的 Implementation Contract 那條 grep 沒有結果，`./scripts/check.sh` exit code 0。
