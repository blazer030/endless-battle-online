## Context

延後清單（`docs/superpowers/specs/2026-10-23-deferred-backlog.md`）有 29 條非功能項目：bug、技術債、測試缺口、部署小項。使用者 2026-12-02 要求在 `character-jobs` 之前開一個變更處理，並對需要產品決定的項目做了決定（見 proposal 的 Proposed Solution 1～4）。逐條對照目前程式後分成四類：

| 去向 | 項目 |
| --- | --- |
| 這個變更處理 | 被移除的地區、魔石寶箱、膠囊與能力藥水先結算、密藥開始時刻、`UpdateSettingsAsync` 交易、EF sentinel、api healthcheck、`X-Forwarded-*`、smoke 腳本 `.env`、清單打包、僱用鈕 `aria-describedby`、容器啟動測試、`MoveAsync` 交易測試、`format.test.ts`、離線 24 小時規格、密藥倍率以開打時刻判斷的測試（verify 後補進） |
| 決定不寫程式、從清單拿掉 | 孤兒列（個案處理） |
| 已經不存在、從清單關閉 | `nameInvalid` 文案（舊建角畫面已刪）、賣出確認與放生的 `role="status"`（舊同伴頁已刪，新放生確認沒有說明文字）、`144ec3a` 的兩條測試（舊 `CharacterScreen.tsx` 在 `46fce03` 刪除）；`a5b1973`、`96b405f` 的行為已有測試，不回頭補 |
| 舊外殼畫面，留在清單 | 移動後輪詢回來的順序、背景重載保護、`areaPassText`、`WorldPanel` 的 `new Date()`、舊怪物血條、背包「使用」不更新頂欄、改設定／喝密藥時先結算的戰鬥不播放、設定面板補給說明、逃跑戰報 `playerName` 接線測試、技能頁草稿重載測試 |

「改設定／喝密藥時先結算的戰鬥不播放」雖然要改 API 回應，但播放端是舊冒險頁，跟著冒險頁換新一起做。

## Goals / Non-Goals

**Goals:**

- 營運者移除地區後，停在那裡的角色仍可遊玩。
- 魔石寶箱不能靠拒絕重試挑結果。
- 會改變角色的道具（膠囊、能力藥水、密藥）一律先結算再套用，且密藥從結算時刻開始。
- 角色寫入都在 unit of work 裡；新增角色時設定值照實寫入。
- compose 起整個 stack 時 web 等到 api 真的可用；smoke 腳本不受本機 `.env` 影響。
- 前端打包不帶執行時用不到的清單欄位。
- 補齊列出的測試缺口，延後清單只留還沒處理的項目。

**Non-Goals:**

- 舊外殼畫面的任何修改。
- 孤兒列的程式處理。
- `deploy-nas.sh` 的 sudo 啟動步驟實測、Sheets 下載 xlsx 的讀回實測（需要使用者操作）。
- 功能項目（Spectra 備忘 `.spectra/todos.json` 裡的那些）。

## Decisions

### 被移除的地區送回起始地區，不結算那段時間

取代裁定彙整（`docs/superpowers/specs/2026-10-22-wog-remake-rulings.md`）第 165 行「被移除的地區怎麼模擬，延到待辦」。規則寫在 Domain 的 `PlaceRecovery`（`backend/EndlessBattle.Domain/World/PlaceRecovery.cs`）：給角色、內容中的地區清單、起始地區與子地區、現在時刻，地區存在時回傳 `null`，不存在時回傳 `character with { PlaceId = 起始, SubPlace = 起始子地區, LastSettledAt = now }`。

套用點只有兩個：`AdventureService.AdvanceAsync` 一開始（移動、改設定、喝密藥等都經過這裡）與 `CharacterService.GetAsync`（`GET /api/characters/me`）。兩處都在拿到新角色時以 `unitOfWork.RunAsync` 包住的 `characters.UpdateAsync` 寫入（版本鎖照常，資料庫死鎖轉成 409）；推進在這種情況回傳空結果（沒有事件、空摘要），不模擬。不把規則塞進 repository：Infrastructure 不做遊戲規則。

其他直接讀角色、再呼叫 `ToResponse` 的端點不另外處理：前端開啟時一定先打 `GET /api/characters/me`，之後的寫入操作都先推進。

替代方案「跳過那段時間、角色留在原地」被否決：原地無法顯示地名、也還要另外處理能不能移動。

### 孤兒列個案處理，不寫程式

更新裁定彙整第 159 行的延後項目：原則上不從內容刪除玩家可能持有的道具；真的要刪，由營運者個案處理，連同所有玩家持有該道具的列（背包、裝備、倉庫、鑲在裝備上的魔石）一起刪。程式維持現狀（隱藏、不 500）。

### 魔石寶箱用「最壞情況需要的新格子」預先檢查

