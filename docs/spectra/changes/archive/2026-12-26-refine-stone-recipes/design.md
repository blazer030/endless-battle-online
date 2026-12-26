## Context

鐵舖現在有兩種精鍊石合成：同類（兩顆→高一級，`POST /api/forge/merge-stones`）與異類（兩種同級→低一級隨機，`POST /api/forge/merge-cross`）。特殊精鍊石（kind 8～18）只能靠異類合成與精鍊寶盒（勳章所兌換，只有 LV3）取得。配方（`backend/content/recipes.json`，167 張）一律每次成功收 1,000，寫死在 `Synthesis.CostPerAttempt`；道具的取得方式 `ItemSources` 只帶第一張配方的 id；精鍊石目錄每顆只回掉落地點。

使用者 2026-12-26 在設計 session 定案（原話見 proposal）：拿掉異類合成；特殊精鍊石用基本精鍊石合成，會失敗、失敗材料全沒；合成的精鍊石分類用等級篩選，同時列往上合與基本石合成；材料的來源寫「配方」，有兩種就「配方1」「配方2」。

新鐵舖畫面（`forge-talk-screen`，還沒提案）要靠這些資料。這個變更先做規則與 API，只加不減，現有畫面不動。

硬規則：
- 遊戲內容只放 `backend/content/*.json`：材料表放 `recipes.json`；測試用 `EndlessBattle.Tests/TestContent/`，測試不讀正式內容。
- 遊戲規則只寫在 Domain：配方怎麼產生、成功率、花費都在 Domain；Api 只轉換形狀。
- `backend/openapi/*.json` 與 `frontend/src/api/schema.ts` 是產生檔：`dotnet build` 與 `pnpm generate:api` 產生，不手改。
- 資料表、scaffold 產生檔、admin 路由：不涉及（沒有新的玩家狀態）。

## Goals / Non-Goals

**Goals:**

- 精鍊石配方由內容的 11 筆材料表與精鍊石本身推出來，不把 110＋張配方一張張寫進內容。
- 往上合與基本石合成都走現有的合成流程（`POST /api/forge/synthesize`），不另開端點做動作。
- 新畫面需要的資料都有：精鍊石配方清單、每張配方的花費、成品的精鍊石資料、多張配方的來源、精鍊寶盒來源。
- 現有畫面與現有 API 的回應不變（只多欄位）。

**Non-Goals:**

- 不改畫面、不移除異類合成與 `merge-stones`／`merge-cross`、不移除 `recipeId` 與精鍊石目錄的 `drops`：留給 `forge-talk-screen`。
- 不調精鍊數值；不把魔石寶箱列進取得方式；後台與 `tools/content-sheet` 不處理配方。

## Decisions

### 材料表放在 recipes.json 的 refineStoneCombinations

`recipes.json` 多一個頂層清單 `refineStoneCombinations`，每筆 `{"resultKind": 8, "materialKinds": [1, 6]}`；省略視為空清單。不另開內容檔：它就是配方的一部分，後台與 `tools/content-sheet` 現在都不讀 `recipes.json`，放這裡不用動它們。

正式內容寫入這 11 筆（使用者同意的材料表；kind：1 白、2 黑、3 藍、4 綠、5 紅、6 黃、7 紫）：

| resultKind | 名稱 | materialKinds | 成功率 |
| --- | --- | --- | --- |
| 8 | 白陽 | 1, 6 | 90 |
| 9 | 火粹 | 2, 7 | 90 |
| 10 | 蔚藍 | 5, 7 | 90 |
| 11 | 海源 | 3, 6 | 90 |
| 12 | 毒沉 | 1, 2, 4 | 80 |
| 13 | 紅蓮 | 3, 5, 6 | 80 |
| 14 | 詠春 | 1, 7, 6 | 80 |
| 15 | 非道 | 5, 2, 7 | 80 |
| 16 | 光明 | 2, 5, 1, 7 | 70 |
| 17 | 黑暗 | 1, 3, 2, 6 | 70 |
| 18 | 鳳凰 | 1, 2, 7, 6, 4 | 60 |

不採用「110 張直接寫進 recipes.json」：改一個成功率或花費要改 10 張，也沒辦法表達「往上合」這種每顆都有的配方。

### 精鍊石配方由 Domain 的 RefineStoneRecipes 產生

`EndlessBattle.Domain/Forge/RefineStoneRecipes.cs` 提供一個純函式：給所有道具與材料表，回傳精鍊石配方清單（`Recipe`，照規格的順序）。成功率（依材料種數 90／80／70／60）、花費（等級 × 100）、往上合（2 顆、100%、0 元）的常數都在這裡。內容載入時算一次，放在 `IGameContent.RefineStoneRecipes`；`IGameContent` 另提供 `FindRecipe(id)`（內容配方與精鍊石配方都找，找不到回 null），合成與來源計算都用它。

材料表的檢查（規格「Refine stone recipes」最後一段）在內容載入時做，壞的內容載入失敗。

配方 id 用成品道具 id 組成：`stone-merge-<成品 id>`、`stone-combine-<成品 id>`。內容配方不得用這兩個前綴（載入時擋），所以兩邊不會撞。

### Recipe 帶自己的花費

`Recipe` 多 `Cost`（每次成功收的錢）。內容配方不寫這個欄位，載入時給 1,000（原本的 `Synthesis.CostPerAttempt` 搬到載入端當內容配方的預設值）；`Synthesis.Check`（金錢檢查）與 `Synthesis.Attempt`（收費）改讀 `recipe.Cost`；配方清單的 `costPerAttempt` 回 `recipe.Cost`。內容檔暫不開放個別配方自訂花費——沒有需求。

