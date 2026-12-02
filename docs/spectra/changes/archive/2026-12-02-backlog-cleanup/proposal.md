## Problem

延後清單（`docs/superpowers/specs/2026-10-23-deferred-backlog.md`）累積了一批 bug、技術債、測試缺口與部署小項，開始 `character-jobs` 之前先清掉不在舊外殼畫面上的部分：

- 營運者從內容檔移除角色所在的地區後，`GET /api/characters/me`、有經過時間的推進、移動都回 500，那個角色無法遊玩。
- 魔石寶箱先擲骰、放不下才拒絕且不扣寶箱：把魔石分類塞滿想要的種類，就能一直重開到開出想要的結果。
- 經驗膠囊、能力藥水不先結算就套用：升級或加能力後，還沒結算的那段戰鬥用新數值結算，和「新設定、新密藥不回溯」不一致。
- 密藥的開始時刻是結算之後再讀一次時鐘，比結算時刻晚；結算停在兩次讀時鐘之間時，下一場戰鬥吃不到加成。
- `UpdateSettingsAsync` 的角色寫入不在 unit of work 裡，資料庫死鎖不會轉成 409。
- 冒險設定欄位有資料庫預設值，新增角色時值為 0 的欄位會被 EF 略過、改用資料庫預設（目前沒有觸發路徑）。
- compose 的 `api` 沒有 healthcheck，`web` 只等 `api` 啟動，剛啟動時 `/api/` 可能 502；nginx 送出 API 不讀的 `X-Forwarded-*` 標頭；`smoke-compose.sh` 會讀到根目錄 `.env`。
- 內容圖清單整份（含執行時用不到的 `original`、`headY`）打包進前端 JS。
- 傭兵所「僱用」停用時，說明文字沒有用 `aria-describedby` 連到按鈕。
- 測試缺口：容器啟動重試、`WorldService.MoveAsync` 交易回滾、`game/format.ts`、密藥倍率以開打時刻判斷（verify 後補進）。
- 離線超過 24 小時時捨棄的是最舊、已付費的通行時間，規格沒寫。

## Root Cause

- 推進只在「沒有經過時間」時容忍找不到地區（計畫 10 Task 9 只修了這條路徑）；`CharacterEndpoints.ToResponse` 與 `AdventureService.AdvanceAsync` 直接呼叫 `GetPlace`。裁定彙整第 165 行把「被移除的地區怎麼模擬」延到待辦，等產品決定。
- `InventoryService.UseAsync` 的流程是「擲骰 → 試放 → 放不下丟 BAG_FULL」，拒絕時亂數結果已經揭露、道具沒扣。
- `UseAsync` 只對 `ConsumableKind.Elixir` 先呼叫 `AdventureService.AdvanceAsync`；`ConsumableUse.Apply` 收的 `now` 是另一次 `clock.UtcNow`。
- `UpdateSettingsAsync` 沿用 `MoveAsync` 改寫前的舊寫法。
- scaffold 對有資料庫預設值的欄位設 `HasDefaultValueSql`，EF 把 CLR 預設值（0）當成「沒給值」。
- 部署設定最初只求能跑，後端映像沒有可用來 healthcheck 的工具。
- `frontend/src/render/contentAssets.ts` 直接 `import` 整份 `content-manifest.json`。

## Proposed Solution

使用者 2026-12-02 的決定：

1. **被移除的地區**：角色所在地區不在內容裡時，送回起始地區（`StartingPlaceId`、`StartingSubPlace`），離開前那段時間不結算，結算時刻設為現在；`GET /api/characters/me`、推進、移動都不再 500。這是裁定彙整第 165 行延後項目的決定。
2. **被移除的道具（孤兒列）**：不寫程式處理。原則上不從內容刪掉玩家可能持有的道具；真的要刪就個案處理，連同所有玩家的持有紀錄一起刪。這條記進裁定彙整第 159 行的延後項目，並從延後清單拿掉。
3. **魔石寶箱**：開箱前先算「最壞情況需要幾個新格子」，放不下就回 400 `BAG_FULL`，不擲骰、不扣寶箱。
4. **舊外殼畫面的 bug 先不管**：`BagScreen`、`AdventureScreen`、`WorldPanel`、`SettingsPanel`、`SkillsScreen`、`useAdventureLoop`／`BattlePlayback` 上的項目留在延後清單，換新頁面時再處理。

其他項目：