開箱前計算：所有能從寶箱開出的魔石（`Stone.BoxClass >= 1`，即等級 3 的候選池，涵蓋等級 1、2）裡，沒辦法疊到既有、數量未滿 99 的同種魔石上的種類數 N；最壞情況 = `min(寶箱開出數量 item.Amount, N)`。魔石分類空格 `Capacity(Stone, BagBonus) - 已用格數` 小於最壞情況時，丟 400 `BAG_FULL`，在擲骰之前。這個上界是精確的：每顆開出的魔石數量 1、互不重複，需要新格子的顆數最多就是 `min(count, N)`。

檢查函式放在 Domain（`ConsumableUse` 旁，例如 `StoneBoxRules.WorstCaseNewSlots`），`InventoryService.UseAsync` 在 `ConsumableUse.Apply` 之前呼叫。保留擲骰後的 `TryAddEach` 與 `BAG_FULL` 作為防呆。

替代方案「照扣寶箱、結果丟棄」被使用者否決：玩家會損失東西。

### 膠囊、能力藥水、密藥共用「先結算」路徑；密藥從結算時刻開始

`InventoryService.UseAsync` 目前只對 `ConsumableKind.Elixir` 先推進。改成 `ExperienceCapsule`、`StatPotion`、`Elixir` 都先 `AdventureService.AdvanceAsync`，再重讀背包、以結算後的角色組 `UseContext`。

`AdvanceResult` 加一個 `SettledAt`（推進當下讀到的 `now`，沒有經過時間時也是那個 `now`；被移除地區時同樣是那個 `now`）。先結算的道具以 `SettledAt` 當 `ConsumableUse.Apply` 的 `now`；不先結算的道具照舊用 `clock.UtcNow`。這樣密藥 `StartsAt` 不會晚於下一場戰鬥的開打時刻（下一場從角色的 `LastSettledAt` 開始；推進只在還有時間時開新場、打到一半的場次一定打完，所以 `LastSettledAt >= SettledAt`，下一場可能排在推進讀到的時刻之後幾十毫秒內）。

### `UpdateSettingsAsync` 照 `MoveAsync` 的寫法

推進在交易外（推進自己提交），推進後的角色寫入包進 `unitOfWork.RunAsync`，讓 `EfUnitOfWork` 把 MySQL 1213／1205 對映成 409。

### EF sentinel 用 Partial 關掉設定欄位的值產生

`EndlessBattleDbContext.Partial.cs` 的 `OnModelCreatingPartial` 對 `Character` 的 `PotionHpPercent`、`PotionSpPercent`、`RestHpPercent`、`RestSpPercent` 設 `ValueGeneratedNever()`，新增時一律送出值。`EscapeHpPercent` 不用設：`escape_hp_percent` 沒有資料庫預設值（scaffold 沒有產生 `HasDefaultValueSql`），EF 本來就會送出 0。只動這四個冒險設定欄位：其他有預設值的欄位（例如建立時間）可能依賴資料庫預設，不在範圍。不涉及 migration，資料表不變。

### 部署：後端映像裝 curl 做 healthcheck

`backend/Dockerfile` 的執行階段在 `USER $APP_UID` 之前 `apt-get install -y --no-install-recommends curl` 並清掉 apt 快取。compose 的 `api` 加 `healthcheck: curl -fsS http://127.0.0.1:8080/api/health`（interval 10s、timeout 5s、retries 12、start_period 20s），`web` 的 `depends_on.api` 改成 `condition: service_healthy`。`/api/health` 在資料庫不可用時回非 2xx，所以 healthy 表示 API 與資料庫都可用。

替代方案「用 bash `/dev/tcp`」被否決：可讀性差、只測得到埠有開。

nginx 移除 `X-Forwarded-For` 與 `X-Forwarded-Proto`：API 沒有 `UseForwardedHeaders`、也沒有程式讀這兩個標頭（已用 grep 確認 `RemoteIpAddress`、`X-Forwarded` 在 backend 沒有出現）。之後需要時連同 `UseForwardedHeaders` 一起加。

`smoke-compose.sh` 的 `compose()` 加 `--env-file` 指向腳本內建立的空暫存檔（結束時刪除），compose 不再讀根目錄 `.env`；資料庫帳密走 compose 檔的預設值。

### 前端打包時精簡內容圖清單

`frontend/vite-plugins/slimContentManifest.ts` 的外掛（`enforce: "pre"`、`apply: "build"`）在 build 時把 `src/assets/content-manifest.json` 轉成 `{ baseUrl, assets: { [key]: { file } } }`，`vite.config.ts` 掛上它。只在 build 套用：`contentAssets.test.ts` 的「正式清單格式正確」要檢查原檔的 `original`，開發與測試照讀原檔；精簡邏輯抽成純函式 `slimContentManifest` 單獨測試。`contentAssets.ts` 的 `ContentManifest` 型別改成只有 `file`，原檔格式另立 `ContentManifestFile` 給 `validateManifest` 用。清單原檔與 `tools/assets` 不變。

數量：目前清單 7739 bytes（量測，`wc -c`）；全部圖匯入後約 3700 筆、約 400 KB（延後清單的估計，未量測）。不論估計準不準，外掛成本低，所以不依賴這個估計做決定。驗收以 build 產物不含 `"original"` 為準。

### 僱用鈕的說明用 `aria-describedby`

