## Context

精鍊石原本有兩條專用的合成路徑：同類合成（`POST /api/forge/merge-stones`，2 顆換高一級 1 顆）與異類合成（`POST /api/forge/merge-cross`，兩種各 1 顆換低一級的隨機一顆）。`refine-stone-recipes` 之後，同類合成已經是精鍊石配方 `stone-merge-<itemId>`，跟其他配方一樣走 `POST /api/forge/synthesize`；使用者決定異類合成整個拿掉。`forge-talk-screen` 把鐵舖換成新畫面後，前端不再用這兩條路由，也不再讀取得方式的 `recipeId`（改讀 `recipeIds`）與精鍊石目錄每顆石頭的 `drops`（改讀 `sources.drops`）。

這個變更把沒人用的部分從後端、API 文件與前端 client 拿掉。規則都在 `backend/EndlessBattle.Domain/Forge/StoneMerge.cs`，用例在 `ForgeService`，路由在 `ForgeEndpoints.cs`。

## Goals / Non-Goals

**Goals:**

- 後端沒有 `merge-stones`、`merge-cross` 兩條路由，也沒有 `StoneMerge` 規則。
- 取得方式只回 `recipeIds`；精鍊石目錄每顆石頭只回 `sources`。
- OpenAPI 文件、`schema.ts`、前端 client 與型別跟著一致，`check.sh` 通過。

**Non-Goals:**

- 精鍊石配方的規則與 `synthesize` 不動。
- 鐵舖畫面不動。
- 內容檔、資料庫不動。

## Decisions

### 在 forge-talk-screen 封存之後才做

舊鐵舖畫面還在呼叫這兩條路由、讀這兩個欄位。先移除就得去改一個馬上要刪的畫面。所以這個變更排在 `forge-talk-screen` 封存之後；開工時先 grep 確認 `frontend/src/ui` 與 `frontend/src/game` 已經沒有使用者（除了 `itemSources.ts` 的 `hasNoSource`，見下一條），有的話停下回報。

### 「沒有取得方式」改看 recipeIds

`frontend/src/game/itemSources.ts` 的 `hasNoSource` 現在看 `recipeId === null`。只做得出來自精鍊石配方的石頭 `recipeId` 是 null、`recipeIds` 不是空的，所以這個判斷本來就該看 `recipeIds`；若 `forge-talk-screen` 已經改掉就不用再動，還沒改就在這裡改成看 `recipeIds` 是否為空、並把 `boxes` 也算進去（規格「Item sources」對沒有來源的定義）。先寫失敗測試。

### 錯誤代碼只移除 CANNOT_MERGE

`CANNOT_MERGE` 只有 `StoneMerge` 用；`NOT_REFINE_STONE`（精鍊）與 `INVALID_QUANTITY`（商店、合成）還有別的規則在用。前端 `frontend/src/game/inventory.ts` 的錯誤文字表跟著拿掉 `CANNOT_MERGE` 一列。

### 先拿路由，再拿欄位，各自一個 commit

兩條路由與 `StoneMerge` 一組；`recipeId` 一組；目錄的 `drops` 一組。每組都是：先改測試（刪掉或改寫斷言）、改後端、`dotnet build` 產生 OpenAPI、`pnpm generate:api`、改前端 client 與型別，結束時 `check.sh` 的各部分都能過。這是行為性變更（API 變少），不跟結構性整理混在一起。

## Implementation Contract

- 完成後 `POST /api/forge/merge-stones` 與 `POST /api/forge/merge-cross` 回 404（沒有這條路由），OpenAPI 文件 `backend/openapi/EndlessBattle.Api.json` 沒有這兩個路徑。
- `GET /api/forge/recipes`、`GET /api/forge/stone-recipes` 的材料 `sources` 與 `GET /api/forge/refine-stones` 的 `sources` 沒有 `recipeId` 欄位，其餘欄位（`drops`、`shop`、`honour`、`recipeIds`、`boxes`）不變。
- `GET /api/forge/refine-stones` 的每顆石頭沒有頂層的 `drops`，`sources.drops` 內容與原本的 `drops` 相同。
- `grep -rn "merge-stones\|merge-cross\|MergeStones\|MergeCross\|StoneMerge\|CannotMerge\|CANNOT_MERGE" backend frontend/src --include="*.cs" --include="*.ts" --include="*.tsx" --include="*.json"`（排除 `bin`、`obj`、`node_modules`）沒有結果。
- 範圍內：上面列的後端與前端檔案、產生檔。範圍外：`admin`、`tools/`、內容檔、migration。
- 驗證：後端測試（`ForgeEndpointsTests`、`ForgeServiceTests`、`ItemSourcesTests`）、前端 `pnpm check`、最後 `./scripts/check.sh` exit code 0。

## Risks / Trade-offs

- [玩家手上已有的精鍊石] → 兩種合成都不留狀態，移除後背包裡的石頭照舊，同類合成仍可用配方做，沒有資料要搬。
- [NAS 上的舊前端] → 前後端一起部署（同一個 compose），不會有新後端配舊前端的情況；部署由使用者決定。
- [API 測試裡拿合成當前置步驟] → 有測試用 `merge-stones` 準備資料的話，改成直接放石頭進背包或走 `synthesize`，不能為了測試留著路由。
