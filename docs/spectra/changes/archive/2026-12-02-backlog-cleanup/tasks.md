## 1. 被移除的地區與離線上限

- [x] 1.1 角色所在地區被移除時送回起始地區（Requirement: A character in a removed place returns to the starting place）。TDD：先寫 Domain 最小重現 `PlaceRecoveryTests`（地區存在回 `null`；不存在回起始地區、起始子地區、`LastSettledAt = now`），再寫 API 層 Testcontainers 測試 `Get_RemovedPlaceReturnsToStartingPlace`、`Advance_RemovedPlaceWithElapsedTimeRelocates`（200、`events` 空、經驗金錢不變、角色在起始地區）、`Move_FromRemovedPlaceWithElapsedTime`，確認都先失敗（目前 500）。實作 `backend/EndlessBattle.Domain/World/PlaceRecovery.cs`，在 `AdventureService.AdvanceAsync` 開頭與 `CharacterService.GetAsync` 套用並以 `characters.UpdateAsync` 寫入，推進在這種情況回空結果；拿掉 `AdventureService` 裡「已移除時 GetPlace 丟出內容錯誤」的路徑。驗證：上述測試綠、既有 `AdventureServiceTests`、`CharacterServiceTests`、`WorldServiceTests` 全綠。
- [x] 1.2 釘住離線超過 24 小時時捨棄已付費通行時間的現況（Requirement: Offline time is capped at 24 hours 的 Scenario: Pass time before the window is discarded）。寫 `Advance_PassTimeBeforeWindowIsDiscarded`：禁區角色 108000 秒前結算、通行證 100000 秒前到期，推進沒有戰鬥、`LastSettledAt` 是現在。這是描述現況的測試，預期一寫就綠；若失敗代表現況與規格不同，停下回報。驗證：測試綠。[after: 1.1]

## 2. 道具使用

- [x] 2.1 魔石寶箱開箱前檢查最壞情況（Requirement: A stone box is checked before it is opened）。TDD：先寫 Domain 最小重現，照 spec Example 四列表格（`stone-box`／`large-stone-box`、15／14／13 格已用）驗證最壞情況需要的新格子與放不放得下；再寫 `InventoryServiceTests` 的 `Use_StoneBoxRejectionDoesNotLetARetryPickTheResult`（魔石分類滿時回 `BAG_FULL`、寶箱數量不變、假亂數源沒有被取用；空出一格重開，開出的是假亂數第一次抽到的那顆）。實作 Domain 檢查函式（`ConsumableUse` 旁），`InventoryService.UseAsync` 在 `ConsumableUse.Apply` 前呼叫；擲骰後的 `TryAddEach` 防呆保留。驗證：上述測試綠、既有 `InventoryServiceTests` 全綠。
- [x] 2.2 經驗膠囊與能力藥水先結算再套用（Requirement: Character-changing items settle the adventure first）。TDD：先寫 `Use_ExperienceCapsuleDoesNotChangeUnsettledFights`（Lv10、60 秒未結算、膠囊升到 11：那 60 秒以 Lv10 結算）與 `Use_StatPotionSettlesFirst`（未結算戰鬥以喝之前的力量結算），確認先失敗；再寫 Domain 層最小重現（例如「需要先結算的道具種類」判斷涵蓋 `ExperienceCapsule`、`StatPotion`、`Elixir`）。實作：`InventoryService.UseAsync` 對這三種都先 `AdventureService.AdvanceAsync`、重讀背包、以結算後角色組 `UseContext`。驗證：測試綠、既有密藥測試全綠。[after: 2.1]
- [x] 2.3 密藥從推進的結算時刻開始（Requirement: Drinking an elixir starts a bonus 的 Scenario: Clock moves between settling and saving the bonus）。TDD：先寫 `Use_ElixirAppliesToTheFirstFightAfterSettling`（每次讀取前進 50 毫秒的假時鐘：`StartsAt` 等於推進讀到的時刻，結算時刻開打的下一場吃到倍率），確認先失敗；再寫 `AdventureServiceTests` 最小重現：`AdvanceResult.SettledAt` 等於推進讀到的 `now`（有經過時間、沒經過時間、被移除地區三種情況）。實作：`AdvanceResult` 加 `SettledAt`，先結算的道具以它當 `ConsumableUse.Apply` 的 `now`。驗證：測試綠、既有 `elixir-buffs` 相關測試全綠。[after: 1.1, 2.2]

## 3. 角色寫入