`Seal` 加選用的 `describedBy` prop，轉成按鈕的 `aria-describedby`。`HallPage` 的停用說明 `<p>` 加 `useId()` 產生的 id，已有合約時把 id 傳給「僱用」的 `Seal`（價格為 null 時畫面沒有「僱用」按鈕，只有說明文字）。

## Implementation Contract

**行為：**

- 角色在被移除的地區：`GET /api/characters/me` 回 200、`placeId` 是起始地區；推進回 200、`events` 空、摘要空，角色存回起始地區、`LastSettledAt` 是現在；從那裡移動照常成功。
- 魔石分類空格少於最壞情況時，使用魔石寶箱回 400、`reasons: ["BAG_FULL"]`，寶箱數量不變、亂數未取用。
- 使用經驗膠囊、能力藥水前未結算的戰鬥，以使用前的角色結算。
- 密藥的 `StartsAt` 等於該次推進的 `SettledAt`。
- `PUT /api/characters/me/settings` 的寫入遇到資料庫死鎖回 409 `CONCURRENT_UPDATE`（與其他寫入一致）。
- 以設定值全為 0 新增角色，讀回的設定值是 0。
- `docker compose --profile app up -d` 後 `api` 狀態 healthy，`web` 在 `api` healthy 後才啟動。

**介面／資料形狀：**

- `PlaceRecovery.Relocate(Character character, IReadOnlyCollection<int> placeIds, int startingPlaceId, int? startingSubPlace, DateTimeOffset now) : Character?`（名稱可調整，語意如上）。
- `AdvanceResult` 新增 `DateTimeOffset SettledAt`。
- 魔石寶箱檢查：Domain 函式，輸入魔石分類的背包、全部道具、開出數量、`BagBonus`，回傳是否放得下（或需要的格數）。
- `Seal` 新增選用 prop `describedBy?: string`。
- `ContentManifest` 型別：`{ baseUrl: string; assets: Record<string, { file: string }> }`；原檔格式 `ContentManifestFile`（含 `original`、`headY`）。
- API 回應形狀不變，`schema.ts` 不需重新產生。

**失敗模式：**

- 起始地區不存在時，內容載入本來就會失敗（`JsonGameContent` 檢查「起始地區不存在」），不另外處理。
- 寶箱預檢通過後擲骰仍放不下（理論上不會發生），照舊 400 `BAG_FULL`、什麼都不寫。

**驗收：**

- 後端測試（名稱為建議）：`Get_RemovedPlaceReturnsToStartingPlace`、`Advance_RemovedPlaceWithElapsedTimeRelocates`、`Move_FromRemovedPlaceWithElapsedTime`、`Use_StoneBoxRejectionDoesNotLetARetryPickTheResult`、`Use_ExperienceCapsuleDoesNotChangeUnsettledFights`、`Use_StatPotionSettlesFirst`、`Use_ElixirAppliesToTheFirstFightAfterSettling`（會前進的假時鐘）、`UpdateSettings_DeadlockBecomesConflict`、`Add_ZeroSettingsAreStored`、`Move_KeyRollsBackWhenPassSaveFails`、`Advance_PassTimeBeforeWindowIsDiscarded`，以及 Domain 的 `PlaceRecovery`、寶箱最壞情況單元測試（含 spec 的四列表格）。
- `ContainerStartupTests` 新增：Testcontainers 自己丟的 `TimeoutException` 原樣傳出、`start` 不理 token 時靠 `WaitAsync` 在逾時返回、第一次失敗第二次成功、`dispose` 丟例外不蓋掉原錯誤、`attempts <= 0` 丟 `ArgumentOutOfRangeException`。
- 前端：`format.test.ts`（`formatNumber(1234567)` 為 `1,234,567`）、`HallPage` 停用的「僱用」有 `aria-describedby` 指向說明文字、`pnpm build` 後 `grep -r '"original"' frontend/dist` 沒有結果。
- `./scripts/check.sh` exit 0、`./scripts/smoke-compose.sh` exit 0。

**範圍：** 只動 proposal Impact 列的檔案與測試；舊外殼畫面不動。

**硬規則：** 規則在 Domain（`PlaceRecovery`、寶箱檢查）；不涉及內容檔、migration、scaffold 產生檔（擴充寫在 `EndlessBattleDbContext.Partial.cs`）、`schema.ts`、admin 路由。

## Risks / Trade-offs

- [Risk] 其他端點在 `GET /me` 之前直接讀角色並呼叫 `ToResponse`，仍可能 500 → 前端開啟流程一定先打 `/me`；真的遇到時再把套用點往上提。
- [Risk] 寶箱預檢比實際嚴格（以等級 3 候選池計算），擲到等級 1 時其實放得下也會被拒絕 → 必要的代價，否則仍可挑結果；玩家空出格子即可。
- [Trade-off] 膠囊、能力藥水先結算會讓使用變慢一次推進的時間，和密藥一樣，可接受。
- [Risk] 後端映像加 curl 增加大小（估計數 MB，未量測；可用 `docker image ls` 比較前後確認）。