先做結構性變更（把常數換成 `recipe.Cost`、值仍是 1,000，行為不變），再加精鍊石配方。

### 合成直接吃精鍊石配方

`ForgeService.SynthesizeAsync` 用 `FindRecipe` 找配方，其餘流程不變：材料每次都扣、成功才收錢、成功才給成品、背包檢查照成品類別（精鍊石格）。往上合因此等於現有同類合成的結果（2 顆換 1 顆、不收錢），只是走合成的回應形狀。

`merge-stones` 與 `merge-cross` 原樣保留到 `forge-talk-screen`。

### 取得方式加 recipeIds 與 boxes、精鍊石目錄加 sources

`ItemSources` 多 `RecipeIds`（內容配方在前，再來往上合、基本石合成）與 `Boxes`（等級相同的精鍊寶盒，各帶第一個給它的勳章兌換 id）。`RecipeId` 維持原意（第一張內容配方），現有畫面照用。`GET /api/forge/refine-stones` 每顆多 `sources`，`drops` 保留。

`boxes` 的每一筆：`itemId`、`name`、`honour`（`{exchangeId}` 或 null）。新畫面的來源按鈕「勳章所〔精鍊寶盒〕種類隨機」用它跳到勳章所那一筆兌換。

### 新端點 stone-recipes，不混進 recipes

`GET /api/forge/stone-recipes` 回 `{recipes: [...]}`，每筆與 `GET /api/forge/recipes` 的配方同形狀。分開的理由：現有畫面的配方頁照成品類別分頁，混進去會讓精鍊石配方掉進「其他」；新畫面的精鍊石分類也只要這一批。兩個清單的成品都多 `refine`（精鍊石才有值：`level`、`kind`、`refineRanges`），新畫面用它做等級篩選與顯示能力。

## Implementation Contract

**行為**

- 內容載入後，`IGameContent.RefineStoneRecipes` 是規格「Refine stone recipes」描述的清單；正式內容下是 162 張往上合（18 種 × LV2～10）＋110 張基本石合成（11 種 × LV1～10）——這兩個數字是由內容推算的估計，實作時以 API 回應的筆數確認，不寫進測試。
- `POST /api/forge/synthesize` 接受精鍊石配方 id，花費照配方；內容配方的行為與回應不變。
- `GET /api/forge/stone-recipes` 新增；`GET /api/forge/recipes` 不含精鍊石配方，每筆的 `result` 多 `refine`。
- 所有帶 `sources` 的回應多 `recipeIds`、`boxes`；`GET /api/forge/refine-stones` 每顆多 `sources`。

**資料形狀**

- `recipes.json`：`{"recipes": [...], "refineStoneCombinations": [{"resultKind": 8, "materialKinds": [1, 6]}]}`。
- `Recipe`：多 `Cost`（long 或與 `Character.Money` 同型別）。
- `ItemSourcesResponse`：`{drops, shop, honour, recipeId, recipeIds: string[], boxes: [{itemId, name, honour: {exchangeId} | null}]}`。
- `RecipeResultResponse`：多 `refine: {level, kind, refineRanges} | null`。
- `RefineStoneResponse`：多 `sources: ItemSourcesResponse`。
- `GET /api/forge/stone-recipes` → `{recipes: RecipeResponse[]}`。

**失敗**

- 材料表有問題或內容配方用了保留前綴：內容載入丟 `GameContentException`，API 起不來。
- 合成的原因代碼不變（`RECIPE_UNKNOWN`、`MISSION_INCOMPLETE`、`INVALID_QUANTITY`、`MISSING_MATERIALS`、`NOT_ENOUGH_MONEY`、`BAG_FULL`）；不加新代碼。

**驗收**

- 規格每個 scenario 有對應的測試（Domain 單元測試或 Testcontainers 的 API 測試），測試內容用 `TestContent/`，不讀 `backend/content`。
- `./scripts/check.sh` exit 0（含 OpenAPI 與 `schema.ts` 是最新的）。
- 主 session 驗收時用實機 API 確認：`GET /api/forge/stone-recipes` 有資料、用一張往上合與一張基本石合成各合成一次。

**範圍**

- 在內：Domain、Application、Infrastructure（內容載入）、Api、Tests、`backend/content/recipes.json`、產生檔。前端只重新產生 `schema.ts`，以及為了型別檢查通過而補的測試假資料欄位（`frontend/src/test/fixtures.ts`、`frontend/src/ui/forge/testing.ts` 這類）；不改任何畫面行為。
- 不在內：`frontend/src/ui`、`frontend/src/game` 的行為、admin、`tools/content-sheet`、移除任何現有端點或欄位。

## Risks / Trade-offs

- [新合成在新畫面上線前玩家用不到，但 API 已經能呼叫] → 可接受：單人遊戲、規則本來就要上；`forge-talk-screen` 緊接著做。
- [特殊精鍊石變得好拿，精鍊實質變強] → 屬於平衡，另有人負責；這次不調數值，已寫在 Non-Goals。
- [正式內容有某個基本精鍊石缺某一級，載入會失敗] → 提案前已查：18 種各有 LV1～10 共 180 顆；載入檢查會在有人改壞時擋下。
- [`recipeId` 與 `recipeIds`、`drops` 與 `sources.drops` 暫時重複] → expand 階段刻意保留，`forge-talk-screen` 移除舊欄位。
- [前端測試假資料因新必填欄位而型別不過] → 任務裡明列補假資料，不改畫面。

## Open Questions

- 基本石合成的成功率與花費（90／80／70／60%、等級 × 100）使用者已回「可以」；數字集中在 `RefineStoneRecipes`，之後要調只改一處。