- [x] 3.1 `UpdateSettingsAsync` 的角色寫入包進 unit of work（design：`UpdateSettingsAsync` 照 `MoveAsync` 的寫法）。TDD：先寫 Testcontainers 或假 repository 的 `UpdateSettings_DeadlockBecomesConflict`（寫入丟 MySQL 1213 時回 `ConflictException`／409 `CONCURRENT_UPDATE`），確認先失敗；再寫 `CharacterServiceTests` 最小重現：寫入經過 `IUnitOfWork.RunAsync`。實作照 `WorldService.MoveAsync`：推進在交易外，推進後的 `characters.UpdateAsync` 在 `unitOfWork.RunAsync` 裡。驗證：測試綠、既有 `CharacterServiceTests` 全綠。[after: 1.1]
- [x] 3.2 新增角色時冒險設定值照實寫入（design：EF sentinel 用 Partial 關掉設定欄位的值產生）。TDD：先寫 Testcontainers 的 `Add_ZeroSettingsAreStored`（以補給、休息、逃跑百分比全為 0 的設定新增角色，讀回都是 0），確認先失敗（目前會變成資料庫預設值）；最小重現是同一個 repository 測試，另加一條非 0 設定讀回不變。實作：`EndlessBattleDbContext.Partial.cs` 的 `OnModelCreatingPartial` 對 `Character` 的 `PotionHpPercent`、`PotionSpPercent`、`RestHpPercent`、`RestSpPercent`、`EscapeHpPercent` 設 `ValueGeneratedNever()`；不改 scaffold 產生檔、不加 migration。驗證：測試綠、既有 repository 測試全綠。
  實作紀錄：只設了 4 個欄位；`EscapeHpPercent` 沒有資料庫預設值，不需要（見 design）。
- [x] 3.3 補 `WorldService.MoveAsync` 交易回滾測試。寫 `Move_KeyRollbackWhenPassSaveFails`：進禁區、通行證寫入丟例外時，鑰匙數量與角色地點都沒變；用「拿掉 `unitOfWork.RunAsync` 包覆」的暫時修改確認測試會失敗（變異測試），再還原。驗證：測試綠，變異時紅（在任務回報裡記錄）。[after: 1.1]
  實作紀錄：拿掉 `unitOfWork.RunAsync` 包覆時 `Move_KeyRollbackWhenPassSaveFails` 失敗、還原後通過；`UpdateSettings_WritesInsideUnitOfWork` 同樣做過變異確認。

## 4. 測試支援

- [x] 4.1 容器啟動重試的缺口。TDD：在 `ContainerStartupTests` 先寫：`attempts <= 0` 丟 `ArgumentOutOfRangeException`；`start` 自己丟的 `TimeoutException`（不是我們的逾時）在最後一次原樣傳出；`start` 完全不理 token 時靠 `WaitAsync` 在逾時內返回並重試；第一次丟例外、第二次成功回傳第二個實例且第一個已 dispose；`dispose` 丟例外時傳出的是原錯誤。實作 `ContainerStartup.StartWithRetryAsync`：參數檢查，只把我們自己的逾時（`WaitAsync` 的逾時或我們的 `CancellationTokenSource` 取消）改寫成「容器在 N 內沒有就緒」。驗證：`dotnet test --filter-class "*ContainerStartupTests"` 綠，其餘需要資料庫的測試照常啟動。

## 5. 部署設定

- [x] 5.1 compose 起整個 stack 時 web 等 api 可用、smoke 腳本與 `.env` 隔離、nginx 不送沒用的標頭。`backend/Dockerfile` 執行階段在 `USER $APP_UID` 前裝 `curl`（`--no-install-recommends`、清 apt 快取）；`docker-compose.yml` 的 `api` 加 healthcheck `curl -fsS http://127.0.0.1:8080/api/health`（interval 10s、timeout 5s、retries 12、start_period 20s），`web` 的 `depends_on.api` 改 `condition: service_healthy`；`frontend/nginx.conf` 移除 `X-Forwarded-For`、`X-Forwarded-Proto`；`scripts/smoke-compose.sh` 的 compose 呼叫加 `--env-file` 指向腳本建立的空暫存檔並在結束時刪除；`README.md` 裡「剛啟動可能 502」的兩段說明一併更新。驗證：`./scripts/smoke-compose.sh` exit 0；手動 `docker compose --profile app up -d --build` 後 `docker compose ps` 顯示 `api` healthy；用 `docker image ls` 記錄後端映像加 curl 前後的大小。
  實作紀錄：後端映像加 curl 前 406MB、後 416MB（`docker image ls`）；`./scripts/smoke-compose.sh` exit 0，紀錄裡 `api` 先 Healthy、`web` 才啟動。

## 6. 前端

- [x] 6.1 補 `frontend/src/game/format.test.ts`：`formatNumber(1234567)` 為 `1,234,567`、`formatNumber(0)` 為 `0`、負數帶千分位。描述現況的測試，預期一寫就綠。驗證：`pnpm test` 綠。
- [x] 6.2 前端打包只保留內容圖清單的 `baseUrl` 與每筆 `file`。TDD：先在 `contentAssets` 測試裡斷言載入的清單項目只有 `file` 鍵，確認先失敗；實作 `frontend/vite.config.ts` 的 `enforce: "pre"` 外掛（載入 `src/assets/content-manifest.json` 時輸出精簡 JSON），`ContentManifest` 型別改成只有 `file`。清單原檔與 `tools/assets` 不動。驗證：`pnpm check` 綠；`pnpm build` 後 `grep -r '"original"' frontend/dist` 沒有結果；記錄 build 前後含清單的 chunk 大小。
  實作紀錄：改成只在 build 套用的 `frontend/vite-plugins/slimContentManifest.ts`（純函式另有測試），因為斷言載入清單只有 `file` 會和檢查真實清單的既有測試衝突（見 design）。主程式 chunk 542,026 → 539,539 bytes；`dist` 裡沒有 `"original"`。
