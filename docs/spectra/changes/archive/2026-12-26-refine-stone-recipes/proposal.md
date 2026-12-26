## Why

特殊精鍊石（kind 8～18，共 11 種）現在只能靠異類合成與精鍊寶盒取得。使用者 2026-12-26 決定拿掉異類合成（「我想拿掉這個功能，覺得沒太必要」），並讓特殊精鍊石改用基本精鍊石合成（「改成也用合成的就行了吧？ 材料多一點就好／像鳳凰LV10 就能就是 綠的LV10+紅LV10+黃LV10 這種感覺」）。新的鐵舖畫面（之後的變更 `forge-talk-screen`）要在合成的「精鍊石」分類用等級篩選列出「兩顆往上合」與「基本石合成」，材料的來源要能列出一個以上的配方，所以先把規則與 API 做好。

這個變更只加東西、不拿掉東西：異類合成、`merge-stones`、`merge-cross` 與現有欄位都留到新畫面的變更一起移除，現有鐵舖畫面不用改。

## What Changes

- 內容：`backend/content/recipes.json` 多一段「特殊精鍊石的材料」，每種特殊精鍊石（kind 8～18）列出要用哪幾種基本精鍊石（11 筆，使用者同意的材料表）。
- 規則（Domain）：由精鍊石與上面那段內容產生「精鍊石配方」，兩種：
  - 往上合：兩顆同種、低一級的精鍊石 → 一顆高一級；成功率 100%、不收錢（與現有同類合成結果相同）。
  - 基本石合成：成品同等級的基本精鍊石各 1 顆 → 一顆特殊精鍊石；成功率依材料種數 2／3／4／5 種為 90／80／70／60%；花費＝等級 × 100，成功才收；失敗材料全沒（使用者：「合成可能也會失敗如何？」「然後合成失敗就先全廢掉好了」，數字回覆「可以」）。
- 配方多一個「每次成功的花費」：內容檔的配方維持 1,000，精鍊石配方照上面的規則。合成（`POST /api/forge/synthesize`）改用配方自己的花費，並接受精鍊石配方的 id。
- 新 API `GET /api/forge/stone-recipes`：列出所有精鍊石配方，形狀同配方清單。
- 配方清單與精鍊石配方的成品多帶精鍊石資料（等級、種類、能力範圍）。
- 道具的取得方式多兩項：`recipeIds`（做得出它的所有配方，含精鍊石配方）與 `boxes`（開得出它的精鍊寶盒）。原有的 `recipeId` 不變。
- 精鍊石目錄（`GET /api/forge/refine-stones`）每顆多帶完整的取得方式 `sources`。原有的 `drops` 不變。
- 精鍊寶盒不變。

## Non-Goals

- 不改畫面：現有鐵舖畫面不顯示精鍊石配方，新畫面在 `forge-talk-screen` 做。在那之前玩家看不到也用不到新的合成。
- 不移除異類合成、`POST /api/forge/merge-stones`、`POST /api/forge/merge-cross`、取得方式的 `recipeId`、精鍊石目錄的 `drops`：都在 `forge-talk-screen` 連同舊畫面一起移除。
- 不調整精鍊的數值。特殊精鍊石變得好拿之後，精鍊實質變強，屬於平衡，另外看。
- 不把魔石寶箱列進取得方式（只列精鍊寶盒）。
- 後台與 `tools/content-sheet` 不處理配方（現在也沒有），這次不加。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `forge`: 新增精鍊石配方（往上合、基本石合成）與 `GET /api/forge/stone-recipes`；配方有各自的花費；合成接受精鍊石配方；取得方式多 `recipeIds` 與 `boxes`；精鍊石目錄多 `sources`；配方成品多帶精鍊石資料。

## Impact

- Affected specs: `forge`
- Affected code:
  - Modified:
    - backend/content/recipes.json
    - backend/EndlessBattle.Domain/Items/Recipe.cs
    - backend/EndlessBattle.Domain/Forge/Synthesis.cs
    - backend/EndlessBattle.Domain/World/ItemSources.cs
    - backend/EndlessBattle.Application/Content/IGameContent.cs
    - backend/EndlessBattle.Application/Forge/ForgeListService.cs
    - backend/EndlessBattle.Application/Forge/ForgeService.cs
    - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
    - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
    - backend/EndlessBattle.Api/Endpoints/Contracts.cs
    - backend/EndlessBattle.Tests/TestContent/recipes.json
    - backend/EndlessBattle.Tests/TestContent/items.json
    - backend/openapi/EndlessBattle.Api.json
    - frontend/src/api/schema.ts
  - New:
    - backend/EndlessBattle.Domain/Forge/RefineStoneRecipes.cs
    - backend/EndlessBattle.Tests/Domain/Forge/RefineStoneRecipesTests.cs
  - Removed: (none)