- 經驗膠囊與能力藥水和密藥一樣，先以舊狀態結算到現在再套用。
- 推進結果帶結算時刻，密藥的開始時刻用同一個時刻。
- `UpdateSettingsAsync` 的寫入包進 `unitOfWork.RunAsync`。
- `EndlessBattleDbContext.Partial.cs` 把 `characters` 有資料庫預設值的欄位設成新增時一律送值。
- 後端映像裝 `curl`，compose 的 `api` 加 healthcheck，`web` 等 `service_healthy`；nginx 不再送 `X-Forwarded-For`、`X-Forwarded-Proto`；`smoke-compose.sh` 以空的 env 檔執行。
- 前端打包時只保留清單的 `baseUrl` 與每筆的 `file`。
- 傭兵所「僱用」停用時用 `aria-describedby` 指向說明文字。
- 補測試：容器啟動重試（含 `attempts <= 0` 參數檢查、只把自己的逾時改寫成 TimeoutException）、`MoveAsync` 寫通行證失敗時鑰匙回滾、`format.test.ts`、離線 24 小時捨棄已付費通行時間、密藥在一場戰鬥中途到期時那一場仍吃加成。
- 延後清單刪掉處理完與關閉的項目。

## Non-Goals

- 舊外殼畫面上的 bug（見決定 4）。
- 孤兒列的程式修正（見決定 2）。
- 延後清單「兩條測試」流程缺口：`144ec3a` 修的舊 `CharacterScreen.tsx` 已刪除；`a5b1973`、`96b405f` 的行為都已有測試釘住，不回頭補第二條，直接從清單關閉。
- 延後清單「無障礙」的賣出確認與「放生」：舊同伴頁已刪除，新的放生確認沒有說明文字，關閉。
- 延後清單 `nameInvalid` 文案：舊建角畫面已刪除，關閉。
- `deploy-nas.sh` 的 sudo 啟動步驟與 Sheets 下載的 xlsx 讀回，這兩項需要使用者實際操作，不在這個變更。
- 職業能力補正、背包擴充新規則等功能項目（在 Spectra 備忘）。

## Success Criteria

- 角色停在被移除的地區時，`GET /api/characters/me` 回 200、地點是起始地區；有經過時間的推進回 200、沒有戰鬥事件、角色在起始地區。
- 魔石分類放滿時開魔石寶箱回 400 `BAG_FULL`，寶箱數量不變、亂數沒被取用；重試結果不受先前拒絕影響。
- 喝經驗膠囊前還沒結算的戰鬥，以喝之前的等級結算。
- 密藥的開始時刻等於推進結算用的時刻。
- `./scripts/check.sh` exit 0；`./scripts/smoke-compose.sh` exit 0；`docker compose --profile app ps` 顯示 `api` 為 healthy。
- 前端 build 產物裡找不到清單的 `original` 欄位。
- 延後清單只剩舊外殼畫面的項目、尚待產品決定以外的項目都已刪除。

## Impact

- Affected specs: `adventure-catch-up`（modified）、`elixir-buffs`（modified）、`item-use`（new）
- Affected code:
  - Modified:
    - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
    - backend/EndlessBattle.Application/Adventure/AdventureService.cs
    - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
    - backend/EndlessBattle.Application/Characters/CharacterService.cs
    - backend/EndlessBattle.Application/Inventory/InventoryService.cs
    - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.Partial.cs
    - backend/EndlessBattle.Tests/Support/ContainerStartup.cs
    - backend/EndlessBattle.Tests/Infrastructure/ContainerStartupTests.cs
    - backend/EndlessBattle.Tests（Adventure、Characters、Inventory、World 相關測試）
    - backend/EndlessBattle.Tests/Support/FakeClock.cs
    - backend/EndlessBattle.Tests/Support/InMemoryAreaPassRepository.cs
    - backend/EndlessBattle.Tests/Support/MySqlDatabaseFixture.cs
    - backend/EndlessBattle.Tests/TestContent/items.json
    - backend/Dockerfile
    - docker-compose.yml
    - frontend/nginx.conf
    - frontend/vite.config.ts
    - frontend/tsconfig.node.json
    - frontend/src/render/contentAssets.ts
    - frontend/src/ui/companions/HallPage.tsx
    - frontend/src/ui/title/Seal.tsx
    - scripts/smoke-compose.sh
    - README.md
    - docs/superpowers/specs/2026-10-23-deferred-backlog.md
    - docs/superpowers/specs/2026-10-22-wog-remake-rulings.md
  - New:
    - backend/EndlessBattle.Domain/World/PlaceRecovery.cs
    - frontend/src/game/format.test.ts
    - frontend/vite-plugins/slimContentManifest.ts
    - frontend/vite-plugins/slimContentManifest.test.ts
  - Removed: none