- [x] 6.3 傭兵所「僱用」停用時用 `aria-describedby` 指向說明文字。TDD：先在 `HallPage` 測試寫「價格為 null 或已有合約時，停用的僱用按鈕 `aria-describedby` 指向『只能在勳章所兌換』或『一次只能僱用一位』那段文字」，確認先失敗；實作 `Seal` 的選用 prop `describedBy`（轉成按鈕的 `aria-describedby`）與 `HallPage` 說明段落的 `useId()`。驗證：測試綠、既有 `HallPage.test.tsx` 全綠。
  實作紀錄：只在已有合約時傳 `describedBy`；價格為 null 時畫面沒有「僱用」按鈕（見 design）。

## 7. 文件與收尾

- [x] 7.1 更新延後清單與裁定彙整（含 design：孤兒列個案處理，不寫程式）。`docs/superpowers/specs/2026-10-23-deferred-backlog.md`：刪掉這個變更處理的項目，以及 design.md「已經不存在、從清單關閉」與「孤兒列」那幾條；保留舊外殼畫面的項目，並在「計畫 10 最終審查延後項目」中「改設定、喝密藥時先結算的那段戰鬥不會播放」加註「跟冒險頁換新一起做」。`docs/superpowers/specs/2026-10-22-wog-remake-rulings.md` 第 159、165 行附近的兩條延後項目各補一句結果（孤兒列：個案處理、連同持有紀錄一起刪；被移除的地區：送回起始地區，見 `backlog-cleanup`）。驗證：內容審閱——清單裡每一條都是舊外殼畫面項目或「職業能力補正」，沒有已處理的項目。[after: 1.2, 2.3, 3.1, 3.2, 3.3, 4.1, 5.1, 6.1, 6.2, 6.3]
- [x] 7.2 `./scripts/check.sh` exit code 0。[after: 7.1]

## 8. verify／review 後的修正

- [x] 8.1 送回起始地區的寫入包進 unit of work。TDD：先寫 `CharacterServiceTests` 的 `Get_RemovedPlaceDeadlockBecomesConflict` 與 `Advance_RemovedPlaceDeadlockBecomesConflict`（寫入時丟死鎖，預期 409 `CONCURRENT_UPDATE`、交易 begin → rollback），確認先失敗；`AdventureService.AdvanceAsync` 與 `CharacterService.GetAsync` 的送回寫入改用 `unitOfWork.RunAsync`。另補 `Get_RemovedPlaceSavesStartingPlaceAndNow`（讀回地區 1、子地區 1、結算時刻是現在）。驗證：測試綠。
- [x] 8.2 膠囊與能力藥水的先結算測試改用會改變結果的數值。`Use_ExperienceCapsuleDoesNotChangeUnsettledFights`：Lv10、NextExp 300，膠囊升到 11，經驗等於 Lv10 對照組的經驗 + 500 − 300；`Use_StatPotionSettlesFirst`：固定種子，經驗、HP 與不喝藥的對照組相同。用暫時測試確認同樣 60 秒在 Lv10／Lv11、喝藥前／後的結算結果不同。驗證：測試綠。
- [x] 8.3 密藥倍率以開打時刻判斷的測試。`Advance_ElixirExpiringMidFightStillCountsThatFight`：力量 10，第 1 場 0 秒開打、0.8 秒打完，密藥 0.5 秒到期，第 1 場仍是 174；把倍率改用打完時刻的暫時修改會讓測試失敗。延後清單刪掉這一條。驗證：測試綠、變異時紅。
- [x] 8.4 `./scripts/check.sh` exit code 0。[after: 8.1, 8.2, 8.3]
- [x] 8.5 `web` 等 `api` healthy 後，`api` 一直不健康會讓 `docker compose up -d` 本身失敗：`scripts/smoke-compose.sh` 在 up 失敗時先印 `compose logs --tail 50 api web` 再結束，`scripts/deploy-nas.sh` 在 up 失敗時印出看紀錄的指令。驗證：`EBO_JWT_SIGNING_KEY=short ./scripts/smoke-compose.sh` exit 1 且輸出 api 的錯誤（「Jwt:SigningKey 至少要 32 個字元」）、容器已拆掉；`./scripts/smoke-compose.sh` exit 0；`deploy-nas.sh` 只做 `bash -n`（要 NAS 與 sudo 密碼，未實測）。
