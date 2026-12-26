## 1. 配方帶自己的花費（結構性，行為不變）

- [x] 1.1 「Recipe 帶自己的花費」：`Recipe` 有 `Cost`，內容載入時每張配方給 1,000；`Synthesis.Check`、`Synthesis.Attempt` 與配方清單的 `costPerAttempt` 都讀 `recipe.Cost`，`Synthesis.CostPerAttempt` 不再被規則使用。行為不變：先跑現有 `SynthesisTests` 與鐵舖 API 測試全綠，改完再跑一次全綠（測試裡引用 `Synthesis.CostPerAttempt` 的地方改成配方的花費）。單獨以結構性變更 commit。

## 2. 精鍊石配方的規則（Domain）

- [x] 2.1 [after: 1.1] 「精鍊石配方由 Domain 的 RefineStoneRecipes 產生」之往上合：先寫失敗測試 `RefineStoneRecipesTests.Merge_recipe_for_every_stone_with_a_lower_level`（用規格「Refine stone recipes」Example 的 `white-1`、`white-2`：得到 `stone-merge-white-2`，材料 `white-1` ×2、成功率 100、花費 0；只有 LV1 與 LV3 的種類沒有往上合），再寫剛好通過的實作。
- [x] 2.2 [after: 2.1] 基本石合成：先寫失敗測試 `RefineStoneRecipesTests.Combination_recipe_uses_one_stone_of_each_kind_at_the_same_level`（Example 的 kind 8＝[1, 6]：`stone-combine-sun-2` 材料 `white-2` ×1、`yellow-2` ×1、成功率 90、花費 200；材料順序照材料表），再以 Theory 補「成功率照材料種數 2／3／4／5 → 90／80／70／60」與「LV10 花費 1,000」，實作讓它們通過。
- [x] 2.3 [after: 2.2] 排序：先寫失敗測試 `RefineStoneRecipesTests.Recipes_are_ordered_by_level_then_kind_with_merge_first`，斷言 Example 表格的五列順序，再實作排序。

## 3. 內容載入

- [x] 3.1 [after: 2.3] 「材料表放在 recipes.json 的 refineStoneCombinations」：內容載入讀 `refineStoneCombinations`（省略視為空），`IGameContent.RefineStoneRecipes` 是 Domain 算出的清單，`IGameContent.FindRecipe(id)` 內容配方與精鍊石配方都找得到、找不到回 null。先寫失敗測試（內容載入測試，用臨時目錄的假內容，不讀 `backend/content`）：給 Example 的精鍊石與材料表，`RefineStoneRecipes` 有那五張、`FindRecipe("stone-combine-sun-2")` 找得到；再實作。
- [x] 3.2 [after: 3.1] 壞的材料表載入失敗：以 Theory 先寫失敗測試，一列一種規格「rejected combinations」的情況（成品種類沒有石頭、同一種類兩筆、少於 2 種、多於 5 種、重複種類、含成品種類、缺某一級的材料石），加上「內容配方 id 以 `stone-merge-`／`stone-combine-` 開頭」，都丟 `GameContentException`；再補檢查。
- [x] 3.3 [after: 3.2] 正式內容與測試內容：`backend/content/recipes.json` 寫入 design.md 表格的 11 筆；`EndlessBattle.Tests/TestContent/` 的 `recipes.json` 與 `items.json` 補一組最小的材料表與需要的測試精鍊石（供第 4、5 組的 API 測試用，不影響現有測試的斷言——先跑現有測試確認）。驗證：現有「正式內容通過載入器」那一條測試綠、全部後端測試綠。

## 4. 合成接受精鍊石配方

- [x] 4.1 [after: 3.3] 「合成直接吃精鍊石配方」之往上合（規格「Synthesizing from a recipe」的 Merging through a refine stone recipe）：先寫失敗的 API 測試（Testcontainers）：背包 5 顆低一級、0 元，`POST /api/forge/synthesize` 帶往上合的配方 id、`attempts` 2 → 剩 1 顆、多 2 顆高一級、`cost` 0；再讓 `ForgeService.SynthesizeAsync` 用 `FindRecipe`。
- [x] 4.2 [after: 4.1] 基本石合成的成敗與收費：以固定亂數先寫失敗的測試——失敗時材料扣掉、不給成品、不收錢（`successes` 0、`cost` 0）；成功時多一顆成品、扣等級 × 100；錢不夠付全部次數時回 400 `NOT_ENOUGH_MONEY` 且什麼都沒扣。Domain 的收費與金錢檢查用 `SynthesisTests` 補單元測試，API 層各留一條。

## 5. 清單與取得方式（API）

- [x] 5.1 [after: 4.2] 「新端點 stone-recipes，不混進 recipes」（規格「Refine stone recipe list」「Recipe list」）：先寫失敗的 API 測試——`GET /api/forge/stone-recipes` 照規格順序列出測試內容的精鍊石配方，基本石合成那筆的 `successRate`、`costPerAttempt`、`requiredMission` null、`result.refine` 的 `level` 與 `kind` 正確，往上合那筆材料數量 2、花費 0；`GET /api/forge/recipes` 沒有任何 id 以 `stone-` 兩個前綴開頭的配方，一般成品的 `result.refine` 是 null；再實作（清單的組裝放 `ForgeListService`，Api 只轉形狀）。
- [x] 5.2 [after: 5.1] 「取得方式加 recipeIds 與 boxes、精鍊石目錄加 sources」之 recipeIds（規格「Item sources」）：先寫失敗的 Domain 測試——同一個成品有兩張內容配方時 `recipeIds` 兩張都在、`recipeId` 是第一張；精鍊石同時有往上合與基本石合成時 `recipeId` 是 null、`recipeIds` 依序是往上合、基本石合成；沒有配方時是空清單；再實作並讓 `ItemSourcesResponse` 帶出。
- [x] 5.3 [after: 5.2] boxes：先寫失敗的 Domain 測試——等級與精鍊寶盒相同的精鍊石 `boxes` 有那個寶盒（`itemId`、`name`、給它的第一個勳章兌換 id），等級不同的精鍊石與非精鍊石是空清單，沒有兌換給的寶盒 `honour` 是 null；再實作。
- [x] 5.4 [after: 5.3] 精鍊石目錄（規格「Refine stone catalogue」）：先寫失敗的 API 測試——`GET /api/forge/refine-stones` 每顆有 `sources`，`sources.drops` 與 `drops` 相同，有往上合的石頭 `sources.recipeIds` 含那張配方；再實作。

## 6. 產生檔與收尾

- [x] 6.1 [after: 5.4] 產生檔是最新的：`dotnet build` 產生 `backend/openapi/EndlessBattle.Api.json`，`cd frontend && pnpm generate:api` 產生 `schema.ts`；前端只補型別檢查需要的測試假資料欄位（`recipeIds`、`boxes`、`result.refine`、精鍊石的 `sources`），不改畫面行為。驗證：`cd frontend && pnpm check` 通過、現有鐵舖畫面的測試斷言沒有改。
- [x] 6.2 [after: 6.1] `./scripts/check.sh` exit code 0。
